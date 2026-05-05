import { fetchJson } from './apiClient.js';

export function startExam({ instanceId }) {
  return fetchJson('/start-exam', {
    method: 'POST',
    body: { instanceId },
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

export function heartbeat({ sessionId, instanceId, visibilityHidden }) {
  return fetchJson('/heartbeat', {
    method: 'POST',
    body: { sessionId, instanceId, visibilityHidden },
    retries: 1
  });
}

export function submit({ sessionId, instanceId, reason }) {
  return fetchJson('/submit', {
    method: 'POST',
    body: { sessionId, instanceId, reason },
    retries: 1
  });
}

export function getResult({ sessionId, instanceId }) {
  const params = new URLSearchParams({ sessionId, instanceId });
  return fetchJson(`/result?${params.toString()}`, { retries: 1 });
}
