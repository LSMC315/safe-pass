# S.A.F.E. Pass (Secure, Anonymous, Fear Free Exit)

A privacy-first, zero-shame safe ride platform protecting drivers and passengers across school and campus communities through ephemeral trip tokens, zero-PII voucher pools, and local AI wellness triage.

## Core Mission & Three-Pillar Impact
* **Students and Young Adults (Primary Users):** Designed with a calm, low-cognitive-load interface so students and young adults can request a safe exit in seconds without fear of judgment.
* **School and Campus Communities (Voucher Sponsors):** School and campus communities fund anonymous ride pools so cost is never a barrier to getting home safely.
* **Drivers and Passengers (Road Safety Mission):** Every completed trip protects drivers and passengers by replacing impaired driving decisions with a trusted, judgment-free ride.

## Problem & Behavioral Design
Students and young adults often hesitate to ask for a safe ride home because they feel embarrassed or judged, worry about high rideshare fares, or do not want a saved history of where they have been tied to their name. Informed by behavioral crisis de-escalation principles, S.A.F.E. Pass lowers cognitive load during high-stress moments with a calm, judgment-free interface and clear reassurance.

## Technical & Cybersecurity Architecture
* **Zero-PII Voucher Ledger (`backend/database.py`):** Manages anonymous ride pools funded by school and campus communities and tracks aggregate safety impact without storing names, phone numbers, or addresses.
* **Ephemeral Memory Vault (`backend/main.py`):** Holds active pickup zones strictly in auto-purging temporary session memory behind a cryptographic one-time token (`secrets.token_urlsafe`) and permanently clears the record upon arrival.
* **Local Zero-PII AI Wellness Triage:** Scans optional status notes inside ephemeral memory for acute wellness risks, upgrades priority alerts when needed, drafts calm de-escalating trusted-contact SMS updates without location leaks, and discards the raw text immediately.
* **Low Cognitive Load Frontend (`frontend/src/App.jsx`):** Built with React and Vite using soothing dark slate colors, large tap targets, and a three-step exit flow.

## Real-World Fulfillment & Emergency Accountability
To guarantee physical rider safety without relying on unvetted volunteers, S.A.F.E. Pass operates as an anonymous voucher bridge over regulated transportation providers:
* **Licensed Commercial & Autonomous Dispatch:** Single-use prepaid vouchers dispatch vetted commercial rideshares (Uber/Lyft) or autonomous robotaxis (Waymo), which eliminate human driver interaction and remove fear of social judgment.
* **24-Hour Encrypted Safety Escrow (Break-Glass Protocol):** While the Phase 1 prototype demonstrates immediate memory erasure upon arrival, production deployment pairs commercial carrier trip telemetry with a 24-hour time-locked encrypted escrow. If a safety emergency occurs, law enforcement with valid legal authorization can match the carrier's trip ID to the temporary token; otherwise, the key is automatically shredded forever after 24 hours.

## Project Structure

```text
safe-pass/
├── backend/
│   ├── main.py          # FastAPI server handling one time security tokens, ephemeral RAM vault, and local AI wellness triage
│   └── database.py      # SQLite Zero PII voucher ledger tracking funded ride pools without storing personal identity data
├── frontend/
│   ├── public/
│   │   └── shield.svg   # Custom green safety shield browser tab icon
│   ├── src/
│   │   ├── App.jsx      # Three step low cognitive load React interface for calm safe ride requests
│   │   ├── App.css      # Oceanic Slate and Calm Seafoam frosted glass styling
│   │   └── main.jsx     # React application entry point
│   ├── index.html       # Main HTML wrapper configuring the S.A.F.E. Pass tab title and shield favicon
│   └── package.json     # Frontend dependencies and Vite development scripts
├── .gitignore           # Excludes virtual environments, local databases, and private configuration files
└── README.md            # Project overview, architecture, local setup guide, and milestone roadmap
```

* **Backend Folder (`backend/`):** Holds the Python server logic and database rules that issue anonymous ride tokens and scan optional wellness notes in temporary memory. *(Plain Language: The behind the scenes engine that processes safe rides without keeping personal records.)*
* **Frontend Folder (`frontend/`):** Contains the React user interface, custom shield icon, and calming Oceanic Slate and Seafoam styles. *(Plain Language: Everything the rider sees and taps on their screen.)*



## Running Locally
1. **Backend:**
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --reload
2. **Frontend:**
    ```bash
   cd frontend
   npm install
   npm run dev

## Hackathon Milestone History

| Phase | Hackathon Event | Release Tag | Submission Date | Core Features Delivered |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | **ForgeHacks December 2026** | `v1.0-forgehacks` | Dec 27, 2026 | Core MVP with Zero-PII SQLite voucher ledger, ephemeral memory trip vault, local Zero-PII AI wellness triage, and low-cognitive-load React UI. |
| **Phase 2** *(Planned)* | **Cosmo Hacks 2026** | `v2.0-cosmohacks` | Jan 18, 2027 | Expanded campus partner tools, usability enhancements, and multi-zone dispatch scaling. |
| **Phase 3** *(Planned)* | **Twilio Voice AI Hackathon** | `v3.0-twilio` | Jan 25, 2027 | Accessible voice and messaging outreach channels for hands-free safe ride requests. |
