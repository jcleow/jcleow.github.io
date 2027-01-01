"""M03 Classification: figures redrawn from the lecture slides, keyed by the subsection they follow."""
import math
from svgkit import *

F = {}

# Language generation
b = text(150, 115, 'Once upon a', 't-n', 18, anchor='middle')
b += line(222, 124, 292, 124, 'ln s-n', 1.6)
words = ['a', 'aardvark', '…', 'day', '…', 'time', '…', 'zoology']
b += text(470, 16, 'every word in the vocabulary is a class', 't-m', 12, anchor='middle')
for i, wd in enumerate(words):
    y = 40 + i * 25
    b += text(430, y, wd, 't-n', 14, anchor='start')
    if wd != '…':
        b += arrow([(300, 118), (420, y)], 'm', 1.1, head=6)
F['introduction-to-classification/language-generation'] = figure('gen', 600, 236, 'Once upon a blank: every word in the vocabulary, from a and aardvark through day and time to zoology, is a candidate label for the blank.',
               'Sentence completion as classification: each word in the vocabulary is a candidate label for the blank.', b, 460)

# Word frequency instead of presence
rows = [('acting', 1, 1), ('the', 1, 2), ('was', 1, 2), ('great', 1, 1), ('good', 1, 1), ('fabulous', 0, 0), ('horrible', 0, 0), ('so', 1, 1)]
big = [('not,so', 1, 1), ('so,so', 0, 0)]
b = text(310, 18, 'x = "The acting was great, but the plot was not so good"', 't-t', 13.5, weight='600')
X0, CW, RH = 150, 120, 23
b += text(X0 + CW * 1.5, 48, 'word presence', 't-m', 12, weight='700')
b += text(X0 + CW * 2.5, 48, 'word frequency', 't-m', 12, weight='700')
y = 62
for title, rs in (('Unigrams', rows), ('Bigrams', big)):
    b += text(X0 - 10, y + 11, title, 't-m', 12, anchor='end', weight='700')
    for name, p, f in rs:
        b += box(X0, y, CW, RH, 'b b-w', 0)
        b += text(X0 + CW / 2, y + RH / 2, f'ϕ_{{{name}}}', 't-n', 14, math=True)
        b += box(X0 + CW, y, CW, RH, 'b b-w', 0) + text(X0 + CW * 1.5, y + RH / 2, str(p), 't-n', 13, mono=True)
        hl = p != f
        b += box(X0 + CW * 2, y, CW, RH, 'b b-t' if hl else 'b b-w', 0) + text(X0 + CW * 2.5, y + RH / 2, str(f), 't-t' if hl else 't-n', 13, mono=True, weight='700' if hl else None)
        y += RH
    y += 14
F['bag-of-words/word-frequency-instead-of-presence'] = figure('bow', 620, y + 4, 'Bag-of-words features for "The acting was great, but the plot was not so good". With word presence every unigram in the sentence is 1. With word frequency the and was become 2, because each appears twice. The bigram not,so is 1 and so,so is 0 either way.',
               'The same sentence as word-presence and word-frequency features. Only <i>the</i> and <i>was</i> change, because they appear twice.', b, 520)

# Feature vectors as points in space
b = text(18, 22, 'ϕ(x) ∈ ', 't-n', 15, anchor='start', math=True) + text(64, 22, 'ℝ^{d}', 't-n', 15, anchor='start', math=True, italic=False)
b += cells(110, 8, 52, 28, ['1', '2', '2', '1', '1', '0', '0', '1', '…', '0'])
O = (180, 260)
b += arrow([O, (180, 70)], 'n', 1.6) + text(172, 70, 'great', 't-m', 12, anchor='end')
b += arrow([(158, 270), (520, 200)], 'n', 1.6) + text(526, 196, 'the', 't-m', 12, anchor='start')
b += arrow([(150, 260), (560, 260)], 'n', 1.6) + text(560, 278, 'good', 't-m', 12, anchor='end')
b += arrow([O, (232, 96)], 't', 2) + dot(234, 92, 4.5, 't')
b += text(246, 90, 'x = "The acting was great, but the plot was not so good"', 't-t', 12.5, anchor='start')
b += arrow([O, (330, 160)], 'g', 2) + dot(333, 158, 4.5, 'g')
b += text(345, 152, 'x = "The great Wilford Brimley carried the show"', 't-g', 12.5, anchor='start')
F['bag-of-words/feature-vectors-as-points-in-space'] = figure('vec', 720, 290, 'A feature vector phi of x in R to the d is a row of numbers, 1 2 2 1 1 0 0 1 … 0. Each input is a point in d-dimensional space; drawn with three axes, great, the and good, the two example sentences are two different vectors.',
                'A feature vector, and two documents as points in feature space, drawn with three of the dimensions.', b, 600)

