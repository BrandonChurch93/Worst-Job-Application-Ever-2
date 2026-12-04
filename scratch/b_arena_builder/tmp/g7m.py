# usage: g7m.py JOINTAG TAG[,TAG2] f1,f2,... : per frame, the button's cap found by its orange on the JOIN's picture (the lens differs before the walk), then
# red px (R over 140 and R over 1.6 B) and hot px (R over 200, G over 110, R over 1.6 B) outside the cap's box and 12 px round it, whole tile, for each tag,
# and each tag in 100 of the join.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
J, tags, frames = sys.argv[1], sys.argv[2].split(','), [int(x) for x in sys.argv[3].split(',')]
L = lambda f, t: np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
def cap(a):
    m = (a[..., 0] > 190) & (a[..., 1] > 70) & (a[..., 1] < 135) & (a[..., 2] < 70)
    m = nd.binary_opening(m, np.ones((9, 25), bool))   # the cap is a solid block at least 25 px wide and 9 high; seams and pools are not
    lab, n = nd.label(m)
    if n == 0: return None
    k = 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1))))
    ys, xs = np.nonzero(lab == k)
    return xs.min() - 12, xs.max() + 12, ys.min() - 10, ys.max() + 10   # opening eats nothing of a solid block; the margins take the cap's rounded ends and rim
was = {}
for f in frames:
    j = L(f, J); c = cap(j)
    out = np.ones(j.shape[:2], bool)
    if c: out[max(0, c[2] - 12):c[3] + 13, max(0, c[0] - 12):c[1] + 13] = False
    red = lambda a: int(((a[..., 0] > 140) & (a[..., 0] > 1.6 * a[..., 2]) & out).sum())
    hot = lambda a: int(((a[..., 0] > 200) & (a[..., 1] > 110) & (a[..., 0] > 1.6 * a[..., 2]) & out).sum())
    rj, hj = red(j), hot(j)
    row = '%d cap %s | join red %d hot %d' % (f, 'x %d to %d, y %d to %d' % c if c else 'NOT FOUND', rj, hj)
    for t in tags:
        try: a = L(f, t)
        except FileNotFoundError: row += ' | %s none' % t; continue
        r, h = red(a), hot(a)
        step = ''
        if t in was: step = ' (step %+.1f in 100, share %+.1f)' % (100.0 * (r - was[t][0]) / max(1, was[t][0]), 100.0 * r / max(1, rj) - was[t][1])
        was[t] = (r, 100.0 * r / max(1, rj))
        row += ' | %s red %d = %.1f in 100, hot %d%s' % (t, r, 100.0 * r / max(1, rj), h, step)
    print(row)
