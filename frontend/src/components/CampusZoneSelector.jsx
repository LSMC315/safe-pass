import { CheckIcon, MapPinIcon, RefreshIcon } from './Icons.jsx';

export default function CampusZoneSelector({
  pools,
  selectedPoolId,
  onSelectPool,
  loading,
  error,
  onRefresh,
  lastUpdated,
}) {
  const sortedPools = [...pools].sort((a, b) =>
    (a.campus_name || a.pool_id).localeCompare(b.campus_name || b.pool_id)
  );

  const handleRadioKeyDown = (event, currentIndex) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
    if (!keys.includes(event.key)) return;

    event.preventDefault();
    const available = sortedPools
      .map((pool, idx) => ({ pool, idx }))
      .filter((item) => item.pool.remaining_rides > 0);
    if (available.length === 0) return;

    const currentPos = available.findIndex((item) => item.idx === currentIndex);
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const nextPos =
      currentPos === -1
        ? 0
        : (currentPos + delta + available.length) % available.length;
    onSelectPool(available[nextPos].pool.pool_id);
  };

  return (
    <section aria-labelledby="zone-selector-heading">
      <div className="section-header-row">
        <div>
          <h3 id="zone-selector-heading" className="section-title-sm">
            1. Choose Your Central Florida Safe Pickup Zone
          </h3>
          <p className="helper-text">
            Pick the closest campus hub cue. Exact personal addresses are never saved.
          </p>
        </div>

        <div className="zone-meta-bar">
          {lastUpdated && (
            <span className="helper-text" aria-live="polite">
              Updated {lastUpdated}
            </span>
          )}
          <button
            type="button"
            className="btn-ghost"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshIcon size={14} />
            <span>{loading ? 'Refreshing...' : 'Refresh Counts'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          className="inline-alert is-error"
          role="alert"
          style={{ marginTop: '12px' }}
        >
          <span>{error}</span>
          <button type="button" className="alert-dismiss" onClick={onRefresh}>
            Retry
          </button>
        </div>
      )}

      {loading && pools.length === 0 ? (
        <div
          className="zone-grid"
          aria-busy="true"
          aria-label="Loading campus pickup zones"
        >
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="skeleton-card" />
          ))}
        </div>
      ) : (
        <div
          className="zone-grid"
          role="radiogroup"
          aria-labelledby="zone-selector-heading"
        >
          {sortedPools.map((pool, index) => {
            const isSelected = pool.pool_id === selectedPoolId;
            const isDepleted = pool.remaining_rides <= 0;
            const isLow = !isDepleted && pool.remaining_rides <= 10;
            const statusClass = isDepleted
              ? 'is-empty'
              : isLow
                ? 'is-low'
                : 'is-healthy';

            return (
              <button
                key={pool.pool_id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-disabled={isDepleted}
                disabled={isDepleted}
                tabIndex={
                  isSelected || (!selectedPoolId && index === 0 && !isDepleted)
                    ? 0
                    : -1
                }
                className={`zone-card${isSelected ? ' is-selected' : ''}${
                  isDepleted ? ' is-depleted' : ''
                }`}
                onClick={() => onSelectPool(pool.pool_id)}
                onKeyDown={(event) => handleRadioKeyDown(event, index)}
              >
                <div>
                  <div className="zone-card-top">
                    <span className="zone-sponsor">{pool.sponsor_name}</span>
                    {isSelected && (
                      <span className="zone-check" aria-hidden="true">
                        <CheckIcon size={13} />
                      </span>
                    )}
                  </div>

                  <p className="zone-name" style={{ marginTop: '8px' }}>
                    {pool.campus_name}
                  </p>
                  <p className="zone-address">{pool.street_address}</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="zone-cue">
                    <MapPinIcon size={15} />
                    <span>Hub: {pool.pickup_cue}</span>
                  </div>

                  <div className="zone-footer">
                    <span className={`voucher-pill ${statusClass}`}>
                      {isDepleted
                        ? '0 left • Empty'
                        : `${pool.remaining_rides} left`}
                    </span>
                    <span className="zone-id-label">{pool.pool_id}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