# Labels as latent causes of words
def emits(cx, top, label, kids, cls, tcls):
    s = box(cx - 70, top, 140, 34, cls, 17, label, 13)
    xs = [cx - 140, cx - 46, cx + 46, cx + 140]
    for i, (x, k) in enumerate(zip(xs, kids)):
        if k == '…':
            s += dots(x, top + 115)
            continue
        s += arrow([(cx, top + 34), (x, top + 98)], tcls, 1.4)
        s += box(x - 42, top + 100, 84, 30, cls, 15, k, 13, math=k.startswith('ϕ'))
    return s
b = text(200, 16, 'in general', 't-m', 12, weight='700') + text(600, 16, 'sentiment example', 't-m', 12, weight='700')
b += emits(200, 32, 'Label', ['feature_{1}', 'feature_{2}', '…', 'feature_{d}'], 'b b-b', 'b')
b += emits(600, 32, 'Sentiment (+, −)', ['ϕ_{the}', 'ϕ_{great}', '…', 'ϕ_{horrible}'], 'b b-t', 't')
F['bayesian-classification-part-1/labels-as-latent-causes-of-words'] = figure('nbg', 800, 172, 'The label is a latent variable that emits the features. In general a Label node points to feature 1, feature 2, up to feature d. In the sentiment example a Sentiment node with values plus and minus points to phi the, phi great, up to phi horrible.',
                'The label as a hidden cause: it emits the word features we observe. Bayesian classification reasons backwards from the features to the label.', b, 640)

# Small numbers: shift to the log scale
P = Plot(70, 20, 440, 230, (0, 2), (-2.2, 0.8))
b = P.axes([0.5, 1, 1.5, 2], [-2, -1.5, -1, -0.5, 0.5], 'x', 'y = log(x)', lambda t: f'{t:g}'.replace('-', '−'))
b += P.curve(math.log, 0.105, 2, 'b')
x1, y1 = P.px(1, 0)
b += dot(x1, y1, 5, 'g') + text(x1 + 12, y1 + 18, 'log(1) = 0', 't-g', 12.5, anchor='start', weight='600')
xa, ya = P.px(0.13, -1.75)
b += arrow([(xa, ya), (xa, 252)], 'r', 1.6) + text(xa + 12, 236, 'log(0) = −∞', 't-r', 12.5, anchor='start', weight='600')
F['log-probabilities-and-smoothing/small-numbers-shift-to-the-log-scale'] = figure('logx', 560, 270, 'The curve y equals log of x for x from 0 to 2. It passes through 0 at x equals 1, so log of 1 is 0, and falls towards minus infinity as x approaches 0.',
                'On the log scale, probabilities in [0, 1] become numbers in (−∞, 0]: 1 maps to 0, and values near 0 head towards −∞ instead of underflowing.', b, 460)

# From scores to probabilities: the sigmoid
sig = lambda v: 1 / (1 + math.exp(-v))
P = Plot(60, 20, 380, 200, (-10, 10), (0, 1.05))
b = P.axes([-10, -5, 5, 10], [0.5, 1], 'x', 'σ(x)', lambda t: f'{t:g}'.replace('-', '−'))
b += P.curve(sig, -10, 10, 'b')
xm, ym = P.px(0, 0.5)
b += dot(xm, ym, 4.5, 'b')
b += text(530, 100, 'σ(x) =', 't-n', 16, anchor='end', math=True)
b += text(580, 88, '1', 't-n', 16, math=True) + line(540, 101, 620, 101, 'ln s-n', 1.2) + text(580, 116, '1 + e^{−x}', 't-n', 16, math=True)
F['binary-logistic-regression-part-2/from-scores-to-probabilities-the-sigmoid'] = figure('sig', 640, 250, 'The sigmoid function sigma of x equals 1 over 1 plus e to the minus x, plotted for x from minus 10 to 10. It rises from 0 to 1 and passes through 0.5 at x equals 0.',
                'The sigmoid squashes any score into a probability between 0 and 1.', b, 520)

# Negative labels and the general form
P = Plot(60, 64, 440, 200, (-10, 10), (0, 1.05))
b = P.axes([-10, -5, 5, 10], [0.5, 1], 'score(x; θ)', None, lambda t: f'{t:g}'.replace('-', '−'))
b += P.curve(sig, -10, 10, 't') + P.curve(lambda v: sig(-v), -10, 10, 'r')
b += line(70, 16, 96, 16, 'ln s-t', 2.4) + text(104, 16, 'P(Y = +1 | X = x; θ) = σ(score)', 't-t', 12.5, anchor='start', math=True)
b += line(70, 38, 96, 38, 'ln s-r', 2.4) + text(104, 38, 'P(Y = −1 | X = x; θ) = σ(−score)', 't-r', 12.5, anchor='start', math=True)
F['binary-logistic-regression-part-2/negative-labels-and-the-general-form'] = figure('sig2', 560, 290, 'Two sigmoid curves against the score. The probability of label plus 1, sigma of the score, rises with the score. The probability of label minus 1, sigma of minus the score, falls. They cross at 0.5 when the score is 0.',
                'One equation covers both labels: \\(P(Y = y \\mid X = x; \\theta) = \\sigma(y \\cdot \\mathrm{score}(x; \\theta))\\). Flipping the sign of the score mirrors the curve.', b, 480)

