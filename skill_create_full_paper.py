import subprocess
import json
import sys
import os

# Define paths to other skills
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SKILL_DB_SEARCH = os.path.join(BASE_DIR, "skill_db_search.py")
SKILL_STYLE_REWRITE = os.path.join(BASE_DIR, "skill_style_rewrite.py")
SKILL_CASE_RAG = os.path.join(BASE_DIR, "skill_case_rag.py")

def run_skill(script_path, args):
    """
    Runs a skill script and returns the parsed JSON output.
    """
    cmd = [sys.executable, script_path] + args
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, check=True)
        # Find the JSON part in stdout (in case of other prints)
        # We assume the script outputs valid JSON as the last thing or purely JSON
        output = result.stdout.strip()
        # Attempt to parse
        try:
            return json.loads(output)
        except json.JSONDecodeError:
            # Try to find { ... }
            start = output.find('{')
            end = output.rfind('}') + 1
            if start != -1 and end != -1:
                return json.loads(output[start:end])
            return {"error": f"Invalid JSON output from {os.path.basename(script_path)}", "raw_output": output}
    except subprocess.CalledProcessError as e:
        return {"error": f"Skill execution failed: {e}", "stderr": e.stderr}
    except Exception as e:
        return {"error": f"Unknown error: {e}"}

def skill_create_full_paper():
    paper_data = {
        "title": "2026考研专业课模拟卷（全真模拟版）",
        "questions": []
    }
    
    # --- Part 1: 名词解释 (5 questions) ---
    yield "正在为您精选名词解释题（1/3）..."
    for i in range(5):
        # Using "名词解释" to target Sheet1 as per skill_db_search logic, 
        # correcting the user's shorthand "名词" to ensure correct behavior.
        res = run_skill(SKILL_DB_SEARCH, ["--question_type", "名词解释", "--keyword", "None"])
        if "error" in res:
            yield f"Error fetching noun: {res['error']}"
            continue
        else:
            title = res.get("题目名称", "未知题目")
            paper_data["questions"].append({
                "id": f"noun-{i}",
                "type": "名词解释",
                "question": title,
                "answer": "",
                "source": "名词解释库"
            })
    
    # --- Part 2: 简答题 (4 questions: 2 Real, 2 Simulated) ---
    yield "正在为您编制简答题（2/3）..."
    # 2 Real Questions
    for i in range(2):
        res = run_skill(SKILL_DB_SEARCH, ["--question_type", "简答题", "--keyword", "None"])
        if "error" in res:
            yield f"Error fetching short answer: {res['error']}"
            continue
        else:
            title = res.get("题目名称", "未知题目")
            source = res.get("来源", "")
            paper_data["questions"].append({
                "id": f"short-real-{i}",
                "type": "简答题",
                "question": title,
                "answer": "",
                "source": source
            })
            
    # 2 Simulated Questions
    for i in range(2):
        res = run_skill(SKILL_STYLE_REWRITE, ["--keyword", "None"])
        if "error" in res:
            yield f"Error generating simulation: {res['error']}"
            continue
        else:
            content = res.get("题目内容", "未知题目")
            paper_data["questions"].append({
                "id": f"short-sim-{i}",
                "type": "简答题",
                "question": content,
                "answer": "（此题为AI模拟题，暂无标准参考答案）",
                "source": "模拟改编"
            })
            
    # --- Part 3: 案例分析题 (2 questions) ---
    yield "正在为您生成时政案例分析题（3/3）..."
    for i in range(2):
        res = run_skill(SKILL_CASE_RAG, ["--keyword", "None"])
        if "error" in res:
            yield f"Error generating case study: {res['error']}"
            continue
        else:
            content = res.get("题目内容", "未知题目")
            # Parse material and questions if available
            # Note: skill_case_rag might return unstructured text in "题目内容" if not parsed there.
            # But recent changes in skill_case_rag split it. Let's check what it returns.
            # It returns JSON with "题目内容".
            # We can just put the whole content.
            paper_data["questions"].append({
                "id": f"case-{i}",
                "type": "案例分析",
                "question": content,
                "answer": "（案例分析题请结合材料作答）",
                "source": "时政案例库"
            })
            
    # Output final JSON
    yield json.dumps(paper_data, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    for item in skill_create_full_paper():
        print(item)
