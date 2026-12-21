#!/usr/bin/env node
'use strict';
const { networks, presets, checkAll, report } = require('./rpc.js');

async function main(args) {
  const usage = 'node check.cjs [all|' + networks.map(n => n.key).join('|') + '] [--json]';
  if (args.includes('--help')) return console.log(usage);
  const filters = args.filter(a => a !== '--json');
  const key = filters[0] ?? 'pharos';
  const targets = presets.filter(e => key === 'all' || e.key === key);
  if (filters.length > 1 || !targets.length) {
    console.error(usage);
    process.exitCode = 2;
    return;
  }
  const result = report(targets, await checkAll(targets));
  if (args.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else {
    console.log('RPC Pulse • ' + result.checkedAt);
    console.table(result.results.map(r => ({
      Network: r.network, Endpoint: r.endpoint, Status: r.status,
      Expected: r.expectedChainId, Received: r.reportedChainId ?? '-',
      Block: r.lastBlock ?? '-', 'Median (ms)': r.medianMs ?? '-'
    })));
  }
  if (result.results.some(r => r.status !== 'ok')) process.exitCode = 1;
}
main(process.argv.slice(2)).catch(() => {
  console.error('Check failed. Use Node.js 22 or newer.');
  process.exitCode = 2;
});
