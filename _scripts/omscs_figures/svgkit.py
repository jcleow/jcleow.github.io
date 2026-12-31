"""Tiny helpers that emit SVG using the .dia classes from omscs/shared/notes.css."""
import html
import math
import re

MATH = "KaTeX_Math, KaTeX_Main, 'Times New Roman', serif"
MONO = "'JetBrains Mono', monospace"


def esc(s):
    return html.escape(s, quote=False)


def _digits(s, math):
    """KaTeX_Math has no digits; set them upright in KaTeX_Main, as KaTeX does."""
    s = esc(s)
    return re.sub(r'[0-9]+(?:\.[0-9]+)?', lambda m: f'<tspan font-family="KaTeX_Main" font-style="normal">{m.group(0)}</tspan>', s) if math else s


def rich(s, size, math=False):
    """Text with _{sub} and ^{sup} written as tspans that shift and then restore the baseline."""
    parts, off, out = re.split(r'([_^]\{[^}]*\})', s), 0, []
    for p in parts:
        if not p:
            continue
        if p[0] in '_^' and p[1:2] == '{':
            want = round(size * 0.32) if p[0] == '_' else -round(size * 0.4)
            out.append(f'<tspan dy="{want - off}" font-size="{round(size * 0.72, 1)}">{_digits(p[2:-1], math)}</tspan>')
            off = want
        else:
            dy = f' dy="{-off}"' if off else ''
            out.append(f'<tspan{dy}>{_digits(p, math)}</tspan>' if dy else _digits(p, math))
            off = 0
    return ''.join(out)


def text(x, y, s, cls='t-n', size=13, anchor='middle', weight=None, math=False, mono=False, italic=None, rotate=None):
    a = [f'class="tx {cls}"', f'x="{x}"', f'y="{y}"', f'font-size="{size}"', f'text-anchor="{anchor}"', 'dominant-baseline="central"']
    if weight:
        a.append(f'font-weight="{weight}"')
    if math:
        a.append(f'font-family="{MATH}"')
        if italic is not False:
            a.append('font-style="italic"')
    elif mono:
        a.append(f'font-family="{MONO}"')
    if italic and not math:
        a.append('font-style="italic"')
    if rotate:
        a.append(f'transform="rotate({rotate} {x} {y})"')
    return f'<text {" ".join(a)}>{rich(s, size, math)}</text>'


def box(x, y, w, h, cls='b', rx=6, label=None, size=13, weight='600', math=False, tcls=None, dash=False):
    c = cls + (' d' if dash else '')
    r = f'<rect class="{c}" x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}"/>'
    if label is not None:
        if tcls:
            r += text(x + w / 2, y + h / 2, label, tcls, size, weight=weight, math=math)
        else:
            r += f'<text class="bt" x="{x + w / 2}" y="{y + h / 2}" font-size="{size}" text-anchor="middle" dominant-baseline="central"' + (f' font-weight="{weight}"' if weight else '') + (f' font-family="{MATH}" font-style="italic"' if math else '') + f'>{rich(label, size, math)}</text>'
    return r


def circle(cx, cy, r, cls='b', label=None, size=13, math=True):
    s = f'<circle class="{cls}" cx="{cx}" cy="{cy}" r="{r}"/>'
    if label:
        s += text(cx, cy, label, 't-n', size, math=math)
    return s


def line(x1, y1, x2, y2, cls='ln', w=1.4, dash=False):
    d = ' d' if dash else ''
    return f'<line class="{cls}{d}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke-width="{w}"/>'


def _head(x, y, ux, uy, size, fill):
    bx, by = x - ux * size, y - uy * size
    px, py = -uy * size * 0.45, ux * size * 0.45
    c = 'ah ' + fill if fill else 'ah'
    return f'<polygon class="{c}" points="{x:.1f},{y:.1f} {bx + px:.1f},{by + py:.1f} {bx - px:.1f},{by - py:.1f}"/>'


COLOR = {'n': ('ln s-n', 'f-n'), 'm': ('ln', ''), 'b': ('ln s-b', 'f-b'), 't': ('ln s-t', 'f-t'),
         'g': ('ln s-g', 'f-g'), 'r': ('ln s-r', 'f-r'), 'v': ('ln s-v', 'f-v')}


def arrow(pts, c='n', w=1.6, dash=False, head=7):
    """A polyline through pts that ends in an arrowhead."""
    sc, fc = COLOR[c]
    (x1, y1), (x2, y2) = pts[-2], pts[-1]
    L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    body = pts[:-1] + [(x2 - ux * head * 0.8, y2 - uy * head * 0.8)]
    d = ' d' if dash else ''
    p = ' '.join(f'{x:.1f},{y:.1f}' for x, y in body)
    return f'<polyline class="{sc}{d}" points="{p}" stroke-width="{w}" fill="none"/>' + _head(x2, y2, ux, uy, head, fc)


def curve(x1, y1, cx, cy, x2, y2, c='n', w=1.6, dash=False, head=7):
    """A quadratic curve from (x1,y1) to (x2,y2) that ends in an arrowhead."""
    sc, fc = COLOR[c]
    L = math.hypot(x2 - cx, y2 - cy)
    ux, uy = (x2 - cx) / L, (y2 - cy) / L
    ex, ey = x2 - ux * head * 0.8, y2 - uy * head * 0.8
    d = ' d' if dash else ''
    return (f'<path class="{sc}{d}" d="M{x1},{y1} Q{cx},{cy} {ex:.1f},{ey:.1f}" stroke-width="{w}" fill="none"/>'
            + _head(x2, y2, ux, uy, head, fc))


