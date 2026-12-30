/* Export of a reader's highlights, notes, stars and completed marks for the OMSCS visual notes, shared by every course.
 *
 * Everything a reader adds lives only in this browser's localStorage, one list per course. A button in the
 * header saves the current course's data as a file:
 *   - Markdown: highlights and notes grouped by lesson and section, with links back, and the starred papers;
 *   - JSON backup: the stored highlights, stars and completed marks, unchanged, for keeping or restoring.
 *
 * Include on a lesson page, after notes-sidebar.js, with:
 *   <script defer src="../shared/notes-export.js" data-course="dc"></script>
 * The page defines FLAT (every section in course order) and SITE_TITLE.
 */
(function (root) {
  'use strict';

  /* ---------- pure logic, also exercised by _scripts/omscs_notes/notes_export.test.mjs ---------- */

  const storeKeys = course => ({ hl: course + '-vn-hl', star: course + '-vn-star', done: course + '-vn-done' });
  const courseUrl = (site, course) => `${site}/omscs/${course}/`;

  /* highlights grouped by lesson and section in course order, each in reading order; sections and lessons
   * that no longer exist come last, under their lesson or their page name */
  function toMarkdown({ course, title, site, date, flat, highlights, stars }) {
    const out = [`# ${title}: my highlights and notes`, '', `Exported on ${date} from ${courseUrl(site, course)}`, ''];
    if (!highlights.length && !stars.length) return out.concat('You have no highlights or starred papers in this course yet.', '').join('\n');
    if (stars.length) out.push('## Starred papers', '', ...stars.map(s => `- ${s.name}`), '');
    const lessons = [...new Set(flat.map(x => x.l))];
    const pages = [...lessons.filter(l => highlights.some(h => h.page === l)), ...[...new Set(highlights.map(h => h.page))].filter(p => !lessons.includes(p))];
    for (const page of pages) {
      const mine = highlights.filter(h => h.page === page);
      const first = flat.find(x => x.l === page);
      out.push(`## ${first ? `${first.num} ${first.title}` : page}`, '');
      const secs = flat.filter(x => x.l === page);
      const groups = secs.map(x => [`${x.code} ${x.name}`, `${site}/omscs/${course}/${page}#${x.s || x.id}`, mine.filter(h => h.sec === x.id)]);
      groups.push(['Other sections', `${site}/omscs/${course}/${page}`, mine.filter(h => !secs.some(x => x.id === h.sec))]);
      for (const [name, link, list] of groups) {
        if (!list.length) continue;
        out.push(`### [${name}](${link})`, '');
        for (const h of [...list].sort((a, b) => a.start - b.start)) {
          out.push(`> ${h.exact}`, '');
          const note = (h.note || '').split('\n').map(line => line.replace(/\s+$/, '')).join('\n').trim();
          if (note) out.push(note, '');
        }
      }
    }
    return out.join('\n');
  }

  const toBackup = ({ course, site, exported, highlights, stars, done }) => ({
    format: 'omscs-visual-notes-backup', version: 1, course, site: courseUrl(site, course), exported, highlights, stars, done,
  });

  const fileName = (course, date, kind) => kind === 'json' ? `${course}-notes-backup-${date}.json` : `${course}-notes-${date}.md`;

  root.NOTES_EXPORT_CORE = { storeKeys, toMarkdown, toBackup, fileName };
  if (typeof document === 'undefined') return;

  /* ---------- the header button ---------- */

  const me = document.currentScript, course = me && me.dataset.course;
  if (!course) return;
  const KEYS = storeKeys(course);

  const style = document.createElement('style');
  style.textContent = `
.xpw{position:relative;flex:none;display:flex}
.xpt{display:inline-grid;place-items:center;min-height:34px;padding:5px 9px}
.xpt[aria-expanded="true"]{border-color:var(--ink)}
.xpm{position:absolute;right:0;top:calc(100% + 8px);z-index:80;box-sizing:border-box;width:296px;padding:6px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.06),0 14px 36px -8px rgba(0,0,0,.3);font:400 13px/1.4 Inter,system-ui,sans-serif}
.xpm[hidden]{display:none}
.xpm .xph{margin:6px 10px 6px;font-size:12px;font-weight:600;color:var(--mute)}
.xpm button{all:unset;box-sizing:border-box;display:grid;grid-template-columns:auto 1fr;column-gap:11px;align-items:center;width:100%;padding:8px 10px;border-radius:8px;cursor:pointer;color:var(--ink)}
.xpm button:hover{background:var(--card)}.xpm button:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}
.xpm button svg{grid-row:span 2;color:var(--mute)}
.xpm button b{font-size:13.5px;font-weight:600}
.xpm button small{color:var(--mute);font-size:12px}
.xpm .xpf{margin:4px 10px 6px;padding-top:8px;border-top:1px solid var(--line);color:var(--mute);font-size:12px}`;
  document.head.appendChild(style);

  const DOWN = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8.2M4.6 7l3.4 3.4L11.4 7M2.5 11.5v1.8c0 .4.3.7.7.7h9.6c.4 0 .7-.3.7-.7v-1.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DOC = '<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.5h6l3 3v9.3a.7.7 0 0 1-.7.7H3.5a.7.7 0 0 1-.7-.7V2.2c0-.4.3-.7.7-.7z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.5 1.5v3h3M5.2 8h5.6M5.2 10.4h5.6M5.2 12.8h3.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const BOX = '<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6l5.8 3.1v6.6L8 14.4l-5.8-3.1V4.7z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M2.4 4.8L8 7.8l5.6-3M8 7.8v6.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';

  addEventListener('DOMContentLoaded', () => {
    const tw = document.querySelector('header.top .tw');
    if (!tw) return;
    const wrap = document.createElement('span'); wrap.className = 'xpw';
    wrap.innerHTML = `<button class="xpt" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="xpm" aria-label="Export my notes" title="Export my notes">${DOWN}</button>
<div class="xpm" id="xpm" role="menu" aria-label="Export my notes" hidden><p class="xph">Export my notes</p>
<button type="button" role="menuitem" data-kind="md">${DOC}<b>Markdown</b><small>Highlights, notes and starred papers</small></button>
<button type="button" role="menuitem" data-kind="json">${BOX}<b>JSON backup</b><small>Everything, including your progress</small></button>
<p class="xpf">Your highlights, notes and progress live only in this browser.</p></div>`;
    tw.insertBefore(wrap, tw.querySelector('.thm'));
    const btn = wrap.querySelector('.xpt'), menu = wrap.querySelector('.xpm'), items = [...menu.querySelectorAll('[role=menuitem]')];

    const ld = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
    const flat = typeof FLAT !== 'undefined' ? FLAT : [];
    const title = typeof SITE_TITLE !== 'undefined' ? SITE_TITLE : course.toUpperCase();
    const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
    /* starred papers in sidebar order, named the way the sidebar shows them */
    function starred() {
      const keys = ld(KEYS.star), num = l => { const x = flat.find(f => f.l === l); return x ? x.num : l; };
      const out = [];
      document.querySelectorAll('#side .tree .fd[data-p], #side .tree .fd[data-l]').forEach(f => {
        const k = f.dataset.p || f.dataset.l; if (!keys.includes(k) || out.some(s => s.key === k)) return;
        const nm = f.querySelector(':scope > .fh .nm'), name = nm ? nm.textContent.trim().replace(/^\d+\.\s*/, '') : k;
        out.push({ key: k, name: f.dataset.p ? `${num(f.closest('.tree > .fd').dataset.l)} · ${name}` : `${num(k)} ${name}` });
      });
      keys.filter(k => !out.some(s => s.key === k)).forEach(k => out.push({ key: k, name: k }));
      return out;
    }
    function download(name, type, text) {
      const url = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    function exportAs(kind) {
      const date = today(), site = location.origin, highlights = ld(KEYS.hl);
      if (kind === 'json') download(fileName(course, date, 'json'), 'application/json', JSON.stringify(toBackup({ course, site, exported: new Date().toISOString(), highlights, stars: ld(KEYS.star), done: ld(KEYS.done) }), null, 2) + '\n');
      else download(fileName(course, date, 'md'), 'text/markdown', toMarkdown({ course, title, site, date, flat, highlights, stars: starred() }));
    }

    const setOpen = o => { menu.hidden = !o; btn.setAttribute('aria-expanded', o); if (o) items[0].focus(); };
    btn.addEventListener('click', () => setOpen(menu.hidden));
    items.forEach(b => b.addEventListener('click', () => { exportAs(b.dataset.kind); setOpen(false); btn.focus(); }));
    menu.addEventListener('keydown', e => {
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); } });
    document.addEventListener('mousedown', e => { if (!menu.hidden && !wrap.contains(e.target)) setOpen(false); });
  });
})(typeof window !== 'undefined' ? window : globalThis);
