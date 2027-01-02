{
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GOLD = '#F0C04A', SURF = '#A9DDBD';

  function fit(c) {
    const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
    return [g, r.width, r.height];
  }
  // The 240 roots of E8 seen by the golden projection: the 120 icosians and the same 120 divided by the golden number
  const cell = $('#cell');
  if (cell) {
    const f = (1 + Math.sqrt(5)) / 2, U = [];
    for (let i = 0; i < 4; i++) for (const s of [2, -2]) { const v = [0, 0, 0, 0]; v[i] = s; U.push(v); }
    for (let m = 0; m < 16; m++) U.push([0, 1, 2, 3].map(i => m >> i & 1 ? 1 : -1));
    const even = [];
    (function go(p) { if (p.length === 4) { let k = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (p[i] > p[j]) k++; if (k % 2 === 0) even.push(p); return; } for (let i = 0; i < 4; i++) if (!p.includes(i)) go([...p, i]); })([]);
    for (const p of even) for (let m = 0; m < 8; m++) { const b = [m & 1 ? f : -f, m & 2 ? 1 : -1, m & 4 ? 1 / f : -1 / f, 0]; U.push(p.map(i => b[i])); }
    for (const v of U) for (let i = 0; i < 4; i++) v[i] /= 2;
    const near = []; U.forEach((p, i) => U.forEach((q, j) => { if (i < j && Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3] - f / 2) < 1e-6) near.push([i, j]); }));
    let R = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], drag = null, seen = true;
    const spin = (i, j, a) => { const c = Math.cos(a), s = Math.sin(a), x = R[i], y = R[j]; R[i] = x.map((v, k) => c * v - s * y[k]); R[j] = y.map((v, k) => s * x[k] + c * v); };
    spin(0, 2, .5); spin(1, 3, .35); spin(0, 3, .3); spin(1, 2, .8);
    const draw = () => {
      const [g, w, h] = fit(cell), cx = w / 2, cy = h / 2, r = Math.min(w, h) * .46;
      const Q = U.map(v => R.slice(0, 3).map(e => e[0] * v[0] + e[1] * v[1] + e[2] * v[2] + e[3] * v[3]));
      for (const [k, col, dot, al] of [[1, SURF, '#ffffff', .24], [1 / f, GOLD, GOLD, .4]]) {
        const X = Q.map(p => [cx + r * k * p[0], cy - r * k * p[1], p[2]]);
        g.strokeStyle = col; g.lineWidth = .8;
        for (const back of [true, false]) { g.globalAlpha = back ? al * .45 : al; g.beginPath(); for (const [i, j] of near) if ((X[i][2] + X[j][2] < 0) === back) { g.moveTo(X[i][0], X[i][1]); g.lineTo(X[j][0], X[j][1]); } g.stroke(); }
        g.fillStyle = dot; for (const p of X) { g.globalAlpha = p[2] < 0 ? .55 : 1; g.beginPath(); g.arc(p[0], p[1], p[2] < 0 ? 1.7 : 2.6, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1;
    };
    const step = () => { if (seen && !drag && !still) { spin(0, 2, .0022); spin(1, 3, .0014); draw(); } requestAnimationFrame(step); };
    cell.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cell.setPointerCapture(e.pointerId); });
    cell.addEventListener('pointermove', e => { if (!drag) return; spin(0, 2, -(e.clientX - drag[0]) * .007); spin(1, 3, (e.clientY - drag[1]) * .007); drag = [e.clientX, e.clientY]; draw(); });
    for (const t of ['pointerup', 'pointercancel']) cell.addEventListener(t, () => { drag = null; });
    new IntersectionObserver(x => { seen = x[0].isIntersecting; }).observe(cell);
    new ResizeObserver(draw).observe(cell); draw(); step();
  }

  const phi = (1 + Math.sqrt(5)) / 2, INK = '#0B3D2A', SEA = '#1E7D4F', OCHRE = '#A87410', G2 = '#F0C04A';
  const on = (id, f) => { const r = $(id); if (r) { r.addEventListener('input', f); } return r; };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

  // Home: the golden integers with their two values, a strip, and the points of the strip on a line
  const world = $('#world'), chain = $('#chain');
  if (world) {
    const range = $('#width'), out = $('#wout'), say = $('#gaps');
    const show = () => {
      const W = +range.value, [g, w, h] = fit(world), k = w / 13, cx = w / 2, cy = h / 2;
      g.fillStyle = '#F0C04A55'; g.fillRect(0, cy - W / 2 * k, w, W * k);
      g.strokeStyle = '#4F6B5C'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, cy); g.lineTo(w, cy); g.moveTo(cx, 0); g.lineTo(cx, h); g.stroke();
      const pts = [];
      for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) {
        const x = a + b * phi, y = a + b * (1 - phi), inn = y >= -W / 2 && y < W / 2;
        if (inn && Math.abs(x) < 14) pts.push(x);
        if (Math.abs(x) > 7 || Math.abs(y) > 7) continue;
        const X = cx + k * x, Y = cy - k * y;
        if (inn) { g.strokeStyle = OCHRE; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, cy); g.stroke(); dot(g, X, Y, 4.5, OCHRE); dot(g, X, cy, 3, INK); } else dot(g, X, Y, 2.6, '#1E7D4F88');
      }
      g.fillStyle = INK; g.font = '14px "Open Sans", sans-serif'; for (const [s, x, y] of [['first value', w - 82, h / 2 + W / 2 * k + 20], ['second value', cx + 10, 20]]) { g.fillStyle = '#E6F3EAee'; g.fillRect(x - 5, y - 14, g.measureText(s).width + 10, 20); g.fillStyle = INK; g.fillText(s, x, y); }
      pts.sort((a, b) => a - b);
      const [c, cw, ch] = fit(chain), s = cw / 22, y = ch * .6, L = new Map();
      for (let i = 1; i < pts.length; i++) { const d = pts[i] - pts[i - 1], key = d.toFixed(3); L.set(key, (L.get(key) || 0) + 1); }
      const len = [...L.keys()].map(Number).sort((a, b) => b - a), col = [SEA, OCHRE, G2, '#8fc0a3'];
      for (let i = 1; i < pts.length; i++) {
        const d = pts[i] - pts[i - 1], q = len.findIndex(v => Math.abs(v - d) < .002), x0 = cw / 2 + pts[i - 1] * s, x1 = cw / 2 + pts[i] * s;
        c.strokeStyle = col[q % 4]; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      }
      for (const p of pts) dot(c, cw / 2 + p * s, y, 5, INK);
      out.textContent = W.toFixed(2);
      say.textContent = len.length === 2 ? 'Now there are only two distances, ' + len.map(v => v.toFixed(3)).join(' and ') + '. Their ratio is the golden number. This is the Fibonacci chain, or a copy of it on another scale.' : 'There are ' + len.length + ' distances, ' + len.map(v => v.toFixed(3)).join(', ') + '. The longest is the sum of the other two.';
    };
    on('#width', show); for (const b of all('[data-width]')) b.addEventListener('click', () => { range.value = b.dataset.width; show(); });
    new ResizeObserver(show).observe(world); show();
  }

  // Decagonal model set with a window of variable radius
  const deca = $('#deca');
  if (deca) {
    const C = [0, 1, 2, 3].map(k => [Math.cos(Math.PI * k / 5), Math.sin(Math.PI * k / 5)]), D = [0, 1, 2, 3].map(k => [Math.cos(3 * Math.PI * k / 5), Math.sin(3 * Math.PI * k / 5)]);
    const P = [], N = 9, R = 7.2;
    for (let a = -N; a <= N; a++) for (let b = -N; b <= N; b++) for (let c = -N; c <= N; c++) for (let d = -N; d <= N; d++) {
      const v = [a, b, c, d]; let x = 0, y = 0; for (let i = 0; i < 4; i++) { x += v[i] * C[i][0]; y += v[i] * C[i][1]; } if (x * x + y * y > R * R) continue;
      let u = 0, t = 0; for (let i = 0; i < 4; i++) { u += v[i] * D[i][0]; t += v[i] * D[i][1]; } const q = Math.hypot(u, t); if (q < 2.05) P.push([x, y, q]);
    }
    const range = $('#radius');
    const show = () => {
      const r = +range.value, [g, w, h] = fit(deca), k = w / 2 / R, S = P.filter(p => p[2] <= r); let m = 9;
      for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const d = Math.hypot(S[i][0] - S[j][0], S[i][1] - S[j][1]); if (d < m) m = d; }
      for (const [d, col, lw] of [[m * phi, '#1E7D4F88', 1], [m, OCHRE, 1.8]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) if (Math.abs(Math.hypot(S[i][0] - S[j][0], S[i][1] - S[j][1]) - d) < .004) { g.moveTo(w / 2 + k * S[i][0], h / 2 - k * S[i][1]); g.lineTo(w / 2 + k * S[j][0], h / 2 - k * S[j][1]); } g.stroke(); }
      for (const p of S) dot(g, w / 2 + k * p[0], h / 2 - k * p[1], Math.max(1.8, Math.min(4, k * m * .16)), INK);
      $('#rout').textContent = r.toFixed(2); $('#rsay').textContent = S.length + ' points in the disc. The smallest distance is ' + m.toFixed(3) + '.';
    };
    on('#radius', show); new ResizeObserver(show).observe(deca); show();
  }

  // Chapter 15: two signals on the Fibonacci chain
  const clock = $('#clock');
  if (clock) {
    let word = 'L'; for (let i = 0; i < 12; i++) word = [...word].map(c => c === 'L' ? 'LS' : 'L').join('');
    const X = [0]; for (const c of word) X.push(X[X.length - 1] + (c === 'L' ? phi : 1));
    const slow = [[X[1], 0]], fast = [[X[1], 0]], meet = [[X[1], 0]], T = 260;
    let s = 1, c = 0, f = 1, d = -1;
    for (let t = 1; t <= T; t++) {
      if (++c === (word[s] === 'L' ? 5 : 3)) { s++; c = 0; } f += d; if (f === 0) d = 1;
      slow.push([c ? null : X[s], t]); fast.push([X[f], t]);
      if (d > 0 && f === s && c === 0) { meet.push([X[s], t]); d = -1; }
    }
    let now = still ? T : 84, run = false;
    const show = () => {
      const [g, w, h] = fit(clock), M = 90, tm = Math.max(30, Math.min(T, now * 1.08)), xm = Math.max(12, tm / (3 + 2 / phi) * .5 * 2.2 / 1.02), pad = 34, sx = (w - pad - 14) / xm, sy = (h - pad - 14) / tm, px = x => pad + x * sx, py = t => h - pad - t * sy;
      g.strokeStyle = '#1E7D4F33'; g.lineWidth = 1; g.beginPath(); for (const x of X) if (x <= xm) { g.moveTo(px(x), py(0)); g.lineTo(px(x), 10); } g.stroke();
      const path = (A, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); let first = true; for (const [x, t] of A) { if (t > now) break; if (x === null || x > xm) continue; first ? g.moveTo(px(x), py(t)) : g.lineTo(px(x), py(t)); first = false; } g.stroke(); };
      path(fast, SEA, 1.6); path(slow, OCHRE, 2.6);
      g.font = '13px "Open Sans", sans-serif'; g.fillStyle = INK; g.fillText('distance', w - 66, h - 10); g.save(); g.translate(16, 58); g.rotate(-Math.PI / 2); g.fillText('steps', 0, 0); g.restore();
      const seen = meet.filter(m => m[1] <= now); for (const m of seen) if (m[0] <= xm) dot(g, px(m[0]), py(m[1]), 5, INK);
      $('#steps').textContent = Math.floor(now) + ' steps. Meetings at ' + seen.map(m => m[1]).join(', ') + '. The last distance is ' + seen[seen.length - 1][0].toFixed(3) + ', that is the golden number to the power ' + seen.length + '.';
    };
    const tick = () => { if (!run) return; now = Math.min(T, now + .35 + now / 260); show(); if (now < T) requestAnimationFrame(tick); else { run = false; $('#go').textContent = 'Start again'; } };
    $('#go').addEventListener('click', () => { if (now >= T || now === 84) now = 0; run = !run; $('#go').textContent = run ? 'Pause' : 'Continue'; tick(); });
    new ResizeObserver(show).observe(clock); show();
  }
}

