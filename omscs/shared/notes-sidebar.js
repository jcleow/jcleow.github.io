/* Course sidebar for the OMSCS visual notes, shared by every course.
 *
 * Shows one subsection at a time and routes #section/subsection links, fills the previous and next cards,
 * lets the reader star papers and mark sections, papers and lessons as completed, and shows the lesson header
 * only on the first section of each paper. Stars and marks live in this browser's localStorage, one list per course.
 * Cmd+S and Ctrl+S do nothing, instead of opening the browser's Save Page dialog.
 *
 * Include on a lesson page, after the page's own scripts, with:
 *   <script defer src="../shared/notes-sidebar.js" data-course="dc" data-unit="paper"></script>
 * data-course names the storage keys (dc-vn-star, dc-vn-done); data-unit names what a lesson folder holds
 * when it has no paper folders of its own (paper, module or lesson).
 * The page defines FLAT (every section in course order), PAGE_EXT and SITE_TITLE.
 */
(function (root) {
  'use strict';

  /* ---------- pure logic, also exercised by _scripts/omscs_notes/notes_sidebar.test.mjs ---------- */

  const storeKeys = course => ({ star: course + '-vn-star', done: course + '-vn-done' });
  const toggle = (list, k) => list.includes(k) ? list.filter(x => x !== k) : [...list, k];
  /* marking a paper completes all of its sections; unmarking a completed paper clears them */
  const toggleAll = (list, ks) => ks.every(k => list.includes(k)) ? list.filter(x => !ks.includes(x)) : [...list, ...ks.filter(k => !list.includes(k))];
  const tally = (done, ks) => { const n = ks.filter(k => done.includes(k)).length; return { n, total: ks.length, full: n === ks.length }; };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const unitLabel = (unit, on) => on ? cap(unit) + ' completed' : 'Mark ' + unit + ' as completed';
  const sectionLabel = on => on ? 'Completed' : 'Mark as completed';
  /* the same anchor rule as slugify() in build_search_index.py and the search palette */
  const slugOf = t => t.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  /* Cmd+S or Ctrl+S, with no other modifier */
  const isSaveShortcut = e => (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's';

  root.NOTES_SIDEBAR_CORE = { storeKeys, toggle, toggleAll, tally, unitLabel, sectionLabel, slugOf, isSaveShortcut };
  if (typeof document === 'undefined') return;

  /* The browser's Save Page dialog is never what a reader wants here, least of all when Cmd+S is pressed out of
   * habit while writing a note; highlights and notes already save themselves. */
  addEventListener('keydown', e => { if (isSaveShortcut(e)) e.preventDefault(); });

  /* ---------- the sidebar ---------- */

  const me = document.currentScript;
  const KEYS = storeKeys(me.dataset.course), UNIT = me.dataset.unit || 'paper';

  const style = document.createElement('style');
  style.textContent = `
.syn h2.hmark{display:flex;gap:14px;align-items:baseline}.lhead[hidden]+main section.syn{border-top:0;margin-top:0;padding-top:30px}
@container (max-width:600px){section.ch h2.hmark,.syn h2.hmark{display:grid;grid-template-columns:auto 1fr;column-gap:14px;align-items:baseline}.syn h2.hmark{grid-template-columns:1fr}h2.hmark .hbtns{grid-column:1/-1;justify-self:end;margin:10px 0 0}}
section.ch h2 span.hbtns{background:none;border:0;padding:0;border-radius:0;font-size:1rem;color:inherit}
h2 .hbtns{margin-left:auto;align-self:center;flex:none;display:flex;flex-direction:column;align-items:stretch;gap:6px}h2 .hbtns .mdone{justify-content:center}
h2 .mdone{display:inline-flex;align-items:center;gap:6px;min-height:0;padding:4px 10px;font-family:'JetBrains Mono',monospace;font-size:12.5px;font-weight:600;letter-spacing:0;line-height:1.3}
.mdone[aria-pressed="true"]{border-color:var(--teal);color:var(--teal)}.pck{flex:none;color:var(--teal)}
.fh .ct{flex:none;font-size:11.5px;font-weight:600;color:var(--mute)}
.fd:has(>.star),.fd:has(>.sti){display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:2px}.fd:has(>.star)>ul,.fd:has(>.sti)>ul{grid-column:1/-1}
.fd>.star{all:unset;box-sizing:border-box;display:grid;place-items:center;width:28px;height:28px;border-radius:7px;cursor:pointer;color:var(--edge)}.fd>.star:hover{background:var(--card);color:var(--gold)}.fd>.star:focus-visible{outline:2px solid var(--ink);outline-offset:1px}.fd>.star[aria-pressed="true"]{color:var(--gold)}
.star path{fill:none}.star[aria-pressed="true"] path{fill:currentColor}
.fd>.sti{display:grid;place-items:center;width:28px;height:28px;color:var(--gold);visibility:hidden}.fd.hasstar>.sti{visibility:visible}
.lhead p.src[hidden]{display:none}`;
  document.head.appendChild(style);

  addEventListener('DOMContentLoaded', () => {
    const pg = document.body.dataset.lesson;
    if (!pg) return;
    const ld = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
    const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const side = document.getElementById('side'), scrim = document.getElementById('scrim'), sbt = document.getElementById('sbt');
    const secs = [...document.querySelectorAll('main section.ch, main section.syn')];
    const ids = secs.map(x => x.id), all = new URLSearchParams(location.search).has('all');
    const flat = typeof FLAT !== 'undefined' ? FLAT : [];
    const ext = typeof PAGE_EXT !== 'undefined' ? PAGE_EXT : '';
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    document.querySelectorAll('.fh').forEach(b => b.addEventListener('click', () => {
      const f = b.parentElement, o = !f.classList.contains('open'); f.classList.toggle('open', o); b.setAttribute('aria-expanded', o);
    }));
    /* papers starred as important; the stars live in this browser and every page's directory shows them */
    const SP = '<path d="M8 1.6l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.3l-3.9 2.2.9-4.4-3.3-3 4.4-.5z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>';
    const papers = [...side.querySelectorAll('.tree .fd.paper, .tree > .fd:not(.attr)')].filter(f => f.matches('.paper') || !f.querySelector('.fd.paper'));
    const stars = papers.map(f => {
      const s = document.createElement('button'); s.type = 'button'; s.className = 'star'; s.dataset.k = f.dataset.p || f.dataset.l;
      s.innerHTML = `<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">${SP}</svg>`;
      const fh = f.querySelector(':scope > .fh'); fh.after(s);
      return s;
    });
    const parents = [...side.querySelectorAll('.tree > .fd')].filter(f => f.querySelector('.fd.paper'));
    parents.forEach(f => f.querySelector(':scope > .fh').insertAdjacentHTML('afterend', `<span class="sti" title="Has a starred paper"><svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">${SP}</svg></span>`));
    const paintStars = () => {
      const st = ld(KEYS.star);
      stars.forEach(s => { const on = st.includes(s.dataset.k), nm = s.previousElementSibling.querySelector('.nm').textContent; s.setAttribute('aria-pressed', on); s.setAttribute('aria-label', (on ? 'Unstar ' : 'Star ') + nm); s.title = on ? 'Starred as important' : 'Star as important'; });
      parents.forEach(f => f.classList.toggle('hasstar', [...f.querySelectorAll('.fd.paper')].some(p => st.includes(p.dataset.p))));
    };
    stars.forEach(s => s.addEventListener('click', () => { sv(KEYS.star, toggle(ld(KEYS.star), s.dataset.k)); paintStars(); }));
    paintStars(); addEventListener('storage', e => { if (e.key === KEYS.star) paintStars(); });
    const drawer = o => { side.classList.toggle('open', o); scrim.classList.toggle('on', o); sbt.setAttribute('aria-expanded', o); };
    sbt.addEventListener('click', () => drawer(!side.classList.contains('open')));
    scrim.addEventListener('click', () => drawer(false));
    addEventListener('keydown', e => { if (e.key === 'Escape') drawer(false); });
    side.addEventListener('click', e => { if (e.target.closest('.fl')) drawer(false); });
    const card = (x, dir) => x ? `<a class="${dir}" href="${x.l === pg ? '' : x.l + ext}#${x.s || x.id}"><small>${dir === 'pv' ? '← Previous' : 'Next →'}</small><b>${x.l === pg ? '' : esc(x.num) + ' · '}${esc(x.name)}</b></a>`
      : `<a class="${dir}" href="../"><small>${dir === 'pv' ? '← Back' : 'Done →'}</small><b>All OMSCS courses</b></a>`;
    const slug = {}, unslug = {};
    flat.forEach(x => { if (x.l === pg && x.s) { slug[x.id] = x.s; unslug[x.s] = x.id; } });
    /* #section/subsection opens a section and scrolls to the <h4> whose slug matches, as search results do */
    const headText = el => [...el.childNodes].map(n => (n.nodeType === 3 ? n.data : /^(BUTTON|svg)$/i.test(n.nodeName) || (n.classList && n.classList.contains('ts')) ? '' : headText(n))).join('');
    function toSub(sec, sub) {
      const h4 = [...sec.querySelectorAll('h4')].find(x => slugOf(headText(x)) === sub); if (!h4) return false;
      const go = () => { const top = h4.getBoundingClientRect().top + scrollY - (document.querySelector('header.top') || { offsetHeight: 0 }).offsetHeight - 14; scrollTo({ top, behavior: 'instant' }); };
      go(); if (document.readyState !== 'complete') addEventListener('load', go, { once: true });
      h4.classList.remove('hit'); void h4.offsetWidth; h4.classList.add('hit');
      document.dispatchEvent(new CustomEvent('notes:sub', { detail: { sec, h4 } }));
      return true;
    }
    function show(h, jump) {
      if (!secs.length) return;
      const cut = h.indexOf('/'), sub = cut < 0 ? '' : h.slice(cut + 1); if (cut >= 0) h = h.slice(0, cut);
      let id = unslug[h] || h;
      if (!ids.includes(id)) id = ids[0];
      const want = slug[id] || id;
      const full = want + (sub ? '/' + sub : ''); if (location.hash.slice(1) !== full) history.replaceState(null, '', location.pathname + location.search + '#' + full);
      const cur = secs.find(x => x.id === id);
      if (!all) secs.forEach(x => { x.hidden = x !== cur; });
      document.querySelectorAll('.fl').forEach(a => { const on = a.dataset.k === pg + '#' + id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      /* open every folder above the current subsection */
      document.querySelectorAll('.fl.on').forEach(a => { let f = a.closest('.fd'); while (f) { f.classList.add('open'); const b = f.querySelector(':scope > .fh'); if (b) b.setAttribute('aria-expanded', 'true'); f = f.parentElement.closest('.fd'); } });
      const fi = flat.findIndex(x => x.l === pg && x.id === id), me = flat[fi];
      document.getElementById('crumb').textContent = me ? (me.code ? me.code + ' · ' : '') + me.name : '';
      document.getElementById('pn').innerHTML = all ? '' : card(flat[fi - 1], 'pv') + card(flat[fi + 1], 'nx');
      if (me) document.title = `${me.num} ${me.name} · ${typeof SITE_TITLE !== 'undefined' ? SITE_TITLE : ''}`;
      if (!(sub && toSub(cur, sub)) && jump) scrollTo({ top: 0, behavior: 'instant' });
    }
    addEventListener('hashchange', () => show(location.hash.slice(1), true));
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    show(location.hash.slice(1), false);
    if (!all && !location.hash.includes('/')) { scrollTo({ top: 0, behavior: 'instant' }); addEventListener('load', () => scrollTo({ top: 0, behavior: 'instant' })); }
    /* each page is marked completed by hand from the lesson header; the marks live in this browser and every page shows them */
    const CK = '<svg class="pck" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.5l2.6 2.6L11 4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const pages = [...side.querySelectorAll('.tree a.fl[data-k]')].filter(a => !a.closest('.fd.attr') && !a.dataset.k.endsWith('#papers'));
    /* optional papers keep their own count and stay out of the lesson and course totals */
    const core = pages.filter(a => !a.closest('.fd.opt'));
    const folders = [...side.querySelectorAll('.tree .fd:not(.attr)')].map(f => [f, (f.closest('.fd.opt') ? pages : core).filter(a => f.contains(a)).map(a => a.dataset.k)]).filter(([, ks]) => ks.length);
    const rootN = side.querySelector('.root small'), rootT = rootN ? rootN.textContent : '';
    const btn = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mdone'; return b; };
    /* a paper is its folder in a two-paper lesson, or the whole lesson when the lesson covers one paper */
    const paperOf = a => { const p = a && a.closest('.fd.paper'); if (p) return p; const l = a && a.closest('.tree > .fd'); return l && !l.querySelector('.fd.paper') ? l : null; };
    const marks = [], paperMarks = [];
    secs.filter(x => x.id !== 'papers').forEach(x => {
      const k = pg + '#' + x.id, h = x.querySelector('h2'); if (!h) return;
      const row = document.createElement('span'); row.className = 'hbtns';
      const f = paperOf(pages.find(a => a.dataset.k === k));
      const ks = f ? pages.filter(a => f.contains(a)).map(a => a.dataset.k) : [];
      if (ks[0] === k) { const pb = btn(); pb.ks = ks; row.append(pb); paperMarks.push(pb); }
      const b = btn(); b.dataset.k = k; row.append(b); marks.push(b);
      h.classList.add('hmark'); h.append(row);
    });
    const paint = () => {
      const d = ld(KEYS.done);
      pages.forEach(a => a.classList.toggle('seen', d.includes(a.dataset.k)));
      folders.forEach(([f, ks]) => { const fh = f.querySelector(':scope > .fh'); let ct = fh.querySelector(':scope > .ct'); if (!ct) { ct = document.createElement('span'); ct.className = 'ct'; fh.append(ct); } const t = tally(d, ks); ct.textContent = `${t.n}/${t.total}`; ct.classList.toggle('full', t.full); });
      if (rootN) { rootN.textContent = `${tally(d, core.map(a => a.dataset.k)).n}/${core.length} done`; rootN.title = rootT; }
      marks.forEach(b => { const on = d.includes(b.dataset.k); b.setAttribute('aria-pressed', on); b.innerHTML = (on ? CK : '') + sectionLabel(on); });
      paperMarks.forEach(b => { const on = b.ks.every(k => d.includes(k)); b.setAttribute('aria-pressed', on); b.innerHTML = (on ? CK : '') + unitLabel(UNIT, on); });
    };
    marks.forEach(b => b.addEventListener('click', () => { sv(KEYS.done, toggle(ld(KEYS.done), b.dataset.k)); paint(); }));
    paperMarks.forEach(b => b.addEventListener('click', () => { sv(KEYS.done, toggleAll(ld(KEYS.done), b.ks)); paint(); }));
    paint(); addEventListener('storage', e => { if (e.key === KEYS.done) paint(); });
    /* the lesson header introduces each paper, so it shows on the first page of every paper; an optional paper names its own source, so the required-paper line is hidden there */
    const lhead = document.querySelector('.lhead'), lsrc = lhead && lhead.querySelector('p.src');
    const headOnFirst = () => {
      if (!lhead || all) return;
      const a = side.querySelector('.tree a.fl.on'), f = paperOf(a), first = f && pages.find(p => f.contains(p));
      lhead.hidden = !!a && (first ? first !== a : a.dataset.k !== pg + '#' + ids[0]);
      if (lsrc) lsrc.hidden = !!(a && a.closest('.fd.opt'));
    };
    headOnFirst(); addEventListener('hashchange', headOnFirst);
    const on = side.querySelector('.fl.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  });
})(typeof window !== 'undefined' ? window : globalThis);
