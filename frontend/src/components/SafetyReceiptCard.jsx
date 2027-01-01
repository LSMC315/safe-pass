import { useState } from 'react';
import { useCountdown } from '../hooks/useCountdown.js';
import {
  AlertIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  LockIcon,
  MapPinIcon,
  ShieldIcon,
} from './Icons.jsx';

export default function SafetyReceiptCard({
  rideData,
  selectedZone,
  onCompleteRide,
  loading,
}) {
  const [copied, setCopied] = useState(false);
  const { formatted, percentRemaining, isExpired } = useCountdown(
    rideData?.expires_at
  );

  const isPriority = rideData.triage_level === 'PRIORITY_WELLNESS_CHECK';
  const formattedExpiry = rideData.expires_at
    ? new Date(rideData.expires_at).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '24 hours from issue';

  const handleCopyReceipt = async () => {
    try {
      await navigator.clipboard.writeText(rideData.receipt_id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      className="glass-card receipt-card"
      aria-labelledby="receipt-heading"
    >
      <div>
        <h2 id="receipt-heading" className="section-heading">
          Your 24-Hour Safety Receipt
        </h2>
        <p className="calm-lead">{rideData.message}</p>
      </div>

      <div
        className={`triage-banner ${isPriority ? 'is-priority' : 'is-standard'}`}
        role={isPriority ? 'alert' : 'status'}
      >
        {isPriority ? <AlertIcon size={20} /> : <ShieldIcon size={20} />}
        <div>
          <span className="triage-banner-label">{rideData.triage_level}</span>
          <p>
            {isPriority
              ? 'Priority wellness check flagged. Stay in a well-lit area near others, and call 911 if symptoms worsen.'
              : 'Standard safe exit confirmed. No personal questions asked and zero ride history tied to your identity.'}
          </p>
        </div>
      </div>

      <div className="receipt-hero-grid">
        <div className="receipt-panel">
          <span className="receipt-panel-label">
            <LockIcon size={13} />
            <span>Anonymous Voucher Code</span>
          </span>
          <div className="voucher-code-row">
            <code className="voucher-code">{rideData.receipt_id}</code>
            <button
              type="button"
              className="btn-ghost"
              onClick={handleCopyReceipt}
              aria-label="Copy anonymous voucher code"
            >
              {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <p className="helper-text">
            Only this random code and its 24-hour timestamp are stored in the escrow
            ledger.
          </p>
        </div>

        <div className="receipt-panel">
          <span className="receipt-panel-label">
            <ClockIcon size={14} />
            <span>24-Hour Escrow Countdown</span>
          </span>
          <div
            className={`countdown-value${isExpired ? ' is-expired' : ''}`}
            aria-live="off"
          >
            {isExpired ? 'EXPIRED' : formatted}
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Remaining 24-hour safety escrow time"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percentRemaining)}
          >
            <div
              className={`progress-fill${percentRemaining < 15 ? ' is-warn' : ''}`}
              style={{ width: `${percentRemaining}%` }}
            />
          </div>
          <p className="helper-text">
            {isExpired
              ? 'Escrow window elapsed.'
              : `Auto-shreds at ${formattedExpiry}`}
          </p>
        </div>
      </div>

      {selectedZone && (
        <div className="pickup-callout">
          <span className="pickup-callout-title">
            <MapPinIcon size={15} />
            <span>Safe Pickup Hub Cue (Session Memory Only)</span>
          </span>
          <p className="pickup-callout-hub">{selectedZone.pickup_cue}</p>
          <p className="pickup-callout-campus">
            {selectedZone.campus_name} — {selectedZone.street_address}
          </p>
          <p className="helper-text" style={{ marginTop: '4px' }}>
            Held only in your browser tab for this trip and wiped when you finish.
          </p>
        </div>
      )}

      <div className="sms-preview">
        <span className="sms-preview-title">
          Simulated Trusted Contact SMS (No Location Shared)
        </span>
        <blockquote>&ldquo;{rideData.guardian_sms_simulation}&rdquo;</blockquote>
      </div>

      <details className="audit-details">
        <summary>Privacy &amp; Technical Audit Details</summary>
        <div className="audit-details-body">
          <p>
            <strong>Ephemeral Trip Token:</strong>{' '}
            <span className="audit-token">{rideData.trip_token}</span>
          </p>
          <p>{rideData.privacy_note}</p>
        </div>
      </details>

      <button
        type="button"
        className="btn-primary"
        onClick={onCompleteRide}
        disabled={loading}
      >
        <ShieldIcon size={18} />
        <span>
          {loading
            ? 'Purging Ephemeral Data...'
            : 'Arrived Safely • Purge Ephemeral Data'}
        </span>
      </button>
    </section>
  );
}
