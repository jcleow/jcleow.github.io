/* Lab toolkit, page layout and navigation shared by every CN notes page. Edit here, not in the pages. */
/* Visual notes — tiny canvas + knob toolkit (no dependencies) */
const K = (() => {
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
      while (n && !(n.tagName === 'H4' || n.matches('details.qa, details.wk, figure.dia, .walk, .fx'))) n = n.nextElementSibling; return n; };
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
        txt.querySelectorAll('details.labx, figure.dia').forEach(el => { n++; const lab = `Figure ${code}.${n}.`;
          if (el.matches('details.labx')) { const sm = el.querySelector(':scope > summary'); sm.innerHTML = `<b class="fno">${lab}</b> ` + sm.innerHTML; }
          else { const fc = el.querySelector('figcaption'); if (fc) { const b = fc.querySelector('b'); if (b && /^Figure /.test(b.textContent)) b.textContent = lab; else fc.insertAdjacentHTML('afterbegin', `<b>${lab}</b> `); } }
        }); }
    });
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
  function txt(c, s, x, y, o = {}) {
    c.font = `${o.w || 500} ${o.size || 12}px Inter,system-ui,sans-serif`;
    c.fillStyle = o.col || P.ink; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    /* a step label written as "3  text" gets its number in a circle, like the numbered arrows */
    const m = typeof s === 'string' && /^(\d{1,2})\s{2}(.+)$/.exec(s);
    if (!m) { c.fillText(s, x, y); return; }
    const sz = o.size || 12, r = Math.max(7.5, sz * 0.72), rest = m[2], tw = c.measureText(rest).width, W = 2 * r + 5 + tw, al = o.align || 'center';
    const x0 = al === 'center' ? x - W / 2 : al === 'right' || al === 'end' ? x - W : x, cy = o.base === 'bottom' ? y - r : o.base === 'top' ? y + r : y, col = o.col || P.ink;
    c.beginPath(); c.arc(x0 + r, cy, r, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill(); c.strokeStyle = col; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.max(9, sz - 1.5)}px Inter,system-ui,sans-serif`; c.fillText(m[1], x0 + r, cy + 0.5);
    c.font = `${o.w || 500} ${sz}px Inter,system-ui,sans-serif`; c.textAlign = 'left'; c.fillText(rest, x0 + 2 * r + 5, cy);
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
    S.out = html => { if (rd && html !== last) { rd.innerHTML = html; last = html; } };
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
      const F = S.frames[S.i]; cap.innerHTML = `<b>${S.i + 1}.</b> ${F.cap || ''}`; if (anim && !reduce) { cap.classList.remove('fx'); void cap.offsetWidth; cap.classList.add('fx'); } rng_.value = S.i; pos.textContent = `step ${S.i + 1} / ${S.frames.length}`; { const last = S.i >= S.frames.length - 1; host.querySelector('[data-s=next]').disabled = last; host.querySelector('[data-s=prev]').disabled = host.querySelector('[data-s=first]').disabled = S.i === 0; }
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


  return { P, A, rr, txt, box, line, arrow, send, num, path, dot, lerp, clamp, ease, along, rng, lab, steps, mixp, reduce };
})();

/* Lab kit shared by the CN lesson pages. Each lesson script imports what it uses with
   const {TN,tone,tw,chip,drawn,NET,SEQ,PLOT}=CN_KIT; */
const CN_KIT = (() => {
/* ---- shared lab kit: NET (boxes, links, numbered messages, tables), SEQ (time runs down), PLOT (curves) ---- */
const {P,A,box,txt,line,arrow,send,num,path,dot,lerp,clamp,mixp}=K;
const TN={b:'blue',t:'teal',g:'gold',r:'red',v:'violet',n:'mute',k:'ink'}, tone=t=>P[TN[t]||'mute'];
const tw=(c,s,z,w=600)=>{c.font=`${w} ${z}px Inter,system-ui,sans-serif`; return c.measureText(s).width;};
/* a text chip with an optional step number in front */
function chip(c,s,x,y,col,n,z=11){const L=String(s||'').split('\n').filter(Boolean), W=(L.length?Math.max(...L.map(l=>tw(c,l,z))):0), nw=n?20:0, tot=W+nw+(L.length?6:0), h=Math.max(18,L.length*14+4);
  if(L.length){c.fillStyle=A(P.panel,.93); c.fillRect(x-tot/2,y-h/2,tot,h);}
  if(n)num(c,x-tot/2+10,y,n,col); L.forEach((l,i)=>txt(c,l,x-tot/2+nw+(n?3:3)+W/2,y+(i-(L.length-1)/2)*14,{size:z,w:600,col}));}
const drawn=(c,pts,cur,t,col,o={})=>{if(cur)send(c,pts,t,col,null,{lw:o.lw||2.3,dash:o.dash}); else{path(c,pts,A(col,.85),o.lw||2,o.dash);}};
function NET(id,S){
  const geo=(w,h,n,st)=>{const q=S.nodes[n], o=Object.assign({},q[3]||{},st||{}), W=o.w||(o.txt?22:96), H=o.h||38; return {x:clamp(q[0]*w,W/2+3,w-W/2-3),y:q[1]*h,w:W,h:H,o,l:o.l!=null?o.l:q[2]};};
  const exit=(b,px,py,ux,uy,g=2)=>{ /* leave box b from (px,py) in direction u */
    if(b.o.c){const dx=px-b.x,dy=py-b.y,r=b.w/2+g,B=dx*ux+dy*uy,C=dx*dx+dy*dy-r*r,k=-B+Math.sqrt(Math.max(0,B*B-C)); return [px+ux*k,py+uy*k];}
    const tx=ux?((ux>0?b.x+b.w/2:b.x-b.w/2)-px)/ux:1e9, ty=uy?((uy>0?b.y+b.h/2:b.y-b.h/2)-py)/uy:1e9, k=Math.max(0,Math.min(tx,ty))+g; return [px+ux*k,py+uy*k];};
  K.steps(id,{dur:S.dur,
    build(){let N={},Lk={},T={},ms=[],nn=0; Object.keys(S.nodes).forEach(k=>N[k]={}); Object.keys(S.tb||{}).forEach(k=>T[k]=S.tb[k].rows||[]);
      return S.steps.map((s,i)=>{if(s.clr){ms=[];nn=0;} N=Object.assign({},N); for(const k in s.set||{})N[k]=Object.assign({},N[k],s.set[k]); Lk=Object.assign({},Lk); for(const k in s.lk||{})Lk[k]=s.lk[k]; T=Object.assign({},T,s.tb||{});
        ms=ms.concat((s.m||[]).map(m=>{const o=m[2]||{}; let n=0; if(o.n!==0){n=o.same?nn:++nn;} return {p:m[0],l:m[1],o,n,i};}));
        const cnt={}; ms=ms.map(m=>{const k=m.p.join('>'); cnt[k]=(cnt[k]||0)+1; return Object.assign({},m,{rep:cnt[k]-1});});
        return {cap:s.c,N,Lk,T,ms,h:s.h||[],th:s.th||{},x:s.x,st:s.st};});},
    stat:S.steps.some(s=>s.st)?F=>F.st||'':undefined,
    draw(c,w,h,F,Pv,t,i){
      const st=n=>F.N[n], G=n=>geo(w,h,n,st(n));
      (S.zones||[]).forEach(z=>{const [x,y,zw,zh,l,tn]=z; box(c,x*w,y*h,zw*w,zh*h,{fill:A(tone(tn||'n'),.06),stroke:A(tone(tn||'n'),.7),lw:1.2,dash:[5,4],r:10}); if(l)txt(c,l,z[6]==='l'?x*w+8:(x+zw/2)*w,z[7]==='b'?(y+zh)*h-11:y*h+12,{size:11,w:600,col:tone(tn||'n'),align:z[6]==='l'?'left':'center'});});
      (S.links||[]).forEach(([a,b,o])=>{o=Object.assign({},o,F.Lk[a+'-'+b]); if(o.hide)return; const p=G(a),q=G(b); if(p.o.hide||q.o.hide)return; const col=o.t?tone(o.t):P.mute; let m=[(p.x+q.x)/2,(p.y+q.y)/2];
        if(o.bend){const cx=m[0]+o.bend[0]*w,cy=m[1]+o.bend[1]*h; c.beginPath(); c.moveTo(p.x,p.y); c.quadraticCurveTo(cx,cy,q.x,q.y); c.strokeStyle=col; c.lineWidth=o.w||1.6; c.setLineDash(o.d?[5,4]:[]); c.stroke(); c.setLineDash([]); m=[(m[0]+cx)/2,(m[1]+cy)/2];}
        else if(o.a){const d=Math.hypot(q.x-p.x,q.y-p.y),u=[(q.x-p.x)/d,(q.y-p.y)/d],s=exit(p,p.x,p.y,...u),e=exit(q,q.x,q.y,-u[0],-u[1],3); arrow(c,s[0],s[1],e[0],e[1],col,o.w||1.6,o.d?[5,4]:null);}
        else line(c,p.x,p.y,q.x,q.y,col,o.w||1.6,o.d?[5,4]:null);
        if(o.x){c.save(); c.translate(...m); line(c,-6,-6,6,6,P.red,2.6); line(c,-6,6,6,-6,P.red,2.6); c.restore();}
        else if(o.l!=null){const at=o.at??.5; if(!o.bend)m=[lerp(p.x,q.x,at),lerp(p.y,q.y,at)]; chip(c,o.l,m[0]+(o.lx||0),m[1]+(o.ly||0),o.t?col:P.ink,0,o.z||12);}});
      for(const n in S.nodes){const g=G(n),o=g.o; if(o.hide)continue; const hot=F.h.includes(n), col=tone(o.t||'n'), z=o.z||12.5;
        if(o.txt){const Z=String(g.l).split('\n'),W=Math.max(...Z.map(q=>tw(c,q,z,o.b?700:500)))+8; if(!o.bare){c.fillStyle=P.panel;c.fillRect(g.x-W/2,g.y-10,W,Z.length*15+4);} String(g.l).split('\n').forEach((s,k)=>txt(c,s,g.x,g.y+k*15,{size:z,w:o.b?700:500,col:o.t?col:P.ink}));continue;}
        const f=o.off?P.card:A(col,hot?.42:o.t&&o.t!=='n'?.15:.06);
        if(o.c){dot(c,g.x,g.y,g.w/2,P.panel); dot(c,g.x,g.y,g.w/2,f,col); if(hot){c.beginPath();c.arc(g.x,g.y,g.w/2,0,7);c.strokeStyle=col;c.lineWidth=3;c.stroke();} txt(c,g.l,g.x,g.y+(o.s?-6:0),{size:z,w:700}); if(o.s)txt(c,o.s,g.x,g.y+8,{size:10,col:P.mute});}
        else{K.rr(c,g.x-g.w/2,g.y-g.h/2,g.w,g.h,o.r??7);c.fillStyle=P.panel;c.fill(); box(c,g.x-g.w/2,g.y-g.h/2,g.w,g.h,{fill:f,stroke:o.off?P.line:col,lw:hot?2.8:1.5,dash:o.d||o.off?[4,4]:[],r:o.r??7});
          const L=String(g.l).split('\n'), U=o.s?String(o.s).split('\n'):[], tot=L.length*15+U.length*13, top=o.top?g.y-g.h/2+4:g.y-tot/2; L.forEach((s,k)=>txt(c,s,g.x,top+7.5+k*15,{size:z,w:600,col:o.off?P.mute:P.ink})); U.forEach((s,k)=>txt(c,s,g.x,top+L.length*15+6.5+k*13,{size:10.5,col:P.mute}));}}
      const labs=[]; F.ms.forEach(m=>{const cur=m.i===i&&Pv!==F, o=m.o, col=tone(o.c||'b'); for(let k=0;k+1<m.p.length;k++){const p=G(m.p[k]),q=G(m.p[k+1]), d=Math.hypot(q.x-p.x,q.y-p.y)||1,u=[(q.x-p.x)/d,(q.y-p.y)/d],nv=[-u[1],u[0]],off=(o.o??6)+m.rep*12;
          const s=exit(p,p.x+nv[0]*off,p.y+nv[1]*off,...u), e=exit(q,q.x+nv[0]*off,q.y+nv[1]*off,-u[0],-u[1],3); let E=e; if(o.lost){E=mixp(s,e,o.lost);} drawn(c,[s,E],cur,t,col,{dash:o.d?[5,4]:null,lw:o.w});
          if(o.lost&&(!cur||t>.9)){line(c,E[0]-6,E[1]-6,E[0]+6,E[1]+6,P.red,3);line(c,E[0]-6,E[1]+6,E[0]+6,E[1]-6,P.red,3);}
          if(k===(o.k||0)&&(m.n||m.l)){const L=String(m.l||'').split('\n'),W=(m.l?Math.max(...L.map(l=>tw(c,l,11)))+6:0)+(m.n?20:0),H=Math.max(18,L.length*14+4),at=o.at??.5; const mx=lerp(s[0],e[0],at)+nv[0]*(W/2*Math.abs(nv[0])+4)+(o.lx||0), my=lerp(s[1],e[1],at)+nv[1]*(H/2*Math.abs(nv[1])+3)+(o.ly||0); labs.push([m.l,clamp(mx,W/2+1,w-W/2-1),my,col,m.n]);}}});
      labs.forEach(l=>chip(c,...l));
      for(const k in S.tb||{}){const T=S.tb[k]; let x=T.x*w,y=T.y*h; const R=F.T[k], rh=T.rh||22, z=T.z||11, cw=T.cw.map(v=>v<1?v*w:v), W=cw.reduce((a,b)=>a+b,0); x=Math.min(x,w-W-3); if(T.title)txt(c,T.title,x+W/2,y-11,{size:12,w:700});
        const all=(T.head?[T.head]:[]).concat(R); while(all.length<(T.n||0)+(T.head?1:0))all.push(null);
        all.forEach((r,j)=>{let cx=x; const hd=T.head&&j===0, ri=j-(T.head?1:0), on=!hd&&(F.th[k]||[]).some(v=>v===ri||(Array.isArray(v)&&v[0]===ri&&v.length===1)); cw.forEach((q,m)=>{const cellOn=on||(!hd&&(F.th[k]||[]).some(v=>Array.isArray(v)&&v[0]===ri&&v[1]===m)); box(c,cx,y+j*rh,q,rh,{label:r?(T.em&&r[m]===''?'empty':String(r[m]??'')):(m===0||cw.length<4?'empty':''),fill:hd?A(P.gold,.25):cellOn?A(P.gold,.42):r?P.panel:P.card,stroke:hd?P.gold:P.line,lw:1,r:0,size:r&&!(T.em&&r[m]==='')?z:10,dash:r?[]:[3,3],col:r&&!(T.em&&r[m]==='')?P.ink:P.mute}); cx+=q;});});}
      if(S.extra)S.extra.call(this,c,w,h,F,G,t,i,Pv!==F);
    }});
}
function SEQ(id,S){
  K.steps(id,{
    build(){let y=S.y0||58; const ms=[]; let nn=0; return S.steps.map((s,i)=>{(s.m||[]).forEach(m=>{const o=m[3]||{}; if(o.gap)y+=o.gap; const sl=o.sl??(S.sl||24); ms.push({a:m[0],b:m[1],l:m[2],o,y0:o.y??y,i,sl,n:o.n===0?0:(o.n||++nn)}); if(o.y==null)y+=o.dy??(S.dy||34);}); const nt=(s.nt||[]).map(z=>[z[0],z[1],z[2]==null?y-14:z[2],z[3]]); return {cap:s.c,ms:ms.slice(),nt,st:s.st,h:s.h||[]};}).map((f,i,a)=>Object.assign(f,{nts:a.slice(0,i+1).flatMap(q=>q.nt)}));},
    stat:S.steps.some(s=>s.st)?F=>F.st||'':undefined,
    draw(c,w,h,F,Pv,t,i){const X=S.actors.map((a,k)=>S.x?S.x[k]*w:w*(S.actors.length===2?[.3,.7][k]:(k+.5)/S.actors.length)), aw=S.aw||110;
      X.forEach((x,k)=>{line(c,x,38,x,h-22,P.edge,2); arrow(c,x,h-24,x,h-18,P.mute,2); box(c,x-aw/2,6,aw,30,{label:S.actors[k],fill:A(tone((S.t||'vtgr')[k]),F.h.includes(k)?.42:.16),stroke:tone((S.t||'vtgr')[k]),size:12.5});});
      txt(c,'time',X[0]-22,h-24,{size:11,col:P.mute});
      F.ms.forEach(m=>{const col=tone(m.o.c||(m.a<m.b?'b':'t')), s=X[m.a],e=X[m.b],sg=Math.sign(e-s)||1; let p=[[s+sg*3,m.y0],[e-sg*4,m.y0+m.sl]]; const cur=m.i===i&&Pv!==F; if(m.a===m.b){p=[[s+3,m.y0],[s+46,m.y0],[s+46,m.y0+m.sl],[s+4,m.y0+m.sl]];} const full=p; if(m.o.lost)p=[p[0],mixp(p[0],p[1],m.o.lost===1?.8:m.o.lost)]; drawn(c,p,cur,t,col,{dash:m.o.d?[5,4]:null,lw:m.o.w||2});
        if(m.o.lost&&(!cur||t>.9)){const E=p[1];line(c,E[0]-6,E[1]-6,E[0]+6,E[1]+6,P.red,3);line(c,E[0]-6,E[1]+6,E[0]+6,E[1]-6,P.red,3);}
        const at=m.o.at??.5, q=m.a===m.b?[s+50+tw(c,m.l,11)/2+14,m.y0+m.sl/2]:mixp(full[0],full[1],at); if(m.l||m.n)chip(c,m.l,q[0],q[1]-(m.a===m.b||m.o.on?0:(S.up??10)),col,m.n);});
      F.nts.forEach(([a,s,y,tn])=>{const L=s.split('\n'), W=Math.max(...L.map(l=>tw(c,l,11)))+14, left=a===0, x=left?X[0]-12-W:X[a]+12, H=L.length*14+8; box(c,Math.max(2,Math.min(x,w-W-2)),y-H/2,W,H,{fill:A(tone(tn||'g'),.18),stroke:tone(tn||'g'),lw:1,r:5}); L.forEach((l,k)=>txt(c,l,Math.max(2,Math.min(x,w-W-2))+W/2,y+(k-(L.length-1)/2)*14,{size:11,w:600}));});
      if(S.extra)S.extra.call(this,c,w,h,F,X,t,i);}
  });
}
/* steps:[{c, s:[[points,tone,dash]], a:[[x,y,text,dx,dy,tone]], g:[[y,label,tone]]}]; everything added stays */
function PLOT(id,S){
  K.steps(id,{
    build(){return S.steps.map((s,i)=>({cap:s.c,st:s.st,i}));}, stat:S.steps.some(s=>s.st)?F=>F.st||'':undefined,
    draw(c,w,h,F,Pv,t,i){const L=S.l||64,R=w-(S.r||20),T=S.t||20,B=h-46,[x0,x1]=S.x,[y0,y1]=S.y, X=v=>L+(v-x0)/(x1-x0)*(R-L), Y=v=>B-(v-y0)/(y1-y0)*(B-T);
      arrow(c,L,B,R+8,B,P.ink,1.6); arrow(c,L,B,L,T-8,P.ink,1.6); txt(c,S.xl,(L+R)/2,h-10,{size:12,w:600}); c.save(); c.translate(13,(T+B)/2); c.rotate(-Math.PI/2); txt(c,S.yl,0,0,{size:12,w:600}); c.restore();
      (S.xt||[]).forEach(v=>{const [a,b]=Array.isArray(v)?v:[v,v]; line(c,X(a),B,X(a),B+5,P.ink,1.2); txt(c,String(b),X(a),B+15,{size:11,col:P.mute});}); (S.yt||[]).forEach(v=>{const [a,b]=Array.isArray(v)?v:[v,v]; line(c,L-5,Y(a),L,Y(a),P.ink,1.2); txt(c,String(b),L-9,Y(a),{size:11,align:'right',col:P.mute});});
      for(let k=0;k<=i;k++){(S.steps[k].g||[]).forEach(([y,l,tn])=>{line(c,L,Y(y),R,Y(y),A(tone(tn||'n'),.8),1.3,[5,4]); if(l)txt(c,l,R-4,Y(y)-9,{size:11,align:'right',col:tone(tn||'n'),w:600});});}
      for(let k=0;k<=i;k++){(S.steps[k].s||[]).forEach(([pts,tn,ds,ar])=>{let q=pts.map(p=>[X(p[0]),Y(p[1])]); if(k===i&&Pv!==F){const n=q.length; let tot=0;const d=q.slice(1).map((p,j)=>{const z=Math.hypot(p[0]-q[j][0],p[1]-q[j][1]);tot+=z;return z;}); let r=tot*t; const o=[q[0]]; for(let j=0;j<d.length&&r>0;j++){if(d[j]<=r){o.push(q[j+1]);r-=d[j];}else{o.push(mixp(q[j],q[j+1],r/d[j]));r=0;}} q=o;}
          c.beginPath(); q.forEach((p,j)=>j?c.lineTo(...p):c.moveTo(...p)); c.strokeStyle=tone(tn||'b'); c.lineWidth=2.6; c.setLineDash(ds?[6,5]:[]); c.stroke(); c.setLineDash([]); if(ar&&q.length>1){const a=q[q.length-2],b=q[q.length-1]; arrow(c,a[0],a[1],b[0],b[1],tone(tn||'b'),2.4);}});
        if(k<i||t>.8)(S.steps[k].a||[]).forEach(([x,y,s,dx,dy,tn])=>{const px=X(x),py=Y(y); dot(c,px,py,4.5,tone(tn||'r')); const W=Math.max(...s.split('\n').map(l=>tw(c,l,11)))+8; chip(c,s,clamp(px+(dx||0),W/2+L+2,w-W/2-2),py+(dy??-16),tone(tn||'r'),0);});}
      if(S.extra)S.extra.call(this,c,w,h,F,X,Y,i);}
  });
}
return {TN,tone,tw,chip,drawn,NET,SEQ,PLOT};
})();
