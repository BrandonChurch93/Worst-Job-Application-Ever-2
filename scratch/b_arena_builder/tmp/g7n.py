# usage: g7n.py JOINTAG TAG[,TAG2] f1,f2,... : as g7m.py (cap found on the JOIN's picture, measured outside it), and beside the count of red px
# (R over 140 and R over 1.6 B) the LIGHT of them: the mean of R + G over the red px (0 to 510), their summed R + G in thousands, and hot px
# (R over 200, G over 110). The mean light does not go by how much floor the lens shows; the counts do.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
J, tags, frames = sys.argv[1], sys.argv[2].split(','), [int(x) for x in sys.argv[3].split(',')]
L = lambda f, t: np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
def cap(a):
    m = (a[..., 0] > 190) & (a[..., 1] > 70) & (a[..., 1] < 135) & (a[..., 2] < 70)
    m = nd.binary_opening(m, np.ones((9, 25), bool))
    lab, n = nd.label(m)
    if n == 0: return None
    k = 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1))))
    ys, xs = np.nonzero(lab == k)
    return xs.min() - 12, xs.max() + 12, ys.min() - 10, ys.max() + 10
was = {}
for f in frames:
    try: j = L(f, J)
    except FileNotFoundError: j = None
    c = cap(j) if j is not None else None
    row = '%d' % f
    for t in ([J] if j is not None else []) + tags:
        try: a = L(f, t)
        except FileNotFoundError: row += ' | %s none' % t; continue
        if j is None and c is None: c = cap(a)
        out = np.ones(a.shape[:2], bool)
        if c: out[max(0, c[2] - 12):c[3] + 13, max(0, c[0] - 12):c[1] + 13] = False
        m = (a[..., 0] > 140) & (a[..., 0] > 1.6 * a[..., 2]) & out
        h = m & (a[..., 0] > 200) & (a[..., 1] > 110)
        r = int(m.sum()); lt = (a[..., 0] + a[..., 1])[m]
        s = lt.sum() / 1000.0; mean = lt.mean() if r else 0
        step = ''
        if t in was: step = ' (red %+.1f, sum %+.1f in 100)' % (100.0 * (r - was[t][0]) / max(1, was[t][0]), 100.0 * (s - was[t][1]) / max(1e-9, was[t][1]))
        was[t] = (r, s)
        row += ' | %s red %d hot %d mean %.0f sum %.0fk%s' % (t, r, int(h.sum()), mean, s, step)
    print(row + ('' if c else ' | cap NOT FOUND'))
