"""M04 Language Modeling: figures redrawn from the lecture slides, keyed by the subsection they follow."""
import math
from svgkit import *

F = {}


def up(x, y1, y2, c='m', w=1.3):
    return arrow([(x, y1), (x, y2)], c, w, head=6)


def layerbox(cx, y, w, label, cls, size=12, math_=False):
    return box(cx - w / 2, y, w, 24, cls, 5, label, size, math=math_)


def vrow(x, y, n, cls='b b-w', cw=15, ch=15, hot=(), hotcls='b b-s'):
    return ''.join(f'<rect class="{hotcls if i in hot else cls}" x="{x + i * cw}" y="{y}" width="{cw}" height="{ch}" rx="0"/>' for i in range(n))


# Speech recognition and image captioning: score each candidate for fluency
def candidates(source, f_label, cands, scores, key, aria, caption):
    b = source
    b += arrow([(150, 100), (184, 100)], 'n', 1.6)
    b += box(188, 82, 96, 36, 'b b-b', 10, f_label, 13)
    b += arrow([(284, 100), (308, 100)], 'n', 1.6)
    b += f'<path class="ln s-n" d="M318,40 Q310,40 310,48 L310,152 Q310,160 318,160" stroke-width="1.4" fill="none"/>'
    best = scores.index(max(scores))
    for i, (cd, sc) in enumerate(zip(cands, scores)):
        y = 44 + i * 56
        b += text(324, y, cd, 't-n', 13, anchor='start', math=cd.startswith('words'))
        b += arrow([(324 + (52 if cd.startswith('words') else 7.2 * len(cd)) + 10, y), (526, y)], 'm', 1.3, head=6)
        b += box(530, y - 15, 120, 30, 'b b-b', 8, 'fluency(words)', 12)
        b += arrow([(650, y), (676, y)], 'm', 1.3, head=6)
        b += text(684, y, f'{sc}', 't-t' if i == best else 't-n', 13.5, anchor='start', weight='700' if i == best else None, mono=True)
    return figure(key, 740, 200, aria, caption, b, 620)


wave = path([(20 + i * 1.2, 100 + 26 * math.sin(i / 3.1) * math.exp(-((i - 50) / 26) ** 2)) for i in range(101)], 't', 1.6)
F['language-modeling/speech-recognition-and-fluency'] = candidates(
    box(12, 64, 136, 72, 'b b-w', 8) + wave, 'f(audio)', ['words_{1}', 'words_{2}', 'words_{3}'], [0.21, 0.63, 0.11], 'asr',
    'An audio waveform goes into f of audio, which proposes three candidate word sequences. Each is scored by a fluency function: 0.21, 0.63 and 0.11. The most fluent candidate, 0.63, wins.',
    'Speech recognition proposes candidate word sequences; a fluency score picks the one most like real language.')
pic = box(12, 64, 136, 72, 'b b-w', 8) + path([(24, 126), (60, 86), (84, 108), (104, 92), (136, 126)], 't', 1.6) + circle(118, 82, 7, 'b b-g')
F['language-modeling/image-captioning'] = candidates(
    pic, 'f(image)', ['tree fall in the water', 'a waterfall in the woods', 'waterfall leafy lettuce'], [0.21, 0.63, 0.11], 'cap',
    'An image goes into f of image, which proposes three captions: tree fall in the water, scored 0.21; a waterfall in the woods, 0.63; waterfall leafy lettuce, 0.11.',
    'Image captioning works the same way: the fluency score filters out captions that are not real language.')

# A sentence as random variables
toks = ['The', 'moles', 'snuck', 'into', 'the', 'garden', 'last', 'night', '.']
b = ''
for i, tk in enumerate(toks):
    x = 14 + i * 76
    b += box(x, 14, 68, 32, 'b b-w', 6, tk, 13, weight=None)
    b += text(x + 34, 64, f'W_{{{i + 1}}}', 't-t', 14, math=True)
F['modeling-fluency-examples/a-sentence-as-random-variables'] = figure('rv', 700, 84,
    'The sentence The moles snuck into the garden last night, with a full stop, as nine random variables W 1 to W 9, one per token. W 9 is the full stop.',
    'One random variable per position: \\(W_1 = \\text{The}\\), …, \\(W_8 = \\text{night}\\), \\(W_9 = \\text{.}\\)', b, 600)

# From multinomial logistic regression to language models
outs = ['aardvark', 'sea', 'pineapple', '…', 'zoology']
xs = [90, 190, 290, 370, 450]
b = ''
for x, w in zip(xs, outs):
    if w == '…':
        b += dots(x, 70) + dots(x, 28)
        continue
    b += text(x, 22, w, 't-t' if w == 'sea' else 't-n', 13, weight='700' if w == 'sea' else None)
    b += circle(x, 70, 15, 'b b-t' if w == 'sea' else 'b')
    b += arrow([(270, 150), (x, 87)], 'm', 1.1, head=6)
