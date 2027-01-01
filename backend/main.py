import secrets
from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import database

app = FastAPI(title="S.A.F.E. Pass Privacy & AI Triage Engine")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
database.init_db()

# Only anonymous token-to-expiration metadata is held in RAM. No pickup,
# destination, contact alias, or status note is retained after the request.
active_trips_ram: dict[str, str] = {}


class RideRequest(BaseModel):
    # Phase 1 fields remain accepted for client compatibility. Location and
    # contact values are intentionally ignored and never retained or returned.
    pool_id: str
    pickup_zone: str
    safe_dropoff: str
    guardian_contact_alias: str
    optional_status_note: Optional[str] = ""


def analyze_crisis_and_draft_sms(note: str, alias: str = "", short_token: str = "") -> dict:
    cleaned = note.lower().strip()
    medical_flags = [
        "pass out", "passing out", "dizzy", "vomit", "throwing up",
        "unconscious", "hurt", "bleeding", "overdose", "can't breathe",
    ]
    is_urgent = any(flag in cleaned for flag in medical_flags)
    if is_urgent:
        triage_level = "PRIORITY_WELLNESS_CHECK"
        teen_guidance = (
            "We noticed you might not feel well. A safe ride is dispatched immediately. "
            "Stay near a trusted friend or well lit area, and call 911 if symptoms worsen."
        )
        guardian_sms = (
            "S.A.F.E. Pass Priority Update: A safe ride was requested and a wellness concern was flagged. "
            f"A verified driver is en route. Ref: {short_token}"
        )
    else:
        triage_level = "STANDARD_SAFE_EXIT"
        teen_guidance = "Take a deep breath. You made a smart, safe choice. Your ride is confirmed and zero questions will be asked."
        guardian_sms = f"S.A.F.E. Pass Update: A verified safe ride was requested. No action is needed right now. Ref: {short_token}"
    return {"triage_level": triage_level, "teen_guidance": teen_guidance, "guardian_sms": guardian_sms}


@app.get("/api/pools")
def list_pools():
    return {"pools": database.get_pools()}


@app.get("/api/partner/stats")
def partner_stats():
    return database.get_partner_stats()


@app.post("/api/request-ride")
def request_safe_ride(request: RideRequest):
    receipt_id = secrets.token_urlsafe(24)
    receipt = database.claim_voucher_with_receipt(request.pool_id, receipt_id)
    if receipt is None:
        raise HTTPException(status_code=400, detail="No vouchers remaining in this community pool.")

    # Keep the Phase 1 trip_token and completion contract, while making it an
    # anonymous random identifier with the same 24-hour lifetime as the receipt.
    trip_token = secrets.token_urlsafe(16)
    active_trips_ram[trip_token] = receipt["expires_at"]
    ai_result = analyze_crisis_and_draft_sms(request.optional_status_note or "", "", trip_token[:6])
    return {
        "trip_token": trip_token,
        "receipt_id": receipt["receipt_id"],
        "expires_at": receipt["expires_at"],
        "status": "DRIVER_EN_ROUTE",
        "triage_level": ai_result["triage_level"],
        "message": ai_result["teen_guidance"],
        "guardian_sms_simulation": ai_result["guardian_sms"],
        "privacy_note": "Status note processed for triage and discarded; personal details are not retained.",
    }


@app.post("/api/complete-ride/{trip_token}")
def complete_safe_ride(trip_token: str):
    expires_at = active_trips_ram.get(trip_token)
    if expires_at is None:
        raise HTTPException(status_code=404, detail="Trip token invalid or already purged.")
    if datetime.fromisoformat(expires_at) <= datetime.now(timezone.utc):
        active_trips_ram.pop(trip_token, None)
        raise HTTPException(status_code=404, detail="Trip token invalid or already purged.")
    del active_trips_ram[trip_token]
    database.increment_safe_ride_counter()
    return {
        "status": "COMPLETED_AND_WIPED",
        "privacy_audit": "Personal trip details were not retained; anonymous trip state has been purged.",
    }
