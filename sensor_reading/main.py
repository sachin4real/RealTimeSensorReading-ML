from datetime import datetime
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

readings_db = []

class SensorReading(BaseModel):
    device_id: str
    distance_cm: float
    timestamp: datetime

@app.get("/")
def root():
    return {"message": "ESP32 HC-SR04 API is running"}

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.post("/api/readings")
def create_reading(reading: SensorReading):
    readings_db.append(reading.model_dump())
    return {
        "message": "Reading stored successfully",
        "data": reading
    }

@app.get("/api/readings")
def get_all_readings():
    return {
        "count": len(readings_db),
        "data": readings_db
    }

@app.get("/api/readings/latest")
def get_latest_reading():
    if not readings_db:
        return {"message": "No readings found", "data": None}

    return {
        "message": "Latest reading fetched successfully",
        "data": readings_db[-1]
    }