// Playlists of the page of the films. Without this script they are plain lists of links.
{
  const lists = [...document.querySelectorAll('.playlist')], el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const open = new Map();
  const build = sec => {
    const T = sec.lang === 'it' ? ['Precedente', 'Guarda tutto', 'Successivo', 'Passa da solo al film successivo', '', 'Copia il link', 'Link copiato', 'Fine della playlist.', 'Film', 'di'] : ['Previous', 'Play all', 'Next', 'Go to the next film by itself', 'Use the short versions', 'Copy the link', 'Link copied', 'End of the playlist.', 'Film', 'of'];
    const items = [...sec.querySelectorAll('.plist>li')], box = sec.querySelector('.pbox'), stage = el('div', 'stage'), frame = el('div', 'video'), v = el('video');
    v.controls = true; v.playsInline = true; v.preload = 'none'; frame.append(v);
    const bar = el('div', 'bar'), mk = (x, c) => { const b = el('button', 'btn ' + c, x); b.type = 'button'; bar.append(b); return b; };
    const prev = mk(T[0], 'alt'), play = mk(T[1], ''), next = mk(T[2], 'alt'), link = mk(T[5], 'alt');
    const opts = el('div', 'opts'), tick = (x, on) => { const l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = on; l.append(c, ' ' + x); opts.append(l); return c; };
    const auto = tick(T[3], true), short = sec.querySelector('.ver') ? tick(T[4], false) : null;
    const say = el('p', 'no'), name = el('h3'), info = el('div', 'info'); say.setAttribute('role', 'status');
    stage.append(frame, bar, opts, say, name, info); box.prepend(stage); box.classList.add('on');
    let at = 0;
    const pick = i => short && short.checked && items[i].querySelector('.ver') || items[i].querySelector('.pi');
    const load = (i, go, a = pick(i)) => {
      const d = a.dataset, caps = [...v.textTracks].some(t => t.mode === 'showing');
      at = i; frame.classList.toggle('shorts', d.dir === 'shorts');
      v.replaceChildren(); const o = d.base || ''; v.poster = o + 'posters/' + d.id + '.jpg'; v.src = o + d.dir + '/' + d.id + '.mp4'; v.setAttribute('aria-label', d.title);
      const t = el('track'); t.kind = 'captions'; t.srclang = d.lang; t.label = d.lang === 'it' ? 'Italiano' : 'English'; t.src = o + 'captions/' + d.id + '.vtt'; v.append(t); t.track.mode = caps ? 'showing' : 'disabled';
      items.forEach((l, k) => { l.classList.toggle('now', k === i); l.querySelectorAll('a[data-id]').forEach(x => x === a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); });
      prev.disabled = i === 0; next.disabled = i === items.length - 1;
      say.textContent = `${T[8]} ${i + 1} ${T[9]} ${items.length}, ${d.len}`; name.innerHTML = items[i].querySelector('strong').innerHTML; info.innerHTML = items[i].querySelector('.pm').innerHTML;
      const ol = items[i].parentNode, y = items[i].offsetTop; if (y < ol.scrollTop || y + items[i].offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTop = y - 8;
      if (go) { v.play().catch(() => {}); if (!document.fullscreenElement) { const q = frame.getBoundingClientRect(); if (q.top < 50 || q.top > innerHeight * .6) frame.scrollIntoView({ block: 'start' }); } }
    };
    prev.onclick = () => load(at - 1, true); next.onclick = () => load(at + 1, true);
    play.onclick = () => { auto.checked = true; load(0, true); };
    if (short) short.onchange = () => { if (v.paused) load(at, false); };
    link.onclick = async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0] + '#' + sec.id); link.textContent = T[6]; setTimeout(() => { link.textContent = T[5]; }, 2500); } catch { prompt(T[5], location.href.split('#')[0] + '#' + sec.id); } };
    v.addEventListener('ended', () => { if (at === items.length - 1) say.textContent = T[7]; else if (auto.checked) load(at + 1, true); });
    items.forEach((l, i) => l.querySelectorAll('a[data-id]').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); load(i, true, a); })));
    load(0, false); return v;
  };
  const route = user => {
    const id = location.hash.slice(1), sec = lists.find(s => s.id === id);
    if (!sec && id !== 'playlists') return;
    for (const s of lists) { s.classList.toggle('open', s === sec); if (s !== sec && open.has(s)) open.get(s).pause(); }
    document.querySelectorAll('#playlists .card').forEach(c => c.getAttribute('href') === '#' + id ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'));
    if (!sec) { document.getElementById(id).scrollIntoView(); return; }
    if (!open.has(sec)) open.set(sec, build(sec));
    sec.scrollIntoView({ behavior: 'instant' }); if (user) sec.querySelector('h2').focus({ preventScroll: true });
  };
  if (lists.length) {
    addEventListener('hashchange', () => route(true)); route(false);
    document.addEventListener('play', e => document.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); }), true);
  }
}
