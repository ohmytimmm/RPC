(() => {
  'use strict';
  const { networks, presets, publicUrl, checkAll, report, supportText } = window.RpcPulse;
  const $ = id => document.getElementById(id);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const copy = {
    en: {
      support: 'Support report', copyReport: 'Copy support report', reportLanguage: 'Report language',
      supportHint: 'Custom RPC addresses are hidden. Review this text before sharing it. Nothing is sent automatically.',
      reportCopied: 'Report copied. Paste it into your support chat.',
      manualCopy: 'The browser blocked clipboard access. Copy the selected text with Ctrl+C, ⌘C or your device’s Copy command.',
      title: 'Check your RPC', intro: 'Verify chain IDs, compare response times and see the latest block from each endpoint.',
      run: 'Run checks', again: 'Run again', stop: 'Stop', demo: 'Try demo', exit: 'Exit demo', sample: 'Demo data',
      endpoints: 'Endpoints', all: 'All networks', add: 'Add RPC', live: 'Live check',
      network: 'Network', address: 'RPC URL', status: 'Status', block: 'Latest block', latency: 'Median latency',
      privacy: 'Read-only checks. No wallet connection or private keys required.',
      skipped: 'Skipped', ready: 'Ready', queued: 'Queued', checking: 'Checking', ok: 'Passed', limited: 'Rate limit', denied: 'Denied',
      mismatch: 'Wrong chain', timeout: 'Timeout', rpc: 'RPC error', invalid: 'Invalid reply', http: 'HTTP error',
      offline: 'Unreachable', stopped: 'Stopped', details: 'Details', save: 'Export JSON',
      copied: 'RPC URL copied', copy: 'Copy URL', cantCopy: 'Copy unavailable. Select the full URL in the details.',
      help: 'How it works', close: 'Close', what: 'What does an RPC do?',
      explain: 'An RPC endpoint lets an app read data from a blockchain. Choose a network, then run checks. Open a row for details. The demo uses fictional data and sends no requests.',
      how: 'How do I read the results?',
      method: 'After checking the chain ID, RPC Pulse requests the latest block three times. The middle response time is shown in milliseconds. A full bar represents 500 ms or more. Compare heights only on the same chain. A small gap can occur as new blocks arrive.',
      security: 'What leaves my device?',
      warning: 'Only the selected endpoints receive requests. Providers can see your IP address. A passing result cannot establish trust or confirm that a node is up to date. Only use public endpoints you trust. Custom URLs stay out of exported reports.',
      expected: 'Expected network', urlHint: 'Use a trusted public HTTPS URL without a port, login, query or key. Custom URLs are kept only in this tab.',
      duplicate: 'This endpoint is already in the list.', badUrl: 'Enter a public HTTPS address without credentials, ports, or query parameters.',
      limit: 'Remove a custom RPC before adding another. The limit is three.', remove: 'Remove endpoint',
      received: 'Returned ID', readings: 'Block reads', passed: 'passed', done: 'checked', example: 'Illustration only. No requests sent.',
      tips: {
        skipped: 'Demo data is available only for built-in endpoints.', ready: 'Select Run checks to test this endpoint.', ok: 'The chain ID matched and all three block reads succeeded.',
        mismatch: 'The returned chain differs from the selected network. Double-check the URL with the network provider.',
        timeout: 'A request exceeded 5 seconds. Retry later or try another endpoint.',
        limited: 'The provider signalled a usage limit. Wait before retrying.',
        denied: 'The provider denied access. Use a public URL that does not require a key.',
        network: 'Check connectivity. The browser may also block cross-origin requests (CORS). Try the Node CLI for built-in endpoints.',
        rpc: 'The provider returned a JSON-RPC error. Check that it supports the requested method.',
        http: 'The HTTP request failed. Check the URL or try again later.',
        invalid: 'The response was not a valid matching JSON-RPC quantity. Check the RPC path.',
        stopped: 'The check was cancelled. Any readings shown are partial.'
      }
    },
    vi: {
      support: 'Báo cáo hỗ trợ', copyReport: 'Sao chép báo cáo', reportLanguage: 'Ngôn ngữ báo cáo',
      supportHint: 'Các địa chỉ RPC tự thêm đã được ẩn. Bạn có thể xem lại trước khi chia sẻ. Công cụ không tự gửi báo cáo.',
      reportCopied: 'Đã sao chép. Bạn có thể dán báo cáo vào cuộc trò chuyện.',
      manualCopy: 'Trình duyệt chặn sao chép tự động. Nhấn Ctrl+C, ⌘C hoặc chọn Sao chép trên điện thoại để sao chép phần đã chọn.',
      title: 'Kiểm tra RPC', intro: 'Xác nhận Chain ID, so sánh tốc độ phản hồi và xem block mới nhất từ từng địa chỉ RPC.',
      run: 'Kiểm tra', again: 'Kiểm tra lại', stop: 'Dừng', demo: 'Xem thử', exit: 'Thoát mẫu', sample: 'Dữ liệu mẫu',
      endpoints: 'Danh sách RPC', all: 'Tất cả mạng', add: 'Thêm RPC', live: 'Đo thực tế',
      network: 'Mạng', address: 'Địa chỉ RPC', status: 'Trạng thái', block: 'Block gần nhất', latency: 'Độ trễ trung vị',
      privacy: 'Chỉ đọc dữ liệu công khai. Không cần kết nối ví hay nhập khóa riêng.',
      skipped: 'Bỏ qua', ready: 'Sẵn sàng', queued: 'Đang chờ', checking: 'Đang đo', ok: 'Đạt', limited: 'Giới hạn', denied: 'Bị từ chối',
      mismatch: 'Sai mạng', timeout: 'Quá hạn', rpc: 'Lỗi RPC', invalid: 'Sai dữ liệu', http: 'Lỗi HTTP',
      offline: 'Lỗi kết nối', stopped: 'Đã dừng', details: 'Chi tiết', save: 'Tải JSON',
      copied: 'Đã sao chép địa chỉ RPC', copy: 'Sao chép URL', cantCopy: 'Không thể sao chép. Hãy chọn URL đầy đủ trong phần chi tiết.',
      help: 'Hướng dẫn', close: 'Đóng', what: 'RPC dùng để làm gì?',
      explain: 'RPC là địa chỉ để ứng dụng đọc dữ liệu trên blockchain. Chọn mạng, nhấn Kiểm tra rồi mở từng dòng để xem chi tiết. Chế độ xem thử dùng dữ liệu giả lập và không gửi yêu cầu ra ngoài.',
      how: 'Đọc kết quả thế nào?',
      method: 'Sau khi xác nhận Chain ID, công cụ đọc số block mới nhất ba lần và hiển thị giá trị ở giữa khi sắp xếp ba độ trễ. Thanh đầy tương ứng với 500 ms trở lên. Chỉ so sánh số block trên cùng mạng. Các máy chủ có thể lệch vài block do thời điểm đo.',
      security: 'Dữ liệu nào được gửi đi?',
      warning: 'Chỉ những địa chỉ RPC đã chọn mới nhận yêu cầu. Nhà cung cấp có thể thấy IP của bạn. Kết quả đạt không đảm bảo máy chủ đáng tin hay đã đồng bộ. Chỉ dùng địa chỉ công khai mà bạn tin cậy. Báo cáo ẩn các URL tự thêm.',
      expected: 'Mạng dự kiến', urlHint: 'Dùng URL HTTPS công khai, không kèm cổng, tài khoản, tham số truy vấn hay API key. Địa chỉ tự thêm chỉ được giữ trong tab này.',
      duplicate: 'Địa chỉ này đã có trong danh sách.', badUrl: 'Hãy dùng địa chỉ HTTPS công khai, không kèm tài khoản, cổng hoặc tham số truy vấn.',
      limit: 'Bạn có thể tự thêm tối đa 3 địa chỉ. Hãy gỡ bớt một địa chỉ trước.', remove: 'Gỡ địa chỉ',
      received: 'ID trả về', readings: 'Lần đọc block', passed: 'đạt', done: 'đã kiểm tra', example: 'Chỉ để minh họa. Chưa gửi yêu cầu nào.',
      tips: {
        skipped: 'Chế độ xem thử chỉ có dữ liệu cho các địa chỉ có sẵn.', ready: 'Nhấn Kiểm tra để đo địa chỉ này.', ok: 'Chain ID trùng khớp và cả ba lần đọc block đều thành công.',
        mismatch: 'Chain ID khác mạng bạn đã chọn. Hãy đối chiếu URL với tài liệu chính thức của mạng.',
        timeout: 'Một yêu cầu mất hơn 5 giây. Hãy thử lại sau hoặc dùng địa chỉ khác.',
        limited: 'Nhà cung cấp báo đã chạm giới hạn sử dụng. Chờ một lúc rồi thử lại.',
        denied: 'Nhà cung cấp từ chối truy cập. Hãy chọn URL công khai không cần API key.',
        network: 'Kiểm tra kết nối. Trình duyệt cũng có thể chặn yêu cầu do CORS. Với RPC có sẵn, hãy thử bản Node trong thư mục dự án.',
        rpc: 'Máy chủ báo lỗi JSON-RPC. Hãy kiểm tra xem máy chủ có hỗ trợ phương thức này không.',
        http: 'Yêu cầu HTTP gặp lỗi. Kiểm tra địa chỉ hoặc thử lại sau.',
        invalid: 'Phản hồi JSON-RPC không đúng định dạng hoặc không khớp yêu cầu. Hãy kiểm tra đường dẫn RPC.',
        stopped: 'Đã dừng kiểm tra. Các số đo có thể chưa đầy đủ.'
      }
    }
  };

  // Decorative signal field. These paths never encode measurements.
  function signalField() {
    let svg = '<defs><linearGradient id="light"><stop stop-color="#3776ff"/><stop offset=".55" stop-color="#4eabff"/><stop offset=".78" stop-color="#87f0ff"/><stop offset="1" stop-color="#537cff"/></linearGradient></defs>';
    for (let x = 48; x <= 850; x += 36) {
      for (let y = 16; y < 280; y += 36) {
        svg += '<circle cx="' + x + '" cy="' + y + '" r=".85" fill="#badfff" opacity=".37"/>';
      }
    }
    const wave = (x, z) => 152 + z * 50
      + (33 + 24 * z) * Math.sin(x / 70 - z * 1.85)
      - (74 - 8 * z) * Math.exp(-(((x - 630 - 115 * z) / 98) ** 2))
      - 31 * Math.sin(x / 135 + z * 3);
    for (let i = 0; i <= 54; i++) {
      const z = i / 54;
      let d = '';
      for (let x = 0; x <= 854; x += 4) d += (x ? 'L' : 'M') + x + ' ' + wave(x, z).toFixed(2);
      svg += '<path d="' + d + '" fill="none" stroke="url(#light)" stroke-width="' + (i % 12 ? 0.95 : 1.6) + '" opacity="' + (.82 - z * .58) + '"/>';
    }
    for (const [x, z] of [[345, .39], [471, .08], [605, .23], [735, .71], [790, .05]]) {
      const y = wave(x, z);
      svg += '<g transform="translate(' + x + ' ' + y + ')" fill="#fff">' +
        '<path d="M0 -76V80" stroke="#73d8ff" stroke-dasharray="2 5" opacity=".56"/>' +
        '<circle r="13" fill="#72c7ff" opacity=".22"/><circle r="7" fill="#7eeaff" opacity=".4"/><circle r="3.5"/></g>';
    }
    $('wave').innerHTML = svg;
  }

  const marks = {
    pharos: ['#1661f9','<path d="m4 13 4-4 4 4 4-4 4 4M4 18l4-4 4 4 4-4 4 4M8 5h8" stroke="white" stroke-width="2.1" fill="none"/>'],
    monad: ['#7552f6','<rect x="5" y="5" width="14" height="14" rx="5" transform="rotate(-45 12 12)" fill="none" stroke="white" stroke-width="3"/>'],
    ethereum: ['#5367af','<path d="M12 1 5 12l7 4 7-4ZM5 13.5 12 23l7-9.5-7 4Z" fill="white"/><path d="M12 1v15l7-4Zm0 16.5V23l7-9.5Z" fill="#becdff"/>'],
    base: ['#144cff','<rect x="5" y="5" width="14" height="14" rx="1.5" fill="white"/>'],
    bnb: ['#ffbd16','<path d="m5 9 7-7 7 7m0 6-7 7-7-7" stroke="#30230a" stroke-width="2.5" fill="none"/><path d="m1 12 2-2 2 2-2 2zm7 0 4-4 4 4-4 4zm11 0 2-2 2 2-2 2z" fill="#30230a"/>']
  };
  // Explicit, offline example. No fictional measurements for user-supplied URLs.
  const examples = [
    ['25708344', 73], ['25708344', 119], ['25708343', 185],
    ['126740300', 98], ['26375188', 143], [null, null], ['92415548', 211]
  ];
  function sample(e) {
    if (e.custom) return { status: 'skipped', block: null, chain: null, samples: [], median: null };
    const [block, median] = examples[presets.indexOf(e)];
    return { status: block ? 'ok' : 'limited', chain: block ? String(e.chainId) : null,
      block, median, samples: block ? [median + 6, median - 3, median] : [] };
  }

  let lang = navigator.language.startsWith('vi') ? 'vi' : 'en';
  let t = copy[lang];
  let additions = [], serial = 0, mode = 'ready', stamp, timer, controller;
  const expanded = new Set();
  const results = new Map();
  const targets = () => presets.concat(additions)
    .filter(e => !$('filter').value || e.key === $('filter').value);
  const text = (id, str) => { $(id).textContent = str; };
  function notify(message) {
    clearTimeout(timer);
    text('toast', message);
    timer = setTimeout(() => text('toast', ''), 3000);
  }
  function localize(next) {
    lang = next;
    t = copy[lang];
    document.documentElement.lang = lang;
    document.title = 'RPC Pulse · ' + t.title;
    for (const el of document.querySelectorAll('[data-msg]')) el.textContent = t[el.dataset.msg];
    for (const l of ['en','vi']) $(l).setAttribute('aria-pressed', l === lang);
    for (const b of document.querySelectorAll('.close')) b.setAttribute('aria-label', t.close);
    $('help').setAttribute('aria-label', t.help);
    $('filter').setAttribute('aria-label', t.network);
    $('filter').options[0].textContent = t.all;
    render();
  }
  function button(id, type, label) {
    $(id).innerHTML = icon(type) + '<span></span>';
    $(id).lastChild.textContent = label;
  }
  function render() {
    const busy = mode === 'busy', demo = mode === 'demo';
    const list = targets();
    text('count', list.length);
    button('run', busy ? 'stop' : 'play', busy ? t.stop : mode === 'live' ? t.again : t.run);
    button('demo', demo ? 'x' : 'eye', demo ? t.exit : t.demo);
    $('demo').disabled = $('filter').disabled = busy;
    $('add').disabled = busy || demo;
    $('summary').hidden = mode === 'ready';
    $('report-tools').hidden = busy || mode === 'ready';
    text('mode', demo ? t.sample : t.live);
    const checked = list.map(e => results.get(e.id)?.status).filter(s => s && !['checking','queued','stopped'].includes(s));
    const passed = checked.filter(s => s === 'ok').length;
    const time = stamp ? new Date(stamp).toLocaleTimeString(lang === 'vi' ? 'vi-VN' : 'en-GB') : '';
    const progress = busy ? checked.length + '/' + list.length + ' ' + t.done :
      passed + '/' + list.length + ' ' + t.passed + ' · ' + time;
    text('progress', demo ? t.example : progress);
    const focus = document.activeElement?.id;
    const body = $('rows');
    body.replaceChildren();
    for (const e of list) {
      const r = results.get(e.id) || { status: 'ready' };
      const status = r.status;
      const row = body.insertRow();
      const open = expanded.has(e.id);
      row.className = 'row' + (open ? ' open' : '');
      const [accent, symbol] = marks[e.key];
      const chain = row.insertCell();
      chain.innerHTML = '<div class="chain"><span class="badge"><svg viewBox="0 0 24 24" aria-hidden="true">' + symbol +
        '</svg></span><div>' + e.name + '<small>ID ' + e.chainId + '</small></div></div>';
      chain.style.setProperty('--accent', accent);
      const address = row.insertCell();
      address.innerHTML = '<div class="url"><span class="url-text"></span><button class="plain copy">' + icon('copy') + '</button></div>';
      const label = address.querySelector('span');
      label.textContent = e.url.slice(8);
      label.title = e.url;
      const copyBtn = address.querySelector('button');
      copyBtn.id = 'copy-' + e.id;
      copyBtn.title = t.copy;
      copyBtn.setAttribute('aria-label', t.copy + ' ' + label.textContent);
      copyBtn.onclick = async () => {
        try { await navigator.clipboard.writeText(e.url); notify(t.copied); }
        catch { expanded.add(e.id); render(); notify(t.cantCopy); }
      };
      const pill = document.createElement('span');
      pill.className = 'pill ' + status;
      pill.textContent = status === 'network' ? t.offline : t[status];
      row.insertCell().append(pill);
      const block = row.insertCell();
      block.dataset.label = t.block;
      const latency = row.insertCell();
      latency.dataset.label = t.latency;
      block.innerHTML = r.block ? '<span class="num">' + BigInt(r.block).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') + '</span>' : '<span class="empty">—</span>';
      latency.innerHTML = r.median != null ?
        '<div class="time"><span class="meter"><i style="width:' + Math.min(100, Math.max(3, r.median / 5)) + '%"></i></span>' +
        r.median + ' ms</div>' : '<span class="empty">—</span>';
      const toggle = document.createElement('button');
      toggle.innerHTML = icon('down');
      toggle.className = 'plain expand';
      toggle.id = 'toggle-' + e.id;
      toggle.setAttribute('aria-label', t.details + ' ' + label.textContent);
      toggle.setAttribute('aria-expanded', open);
      toggle.onclick = () => {
        if (open) expanded.delete(e.id); else expanded.add(e.id);
        render();
        $(toggle.id).focus({ preventScroll: true });
      };
      row.insertCell().append(toggle);
      if (!open) continue;
      const detail = body.insertRow();
      detail.className = 'more';
      const cell = detail.insertCell();
      cell.colSpan = 6;
      const line = msg => {
        const p = document.createElement('p');
        p.textContent = msg;
        cell.append(p);
        return p;
      };
      line(e.url);
      if (r.samples) line(t.received + ' ' + (r.chain ?? '—') + '  ·  ' + t.readings + ' ' +
        (r.samples.length ? r.samples.join(' / ') + ' ms' : '—')).className = 'metrics';
      line(t.tips[status] ?? t[status]);
      if (e.custom && !busy && !demo) {
        const del = document.createElement('button');
        del.className = 'plain';
        del.textContent = t.remove;
        del.onclick = () => {
          additions = additions.filter(a => a.id !== e.id);
          expanded.delete(e.id);
          results.delete(e.id);
          render();
        };
        cell.append(del);
      }
    }
    if (focus && $(focus) && body.contains($(focus))) $(focus).focus({ preventScroll: true });
  }

  function reset(view = 'ready') {
    results.clear();
    mode = view;
    stamp = null;
    if (mode === 'demo') for (const e of targets()) results.set(e.id, sample(e));
    render();
  }

  $('run').onclick = async () => {
    if (mode === 'busy') { controller.abort(); return; }
    controller = new AbortController();
    mode = 'busy';
    const list = targets();
    for (const e of list) results.set(e.id, { status: 'queued' });
    render();
    await checkAll(list, { signal: controller.signal }, (e, result) => {
      results.set(e.id, result);
      render();
    });
    mode = 'live';
    stamp = new Date().toISOString();
    render();
  };
  function currentReport() {
    const list = targets();
    return report(list, list.map(e => results.get(e.id)), mode === 'demo', stamp);
  }
  function previewReport() {
    const language = $('report-language').value;
    $('manual-copy').hidden = true;
    $('report-text').lang = language;
    $('report-text').value = supportText(currentReport(), language);
    $('report-text').scrollTop = 0;
  }
  $('support').onclick = () => {
    $('report-language').value = lang;
    previewReport();
    $('preview').showModal();
  };
  $('report-language').onchange = previewReport;
  $('copy-report').onclick = async () => {
    const field = $('report-text');
    try {
      await navigator.clipboard.writeText(field.value);
      $('preview').close();
      notify(t.reportCopied);
    } catch {
      $('manual-copy').hidden = false;
      field.focus();
      field.select();
    }
  };
  $('save').onclick = () => {
    const data = currentReport();
    const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'rpc-pulse-' + (mode === 'demo' ? 'DEMO' : stamp.replace(/[:.]/g, '-')) + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  };
  $('demo').onclick = () => reset(mode === 'demo' ? 'ready' : 'demo');
  $('help').onclick = () => $('guide').showModal();
  for (const btn of document.querySelectorAll('.close')) btn.onclick = () => btn.closest('dialog').close();
  $('filter').add(new Option('', ''));
  for (const n of networks) {
    $('filter').add(new Option(n.name, n.key));
    $('target').add(new Option(n.name + ' · ID ' + n.chainId, n.key));
  }
  $('filter').onchange = () => { expanded.clear(); reset(mode === 'demo' ? 'demo' : 'ready'); };
  $('add').onclick = () => {
    if (additions.length >= 3) { notify(t.limit); return; }
    $('target').value = $('filter').value || 'pharos';
    $('url').value = '';
    text('invalid', '');
    $('custom').showModal();
    $('url').focus();
  };
  $('newrpc').onsubmit = event => {
    event.preventDefault();
    const url = publicUrl($('url').value.trim());
    if (!url) { text('invalid', t.badUrl); return; }
    if (presets.concat(additions).some(e => publicUrl(e.url) === url)) { text('invalid', t.duplicate); return; }
    const { key, name, chainId } = networks.find(n => n.key === $('target').value);
    serial++;
    additions.push({ key, name, chainId, url, custom: true, id: 'user-' + serial, number: serial });
    $('custom').close();
    $('filter').value = key;
    reset();
  };
  $('en').onclick = () => localize('en');
  $('vi').onclick = () => localize('vi');
  signalField();
  localize(lang);
})();