# Log space and negative log loss
def panel(x, f, yr, yt, lab, ylab, note, c, above):
    P = Plot(x, 56, 260, 180, (0, 1.05), yr)
    s = P.axes([0.5, 1], yt, None, None, lambda t: f'{t:g}'.replace('-', '−'), xticks_above=above)
    s += P.curve(f, 0.02, 1, c)
    px, py = P.px(1, 0)
    s += dot(px, py, 5, c)
    s += text(x + 268, py, 'P', 't-m', 13, anchor='start', math=True)
    s += text(x - 34, 56 + 90, ylab, 't-m', 12, math=True, rotate=-90)
    s += text(x + 130, 12, lab, 't-' + c, 14, weight='700', math=True)
    s += text(x + 130, 32, note, 't-m', 12)
    return s
b = panel(50, math.log, (-4, 0.3), [-4, -2], 'log P', 'log P', 'a correct prediction reaches the maximum, 0, at P = 1', 'b', True)
b += panel(410, lambda p: -math.log(p), (0, 4.3), [2, 4], '−log P', 'loss = −log P', 'a correct prediction means zero loss', 'r', False)
F['parameter-learning/log-space-and-negative-log-loss'] = figure('nll', 720, 256, 'Two panels. The x-axis of each is P, the probability the model gives the correct label, from 0 to 1. Left: the y-axis is log P, which rises to its maximum of 0 at P equals 1. Right: the y-axis is the loss, minus log P, which falls to 0 at P equals 1 and grows without bound as P approaches 0.',
                'Both x-axes are \\(P = P(Y = y_i \\mid X = x_i; \\theta)\\), the probability of the correct label. Taking the log turns "maximize the probability" into "reach 0 from below". Negating it gives a loss that is 0 for a correct prediction and grows the more wrong the parameters are.', b, 600)

# Binary logistic regression as a 1-layer neural network
xs = [210, 290, 370, None, 530]
b = text(370, 14, 'loss', 't-n', 13) + arrow([(370, 46), (370, 24)], 'n', 1.4)
b += box(320, 48, 100, 30, 'b b-w', 15, 'loss Fn', 13)
b += arrow([(370, 104), (370, 80)], 'n', 1.4) + text(370, 116, 'ŷ_{i}', 't-n', 15, math=True)
b += arrow([(370, 148), (370, 128)], 'n', 1.4)
b += circle(370, 170, 20, 'b', 'σ', 16)
b += text(398, 162, 'head', 't-b', 12.5, anchor='start', weight='700') + text(398, 178, 'one output', 't-m', 11.5, anchor='start')
b += connect([x for x in xs if x], 250, [370], 170, 17, 20, 'ln s-n', 1.4, head=5)
for x, t in ((236, 'θ_{1}'), (306, 'θ_{2}'), (350, 'θ_{3}'), (490, 'θ_{d}')):
    b += text(x, 212, t, 't-n', 13.5, math=True)
b += layer([x for x in xs if x], 250, 17) + dots(450, 252)
for i, x in enumerate(xs):
    if x:
        b += arrow([(x, 288), (x, 270)], 'n', 1.3) + text(x, 300, f'ϕ_{{{["1", "2", "3", "", "d"][i]}}}', 't-n', 15, math=True)
        b += arrow([(x, 336), (x, 314)], 'b', 1.4)
b += cells(170, 336, 80, 28, ['1', '1', '0', '…', '1'], tcls='t-b')
b += text(158, 350, 'x_{i}', 't-b', 15, anchor='end', math=True)
b += cells(170, 372, 80, 28, ['0'], tcls='t-r')
b += text(158, 386, 'y_{i}', 't-r', 15, anchor='end', math=True)
b += arrow([(134, 386), (110, 386), (110, 63), (320, 63)], 'r', 1.4)
for tx, ty in ((236, 200), (490, 200)):
    b += curve(392, 18, 600 if tx > 400 else 560, 90, tx + (12 if tx > 400 else 20), ty - 6, 'r', 1.3, dash=True)
