from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base, Appointment as AppointmentModel
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from fastapi import Path

#load environment variables from .env file
load_dotenv()
# ----------------------
# Βάλε εδώ το DATABASE_URL από Railway
# π.χ. "postgresql://username:password@host:5432/databasename"
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")
# ----------------------

# Σύνδεση με PostgreSQL
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Δημιουργεί τον πίνακα αν δεν υπάρχει
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Appointment MVP Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Το URL του React frontend
    allow_credentials=True,
    allow_methods=["*"],  # Επιτρέπει GET, POST, OPTIONS κλπ.
    allow_headers=["*"],
)

# Pydantic model για validation
class Appointment(BaseModel):
    name: str
    phone: str
    date: str
    time: str

# ----------------------
# Endpoints
# ----------------------

@app.post("/appointments")
def create_appointment(appointment: Appointment):
    db = SessionLocal()
    try:
        db_appointment = AppointmentModel(**appointment.dict())
        db.add(db_appointment)
        db.commit()
        db.refresh(db_appointment)
        return {"message": "Appointment created!", "appointment": appointment}
    finally:
        db.close()

@app.get("/appointments")
def get_appointments():
    db = SessionLocal()
    try:
        appointments = db.query(AppointmentModel).all()
        return appointments
    finally:
        db.close()

@app.delete("/appointments/{appointment_id}")
def delete_appointment(appointment_id: int):
    db = SessionLocal()
    try:
        appointment = db.query(AppointmentModel).filter(AppointmentModel.id == appointment_id).first()
        if not appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        db.delete(appointment)
        db.commit()
        return {"message": "Appointment deleted!"}
    finally:
        db.close()
@app.put("/appointments/{appointment_id}")
def update_appointment(appointment_id: int, updated: Appointment):
    db = SessionLocal()
    try:
        appointment = db.query(AppointmentModel).filter(AppointmentModel.id == appointment_id).first()
        if not appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        for key, value in updated.dict().items():
            setattr(appointment, key, value)
        db.commit()
        db.refresh(appointment)
        return {"message": "Appointment updated!", "appointment": updated}
    finally:
        db.close()