b += box(220, 150, 100, 34, 'b b-s', 17, 'θ', 15, math=True)
b += up(270, 222, 186) + box(230, 222, 80, 28, 'b b-w', 14, 'blue', 13, weight=None)
b += text(490, 236, 'input: the previous word', 't-m', 12, anchor='end')
F['neural-language-models/from-multinomial-logistic-regression-to-language-models'] = figure('mlr', 540, 260,
    'Multinomial logistic regression used as a language model. The input word blue goes through the parameters theta to one output per vocabulary word: aardvark, sea, pineapple, up to zoology. Sea should score highest.',
    'A language model as multinomial classification: one output class per vocabulary word, 50,000 or more.', b, 460)

# One-hot vectors and tokens
vals = ['0', '0', '1', '0', '0', '0', '0', '0', '…', '0']
b = text(70, 38, 'king =', 't-t', 15, anchor='end')
b += cells(80, 24, 48, 28, vals, hl={2}, hlcls='b b-t', tcls='t-n')
b += text(574, 38, 'length 50,000', 't-m', 12, anchor='start')
for i, w in ((0, 'aardvark'), (2, 'king'), (4, 'blue'), (6, 'sea'), (9, 'zoology')):
    x = 80 + i * 48 + 24
    b += arrow([(x, 82), (x, 54)], 't' if w == 'king' else 'm', 1.3, head=6)
    b += text(x, 94, w, 't-t' if w == 'king' else 't-m', 12.5, weight='700' if w == 'king' else None)
b += text(80, 124, 'token: the index of the word, king = 2', 't-n', 13, anchor='start')
F['neural-language-models/one-hot-vectors-and-tokens'] = figure('onehot', 680, 140,
    'The one-hot vector for king: a vector of length 50,000 with a 1 at the position for king and 0 everywhere else. Other positions belong to aardvark, blue, sea, up to zoology. The token for king is its index, 2.',
    'A word as a one-hot vector over the vocabulary, and as a token: the index of its 1.', b, 580)


# Bigram and trigram networks
def ngram(inputs, lin, key, aria, caption):
    n_in = len(inputs)
    w_in = 12 * 15 * n_in + 10 * (n_in - 1)
    W = max(w_in, 180) + 200
    cx = W / 2
    b = vrow(cx - 90, 12, 12) + text(cx - 98, 20, 'word t', 't-m', 12, anchor='end')
    b += up(cx, 64, 30) + layerbox(cx, 64, 180, 'log softmax', 'b b-g')
    b += up(cx, 120, 90) + layerbox(cx, 120, 180, lin, 'b b-g')
    x0 = cx - w_in / 2
    for i, (lab, hot) in enumerate(inputs):
        x = x0 + i * (180 + 10)
        b += up(x + 90, 176, 146) + vrow(x, 176, 12, hot=(hot,)) + text(x + 90, 206, lab, 't-m', 12)
    return figure(key, W, 222, aria, caption, b, W - 40)


F['neural-language-models/a-bigram-neural-network'] = ngram(
    [('word t-1 (one-hot)', 4)], 'Linear(V, V)', 'bigram',
    'A bigram neural network: the one-hot vector for word t minus 1 goes through a Linear layer from V to V, then log softmax, giving one activation per possible word t.',
    'A bigram network: one word in, a score for every possible next word out.')
F['neural-language-models/a-trigram-neural-network'] = ngram(
    [('word t-2', 2), ('word t-1', 8)], 'Linear(V*2, V)', 'trigram',
    'A trigram neural network: the one-hot vectors for word t minus 2 and word t minus 1 are concatenated and go through a Linear layer from V times 2 to V, then log softmax.',
    'A trigram network: two one-hot vectors, concatenated, in; a score for every possible next word out.')