F['parameter-learning-with-neural-networks/binary-logistic-regression-as-a-1-layer-neural-network'] = figure('bnet', 640, 410, 'Binary logistic regression as a one-layer neural network. Input x i is a row of feature values 1 1 0 … 1 feeding phi 1 to phi d. Each feature node connects to a single sigma head with weight theta 1 to theta d. The head outputs y hat i, which goes with the target y i, here 0, into the loss function. Dashed arrows run from the loss back to the weights.',
                'A 1-layer network with a sigmoid head. The target \\(y_i\\) is now 0 or 1 instead of −1 or +1, and the loss flows back to adjust each \\(\\theta\\) (dashed).', b, 540)

# Forward pass and batch loss
b = ''
MX, MY, CWm, RHm = 90, 30, 46, 22
for j, h in enumerate(['ϕ_{1}', 'ϕ_{2}', 'ϕ_{3}', '…', 'ϕ_{d}']):
    b += text(MX + CWm * j + CWm / 2, MY - 12, h, 't-n', 13, math=h != '…')
for i, r in enumerate(['x_{bm}', 'x_{bm+1}', 'x_{bm+2}', '…', 'x_{bm+m}']):
    b += text(MX - 8, MY + RHm * i + RHm / 2, r, 't-n', 12.5, anchor='end', math=r != '…')
    b += cells(MX, MY + RHm * i, CWm, RHm, [''] * 5)
b += text(MX + CWm * 2.5, MY + RHm * 5 + 16, 'batch_xs: m documents × d features', 't-m', 11.5)
b += arrow([(MX + CWm * 5 + 8, 85), (MX + CWm * 5 + 46, 85)], 'n', 1.8)
b += box(372, 66, 64, 38, 'b b-s', 19, 'NN', 14)
b += arrow([(440, 85), (478, 85)], 'n', 1.8)
b += cells(484, 30, 22, 22, [''] * 5, vertical=True) + text(495, 18, 'ŷs', 't-n', 13, math=True)
b += arrow([(510, 85), (546, 85)], 'n', 1.8)
b += box(550, 70, 60, 30, 'b b-v', 6, 'loss', 13)
b += arrow([(646, 85), (614, 85)], 'n', 1.8)
b += cells(650, 30, 22, 22, [''] * 5, vertical=True) + text(661, 18, 'batch_ys', 't-n', 12.5)
b += arrow([(580, 102), (580, 140)], 'n', 1.8)
b += cells(569, 146, 22, 22, [''] * 5, hlcls='b b-v', hl=range(5), vertical=True)
b += text(560, 201, 'loss per document', 't-m', 11.5, anchor='end')
b += arrow([(596, 201), (630, 201)], 'n', 1.8)
b += box(634, 186, 50, 30, 'b b-s', 6, 'sum', 13)
b += arrow([(688, 201), (716, 201)], 'n', 1.8)
b += box(720, 190, 22, 22, 'b b-v', 0) + text(731, 230, 'L', 't-n', 14, math=True)
F['training/forward-pass-and-batch-loss'] = figure('batch', 760, 262, 'The forward pass on one batch. The batch is a matrix with rows x bm to x bm plus m and columns phi 1 to phi d. The network turns it into a column of m predictions, y hats. The loss compares them with the batch labels, giving one loss per document, and these are summed into the single batch loss L.',
                'One batch through the network: \\(m\\) rows in, \\(m\\) predictions out, one loss per document, summed into a single loss \\(L\\) for the batch.', b, 640)

# Parameter update and the learning rate
P = Plot(60, 20, 420, 220, (-20, 20), (0, 260))
b = P.axes([-10, 10], [], 'θ', 'L', lambda t: f'{t:g}'.replace('-', '−'))
f = lambda t: 0.6 * (t + 5) ** 2 + 10
b += P.curve(f, -20, 15, 'b')
t0 = 10
x0, y0 = P.px(t0, f(t0))
slope = 1.2 * (t0 + 5)
ta, tb = 3, 15.5
b += path([P.px(ta, f(t0) + slope * (ta - t0)), P.px(tb, f(t0) + slope * (tb - t0))], 'r', 1.8)
b += dot(x0, y0, 5, 'n')
xmn, ymn = P.px(-5, 10)
b += dot(xmn, ymn, 4, 'g') + text(xmn, ymn + 16, 'best θ', 't-g', 11.5)
xb, yb = P.px(t0, 0)
b += line(x0, y0, x0, yb, 'ln', 1, dash=True)
b += arrow([(x0, yb - 14), (P.px(3, 0)[0], yb - 14)], 'g', 2)
b += text(x0 + 10, y0 + 4, 'slope ∂L/∂θ', 't-r', 12.5, anchor='start', math=True)
b += text(255, 34, 'θ = θ − α ∂L/∂θ', 't-n', 15, anchor='end', math=True)
b += text(255, 56, 'α: learning rate, the step size', 't-m', 12, anchor='end')
F['training/parameter-update-and-the-learning-rate'] = figure('gd', 540, 262, 'A U-shaped loss curve L against a parameter theta. At the current theta the tangent line shows the slope dL by d theta. The update theta minus alpha times the slope moves theta downhill towards the value with the lowest loss.',
                'A gradient step: move \\(\\theta\\) against the slope of the loss, by an amount scaled by the learning rate \\(\\alpha\\). Steeper slope, bigger step.', b, 460)

