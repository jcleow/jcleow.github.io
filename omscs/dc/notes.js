/* Lab toolkit, page layout and navigation shared by every DC notes page. Edit here, not in the pages. */
/* Visual notes - tiny canvas + knob toolkit (no dependencies) */
const K = (() => {
  const FIGNO = {}; const figs = h => String(h).replace(/\{\{f:([\w-]+)\}\}/g, (m, k) => FIGNO[k] || 'the figure');
  /* ---------- layout: one lab per tab, inline with the notes, collapsible ---------- */
  (function layout() {
    if (!document.body || !document.body.dataset.lesson) return;
    const PL = (typeof PLACE !== 'undefined') ? PLACE : {};
    const words = t => (t || '').toLowerCase().replace(/&amp;/g, '&').match(/[a-z0-9][a-z0-9\-']+/g) || [];
    const STOP = new Set(['the', 'and', 'of', 'a', 'an', 'in', 'on', 'to', 'for', 'with', 'one', 'two', 'by', 'at', 'is', 'vs', 'how', 'why', 'what']);
    const wrap = (labEl, title) => {
      const d = document.createElement('details'); d.className = 'labx'; d.open = true;
      const sm = document.createElement('summary'); sm.innerHTML = title;
      d.append(sm, labEl); return d;
    };
    const endOfBlock = h => { let n = h.nextElementSibling;
      while (n && !(n.tagName === 'H4' || n.matches('details.qa, details.wk, figure.dia, .walk, .fx, .cq, .cp'))) n = n.nextElementSibling; return n; };
    document.querySelectorAll('main section.ch').forEach(sec => {
      const txt = sec.querySelector('.txt'); if (!txt) return;
      const labs = [...sec.querySelectorAll(':scope .lab')];
      const heads = () => [...txt.querySelectorAll(':scope > h4')];
      const firstTail = () => txt.querySelector(':scope > details.qa, :scope > figure.dia, :scope > details.wk, :scope > .walk');
      labs.forEach(lab => {
        const ttl = lab.querySelector('.bar .ttl'); const base = ttl ? ttl.textContent.trim() : 'Lab';
        const tabs = lab.querySelector('.bar .tabs[data-k]');
        const parts = [];
        if (tabs) {
          [...tabs.querySelectorAll('button[data-v]')].forEach(btn => {
            const c = lab.cloneNode(true), v = btn.dataset.v;
            c.id = lab.id + '-' + v; c.dataset.cloneOf = lab.id; c.dataset.fix = tabs.dataset.k + '=' + v;
            c.querySelector('.bar .tabs[data-k]').remove();
            parts.push({ el: c, key: c.id, title: tabs.querySelectorAll("button[data-v]").length>1?`${base}: ${btn.textContent.trim()}`:base, q: btn.textContent + ' ' + base });
          });
          lab.remove();
        } else parts.push({ el: lab, key: lab.id, title: base, q: base });
        parts.forEach(pt => {
          const t = pt.el.querySelector('.bar .ttl'); if (t) t.remove();
          const bar = pt.el.querySelector('.bar'); if (bar && !bar.children.length) bar.remove();
          const box = wrap(pt.el, pt.title);
          let anchor = null; const want = PL[pt.key];
          const hs = heads();
          if (want === 'end') anchor = null;
          else if (want) anchor = hs.find(h => h.textContent.toLowerCase().includes(want.toLowerCase())) || null;
          else {
            const q = new Set(words(pt.q).filter(w => !STOP.has(w))); let best = 0;
            hs.forEach(h => { const sc = words(h.textContent).filter(w => q.has(w)).length; if (sc > best) { best = sc; anchor = h; } });
          }
          const before = anchor ? endOfBlock(anchor) : firstTail();
          if (before) before.before(box); else txt.append(box);
        });
      });
      /* one numbering for every figure in the section, animations and step-through diagrams alike, in reading order */
      const code = ((sec.querySelector('h2 span') || {}).textContent || '').trim();
      if (code) { let n = 0;
        txt.querySelectorAll('details.labx, figure.dia').forEach(el => { n++; const lab = `Figure ${code}.${n}.`, key = el.dataset.fig || (el.querySelector('.lab') || {}).id; if (key) FIGNO[key] = `Figure ${code}.${n}`;
          if (el.matches('details.labx')) { const sm = el.querySelector(':scope > summary'); sm.innerHTML = `<b class="fno">${lab}</b> ` + sm.innerHTML; }
          else { const fc = el.querySelector('figcaption'); if (fc) { const b = fc.querySelector('b'); if (b && /^Figure /.test(b.textContent)) b.textContent = lab; else fc.insertAdjacentHTML('afterbegin', `<b>${lab}</b> `); } }
        }); }
    });
    document.querySelectorAll('.fr[data-f]').forEach(e => { e.textContent = FIGNO[e.dataset.f] || 'the figure'; });
  })();
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = {};
  const names = ['bg', 'ink', 'mute', 'line', 'card', 'panel', 'edge', 'sage', 'sageink', 'blue', 'red', 'teal', 'gold', 'violet'];
  const labs = [];
  function pal() {
    const cs = getComputedStyle(root);
    names.forEach(n => P[n] = cs.getPropertyValue('--' + n).trim());
    labs.forEach(s => s.dirty = true);
  }
  pal();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pal);
  new MutationObserver(pal).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* light / dark toggle: saved choice wins, otherwise follow the system */
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches;
  function syncBtns() { const d = isDark(); document.querySelectorAll('[data-theme-toggle]').forEach(b => { b.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); b.setAttribute('aria-pressed', d); const l = b.querySelector('.tl'); if (l) l.textContent = d ? 'Light' : 'Dark'; b.classList.toggle('dk', d); }); }
  addEventListener('DOMContentLoaded', () => { syncBtns(); document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark'; root.dataset.theme = next; try { localStorage.setItem(typeof THEME_KEY !== 'undefined' ? THEME_KEY : 'vn-theme', next); } catch (e) { } syncBtns(); })); });
  sysDark.addEventListener('change', syncBtns);

  /* animated step-by-step walkthroughs */
  addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('details.wk').forEach(wk => {
      const lis = [...wk.querySelectorAll('.wks > li')], svg = wk.querySelector('svg'), pos = wk.querySelector('.wpos'), ab = wk.querySelector('[data-w=auto]');
      const els = svg ? [...svg.querySelectorAll('g.e')] : [];
      let i = 0, timer = null;
      function show(j) {
        i = Math.max(0, Math.min(lis.length - 1, j));
        lis.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('past', k < i); });
        if (svg) {
          const hot = els.filter(e => (e.dataset.s || '').split(' ').includes(String(i)));
          svg.classList.toggle('act', hot.length > 0);
          els.forEach(e => e.classList.toggle('hot', hot.includes(e)));
          svg.classList.remove('pulse'); void svg.getBoundingClientRect(); svg.classList.add('pulse');
        }
        if (pos) pos.textContent = `step ${i + 1} / ${lis.length}`;
        const q = k => wk.querySelector(`[data-w=${k}]`); if (q('next')) { q('next').disabled = i >= lis.length - 1; q('prev').disabled = q('first').disabled = i === 0; }
      }
      const stop = () => { clearInterval(timer); timer = null; if (ab) ab.textContent = 'Autoplay'; };
      wk.querySelector('.wkc').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const a = b.dataset.w;
        if (a === 'first') { stop(); show(0); } if (a === 'prev') { stop(); show(i - 1); } if (a === 'next') { stop(); show(i + 1); }
        if (a === 'auto') { if (timer) return stop(); if (i >= lis.length - 1) show(0); ab.textContent = 'Pause';
          timer = setInterval(() => { if (i >= lis.length - 1) return stop(); show(i + 1); }, reduce ? 4000 : 2800); }
      });
      lis.forEach((li, k) => li.addEventListener('click', () => { stop(); show(k); }));
      wk.addEventListener('toggle', () => { if (!wk.open) stop(); });
      show(0);
    });
  });

  /* ---------- drawing helpers ---------- */
  function A(col, a) {
    if (!col) return col;
    if (col[0] === '#') {
      let h = col.slice(1); if (h.length === 3) h = h.split('').map(x => x + x).join('');
      const n = parseInt(h, 16);
      return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
    }
    return col;
  }
  /* motion state shared by the drawing helpers */
  const M = { T: 0, dt: 0.016, busy: false };
  function rgba(col) {
    if (!col || typeof col !== 'string') return null;
    if (col[0] === '#') { let h = col.slice(1); if (h.length === 3) h = h.split('').map(x => x + x).join(''); if (h.length !== 6) return null; const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, 1]; }
    const m = col.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1];
  }
  const css = v => `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${+v[3].toFixed(3)})`;
  const memo = new WeakMap();
  /* ease a colour toward its target, remembered per box position, so state changes fade instead of snapping */
  function tween(c, key, target) {
    if (reduce) return target; const tv = rgba(target); if (!tv) return target;
    let m = memo.get(c); if (!m) { m = new Map(); memo.set(c, m); }
    const e = m.get(key); if (!e) { m.set(key, { v: tv.slice(), g: M.gen }); return target; }
    e.g = M.gen; const k = 1 - Math.exp(-M.dt / 0.09); let far = false;
    for (let i = 0; i < 4; i++) { const d = tv[i] - e.v[i]; e.v[i] += d * k; if (Math.abs(d) > (i === 3 ? 0.01 : 1.5)) far = true; }
    if (far) M.busy = true; else e.v = tv.slice();
    return css(e.v);
  }
  M.gen = 0;
  function rr(c, x, y, w, h, r = 8) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else c.rect(x, y, w, h);
  }
  /* readable sub/superscripts: unicode small digits are drawn as real, stacked digits */
  const SUPM = {}, SUBM = {}; [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ᵃˢᶠ'].forEach((ch, i) => SUPM[ch] = '0123456789+−asf'[i]); [...'₀₁₂₃₄₅₆₇₈₉ᵢⱼₖₙₗₛ'].forEach((ch, i) => SUBM[ch] = '0123456789ijknls'[i]);
  function segs(s) { const o = []; s = [...String(s)]; s.forEach((ch, i) => { let m = 0, t = ch; if (SUPM[ch]) { m = 1; t = SUPM[ch]; } else if (SUBM[ch]) { m = -1; t = SUBM[ch]; } else if (ch === ',' && SUBM[s[i - 1]] && SUBM[s[i + 1]]) m = -1; const l = o[o.length - 1]; if (l && l.m === m) l.t += t; else o.push({ m, t }); }); return o; }
  const rt = h => figs(h).split(/(<[^>]*>)/).map(x => x[0] === '<' ? x : segs(x).map((g, i, a) => { if (!g.m) return g.t; const n = a[i + 1], p = a[i - 1]; if (g.m < 0 && n && n.m > 0) return `<span class="ss"><i>${n.t}</i><i>${g.t}</i></span>`; if (g.m > 0 && p && p.m < 0) return ''; return g.m > 0 ? `<sup>${g.t}</sup>` : `<sub>${g.t}</sub>`; }).join('')).join('');
  const fnt = (w, z) => `${w} ${z}px Inter,system-ui,sans-serif`, small = z => Math.max(10.5, z * 0.76);
  function rrun(c, s, x, y, z, w, dry) { let X = x; const g = segs(s); for (let i = 0; i < g.length; i++) { const a = g[i], z2 = small(z); c.font = fnt(w, a.m ? z2 : z); const W = c.measureText(a.t).width;
      if (a.m < 0 && g[i + 1] && g[i + 1].m > 0) { const b = g[i + 1], W2 = c.measureText(b.t).width; if (!dry) { c.fillText(a.t, X, y + z * 0.36); c.fillText(b.t, X, y - z * 0.36); } X += Math.max(W, W2) + 1; i++; }
      else { if (!dry) c.fillText(a.t, X, y + (a.m < 0 ? z * 0.3 : a.m > 0 ? -z * 0.32 : 0)); X += W + (a.m ? 1 : 0); } } return X - x; }
  const mw = (c, s, z = 12, w = 500) => rrun(c, s, 0, 0, z, w, true);
  function txt(c, s, x, y, o = {}) {
    if (typeof s === 'string' && !/^(\d{1,2})\s{2}(.+)$/.test(s) && segs(s).some(g => g.m)) { const z = o.size || 12, w = o.w || 500, W = mw(c, s, z, w), al = o.align || 'center'; c.fillStyle = o.col || P.ink; c.textAlign = 'left'; c.textBaseline = o.base || 'middle'; rrun(c, s, al === 'center' ? x - W / 2 : al === 'right' || al === 'end' ? x - W : x, y, z, w); return; }
    c.font = `${o.w || 500} ${o.size || 12}px Inter,system-ui,sans-serif`;
    c.fillStyle = o.col || P.ink; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    /* a step label written as "3  text" gets its number in a circle, like the numbered arrows */
    const m = typeof s === 'string' && /^(\d{1,2})\s{2}(.+)$/.exec(s);
    if (!m) { c.fillText(s, x, y); return; }
    const sz = o.size || 12, r = Math.max(7.5, sz * 0.72), rest = m[2], tw = mw(c, rest, sz, o.w || 500), W = 2 * r + 5 + tw, al = o.align || 'center';
    const x0 = al === 'center' ? x - W / 2 : al === 'right' || al === 'end' ? x - W : x, cy = o.base === 'bottom' ? y - r : o.base === 'top' ? y + r : y, col = o.col || P.ink;
    c.beginPath(); c.arc(x0 + r, cy, r, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill(); c.strokeStyle = col; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.max(9, sz - 1.5)}px Inter,system-ui,sans-serif`; c.fillText(m[1], x0 + r, cy + 0.5);
    c.font = `${o.w || 500} ${sz}px Inter,system-ui,sans-serif`; c.textAlign = 'left'; rrun(c, rest, x0 + 2 * r + 5, cy, sz, o.w || 500);
  }
  function lum(col) {
    let r, g, b, a = 1; const bg = isDark() ? 0.08 : 0.95;
    if (col[0] === '#') { let h = col.slice(1); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); r = n >> 16 & 255; g = n >> 8 & 255; b = n & 255; }
    else { const m = col.match(/[\d.]+/g); if (!m) return 0; [r, g, b] = m.map(Number); a = m[3] != null ? +m[3] : 1; }
    const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; return a * L + (1 - a) * bg;
  }
  function box(c, x, y, w, h, o = {}) {
    const key = `${Math.round(x)}|${Math.round(y)}|${Math.round(w)}|${Math.round(h)}`;
    rr(c, x, y, w, h, o.r ?? 8);
    if (o.fill !== false) { c.fillStyle = tween(c, 'f' + key, o.fill || P.card); c.fill(); }
    if (o.stroke !== false) { const sc = tween(c, 's' + key, o.stroke || P.line); c.strokeStyle = sc; c.lineWidth = o.lw || 1.5; c.setLineDash(o.dash || []); c.stroke(); c.setLineDash([]);
      }
    let lc = o.col || P.ink;
    /* white text on a light chip (gold, teal, green in the dark theme) is hard to read: switch to dark text when the chip is light */
    if ((lc === '#fff' || lc === '#ffffff') && o.fill) { const L = lum(o.fill); if (L > 0.42) lc = '#1d1b17'; }
    if (o.label != null) txt(c, o.label, x + w / 2, y + h / 2 + (o.sub ? -7 : 0), { col: lc, size: o.size || 13, w: o.label && /^\d{1,2}\s{2}/.test(o.label) ? 700 : 600 });
    if (o.sub) txt(c, o.sub, x + w / 2, y + h / 2 + 10, { col: o.subcol || P.mute, size: o.subsize || 11 });
  }
  function line(c, x1, y1, x2, y2, col, lw = 1.5, dash) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = col || P.mute; c.lineWidth = lw; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]);
  }
  function arrow(c, x1, y1, x2, y2, col, lw = 1.5, dash) {
    line(c, x1, y1, x2, y2, col, lw, dash);
    const a = Math.atan2(y2 - y1, x2 - x1), s = 6 + lw * 1.5;
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - s * Math.cos(a - .45), y2 - s * Math.sin(a - .45));
    c.lineTo(x2 - s * Math.cos(a + .45), y2 - s * Math.sin(a + .45));
    c.closePath(); c.fillStyle = col || P.mute; c.fill();
  }
  function dot(c, x, y, r, col, stroke) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); }
  }
  /* a message: an arrow that grows along a path from its sender to its receiver (no free-flying dots) */
  function send(c, pts, t, col, label, o = {}) {
    if (pts.length === 2 && Array.isArray(pts[0]) === false) pts = [pts];
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let d = clamp(t, 0, 1) * L; const part = [pts[0]];
    for (let i = 0; i < seg.length && d > 0; i++) { if (d >= seg[i]) { part.push(pts[i + 1]); d -= seg[i]; } else { const u = d / seg[i]; part.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); d = 0; } }
    const lw = o.lw || 2.2; c.beginPath(); c.moveTo(part[0][0], part[0][1]); part.slice(1).forEach(p => c.lineTo(p[0], p[1]));
    c.strokeStyle = col; c.lineWidth = lw; c.setLineDash(o.dash || []); c.stroke(); c.setLineDash([]);
    if (part.length > 1) { const q = part[part.length - 1], r = part[part.length - 2], a = Math.atan2(q[1] - r[1], q[0] - r[0]), s = 6 + lw * 1.5;
      c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] - s * Math.cos(a - .45), q[1] - s * Math.sin(a - .45)); c.lineTo(q[0] - s * Math.cos(a + .45), q[1] - s * Math.sin(a + .45)); c.closePath(); c.fillStyle = col; c.fill(); }
    if (label && t > .25) { const m = along(pts, o.at ?? .5), wd = label.length * 6.2 + 14; c.save(); c.globalAlpha = Math.min(1, (t - .25) * 3);
      box(c, m[0] - wd / 2 + (o.dx || 0), m[1] - 10 + (o.dy ?? -14), wd, 20, { label, fill: col, stroke: false, col: '#fff', size: 10, r: 5 }); c.restore(); }
  }
  /* a numbered step marker for message sequences */
  function num(c, x, y, n, col, faded) { c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.fillStyle = faded ? P.panel : col; c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke(); txt(c, String(n), x, y, { size: 10.5, w: 700, col: faded ? col : '#fff' }); }
  /* polyline with an arrowhead, for messages that already happened */
  function path(c, pts, col, lw = 1.8, dash) { c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = lw; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); const q = pts[pts.length - 1], r = pts[pts.length - 2]; arrow(c, r[0], r[1], q[0], q[1], col, lw); }
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  /* position along polyline pts at t∈[0,1] */
  function along(pts, t) {
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let d = clamp(t, 0, 1) * L;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) { const u = seg[i] ? d / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; }
      d -= seg[i];
    }
    return pts[pts.length - 1];
  }
  /* seeded random for reproducible sims */
  function rng(seed = 1) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 >>> 0) % 1e6) / 1e6; }

  /* ---------- lab: a widget with canvas + knobs ---------- */
  function fanout(id, spec, fn) {
    if (typeof id !== 'string') return null;
    const cl = [...document.querySelectorAll(`[data-clone-of="${id}"]`)];
    if (!cl.length) return null;
    let first; cl.forEach(c => { const s = fn(c, Object.assign({}, spec)); first = first || s; }); return first || true;
  }
  function lab(id, spec) {
    const fo = fanout(id, spec, lab); if (fo) return fo === true ? undefined : fo;
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (!el) return;
    const cv = el.querySelector('canvas'), c = cv.getContext('2d');
    if (!cv.parentElement.classList.contains('cvw')) { const wr = document.createElement('div'); wr.className = 'cvw'; cv.before(wr); wr.appendChild(cv); }
    const S = Object.assign({ el, c, w: 0, h: 0, t: 0, k: {}, playing: !reduce, dirty: true, vis: false, act: {} }, spec);
    const fmt = (i) => {
      const v = +i.value, f = i.dataset.f;
      let s = f === '%' ? Math.round(v * 100) + '%' : f ? v.toFixed(+f) : String(v);
      if (i.dataset.map) s = i.dataset.map.split('|')[v - (+i.min || 0)] ?? s;
      return s + (i.dataset.u || '');
    };
    function read() {
      el.querySelectorAll('input[name],select[name]').forEach(i => {
        S.k[i.name] = i.type === 'checkbox' ? i.checked : (i.type === 'range' || i.type === 'number') ? +i.value : i.value;
        const o = i.closest('label')?.querySelector('output'); if (o) o.textContent = fmt(i);
      });
      el.querySelectorAll('.tabs[data-k]').forEach(t => { S.k[t.dataset.k] = t.querySelector('.on')?.dataset.v; });
      if (el.dataset.fix) { const [fk, fv] = el.dataset.fix.split('='); S.k[fk] = fv; }
    }
    S.read = read;
    S.set = (name, v) => { const i = el.querySelector(`[name="${name}"]`); if (i) { if (i.type === 'checkbox') i.checked = v; else i.value = v; read(); } };
    el.addEventListener('input', e => { if (!e.target.name) return; read(); S.change && S.change(e.target.name); S.dirty = true; });
    el.querySelectorAll('.tabs[data-k] button').forEach(b => b.addEventListener('click', () => {
      b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      read(); S.change && S.change(b.parentElement.dataset.k); S.dirty = true;
    }));
    const pb = el.querySelector('.play');
    const sync = () => { if (pb) pb.textContent = S.playing ? 'Pause' : 'Play'; };
    if (pb) pb.addEventListener('click', () => { S.playing = !S.playing; sync(); });
    S.pause = () => { S.playing = false; sync(); };
    S.resume = () => { S.playing = true; sync(); };
    el.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { const f = S.act[b.dataset.act]; f && f.call(S, b); S.dirty = true; }));
    let last = '';
    const rd = el.querySelector('.read');
    S.out = html => { if (rd && html !== last) { rd.innerHTML = rt(html); last = html; } };
    function fit() {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!r.width) return;
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      c.setTransform(d, 0, 0, d, 0, 0); S.w = r.width; S.h = r.height; S.dirty = true;
      S.resize && S.resize();
    }
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const io = new IntersectionObserver(es => { S.vis = es[0].isIntersecting; }, { rootMargin: '120px' }); io.observe(el);
    read(); sync(); fit();
    S.init && S.init();
    labs.push(S);
    return S;
  }


  /* ---------- steps: a scripted, reversible animation ----------
     spec.build(k) -> [{cap, ...state}]  (rebuilt when a knob changes)
     spec.draw(c,w,h,F,Pv,t,i)  F = current frame, Pv = previous frame, t = 0..1 transition */
  function steps(id, spec) {
    const fo = fanout(id, spec, steps); if (fo) return fo === true ? undefined : fo;
    const el = typeof id === 'string' ? document.getElementById(id) : id; if (!el) return;
    let host = el.querySelector('.stp');
    if (!host) { host = document.createElement('div'); host.className = 'stp'; el.querySelector('canvas').after(host); }
    host.innerHTML = `<div class="cap" aria-live="polite"></div><div class="sc"><button data-s="first" title="First step" aria-label="First step">⏮</button><button data-s="prev" aria-label="Previous step">◀ Back</button><button data-s="next" class="pri" aria-label="Next step">Next ▶</button><button data-s="auto" aria-label="Autoplay">Autoplay</button><input type="range" min="0" value="0" aria-label="Step"><span class="pos"></span></div>`;
    const cap = host.querySelector('.cap'), rng_ = host.querySelector('input'), pos = host.querySelector('.pos'), ab = host.querySelector('[data-s=auto]');
    let S;
    const go = (j, anim = true) => {
      j = clamp(j, 0, S.frames.length - 1); if (j !== S.i + 1) anim = false; S.prevI = anim ? S.i : j; S.i = j; S.tt = anim ? 0 : 1; S.acc = 0;
      const F = S.frames[S.i]; cap.innerHTML = `<b>${S.i + 1}.</b> ${rt(F.cap || '')}`; if (anim && !reduce) { cap.classList.remove('fx'); void cap.offsetWidth; cap.classList.add('fx'); } rng_.value = S.i; pos.textContent = `step ${S.i + 1} / ${S.frames.length}`; { const last = S.i >= S.frames.length - 1; host.querySelector('[data-s=next]').disabled = last; host.querySelector('[data-s=prev]').disabled = host.querySelector('[data-s=first]').disabled = S.i === 0; }
      if (S.i >= S.frames.length - 1 && S.auto) { S.auto = false; ab.textContent = 'Autoplay'; }
      spec.stat && S.out(spec.stat.call(S, F, S.i, S.frames) || ''); S.dirty = true;
    };
    const rebuild = (keep) => { const old = S.i || 0; S.frames = spec.build.call(S, S.k); rng_.max = S.frames.length - 1; go(keep ? Math.min(old, S.frames.length - 1) : 0, false); };
    S = lab(el, Object.assign({}, spec, {
      playing: true, i: 0, prevI: 0, tt: 1, acc: 0, auto: false,
      init() { S = this; spec.init && spec.init.call(this); rebuild(false); },
      change(k) { spec.change && spec.change.call(this, k); if (k !== 'speed') rebuild(spec.keep && spec.keep.includes(k)); },
      tick(dt) { if (this.tt < 1) this.tt = Math.min(1, this.tt + dt / (spec.dur || 0.8)); if (this.auto) { this.acc += dt; if (this.acc > (spec.dwell || 1.9) && this.tt >= 1) go(this.i + 1); } spec.tick && spec.tick.call(this, dt); },
      draw(c, w, h) { const F = this.frames[this.i], Pv = this.frames[this.prevI] || F; spec.draw.call(this, c, w, h, F, Pv, ease(this.tt), this.i); if (this.tt < 1) this.dirty = true; }
    }));
    if (!S) return;
    S.go = go; S.rebuild = rebuild;
    host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.s;
      if (a === 'first') go(0, false); if (a === 'prev') go(S.i - 1); if (a === 'next') go(S.i + 1);
      if (a === 'auto') { if (S.i >= S.frames.length - 1) go(0, false); S.auto = !S.auto; ab.textContent = S.auto ? 'Pause' : 'Autoplay'; } });
    rng_.addEventListener('input', e => { e.stopPropagation(); go(+rng_.value, false); });
    el.tabIndex = 0;
    el.addEventListener('keydown', e => { if (e.target.closest('input,select')) return; if (e.key === 'ArrowRight') { go(S.i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(S.i - 1); e.preventDefault(); } });
    return S;
  }
  /* layout helper: interpolate a point between frames */
  const mixp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  let prev = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now; M.T = now / 1000; M.dt = dt;
    for (const S of labs) {
      if (!S.vis || !S.w) continue;
      if (S.playing) { const sp = S.k.speed ?? 1; S.t += dt * sp; S.tick && S.tick(dt * sp); S.dirty = true; }
      if (S.dirty) {
        S.dirty = false; const c = S.c; M.gen++; M.busy = false;
        c.clearRect(0, 0, S.w, S.h);
        try { S.draw && S.draw(c, S.w, S.h); } catch (e) { console.error(S.el.id, e); }
        if (M.busy) S.dirty = true;
        const mm = memo.get(c); if (mm && mm.size > 400) for (const [k, e] of mm) if (M.gen - e.g > 3) mm.delete(k);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);


  return { mw, rt, P, A, rr, txt, box, line, arrow, send, num, path, dot, lerp, clamp, ease, along, rng, lab, steps, mixp, reduce };
})();

/* Lab kit shared by the DC lesson pages L01 to L09: subscripts, lane and tick helpers, and the TL (timeline) and NL (box-and-arrow) engines.
   Each lesson script imports what it uses with const {SUB,SUP,E_,SG,pr,scale,proc,tick,go,tag,poly,area,fv,live,TL,NLd,NL}=DC_KIT; */
const DC_KIT = (() => {
const SUB='₀₁₂₃', SUP='⁰¹²³⁴⁵⁶';
const E_=(p,k)=>'e'+SUB[p]+SUP[k], SG=(a,b)=>'Σ'+SUP[a]+SUP[b];
const {P,A,txt,box,line,send,num,dot,lerp,clamp}=K;
const pr=(i,s,t)=>s<i?1:s===i?t:0;
const scale=(w,u0,u1,L=62,R=26)=>u=>L+(u-u0)/(u1-u0)*(w-L-R);
const proc=(c,w,y,name)=>{line(c,46,y,w-12,y,P.edge,1.6); txt(c,name,12,y,{align:'left',size:16,w:700});};
const tick=(c,x,y,lab,up,col,b,dx=0)=>{line(c,x,y-6,x,y+6,col||P.ink,b?2.4:1.6); txt(c,lab,x+dx,y+(up?-20:21),{size:16,w:b?700:500,col:col||P.ink});};
const go=(c,a,b,p,col,lw=1.8,dash)=>{if(p>0.01)send(c,[a,b],p,col,null,{lw,dash});};
const tag=(c,s,x,y,col,size=12)=>{const m=/^(\d)\s{2}(.*)/.exec(s), wd=K.mw(c,m?m[2]:s,size,700)+(m?32:10); K.rr(c,x-wd/2,y-10,wd,20,5); c.fillStyle=P.panel; c.fill(); txt(c,s,x,y,{size,w:700,col});};
const poly=(c,pts,p,col,lw=2.6)=>{const L=[pts[0]]; for(let i=1;i<pts.length;i++){const q=clamp(p*(pts.length-1)-(i-1),0,1); if(q<=0)break; L.push([lerp(pts[i-1][0],pts[i][0],q),lerp(pts[i-1][1],pts[i][1],q)]);} c.beginPath(); L.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])); c.strokeStyle=col; c.lineWidth=lw; c.stroke();};
const area=(c,x0,pts,col)=>{c.beginPath(); c.moveTo(x0,pts[0][1]); pts.forEach(q=>c.lineTo(q[0],q[1])); c.lineTo(x0,pts[pts.length-1][1]); c.closePath(); c.fillStyle=col; c.fill();};

const fv=(v,i)=>typeof v==='function'?v(i):v;
const live=(o,i)=>i>=(o.s||0)&&(o.e==null||i<o.e);
/* timeline engine: horizontal lanes, items appear at step s and may leave at step e */
function TL(id,cfg){K.steps(id,{dur:1.1,build(k){this.C=cfg(k.k);return this.C.steps.map(c=>({cap:c}));},
 draw(c,w,h,F,Pv,t,i){if(this.C.nodes)return NLd.call(this,c,w,h,F,Pv,t,i);const C=this.C,Lf=C.left||62,X=scale(w,0,100,Lf,C.right||30),Y=j=>C.y0+j*C.dy;
  C.lanes.forEach((n,j)=>{line(c,Lf-16,Y(j),w-12,Y(j),P.edge,1.6); String(n).split('\n').forEach((q,m,a)=>txt(c,q,10,Y(j)+(m-(a.length-1)/2)*15,{align:'left',size:m?11.5:15,w:m?500:700,col:m?P.mute:P.ink}));});
  if(C.axis)txt(c,C.axis,w-14,h-10,{align:'right',size:11,col:P.mute});
  C.items.forEach(o=>{if(!live(o,i))return; const s=o.s||0,on=i===s||(o.hot||[]).includes(i),p=i===s&&s>0?t:1,base=P[fv(o.col,i)||'blue'],col=on||o.keep?base:A(base,.6),y=o.p!=null?Y(o.p):0;
   if(o.k==='msg'){const a=[X(o.u),Y(o.f)],q=[X(o.v),Y(o.t)],z=o.lost?.62:1,b=[lerp(a[0],q[0],z),lerp(a[1],q[1],z)]; go(c,a,b,p,col,on?2.6:1.7,o.dash?[6,4]:null);
     if(o.lost&&p>.9){line(c,b[0]-6,b[1]-6,b[0]+6,b[1]+6,P.red,2.6);line(c,b[0]+6,b[1]-6,b[0]-6,b[1]+6,P.red,2.6);}
     if(o.l&&p>.55)tag(c,o.l,lerp(a[0],q[0],o.at??.5)+(o.dx||0),lerp(a[1],q[1],o.at??.5)+(o.dy||0),on||o.keep?base:P.mute,12);}
   else if(o.k==='ev'){c.save();c.globalAlpha=p; dot(c,X(o.u),y,on?6:4.5,col); if(o.l)txt(c,fv(o.l,i),X(o.u)+(o.dx||0),y+(o.up?-19:20)+(o.dy||0),{size:o.size||14.5,w:on?700:600,col:on||o.keep?base:P.ink,align:o.al||'center'}); c.restore();}
   else if(o.k==='bar'){const v=lerp(o.u,fv(o.v,i),p),H=o.h||12; c.fillStyle=A(base,o.a||.35); c.fillRect(X(o.u),y-H/2,X(v)-X(o.u),H); if(o.l&&p>.7)txt(c,fv(o.l,i),(X(o.u)+X(fv(o.v,i)))/2+(o.dx||0),y+(o.dy??-16),{size:11.5,w:700,col:base});}
   else if(o.k==='ck'){c.save();c.globalAlpha=p; c.fillStyle=base; c.fillRect(X(o.u)-4,y-12,8,24); if(o.l)txt(c,o.l,X(o.u)+(o.dx||0),y+(o.up?-22:24),{size:13.5,w:700,col:base,align:o.al||'center'}); c.restore();}
   else if(o.k==='x'){const x=X(o.u); c.save();c.globalAlpha=p; line(c,x-9,y-9,x+9,y+9,P.red,3);line(c,x+9,y-9,x-9,y+9,P.red,3); if(o.l)txt(c,o.l,x+(o.dx||0),y+(o.dy??24),{size:12,w:700,col:P.red,align:o.al||'center'}); c.restore();}
   else if(o.k==='v'){c.save();c.globalAlpha=p; line(c,X(o.u),o.y1??20,X(o.u),o.y2??h-24,base,o.lw||2,o.dash?[5,4]:null); if(o.l)txt(c,fv(o.l,i),X(o.u)+(o.dx||0),(o.ly??12),{size:12,w:700,col:base,align:o.al||'center'}); c.restore();}
   else if(o.k==='cut'){poly(c,o.pts.map(q=>[X(q[0]),Y(q[1])+(q[2]||0)]),p,base,2.8); if(o.l&&p>.8){const q=o.pts[o.pts.length-1]; txt(c,o.l,X(q[0])+(o.dx||0),Y(q[1])+(q[2]||0)+12,{size:12,w:700,col:base,align:o.al||'center'});}}
   else if(o.k==='roll'){const a=fv(o.pos,i),b=fv(o.pos,Math.max(0,i-1)),x=lerp(b,a,i===0?1:t); if(a<o.end){c.fillStyle=A(P.red,.22); c.fillRect(X(x),y-15,X(o.end)-X(x),30); line(c,X(x),y-18,X(x),y+18,P.red,2.4);}}
   else if(o.k==='txt'){c.save();c.globalAlpha=p; txt(c,fv(o.l,i),X(o.u),(o.p!=null?y:0)+(o.dy||0),{size:o.size||12,w:o.w||700,col:base,align:o.al||'center'}); c.restore();}
  });}});}
/* box-and-arrow engine: x is a fraction of the width, y is in pixels */
function NLd(c,w,h,F,Pv,t,i){const C=this.C,N={}; C.nodes.forEach(n=>{N[n.id]={x:fv(n.x,i)*w,y:fv(n.y,i),w:n.w||84,h:n.h||38};});
  const rim=(a,b,g)=>{const dx=b.x-a.x,dy=b.y-a.y,s=Math.min(dx?(a.w/2+g)/Math.abs(dx):9,dy?(a.h/2+g)/Math.abs(dy):9);return [a.x+dx*s,a.y+dy*s];};
  (C.edges||[]).forEach(o=>{if(!live(o,i))return; const a=N[o.a],b=N[o.b],s=o.s||0,on=i===s||(o.hot||[]).includes(i),p=i===s&&s>0?t:1,d=Math.hypot(b.x-a.x,b.y-a.y)||1,ox=-(b.y-a.y)/d*(o.off||0),oy=(b.x-a.x)/d*(o.off||0); const q=rim(a,b,3),r=rim(b,a,4),A1=[q[0]+ox,q[1]+oy],B1=[r[0]+ox,r[1]+oy],base=P[fv(o.col,i)||'blue'];
   go(c,A1,B1,p,on||o.keep?base:A(base,.6),on?2.8:1.8,o.dash?[6,4]:null); if(o.l&&fv(o.l,i)&&p>.5)tag(c,fv(o.l,i),lerp(A1[0],B1[0],o.at??.5)+(o.dx||0),lerp(A1[1],B1[1],o.at??.5)+(o.dy||0),on||o.keep?base:P.mute,12.5);});
  C.nodes.forEach(n=>{if(!live(n,i))return; const q=N[n.id],s=n.s||0,p=i===s&&s>0?t:1,col=fv(n.col,i),dead=fv(n.dead,i); c.save(); c.globalAlpha=p*(dead?.45:1); const base=P[col||'edge'];
   K.rr(c,q.x-q.w/2,q.y-q.h/2,q.w,q.h,n.r??8); c.fillStyle=P.panel; c.fill(); if(col){c.fillStyle=A(base,.17); c.fill();} c.strokeStyle=dead?P.red:base; c.lineWidth=col?2:1.4; c.setLineDash(dead||fv(n.dash,i)?[5,4]:[]); c.stroke(); c.setLineDash([]);
   const S=[fv(n.l,i),fv(n.sub,i),fv(n.sub2,i)].filter(z=>z!=null&&z!==''); S.forEach((z,m)=>txt(c,z,q.x,q.y+(m-(S.length-1)/2)*18,{size:m?(n.ss||12.5):(n.size||15.5),w:m?500:700,col:m?P.mute:P.ink}));
   if(dead){line(c,q.x-14,q.y-14,q.x+14,q.y+14,P.red,3);line(c,q.x+14,q.y-14,q.x-14,q.y+14,P.red,3);} c.restore();});
  (C.texts||[]).forEach(o=>{if(!live(o,i))return; const s=o.s||0; c.save(); c.globalAlpha=i===s&&s>0?t:1; txt(c,fv(o.l,i),o.x*w,o.y,{size:o.size||12.5,w:o.w||700,col:P[fv(o.col,i)||'mute'],align:o.al||'center'}); c.restore();});}
function NL(id,cfg){K.steps(id,{dur:1,build(k){this.C=cfg(k.k);return this.C.steps.map(c=>({cap:c}));},draw:NLd});}
return {SUB,SUP,E_,SG,pr,scale,proc,tick,go,tag,poly,area,fv,live,TL,NLd,NL};
})();
