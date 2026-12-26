# S.A.F.E. Pass (Secure, Anonymous, Fear Free Exit)

A privacy-first, zero-shame safe ride prototype designed to prevent teen impaired driving by removing fear of parental punishment and eliminating invasive GPS tracking.

## Problem & Behavioral Design
Teenagers often risk driving impaired because they fear parental anger or location surveillance more than an accident. Informed by Registered Behavior Technician (RBT) crisis de-escalation principles, S.A.F.E. Pass lowers cognitive load during high-stress moments through a calm, judgment-free interface and clear reassurance.

## Technical & Cybersecurity Architecture
* **Zero-PII SQLite Ledger (`backend/database.py`):** Tracks anonymous school or community voucher pools and aggregate safe ride counts without storing names, phone numbers, or addresses.
* **Volatile RAM Vault (`backend/main.py`):** Stores active pickup zones strictly in temporary computer memory (`active_trips_ram`) behind a cryptographic one-time token (`secrets.token_urlsafe`) and permanently deletes the record upon ride completion.
* **Local Zero-PII AI Wellness Triage:** Scans optional teen status notes locally in RAM for acute medical risk flags, routes priority wellness alerts, generates calm de-escalating guardian SMS updates without location leaks, and discards the raw text immediately.
* **Low Cognitive Load Frontend (`frontend/src/App.jsx`):** Built with React and Vite using soothing dark slate colors, large tap targets, and a three-step exit flow.

## Running Locally
1. **Backend:**
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --reload
