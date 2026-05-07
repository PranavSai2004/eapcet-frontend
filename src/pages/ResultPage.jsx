import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { useSessionContext } from '../context/SessionContext.jsx';
import { getResult } from '../services/examApi.js';
import { clearCandidateInfo, clearSessionId, getSessionId } from '../utils/storage.js';

// Presentational refactor only: same API call/state logic.
import { InfoBox } from '../components/ui/InfoBox.jsx';

export function ResultPage() {
  const nav = useNavigate();
  const { instanceId } = useSessionContext();
  const sessionId = getSessionId();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    getResult({ sessionId, instanceId })
      .then((r) => setResult(r))
      .catch((e) => setError(e))
      .finally(() => setLoading(false));
  }, [sessionId, instanceId]);

  if (!sessionId) return <Navigate to="/candidate" replace />;

  return (
    <div className="container">
      <div className="result-wrapper">
        {/* ── Header Banner ── */}
        <div className="result-header">
          <h1>📊 Examination Result</h1>
          <div className="result-header__subtitle">
            Your submission has been evaluated.
          </div>
        </div>

        {/* ── Body ── */}
        <div className="result-body">
          {/* Loading state */}
          {loading ? (
            <div className="loading-screen" style={{ minHeight: '20vh' }}>
              <div style={{ textAlign: 'center' }}>
                <div className="loading-spinner" />
                <div className="muted" style={{ marginTop: 12, fontSize: 14 }}>Loading result…</div>
              </div>
            </div>
          ) : null}

          {/* Error state */}
          {error ? (
            <InfoBox tone="danger" title="Could not load result" subtitle={error.message} />
          ) : null}

          {/* Result display */}
          {result ? (
            <div className="ui-stack">
              {/* Total Score */}
              <div className="result-total">
                <div className="result-total__label">Total Score</div>
                <div className="result-total__score">{result.totalScore}</div>
              </div>

              {/* Subject-wise breakdown */}
              <div className="result-subjects">
                <div className="result-subject-card result-subject-card--math">
                  <div className="result-subject-card__label">📐 Mathematics</div>
                  <div className="result-subject-card__score">{result.subjectWise.Math}</div>
                </div>
                <div className="result-subject-card result-subject-card--physics">
                  <div className="result-subject-card__label">⚛️ Physics</div>
                  <div className="result-subject-card__score">{result.subjectWise.Physics}</div>
                </div>
                <div className="result-subject-card result-subject-card--chemistry">
                  <div className="result-subject-card__label">🧪 Chemistry</div>
                  <div className="result-subject-card__score">{result.subjectWise.Chemistry}</div>
                </div>
              </div>

              {/* Start New Exam */}
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button
                  className="start-exam-btn"
                  onClick={() => {
                    clearSessionId();
                    clearCandidateInfo();
                    nav('/candidate');
                  }}
                >
                  🔄 Start New Exam
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
