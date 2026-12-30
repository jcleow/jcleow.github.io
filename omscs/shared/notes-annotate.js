/* Highlights and notes for the OMSCS visual notes, shared by every course.
 *
 * A highlight is saved as its text, the words just before and after it, and its position in its section,
 * following the W3C Web Annotation TextQuoteSelector and TextPositionSelector. When the page loads, each
 * highlight is found again by its text, so it survives edits elsewhere on the page and small edits inside it.
 * A highlight whose text can no longer be found is kept as an orphan instead of being dropped.
 *
 * Select text to highlight it in one of four colors or to add a note; click a highlight to change its color,
 * edit its note or delete it. A new highlight paints over the ones it overlaps, so highlights never stack.
 * Highlights live in this browser's localStorage, one list per course, and are
 * drawn with the CSS Custom Highlight API, so the page's HTML is never changed. Rendered math is the exception:
 * that API would paint each of KaTeX's glyph boxes on its own, so the highlighted part of a formula is drawn as
 * smooth bands placed inside KaTeX's generated output, behind the glyphs. They are offered only with a mouse or
 * trackpad, in browsers that have that API.
 *
 * Include on a lesson page, after notes-sidebar.js, with:
 *   <script defer src="../shared/notes-annotate.js" data-course="dc"></script>
 * data-course names the storage key (dc-vn-hl).
 */
