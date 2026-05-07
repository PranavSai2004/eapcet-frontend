// Presentational refactor only: same props, same values.
// Enhanced: uses dedicated timer-bar styles for better visual hierarchy.

export function Timer({ remainingSeconds, warningCount, candidateName }) {
  const total = Math.max(0, remainingSeconds || 0);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const t = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const w = warningCount ?? 0;
  const isLowTime = total <= 300; // under 5 min

  return (
    <div className="timer-bar">
      <div className="ui-stack ui-stack--sm">
        {candidateName ? (
          <div className="muted text-sm fw-600">👤 {candidateName}</div>
        ) : null}
        <div className="muted text-sm fw-600">⏱ Time Remaining</div>
        <div className={`timer-bar__time${isLowTime ? ' timer-bar__time--danger' : ''}`}>
          {t}
        </div>
      </div>
      <div className="ui-stack ui-stack--sm" style={{ alignItems: 'flex-end' }}>
        <div className="muted text-sm fw-600">Tab Warnings</div>
        <div className="timer-bar__warnings">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`timer-bar__dot${
                i < w ? (w >= 3 ? ' timer-bar__dot--danger' : ' timer-bar__dot--active') : ''
              }`}
            />
          ))}
          <span className="text-sm fw-700" style={{ marginLeft: 4 }}>
            {w}/4
          </span>
        </div>
      </div>
    </div>
  );
}