def path(points, c='b', w=2.2):
    sc = COLOR[c][0]
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in points)
    return f'<path class="{sc}" d="{d}" stroke-width="{w}" fill="none" stroke-linejoin="round"/>'


def dot(cx, cy, r=4, c='n'):
    f = COLOR[c][1]
    return f'<circle class="{"ah " + f if f else "ah"}" cx="{cx}" cy="{cy}" r="{r}"/>'


def cells(x, y, w, h, values, cls='b b-w', size=12.5, tcls='t-n', mono=True, hl=None, hlcls='b b-t', vertical=False):
    """A row (or column) of equal cells with a value in each."""
    out = []
    for i, v in enumerate(values):
        cx, cy = (x, y + i * h) if vertical else (x + i * w, y)
        out.append(f'<rect class="{hlcls if hl and i in hl else cls}" x="{cx}" y="{cy}" width="{w}" height="{h}" rx="0"/>')
        if v != '':
            out.append(text(cx + w / 2, cy + h / 2, v, tcls, size, mono=mono and v != '…'))
    return ''.join(out)


class Plot:
    """Maps data coordinates onto a pixel box and draws axes, ticks and curves."""

    def __init__(self, x, y, w, h, xr, yr):
        self.x, self.y, self.w, self.h, self.xr, self.yr = x, y, w, h, xr, yr

    def px(self, vx, vy):
        (a, b), (c, d) = self.xr, self.yr
        return self.x + (vx - a) / (b - a) * self.w, self.y + self.h - (vy - c) / (d - c) * self.h

    def axes(self, xticks=(), yticks=(), xlabel=None, ylabel=None, fmt=str, xticks_above=False):
        out = []
        x0, y0 = self.px(max(self.xr[0], 0) if self.xr[0] <= 0 <= self.xr[1] else self.xr[0], 0 if self.yr[0] <= 0 <= self.yr[1] else self.yr[0])
        out.append(line(self.x, y0, self.x + self.w, y0, 'ln s-n', 1.3))
        out.append(line(x0, self.y, x0, self.y + self.h, 'ln s-n', 1.3))
        for t in xticks:
            tx, _ = self.px(t, 0)
            out.append(line(tx, y0 - 3, tx, y0 + 3, 'ln s-n', 1.2))
            out.append(text(tx, y0 - 14 if xticks_above else y0 + 14, fmt(t), 't-m', 11))
        for t in yticks:
            _, ty = self.px(0, t)
            out.append(line(x0 - 3, ty, x0 + 3, ty, 'ln s-n', 1.2))
            out.append(text(x0 - 7, ty, fmt(t), 't-m', 11, anchor='end'))
        if xlabel:
            out.append(text(self.x + self.w, y0 - 12, xlabel, 't-m', 12, anchor='end', math=True))
        if ylabel:
            out.append(text(x0 + 8, self.y + 4, ylabel, 't-m', 12, anchor='start', math=True))
        return ''.join(out)

    def curve(self, f, a, b, c='b', n=160, w=2.2):
        pts = []
        for i in range(n + 1):
            vx = a + (b - a) * i / n
            vy = f(vx)
            vy = max(min(vy, self.yr[1]), self.yr[0])
            pts.append(self.px(vx, vy))
        return path(pts, c, w)


def layer(xs, y, r=15, labels=None, cls='b', size=13):
    """One row of network nodes; None in xs marks an ellipsis column."""
    out = []
    for i, x in enumerate(xs):
        if x is None:
            continue
        out.append(circle(x, y, r, cls, labels[i] if labels else None, size))
    return ''.join(out)


def dots(x, y, size=16):
    return text(x, y, '…', 't-n', size)


def connect(xa, ya, xb, yb, r=15, rb=None, cls='ln s-n', w=1.1, head=0):
    """Edges from every node in row a to every node in row b, from rim to rim. With head, each ends in an arrowhead."""
    rb = r if rb is None else rb
    out = []
    for a in xa:
        for b in xb:
            L = math.hypot(b - a, yb - ya)
            ux, uy = (b - a) / L, (yb - ya) / L
            x1, y1, x2, y2 = round(a + ux * r, 1), round(ya + uy * r, 1), round(b - ux * rb, 1), round(yb - uy * rb, 1)
            if head:
                body = (round(x2 - ux * head * 0.8, 1), round(y2 - uy * head * 0.8, 1))
                out.append(line(x1, y1, *body, cls, w) + _head(x2, y2, ux, uy, head, 'f-n'))
            else:
                out.append(line(x1, y1, x2, y2, cls, w))
    return ''.join(out)


def figure(key, w, h, aria, caption, body, minw=None):
    """Text never grows past 1.2 times its drawn size: the SVG stops widening at 1.2 times its viewBox width."""
    m = f' style="max-width:{round(w * 1.2)}px;margin:0 auto' + (f';min-width:{minw}px"' if minw else '"')
    return (f'<figure class="dia" data-fig="{key}"><div class="dw"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(aria)}"{m}>'
            f'{body}</svg></div><figcaption>{caption}</figcaption></figure>')


def collapsible(summary, fig):
    """A figure in a closed box under its summary, for an addendum that goes beyond the slide. build.py replaces it like a figure."""
    return f'<details class="xmp" data-figwrap><summary>{summary}</summary><div class="wkb">{fig}</div></details>'
