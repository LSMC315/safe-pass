import {
  ChartIcon,
  CheckIcon,
  ContrastIcon,
  LockIcon,
  ShieldIcon,
  TextSizeIcon,
} from './Icons.jsx';

export default function Header({
  activeTab,
  onTabChange,
  highContrast,
  largeText,
  onToggleHighContrast,
  onToggleLargeText,
}) {
  const handleTabKeyDown = (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      onTabChange(activeTab === 'ride' ? 'partner' : 'ride');
    }
  };

  return (
    <header className="app-header">
      <div className="header-top">
        <div className="brand-group">
          <div className="brand-emblem">
            <ShieldIcon size={26} />
          </div>
          <div className="brand-text">
            <h1>S.A.F.E. Pass</h1>
            <p className="brand-subtitle">Secure, Anonymous, Fear Free Exit</p>
          </div>
        </div>

        <div
          className="a11y-controls"
          role="group"
          aria-label="Display accessibility settings"
        >
          <button
            type="button"
            className="a11y-toggle"
            aria-pressed={highContrast}
            onClick={onToggleHighContrast}
          >
            <ContrastIcon size={16} />
            <span>High Contrast</span>
            {highContrast && <CheckIcon size={14} />}
          </button>

          <button
            type="button"
            className="a11y-toggle"
            aria-pressed={largeText}
            onClick={onToggleLargeText}
          >
            <TextSizeIcon size={16} />
            <span>Large Text</span>
            {largeText && <CheckIcon size={14} />}
          </button>
        </div>
      </div>

      <div className="header-bottom">
        <span className="privacy-badge">
          <LockIcon size={13} />
          <span>Zero-PII Ledger • Ephemeral Privacy</span>
        </span>

        <div
          className="view-tabs"
          role="tablist"
          aria-label="S.A.F.E. Pass views"
          onKeyDown={handleTabKeyDown}
        >
          <button
            type="button"
            role="tab"
            id="tab-ride"
            aria-controls="panel-ride"
            aria-selected={activeTab === 'ride'}
            tabIndex={activeTab === 'ride' ? 0 : -1}
            className="view-tab"
            onClick={() => onTabChange('ride')}
          >
            <ShieldIcon size={15} />
            <span>Safe Ride</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-partner"
            aria-controls="panel-partner"
            aria-selected={activeTab === 'partner'}
            tabIndex={activeTab === 'partner' ? 0 : -1}
            className="view-tab"
            onClick={() => onTabChange('partner')}
          >
            <ChartIcon size={15} />
            <span>Partner Portal</span>
          </button>
        </div>
      </div>
    </header>
  );
}