# Recap and the multi-label problem
xs = [90, 170, 250, 410]
b = circle(250, 40, 18, 'b') + text(278, 34, 'one sigmoid head: +1 or 0', 't-m', 12, anchor='start')
b += arrow([(250, 22), (250, 4)], 'n', 1.3)
b += connect(xs, 150, [250], 40, 16, 18, 'ln s-n', 1.4, head=5)
for x, t in ((150, 92), (198, 98), (236, 104), (342, 92)):
    b += text(x, t, {150: 'θ_{1}', 198: 'θ_{2}', 236: 'θ_{3}', 342: 'θ_{d}'}[x], 't-n', 13, math=True)
b += layer(xs, 150, 16) + dots(330, 152)
for x, l in zip(xs, ['1', '2', '3', 'd']):
    b += arrow([(x, 186), (x, 167)], 'n', 1.3) + text(x, 200, f'ϕ_{{{l}}}', 't-n', 14, math=True)
b += box(470, 20, 150, 56, 'b b-w', 4)
b += text(545, 36, 'ϕ_{clumsy}(x) = 1', 't-n', 13.5, math=True) + text(545, 60, 'ϕ_{mission}(x) = 0', 't-n', 13.5, math=True)
F['multinomial-logistic-classification/recap-and-the-multi-label-problem'] = figure('head1', 640, 216, 'Binary logistic regression has a single output head fed by phi 1 to phi d through weights theta 1 to theta d. It can only separate two labels, plus 1 and 0, since the sigmoid outputs a value between 0 and 1. Example feature values: phi clumsy of x equals 1, phi mission of x equals 0.',
                'Binary classification has one output head, so it can only tell two labels apart.', b, 520)

# One head per label
xs = [100, 190, 280, 460]
b = ''
b += connect(xs, 170, xs, 60, 16, 16, 'ln s-n', 1.1, head=5)
b += layer(xs, 60, 16) + layer(xs, 170, 16) + dots(370, 62) + dots(370, 172)
b += text(76, 52, 'heads', 't-b', 12.5, anchor='end', weight='700') + text(76, 68, 'one per label', 't-m', 11.5, anchor='end') + text(76, 162, 'features', 't-t', 12.5, anchor='end', weight='700') + text(76, 178, 'from the text', 't-m', 11.5, anchor='end')
for x, l in zip(xs, ['1', '2', '3', 'k']):
    b += text(x, 24, f'ŷ_{{{l}}}', 't-n', 14, math=True) + arrow([(x, 44), (x, 34)], 'n', 1.3)
for x, l in zip(xs, ['1', '2', '3', 'd']):
    b += arrow([(x, 206), (x, 187)], 'n', 1.3) + text(x, 220, f'ϕ_{{{l}}}', 't-n', 14, math=True)
b += text(66, 140, 'θ_{11}', 't-n', 13, math=True, anchor='end') + text(494, 140, 'θ_{dk}', 't-n', 13, math=True, anchor='start')
F['multinomial-logistic-classification/one-head-per-label'] = figure('headk', 560, 236, 'A one-layer network with k output heads, y hat 1 to y hat k. Every feature phi 1 to phi d connects to every head, with weights theta 11 to theta dk.',
                'One head per label: every feature connects to every head, so there are many more weights, \\(\\theta_{11} \\ldots \\theta_{dk}\\).', b, 460)

# One head per label, worked through (not from the lecture): the review "good good movie"
cx, BW = [270, 430, 590], 130
def node(x, y, h, cls, top, sub, tcls):
    return box(x - BW / 2, y, BW, h, cls, 8) + text(x, y + h / 2 - (9 if sub else 0), top, 't-n', 14, weight='600') + (text(x, y + h / 2 + 11, sub, tcls, 12) if sub else '')
def row(y, name, note):
    return text(24, y - 8, name, 't-n', 13, anchor='start', weight='700') + text(24, y + 10, note, 't-m', 12, anchor='start')
w = ''
w += row(42, 'Predictions (ŷ)', 'one per label') + row(166, 'Heads', 'one per label')
w += row(250, 'Weights (θ)', 'one per arrow') + row(332, 'Features (ϕ)', 'counted from the text')
for x, p in zip(cx, ['98.2%', '1.8%', '0.03%']):
    w += node(x, 20, 44, 'b b-v', p, None, 't-v') + arrow([(x, 86), (x, 68)], 'n', 1.3)
