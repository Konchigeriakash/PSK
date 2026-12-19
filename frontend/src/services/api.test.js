import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { AxiosError } from 'axios';
import API, { setAccessToken, clearAccessToken, refreshSession, getApiErrorMessage } from './api.js';

const originalAdapter = API.defaults.adapter;
afterEach(() => {
  clearAccessToken();
  API.defaults.adapter = originalAdapter;
});

function response(config, data) {
  return { config, data, status: 200, statusText: 'OK', headers: {} };
}

function unauthorized(config) {
  return new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null,
    { ...response(config, {}), status: 401 });
}

test('concurrent expired requests share one refresh and retry with renewed token', async () => {
  setAccessToken('old-token', 7);
  let refreshCalls = 0;
  let oldRequests = 0;
  let releaseRefresh;
  const bothExpired = new Promise((resolve) => { releaseRefresh = resolve; });
  API.defaults.adapter = async (config) => {
    if (config.url === '/api/auth/refresh') {
      refreshCalls++;
      await bothExpired;
      return response(config, { id: 7, token: 'new-token' });
    }
    if (config.headers.Authorization === 'Bearer old-token') {
      oldRequests++;
      if (oldRequests === 2) releaseRefresh();
      throw unauthorized(config);
    }
    assert.equal(config.headers.Authorization, 'Bearer new-token');
    return response(config, { ok: true });
  };
  const results = await Promise.all([API.get('/api/cart'), API.get('/api/orders/my')]);
  assert.equal(refreshCalls, 1);
  assert.equal(oldRequests, 2);
  assert.ok(results.every((result) => result.data.ok));
});

test('refresh response from a prior login cannot replace current session', async () => {
  setAccessToken('first-token', 1);
  let finish;
  let started;
  const requestStarted = new Promise((resolve) => { started = resolve; });
  API.defaults.adapter = (config) => {
    if (config.url === '/api/auth/refresh') {
      return new Promise((resolve) => {
        finish = () => resolve(response(config, { id: 1, token: 'stale-token' }));
        started();
      });
    }
    assert.equal(config.headers.Authorization, 'Bearer second-token');
    return Promise.resolve(response(config, {}));
  };
  const pending = refreshSession();
  await requestStarted;
  setAccessToken('second-token', 2);
  finish();
  assert.equal(await pending, null);
  await API.get('/api/cart');
});

test('API errors prefer server message with a fallback for missing response', () => {
  assert.equal(getApiErrorMessage({ response: { data: { message: 'Invalid quantity' } } }), 'Invalid quantity');
  assert.equal(getApiErrorMessage({ response: { data: 'Access denied' } }), 'Access denied');
  assert.equal(getApiErrorMessage({}, 'Try again'), 'Try again');
});
