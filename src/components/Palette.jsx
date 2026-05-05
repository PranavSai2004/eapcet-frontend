// Presentational refactor only: same props, same state-derivation logic.
// Enhanced: uses dedicated CSS classes for palette cells, adds an inline legend.

function getCellStyle(state, visited) {
  // Legend mapping (kept in sync with instructions page):
  // - Not Visited: Gray
  // - Not Answered: Red
  // - Answered: Green
  // - Marked: Violet
  // - Answered + Marked: Purple

  const answered = state?.status === 'answered' && !!state?.selected;
  const marked = !!state?.marked;

  if (answered && marked) return { background: '#e9d5ff', borderColor: '#9333ea' };
  if (marked) return { background: '#ede9fe', borderColor: '#7c3aed' };
  if (answered) return { background: '#dcfce7', borderColor: '#16a34a' };
  if (visited) return { background: '#fee2e2', borderColor: '#ef4444' };
  return { background: '#f3f4f6', borderColor: '#9ca3af' };
}

const LEGEND = [
  { swatch: '#f3f4f6', border: '#9ca3af', label: 'Not Visited' },
  { swatch: '#fee2e2', border: '#ef4444', label: 'Not Answered' },
  { swatch: '#dcfce7', border: '#16a34a', label: 'Answered' },
  { swatch: '#ede9fe', border: '#7c3aed', label: 'Marked' },
  { swatch: '#e9d5ff', border: '#9333ea', label: 'Ans + Marked' }
];

export function Palette({ questions, answersById, visitedById, activeIndex, onJump }) {
  return (
    <div className="palette-container">
      <div className="palette-header">
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>
          Question Palette
        </h4>
        <div className="muted text-sm" style={{ marginTop: 2 }}>
          Click a number to jump
        </div>
      </div>

      <div className="palette-grid">
        {questions.map((q, idx) => {
          const st = answersById?.[q.questionId];
          const visited = !!visitedById?.[q.questionId];
          const cell = getCellStyle(st, visited);
          const isActive = idx === activeIndex;
          return (
            <button
              key={q.questionId}
              onClick={() => onJump(idx)}
              className={`palette-cell${isActive ? ' palette-cell--active' : ''}`}
              style={{
                background: cell.background,
                borderColor: cell.borderColor
              }}
              title={`Q${idx + 1} — ${q.subject}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Inline legend for quick reference */}
      <div className="palette-legend">
        {LEGEND.map((l) => (
          <div key={l.label} className="palette-legend__item">
            <div
              className="palette-legend__swatch"
              style={{ background: l.swatch, borderColor: l.border }}
            />
            {l.label}
          </div>
        ))}
      </div>
    </div>
  );
}
