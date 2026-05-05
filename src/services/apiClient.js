const DEFAULT_TIMEOUT_MS = 10_000;

function withTimeout(signal, timeoutMs) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }
  return { signal: controller.signal, cleanup: () => clearTimeout(t) };
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function getApiBaseUrl() {
  return import.meta.env.VITE_API_BASE || 'http://localhost:4000';
}

export async function fetchJson(path, { method = 'GET', body, timeoutMs = DEFAULT_TIMEOUT_MS, retries = 0, signal } = {}) {
  const url = `${getApiBaseUrl()}${path}`;

  let attempt = 0;
  // Retry only on network/timeout; never retry non-2xx responses.
  // Endpoints are designed idempotent where it matters (save/heartbeat/submit).
  while (true) {
    attempt += 1;
    const { signal: timeoutSignal, cleanup } = withTimeout(signal, timeoutMs);
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: timeoutSignal
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (!res.ok) {
        const err = new Error(data?.error?.message || 'Request failed');
        err.status = res.status;
        err.code = data?.error?.code;
        err.details = data?.error?.details;
        throw err;
      }
      return data;
    } catch (err) {
      const isAbort = err?.name === 'AbortError';
      const isNetwork = err instanceof TypeError;

      if ((isAbort || isNetwork) && attempt <= retries + 1) {
        cleanup();
        await sleep(Math.min(1500, 250 * attempt));
        continue;
      }
      cleanup();
      throw err;
    }
  }
}
