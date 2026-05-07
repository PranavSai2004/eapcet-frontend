import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { useSessionContext } from '../context/SessionContext.jsx';
import { getQuestions, heartbeat as hbApi, saveAnswers, submit } from '../services/examApi.js';
import { sendBeaconJson } from '../services/beacon.js';
import { useInterval } from '../hooks/useInterval.js';
import {
  getSessionId,
  getActiveQuestionIndex,
  setActiveQuestionIndex,
  getCandidateInfo,
  isCandidateInfoValid
} from '../utils/storage.js';
import { ConflictBlocker } from '../components/ConflictBlocker.jsx';
import { Timer } from '../components/Timer.jsx';
import { SubjectTabs } from '../components/SubjectTabs.jsx';
import { Palette } from '../components/Palette.jsx';

// Presentational-only UI primitives.
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { InfoBox } from '../components/ui/InfoBox.jsx';

function pickSubjectForIndex(questions, idx) {
  return questions?.[idx]?.subject || 'Math';
}

function firstIndexForSubject(questions, subject) {
  const idx = questions.findIndex((q) => q.subject === subject);
  return idx >= 0 ? idx : 0;
}

export function ExamPage() {
  const nav = useNavigate();
  const { instanceId } = useSessionContext();
  const sessionId = getSessionId();

  const candidate = useMemo(() => getCandidateInfo(), []);
  const hasCandidate = useMemo(() => isCandidateInfoValid(candidate), [candidate]);
  const candidateName = candidate?.name?.trim?.() || '';

  const [loading, setLoading] = useState(true);
  const [conflict, setConflict] = useState(null);
  const [error, setError] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [visitedById, setVisitedById] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [warningCount, setWarningCount] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const dirtyRef = useRef(new Map());
  const flushInFlightRef = useRef(null);

  const activeQuestion = questions[activeIndex];
  const activeSubject = useMemo(() => pickSubjectForIndex(questions, activeIndex), [questions, activeIndex]);


  function markVisitedByQuestionId(questionId) {
    if (!questionId) return;
    setVisitedById((prev) => {
      if (prev?.[questionId]) return prev;
      return { ...prev, [questionId]: true };
    });
  }

  function markVisitedByIndex(idx) {
    const qid = questions?.[idx]?.questionId;
    if (!qid) return;
    markVisitedByQuestionId(qid);
  }

  async function load() {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    setConflict(null);
    try {
      const data = await getQuestions({ sessionId, instanceId });
      if (data?.session?.isSubmitted) {
        nav('/result');
        return;
      }

      setQuestions(data.questions);
      setAnswers(data.session.answers || {});

      // Palette UX: differentiate "Not Visited" vs "Not Answered".
      // We treat any question with an existing answer entry as visited.
      const nextVisited = {};
      for (const q of data.questions) {
        if (data.session.answers?.[q.questionId]) nextVisited[q.questionId] = true;
      }
      const idx = Math.min(getActiveQuestionIndex(sessionId), Math.max(0, data.questions.length - 1));
      const initialQid = data.questions?.[idx]?.questionId;
      if (initialQid) nextVisited[initialQid] = true;
      setVisitedById(nextVisited);

      setRemainingSeconds(data.session.remainingSeconds || 0);
      setWarningCount(data.session.warningCount || 0);

      setActiveIndex(idx);
    } catch (e) {
      if (e?.status === 409 && e?.code === 'ACTIVE_INSTANCE_CONFLICT') {
        setConflict({ retryAfterSeconds: e?.details?.retryAfterSeconds });
        return;
      }
      setError(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;
    setActiveQuestionIndex(sessionId, activeIndex);
  }, [sessionId, activeIndex]);

  async function flushDirty() {
    if (!sessionId) return;
    if (dirtyRef.current.size === 0) return;
    if (flushInFlightRef.current) return flushInFlightRef.current;

    const batch = Array.from(dirtyRef.current.values());
    dirtyRef.current.clear();

    flushInFlightRef.current = saveAnswers({ sessionId, instanceId, answers: batch })
      .catch((e) => {
        // If save fails, re-queue the batch to avoid data loss.
        for (const item of batch) dirtyRef.current.set(item.questionId, item);
        throw e;
      })
      .finally(() => {
        flushInFlightRef.current = null;
      });

    return flushInFlightRef.current;
  }

  // Background sync every ~7 seconds.
  useInterval(() => {
    flushDirty().catch(() => {
      // keep silent; user will see issues on submit
    });
  }, conflict ? null : 7000);

  // Heartbeat to keep active instance + timer + anti-cheat
  useInterval(() => {
    if (!sessionId) return;
    hbApi({ sessionId, instanceId, candidate }).then((data) => {
      if (data?.isSubmitted) {
        nav('/result');
        return;
      }
      setRemainingSeconds(data.remainingSeconds || 0);
      setWarningCount(data.warningCount || 0);
    });
  }, conflict ? null : 7000);

  // Smooth countdown: UI-only decrement each second.
  // Backend remains source of truth (heartbeat resyncs periodically).
  useInterval(() => {
    setRemainingSeconds((s) => Math.max(0, (s || 0) - 1));
  }, conflict ? null : 1000);

  useEffect(() => {
    if (!sessionId) return;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hbApi({ sessionId, instanceId, visibilityHidden: true, candidate })
          .then((data) => {
            setWarningCount(data.warningCount || 0);
            if (data?.isSubmitted) nav('/result');
          })
          .catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [sessionId, instanceId, nav]);

  useEffect(() => {
    if (!sessionId) return;
    const onBeforeUnload = () => {
      if (dirtyRef.current.size === 0) return;
      const batch = Array.from(dirtyRef.current.values());
      sendBeaconJson('/save-answer', { sessionId, instanceId, answers: batch });
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [sessionId, instanceId]);

  if (!hasCandidate) return <Navigate to="/candidate" replace />;
  if (!sessionId) return <Navigate to="/instructions" replace />;

  if (loading) {
    return (
      <div className="container loading-screen">
        <div style={{ textAlign: 'center' }}>
          <div className="loading-spinner" />
          <div className="muted" style={{ marginTop: 12, fontSize: 14 }}>Loading examination…</div>
        </div>
      </div>
    );
  }

  if (conflict) {
    return (
      <div className="container">
        <ConflictBlocker retryAfterSeconds={conflict.retryAfterSeconds} onRetry={load} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <Card className="ui-stack" style={{ maxWidth: 500, margin: '80px auto' }}>
          <InfoBox tone="danger" title="Something went wrong" subtitle={error.message} />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={load} variant="primary">
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!activeQuestion) {
    return (
      <div className="container">
        <Card style={{ textAlign: 'center', padding: 40 }}>
          <div className="muted">No questions loaded.</div>
        </Card>
      </div>
    );
  }

  const activeAnswer = answers[activeQuestion.questionId] || { selected: null, status: 'unanswered', marked: false };

  function setAnswer(selected) {
    const next = {
      selected,
      status: selected ? 'answered' : 'unanswered',
      marked: !!activeAnswer.marked
    };
    setAnswers((prev) => ({ ...prev, [activeQuestion.questionId]: next }));
    dirtyRef.current.set(activeQuestion.questionId, {
      questionId: activeQuestion.questionId,
      selected,
      marked: next.marked
    });
  }

  function toggleMarked() {
    const nextMarked = !activeAnswer.marked;
    const next = { ...activeAnswer, marked: nextMarked };
    setAnswers((prev) => ({ ...prev, [activeQuestion.questionId]: next }));
    dirtyRef.current.set(activeQuestion.questionId, {
      questionId: activeQuestion.questionId,
      selected: activeAnswer.selected,
      marked: nextMarked
    });
  }

  async function onSaveAndNext() {
    setError(null);
    try {
      await flushDirty();
    } catch (e) {
      setError(
        new Error(
          e?.message
            ? `Could not save latest answers. Please retry. (${e.message})`
            : 'Could not save latest answers. Please retry.'
        )
      );
      return;
    }
    const nextIdx = Math.min(questions.length - 1, activeIndex + 1);
    markVisitedByIndex(nextIdx);
    setActiveIndex(nextIdx);
  }

  async function onSubmit() {
    setError(null);
    try {
      await flushDirty();
    } catch (e) {
      setError(
        new Error(
          e?.message
            ? `Could not save latest answers. Please retry before submitting. (${e.message})`
            : 'Could not save latest answers. Please retry before submitting.'
        )
      );
      return;
    }
    try {
      await submit({ sessionId, instanceId, reason: 'manual', candidate });
      nav('/result');
    } catch (e) {
      setError(e);
    }
  }

  const optionButtons = ['A', 'B', 'C', 'D'];

  // Count stats for the header badge
  const answeredCount = questions.filter(
    (q) => answers[q.questionId]?.status === 'answered' && answers[q.questionId]?.selected
  ).length;

  return (
    <>
      {/* ── Portal Header ── */}
      <div className="portal-header">
        <div className="portal-header__logo">
          <div className="portal-header__icon">📝</div>
          <div>
            <div className="portal-header__title">AP EAPCET — ONLINE EXAMINATION</div>
            <div className="portal-header__subtitle">
              Answered: {answeredCount} / {questions.length}
            </div>
          </div>
        </div>
        <Button
          onClick={() => {
            if (window.confirm('Are you sure you want to submit the exam?')) {
              onSubmit();
            }
          }}
          disabled={remainingSeconds > 90 * 60}
          variant="danger"
          size="sm"
          title={remainingSeconds > 90 * 60 ? 'Available in the last 90 minutes' : 'Submit your exam'}
        >
          {remainingSeconds > 90 * 60 ? `Submit (in ${Math.ceil((remainingSeconds - 90 * 60) / 60)}m)` : 'Submit Exam'}
        </Button>
      </div>

      {/* ── Main Content ── */}
      <div className="container">
        <div className="exam-layout">
          <div className="exam-main">
            {/* Timer */}
            <Timer remainingSeconds={remainingSeconds} warningCount={warningCount} candidateName={candidateName} />

            {/* Subject tabs + progress */}
            <Card className="exam-topbar">
              <SubjectTabs
                activeSubject={activeSubject}
                onSelect={(s) => {
                  const nextIdx = firstIndexForSubject(questions, s);
                  markVisitedByIndex(nextIdx);
                  setActiveIndex(nextIdx);
                  flushDirty().catch(() => {});
                }}
              />
            </Card>

            {/* Question card */}
            <Card>
              {/* Header */}
              <div className="exam-questionHeader">
                <div className="question-number">
                  <span className="question-number__badge">
                    Q{activeIndex + 1}
                  </span>
                  <span className="muted text-sm">
                    of {questions.length}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="muted text-sm">Subject</div>
                  <div className="fw-700">{activeQuestion.subject}</div>
                </div>
              </div>

              {/* Question Image */}
              <div className="question-image-container">
                <img
                  src={activeQuestion.imageUrl}
                  alt={`Question ${activeIndex + 1}`}
                />
              </div>

              {/* Options */}
              <div className="exam-optionGrid">
                {optionButtons.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setAnswer(opt)}
                    className={`exam-optionBtn ${activeAnswer.selected === opt ? 'is-selected' : ''}`.trim()}
                  >
                    <span className="exam-optionBtn__letter">{opt}</span>
                    <span>Option {opt}</span>
                  </button>
                ))}
              </div>

              {/* Actions */}
              <div className="exam-actions">
                <Button onClick={() => setAnswer(null)} variant="ghost" size="sm">
                  ✕ Clear
                </Button>
                <Button
                  onClick={toggleMarked}
                  variant={activeAnswer.marked ? 'primary' : 'neutral'}
                  size="sm"
                >
                  {activeAnswer.marked ? '★ Unmark Review' : '☆ Mark for Review'}
                </Button>

                <div className="exam-actions__spacer" />

                <Button
                  onClick={() => {
                    const nextIdx = Math.max(0, activeIndex - 1);
                    markVisitedByIndex(nextIdx);
                    setActiveIndex(nextIdx);
                    flushDirty().catch(() => {});
                  }}
                  disabled={activeIndex === 0}
                  variant="neutral"
                  size="sm"
                >
                  ← Previous
                </Button>
                <Button
                  onClick={onSaveAndNext}
                  disabled={activeIndex === questions.length - 1}
                  variant="primary"
                  size="sm"
                >
                  Save & Next →
                </Button>
              </div>
            </Card>

            {/* Error display */}
            {error ? (
              <InfoBox tone="danger" title="Error" subtitle={error.message} />
            ) : null}
          </div>

          {/* Sidebar */}
          <div className="exam-sidebar">
            <Palette
              questions={questions}
              answersById={answers}
              visitedById={visitedById}
              activeIndex={activeIndex}
              onJump={(idx) => {
                markVisitedByIndex(idx);
                setActiveIndex(idx);
                flushDirty().catch(() => {});
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
