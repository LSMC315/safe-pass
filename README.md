# S.A.F.E. Pass (Secure, Anonymous, Fear Free Exit)

A privacy-first, zero-shame safe ride platform protecting drivers and passengers across school and campus communities through ephemeral trip tokens, zero-PII voucher pools, and local AI wellness triage.

## Core Mission & Three-Pillar Impact
* **Students and Young Adults (Primary Users):** Designed with a calm, low-cognitive-load interface so students and young adults can request a safe exit in seconds without fear of judgment.
* **School and Campus Communities (Voucher Sponsors):** School and campus communities fund anonymous ride pools so cost is never a barrier to getting home safely.
* **Drivers and Passengers (Road Safety Mission):** Every completed trip protects drivers and passengers by replacing impaired driving decisions with a trusted, judgment-free ride.

## Problem & Behavioral Design
Students and young adults often hesitate to ask for a ride home from unsafe situations because they fear parental conflict, disciplinary consequences, or invasive GPS surveillance. Informed by behavioral crisis de-escalation principles, S.A.F.E. Pass lowers cognitive load during high-stress moments with a calm, judgment-free interface and clear reassurance.

## Technical & Cybersecurity Architecture
* **Zero-PII Voucher Ledger (`backend/database.py`):** Manages anonymous ride pools funded by school and campus communities and tracks aggregate safety impact without storing names, phone numbers, or addresses.
* **Ephemeral Memory Vault (`backend/main.py`):** Holds active pickup zones strictly in auto-purging temporary session memory behind a cryptographic one-time token (`secrets.token_urlsafe`) and permanently clears the record upon arrival.
* **Local Zero-PII AI Wellness Triage:** Scans optional status notes inside ephemeral memory for acute wellness risks, upgrades priority alerts when needed, drafts calm de-escalating guardian SMS updates without location leaks, and discards the raw text immediately.
* **Low Cognitive Load Frontend (`frontend/src/App.jsx`):** Built with React and Vite using soothing dark slate colors, large tap targets, and a three-step exit flow.

## Running Locally
1. **Backend:**
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --reload
