import json
from skill_db_search import skill_db_search as raw_db_search
from skill_style_rewrite import skill_style_rewrite as raw_style_rewrite
from skill_case_rag import skill_case_rag as raw_case_rag
from skill_create_full_paper import skill_create_full_paper as raw_create_paper
from skill_chitchat import skill_chitchat as raw_chitchat
from skill_exam_intent import skill_exam_intent as raw_exam_intent

def format_output(result: dict) -> dict:
    """Helper to format dictionary results into a structured dict for frontend."""
    # If result is already a dict with 'type', return it as is
    if isinstance(result, dict) and "type" in result:
        return result

    if "error" in result:
        return {"type": "error", "content": result['error']}
    
    # Handle skill_create_full_paper output (which is already a string)
    if isinstance(result, str):
        return {"type": "markdown", "content": result}
        
    # Handle skill_chitchat output (content is string)
    if "content" in result and not any(k in result for k in ["题目名称", "题目内容", "案例材料"]):
        return {"type": "markdown", "content": result["content"]}
        
    # Return structured data directly
    return {
        "type": "question",
        "data": {
            "title": result.get("题目名称"),
            "content": result.get("题目内容"),
            "material": result.get("案例材料"),
            "questions": result.get("案例设问"),
            "source": result.get("来源"),
            "topic": result.get("考点"),
            "notification": result.get("notification"),
            # "answer": result.get("标准答案") # Hidden as requested
        }
    }

def skill_db_search(question_type: str, keyword: str = None) -> dict:
    """Wrapper for skill_db_search returning structured dict."""
    res = raw_db_search(question_type, keyword)
    return format_output(res)

def skill_style_rewrite(keyword: str = None) -> dict:
    """Wrapper for skill_style_rewrite returning structured dict."""
    res = raw_style_rewrite(keyword)
    return format_output(res)

def skill_case_rag(keyword: str = None) -> dict:
    """Wrapper for skill_case_rag returning structured dict."""
    res = raw_case_rag(keyword)
    return format_output(res)

def skill_create_full_paper():
    """Wrapper for skill_create_full_paper returning generator of progress updates and final structured dict."""
    gen = raw_create_paper()
    for item in gen:
        # Check if item is JSON string of the paper
        if item.strip().startswith("{"):
            try:
                paper_data = json.loads(item)
                yield {"type": "exam_paper", "data": paper_data}
            except json.JSONDecodeError:
                yield {"type": "markdown", "content": item}
        else:
            # It is a progress message
            yield item

def skill_chitchat(user_input: str) -> dict:
    """Wrapper for skill_chitchat returning markdown content."""
    res = raw_chitchat(user_input)
    return format_output(res)

def skill_exam_intent(user_input: str = None) -> dict:
    """Wrapper for skill_exam_intent returning command."""
    return raw_exam_intent(user_input)
