from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
from main import main  # reuse your existing timetable generation

# CORS middleware
from fastapi.middleware.cors import CORSMiddleware
from fastapi import UploadFile, File
import shutil, os

UPLOAD_DIR = "uploaded_inputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)


app = FastAPI()

# Allow your local frontend to call the API:
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Store the latest timetable
timetable_cache = None

class StudentRequest(BaseModel):
    student_id: str
@app.post("/upload-file")
async def upload_file(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"status": "success", "filename": file.filename}

@app.post("/generate-timetable")
def generate_timetable():
    global timetable_cache
    timetable_cache = main(return_df=True)  # modified main to return df
    if timetable_cache is None:
        return {"status": "error", "message": "Could not generate timetable"}
    return {"status": "success", "timetable": timetable_cache.to_dict(orient="records")}

@app.post("/student-timetable")
def student_timetable(req: StudentRequest):
    global timetable_cache
    if timetable_cache is None:
        return {"status": "error", "message": "No timetable generated yet"}
    
    student_df = timetable_cache[timetable_cache['Batch/Group ID'].str.contains(req.student_id, na=False)]
    if student_df.empty:
        return {"status": "error", "message": f"No timetable found for student {req.student_id}"}
    
    return {
        "status": "success",
        "student_id": req.student_id,
        "timetable": student_df[['Day', 'Time', 'Course ID', 'Faculty ID', 'Room ID']].to_dict(orient="records")
    }
