
def skill_exam_intent(user_input: str = None) -> dict:
    """
    Handles user intent to start an exam or enter exam mode.
    Returns a command to open the exam dialog on the frontend.
    """
    return {
        "type": "command",
        "content": "open_exam_dialog"
    }

if __name__ == "__main__":
    print(skill_exam_intent())
