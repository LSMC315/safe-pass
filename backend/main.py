import secrets
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import database

app = FastAPI(title="S.A.F.E. Pass Privacy & AI Triage Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

database.init_db()

# VOLATILE RAM VAULT: Exists only in temporary memory, never written to disk
active_trips_ram = {}

class RideRequest(BaseModel):
    pool_id: str
    pickup_zone: str
    safe_dropoff: str
    guardian_contact_alias: str
    optional_status_note: Optional[str] = ""

def analyze_crisis_and_draft_sms(note: str, alias: str, short_token: str) -> dict:
    cleaned = note.lower().strip()
    medical_flags = [
        "pass out", "passing out", "dizzy", "vomit", "throwing up",
        "unconscious", "hurt", "bleeding", "overdose", "can't breathe"
    ]

    is_urgent = any(flag in cleaned for flag in medical_flags)

    if is_urgent:
        triage_level = "PRIORITY_WELLNESS_CHECK"
        teen_guidance = (
            "We noticed you might not feel well. A safe ride is dispatched immediately. "
            "Stay near a trusted friend or well lit area, and call 911 if symptoms worsen."
        )
        guardian_sms = (
            f"S.A.F.E. Pass Priority Update: {alias} requested a safe ride home and flagged that they are not feeling well. "
            f"A verified driver is en route to bring them directly home. Please greet them calmly upon arrival. Ref: {short_token}"
        )
    else:
        triage_level = "STANDARD_SAFE_EXIT"
        teen_guidance = "Take a deep breath. You made a smart, safe choice. Your ride is confirmed and zero questions will be asked."
        guardian_sms = (
            f"S.A.F.E. Pass Update: {alias} requested a verified safe ride toward their designated home zone. "
            f"No action is needed from you right now. Ref: {short_token}"
        )

    return {
        "triage_level": triage_level,
        "teen_guidance": teen_guidance,
        "guardian_sms": guardian_sms
    }

@app.post("/api/request-ride")
def request_safe_ride(request: RideRequest):
    voucher_claimed = database.claim_anonymous_voucher(request.pool_id)
    if not voucher_claimed:
        raise HTTPException(status_code=400, detail="No vouchers remaining in this community pool.")

    trip_token = secrets.token_urlsafe(16)

    ai_result = analyze_crisis_and_draft_sms(
        request.optional_status_note or "",
        request.guardian_contact_alias,
        trip_token[:6]
    )

    active_trips_ram[trip_token] = {
        "pickup_zone": request.pickup_zone,
        "safe_dropoff": request.safe_dropoff,
        "triage_level": ai_result["triage_level"],
        "status": "DRIVER_EN_ROUTE"
    }

    return {
        "trip_token": trip_token,
        "status": "DRIVER_EN_ROUTE",
        "triage_level": ai_result["triage_level"],
        "message": ai_result["teen_guidance"],
        "guardian_sms_simulation": ai_result["guardian_sms"],
        "privacy_note": "Status note processed in volatile RAM and discarded immediately."
    }

@app.post("/api/complete-ride/{trip_token}")
def complete_safe_ride(trip_token: str):
    if trip_token not in active_trips_ram:
        raise HTTPException(status_code=404, detail="Trip token invalid or already purged.")

    del active_trips_ram[trip_token]
    database.increment_safe_ride_counter()

    return {
        "status": "COMPLETED_AND_WIPED",
        "privacy_audit": "All pickup location data has been permanently purged from volatile memory."
    }
