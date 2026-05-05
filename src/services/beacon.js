import { getApiBaseUrl } from './apiClient.js';

export function sendBeaconJson(path, data) {
  try {
    const url = `${getApiBaseUrl()}${path}`;
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    return navigator.sendBeacon(url, blob);
  } catch {
    return false;
  }
}