# Encoders and decoders
def encdec(inputs, enc_lin, outs, key, aria, caption):
    """outs: (word, value) for the labelled output positions, in order; the largest is highlighted."""
    cx, W = 330, 600
    b = ''
    pos = [1, 4, 7, 10]
    best = max(v for _, v in outs)
    b += vrow(cx - 156, 40, 12, cw=26)
    for (w, v), p in zip(outs, pos):
        x = cx - 156 + p * 26
        top = v == best
        b += f'<rect class="b {"b-t" if top else "b-w"}" x="{x}" y="40" width="26" height="15" rx="0"/>'
        b += text(x + 13, 30, f'{v:.2f}'.lstrip('0'), 't-t' if top else 't-m', 10.5, mono=True)
        b += text(x + 13, 14, w, 't-t' if top else 't-n', 12, weight='700' if top else None)
    b += up(cx, 82, 58) + layerbox(cx, 82, 170, 'softmax', 'b b-g')
    b += up(cx, 132, 108) + layerbox(cx, 132, 170, 'Linear(64, V)', 'b b-g')
    b += up(cx, 182, 158) + vrow(cx - 45, 182, 6, cls='b b-r')
    b += text(cx - 56, 190, 'hidden state', 't-r', 12, anchor='end', weight='700')
    b += up(cx, 222, 199) + layerbox(cx, 222, 170, 'sigmoid', 'b b-b')
    b += up(cx, 272, 248) + layerbox(cx, 272, 170, enc_lin, 'b b-b')
    n = len(inputs)
    for i, (lab, hot) in enumerate(inputs):
        x = cx - (n * 105 + (n - 1) * 10) / 2 + i * 115
        b += up(x + 52, 322, 298) + vrow(x, 322, 7, hot=(hot,)) + text(x + 52, 352, lab, 't-n', 12.5)
    for y0, y1, lab, c in ((40, 158, 'Decoder', 'g'), (182, 298, 'Encoder', 'b')):
        b += line(118, y0, 118, y1, f'ln s-{c}', 1.6) + line(118, y0, 126, y0, f'ln s-{c}', 1.6) + line(118, y1, 126, y1, f'ln s-{c}', 1.6)
        b += text(108, (y0 + y1) / 2, lab, f't-{c}', 12.5, anchor='end', weight='700')
    return figure(key, W, 366, aria, caption, b, 520)


F['encoders-and-decoders/example-the-identity-function'] = encdec(
    [('king', 3)], 'Linear(V, 64)', [('pineapple', 0.01), ('king', 0.39), ('regent', 0.35)], 'ident',
    'An encoder-decoder trained as the identity function. The one-hot for king goes through Linear V to 64 and a sigmoid into a 64-value hidden state, then Linear 64 to V and softmax. The output gives king 0.39 and regent 0.35, but pineapple only 0.01.',
    'The identity function through a bottleneck: the hidden state for <i>king</i> also lights up <i>regent</i>.')
F['encoders-and-decoders/encoder-decoder-as-a-bigram-model'] = encdec(
    [('blue', 4)], 'Linear(V, 64)', [('pineapple', 0.01), ('ocean', 0.29), ('sea', 0.25), ('water', 0.15)], 'encbi',
    'The same encoder-decoder trained as a bigram model. Input blue gives ocean 0.29, sea 0.25, water 0.15 and pineapple 0.01.',
    'Trained to predict the next word instead, the same network is a bigram model.')
F['encoders-and-decoders/trigram-model-and-the-context-vector'] = encdec(
    [('word t-2 = deep', 2), ('word t-1 = blue', 4)], 'Linear(V*2, 64)', [('pineapple', 0.01), ('ocean', 0.12), ('sea', 0.71), ('water', 0.09)], 'encti',
    'An encoder-decoder trigram model. The one-hots for deep and blue are concatenated and go through Linear V times 2 to 64 and a sigmoid into the hidden state, then Linear 64 to V and softmax. Sea scores 0.71, ocean 0.12, water 0.09 and pineapple 0.01.',
    'With two words in, the hidden state compresses several words into one fixed-size vector: a summary of the history, or context vector.')


# Recurrence: the same network for every time slice
def mini(cx, y, win, wout):
    s = text(cx, y, wout, 't-t', 13, weight='700')
    s += up(cx, y + 30, y + 12) + layerbox(cx, y + 30, 110, 'log softmax', 'b b-g', 11)
    s += up(cx, y + 74, y + 56) + layerbox(cx, y + 74, 110, 'Linear(hidden, V)', 'b b-g', 11)
    s += up(cx, y + 118, y + 100) + layerbox(cx, y + 118, 110, 'sigmoid', 'b b-b', 11)
    s += up(cx, y + 162, y + 144) + layerbox(cx, y + 162, 110, 'Linear(V, hidden)', 'b b-b', 11)
    s += up(cx, y + 206, y + 188) + text(cx, y + 216, win, 't-n', 13)
    return s


b = ''
for i, (wi, wo) in enumerate((('The', 'deep'), ('deep', 'blue'), ('blue', 'sea'))):
    cx = 100 + i * 210
    b += mini(cx, 16, wi, wo)
    if i < 2:
        b += arrow([(cx + 26, 16), (cx + 105, 16), (cx + 105, 232), (cx + 186, 232)], 't', 1.3, dash=True, head=6)
F['recurrent-neural-networks/recurrence'] = figure('rec', 620, 248,
    'The same small network run once per time slice on The deep blue. The predicts deep, deep predicts blue, and blue predicts sea. Each output word is fed in as the next input.',
    'Recurrence: every time slice runs the same network, each output fed back as the next input. So far each slice is still only a bigram model.', b, 540)

