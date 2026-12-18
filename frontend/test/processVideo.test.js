import test from 'node:test';
import assert from 'node:assert/strict';
import { processVideo } from '../src/processVideo.js';

function start() {
  return processVideo('https://example.org', new FormData(), () => {}, new AbortController().signal);
}

test('retries only health checks while the host wakes up', async t => {
  t.mock.method(globalThis, 'setTimeout', callback => callback());
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push([url, options.method ?? 'GET']);
    if (requests.length === 1) throw new TypeError('Failed to fetch');
    if (requests.length === 2) return new Response(null, { status: 503 });
    if (requests.length === 3) return Response.json({ status: 'ok' });
    return new Response('data: {}\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  await start();
  assert.deepEqual(requests, [
    ...Array(3).fill(['https://example.org/api/health', 'GET']),
    ['https://example.org/api/process', 'POST'],
  ]);
});

test('gives up after 90 seconds without posting', async t => {
  let now = 0;
  t.mock.method(Date, 'now', () => now);
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    now += delay;
    callback();
  });
  const request = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError(); });
  await assert.rejects(start(), /was not sent/);
  assert.equal(now, 90000);
  assert.ok(request.mock.calls.every(call => call.arguments[0].endsWith('/api/health')));
});

test('does not replay an upload after losing the connection', async t => {
  const request = t.mock.method(globalThis, 'fetch', async (_, options) => {
    if (options.method === 'POST') throw new TypeError();
    return Response.json({ status: 'ok' });
  });
  await assert.rejects(start(), /Lost connection/);
  assert.equal(request.mock.callCount(), 2);
});
