import pandas as pd
import argparse
import json
import os
import sys
import random
from langchain_community.vectorstores import FAISS

# Add current directory to path to import utils
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from utils import call_llm, ZhipuAIEmbeddings, load_and_split_pdf

DB_PATH = '/Users/coriander22/项目/ai出题/vector_db'
PDF_PATH = '/Users/coriander22/项目/ai出题/时政新闻.pdf'
EXCEL_PATH = '/Users/coriander22/项目/ai出题/名词解释库.xlsx'

def skill_case_rag(keyword: str = None):
    """
    Retrieves a case study based on keyword and generates an exam question.
    """
    notification = None
    
    # Normalize keyword
    if keyword and keyword.strip() in ["None", "null", "时政案例", "案例题", "题目", "时政", "随机", "随机时政"]:
        keyword = None
        
    target_keyword = keyword
    
    # 1. Keyword Decision
    if not target_keyword:
        # If no keyword provided, we skip excel lookup and go straight to random
        # This handles the "时政案例" button case where we want a random case question
        pass
    
    context_text = ""
    used_fallback = False
    
    # 2. Retrieval Phase
    embeddings = ZhipuAIEmbeddings()
    found_relevant = False
    
    if target_keyword and os.path.exists(DB_PATH):
        try:
            db = FAISS.load_local(DB_PATH, embeddings, allow_dangerous_deserialization=True)
            results = db.similarity_search_with_score(target_keyword, k=1)
            
            if results:
                doc, score = results[0]
                if score < 1.2: # Threshold for relevance
                    context_text = doc.page_content
                    found_relevant = True
        except Exception as e:
            pass
            
    # 3. Fallback Logic or Random Selection
    if not found_relevant:
        # Only show notification if user actually requested a specific keyword
        if target_keyword:
             notification = f"抱歉，未检索到关于‘{target_keyword}’的相关案例（相关度评分过低），已为您随机抽取一则时政案例进行出题。"
        else:
             # If no keyword was requested (random mode), no need for apology notification
             # We can optionally set a positive notification or leave it None
             notification = "为您随机抽取一则时政案例进行出题。"
             
        # Randomly select a case from PDF
        if os.path.exists(PDF_PATH):
            try:
                docs = load_and_split_pdf(PDF_PATH)
                if docs:
                    random_doc = random.choice(docs)
                    context_text = random_doc.page_content
                    # If we fell back, we might want to adjust the "Target" in prompt?
                    # The requirement says: "Target: 考研考点：{keyword}."
                    # If we use a random case, the original keyword might not apply.
                    # But the task says "Random select a time-politics case... and rewrite/generate question".
                    # We should probably let the LLM know the keyword is the INTENDED topic, 
                    # but the case might be different?
                    # Or should we pick a new keyword from the random case?
                    # "Task: Please based on material, write a case analysis question."
                    # "Target: 考研考点：{keyword}."
                    # If the case has nothing to do with the keyword, the question will be weird.
                    # But if we are in fallback, maybe we just use the random case's content as the focus?
                    # Let's keep the target keyword if it exists, maybe the LLM can bridge them.
                    # Or better: If fallback, we implicitly change the topic to "时政分析".
                    pass
            except Exception:
                return {"error": "Failed to load PDF for random fallback."}
        else:
            return {"error": "PDF file not found for fallback."}

    if not context_text:
        return {"error": "Could not retrieve or generate context."}

    # 4. Generation Phase
    prompt = f"""
角色设定：你是国内顶尖高校公共管理（MPA/学硕）命题组组长，深谙中国公共管理实践与理论前沿。

任务背景：请基于提供的时政材料，结合指定考研考点，编制一道具有高区分度的【案例分析题】。

【材料信息】
{context_text}

【考察核心】
考点：{target_keyword if target_keyword else '公共治理前沿'}

【命题要求】
1. 案例加工：请将上述材料改写为一段约300-500字的专业案例素材。要求语言学术化、客观化，隐去非必要的琐碎细节，突出公共管理冲突与治理困境，使其符合考研试卷的正式文风。
2. 设问设计：设计2个层层递进的分析问题。
   - 问题1（基础分析）：侧重于利用相关理论（如治理理论、政策工具、行政职能等）解释案例中的现象或问题成因。
   - 问题2（深度对策）：侧重于从制度创新、机制优化或路径选择角度提出解决建议，考察考生的综合应用能力。

【输出格式】
（请直接输出题目，不要包含任何前言后语）

[案例材料]
（此处为改写后的专业案例）

[案例设问]
1. （问题内容）
2. （问题内容）
"""

    try:
        llm_result = call_llm(prompt)
    except Exception as e:
        return {"error": f"LLM Call failed: {str(e)}"}

    # Parse the LLM result to separate material and questions
    material = ""
    questions = ""
    content = llm_result.strip()
    
    if "[案例材料]" in content and "[案例设问]" in content:
        try:
            parts = content.split("[案例设问]")
            material_part = parts[0].replace("[案例材料]", "").strip()
            questions_part = parts[1].strip()
            material = material_part
            questions = questions_part
        except Exception:
            pass
            
    result = {
        "题目内容": content,
        "案例材料": material,
        "案例设问": questions,
        "考点": target_keyword,
        "来源": "时政新闻（AI生成）", # Changed key to match skills.py
        "notification": notification
    }
    
    return result

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Skill Case RAG")
    parser.add_argument("--keyword", required=False, default=None, help="Exam topic keyword")
    
    args = parser.parse_args()
    
    kw = args.keyword
    if kw in ["None", "null", ""]:
        kw = None
        
    try:
        res = skill_case_rag(kw)
        print(json.dumps(res, ensure_ascii=False, indent=2))
    except Exception as e:
        print(json.dumps({"error": str(e)}, ensure_ascii=False))