# One RNN time slice
cx = 300
b = vrow(cx - 75, 14, 10) + text(cx, 6, 'word t', 't-n', 12.5)
b += up(cx, 62, 30) + layerbox(cx, 62, 170, 'log softmax', 'b b-g')
b += up(cx, 112, 88) + layerbox(cx, 112, 170, 'Linear(hidden, V)', 'b b-g')
b += up(cx, 160, 138) + vrow(cx - 30, 160, 4, cls='b b-r')
b += arrow([(cx + 30, 167), (480, 167), (480, 20)], 'r', 1.4) + text(480, 10, 'hidden state t', 't-r', 12.5, weight='700')
b += up(cx, 200, 177) + layerbox(cx, 200, 230, 'sigmoid', 'b b-b')
b += up(cx, 250, 226) + layerbox(cx, 250, 230, 'Linear(vocab + hidden, hidden)', 'b b-b')
b += up(cx, 296, 276) + vrow(cx - 105, 296, 4, cls='b b-r') + vrow(cx - 45, 296, 10)
b += text(cx - 116, 304, 'concat', 't-m', 11.5, anchor='end')
b += circle(cx, 340, 7, 'b b-w') + text(cx, 340, '+', 't-n', 12) + up(cx, 333, 313)
b += arrow([(170, 380), (170, 340), (cx - 8, 340)], 'r', 1.3, head=6) + arrow([(cx + 52, 380), (cx + 52, 352), (cx + 4, 346)], 'm', 1.3, head=6)
b += vrow(140, 380, 4, cls='b b-r') + text(170, 408, 'hidden state t − 1', 't-r', 12.5)
b += vrow(cx - 23, 380, 10) + text(cx + 52, 408, 'word t − 1', 't-n', 12.5)
F['recurrent-neural-networks/one-rnn-time-slice'] = figure('rnn', 560, 420,
    'One RNN time slice. Hidden state t minus 1 and the one-hot word t minus 1 are concatenated and go through Linear vocab plus hidden to hidden and a sigmoid, giving hidden state t. Hidden state t is passed to the next time slice and also decoded by Linear hidden to V and log softmax into word t.',
    'One RNN time slice: two inputs, the previous hidden state and word; two outputs, the next word and the new hidden state.', b, 480)

# Temperature
words = ['night', 'disposition', 'sea', 'storm', 'weather']
logits = [2.4, 2.0, 1.6, 1.45, 1.3]
tail = 30


def dist(T):
    e = [math.exp(l / T) for l in logits] + [math.exp(-0.6 / T)] * tail
    s = sum(e)
    return [v / s for v in e]


def bars(x0, T, label):
    p = dist(T)
    s = text(x0 + 150, 12, label, 't-n', 13, weight='700', math=False)
    s += line(x0, 180, x0 + 300, 180, 'ln s-n', 1.2)
    mx = 0.6
    for i, w in enumerate(words):
        x = x0 + 12 + i * 26
        h = p[i] / mx * 150
        s += box(x, 180 - h, 18, h, 'b b-t', 0)
        s += f'<text class="tx t-m" x="{x + 9}" y="188" font-size="11" text-anchor="end" dominant-baseline="central" transform="rotate(-60 {x + 9} 188)">{w}</text>'
    h = p[-1] / mx * 150
    for j in range(tail):
        s += box(x0 + 150 + j * 4.6, 180 - max(h, 0.6), 3.2, max(h, 0.6), 'b b-t', 0)
    s += f'<text class="tx t-m" x="{x0 + 291}" y="188" font-size="11" text-anchor="end" dominant-baseline="central" transform="rotate(-60 {x0 + 291} 188)">pineapple</text>'
    return s


b = bars(30, 1.0, 'temperature = 1.0') + bars(390, 0.5, 'temperature = 0.5')
F['generative-sampling/temperature'] = figure('temp', 720, 250,
    'The next-word distribution after A dark and stormy, at two temperatures. At 1.0 the top words night, disposition, sea, storm and weather have similar probabilities and a long tail runs out to pineapple. At 0.5 night takes most of the probability and the rest shrink.',
    'Dividing the log probabilities by \\(T < 1\\) before renormalizing sharpens the distribution: the top word gains, the long tail all but vanishes. The bar heights are illustrative.', b, 620)

# Example: forgetting moles
rows = [('Hidden state after "moles"', {1: 'b', 7: 'b'}),
        ('Encoding for "garden"', {2: 't', 3: 't'}),
        ('Hidden state after "garden"', {1: 'b', 2: 't', 3: 't', 7: 'b'}),
        ('Encoding for "midnight"', {1: 'g0', 5: 'g', 6: 'g'}),
        ('Hidden state after "midnight"', {1: 'g0', 2: 't', 3: 't', 5: 'g', 6: 'g', 7: 'b'})]
