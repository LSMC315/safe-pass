import { useCallback, useEffect, useState } from 'react';
import './App.css';
import { fetchJson } from './config.js';
import { SAFE_DROPOFF_OPTIONS } from './constants/wellness.js';
import { useAccessibility } from './hooks/useAccessibility.js';
import Header from './components/Header.jsx';
import CampusZoneSelector from './components/CampusZoneSelector.jsx';
import WellnessChips from './components/WellnessChips.jsx';
import SafetyReceiptCard from './components/SafetyReceiptCard.jsx';
import PartnerPortal from './components/PartnerPortal.jsx';
import { AlertIcon, CheckIcon, ShieldIcon } from './components/Icons.jsx';

const STEPS = [
  { id: 1, label: 'Start' },
  { id: 2, label: 'Zone & Check' },
  { id: 3, label: '24h Receipt' },
  { id: 4, label: 'Purged' },
];

export default function App() {
  const { highContrast, largeText, toggleHighContrast, toggleLargeText } =
    useAccessibility();

  const [activeTab, setActiveTab] = useState('ride');
  const [step, setStep] = useState(1);

  const [pools, setPools] = useState([]);
  const [poolsLoading, setPoolsLoading] = useState(false);
  const [poolsError, setPoolsError] = useState('');
  const [poolsUpdatedAt, setPoolsUpdatedAt] = useState('');

  const [partnerStats, setPartnerStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  const [selectedPoolId, setSelectedPoolId] = useState('');
  const [selectedChipId, setSelectedChipId] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [safeDropoff, setSafeDropoff] = useState(SAFE_DROPOFF_OPTIONS[0]);
  const [guardianAlias, setGuardianAlias] = useState('');

  const [activeZoneSnapshot, setActiveZoneSnapshot] = useState(null);
  const [rideData, setRideData] = useState(null);
  const [wipeReceipt, setWipeReceipt] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadPools = useCallback(async () => {
    setPoolsLoading(true);
    setPoolsError('');
    try {
      const data = await fetchJson('/api/pools');
      const nextPools = Array.isArray(data?.pools) ? data.pools : [];
      setPools(nextPools);
      setPoolsUpdatedAt(
        new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      );
      setSelectedPoolId((current) => {
        if (current) {
          const stillAvailable = nextPools.some(
            (pool) => pool.pool_id === current && pool.remaining_rides > 0
          );
          if (stillAvailable) return current;
        }
        const firstAvailable = nextPools.find((pool) => pool.remaining_rides > 0);
        return firstAvailable ? firstAvailable.pool_id : '';
      });
    } catch {
      setPoolsError(
        'Could not load live campus zones. Make sure the FastAPI server is running on port 8000.'
      );
    } finally {
      setPoolsLoading(false);
    }
  }, []);

  const loadPartnerStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      const data = await fetchJson('/api/partner/stats');
      setPartnerStats(data);
    } catch {
      setStatsError(
        'Could not load partner utilization stats. Make sure the FastAPI server is running on port 8000.'
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const refreshAllData = useCallback(async () => {
    await Promise.all([loadPools(), loadPartnerStats()]);
  }, [loadPools, loadPartnerStats]);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      fetchJson('/api/pools'),
      fetchJson('/api/partner/stats'),
    ]).then(([poolsResult, statsResult]) => {
      if (!active) return;

      if (poolsResult.status === 'fulfilled') {
        const nextPools = Array.isArray(poolsResult.value?.pools)
          ? poolsResult.value.pools
          : [];
        setPools(nextPools);
        setPoolsUpdatedAt(
          new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
        );
        setPoolsError('');
        const firstAvailable = nextPools.find((pool) => pool.remaining_rides > 0);
        setSelectedPoolId(firstAvailable ? firstAvailable.pool_id : '');
      } else {
        setPoolsError(
          'Could not load live campus zones. Make sure the FastAPI server is running on port 8000.'
        );
      }

      if (statsResult.status === 'fulfilled') {
        setPartnerStats(statsResult.value);
        setStatsError('');
      } else {
        setStatsError(
          'Could not load partner utilization stats. Make sure the FastAPI server is running on port 8000.'
        );
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    if (nextTab === 'partner') {
      refreshAllData();
    }
  };

  const handleSelectChip = (chip) => {
    if (selectedChipId === chip.id) {
      setSelectedChipId('');
      setStatusNote('');
      return;
    }
    setSelectedChipId(chip.id);
    setStatusNote(chip.note);
  };

  const handleStatusNoteChange = (value) => {
    setStatusNote(value);
    if (selectedChipId) {
      setSelectedChipId('');
    }
  };

  const selectedZone = pools.find((pool) => pool.pool_id === selectedPoolId) || null;
  const totalAvailable = pools.reduce(
    (sum, pool) => sum + (pool.remaining_rides || 0),
    0
  );

  const handleRequestRide = async () => {
    if (!selectedZone || selectedZone.remaining_rides <= 0) {
      setActionError('Please choose a Central Florida campus zone with vouchers available.');
      return;
    }
    setSubmitting(true);
    setActionError('');
    try {
      const data = await fetchJson('/api/request-ride', {
        method: 'POST',
        body: JSON.stringify({
          pool_id: selectedZone.pool_id,
          pickup_zone: `${selectedZone.campus_name} — ${selectedZone.pickup_cue}`,
          safe_dropoff: safeDropoff,
          guardian_contact_alias: guardianAlias.trim(),
          optional_status_note: statusNote.trim(),
        }),
      });
      // Keep the pickup cue only in ephemeral browser state for this active receipt.
      setActiveZoneSnapshot({
        pool_id: selectedZone.pool_id,
        campus_name: selectedZone.campus_name,
        street_address: selectedZone.street_address,
        pickup_cue: selectedZone.pickup_cue,
      });
      setRideData(data);
      setStep(3);
      refreshAllData();
    } catch (err) {
      setActionError(
        err.message ||
          'Could not reach backend. Make sure Uvicorn is running on port 8000.'
      );
      loadPools();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteRide = async () => {
    if (!rideData?.trip_token) return;
    setSubmitting(true);
    setActionError('');
    try {
      const data = await fetchJson(`/api/complete-ride/${rideData.trip_token}`, {
        method: 'POST',
      });
      setWipeReceipt(data);
      // Wipe ephemeral browser-held zone cue & note immediately upon completion.
      setActiveZoneSnapshot(null);
      setSelectedChipId('');
      setStatusNote('');
      setGuardianAlias('');
      setStep(4);
      refreshAllData();
    } catch (err) {
      setActionError(err.message || 'Unable to purge this trip token.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetSession = () => {
    setStep(1);
    setSelectedChipId('');
    setStatusNote('');
    setGuardianAlias('');
    setActiveZoneSnapshot(null);
    setRideData(null);
    setWipeReceipt(null);
    setActionError('');
    refreshAllData();
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="app-shell">
        <Header
          activeTab={activeTab}
          onTabChange={handleTabChange}
          highContrast={highContrast}
          largeText={largeText}
          onToggleHighContrast={toggleHighContrast}
          onToggleLargeText={toggleLargeText}
        />

        <main id="main-content" className="main-content">
          {actionError && (
            <div className="inline-alert is-error" role="alert">
              <div className="inline-alert-content">
                <AlertIcon size={18} />
                <span>{actionError}</span>
              </div>
              <button
                type="button"
                className="alert-dismiss"
                onClick={() => setActionError('')}
              >
                Dismiss
              </button>
            </div>
          )}

          {activeTab === 'ride' ? (
            <div
              id="panel-ride"
              role="tabpanel"
              aria-labelledby="tab-ride"
              style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
            >
              <nav className="step-tracker" aria-label="Safe ride request progress">
                {STEPS.map((item) => {
                  const isActive = step === item.id;
                  const isDone = step > item.id;
                  return (
                    <span
                      key={item.id}
                      className={`step-pill${isActive ? ' is-active' : ''}${
                        isDone ? ' is-done' : ''
                      }`}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span className="step-index">
                        {isDone ? <CheckIcon size={11} /> : item.id}
                      </span>
                      <span>{item.label}</span>
                    </span>
                  );
                })}
              </nav>

              {step === 1 && (
                <section className="glass-card narrow-card welcome-card">
                  <div className="welcome-shield">
                    <ShieldIcon size={34} />
                  </div>

                  <div>
                    <h2 className="section-heading">You are safe here.</h2>
                    <p className="calm-lead">
                      Need a ride home from campus right now? No judgment, no exact
                      address shared, and zero trip history saved to your name.
                    </p>
                  </div>

                  <span className="welcome-live-pill" aria-live="polite">
                    {pools.length > 0
                      ? `${pools.length} Central Florida Campus Zones • ${totalAvailable} Simulated Vouchers Ready`
                      : poolsError
                        ? 'Backend offline — start Uvicorn on port 8000'
                        : 'Checking live Central Florida campus pools...'}
                  </span>

                  <div className="welcome-pillars">
                    <div className="pillar-item">
                      <p className="pillar-title">9 Campus Hubs</p>
                      <p className="pillar-desc">
                        Valencia, UCF, and Seminole State safe pickup cues.
                      </p>
                    </div>
                    <div className="pillar-item">
                      <p className="pillar-title">One-Tap Relief</p>
                      <p className="pillar-desc">
                        Calming situation chips so you don&apos;t have to type.
                      </p>
                    </div>
                    <div className="pillar-item">
                      <p className="pillar-title">24h Escrow</p>
                      <p className="pillar-desc">
                        Anonymous voucher code that auto-shreds after 24 hours.
                      </p>
                    </div>
                  </div>

                  <div className="welcome-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        setActionError('');
                        setStep(2);
                      }}
                    >
                      Request Free Safe Ride
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleTabChange('partner')}
                    >
                      View Zero-PII Campus Partner Portal
                    </button>
                  </div>
                </section>
              )}

              {step === 2 && (
                <section className="glass-card request-flow">
                  <div>
                    <h2 className="section-heading">Confirm Your Safe Exit</h2>
                    <p className="calm-lead">
                      Choose a campus pickup cue and optionally tap how you&apos;re
                      feeling. Zero personal details are retained.
                    </p>
                  </div>

                  <CampusZoneSelector
                    pools={pools}
                    selectedPoolId={selectedPoolId}
                    onSelectPool={(poolId) => {
                      setSelectedPoolId(poolId);
                      setActionError('');
                    }}
                    loading={poolsLoading}
                    error={poolsError}
                    onRefresh={loadPools}
                    lastUpdated={poolsUpdatedAt}
                  />

                  <hr className="section-divider" />

                  <WellnessChips
                    selectedChipId={selectedChipId}
                    onSelectChip={handleSelectChip}
                    statusNote={statusNote}
                    onStatusNoteChange={handleStatusNoteChange}
                    safeDropoff={safeDropoff}
                    onSafeDropoffChange={setSafeDropoff}
                    guardianAlias={guardianAlias}
                    onGuardianAliasChange={setGuardianAlias}
                  />

                  {selectedZone && (
                    <div className="selected-summary-bar" aria-live="polite">
                      <span>
                        Selected Hub: <strong>{selectedZone.campus_name}</strong> —{' '}
                        {selectedZone.pickup_cue}
                      </span>
                      <span>
                        <strong>{selectedZone.remaining_rides}</strong> vouchers left
                      </span>
                    </div>
                  )}

                  <div className="action-row">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleRequestRide}
                      disabled={submitting || !selectedZone || selectedZone.remaining_rides <= 0}
                    >
                      {submitting
                        ? 'Securing Anonymous Voucher...'
                        : 'Claim Anonymous Safe Pass'}
                    </button>
                  </div>
                </section>
              )}

              {step === 3 && rideData && (
                <SafetyReceiptCard
                  rideData={rideData}
                  selectedZone={activeZoneSnapshot}
                  onCompleteRide={handleCompleteRide}
                  loading={submitting}
                />
              )}

              {step === 4 && wipeReceipt && (
                <section className="glass-card narrow-card purged-card">
                  <div className="purged-icon">
                    <CheckIcon size={30} />
                  </div>
                  <div>
                    <h2 className="section-heading">Memory Permanently Purged</h2>
                    <p className="calm-lead">{wipeReceipt.privacy_audit}</p>
                  </div>

                  <div className="purged-status-box">
                    <span className="helper-text">Lifecycle Status:</span>
                    <code className="purged-code">{wipeReceipt.status}</code>
                  </div>

                  {partnerStats && (
                    <p className="helper-text">
                      Anonymous community impact counter:{' '}
                      <strong>{partnerStats.completed_safe_rides}</strong> completed safe
                      rides.
                    </p>
                  )}

                  <div className="welcome-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={resetSession}
                    >
                      Start New Demo Session
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleTabChange('partner')}
                    >
                      Inspect Updated Partner Stats
                    </button>
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div id="panel-partner" role="tabpanel" aria-labelledby="tab-partner">
              <PartnerPortal
                stats={partnerStats}
                pools={pools}
                loading={statsLoading || poolsLoading}
                error={statsError || poolsError}
                onRefresh={refreshAllData}
              />
            </div>
          )}
        </main>

        <footer className="app-footer">
          <span>S.A.F.E. Pass • Phase 2 (Cosmo Hacks 2026)</span>
          <span>
            Simulated campus voucher balances • Zero student PII collected
          </span>
        </footer>
      </div>
    </>
  );
}
