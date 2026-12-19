import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8081',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

const sessionHeaders = { 'X-PSK-CSRF': '1' };
/** @typedef {{ id: number, token: string }} Session */
/** @type {string | null} */
let accessToken = null;
/** @type {number | null} */
let sessionUserId = null;
let sessionGeneration = 0;
/** @type {Promise<Session | null> | null} */
let refreshPromise = null;

/**
 * @param {string | null} token
 * @param {number | null} userId
 */
export function setAccessToken(token, userId = null) {
  sessionGeneration += 1;
  accessToken = token;
  sessionUserId = userId;
  refreshPromise = null;
}

export function clearAccessToken() {
  setAccessToken(null);
}

// The cookie stays HttpOnly. Only the short-lived access token is held in memory.
export function refreshSession() {
  if (refreshPromise) return refreshPromise;
  const generation = sessionGeneration;
  /** @type {Promise<Session | null>} */
  const pending = API.post('/api/auth/refresh', {}, { headers: sessionHeaders })
    .then(({ data }) => {
      if (generation !== sessionGeneration) return null;
      // Another tab may have switched accounts using the shared session cookie.
      if (sessionUserId !== null && sessionUserId !== data.id) {
        clearAccessToken();
        window.dispatchEvent(new Event('psk-session-expired'));
        return null;
      }
      accessToken = data.token;
      sessionUserId = data.id;
      return data;
    })
    .catch(() => {
      if (generation === sessionGeneration) {
        clearAccessToken();
        window.dispatchEvent(new Event('psk-session-expired'));
      }
      return null;
    })
    .finally(() => {
      if (refreshPromise === pending) refreshPromise = null;
    });
  refreshPromise = pending;
  return pending;
}

export async function revokeSession() {
  await API.post('/api/auth/logout', {}, { headers: sessionHeaders });
}

API.interceptors.request.use((config) => {
  config.pskGeneration = sessionGeneration;
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

API.interceptors.response.use(
  response => response,
  async (error) => {
    const request = error.config;
    if (error.response?.status === 401 && request && !request.pskRetried &&
        request.pskGeneration === sessionGeneration &&
        !request.url?.startsWith('/api/auth/')) {
      request.pskRetried = true;
      const generation = sessionGeneration;
      // An earlier request may already have renewed this access token.
      const sentToken = request.headers?.Authorization;
      if (accessToken && sentToken !== `Bearer ${accessToken}`) {
        return API(request);
      }
      const session = await refreshSession();
      if (session && generation === sessionGeneration) return API(request);
    }
    return Promise.reject(error);
  }
);

export default API;

/** @param {{response?: {data?: string | {message?: string}}}} error */
export const getApiErrorMessage = (error, fallback = 'Request failed. Please try again.') => {
  const data = error.response?.data;
  if (typeof data === 'object' && data?.message) return data.message;
  if (typeof data === 'string' && data.trim()) return data;
  return fallback;
};