b = ''
for r, (lab, on) in enumerate(rows):
    y = 10 + r * 40
    b += text(236, y + 14, lab, 't-n', 13, anchor='end')
    for i in range(10):
        x = 248 + i * 40
        v = '…' if i == 8 else ('0' if on.get(i, '0').endswith('0') else '1')
        c = on.get(i, '')[:1]
        lost = r == 4 and i == 1
        cls = 'b b-r' if lost else (f'b b-{c}' if c else 'b b-w')
        b += f'<rect class="{cls}" x="{x}" y="{y}" width="40" height="28" rx="0"/>'
        b += text(x + 20, y + 14, v, f't-{c}' if c else 't-n', 13, mono=v != '…', weight='700' if c else None)
b += text(248 + 60, 220, 'the first "moles" position is overwritten', 't-r', 12, anchor='start')
F['long-short-term-memory-networks/example-forgetting-moles'] = figure('moles', 660, 234,
    'Five vectors for The moles snuck into the garden at midnight. After moles, positions 2 and 8 are on. Garden is encoded in positions 3 and 4, and after garden all four are on. Midnight is encoded in positions 6 and 7 and sets position 2 to 0, so after midnight position 2 is lost: the encoding for moles is gone.',
    'An RNN writes each new word into the same fixed-length hidden state, and <i>midnight</i> overwrites part of <i>moles</i>.', b, 600)

# The LSTM memory cell: inputs and outputs
b = box(160, 70, 300, 130, 'b b-s', 18, 'Memory Cell', 15)
b += vrow(30, 84, 5, cls='b b-t') + text(22, 92, 'c_{t−1}', 't-t', 14, anchor='end', math=True) + arrow([(105, 92), (158, 92)], 't', 1.4)
b += vrow(30, 170, 5, cls='b b-r') + text(22, 178, 'h_{t−1}', 't-r', 14, anchor='end', math=True) + arrow([(105, 178), (158, 178)], 'r', 1.4)
b += vrow(235, 240, 10) + text(304, 270, 'x_{t−1}', 't-n', 14, anchor='end', math=True) + text(310, 270, '(one-hot word)', 't-m', 12.5, anchor='start') + up(310, 240, 202, 'm')
b += arrow([(462, 92), (500, 92)], 't', 1.4) + vrow(504, 84, 5, cls='b b-t') + text(586, 92, 'c_{t}', 't-t', 14, anchor='start', math=True)
b += arrow([(462, 178), (500, 178)], 'r', 1.4) + vrow(504, 170, 5, cls='b b-r') + text(586, 178, 'h_{t}', 't-r', 14, anchor='start', math=True)
b += up(310, 68, 46, 'm') + layerbox(310, 20, 150, 'Linear → log softmax', 'b b-g', 11.5)
F['lstm-a-visual-walkthrough/the-lstm-memory-cell-inputs-and-outputs'] = figure('mcell', 640, 284,
    'The LSTM memory cell as a black box. Inputs: the cell memory c t minus 1, the hidden state h t minus 1 and the one-hot word x t minus 1. Outputs: the new cell state c t and hidden state h t; h t also goes up through Linear and log softmax to predict the next word.',
    'The memory cell takes one input more than an RNN, the cell memory \\(c_{t-1}\\), and passes on a new \\(c_t\\) beside \\(h_t\\).', b, 560)


# The complete memory cell
def op(x, y, sym):
    return circle(x, y, 9, 'b b-w') + text(x, y, sym, 't-n', 13)


def gate(x, kind, name):
    s = box(x - 62, 300, 54, 24, 'b b-r', 4, 'Linear', 11) + box(x + 8, 300, 54, 24, 'b b-b', 4, 'Linear', 11)
    s += arrow([(x - 35, 300), (x - 35, 276), (x - 10, 276)], 'r', 1.2, head=5) + arrow([(x + 35, 300), (x + 35, 276), (x + 10, 276)], 'm', 1.2, head=5)
    s += op(x, 276, '+') + up(x, 267, 250, 'v')
    s += box(x - 40, 226, 80, 24, 'b b-v', 6, kind, 13, math=True)
    s += text(x - 48, 212, name, 't-v', 16, anchor='end', math=True, weight='700')
    return s


fx, gx, ix, ox = 150, 360, 560, 760
b = text(14, 60, 'c_{t−1}', 't-t', 16, anchor='start', math=True) + arrow([(60, 60), (fx - 10, 60)], 't', 1.4)
b += op(fx, 60, '×') + arrow([(fx + 9, 60), (ix - 100 - 10, 60)], 't', 1.4) + text(fx + 60, 44, 'c^{−}', 't-t', 15, math=True)
b += op(460, 60, '+') + line(469, 60, 880, 60, 'ln s-t', 1.4) + arrow([(880, 60), (900, 60)], 't', 1.4) + text(904, 60, 'c_{t}', 't-t', 16, anchor='start', math=True)
for x, kind, name in ((fx, 'σ', 'f'), (gx, 'tanh', 'g'), (ix, 'σ', 'i'), (ox, 'σ', 'o')):
    b += gate(x, kind, name)
