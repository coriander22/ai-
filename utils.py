from zhipuai import ZhipuAI
from typing import List, Any
import re
import os
from langchain_core.embeddings import Embeddings
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from pypdf import PdfReader

# Initialize ZhipuAI client with the provided API key
client = ZhipuAI(api_key="e00cbf389b83426e9893cdeecef8e3de.rmeriLT0SW9wthnW")

def call_llm(prompt: str, model: str = "glm-4-flash") -> str:
    """
    Calls the Zhipu AI LLM with the given prompt.
    
    Args:
        prompt (str): The input text prompt for the model.
        model (str): The model version to use. Defaults to "glm-4-flash".
        
    Returns:
        str: The generated text content from the model.
        
    Raises:
        Exception: Propagates any exceptions that occur during the API call (handled internally to print error and return empty string or error message if preferred, 
                   but per instructions 'handle possible API errors' implies we should catch them).
    """
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "user", "content": prompt}
            ],
            temperature=0.5,
            top_p=0.4
        )
        # Extract and return the content
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error calling Zhipu AI: {e}")
        return f"Error: {str(e)}"

class ZhipuAIEmbeddings(Embeddings):
    """ZhipuAI Embeddings wrapper."""
    
    def __init__(self, client: Any = None):
        self.client = client or ZhipuAI(api_key="e00cbf389b83426e9893cdeecef8e3de.rmeriLT0SW9wthnW")
        
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """Embed search docs."""
        embeddings = []
        for text in texts:
            response = self.client.embeddings.create(
                model="embedding-2",
                input=text
            )
            embeddings.append(response.data[0].embedding)
        return embeddings
        
    def embed_query(self, text: str) -> List[float]:
        """Embed query text."""
        response = self.client.embeddings.create(
            model="embedding-2",
            input=text
        )
        return response.data[0].embedding

def load_and_split_pdf(file_path: str) -> List[Document]:
    """
    Load PDF and split by case number using regex.
    Regex: r'\d+\.' or r'案例\d+'
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
        
    reader = PdfReader(file_path)
    full_text = ""
    for page in reader.pages:
        full_text += page.extract_text() + "\n"
        
    # Split text by regex
    # Pattern to match "1. " or "案例1" at start of lines or preceded by newline
    # We want to capture the delimiter to know where it starts, but split keeps delimiters if in group.
    # Strategy: Replace the delimiter with a special separator, then split.
    
    # Regex to find case headers: looks for newline followed by number and dot, or '案例' and number
    # Examples: "\n1. ", "\n案例1 "
    # We normalized newlines earlier.
    
    # Let's try to identify all indices first.
    # Pattern: (?:\n|^)\s*(?:\d+\.|案例\d+)
    
    pattern = r'(?:\n|^)\s*(?:\d+\.|案例\d+)'
    
    # Split using re.split but keep the delimiter to reconstruct if needed, 
    # or better: iterate and slice.
    
    splits = re.split(f'({pattern})', full_text)
    
    documents = []
    current_case = ""
    
    # splits will be [preamble, delimiter1, content1, delimiter2, content2, ...]
    # Skip preamble if it's just title/intro
    
    for i in range(1, len(splits), 2):
        header = splits[i]
        content = splits[i+1] if i+1 < len(splits) else ""
        case_text = header + content
        if len(case_text.strip()) > 50: # Filter out too short fragments
            documents.append(Document(page_content=case_text.strip(), metadata={"source": file_path}))
            
    return documents

def build_vector_db(source_path: str, db_path: str = "vector_db"):
    """
    Build FAISS vector database from PDF(s).
    source_path: Can be a file path or a directory path.
    """
    documents = []
    
    if os.path.isfile(source_path):
        if source_path.lower().endswith('.pdf'):
            print(f"Loading PDF from {source_path}...")
            documents.extend(load_and_split_pdf(source_path))
    elif os.path.isdir(source_path):
        print(f"Scanning directory {source_path} for PDFs...")
        for filename in os.listdir(source_path):
            if filename.lower().endswith('.pdf'):
                file_path = os.path.join(source_path, filename)
                print(f"Loading PDF from {file_path}...")
                try:
                    documents.extend(load_and_split_pdf(file_path))
                except Exception as e:
                    print(f"Error loading {file_path}: {e}")
    
    print(f"Total split documents: {len(documents)}")
    
    if not documents:
        print("No documents found to index.")
        return None
        
    embeddings = ZhipuAIEmbeddings(client=client)
    print("Creating vector store...")
    db = FAISS.from_documents(documents, embeddings)
    
    print(f"Saving vector store to {db_path}...")
    db.save_local(db_path)
    return db

def get_retriever(db_path: str = "vector_db"):
    """
    Load vector store and return retriever.
    """
    embeddings = ZhipuAIEmbeddings(client=client)
    if os.path.exists(db_path):
        db = FAISS.load_local(db_path, embeddings, allow_dangerous_deserialization=True)
        return db.as_retriever(search_kwargs={"k": 1})
    return None
