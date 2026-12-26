import sqlite3

DB_NAME = "safepass_metrics.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS voucher_pools (
            pool_id TEXT PRIMARY KEY,
            sponsor_name TEXT NOT NULL,
            remaining_rides INTEGER NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS impact_metrics (
            metric_name TEXT PRIMARY KEY,
            count INTEGER NOT NULL
        )
    """)

    cursor.execute("INSERT OR IGNORE INTO voucher_pools VALUES ('SCHOOL_01', 'County Youth Safe Ride Fund', 50)")
    cursor.execute("INSERT OR IGNORE INTO impact_metrics VALUES ('completed_safe_rides', 142)")

    conn.commit()
    conn.close()

def claim_anonymous_voucher(pool_id: str) -> bool:
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT remaining_rides FROM voucher_pools WHERE pool_id = ?", (pool_id,))
    row = cursor.fetchone()

    if row and row[0] > 0:
        cursor.execute("UPDATE voucher_pools SET remaining_rides = remaining_rides - 1 WHERE pool_id = ?", (pool_id,))
        conn.commit()
        conn.close()
        return True

    conn.close()
    return False

def increment_safe_ride_counter():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("UPDATE impact_metrics SET count = count + 1 WHERE metric_name = 'completed_safe_rides'")
    conn.commit()
    conn.close()