b += arrow([(fx, 226), (fx, 70)], 'v', 1.3, head=6)
b += arrow([(gx, 226), (gx, 160), (451, 160)], 'v', 1.3, head=6) + arrow([(ix, 226), (ix, 160), (469, 160)], 'v', 1.3, head=6)
b += op(460, 160, '×') + arrow([(460, 151), (460, 70)], 'v', 1.3, head=6)
b += arrow([(640, 60), (640, 120), (680, 120)], 't', 1.3, head=6) + box(684, 108, 64, 24, 'b b-t', 6, 'tanh', 13, math=True)
b += arrow([(748, 120), (ox - 10, 120)], 't', 1.3, head=6) + op(ox, 120, '×') + arrow([(ox, 226), (ox, 130)], 'v', 1.3, head=6)
b += arrow([(ox + 9, 120), (896, 120)], 'r', 1.4) + text(904, 120, 'h_{t}', 't-r', 16, anchor='start', math=True)
b += text(14, 346, 'h_{t−1}', 't-r', 16, anchor='start', math=True) + line(60, 346, ox - 35, 346, 'ln s-r', 1.3)
b += text(14, 372, 'x_{t−1}', 't-n', 16, anchor='start', math=True) + line(60, 372, ox + 35, 372, 'ln', 1.3)
for x in (fx, gx, ix, ox):
    b += up(x - 35, 346, 326, 'r') + up(x + 35, 372, 326, 'm')
F['lstm-a-visual-walkthrough/the-complete-memory-cell'] = figure('lstm', 940, 386,
    'The complete LSTM memory cell. Each of four gates, f, g, i and o, adds a linear transform of h t minus 1 to a linear transform of x t minus 1 and applies sigma, or tanh for g. The forget gate f multiplies the old cell state c t minus 1. The input gate i times g is added to it, giving the new cell state c t. The new hidden state h t is the output gate o times tanh of c t.',
    'The full memory cell: \\(f\\) forgets from the cell state, \\(i \\cdot g\\) adds to it, and \\(o\\) decides how much of \\(\\tanh(c_t)\\) becomes the new hidden state \\(h_t\\).', b, 820)

# Sequence-to-sequence data
xs_ = ['SOS', 'I', 'am', 'not', 'in', 'the', 'blue', 'house', 'EOS']
ys_ = ['SOS', 'Je', 'ne', 'suis', 'pas', 'dans', 'la', 'maison', 'bleu', 'EOS']
b = text(40, 30, 'x_{i} =', 't-n', 14, anchor='end', math=True) + text(40, 120, 'y_{i} =', 't-n', 14, anchor='end', math=True)
px = {w: 84 + i * 64 for i, w in enumerate(xs_)}
py = {w: 84 + i * 64 for i, w in enumerate(ys_)}
for w, x in px.items():
    b += text(x, 30, w, 't-n', 14)
for w, x in py.items():
    b += text(x, 120, w, 't-n', 14)
for a, c in (('SOS', 'SOS'), ('I', 'Je'), ('am', 'suis'), ('not', 'ne'), ('not', 'pas'), ('in', 'dans'), ('the', 'la'), ('blue', 'bleu'), ('house', 'maison'), ('EOS', 'EOS')):
    b += arrow([(px[a], 42), (py[c], 106)], 't', 1.2, head=6)
notes = [((py['ne'] + py['pas']) / 2, 'negation before', 'and after the verb'), (py['la'], '"la" vs "le" depends', 'on the gender of the noun'),
         (py['bleu'] + 40, 'adjective', 'after the noun')]
for nx, l1, l2 in notes:
    b += text(nx, 148, l1, 't-t', 11.5) + text(nx, 163, l2, 't-t', 11.5)
F['sequence-to-sequence-models/sequence-to-sequence-data'] = figure('s2sdata', 730, 176,
    'A translation pair. x i is SOS I am not in the blue house EOS; y i is SOS Je ne suis pas dans la maison bleu EOS. Lines link each English word to its French counterpart: not maps to both ne and pas, the to la, and blue house to maison bleu, with the order swapped.',
    'Input and target sequences differ in length and in word order, so translation cannot go word by word.', b, 640)