w += box(cx[0] - BW / 2, 88, cx[2] - cx[0] + BW, 30, 'b b-w', 6, 'softmax', 13)
for x, nm, sc in zip(cx, ['Positive', 'Neutral', 'Negative'], ['4', '0', '−4']):
    w += arrow([(x, 140), (x, 122)], 'n', 1.3) + node(x, 142, 50, 'b b-v', nm, f'score = {sc}', 't-v')
for i, xs in enumerate(cx):
    for j, xh in enumerate(cx):
        w += arrow([(xs + (j - 1) * 14, 304), (xh + (i - 1) * 14, 196)], 'm' if i != j else 'n', 1.1 if i != j else 1.5, head=6)
w += text(cx[0] - 22, 262, 'θ_{11} = 2', 't-n', 12.5, anchor='end', math=True) + text(cx[2] + 22, 262, 'θ_{33} = 0', 't-n', 12.5, anchor='start', math=True)
for x, ph, word, n in zip(cx, ['1', '2', '3'], ['good', 'bad', 'movie'], ['2', '0', '1']):
    w += node(x, 306, 52, 'b b-t', f'ϕ_{{{ph}}}: "{word}"', f'count = {n}', 't-t')
worked = figure('headkx', 680, 372, 'A worked example of one head per label for the review good good movie. Three features count words in the text: phi 1 good is 2, phi 2 bad is 0, phi 3 movie is 1. Every feature feeds every head through its own weight, for example theta 11 equals 2 and theta 33 equals 0. The heads Positive, Neutral and Negative score 4, 0 and minus 4. A softmax turns the scores into predictions of 98.2 percent, 1.8 percent and 0.03 percent.',
                'The review "good good movie". Teal boxes are what you observe in the text; blue boxes are what the model predicts. With made-up weights for "good", "bad" and "movie" of 2, −2, 0 for Positive, 0, 0, 0 for Neutral and −2, 2, 0 for Negative, the Positive head scores \\(2 \\cdot 2 + 0 \\cdot (-2) + 1 \\cdot 0 = 4\\). "movie" gets weight 0 in every head, since it appears in every kind of review. A real model learns the weights by minimizing the loss.', w, 560)
F['multinomial-logistic-classification/one-head-per-label'] += '\n' + collapsible('Worked example (not from the lecture): one head per label with real numbers', worked)

# Input-output features
labels, feats = ['scifi', 'comedy', 'horror', 'drama'], ['clumsy', 'mission']
vals = {('scifi', 'clumsy'): 1, ('comedy', 'clumsy'): 1, ('horror', 'mission'): 1}
X0, Y0, CW, RH = 220, 50, 110, 30
b = text(X0 + CW, 14, 'f_{ℓ,ϕ}(x) for document x', 't-n', 14, math=True)
b += text(X0 + CW, 36, 'features ϕ (d of them)', 't-b', 11.5, weight='700')
b += text(60, Y0 + 26 + RH * 2 - 8, 'labels ℓ', 't-g', 11.5, weight='700')
b += text(60, Y0 + 26 + RH * 2 + 8, '(k of them)', 't-g', 11.5)
for i, lb in enumerate(labels):
    b += text(X0 - 8, Y0 + 26 + RH * i + RH / 2, lb, 't-g', 13, anchor='end')
    for j, ft in enumerate(feats):
        v = vals.get((lb, ft), 0)
        b += box(X0 + CW * j, Y0 + 26 + RH * i, CW, RH, 'b b-t' if v else 'b b-w', 0)
        b += text(X0 + CW * j + CW / 2, Y0 + 26 + RH * i + RH / 2, str(v), 't-t' if v else 't-m', 13, mono=True, weight='700' if v else None)
for j, ft in enumerate(feats):
    b += text(X0 + CW * j + CW / 2, Y0 + 13, ft, 't-b', 13)
F['multinomial-logistic-classification/input-output-features'] = figure('iof', 460, 206, 'Input-output features for a document x, as a grid of labels by features. For labels scifi, comedy, horror and drama and features clumsy and mission: scifi clumsy 1, scifi mission 0, comedy clumsy 1, comedy mission 0, horror clumsy 0, horror mission 1, drama clumsy 0, drama mission 0.',
                'Input-output features pair every label with every feature, giving \\(k \\times d\\) of them. The values are the slide\'s example.', b, 340)

# Why softmax works: a PyTorch example
rows = [('x', ['0', '1', '-4', '2', '7']),
        ('x.exp()', ['1.0', '2.7183', '0.018316', '7.3891', '1096.6']),
        ('x.exp()/(x.exp().sum())', ['0.00090272', '0.0024539', '0.000016534', '0.0066703', '0.98996']),
        ('log_softmax(x)', ['-7.0101', '-6.0101', '-11.010', '-5.0101', '-0.010094'])]
X0, CW, RH = 200, 108, 30
b = ''
for j in range(5):
    b += text(X0 + CW * j + CW / 2, 14, f'index {j}', 't-m', 11.5)