(function (root) {
  'use strict';

  /* ---------- pure logic, also exercised by _scripts/omscs_notes/notes_annotate.test.mjs ---------- */

  const CONTEXT = 32;
  const storeKey = course => course + '-vn-hl';
  const isSpace = c => /\s/.test(c);

  /* Joins the page's text nodes into one string. Runs of whitespace collapse to one space, and text from
   * separate blocks is separated by one, so the string matches what the reader sees. Each chunk is
   * { data, block }: a text node's text and the block element it sits in.
   * Index i in the text means the point just before character i. */
  function buildText(chunks) {
    let text = '';
    const owner = [], off = [], idxAt = [];
    let lastBlock;
    chunks.forEach((c, ci) => {
      const at = new Int32Array(c.data.length + 1);
      if (text && c.block !== lastBlock && !isSpace(text[text.length - 1])) { text += ' '; owner.push(-1); off.push(-1); }
      lastBlock = c.block;
      for (let o = 0; o < c.data.length; o++) {
        at[o] = text.length;
        const ch = c.data[o];
        if (isSpace(ch)) {
          if (!text || isSpace(text[text.length - 1])) continue;
          text += ' ';
        } else text += ch;
        owner.push(ci); off.push(o);
      }
      at[c.data.length] = text.length;
      idxAt.push(at);
    });
    const real = i => owner[i] >= 0;
    return {
      text,
      toIndex: (chunk, offset) => idxAt[chunk][Math.min(offset, idxAt[chunk].length - 1)],
      /* a range starting at i starts at the next character a text node holds */
      toStart(i) {
        while (i < text.length && !real(i)) i++;
        return i < text.length ? { chunk: owner[i], offset: off[i] } : this.toEnd(text.length);
      },
      /* a range ending at i ends just after the previous character a text node holds */
      toEnd(i) {
        let j = i - 1;
        while (j >= 0 && !real(j)) j--;
        return j >= 0 ? { chunk: owner[j], offset: off[j] + 1 } : { chunk: 0, offset: 0 };
      },
    };
  }

  const describe = (text, start, end) => ({
    exact: text.slice(start, end),
    prefix: text.slice(Math.max(0, start - CONTEXT), start),
    suffix: text.slice(end, end + CONTEXT),
    start, end,
  });

  /* Levenshtein distance, for comparing short context strings */
  function distance(a, b) {
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), prev[j] + 1, cur[j - 1] + 1);
      prev = cur;
    }
    return prev[b.length];
  }

  /* For each end position, the fewest edits that turn pattern into some substring of text ending there (Sellers' algorithm) */
  function endCosts(text, pattern) {
    const m = pattern.length, costs = new Int32Array(text.length + 1);
    const p = new Uint16Array(m);
    for (let i = 0; i < m; i++) p[i] = pattern.charCodeAt(i);
    let col = new Int32Array(m + 1), next = new Int32Array(m + 1);
    for (let i = 0; i <= m; i++) col[i] = i;
    costs[0] = m;
    for (let j = 0; j < text.length; j++) {
      const t = text.charCodeAt(j);
      next[0] = 0;
      for (let i = 1; i <= m; i++) {
        let v = col[i - 1] + (p[i - 1] === t ? 0 : 1);
        if (col[i] + 1 < v) v = col[i] + 1;
        if (next[i - 1] + 1 < v) v = next[i - 1] + 1;
        next[i] = v;
      }
      const swap = col; col = next; next = swap;
      costs[j + 1] = col[m];
    }
    return costs;
  }

  const reverse = s => [...s].reverse().join('');

  /* Substrings of text that pattern matches with at most maxErrors edits: the best match in each run of
   * nearby candidates, fewest errors first */
  function approxSearch(text, pattern, maxErrors) {
    if (!pattern.length) return [];
    const costs = endCosts(text, pattern), m = pattern.length, found = [];
    for (let end = 1; end <= text.length; end++) {
      const c = costs[end];
      if (c > maxErrors) continue;
      /* keep only the local minimum of each run of qualifying end positions */
      const prev = found[found.length - 1];
      if (prev && end - prev.end <= maxErrors + 1) {
        if (c < prev.errors) found.pop(); else continue;
      }
      /* the start: run the same search backwards over the window that can hold this match */
      const from = Math.max(0, end - m - c);
      const back = endCosts(reverse(text.slice(from, end)), reverse(pattern));
      let best = -1;
      for (let len = 1; len < back.length; len++) if (back[len] === c && (best < 0 || Math.abs(len - m) < Math.abs(best - m))) best = len;
      if (best < 0) continue;
      found.push({ start: end - best, end, errors: c });
    }
    return found.sort((a, b) => a.errors - b.errors || a.start - b.start);
  }

  /* how much a candidate looks like the saved highlight: its text matters most, then the words around it,
   * then how close it is to where it was */
  function score(text, saved, c) {
    const sim = (want, got) => want.length ? 1 - distance(want, got) / want.length : 1;
    const before = text.slice(Math.max(0, c.start - saved.prefix.length), c.start);
    const after = text.slice(c.end, c.end + saved.suffix.length);
    const near = 1 - Math.min(1, Math.abs(c.start - saved.start) / Math.max(1, text.length));
    return 50 * (1 - c.errors / saved.exact.length) + 20 * sim(reverse(saved.prefix), reverse(before)) + 20 * sim(saved.suffix, after) + 2 * near;
  }

  /* Where the saved highlight is in text now, or null when it can't be found.
   * Exact copies come first; a highlight of 8 or more characters may also match with up to one edit in eight. */
  function locate(text, saved, opts) {
    const exact = saved.exact || '';
    if (!exact) return null;
    let cands = [];
    for (let i = text.indexOf(exact); i >= 0; i = text.indexOf(exact, i + 1)) cands.push({ start: i, end: i + exact.length, errors: 0 });
    const fuzzy = !opts || opts.fuzzy !== false;
    if (!cands.length && fuzzy && exact.length >= 8) cands = approxSearch(text, exact, Math.floor(exact.length / 8));
    if (!cands.length) return null;
    let best = cands[0], top = -Infinity;
    for (const c of cands) { const s = score(text, saved, c); if (s > top) { top = s; best = c; } }
    return { start: best.start, end: best.end, errors: best.errors };
  }

  /* the highlight under a clicked character: the shortest one when highlights overlap */
  function hitTest(placed, i) {
    let hit = null;
    for (const p of placed) if (p.start <= i && i < p.end && (!hit || p.end - p.start < hit.end - hit.start)) hit = p;
    return hit;
  }

  /* A new highlight from start to end paints over the ones it overlaps: each keeps only its parts outside the new
   * one, without spaces at their edges, and a part shorter than two characters is dropped. Returns the pieces left
   * of each overlapped highlight, none when the new one covers it. */
  function overwrite(placed, start, end, text) {
    const piece = (s, e) => {
      while (s < e && text[s] === ' ') s++;
      while (e > s && text[e - 1] === ' ') e--;
      return e - s >= 2 ? [{ start: s, end: e }] : [];
    };
    return placed.filter(p => p.start < end && start < p.end)
      .map(p => ({ id: p.id, pieces: [...piece(p.start, Math.min(p.end, start)), ...piece(Math.max(p.start, end), p.end)] }));
  }

  /* The plain text parts of a highlight, and the part of each formula it covers. spans are the formulas' places in
   * the text, sorted and not overlapping. Formulas are painted separately: the Highlight API would paint each of
   * KaTeX's glyph boxes on its own, with gaps and uneven heights. */
  function splitAtMath(start, end, spans) {
    const text = [], math = [];
    let at = start;
    spans.forEach((m, i) => {
      if (m.end <= start || m.start >= end) return;
      if (m.start > at) text.push({ start: at, end: m.start });
      math.push({ i, start: Math.max(start, m.start), end: Math.min(end, m.end) });
      at = Math.min(end, m.end);
    });
    if (at < end) text.push({ start: at, end });
    return { text, math };
  }

  /* Smooth bands for the selected glyphs of a formula: one per line, from the first selected glyph to the last.
   * lines are the height a text highlight has on each line the formula wraps onto, so a band matches the text
   * beside it. A band grows only where a glyph sticks out by more than a quarter of the line, as a limit above a sum
   * does, not for the math font's slightly taller glyph boxes. A glyph belongs to the line it overlaps most; one
   * overlapping none (a tall limit) goes to the nearest. */
  function bands(glyphs, lines) {
    const overlap = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    const gap = (a, b) => Math.max(0, a.top - b.bottom, b.top - a.bottom);
    const out = new Map();
    for (const g of glyphs) {
      let best = null;
      for (const l of lines) if (!best || overlap(l, g) > overlap(best, g) || (overlap(best, g) <= 0 && gap(l, g) < gap(best, g))) best = l;
      if (!best) continue;
      const slack = (best.bottom - best.top) / 4;
      const top = g.top < best.top - slack ? g.top : best.top, bottom = g.bottom > best.bottom + slack ? g.bottom : best.bottom;
      const b = out.get(best);
      if (b) { b.left = Math.min(b.left, g.left); b.right = Math.max(b.right, g.right); b.top = Math.min(b.top, top); b.bottom = Math.max(b.bottom, bottom); }
      else out.set(best, { left: g.left, right: g.right, top, bottom });
    }
    return [...out.values()].sort((a, b) => a.top - b.top || a.left - b.left);
  }

  root.NOTES_ANNOTATE_CORE = { CONTEXT, storeKey, buildText, describe, approxSearch, locate, hitTest, overwrite, splitAtMath, bands };
  if (typeof document === 'undefined') return;

  /* ---------- highlighting on the page ---------- */

  const me = document.currentScript, course = me && me.dataset.course;
  const supported = !!(window.CSS && CSS.highlights && typeof Highlight === 'function' && (document.caretPositionFromPoint || document.caretRangeFromPoint));
  if (!course || !supported || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const KEY = storeKey(course);
  const COLORS = [['yellow', 'Yellow'], ['green', 'Green'], ['blue', 'Blue'], ['pink', 'Pink']];
  /* text that can't be highlighted: headings with their buttons, sources, labs, figures, controls and tooltips */
  const SKIP = 'h2, p.src, .lab, svg, canvas, button, .tip, input, textarea, select, script, style, .ts, #pn, figure .dw, .nhl-m';
  const BLOCK = 'p, li, h1, h2, h3, h4, h5, h6, td, th, dt, dd, figcaption, summary, blockquote, pre, div, section, details, ul, ol, table, tr, figure';

  const tint = (light, dark) => ({ light, dark });
  const TINT = {
    yellow: tint('rgba(242, 190, 34, .42)', 'rgba(240, 196, 64, .34)'),
    green: tint('rgba(120, 196, 98, .38)', 'rgba(108, 194, 140, .32)'),
    blue: tint('rgba(110, 160, 235, .34)', 'rgba(118, 160, 232, .36)'),
    pink: tint('rgba(236, 120, 160, .32)', 'rgba(236, 133, 170, .34)'),
  };
  const hl = (theme, sel) => COLORS.map(([c]) => `${sel}::highlight(nhl-${c}),${sel} .nhl-m[data-c=${c}]{background-color:${TINT[c][theme]}}`).join('');
  const style = document.createElement('style');
  style.textContent = `
${hl('light', ':root')}
@media (prefers-color-scheme:dark){${hl('dark', ':root:not([data-theme=light])')}}
${hl('dark', ':root[data-theme=dark]')}
::highlight(nhl-note){text-decoration:underline dotted 1.5px;text-underline-offset:3px}
[data-nhl-host]{position:relative;isolation:isolate}
.nhl-m{position:absolute;z-index:-1;pointer-events:none;border-radius:2px}
.nhl-m.note{background-image:radial-gradient(circle,currentColor .8px,transparent 1.1px);background-size:4px 3px;background-repeat:repeat-x;background-position:0 100%}
.nhl-m.focus{box-shadow:inset 0 -2px 0 currentColor}
::highlight(nhl-focus){text-decoration:underline solid 2px;text-underline-offset:3px}
.nhl{position:absolute;z-index:70;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.06),0 14px 36px -8px rgba(0,0,0,.3);font:400 13px/1.4 Inter,system-ui,sans-serif}
.nhl[hidden]{display:none}
.nhl::after{content:"";position:absolute;left:var(--ax,50%);bottom:-6px;width:10px;height:10px;margin-left:-6px;box-sizing:border-box;background:var(--panel);border:solid var(--line);border-width:0 1px 1px 0;transform:rotate(45deg)}
.nhl.below::after{bottom:auto;top:-6px;transform:rotate(225deg)}
.nhl-row{display:flex;align-items:center;gap:1px;padding:5px}
.nhl button{all:unset;box-sizing:border-box;display:inline-grid;place-items:center;height:30px;min-width:30px;border-radius:8px;cursor:pointer;color:var(--ink)}
.nhl button:hover{background:var(--card)}.nhl button:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}
.nhl .nhl-sw i{width:16px;height:16px;border-radius:50%;background:var(--dot);box-shadow:inset 0 0 0 1px rgba(0,0,0,.14);transition:transform .12s}
.nhl .nhl-sw:hover{background:none}.nhl .nhl-sw:hover i{transform:scale(1.15)}
.nhl .nhl-sw[aria-pressed="true"] i{box-shadow:0 0 0 2px var(--panel),0 0 0 3.5px var(--dot)}
.nhl .nhl-tx{grid-auto-flow:column;gap:6px;padding:0 10px 0 9px;font-weight:600;font-size:12.5px}
.nhl .nhl-sep{width:1px;height:18px;margin:0 5px;background:var(--line)}
.nhl.edit{width:304px}
.nhl.edit .nhl-row{padding:6px 6px 6px 8px}
.nhl .nhl-st{margin-left:auto;padding-right:6px;color:var(--mute);font-size:11.5px;opacity:0;transition:opacity .3s}.nhl .nhl-st.on{opacity:1}
.nhl .nhl-del{color:var(--mute)}.nhl .nhl-del:hover{color:var(--red);background:color-mix(in srgb,var(--red) 12%,transparent)}
.nhl textarea{display:block;box-sizing:border-box;width:100%;min-height:64px;max-height:260px;margin:0;padding:11px 16px 13px;border:0;border-top:1px solid var(--line);border-radius:0 0 12px 12px;background:transparent;color:var(--ink);font:400 14px/1.5 Inter,system-ui,sans-serif;resize:none;outline:none}
.nhl textarea::placeholder{color:var(--mute)}
.nhl.edit:focus-within{border-color:var(--edge)}`;
  const DOT = { yellow: '#f0b92a', green: '#6dbf5a', blue: '#5f97e6', pink: '#e8739e' };
  document.head.appendChild(style);

  addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.lesson, main = document.querySelector('main');
    if (!page || !main) return;
    const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { } };
    const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
    let all = load();
    const mine = () => all.filter(h => h.page === page);

    /* each section's text, rebuilt whenever its text changes */
    const secs = [...main.querySelectorAll('section.ch, section.syn')];
    let maps = new Map();
    function mapOf(sec) {
      const nodes = [], chunks = [];
      const w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, { acceptNode: t => t.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      while (w.nextNode()) { nodes.push(w.currentNode); chunks.push({ data: w.currentNode.data, block: w.currentNode.parentElement.closest(BLOCK) }); }
      const m = { sec, nodes, ...buildText(chunks), t: null };
      /* each rendered formula's visible glyphs (KaTeX's .katex-html, not the hidden MathML copy) and their place in the text */
      m.math = [];
      nodes.forEach((n, i) => {
        const el = n.parentElement.closest('.katex-html'); if (!el) return;
        const last = m.math[m.math.length - 1];
        if (last && last.el === el) last.end = m.toIndex(i, n.length);
        else m.math.push({ el, start: m.toIndex(i, 0), end: m.toIndex(i, n.length) });
      });
      return m;
    }
    const rebuild = () => { maps = new Map(secs.map(s => [s.id, mapOf(s)])); };
    const textOf = m => m.text;
    function rangeOf(m, start, end) {
      const a = m.toStart(start), b = m.toEnd(end), r = document.createRange();
      r.setStart(m.nodes[a.chunk], a.offset); r.setEnd(m.nodes[b.chunk], b.offset);
      return r;
    }
    /* a DOM boundary point as an index into a section's text; points outside its text nodes snap to the nearest one */
    function indexOf(m, node, offset, side) {
      const ci = m.nodes.indexOf(node);
      if (ci >= 0) return m.toIndex(ci, offset);
      const p = document.createRange(); p.setStart(node, offset);
      if (side === 'start') { for (let i = 0; i < m.nodes.length; i++) if (p.comparePoint(m.nodes[i], 0) >= 0) return m.toIndex(i, 0); return m.text.length; }
      for (let i = m.nodes.length - 1; i >= 0; i--) if (p.comparePoint(m.nodes[i], m.nodes[i].length) <= 0) return m.toIndex(i, m.nodes[i].length);
      return 0;
    }

    /* find every highlight of this page and draw it; a highlight that moved or changed is saved where it is now */
    let placed = [];
    function paint() {
      placed = [];
      let moved = false;
      for (const h of mine()) {
        let m = maps.get(h.sec), at = m && locate(textOf(m), h);
        if (!at) for (const [id, o] of maps) if (id !== h.sec && (at = locate(textOf(o), h, { fuzzy: false }))) { m = o; break; }
        if (!at) continue;
        if (m.sec.id !== h.sec || at.start !== h.start || at.end !== h.end) { Object.assign(h, { sec: m.sec.id }, describe(textOf(m), at.start, at.end)); moved = true; }
        const parts = splitAtMath(at.start, at.end, m.math);
        placed.push({ id: h.id, sec: h.sec, start: at.start, end: at.end, h, range: rangeOf(m, at.start, at.end),
          text: parts.text.map(t => rangeOf(m, t.start, t.end)), math: parts.math.map(x => ({ el: m.math[x.i].el, range: rangeOf(m, x.start, x.end) })) });
      }
      if (moved) save();
      draw();
    }
    function draw() {
      const ranges = list => list.flatMap(p => p.text);
      const noted = p => !!(p.h.note && p.h.note.trim());
      for (const [c] of COLORS) CSS.highlights.set('nhl-' + c, new Highlight(...ranges(placed.filter(p => (p.h.color || 'yellow') === c))));
      CSS.highlights.set('nhl-note', new Highlight(...ranges(placed.filter(noted))));
      const f = placed.find(p => p.id === open);
      CSS.highlights.set('nhl-focus', f ? new Highlight(...f.text) : new Highlight());
      /* the formula parts, as bands inside each formula */
      const want = new Map();
      for (const p of placed) for (const x of p.math) {
        if (!want.has(x.el)) want.set(x.el, []);
        want.get(x.el).push({ id: p.id, color: p.h.color || 'yellow', note: noted(p), focus: p === f, range: x.range });
      }
      for (const el of hosts.keys()) if (!want.has(el)) { hosts.delete(el); seen.unobserve(el); layout(el); }
      for (const [el, items] of want) { hosts.set(el, items); seen.observe(el); layout(el); }
    }

    /* Bands are absolutely placed inside the formula, behind its glyphs, so they scroll with a wide equation and never
     * cover the text. A formula in a closed subsection has no size, so it is laid out when it comes into view. */
    const hosts = new Map();
    const seen = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) layout(e.target); });
    function layout(el) {
      el.querySelectorAll(':scope > .nhl-m').forEach(b => b.remove());
      const items = hosts.get(el);
      if (!items) { el.removeAttribute('data-nhl-host'); return; }
      el.setAttribute('data-nhl-host', '');
      if (!el.getClientRects().length) return;
      const k = el.closest('.katex') || el;
      let lines = [...k.getClientRects()].filter(r => r.height);
      /* inline math: each line's band is as tall as a text highlight there, measured with an empty probe just before
       * the formula; a word joiner keeps the probe on the formula's first line */
      if (!k.closest('.katex-display') && lines.length) {
        const t = document.createElement('span'); t.className = 'nhl-m'; t.style.cssText = 'position:static;z-index:auto'; t.textContent = '\u2060';
        k.before(t); const r = t.getBoundingClientRect(); t.remove();
        const dt = r.top - lines[0].top;
        lines = lines.map(l => ({ top: l.top + dt, bottom: l.top + dt + r.height }));
      }
      const probe = document.createElement('span'); probe.className = 'nhl-m'; el.prepend(probe);
      const o = probe.getBoundingClientRect(); probe.remove();
      for (const it of items) {
        const glyphs = [];
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const n = w.currentNode; if (!it.range.intersectsNode(n)) continue;
          const r = document.createRange(); r.selectNodeContents(n);
          if (n === it.range.startContainer) r.setStart(n, it.range.startOffset);
          if (n === it.range.endContainer) r.setEnd(n, it.range.endOffset);
          for (const b of r.getClientRects()) if (b.width && b.height) glyphs.push(b);
        }
        for (const b of bands(glyphs, lines)) {
          const s = document.createElement('span');
          s.className = 'nhl-m' + (it.note ? ' note' : '') + (it.focus ? ' focus' : '');
          s.dataset.c = it.color; s.dataset.id = it.id; s.setAttribute('aria-hidden', 'true');
          s.style.cssText = `left:${b.left - o.left}px;top:${b.top - o.top}px;width:${b.right - b.left}px;height:${b.bottom - b.top}px`;
          el.prepend(s);
        }
      }
    }
    let relay = 0;
    const relayAll = () => { clearTimeout(relay); relay = setTimeout(() => { for (const el of hosts.keys()) layout(el); }, 120); };
    addEventListener('resize', relayAll);
    if (document.fonts) document.fonts.ready.then(relayAll);
    /* the highlight whose formula band is under the pointer; bands take no clicks, so this is done by position */
    function bandAt(x, y) {
      for (const b of document.querySelectorAll('.nhl-m')) {
        const r = b.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return placed.find(p => p.id === b.dataset.id);
      }
      return null;
    }

    /* the floating toolbar: colors and Note for a new selection; colors, delete and the note for a highlight */
    const box = document.createElement('div');
    box.className = 'nhl'; box.hidden = true; box.setAttribute('role', 'dialog');
    document.body.appendChild(box);
    let pending = null, open = null, typing = 0;
    const swatches = cur => COLORS.map(([c, name]) => `<button type="button" class="nhl-sw" data-c="${c}" style="--dot:${DOT[c]}" aria-label="${name}"${cur ? ` aria-pressed="${c === cur}"` : ''} title="${name}"><i></i></button>`).join('');
    const NOTE = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2.5h10a1 1 0 0 1 1 1v6.8a1 1 0 0 1-1 1H7.2L4 14v-2.7H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    const BIN = '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11M6.2 4V2.6h3.6V4M4 4l.7 9.4h6.6L12 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function place(rects) {
      const first = rects[0], last = rects[rects.length - 1];
      box.hidden = false;
      const w = box.offsetWidth, hgt = box.offsetHeight, gap = 11;
      const above = first.top - hgt - gap > 64;
      const anchor = above ? first : last, mid = anchor.left + anchor.width / 2;
      const left = Math.min(Math.max(8, mid - w / 2), document.documentElement.clientWidth - w - 8);
      box.style.left = left + scrollX + 'px';
      box.style.top = (above ? first.top - hgt - gap : last.bottom + gap) + scrollY + 'px';
      /* the pointer aims at the middle of the highlighted line, staying clear of the rounded corners */
      box.style.setProperty('--ax', Math.min(Math.max(18, mid - left), w - 18) + 'px');
      box.classList.toggle('below', !above);
    }
    const grow = ta => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 1, 260) + 'px'; };
    let savedFade = 0;
    function saved() {
      const st = box.querySelector('.nhl-st'); if (!st) return;
      st.classList.add('on'); clearTimeout(savedFade); savedFade = setTimeout(() => st.classList.remove('on'), 1400);
    }
    function hide() {
      if (open) flushNote();
      box.hidden = true; box.classList.remove('edit'); pending = null;
      if (open) { open = null; draw(); }
    }
    function showNew(m, start, end, rects) {
      if (open) hide();
      pending = { m, start, end };
      box.setAttribute('aria-label', 'Highlight the selected text');
      box.innerHTML = `<div class="nhl-row">${swatches()}<span class="nhl-sep"></span><button type="button" class="nhl-tx" data-act="note">${NOTE}Note</button></div>`;
      place(rects);
    }
    function showEdit(p, focusNote) {
      pending = null; open = p.id; draw();
      const color = p.h.color || 'yellow';
      box.classList.add('edit');
      box.setAttribute('aria-label', 'Edit highlight');
      box.innerHTML = `<div class="nhl-row">${swatches(color)}<span class="nhl-st" aria-live="polite">Saved</span><button type="button" class="nhl-del" data-act="del" aria-label="Delete highlight" title="Delete highlight">${BIN}</button></div>
<textarea aria-label="Note" placeholder="Add a note… (kept in this browser)" rows="2"></textarea>`;
      const ta = box.querySelector('textarea'); ta.value = p.h.note || '';
      place([...p.range.getClientRects()]);
      grow(ta); place([...p.range.getClientRects()]);
      if (focusNote) ta.focus();
    }
    function flushNote() {
      clearTimeout(typing);
      const ta = box.querySelector('textarea'), h = all.find(x => x.id === open);
      if (!ta || !h || (h.note || '') === ta.value) return;
      h.note = ta.value; h.updated = Date.now(); save(); draw(); saved();
    }
    function create(color) {
      const { m, start, end } = pending, now = Date.now();
      const h = { id: newId(), page, sec: m.sec.id, ...describe(m.text, start, end), color, note: '', created: now, updated: now };
      all = load();
      /* paint over the highlights underneath: they keep their parts outside the new one, and the notes of those it
       * covers move to it, so no note is lost */
      const notes = [];
      for (const { id, pieces } of overwrite(placed.filter(p => p.sec === h.sec), start, end, m.text)) {
        const old = all.find(x => x.id === id); if (!old) continue;
        if (!pieces.length) { if (old.note && old.note.trim()) notes.push(old.note.trim()); all = all.filter(x => x !== old); continue; }
        Object.assign(old, describe(m.text, pieces[0].start, pieces[0].end), { updated: now });
        /* split in two: the note stays with the first part */
        if (pieces[1]) all.push({ ...old, id: newId(), ...describe(m.text, pieces[1].start, pieces[1].end), note: '', created: now });
      }
      h.note = notes.join('\n\n');
      all.push(h); save();
      getSelection().removeAllRanges();
      paint();
      return placed.find(p => p.id === h.id);
    }
    box.addEventListener('mousedown', e => { if (!e.target.closest('textarea')) e.preventDefault(); });
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (pending) {
        const p = create(b.dataset.c || 'yellow');
        if (b.dataset.act === 'note' && p) showEdit(p, true); else hide();
        return;
      }
      const h = all.find(x => x.id === open); if (!h) return hide();
      if (b.dataset.act === 'del') { flushNote(); all = all.filter(x => x.id !== open); save(); open = null; hide(); paint(); return; }
      h.color = b.dataset.c; h.updated = Date.now(); save();
      box.querySelectorAll('.nhl-sw').forEach(s => s.setAttribute('aria-pressed', s === b));
      draw();
    });
    box.addEventListener('input', e => {
      if (e.target.matches('textarea')) {
        const before = e.target.offsetHeight; grow(e.target);
        const p = placed.find(q => q.id === open);
        if (p && e.target.offsetHeight !== before) place([...p.range.getClientRects()]);
      }
      clearTimeout(typing); typing = setTimeout(flushNote, 400);
    });

    /* a selection inside one section's text offers the toolbar */
    function onSelect() {
      const sel = getSelection();
      if (!sel.rangeCount || sel.isCollapsed) return false;
      const r = sel.getRangeAt(0), sec = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement).closest('section.ch, section.syn');
      const m = sec && maps.get(sec.id); if (!m) return false;
      let start = indexOf(m, r.startContainer, r.startOffset, 'start'), end = indexOf(m, r.endContainer, r.endOffset, 'end');
      while (start < end && m.text[start] === ' ') start++;
      while (end > start && m.text[end - 1] === ' ') end--;
      if (end - start < 2) return false;
      const rects = [...rangeOf(m, start, end).getClientRects()].filter(x => x.width && x.height);
      if (!rects.length) return false;
      showNew(m, start, end, rects);
      return true;
    }
    /* a click on highlighted text opens that highlight */
    function charAt(x, y) {
      let node, offset;
      if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); if (c) { node = c.offsetNode; offset = c.offset; } }
      else { const c = document.caretRangeFromPoint(x, y); if (c) { node = c.startContainer; offset = c.startOffset; } }
      if (!node || node.nodeType !== 3) return null;
      const sec = node.parentElement.closest('section.ch, section.syn'), m = sec && maps.get(sec.id); if (!m) return null;
      const ci = m.nodes.indexOf(node); if (ci < 0) return null;
      const i = m.toIndex(ci, offset);
      /* the caret sits between characters, so keep whichever neighbour is actually under the pointer */
      for (const j of [i, i - 1]) {
        if (j < 0 || j >= m.text.length) continue;
        const inside = [...rangeOf(m, j, j + 1).getClientRects()].some(b => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom);
        if (inside) return { sec: sec.id, i: j };
      }
      return null;
    }
    document.addEventListener('mouseup', e => {
      if (e.button !== 0 || box.contains(e.target)) return;
      setTimeout(() => {
        if (onSelect()) return;
        if (!getSelection().isCollapsed) return hide();
        if (e.target.closest('a, button, summary, input, textarea, label, select')) return hide();
        const c = charAt(e.clientX, e.clientY);
        const p = (c && hitTest(placed.filter(q => q.sec === c.sec), c.i)) || bandAt(e.clientX, e.clientY);
        if (p) showEdit(p, false); else hide();
      });
    });
    document.addEventListener('keyup', e => { if (e.shiftKey && !box.contains(e.target)) onSelect(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { hide(); e.stopPropagation(); } }, true);
    /* Cmd+S or Ctrl+S in a note saves it now; notes-sidebar.js keeps the browser's Save Page dialog from opening */
    box.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's' && e.target.matches('textarea')) { e.preventDefault(); flushNote(); saved(); }
    });
    addEventListener('hashchange', hide);

    /* redraw after the page's text changes, as when search briefly marks the words it found */
    let again = 0;
    /* bands and the probe that measures them are this script's own nodes: adding or removing only those is not a change */
    const band = n => n.nodeType === 1 && n.classList.contains('nhl-m');
    const own = x => x.type === 'childList' && x.addedNodes.length + x.removedNodes.length > 0 && [...x.addedNodes, ...x.removedNodes].every(band);
    new MutationObserver(list => {
      list = list.filter(x => !own(x));
      if (!list.some(x => { const el = x.target.nodeType === 1 ? x.target : x.target.parentElement; return el && !el.closest(SKIP); })) return;
      clearTimeout(again); again = setTimeout(() => { rebuild(); paint(); }, 250);
    }).observe(main, { subtree: true, childList: true, characterData: true });
    /* highlights made in another tab */
    addEventListener('storage', e => { if (e.key === KEY) { all = load(); if (open && !all.some(x => x.id === open)) hide(); paint(); } });

    rebuild(); paint();
  });
})(typeof window !== 'undefined' ? window : globalThis);
