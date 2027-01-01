import { useState } from 'react';
import './App.css';

const API_HOST = "http://" + "127.0.0.1" + ":8000";

export default function App() {
  const [step, setStep] = useState(1);
  const [pickupZone, setPickupZone] = useState('Northside Campus District');
  const [safeDropoff, setSafeDropoff] = useState('Designated Home Zone A');
  const [guardianAlias, setGuardianAlias] = useState('Alex');
  const [statusNote, setStatusNote] = useState('');
  const [rideData, setRideData] = useState(null);
  const [wipeReceipt, setWipeReceipt] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRequestRide = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_HOST}/api/request-ride`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pool_id: 'SCHOOL_01',
          pickup_zone: pickupZone,
          safe_dropoff: safeDropoff,
          guardian_contact_alias: guardianAlias,
          optional_status_note: statusNote,
        }),
      });
      const data = await response.json();
      setRideData(data);
      setStep(3);
    } catch (err) {
      alert('Could not reach backend. Make sure Uvicorn is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRide = async () => {
    if (!rideData?.trip_token) return;
    setLoading(true);
    try {
      const response = await fetch(
        `${API_HOST}/api/complete-ride/${rideData.trip_token}`,
        { method: 'POST' }
      );
      const data = await response.json();
      setWipeReceipt(data);
      setStep(4);
    } catch (err) {
      alert('Error completing ride.');
    } finally {
      setLoading(false);
    }
  };

  const resetDemo = () => {
    setStep(1);
    setStatusNote('');
    setRideData(null);
    setWipeReceipt(null);
  };

  return (
    <div className="safe-container">
      <header className="safe-header">
        <span className="badge">ZERO TRACKING • EPHEMERAL MEMORY PRIVACY</span>
        <h1>S.A.F.E. Pass</h1>
        <p className="subtitle">Secure, Anonymous, Fear Free Exit</p>
      </header>

      <main className="safe-card">
        {step === 1 && (
          <div className="step-view">
            <h2>You are safe here.</h2>
            <p className="calm-text">
              Need a ride home right now? No judgment, no exact pickup address shared, and zero trip history saved to your name.
            </p>
            <button className="primary-btn" onClick={() => setStep(2)}>
              Request Free Safe Ride
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="step-view">
            <h2>Confirm Your Safe Exit</h2>
            <label>
              Current General Pickup Zone
              <input
                type="text"
                value={pickupZone}
                onChange={(e) => setPickupZone(e.target.value)}
              />
            </label>

            <label>
              Designated Safe Dropoff
              <select value={safeDropoff} onChange={(e) => setSafeDropoff(e.target.value)}>
                <option value="Designated Home Zone A">Designated Home Zone A</option>
                <option value="Trusted Contact Safe Zone B">Trusted Contact Safe Zone B</option>
                <option value="24/7 Community Safe Haven">24/7 Community Safe Haven</option>
              </select>
            </label>

            <label>
              First Name or Alias for Trusted Contact SMS
              <input
                type="text"
                value={guardianAlias}
                onChange={(e) => setGuardianAlias(e.target.value)}
              />
            </label>

            <label>
              Optional Wellness Check (Local AI Triage, wiped instantly)
              <input
                type="text"
                placeholder="Optional: e.g., feeling dizzy, phone at 5%"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
              />
            </label>

            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setStep(1)}>
                Back
              </button>
              <button className="primary-btn" onClick={handleRequestRide} disabled={loading}>
                {loading ? 'Securing Token...' : 'Dispatch Ride Now'}
              </button>
            </div>
          </div>
        )}

        {step === 3 && rideData && (
          <div className="step-view">
            <div className="status-pill">{rideData.triage_level}</div>
            <h2>Ride Confirmed</h2>
            <p className="calm-text">{rideData.message}</p>

            <div className="audit-box">
              <strong>One Time Encrypted Token:</strong>
              <code>{rideData.trip_token}</code>
              <p className="small-note">Status note processed in ephemeral memory and discarded immediately.</p>
            </div>

            <div className="sms-preview">
              <strong>Simulated Trusted Contact SMS Sent:</strong>
              <p>"{rideData.guardian_sms_simulation}"</p>
            </div>

            <button className="primary-btn" onClick={handleCompleteRide} disabled={loading}>
              {loading ? 'Purging Memory...' : 'Arrived Safely • Purge Ephemeral Data'}
            </button>
          </div>
        )}

        {step === 4 && wipeReceipt && (
          <div className="step-view">
            <h2>Memory Permanently Purged</h2>
            <p className="calm-text">{wipeReceipt.privacy_audit}</p>
            <div className="audit-box">
              <strong>Status:</strong> <code>{wipeReceipt.status}</code>
            </div>
            <button className="secondary-btn" onClick={resetDemo}>
              Start New Demo Session
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
