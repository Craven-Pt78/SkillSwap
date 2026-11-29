// Small wrapper around the Fetch API that adds the token and refreshes it.
const KEY = 'skillswap_refresh';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
let accessToken = null; // kept in memory only
let refreshing = null;
let onLogout = () => {};

export const setLogoutHandler = (fn) => (onLogout = fn);
export const hasSession = () => Boolean(localStorage.getItem(KEY));

export function saveTokens(data) {
  accessToken = data.accessToken;
  localStorage.setItem(KEY, data.refreshToken);
}

export function clearTokens() {
  accessToken = null;
  localStorage.removeItem(KEY);
}

async function send(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

function toError(res, data) {
  const err = new Error(data.message || `Request failed (${res.status})`);
  err.status = res.status;
  return err;
}

// Only one refresh runs at a time, because each refresh token works only once
export function refreshSession() {
  if (!refreshing) {
    refreshing = (async () => {
      const refreshToken = localStorage.getItem(KEY);
      const { res, data } = await send('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
      });
      if (!res.ok) {
        if (res.status === 401) {
          clearTokens();
          onLogout();
        }
        throw toError(res, data);
      }
      saveTokens(data);
      return data.user;
    })().finally(() => (refreshing = null));
  }
  return refreshing;
}

export async function api(path, options) {
  let { res, data } = await send(path, options);

  // Access token expired: get a new one and retry once
  if (res.status === 401 && !path.startsWith('/auth/login') && hasSession()) {
    await refreshSession();
    ({ res, data } = await send(path, options));
  }
  if (!res.ok) throw toError(res, data);
  return data;
}
