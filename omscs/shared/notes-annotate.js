/* Highlights and notes for the OMSCS visual notes, shared by every course.
 *
 * A highlight is saved as its text, the words just before and after it, and its position in its section,
 * following the W3C Web Annotation TextQuoteSelector and TextPositionSelector. When the page loads, each
 * highlight is found again by its text, so it survives edits elsewhere on the page and small edits inside it.
 * A highlight whose text can no longer be found is kept as an orphan instead of being dropped.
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

  root.NOTES_ANNOTATE_CORE = { CONTEXT, storeKey, buildText, describe, approxSearch, locate, hitTest };
  if (typeof document === 'undefined') return;
})(typeof window !== 'undefined' ? window : globalThis);
