import pandas as pd
import argparse
import json
import os

# Define the file path
FILE_PATH = '/Users/coriander22/项目/ai出题/名词解释库.xlsx'

def skill_db_search(question_type: str, keyword: str = None):
    """
    当用户想要获取名词解释、简答题、真题、原题时调用。
    如果用户指定了考点（如‘数字政府’），请提取并传入 keyword 参数。
    如果用户只说了题型没给考点，请将 keyword 设为 None。
    """
    if not os.path.exists(FILE_PATH):
        return {"error": f"Database file not found at {FILE_PATH}"}

    # Normalize inputs: if keyword is generic or same as question_type, treat as None
    if keyword and keyword.strip() in ["真题", "原题", "题目", "考题", "试题", "简答题", "名词解释", "null", "None"]:
        keyword = None
    if keyword and question_type and keyword.strip() == question_type.strip():
        keyword = None

    try:
        xls = pd.ExcelFile(FILE_PATH)
    except Exception as e:
        return {"error": f"Failed to load Excel file: {str(e)}"}

    result = {}
    notification = None
    
    # 1. Determine Target Sheet and Filter Logic
    if question_type in ["名词解释", "名词"]:
        sheet_name = 'Sheet1'
        if sheet_name not in xls.sheet_names:
             return {"error": "Sheet1 not found in database."}
        
        df = pd.read_excel(xls, sheet_name=sheet_name)
        if df.empty:
            return {"error": "Sheet1 is empty."}
            
        # Sheet1 has 1 column: Terms
        col_name = df.columns[0]
        
        # Filter by keyword
        matches = df
        if keyword:
            # Fuzzy match
            mask = df[col_name].astype(str).str.contains(keyword, case=False, na=False)
            matches = df[mask]
            
            # Fallback if no matches
            if matches.empty:
                matches = df
                notification = f"抱歉，题库中暂未收录关于‘{keyword}’的原题，已为你随机抽取该题型下的高频考点进行练习。"
        
        if not keyword:
            notification = "为你随机抽取题目如下"

        # Random Sample
        sample = matches.sample(n=1).iloc[0]
        term = sample[col_name]
        
        result = {
            "题目名称": term,
            "标准答案": "暂无标准答案", # Not present in Sheet1
            "来源": "名词解释库",
            "notification": notification
        }

    else:
        # Assume "简答题", "真题", etc. go to Sheet2
        sheet_name = 'Sheet2'
        if sheet_name not in xls.sheet_names:
             return {"error": "Sheet2 not found in database."}
             
        df = pd.read_excel(xls, sheet_name=sheet_name)
        if df.empty:
            return {"error": "Sheet2 is empty."}

        # Sheet2 Columns: '年级-科目', '题型', '真题', '考点'
        # Filter by keyword
        matches = df
        if keyword:
            # Match in '考点' or '真题'
            mask = (df['考点'].astype(str).str.contains(keyword, case=False, na=False)) | \
                   (df['真题'].astype(str).str.contains(keyword, case=False, na=False))
            matches = df[mask]
            
            # Fallback if no matches
            if matches.empty:
                matches = df
                notification = f"抱歉，题库中暂未收录关于‘{keyword}’的原题，已为你随机抽取该题型下的高频考点进行练习。"
        
        if not keyword:
            notification = "为你随机抽取题目如下"
        
        # Filter by Question Type (if applicable and present in '题型' column)
        # Only if matches is still the full dataframe (or subset) and we want to refine by type
        # E.g. if user asked for "简答题", and we have a '题型' column.
        if question_type != "真题" and '题型' in matches.columns:
             type_matches = matches[matches['题型'] == question_type]
             # Only apply type filter if we still have results, otherwise we might filter out our fallback
             if not type_matches.empty:
                 matches = type_matches
             elif notification is None and keyword: 
                 # This means we matched keyword but not type. 
                 # However, logic above says if keyword matches empty -> fallback to full df.
                 # If keyword matches something, but type doesn't, we are here.
                 # Let's just keep the keyword matches (ignore type mismatch if needed? Or fallback?)
                 # For now, let's strictly follow "fallback if keyword empty OR keyword search result empty".
                 # If keyword search result is NOT empty, but type filter makes it empty, we should probably fallback too.
                 matches = df[df['题型'] == question_type] if not df[df['题型'] == question_type].empty else df
                 notification = f"抱歉，题库中暂未收录关于‘{keyword}’的{question_type}，已为你随机抽取该题型下的高频考点进行练习。"


        # Random Sample
        if matches.empty:
             return {"error": "No matching questions found."}
             
        sample = matches.sample(n=1).iloc[0]
        
        result = {
            "题目名称": sample['真题'],
            "标准答案": "暂无标准答案",
            "来源": f"{sample['年级-科目']} ({sample.get('题型', '未知')})",
            "notification": notification
        }

    return result

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Skill DB Search")
    parser.add_argument("--question_type", required=True, help="Question type: 名词解释, 简答题, etc.")
    parser.add_argument("--keyword", required=False, default=None, help="Search keyword")
    
    args = parser.parse_args()
    
    # Handle 'None' string if passed from shell
    kw = args.keyword
    if kw in ["None", "null", ""]:
        kw = None
        
    try:
        res = skill_db_search(args.question_type, kw)
        print(json.dumps(res, ensure_ascii=False, indent=2))
    except Exception as e:
        print(json.dumps({"error": str(e)}, ensure_ascii=False))
