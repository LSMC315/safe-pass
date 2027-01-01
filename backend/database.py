"""SQLite storage for aggregate voucher inventory and anonymous receipts.

No student or trip details are written here. Receipt rows contain only a
random identifier, pool key, and lifecycle timestamps.
"""

import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

DB_NAME = Path(__file__).resolve().with_name("safepass_metrics.db")

# Sponsor allocations are simulated demo inventory, not real sponsor commitments.
SEED_POOLS = (
    ("VC-POIN", "Valencia Poinciana Campus", "3255 Pleasant Hill Rd, Kissimmee", "Building 1 Main Entrance", "Valencia College", 40),
    ("VC-WEST", "Valencia West Campus", "1800 S. Kirkman Rd, Orlando", "Building 3 Student Development", "Valencia College", 50),
    ("VC-EAST", "Valencia East Campus", "701 N. Econlockhatchee Trl, Orlando", "Building 5 Library Lawn", "Valencia College", 45),
    ("VC-DT", "Valencia and UCF Downtown", "601 W. Livingston St, Orlando", "Union West Lobby", "Valencia College / UCF", 35),
    ("VC-OSC", "Valencia Osceola Campus", "1800 Denn John Ln, Kissimmee", "Building 2 Library Entrance", "Valencia College", 40),
    ("VC-NONA", "Valencia Lake Nona Campus", "12350 Narcoossee Rd, Orlando", "Building 1 Main Loop", "Valencia College", 35),
    ("VC-WP", "Valencia Winter Park Campus", "850 W. Morse Blvd, Winter Park", "Building 1 Courtyard", "Valencia College", 30),
    ("UCF-MAIN", "UCF Main Campus Partner Hub", "4000 Central Florida Blvd, Orlando", "Student Union Loop", "UCF Partner Fund", 60),
    ("SSC-SLM", "Seminole State Sanford/Lake Mary", "100 Weldon Blvd, Sanford", "Partnership Center", "Seminole State Partner Fund", 45),
)


def _connect():
    conn = sqlite3.connect(DB_NAME, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout = 10000")
    return conn


def init_db():
    with _connect() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS voucher_pools (
            pool_id TEXT PRIMARY KEY,
            sponsor_name TEXT NOT NULL,
            remaining_rides INTEGER NOT NULL CHECK (remaining_rides >= 0),
            campus_name TEXT,
            street_address TEXT,
            pickup_cue TEXT,
            sponsor_allocation INTEGER NOT NULL DEFAULT 50,
            claimed_rides INTEGER NOT NULL DEFAULT 0
        )""")
        # Upgrade an existing Phase 1 table in place without resetting its balance.
        existing = {row[1] for row in conn.execute("PRAGMA table_info(voucher_pools)")}
        for column, declaration in (
            ("campus_name", "TEXT"), ("street_address", "TEXT"),
            ("pickup_cue", "TEXT"), ("sponsor_allocation", "INTEGER NOT NULL DEFAULT 50"),
            ("claimed_rides", "INTEGER NOT NULL DEFAULT 0"),
        ):
            if column not in existing:
                conn.execute(f"ALTER TABLE voucher_pools ADD COLUMN {column} {declaration}")
        conn.execute("""CREATE TABLE IF NOT EXISTS impact_metrics (
            metric_name TEXT PRIMARY KEY, count INTEGER NOT NULL
        )""")
        conn.execute("""CREATE TABLE IF NOT EXISTS safety_receipts (
            receipt_id TEXT PRIMARY KEY,
            pool_id TEXT NOT NULL REFERENCES voucher_pools(pool_id),
            issued_at TEXT NOT NULL,
            expires_at TEXT NOT NULL
        )""")
        conn.execute("INSERT OR IGNORE INTO voucher_pools (pool_id,sponsor_name,remaining_rides,sponsor_allocation) VALUES ('SCHOOL_01','County Youth Safe Ride Fund',50,50)")
        for pool_id, campus, address, cue, sponsor, allocation in SEED_POOLS:
            conn.execute("""INSERT OR IGNORE INTO voucher_pools
                (pool_id,sponsor_name,remaining_rides,campus_name,street_address,pickup_cue,sponsor_allocation,claimed_rides)
                VALUES (?,?,?,?,?,?,?,0)""", (pool_id, sponsor, allocation, campus, address, cue, allocation))
        conn.execute("INSERT OR IGNORE INTO impact_metrics VALUES ('completed_safe_rides',142)")


def claim_voucher_with_receipt(pool_id: str, receipt_id: str | None = None) -> dict | None:
    """Atomically decrement a pool and issue a 24-hour anonymous receipt."""
    now = datetime.now(timezone.utc)
    expires = now + timedelta(hours=24)
    with _connect() as conn:
        conn.execute("BEGIN IMMEDIATE")
        updated = conn.execute("""UPDATE voucher_pools
            SET remaining_rides = remaining_rides - 1, claimed_rides = claimed_rides + 1
            WHERE pool_id = ? AND remaining_rides > 0""", (pool_id,))
        if updated.rowcount != 1:
            return None
        # The API supplies a cryptographically random id; the default preserves
        # compatibility for existing direct callers of this helper.
        if receipt_id is None:
            import secrets
            receipt_id = secrets.token_urlsafe(24)
        conn.execute("INSERT INTO safety_receipts VALUES (?,?,?,?)", (
            receipt_id, pool_id, now.isoformat(), expires.isoformat()
        ))
    return {"receipt_id": receipt_id, "issued_at": now.isoformat(), "expires_at": expires.isoformat()}


def claim_anonymous_voucher(pool_id: str) -> bool:
    """Phase 1 compatibility wrapper for callers that only need a boolean."""
    return claim_voucher_with_receipt(pool_id) is not None


def get_pools() -> list[dict]:
    with _connect() as conn:
        rows = conn.execute("""SELECT pool_id,campus_name,street_address,pickup_cue,
            sponsor_name,sponsor_allocation,remaining_rides,claimed_rides
            FROM voucher_pools WHERE campus_name IS NOT NULL ORDER BY pool_id""").fetchall()
    return [dict(row) for row in rows]


def get_partner_stats() -> dict:
    with _connect() as conn:
        row = conn.execute("""SELECT COALESCE(SUM(sponsor_allocation),0) AS allocated,
            COALESCE(SUM(claimed_rides),0) AS claimed,
            COALESCE(SUM(remaining_rides),0) AS available,
            COUNT(*) AS zones FROM voucher_pools WHERE campus_name IS NOT NULL""").fetchone()
        completed = conn.execute("SELECT count FROM impact_metrics WHERE metric_name='completed_safe_rides'").fetchone()
    return {"zones": row["zones"], "sponsor_allocated_rides": row["allocated"],
            "vouchers_claimed": row["claimed"], "vouchers_available": row["available"],
            "completed_safe_rides": completed["count"] if completed else 0}


def increment_safe_ride_counter():
    with _connect() as conn:
        conn.execute("UPDATE impact_metrics SET count = count + 1 WHERE metric_name = 'completed_safe_rides'")
