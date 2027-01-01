import { InfoIcon, RefreshIcon } from './Icons.jsx';

export default function PartnerPortal({
  stats,
  pools,
  loading,
  error,
  onRefresh,
}) {
  const allocated = stats?.sponsor_allocated_rides ?? 0;
  const claimed = stats?.vouchers_claimed ?? 0;
  const available = stats?.vouchers_available ?? 0;
  const zones = stats?.zones ?? pools.length;
  const completed = stats?.completed_safe_rides ?? 0;
  const utilizationPct = allocated > 0 ? Math.round((claimed / allocated) * 100) : 0;

  const sortedPools = [...pools].sort((a, b) =>
    (a.campus_name || a.pool_id).localeCompare(b.campus_name || b.pool_id)
  );

  return (
    <div className="portal-stack">
      <div className="transparency-banner" role="note">
        <InfoIcon size={20} />
        <p>
          <strong>Demonstration Transparency Note:</strong> Campus locations, street
          addresses, and safe pickup hubs are real Central Florida institutions
          (Valencia College, UCF, and Seminole State College). All sponsor voucher
          balances, allocations, and utilization figures are{' '}
          <strong>simulated for demonstration</strong>. Zero student names, emails,
          phone numbers, or trip histories are stored or shown here.
        </p>
      </div>

      <section
        className="glass-card"
        aria-labelledby="partner-portal-heading"
        style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
      >
        <div className="section-header-row">
          <div>
            <h2 id="partner-portal-heading" className="section-heading">
              Zero-PII Campus Partner Portal
            </h2>
            <p className="helper-text" style={{ marginTop: '4px' }}>
              Live aggregate voucher utilization from <code>GET /api/partner/stats</code>.
            </p>
          </div>

          <button
            type="button"
            className="btn-ghost"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshIcon size={14} />
            <span>{loading ? 'Refreshing...' : 'Refresh Stats'}</span>
          </button>
        </div>

        {error && (
          <div className="inline-alert is-error" role="alert">
            <span>{error}</span>
            <button type="button" className="alert-dismiss" onClick={onRefresh}>
              Retry
            </button>
          </div>
        )}

        <div className="kpi-grid">
          <div className="kpi-card">
            <span className="kpi-label">Campus Zones</span>
            <span className="kpi-value">{zones}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Allocated Rides</span>
            <span className="kpi-value">{allocated}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Vouchers Claimed</span>
            <span className="kpi-value is-accent">{claimed}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Vouchers Available</span>
            <span className="kpi-value">{available}</span>
          </div>
        </div>

        <div className="impact-strip">
          <div>
            <p className="kpi-label">Cumulative Aggregate Road-Safety Impact</p>
            <p className="helper-text">
              Completed safe rides counted anonymously with zero rider identifiers.
            </p>
          </div>
          <span className="impact-number">{completed} completed</span>
        </div>

        <div className="utilization-summary">
          <div className="utilization-header">
            <span>Overall Simulated Pool Utilization</span>
            <strong>
              {claimed} / {allocated} claimed ({utilizationPct}%)
            </strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Overall sponsor voucher utilization percentage"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={utilizationPct}
          >
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, utilizationPct)}%` }}
            />
          </div>
        </div>
      </section>

      <section
        className="glass-card"
        aria-labelledby="campus-breakdown-heading"
      >
        <h3 id="campus-breakdown-heading" className="section-title-sm">
          Per-Campus Aggregate Inventory (Simulated)
        </h3>
        <p className="helper-text">
          Remaining balances update automatically after each anonymous claim.
        </p>

        <div className="campus-breakdown-list">
          {sortedPools.map((pool) => {
            const pct =
              pool.sponsor_allocation > 0
                ? Math.round((pool.claimed_rides / pool.sponsor_allocation) * 100)
                : 0;
            return (
              <div key={pool.pool_id} className="breakdown-row">
                <div className="breakdown-row-top">
                  <div>
                    <p className="breakdown-campus">{pool.campus_name}</p>
                    <p className="breakdown-sponsor">
                      {pool.sponsor_name} • {pool.pool_id}
                    </p>
                  </div>
                  <span className="breakdown-counts">
                    {pool.remaining_rides} left · {pool.claimed_rides} claimed /{' '}
                    {pool.sponsor_allocation}
                  </span>
                </div>

                <p className="breakdown-cue">Safe Hub: {pool.pickup_cue}</p>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label={`${pool.campus_name} voucher utilization`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(100, pct)}
                >
                  <div
                    className={`progress-fill${pool.remaining_rides <= 10 ? ' is-warn' : ''}`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
