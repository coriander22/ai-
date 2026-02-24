from utils import build_vector_db
import os

pdf_path = "/Users/coriander22/项目/ai出题/时政新闻.pdf"
db_path = "/Users/coriander22/项目/ai出题/vector_db"

if __name__ == "__main__":
    if os.path.exists(pdf_path):
        build_vector_db(pdf_path, db_path)
    else:
        print(f"PDF file not found at {pdf_path}")
