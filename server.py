from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from agent_engine import get_response
import uvicorn
import json
import asyncio
import os
import shutil
import pandas as pd
from utils import build_vector_db

app = FastAPI()

# Constants
PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))
EXCEL_PATH = os.path.join(PROJECT_ROOT, "名词解释库.xlsx")
DOCS_DIR = os.path.join(PROJECT_ROOT, "docs")
DB_PATH = os.path.join(PROJECT_ROOT, "vector_db")

# Ensure directories exist
os.makedirs(DOCS_DIR, exist_ok=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

async def generate_sse(message: str):
    try:
        # get_response is now a generator
        for event in get_response(message):
            # Format as SSE
            yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
            # Small delay to ensure events are sent distinctly if needed, 
            # though in synchronous generator it blocks anyway. 
            # If get_response was async generator, we would await.
            await asyncio.sleep(0.01) 
    except Exception as e:
        error_event = {"status": "error", "message": str(e)}
        yield f"data: {json.dumps(error_event, ensure_ascii=False)}\n\n"

@app.post("/api/chat")
async def chat(request: ChatRequest):
    print(f"Received message: {request.message}")
    return StreamingResponse(generate_sse(request.message), media_type="text/event-stream")

@app.post("/api/upload/excel")
async def upload_excel(file: UploadFile = File(...), mode: str = Form(...)):
    """
    Upload Excel file to update knowledge base.
    mode: 'overwrite' or 'append'
    """
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload an Excel file.")

    try:
        if mode == 'overwrite':
            # Save directly to EXCEL_PATH
            with open(EXCEL_PATH, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            return {"status": "success", "message": "Excel database overwritten successfully."}
        
        elif mode == 'append':
            # Read existing file
            if os.path.exists(EXCEL_PATH):
                try:
                    existing_xls = pd.ExcelFile(EXCEL_PATH)
                    existing_sheet1 = pd.read_excel(existing_xls, 'Sheet1') if 'Sheet1' in existing_xls.sheet_names else pd.DataFrame()
                    existing_sheet2 = pd.read_excel(existing_xls, 'Sheet2') if 'Sheet2' in existing_xls.sheet_names else pd.DataFrame()
                except Exception as e:
                    # If existing file is corrupt, treat as empty
                    print(f"Error reading existing Excel: {e}")
                    existing_sheet1 = pd.DataFrame()
                    existing_sheet2 = pd.DataFrame()
            else:
                existing_sheet1 = pd.DataFrame()
                existing_sheet2 = pd.DataFrame()

            # Read new file (save to temp first)
            temp_path = os.path.join(PROJECT_ROOT, f"temp_{file.filename}")
            with open(temp_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            try:
                new_xls = pd.ExcelFile(temp_path)
                new_sheet1 = pd.read_excel(new_xls, 'Sheet1') if 'Sheet1' in new_xls.sheet_names else pd.DataFrame()
                new_sheet2 = pd.read_excel(new_xls, 'Sheet2') if 'Sheet2' in new_xls.sheet_names else pd.DataFrame()
            finally:
                if os.path.exists(temp_path):
                    os.remove(temp_path)

            # Append data
            if not new_sheet1.empty:
                existing_sheet1 = pd.concat([existing_sheet1, new_sheet1], ignore_index=True).drop_duplicates()
            if not new_sheet2.empty:
                existing_sheet2 = pd.concat([existing_sheet2, new_sheet2], ignore_index=True).drop_duplicates()

            # Save back
            with pd.ExcelWriter(EXCEL_PATH) as writer:
                existing_sheet1.to_excel(writer, sheet_name='Sheet1', index=False)
                existing_sheet2.to_excel(writer, sheet_name='Sheet2', index=False)
            
            return {"status": "success", "message": "Excel database updated successfully."}
        
        else:
            raise HTTPException(status_code=400, detail="Invalid mode. Use 'overwrite' or 'append'.")

    except Exception as e:
        print(f"Error processing Excel upload: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process file: {str(e)}")

@app.post("/api/upload/pdf")
async def upload_pdf(file: UploadFile = File(...), mode: str = Form(...)):
    """
    Upload PDF file to update vector database.
    mode: 'overwrite' or 'append'
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF file.")

    try:
        if mode == 'overwrite':
            # Clear docs directory
            if os.path.exists(DOCS_DIR):
                shutil.rmtree(DOCS_DIR)
            os.makedirs(DOCS_DIR)
            
            # Save new file
            file_path = os.path.join(DOCS_DIR, file.filename)
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
                
            # Rebuild DB
            build_vector_db(DOCS_DIR, DB_PATH)
            return {"status": "success", "message": "Vector database overwritten successfully."}

        elif mode == 'append':
            # Save new file
            file_path = os.path.join(DOCS_DIR, file.filename)
            # Check if file exists, maybe rename? Or just overwrite that specific file?
            # User said "Keep original file" (retain existing knowledge). Overwriting a file with same name usually updates it.
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            # Rebuild DB (scanning all)
            # Note: This might be slow for many files. Ideally we'd add just one, but build_vector_db currently rebuilds all.
            # Assuming build_vector_db handles directory now (I modified it in previous turn).
            build_vector_db(DOCS_DIR, DB_PATH)
            return {"status": "success", "message": "Vector database updated successfully."}
        
        else:
            raise HTTPException(status_code=400, detail="Invalid mode. Use 'overwrite' or 'append'.")

    except Exception as e:
        print(f"Error processing PDF upload: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process file: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
