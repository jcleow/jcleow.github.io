/* Course switcher for the OMSCS visual notes, shared by every course.
 *
 * Turns the course name in the header breadcrumb ("OMSCS / DC") into a menu of every course, so a reader can jump
 * between courses from any page. Each entry opens that course's first lesson. Without JavaScript the course name
 * stays a plain link to the current course's first lesson. The menu ends with a link to the OMSCS index, which
 * replaces the "OMSCS /" part of the breadcrumb on narrow screens.
 *
 * Include on a page, after the clean-URL script that defines PAGE_EXT, with:
 *   <script defer src="../shared/notes-courses.js" data-course="dc"></script>
 * data-course marks the current course in the menu.
 * Adding a course: add it to COURSES here, in the same order as omscs/index.md.
 */
(function (root) {
  'use strict';

  /* ---------- pure logic, also exercised by _scripts/omscs_notes/notes_courses.test.mjs ---------- */

  const COURSES = [
    { id: 'aos', short: 'AOS', code: 'CS 6210', name: 'Advanced Operating Systems', first: 'l02' },
    { id: 'cn', short: 'CN', code: 'CS 6250', name: 'Computer Networks', first: 'm1' },
    { id: 'dc', short: 'DC', code: 'CS 7210', name: 'Distributed Computing', first: 'l01' },
    { id: 'nlp', short: 'NLP', code: 'CS 7650', name: 'Natural Language Processing', first: 'm01' },
  ];
  /* links are relative to a course folder, so they work from any lesson page, over http and from disk */
  const courseLinks = (current, ext) => COURSES.map(c => ({ ...c, href: `../${c.id}/${c.first}${ext}`, current: c.id === current }));

  root.NOTES_COURSES_CORE = { COURSES, courseLinks };

  /* ---------- page wiring ---------- */

  if (typeof document === 'undefined') return;
  const me = document.currentScript;
  const course = me ? me.dataset.course : '';

  function init() {
    const brand = document.querySelector('.top a.brand');
    if (!brand) return;
    const ext = typeof PAGE_EXT !== 'undefined' ? PAGE_EXT : (location.protocol === 'file:' ? '.html' : '');
    const links = courseLinks(course, ext);
    const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

    const wrap = document.createElement('div');
    wrap.className = 'crs';
    wrap.innerHTML =
      `<button class="brand crs-b" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="crs-m" title="Switch course">${esc(brand.textContent.trim())}` +
      '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<ul class="crs-m" id="crs-m" role="menu" aria-label="Courses" hidden>' +
      links.map(l => `<li role="none"><a role="menuitem" href="${esc(l.href)}"${l.current ? ' aria-current="page"' : ''}><b>${esc(l.short)}</b><span>${esc(l.code)} ${esc(l.name)}</span></a></li>`).join('') +
      '<li role="none" class="crs-all"><a role="menuitem" href="../">All OMSCS courses</a></li></ul>';
    brand.replaceWith(wrap);

    const btn = wrap.querySelector('.crs-b'), menu = wrap.querySelector('.crs-m'), items = [...menu.querySelectorAll('a')];
    const isOpen = () => !menu.hidden;
    /* keep the menu on screen: shift it left when it would run past the right edge of a narrow window */
    const fit = () => { menu.style.left = ''; const over = menu.getBoundingClientRect().right - (document.documentElement.clientWidth - 12); if (over > 0) menu.style.left = `${parseFloat(getComputedStyle(menu).left) - over}px`; };
    const open = focusAt => { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); fit(); if (focusAt != null) items[(focusAt + items.length) % items.length].focus(); };
    const close = refocus => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (refocus) btn.focus(); };

    btn.addEventListener('click', () => (isOpen() ? close(false) : open(null)));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); open(0); }
      if (e.key === 'ArrowUp') { e.preventDefault(); open(items.length - 1); }
    });
    menu.addEventListener('keydown', e => {
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
      if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
      if (e.key === 'Tab') close(false);
    });
    addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) close(true); });
    document.addEventListener('click', e => { if (isOpen() && !wrap.contains(e.target)) close(false); });
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
