// RPC Pulse • shared by the browser UI, Node CLI and tests.
(function (root) {
  'use strict';

  const networks = [
    { key: 'pharos', name: 'Pharos', chainId: 1672, urls: [
      'https://rpc.pharos.xyz',
      'https://pharos.drpc.org',
      'https://infra.originstake.com/pharos/evm'
    ] },
    { key: 'monad', name: 'Monad', chainId: 143, urls: ['https://rpc.monad.xyz'] },
    { key: 'ethereum', name: 'Ethereum', chainId: 1, urls: ['https://ethereum-rpc.publicnode.com'] },
    { key: 'base', name: 'Base', chainId: 8453, urls: ['https://mainnet.base.org'] },
    { key: 'bnb', name: 'BNB Chain', chainId: 56, urls: ['https://bsc-dataseed.bnbchain.org'] }
  ];
  const presets = networks.flatMap(({ key, name, chainId, urls }) =>
    urls.map((url, i) => ({ id: key + '-' + i, key, name, chainId, url })));

  // A usability guard for manually supplied public HTTPS URLs, not a DNS filter.
  // The check runs only on the user's device. Do not expose this as a server proxy.
  function publicUrl(value) {
    if (typeof value !== 'string' || !/^https:\/\//i.test(value) ||
        value.length > 500 || /[\s?#@\\]/.test(value)) return null;
    try {
      const u = new URL(value);
      const host = u.hostname;
      if (u.protocol !== 'https:' || u.port || u.username || u.password ||
          !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) ||
          /\.(localhost|local|internal|home|lan|arpa|invalid|onion)$/.test(host)) return null;
      return u.href;
    } catch { return null; }
  }

  class CheckError extends Error {}
  function readQuantity(data, id) {
    if (data?.jsonrpc !== '2.0' || data.id !== id) throw new CheckError('invalid');
    if ('error' in data) {
      if ('result' in data) throw new CheckError('invalid');
      throw new CheckError(data.error?.code === -32005 ? 'limited' : 'rpc');
    }
    if (typeof data.result !== 'string' || !/^0x(?:0|[1-9a-f][0-9a-f]{0,63})$/i.test(data.result)) {
      throw new CheckError('invalid');
    }
    // Decimal strings preserve exact quantities and stay JSON serializable.
    return BigInt(data.result).toString();
  }

  async function request(url, method, id, { fetchFn, signal, timeout }) {
    if (signal?.aborted) throw new CheckError('stopped');
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal?.addEventListener('abort', cancel, { once: true });
    const timer = setTimeout(cancel, timeout);
    try {
      const start = performance.now();
      const res = await fetchFn(url, {
        method: 'POST', credentials: 'omit', redirect: 'error',
        cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method, params: [], id }),
        signal: controller.signal
      });
      if (!res.ok) {
        if (res.status === 429) throw new CheckError('limited');
        if (res.status === 401 || res.status === 403) throw new CheckError('denied');
        throw new CheckError('http');
      }
      const raw = await res.text();
      const elapsed = Math.round(performance.now() - start);
      if (raw.length > 16384) throw new CheckError('invalid');
      let body;
      try { body = JSON.parse(raw); } catch { throw new CheckError('invalid'); }
      return { value: readQuantity(body, id), ms: elapsed };
    } catch (error) {
      if (signal?.aborted) throw new CheckError('stopped');
      if (controller.signal.aborted) throw new CheckError('timeout');
      if (error instanceof CheckError) throw error;
      throw new CheckError('network');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
    }
  }

  async function probe(endpoint, { fetchFn = globalThis.fetch, timeout = 5000, signal } = {}) {
    const result = { status: 'ready', chain: null, block: null, samples: [], median: null };
    const url = publicUrl(endpoint.url);
    if (!url) return { ...result, status: 'badUrl' };
    try {
      const opts = { fetchFn, timeout, signal };
      result.chain = (await request(url, 'eth_chainId', 1, opts)).value;
      if (result.chain !== String(endpoint.chainId)) return { ...result, status: 'mismatch' };
      for (let id = 2; id <= 4; id++) {
        const read = await request(url, 'eth_blockNumber', id, opts);
        result.block = read.value;
        result.samples.push(read.ms);
      }
      result.median = [...result.samples].sort((a, b) => a - b)[1];
      result.status = 'ok';
    } catch (error) {
      result.status = error instanceof CheckError ? error.message : 'network';
    }
    return result;
  }

  async function checkAll(targets, options = {}, onChange = () => {}) {
    const results = new Array(targets.length);
    let next = 0;
    async function worker() {
      while (next < targets.length) {
        const i = next++;
        const endpoint = targets[i];
        if (!options.signal?.aborted) onChange(endpoint, { status: 'checking' });
        results[i] = await probe(endpoint, options);
        onChange(endpoint, results[i]);
      }
    }
    await Promise.all(Array.from({ length: Math.min(3, targets.length) }, worker));
    return results;
  }

  // Deliberately omit custom hosts, paths, raw responses and provider messages.
  function report(targets, results, demo = false, at = new Date().toISOString()) {
    return {
      mode: demo ? 'DEMO' : 'live', checkedAt: demo ? null : at,
      results: targets.map((e, i) => {
        const r = results[i];
        return {
          network: e.name, endpoint: e.custom ? 'custom-' + e.number : e.url,
          expectedChainId: String(e.chainId), reportedChainId: r.chain,
          status: r.status, lastBlock: r.block, medianMs: r.median, samplesMs: r.samples
        };
      })
    };
  }
  const api = { networks, presets, publicUrl, readQuantity, probe, checkAll, report };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RpcPulse = api;
})(globalThis);