for i, (name, vs) in enumerate(rows):
    y = 26 + i * (RH + 10)
    b += text(X0 - 10, y + RH / 2, name, 't-n', 12, anchor='end', mono=True)
    b += cells(X0, y, CW, RH, [v.replace('-', '−') for v in vs], size=12, hl={4}, hlcls='b b-g')
b += text(X0 + CW * 4.5, 26 + 4 * (RH + 10) + 8, 'x.argmax() = 4', 't-g', 12, mono=True, weight='700')
F['softmax/why-softmax-works-a-pytorch-example'] = figure('smx', 750, 200, 'Softmax worked through in PyTorch for x equal to 0, 1, minus 4, 2, 7. x.exp() gives 1.0, 2.7183, 0.018316, 7.3891, 1096.6. Dividing by the sum gives 0.00090272, 0.0024539, 0.000016534, 0.0066703, 0.98996. log_softmax gives minus 7.0101, minus 6.0101, minus 11.010, minus 5.0101, minus 0.010094. Index 4, the argmax, gets nearly all the probability.',
                'Softmax as a "soft" argmax: exponentiating makes the largest score dominate, so after normalizing almost all of the probability sits at index 4.', b, 680)


# The neural network, and CrossEntropyLoss
def multinet(ce=False):
    xs = [130, 210, 290, 450]
    s = text(290, 14, 'loss', 't-n', 13) + arrow([(290, 44), (290, 24)], 'n', 1.4)
    s += box(240, 46, 100, 30, 'b b-w', 15, 'Loss Fn', 13)
    s += arrow([(290, 102), (290, 78)], 'n', 1.4)
    s += box(250, 104, 80, 30, 'b b-w', 15, 'Log', 13)
    s += arrow([(290, 160), (290, 136)], 'n', 1.4)
    if not ce:
        s += text(290, 172, 'ŷ_{i}', 't-b', 15, math=True) + text(312, 172, '(vector of scores)', 't-b', 12, anchor='start')
        s += arrow([(290, 196), (290, 184)], 'n', 1.4)
    s += box(100, 198, 380, 30, 'b b-w', 6, 'softmax', 13)
    for x in xs:
        s += arrow([(x, 250), (x, 230)], 'n', 1.3)
    s += connect(xs, 346, xs, 268, 16, 16, 'ln s-n', 1.0, head=5)
    s += layer(xs, 268, 16) + layer(xs, 346, 16) + dots(370, 270) + dots(370, 348)
    s += text(474, 260, 'heads', 't-b', 12.5, anchor='start', weight='700') + text(474, 276, 'one per label', 't-m', 11.5, anchor='start') + text(474, 338, 'features', 't-t', 12.5, anchor='start', weight='700') + text(474, 354, 'from the text', 't-m', 11.5, anchor='start')
    s += text(96, 306, 'θ_{11}', 't-n', 13, anchor='end', math=True) + text(484, 306, 'θ_{dk}', 't-n', 13, anchor='start', math=True)
    for x, l in zip(xs, ['1', '2', '3', 'd']):
        s += arrow([(x, 380), (x, 364)], 'n', 1.3) + text(x, 392, f'ϕ_{{{l}}}', 't-n', 14, math=True)
        s += line(x, 430, x, 414, 'ln s-b', 1.4) + _up(x, 412)
    s += line(60, 430, 450, 430, 'ln s-b', 1.4) + text(50, 430, 'x_{i}', 't-b', 15, anchor='end', math=True)
    s += text(150, 61, 'y_{i}', 't-r', 15, anchor='end', math=True) + arrow([(156, 61), (238, 61)], 'r', 1.4)
    if ce:
        s += box(84, 36, 412, 200, 'z z-t', 14) + text(500, 40, 'CrossEntropyLoss', 't-t', 13, anchor='start', weight='700')
        s += text(500, 58, '= Softmax + Log + NLLLoss', 't-t', 12, anchor='start')
    return s


def _up(x, y):
    return f'<polygon class="ah f-b" points="{x},{y - 6} {x - 3.5},{y + 1} {x + 3.5},{y + 1}"/>'


F['multinomial-logistic-classification-parameter-learning/the-neural-network'] = figure('mnet', 580, 446, 'Multinomial logistic regression as a one-layer network. Input x i feeds features phi 1 to phi d, fully connected to k heads with weights theta 11 to theta dk. A softmax layer turns the heads into y hat i, the vector of scores. A Log layer follows, then the loss function, which also takes the target y i, and outputs the loss.',
                'One head per label, then softmax, then log, then the loss against the one-hot target \\(y_i\\).', multinet(), 480)
