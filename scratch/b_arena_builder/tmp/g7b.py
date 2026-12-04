# usage: g7b.py TAG[,TAG2] f1,f2,... [JOINTAG] : is the Submit cap the brightest warm thing in the frame. The cap is found by its orange (g7m.py's finder) on the
# join's picture when there is one for the frame, else on the tag's own. Warm px: R over 140 and R over 1.6 B (the white beam is not warm). Yellow-hot px:
# warm, R over 200, G over 110 (the critic's count). Inside the cap's box and outside it with 12 px round: yellow-hot count, the mean and the top (99.5th in 100)
# of G over the warm px with R over 200 (R clips at 255 in both, so G tells which is the brighter), and the count of outside warm px with G over the cap's top G.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
tags, frames = sys.argv[1].split(','), [int(x) for x in sys.argv[2].split(',')]
J = sys.argv[3] if len(sys.argv) > 3 else None
def L(f, t): return np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
def cap(a):
    m = (a[..., 0] > 190) & (a[..., 1] > 70) & (a[..., 1] < 135) & (a[..., 2] < 70)
    m = nd.binary_opening(m, np.ones((9, 25), bool))
    lab, n = nd.label(m)
    if n == 0: return None
    k = 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1))))
    ys, xs = np.nonzero(lab == k)
    return xs.min() - 12, xs.max() + 12, ys.min() - 10, ys.max() + 10
for f in frames:
    for t in tags:
        try: a = L(f, t)
        except FileNotFoundError: print('%d %s none' % (f, t)); continue
        src = t
        c = None
        if J:
            try: c = cap(L(f, J)); src = J
            except FileNotFoundError: c = None
        if c is None: c = cap(a); src = t
        if c is None: print('%d %s cap NOT FOUND' % (f, t)); continue
        ins = np.zeros(a.shape[:2], bool); ins[c[2]:c[3] + 1, c[0]:c[1] + 1] = True
        out = np.ones(a.shape[:2], bool); out[max(0, c[2] - 12):c[3] + 13, max(0, c[0] - 12):c[1] + 13] = False
        warm = (a[..., 0] > 140) & (a[..., 0] > 1.6 * a[..., 2])
        yh = warm & (a[..., 0] > 200) & (a[..., 1] > 110)
        br = warm & (a[..., 0] > 200)
        gi = a[..., 1][br & ins]; go = a[..., 1][br & out]
        ti = np.percentile(gi, 99.5) if gi.size else 0; to = np.percentile(go, 99.5) if go.size else 0
        over = int((go > ti).sum())
        print('%d %s cap x %d to %d, y %d to %d (found on %s) | cap: yellow-hot %d, G mean %.0f top %.0f | outside: yellow-hot %d, bright warm px %d, G mean %.0f top %.0f, px with G over the cap\'s top %d'
              % (f, t, c[0], c[1], c[2], c[3], src, int((yh & ins).sum()), gi.mean() if gi.size else 0, ti, int((yh & out).sum()), int(go.size), go.mean() if go.size else 0, to, over))
