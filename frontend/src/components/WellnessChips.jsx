import { SAFE_DROPOFF_OPTIONS, WELLNESS_CHIPS } from '../constants/wellness.js';
import { CheckIcon } from './Icons.jsx';

export default function WellnessChips({
  selectedChipId,
  onSelectChip,
  statusNote,
  onStatusNoteChange,
  safeDropoff,
  onSafeDropoffChange,
  guardianAlias,
  onGuardianAliasChange,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <fieldset className="wellness-fieldset">
        <legend>2. Quick Situation Check (Optional — One Tap)</legend>
        <p className="helper-text">
          Tap what fits best so you don&apos;t have to type under pressure. Everything is
          processed in temporary memory and discarded immediately.
        </p>

        <div className="chip-grid" role="group" aria-label="One-tap situation chips">
          {WELLNESS_CHIPS.map((chip) => {
            const active = selectedChipId === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                className={`wellness-chip${chip.priority ? ' is-priority' : ''}`}
                onClick={() => onSelectChip(chip)}
              >
                {active && <CheckIcon size={15} />}
                <span>{chip.label}</span>
                {chip.tag && <span className="chip-tag">{chip.tag}</span>}
              </button>
            );
          })}
        </div>

        <div className="field-group" style={{ marginTop: '4px' }}>
          <label htmlFor="optional-status-note" className="field-label">
            Optional note for local wellness triage (not saved)
          </label>
          <input
            id="optional-status-note"
            type="text"
            className="field-input"
            placeholder="Optional: e.g., phone at 5%, feeling dizzy"
            value={statusNote}
            onChange={(event) => onStatusNoteChange(event.target.value)}
            autoComplete="off"
          />
        </div>
      </fieldset>

      <div className="form-grid">
        <div className="field-group">
          <label htmlFor="safe-dropoff-select" className="field-label">
            Designated Safe Dropoff (session only)
          </label>
          <select
            id="safe-dropoff-select"
            className="field-select"
            value={safeDropoff}
            onChange={(event) => onSafeDropoffChange(event.target.value)}
          >
            {SAFE_DROPOFF_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="guardian-alias-input" className="field-label">
            Trusted Contact Alias (optional, not saved)
          </label>
          <input
            id="guardian-alias-input"
            type="text"
            className="field-input"
            placeholder="Optional nickname or leave blank"
            value={guardianAlias}
            onChange={(event) => onGuardianAliasChange(event.target.value)}
            autoComplete="off"
          />
        </div>
      </div>
    </div>
  );
}
