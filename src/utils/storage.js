const SESSION_ID_KEY = 'eapcet.sessionId';
const ACTIVE_QUESTION_KEY_PREFIX = 'eapcet.activeQuestionIndex.';

export function getSessionId() {
  return localStorage.getItem(SESSION_ID_KEY) || null;
}

export function setSessionId(sessionId) {
  localStorage.setItem(SESSION_ID_KEY, sessionId);
}

export function clearSessionId() {
  localStorage.removeItem(SESSION_ID_KEY);
}

export function getActiveQuestionIndex(sessionId) {
  const raw = localStorage.getItem(`${ACTIVE_QUESTION_KEY_PREFIX}${sessionId}`);
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

export function setActiveQuestionIndex(sessionId, idx) {
  localStorage.setItem(`${ACTIVE_QUESTION_KEY_PREFIX}${sessionId}`, String(idx));
}
