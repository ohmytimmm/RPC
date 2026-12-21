'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { presets, readQuantity, publicUrl, probe, checkAll, report, supportText } = require('./rpc.js');
const target = presets[0];

function reply(id, result) {
  return Response.json({ jsonrpc: '2.0', id, result });
}

test('preset IDs are unique and all URLs pass validation', () => {
  assert.equal(new Set(presets.map(p => p.id)).size, presets.length);
  assert.equal(new Set(presets.map(p => publicUrl(p.url))).size, presets.length);
  for (const e of presets) assert.ok(publicUrl(e.url));
});

test('rejects credentials, query strings, local literals and unexpected protocols', () => {
  for (const url of [
    'http://example.com', 'https://me:secret@example.com', 'https://example.com/?key=a',
    'https://example.com#token', 'https://[::1]', 'https://127.0.0.1',
    'https://localhost', 'https://0x7f000001', 'https://test.local',
    'https://example.com:8443', 'javascript:alert(1)', 'not a URL'
  ]) assert.equal(publicUrl(url), null, url);
  assert.equal(publicUrl('https://RPC.Example.org/path'), 'https://rpc.example.org/path');
});

test('parses hexadecimal quantities without truncating big integers', () => {
  assert.equal(readQuantity({ jsonrpc: '2.0', result: '0x20000000000001', id: 1 }, 1), '9007199254740993');
  assert.equal(readQuantity({ jsonrpc: '2.0', result: '0x0', id: 1 }, 1), '0');
  for (const v of ['0x', '0x01', '12', '0xZZ', null, 22, {}, '0x' + 'a'.repeat(65)]) {
    assert.throws(() => readQuantity({ jsonrpc: '2.0', id: 4, result: v }, 4), /invalid/);
  }
});

test('checks the chain before three sequential block reads and reports the median', async () => {
  const calls = [];
  const result = await probe(target, { fetchFn: async (url, init) => {
    const req = JSON.parse(init.body);
    calls.push(req.method);
    assert.equal(init.method, 'POST');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.redirect, 'error');
    assert.equal(url, publicUrl(target.url));
    assert.deepEqual(req.params, []);
    return reply(req.id, req.id === 1 ? '0x688' : '0x' + req.id);
  } });
  assert.deepEqual(calls, ['eth_chainId','eth_blockNumber','eth_blockNumber','eth_blockNumber']);
  assert.equal(result.status, 'ok');
  assert.equal(result.chain, '1672');
  assert.equal(result.block, '4');
  assert.equal(result.samples.length, 3);
  assert.equal(result.median, [...result.samples].sort((a, b) => a - b)[1]);
});

test('stops before reading blocks on the wrong chain', async () => {
  let count = 0;
  const r = await probe(target, { fetchFn: async () => reply(++count, '0x1') });
  assert.equal(count, 1);
  assert.equal(r.status, 'mismatch');
  assert.equal(r.chain, '1');
  assert.equal(r.block, null);
});

for (const [label, status, fetchFn] of [
  ['429', 'limited', async () => new Response('', { status: 429 })],
  ['403', 'denied', async () => new Response('', { status: 403 })],
  ['502', 'http', async () => new Response('', { status: 502 })],
  ['bad ID', 'invalid', async () => reply(44, '0x1')],
  ['non-JSON', 'invalid', async () => new Response('<html/>')],
  ['RPC error', 'rpc', async () => Response.json({ jsonrpc: '2.0', id: 1, error: { code: -32601 } })],
  ['provider limit', 'limited', async () => Response.json({ jsonrpc: '2.0', id: 1, error: { code: -32005 } })],
  ['network error', 'network', async () => { throw Error('private details'); }]
]) test(label + ' gets a distinct public status', async () => {
  const r = await probe(target, { fetchFn });
  assert.equal(r.status, status);
  assert.equal(r.median, null);
  assert.doesNotMatch(JSON.stringify(r), /private details/);
});

test('partial reads never become a successful measurement', async () => {
  let count = 0;
  const r = await probe(target, { fetchFn: async () => ++count === 3 ?
    new Response('', { status: 429 }) : reply(count, '0x688') });
  assert.equal(r.status, 'limited');
  assert.equal(r.samples.length, 1);
  assert.equal(r.median, null);
});

function pendingFetch(_, { signal }) {
  return new Promise((_, reject) => signal.addEventListener('abort', () => reject(Error('aborted')), { once: true }));
}
test('timeout is distinct from a manual stop', async () => {
  const slow = await probe(target, { fetchFn: pendingFetch, timeout: 10 });
  assert.equal(slow.status, 'timeout');
  const controller = new AbortController();
  const running = checkAll(presets, { fetchFn: pendingFetch, signal: controller.signal });
  controller.abort();
  assert.ok((await running).every(r => r.status === 'stopped'));
});