F['multinomial-logistic-classification-neural-net-training/crossentropyloss'] = figure('ce', 700, 446, 'The same network with the softmax, Log and Loss Fn layers grouped into one box labelled CrossEntropyLoss, equal to Softmax plus Log plus NLLLoss.',
                'Most APIs bundle the top three layers into one CrossEntropyLoss module.', multinet(True), 560)

# Negative log-likelihood loss
X0, CW, RH = 200, 100, 30
pred = ['-7.0101', '-6.0101', '-11.010', '-5.0101', '-0.010094']
b = ''
rowsy = [16, 76, 136]
names = ['predicted log scores', 'target values', 'multiplied together']
vals = [pred, ['0', '1', '0', '0', '0'], ['0.0', '-6.0101', '0.0', '0.0', '0.0']]
for y, nm, vs in zip(rowsy, names, vals):
    b += text(X0 - 12, y + RH / 2, nm, 't-n', 12.5, anchor='end')
    b += cells(X0, y, CW, RH, [v.replace('-', '−') for v in vs], size=12.5, hl={1})
b += text(X0 + CW * 2.5, 62, '×', 't-n', 20) + text(X0 + CW * 2.5, 122, '=', 't-n', 20)
cx = X0 + CW * 2.5
b += arrow([(cx, 170), (cx, 196)], 'n', 1.8) + text(cx + 10, 183, 'sum', 't-m', 12, anchor='start')
b += text(X0 - 12, 214, 'summed', 't-n', 12.5, anchor='end') + cells(cx - 50, 200, 100, RH, ['−6.0101'])
b += arrow([(cx, 234), (cx, 260)], 'n', 1.8) + text(cx + 10, 247, '× −1', 't-m', 12, anchor='start')
b += text(X0 - 12, 278, 'negated: the loss', 't-n', 12.5, anchor='end') + cells(cx - 50, 264, 100, RH, ['6.0101'], hl={0}, hlcls='b b-r', tcls='t-r')
F['multinomial-logistic-classification-parameter-learning/negative-log-likelihood-loss'] = figure('nllv', 720, 304, 'Negative log-likelihood worked through. Predicted log scores minus 7.0101, minus 6.0101, minus 11.010, minus 5.0101, minus 0.010094, times the one-hot target 0 1 0 0 0, gives 0, minus 6.0101, 0, 0, 0. Summed, that is minus 6.0101; negated, the loss is 6.0101.',
                'The one-hot target picks out the correct label\'s log score. Summing and negating turns it into the loss.', b, 620)

# Adding intermediate layers
def deep(x0, title, head):
    xs = [x0 + 20, x0 + 80, x0 + 140, x0 + 260]
    s = text(x0 + 140, 14, title, 't-n', 14, weight='700')
    ys = [140, 196, 252]
    for a, c in zip(ys[1:], ys[:-1]):
        s += connect(xs, a, xs, c, 14, 14, 'ln s-n', 0.9, head=5)
    for y in ys:
        s += layer(xs, y, 14) + dots(x0 + 200, y + 2)
    for x, l in zip(xs, ['1', '2', '3', 'd']):
        s += arrow([(x, 284), (x, 268)], 'n', 1.2) + text(x, 296, f'ϕ_{{{l}}}', 't-n', 14, math=True)
    lx = x0 + 282
    def lab(y, top, sub, tc):
        return text(lx, y - 7, top, tc, 12, anchor='start', weight='700') + text(lx, y + 8, sub, 't-m', 11, anchor='start')
    s += lab(252, 'features', 'from the text', 't-t') + (lab(168, 'intermediate', 'layers', 't-m') if head == 'σ' else lab(196, 'intermediate', 'layer', 't-m'))
    if head == 'σ':
        s += lab(66, 'head', 'one output', 't-b')
        s += connect(xs, 140, [x0 + 140], 66, 14, 17, 'ln s-n', 1.1, head=5) + circle(x0 + 140, 66, 17, 'b', 'σ', 15)
        s += arrow([(x0 + 140, 48), (x0 + 140, 30)], 'n', 1.3)
    else:
        s += box(x0, 60, 280, 28, 'b b-w', 6, 'softmax', 13) + lab(140, 'heads', 'one per label', 't-b')
        for x in xs:
            s += arrow([(x, 124), (x, 90)], 'n', 1.2)
        s += arrow([(x0 + 140, 58), (x0 + 140, 30)], 'n', 1.3)
    return s
b = deep(20, 'Binary logistic classifier', 'σ') + deep(420, 'Multinomial logistic classifier', 'softmax')
F['multilayer-classification-networks/adding-intermediate-layers'] = figure('deep', 800, 310, 'Two deeper networks. Left, a binary logistic classifier: features phi 1 to phi d pass through two intermediate fully connected layers into a single sigma head. Right, a multinomial logistic classifier: the same layers feed a softmax.',
                'Intermediate layers go between the features and the head, sigmoid for two labels, softmax for more.', b, 680)
