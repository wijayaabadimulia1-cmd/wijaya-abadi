import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchJsonWithRetry } from './search-console-http.mjs';

function jsonResponse(status, body, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers });
}

test('retries transient Google API errors and honors Retry-After', async () => {
  let attempts = 0;
  const delays = [];
  const { body } = await fetchJsonWithRetry('https://google.example/api', {}, {
    fetchImpl: async () => {
      attempts += 1;
      if (attempts === 1) return jsonResponse(500, { status: 'INTERNAL' });
      if (attempts === 2) return jsonResponse(429, { status: 'RESOURCE_EXHAUSTED' }, { 'Retry-After': '3' });
      return jsonResponse(200, { access_token: 'test-token' });
    },
    sleepImpl: async (delay) => delays.push(delay),
    random: () => 0,
    requestLabel: 'test request',
  });

  assert.equal(attempts, 3);
  assert.deepEqual(delays, [1000, 3000]);
  assert.equal(body.access_token, 'test-token');
});

test('does not retry non-transient Google API errors', async () => {
  let attempts = 0;
  await assert.rejects(
    fetchJsonWithRetry('https://google.example/api', {}, {
      fetchImpl: async () => {
        attempts += 1;
        return jsonResponse(403, { error: 'PERMISSION_DENIED' });
      },
      sleepImpl: async () => assert.fail('Non-transient failures must not be retried.'),
      requestLabel: 'test request',
    }),
    /HTTP 403/,
  );
  assert.equal(attempts, 1);
});

test('surfaces a transient failure after the configured retry limit', async () => {
  let attempts = 0;
  await assert.rejects(
    fetchJsonWithRetry('https://google.example/api', {}, {
      fetchImpl: async () => {
        attempts += 1;
        return jsonResponse(500, { status: 'INTERNAL' });
      },
      sleepImpl: async () => {},
      random: () => 0,
      maxAttempts: 2,
      requestLabel: 'test inspection',
    }),
    /HTTP 500.*after 2 attempts/,
  );
  assert.equal(attempts, 2);
});
