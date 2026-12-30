/* Formula breakdowns for the OMSCS visual notes, shared by every course.
 *
 * A breakdown is a formula with a callout under it for each part, joined by a leader line, as on the lecture
 * slides. The formula is ordinary KaTeX, with each part wrapped in \htmlClass{fp-b}{…}, and each callout is an
 * li with the same colour letter in data-fp (n, b, t, g, r or v), so a part and its callout share a colour:
 *
 *   <figure class="fbd" aria-label="…"><div class="fbdw">
 *   <div class="fbde">\[\htmlClass{fp-b}{\sum_{i=1}^{n}} …\]</div>
 *   <ul class="fbdl"><li data-fp="b">For all data in training set</li> …</ul>
 *   </div><figcaption>…</figcaption></figure>
 *
 * data-align="end" on the figure lines the callouts up on the right, for a formula whose parts all sit at its end.
 * A second list, <ul class="fbdl fbdl-up">, placed before the formula, holds callouts that sit above it, for a part
 * whose line would otherwise cross the formula, such as a numerator.
 *
 * The callouts are laid out left to right in the order of their parts, so leader lines never cross. Lines are drawn
 * only while the callouts fit on one line and the formula fits its box; otherwise the colours alone pair them up.
 *
 * Include on a lesson page with:
 *   <script defer src="../shared/notes-formula.js"></script>
 */
(function (root) {
  'use strict';

  /* ---------- pure logic, also exercised by _scripts/omscs_notes/notes_formula.test.mjs ---------- */

  const GAP = 3, INSET = 14;
  const centre = r => r.left + r.width / 2;
  /* the callout keys, left to right by the centre of their part; a key without a part goes last */
  const order = (keys, parts) => [...keys].sort((a, b) => (parts[a] ? centre(parts[a]) : Infinity) - (parts[b] ? centre(parts[b]) : Infinity));
  /* callouts that all start on the same line, so a line from each part reaches its callout without crossing another */
  const oneRow = notes => notes.length > 0 && notes.every(n => Math.abs(n.top - notes[0].top) < 2);
  /* from just under the middle of the part to the nearest point of the callout's top edge, kept clear of its
   * rounded corners, in the figure's coordinates: a part above its callout gets a straight drop that cannot cut
   * through the formula, and callouts in part order still keep lines from crossing. A callout above the formula
   * (up) is joined from just over the part to its bottom edge instead. */
  const leader = (part, note, origin, up = false) => ({
    x1: centre(part) - origin.left, y1: (up ? part.top - GAP : part.bottom + GAP) - origin.top,
    x2: Math.min(Math.max(centre(part), note.left + INSET), note.right - INSET) - origin.left, y2: (up ? note.bottom : note.top) - origin.top,
  });

  root.NOTES_FORMULA_CORE = { order, oneRow, leader };

  /* ---------- page wiring ---------- */

  if (typeof document === 'undefined') return;
  const NS = 'http://www.w3.org/2000/svg';
  /* the ink of a part: its text and drawn glyphs, not KaTeX's layout boxes, which can be much taller or shorter */
  const inkRects = el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return [...range.getClientRects(), ...[...el.querySelectorAll('svg')].map(s => s.getBoundingClientRect())];
  };
  const union = els => {
    const rs = els.flatMap(inkRects).filter(r => r.width && r.height);
    if (!rs.length) return null;
    const left = Math.min(...rs.map(r => r.left)), top = Math.min(...rs.map(r => r.top));
    const right = Math.max(...rs.map(r => r.right)), bottom = Math.max(...rs.map(r => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };

  function draw(fig) {
    const wrap = fig.querySelector('.fbdw'), eq = fig.querySelector('.fbde');
    const lists = [...fig.querySelectorAll('ul.fbdl')].map(ul => ({ up: ul.classList.contains('fbdl-up'), notes: [...ul.querySelectorAll('li[data-fp]')] }));
    const notes = lists.flatMap(l => l.notes);
    let svg = wrap.querySelector('svg.fbds');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'fbds'); svg.setAttribute('aria-hidden', 'true'); wrap.appendChild(svg); }
    /* a part can appear more than once, as y and (1 - y) do; each copy gets its own line to the one callout */
    const parts = {}, copies = {};
    notes.forEach(n => {
      const els = [...eq.querySelectorAll('.fp-' + n.dataset.fp)];
      parts[n.dataset.fp] = union(els);
      copies[n.dataset.fp] = els.map(e => union([e])).filter(Boolean);
    });
    lists.forEach(l => order(l.notes.map(n => n.dataset.fp), parts).forEach((k, i) => { const n = l.notes.find(x => x.dataset.fp === k); if (n) n.style.order = i; }));
    const box = wrap.getBoundingClientRect();
    const fits = eq.scrollWidth <= eq.clientWidth + 1;
    const on = box.width > 0 && fits && lists.every(l => !l.notes.length || oneRow(l.notes.map(n => n.getBoundingClientRect()))) && notes.every(n => parts[n.dataset.fp]);
    fig.classList.toggle('nolines', !on);
    svg.replaceChildren();
    if (!on) return;
    lists.forEach(({ up, notes }) => notes.forEach(n => copies[n.dataset.fp].forEach(part => {
      const l = leader(part, n.getBoundingClientRect(), box, up), k = 'fk-' + n.dataset.fp;
      const line = document.createElementNS(NS, 'line'), dot = document.createElementNS(NS, 'circle');
      [['x1', l.x1], ['y1', l.y1], ['x2', l.x2], ['y2', l.y2], ['class', k]].forEach(([a, v]) => line.setAttribute(a, v));
      [['cx', l.x1], ['cy', l.y1], ['r', 2.5], ['class', k]].forEach(([a, v]) => dot.setAttribute(a, v));
      svg.append(line, dot);
    })));
  }

  function init() {
    const figs = [...document.querySelectorAll('figure.fbd')];
    if (!figs.length) return;
    /* KaTeX, the web fonts and the sidebar each change the layout after load, and a resize changes it again */
    const ro = new ResizeObserver(entries => entries.forEach(e => draw(e.target.closest('figure.fbd'))));
    figs.forEach(f => { ro.observe(f.querySelector('.fbdw')); ro.observe(f.querySelector('.fbde')); });
    if (document.fonts) document.fonts.ready.then(() => figs.forEach(draw));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