test('runner limits concurrency and preserves input order', async () => {
  let active = 0, peak = 0;
  const result = await checkAll(presets, { fetchFn: async (url, init) => {
    active++;
    peak = Math.max(active, peak);
    await new Promise(resolve => setTimeout(resolve, 2));
    active--;
    const endpoint = presets.find(e => publicUrl(e.url) === url);
    return reply(JSON.parse(init.body).id, '0x' + endpoint.chainId.toString(16));
  } });
  assert.equal(peak, 3);
  assert.deepEqual(result.map(r => r.chain), presets.map(e => String(e.chainId)));
  assert.ok(result.every(r => r.status === 'ok'));
});

test('reports omit custom URLs and mark examples as fictional', () => {
  const custom = { ...target, url: 'https://private.example.org/secret', custom: true, number: 1 };
  const r = report([custom], [{ status: 'skipped' }], true);
  assert.doesNotMatch(JSON.stringify(r), /private|secret/);
  assert.equal(r.results[0].endpoint, 'custom-1');
  assert.equal(r.mode, 'DEMO');
  assert.equal(r.checkedAt, null);
});

test('CLI shows usage and rejects unknown networks without contacting any provider', () => {
  const run = arg => spawnSync(process.execPath, [require.resolve('./check.cjs'), arg], { encoding: 'utf8' });
  assert.equal(run('--help').status, 0);
  assert.equal(run('bad-network').status, 2);
});

const at = '2026-12-21T01:05:00.123Z';
const success = { status: 'ok', chain: '1672', block: '9007199254740993', samples: [0, 2, 0], median: 0 };

test('support text keeps UTC time, exact block heights and zero latency', () => {
  const text = supportText(report([target], [success], false, at));
  assert.match(text, /2026-12-21 01:05:00 UTC/);
  assert.match(text, /Pharos \(ID 1672\) · 1\/1 passed/);
  assert.match(text, /rpc\.pharos\.xyz · Passed · 0 ms · #9007199254740993/);
});

test('the same snapshot can be shared in Vietnamese or English without mutation', () => {
  const snapshot = report([target], [{ status: 'mismatch', chain: '1' }], false, at);
  const original = JSON.stringify(snapshot);
  assert.match(supportText(snapshot, 'vi'), /Sai mạng · ID trả về 1/);
  assert.match(supportText(snapshot, 'en'), /Wrong chain · received ID 1/);
  assert.equal(JSON.stringify(snapshot), original);
});

test('support previews label fictional data and skip custom endpoints in demos', () => {
  const entry = { ...target, custom: true, number: 2, url: 'https://hidden.example.org/token' };
  const snapshot = report([target, entry], [success, { status: 'skipped' }], true);
  const text = supportText(snapshot, 'vi');
  assert.match(text, /DEMO · Dữ liệu mẫu/);
  assert.match(text, /RPC tự thêm 2 · Bỏ qua/);
  assert.doesNotMatch(text, /UTC|hidden|token/);
  assert.match(supportText(snapshot), /DEMO · Sample data/);
});

test('only known preset hosts can appear in support text', () => {
  const secret = 'https://private.example.org/secret';
  const custom = { ...target, custom: true, number: 3, url: secret };
  const snapshot = report([custom], [{ status: 'network', message: secret }], false, at);
  assert.match(supportText(snapshot), /Custom RPC 3 · Connection or CORS error/);
  assert.doesNotMatch(supportText(snapshot), /private|secret|https/);
  snapshot.results[0].endpoint = secret;
  snapshot.results[0].status = secret;
  snapshot.results[0].network = secret;
  assert.doesNotMatch(supportText(snapshot), /private|secret|https/);
});

test('groups by network and omits incomplete readings from failures', () => {
  const monad = presets.find(p => p.key === 'monad');
  const snapshot = report([target, monad, presets[1]], [
    { status: 'limited', block: '101', samples: [444] }, { status: 'stopped' }, success
  ], false, at);
  const text = supportText(snapshot);
  assert.equal(text.match(/Pharos \(ID/g).length, 1);
  assert.match(text, /Pharos \(ID 1672\) · 1\/2 passed/);
  assert.match(text, /Monad \(ID 143\) · 0\/1 passed/);
  assert.match(text, /Rate limited/);
  assert.match(text, /Stopped/);
  assert.doesNotMatch(text, /444 ms|#101/);
});
