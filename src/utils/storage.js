const SESSION_ID_KEY = 'eapcet.sessionId';
const ACTIVE_QUESTION_KEY_PREFIX = 'eapcet.activeQuestionIndex.';
const CANDIDATE_INFO_KEY = 'candidateInfo';

function safeJsonParse(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getCandidateInfo() {
  const data = safeJsonParse(localStorage.getItem(CANDIDATE_INFO_KEY));
  if (!data || typeof data !== 'object') return null;
  const name = typeof data.name === 'string' ? data.name : '';
  const phone = typeof data.phone === 'string' ? data.phone : '';
  const collegeName = typeof data.collegeName === 'string' ? data.collegeName : '';
  return { name, phone, collegeName };
}

export function isCandidateInfoValid(candidate) {
  const name = candidate?.name?.trim?.() ?? '';
  const phone = candidate?.phone?.trim?.() ?? '';
  return name.length >= 3 && /^\d{10}$/.test(phone);
}

export function setCandidateInfo(candidate) {
  const name = candidate?.name?.trim?.() ?? '';
  const phone = candidate?.phone?.trim?.() ?? '';
  const collegeName = candidate?.collegeName?.trim?.() ?? '';
  localStorage.setItem(CANDIDATE_INFO_KEY, JSON.stringify({ name, phone, collegeName }));
}

export function clearCandidateInfo() {
  localStorage.removeItem(CANDIDATE_INFO_KEY);
}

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
