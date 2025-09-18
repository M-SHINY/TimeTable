# app.py
from fastapi import FastAPI
from main import generate_timetable

app = FastAPI()

@app.get("/")
def root():
    return {"msg": "Timetable API is running 🚀"}

@app.get("/timetable")
def get_timetable():
    df = generate_timetable()
    if df.empty:
        return {"error": "Could not generate timetable"}
    return df.to_dict(orient="records")