# Sequence-to-sequence, unrolled
def unrolled(key, aria, caption, outs, ins, loss=False, ylabels=None):
    b = ''
    enc = ['I', 'am', 'not', 'in', 'the', 'blue', 'house', 'EOS']
    top = 120 if loss else 40
    for i, w in enumerate(enc):
        x = 30 + i * 62
        b += box(x, top, 46, 24, 'b b-b', 5, 'enc.', 11.5)
        b += text(x + 23, top + 44, w, 't-n', 12) + up(x + 23, top + 36, top + 26)
        b += text(x + 23, top - 12, f'h_{{{i + 2}}}', 't-r', 12.5, math=True)
        if i:
            b += arrow([(x - 16, top + 12), (x - 2, top + 12)], 'm', 1.2, head=5)
    b += vrow(470, top - 34, 5, cls='b b-r', cw=10, ch=10) + text(495, top - 44, 'context', 't-r', 11, weight='700')
    b += arrow([(30 + 7 * 62 + 46, top + 12), (520, top + 12)], 'r', 1.3, head=6)
    for i, (o, w) in enumerate(zip(outs, ins)):
        x = 524 + i * 70
        b += box(x, top, 46, 24, 'b b-g', 5, 'dec.', 11.5)
        b += up(x + 23, top + 36, top + 26) + text(x + 23, top + 46, w, 't-n', 12)
        if ylabels:
            b += text(x + 23, top + 64, ylabels[i], 't-m', 12, math=True)
        b += up(x + 23, top, top - 18) + text(x + 23, top - 26, o, 't-t', 12.5, weight='700')
        if i < len(outs) - 1:
            b += arrow([(x + 46, top + 12), (x + 68, top + 12)], 'm', 1.2, head=5)
            if not loss:
                b += arrow([(x + 40, top - 26), (x + 58, top - 26), (x + 58, top + 46), (x + 76, top + 46)], 'm', 1.1, dash=True, head=5)
        if loss:
            b += box(x - 2, top - 76, 50, 22, 'b b-w', 4, 'loss fn', 11) + up(x + 23, top - 36, top - 52)
            b += arrow([(x + 23, top - 76), (650, 24)], 'm', 1.1, head=5)
    if loss:
        b += op(654, 18, '+') + text(674, 18, 'loss', 't-n', 12.5, anchor='start', weight='700')
    return figure(key, 820, top + (84 if ylabels else 66), aria, caption, b, 700)


F['sequence-to-sequence-example/encoding-then-decoding'] = unrolled('s2s',
    'A sequence-to-sequence model unrolled. Encoder steps read I am not in the blue house EOS, building hidden states h 2 to h 9; the last is the context. Decoder steps start from SOS and the context and output Je, ne, suis, EOS, each output fed in as the next input.',
    'Encode the whole input first, without decoding anything; the final hidden state is the context. Then decode from SOS, feeding each output word back in, until EOS.',
    ['Je', 'ne', 'suis', 'EOS'], ['SOS', 'Je', 'ne', 'suis'])
F['teacher-forcing/with-teacher-forcing'] = unrolled('tforce',
    'Teacher forcing. The decoder predicts Mon, parle, avec and EOS, and each prediction goes to a loss function whose results are summed into the loss. But the decoder inputs are the true target words y 1 to y 4: SOS, Je, ne, suis, not its own predictions.',
    'With teacher forcing each prediction still counts towards the loss, but the next decoder input is the true word from the target, not the prediction.',
    ['Mon', 'parle', 'avec', 'EOS'], ['SOS', 'Je', 'ne', 'suis'], loss=True, ylabels=['y_{1}', 'y_{2}', 'y_{3}', 'y_{4}'])

# Attention intuition: le or la
enc = ['I', 'am', 'not', 'in', 'the', 'blue', 'house', 'EOS']
b = ''
for i, w in enumerate(enc):
    x = 30 + i * 66
    hl = w == 'house'
    b += box(x, 40, 48, 24, 'b b-t' if hl else 'b b-b', 5, 'enc.', 11.5)
    b += text(x + 24, 26, f'h_{{{i + 2}}}', 't-t' if hl else 't-r', 12.5, math=True)
    b += up(x + 24, 76, 66) + text(x + 24, 86, w, 't-t' if hl else 't-n', 12, weight='700' if hl else None)
    if i:
        b += arrow([(x - 18, 52), (x - 2, 52)], 'm', 1.2, head=5)
b += text(30, 8, 'encoder', 't-m', 11.5, anchor='start', weight='700') + text(60, 236, 'decoder', 't-m', 11.5, anchor='start', weight='700')
decs = [('SOS', 'Je'), ('Je', 'ne'), ('ne', 'suis'), ('suis', 'pas'), ('pas', 'dans'), ('dans', 'le or la?')]
for i, (wi, wo) in enumerate(decs):
    x = 60 + i * 86
    last = i == len(decs) - 1
    b += box(x, 170, 48, 24, 'b b-g', 5, 'dec.', 11.5)
    b += up(x + 24, 206, 196) + text(x + 24, 216, wi, 't-n', 12)
    b += up(x + 24, 170, 154) + text(x + 24, 144, wo, 't-r' if last else 't-n', 12.5, weight='700' if last else None)
    if i:
        b += arrow([(x - 38, 182), (x - 2, 182)], 'm', 1.2, head=5)
