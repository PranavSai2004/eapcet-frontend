import { fetchJson } from './apiClient.js';

export function startExam({ instanceId, candidate }) {
  return fetchJson('/start-exam', {
    method: 'POST',
    body: { instanceId, candidate },
    retries: 1
  });
}

export function getQuestions({ sessionId, instanceId }) {
  const params = new URLSearchParams({ sessionId, instanceId });
  return fetchJson(`/questions?${params.toString()}`, { retries: 1 });
}

export function saveAnswers({ sessionId, instanceId, answers }) {
  return fetchJson('/save-answer', {
    method: 'POST',
    body: { sessionId, instanceId, answers },
    retries: 2
  });
}

export function heartbeat({ sessionId, instanceId, visibilityHidden, candidate }) {
  return fetchJson('/heartbeat', {
    method: 'POST',
    body: candidate ? { sessionId, instanceId, visibilityHidden, candidate } : { sessionId, instanceId, visibilityHidden },
    retries: 1
  });
}

export function submit({ sessionId, instanceId, reason, candidate }) {
  return fetchJson('/submit', {
    method: 'POST',
    body: candidate ? { sessionId, instanceId, reason, candidate } : { sessionId, instanceId, reason },
    retries: 1
  });
}

export function getResult({ sessionId, instanceId }) {
  const params = new URLSearchParams({ sessionId, instanceId });
  return fetchJson(`/result?${params.toString()}`, { retries: 1 });
}
