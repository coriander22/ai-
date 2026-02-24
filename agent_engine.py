import json
from zhipuai import ZhipuAI
from skills import skill_db_search, skill_style_rewrite, skill_case_rag, skill_create_full_paper, skill_chitchat, skill_exam_intent

# 1. Initialize Client
# Reusing the key from utils.py for consistency
client = ZhipuAI(api_key="e00cbf389b83426e9893cdeecef8e3de.rmeriLT0SW9wthnW")

# 2. Tools Configuration
tools = [
    {
        "type": "function",
        "function": {
            "name": "skill_db_search",
            "description": "从本地题库中检索名词解释、简答题或真题。当用户明确要求‘名词解释’、‘名词’、‘简答题’、‘真题’、‘原题’时使用。即使没有指定具体考点（如只说‘来个名词’），也应调用此工具并将 keyword 设为 null。",
            "parameters": {
                "type": "object",
                "properties": {
                    "question_type": {
                        "type": "string",
                        "description": "题型，必须是 '名词解释' (或 '名词'), '简答题', '真题' 之一",
                    },
                    "keyword": {
                        "type": "string",
                        "description": "考点关键词，如 '数字政府'。如果不指定或用户只说了题型，则必须为 null。",
                    }
                },
                "required": ["question_type"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "skill_style_rewrite",
            "description": "模拟历年真题风格出题。当用户想做‘模拟题’、‘改写题’或练习某个考点的变式时使用。",
            "parameters": {
                "type": "object",
                "properties": {
                    "keyword": {
                        "type": "string",
                        "description": "考点关键词。如果不指定则为 null。",
                    }
                },
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "skill_case_rag",
            "description": "结合时政材料出案例分析题。当用户想做‘案例题’、‘时政题’时使用。",
            "parameters": {
                "type": "object",
                "properties": {
                    "keyword": {
                        "type": "string",
                        "description": "考点关键词。如果不指定则为 null。",
                    }
                },
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "skill_create_full_paper",
            "description": "生成一套完整的模拟试卷数据。警告：仅当用户明确要求“执行组卷”、“生成试卷数据”或已经在考试模式中时调用。如果用户只是表达“想考试”、“一键组卷”的意愿，请使用 skill_exam_intent。",
            "parameters": {
                "type": "object",
                "properties": {},
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "skill_exam_intent",
            "description": "处理用户进入“模拟考场”、“一键组卷”或“我要考试”的请求。当用户表达想考试的意图时调用此工具，用于唤起前端的考试确认弹窗。",
            "parameters": {
                "type": "object",
                "properties": {
                    "user_input": {
                        "type": "string",
                        "description": "用户的原始输入内容"
                    }
                }
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "skill_chitchat",
            "description": "闲聊、问候或意图不清时的兜底回复。当用户说‘你好’、‘你是谁’，或者用户的问题与出题、考试完全无关时调用。不要用于任何与出题相关的请求。",
            "parameters": {
                "type": "object",
                "properties": {
                    "user_input": {
                        "type": "string",
                        "description": "用户的原始输入内容。",
                    }
                },
                "required": ["user_input"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "skill_random_dispatch",
            "description": "模糊意图处理器。仅当用户指令模糊（如‘出一道题’、‘出个数字政府的题’），且**未指定具体题型（如名词解释、简答题）**时调用。如果用户明确说了‘名词解释’或‘简答题’，请不要调用此工具。",
            "parameters": {
                "type": "object",
                "properties": {
                    "keyword": {
                        "type": "string",
                        "description": "考点关键词。如果不指定则为 null。",
                    }
                },
            }
        }
    }
]

def get_response(user_prompt: str):
    """
    Handles user prompt by dispatching to appropriate tools via ZhipuAI GLM.
    Generator that yields status updates and final result.
    """
    yield {"status": "thinking", "message": "出题助理正在拆解您的命题需求..."}
    
    # 0. Quick Bypass for "full exam"
    if user_prompt.strip() == "执行全真组卷生成任务":
        yield {"status": "calling", "message": "正在召集出题专家组全速组卷中..."}
        for update in skill_create_full_paper():
            if isinstance(update, str):
                yield {"status": "calling", "message": update}
            else:
                yield update
        return

    messages = [
        {"role": "system", "content": "你是考研出题助手。请根据用户需求调用合适的工具生成题目。"},
        {"role": "user", "content": user_prompt}
    ]

    # Step 1: Call GLM with tools
    response = client.chat.completions.create(
        model="glm-4-flash",
        messages=messages,
        tools=tools,
        tool_choice="auto"
    )

    # Step 2: Parse response
    tool_calls = response.choices[0].message.tool_calls
    
    if not tool_calls:
        yield "抱歉，我没能理解您的意图，请尝试更具体的指令（如‘出一道名词解释’）。"
        return

    # Step 3: Execute tool
    for tool_call in tool_calls:
        function_name = tool_call.function.name
        function_args = json.loads(tool_call.function.arguments)
        
        # Friendly progress message based on function name
        progress_message = f"正在调用 {function_name}..."
        if function_name == "skill_create_full_paper":
            progress_message = "正在召集出题专家组全速组卷中..."
        elif function_name == "skill_db_search":
            progress_message = "正在检索历年真题库与高频考点..."
        elif function_name == "skill_style_rewrite":
            progress_message = "AI命题专家正在进行风格迁移，编制模拟题..."
        elif function_name == "skill_case_rag":
            progress_message = "正在分析时政热点材料，构建案例情境..."
        elif function_name == "skill_random_dispatch":
            progress_message = "正在为您随机抽取题目..."

        yield {"status": "calling", "message": progress_message}
        
        try:
            if function_name == "skill_db_search":
                result = skill_db_search(**function_args)
                yield result
                
            elif function_name == "skill_style_rewrite":
                result = skill_style_rewrite(**function_args)
                yield result
                
            elif function_name == "skill_case_rag":
                result = skill_case_rag(**function_args)
                yield result
                
            elif function_name == "skill_create_full_paper":
                for update in skill_create_full_paper():
                    if isinstance(update, str):
                        yield {"status": "calling", "message": update}
                    else:
                        yield update
            
            elif function_name == "skill_exam_intent":
                yield skill_exam_intent(user_input=function_args.get("user_input"))
            
            elif function_name == "skill_random_dispatch":
                keyword = function_args.get("keyword")
                # Ensure we handle null keywords correctly if passed as string "None"
                if keyword == "None": 
                    keyword = None
                
                # Logic to determine which skill to dispatch to
                # If keyword is None -> skill_db_search (random real question)
                # If keyword is present -> skill_style_rewrite (simulated question)
                # This logic mimics the requirement: "出一道题" -> Real question; "出个数字政府的题" -> Simulated question
                
                if keyword:
                    yield {"status": "calling", "message": f"正在为您生成关于‘{keyword}’的模拟题..."}
                    result = skill_style_rewrite(keyword=keyword)
                else:
                    yield {"status": "calling", "message": "正在为您随机抽取一道真题..."}
                    result = skill_db_search(question_type="简答题", keyword=None) # Default to short answer for random
                yield result

            elif function_name == "skill_chitchat":
                user_input_arg = function_args.get("user_input", "")
                result = skill_chitchat(user_input=user_input_arg)
                yield result

            else:
                yield f"Error: Unknown function {function_name}"
                
        except Exception as e:
            yield f"Error executing {function_name}: {str(e)}"
            
    yield {"status": "done", "data": None} # Signal completion

if __name__ == "__main__":
    test_prompt = "帮我针对‘新质生产力’出一道模拟题"
    print(f"User: {test_prompt}")
    print("-" * 20)
    result = get_response(test_prompt)
    print(result)