b += curve(60 + 5 * 86 + 40, 168, 600, 110, 30 + 6 * 66 + 34, 98, 't', 1.5, dash=True)
b += text(640, 112, 'look back at "house"', 't-t', 12, anchor='start', weight='700')
F['attention-part-1/intuition-le-or-la'] = figure('attn1', 780, 246,
    'Encoder states h enc 2 to h enc 9 for I am not in the blue house EOS, and decoder steps producing Je ne suis pas dans. To choose le or la next, the decoder needs the noun, so a dashed arrow reaches back to the encoder state for house.',
    'The decoder needs <i>house</i> to choose <i>le</i> or <i>la</i>. Attention lets it look back at the encoder state where the noun was read, instead of hoping the context still holds it.', b, 680)

# The attention decoder, steps 1-7
b = ''
shades = [0.05, 0.4, 0.05, 0.3, 0.05, 0.35, 0.95, 0.05]
for r, s in enumerate(shades):
    y = 20 + r * 20
    b += f'<rect class="b b-w" x="160" y="{y}" width="16" height="16" rx="0"/><rect class="ah f-v" x="160" y="{y}" width="16" height="16" fill-opacity="{s:.2f}"/>'
    b += vrow(200, y, 5, cls='b b-r', cw=16, ch=16)
    b += vrow(380, y, 5, cls='b b-w', cw=16, ch=16) + f'<rect class="ah f-r" x="380" y="{y}" width="80" height="16" fill-opacity="{0.05 + s * 0.75:.2f}"/>'
b += text(154, 12, 'scores', 't-v', 11.5, anchor='end') + text(240, 12, 'encoder hidden states', 't-r', 11.5) + text(420, 12, 'weighted', 't-r', 11.5)
b += text(188, 100, '×', 't-n', 16) + arrow([(296, 100), (370, 100)], 'n', 2) + text(333, 90, 'multiply', 't-m', 11)
b += arrow([(420, 186), (420, 222)], 'n', 2) + text(430, 204, 'sum', 't-m', 11, anchor='start')
b += vrow(380, 228, 5, cls='b b-w', cw=16, ch=16) + '<rect class="ah f-r" x="380" y="228" width="80" height="16" fill-opacity="0.8"/>' + text(470, 236, 'attended hidden state', 't-r', 12, anchor='start', weight='700')
b += up(168, 196, 182, 'v')
b += layerbox(168, 198, 120, 'softmax', 'b b-v', 11.5)
b += up(168, 244, 224, 'v') + layerbox(168, 244, 200, 'Linear(hidden*2, max_seq_len)', 'b b-v', 11)
b += up(168, 290, 270, 'v') + vrow(120, 290, 3, cls='b b-r', cw=16, ch=16) + vrow(168, 290, 3, cls='b b-b', cw=16, ch=16)
b += text(110, 298, 'concat', 't-m', 11, anchor='end')
b += op(168, 330, '+') + up(168, 321, 308, 'm')
b += arrow([(60, 400), (60, 330), (159, 330)], 'r', 1.3, head=6) + vrow(36, 400, 3, cls='b b-r', cw=16, ch=16) + text(60, 428, 'hidden t − 1', 't-r', 12)
b += layerbox(220, 356, 130, 'Linear(V, hidden)', 'b b-b', 11) + arrow([(220, 356), (220, 340), (177, 333)], 'm', 1.2, head=5)
b += up(220, 400, 382) + vrow(150, 400, 9, cw=16, ch=16) + text(222, 428, 'word t − 1', 't-n', 12)
F['attention-part-2/the-attention-decoder-steps-1-7'] = figure('attn2', 640, 440,
    'Attention in the decoder. Word t minus 1 is compressed by Linear V to hidden and concatenated with hidden t minus 1. Linear hidden times 2 to max sequence length and a softmax turn that into one attention score per encoder time step. Each stacked encoder hidden state is multiplied by its score and the results are summed into the attended hidden state, mostly the highest-scoring one.',
    'Steps 1 to 7: score every encoder hidden state from the current input and hidden state, weight each state by its score, and sum. The sum is differentiable, unlike picking one state outright.', b, 560)

# Perplexity as surprise
b = text(250, 110, 'Why did the chicken cross the', 't-n', 14, anchor='end') + line(256, 117, 300, 117, 'ln s-n', 1.4)
for i, (w, p) in enumerate((('aardvark', '0.001'), ('…', ''), ('road', '0.1'), ('street', '0.09'), ('…', ''), ('zoology', '0.000001'))):
    y = 24 + i * 34
    b += text(400, y, w, 't-t' if w == 'road' else 't-n', 13.5, anchor='start', weight='700' if w == 'road' else None)
    if w != '…':
        b += arrow([(306, 112), (394, y)], 'm', 1.1, head=6) + text(500, y, p, 't-m', 13, anchor='start', mono=True)
F['perplexity-part-1/perplexity-as-surprise'] = figure('chicken', 620, 214,
    'Fill in the blank: Why did the chicken cross the blank. Every vocabulary word gets a probability: aardvark 0.001, road 0.1, street 0.09, zoology 0.000001.',
    'A good language model is good at guessing what comes next. The probabilities look small because there are some 50,000 words to share them.', b, 520)
