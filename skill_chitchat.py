
def skill_chitchat(user_input: str) -> dict:
    """
    Handles casual conversation, greetings, and fallback for unclear intents.
    Returns a dictionary with a 'content' key containing the response.
    """
    user_input = user_input.lower().strip()
    
    greetings = ["你好", "hello", "hi", "您好", "hey", "哈喽"]
    identity_queries = ["你是谁", "介绍一下自己", "你是什么", "who are you", "功能", "作用", "能做什么"]
    
    # Check for greetings
    if any(greet in user_input for greet in greetings):
        return {
            "content": "您好！我是您的公共管理考研出题助理。我可以为您提供历年真题检索、模拟题生成、时政案例分析以及一键组卷服务。请告诉我您想练习的考点（如“数字政府”）或题型（如“名词解释”），我们直接开始吧！"
        }
        
    # Check for identity/capability queries
    if any(query in user_input for query in identity_queries):
        return {
            "content": "我是专为公共管理考研学子打造的智能出题助理。我的核心技能包括：\n\n1. 真题检索：查阅历年名词解释和简答题（如“来个名词解释”）。\n2. 模拟出题：基于指定考点生成仿真模拟题（如“出个数字政府的模拟题”）。\n3. 案例分析：结合最新时政材料生成案例分析题（如“随机出个时政案例”）。\n4. 全真组卷：一键生成包含名词、简答和案例的完整试卷，支持模拟考场模式。\n\n请直接下达指令，我随时准备为您出题！"
        }
        
    # Fallback for misunderstood input
    return {
        "content": "抱歉，我暂时还理解不了您的问题。作为出题助理，我更擅长处理与公共管理考研相关的命题任务。\n\n您可以尝试这样问我：\n· “考考我‘新质生产力’的名词解释”\n· “出一道关于‘放管服改革’的简答题”\n· “随机来个时政案例分析”\n· “一键组卷”\n\n或者您可以换个更具体的问题试试？"
    }

if __name__ == "__main__":
    print(skill_chitchat("你好"))
    print(skill_chitchat("你是谁"))
    print(skill_chitchat("今天天气怎么样"))
