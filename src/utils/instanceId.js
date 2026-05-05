const INSTANCE_ID_KEY = 'eapcet.instanceId';

export function getOrCreateInstanceId() {
  // sessionStorage is per-tab, which is what we want for multi-tab control.
  const existing = sessionStorage.getItem(INSTANCE_ID_KEY);
  if (existing) return existing;

  const id = crypto.randomUUID();
  sessionStorage.setItem(INSTANCE_ID_KEY, id);
  return id;
}
