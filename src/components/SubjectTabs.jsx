// Presentational refactor only: same props and callback behavior.
// Enhanced: uses pill-style subject tabs with active-state styling.

const SUBJECTS = ['Math', 'Physics', 'Chemistry'];

const ICONS = {
  Math: '📐',
  Physics: '⚛️',
  Chemistry: '🧪'
};

export function SubjectTabs({ activeSubject, onSelect }) {
  return (
    <div className="subject-tabs">
      {SUBJECTS.map((s) => (
        <button
          key={s}
          onClick={() => onSelect(s)}
          className={`subject-tab${activeSubject === s ? ' subject-tab--active' : ''}`}
        >
          <span style={{ marginRight: 4 }}>{ICONS[s]}</span>
          {s}
        </button>
      ))}
    </div>
  );
}
