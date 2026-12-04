# usage: capd.py TAG JOINTAG f1,f2,... : against the join at the same frame: the cap (found by its orange on the join's picture, g7m.py's finder) : its own
# orange px, its box (12 px beside, 10 above and below the orange), a 10 px ring round the box; and the words' box (x 545 to 780, y 76 to 120, the walk lens,
# valid from 10150): px that differ at all and the largest step in levels.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
T, J, frames = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
L = lambda f, t: np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
def cap(a):
    m = (a[..., 0] > 190) & (a[..., 1] > 70) & (a[..., 1] < 135) & (a[..., 2] < 70)
    m = nd.binary_opening(m, np.ones((9, 25), bool)); lab, n = nd.label(m)
    k = 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1)))); return lab == k
for f in frames:
    try: a = L(f, T); j = L(f, J)
    except FileNotFoundError: print(f, 'none'); continue
    d = np.abs(a - j).max(axis=2); c = cap(j); ys, xs = np.nonzero(c)
    box = np.zeros(c.shape, bool); box[max(0, ys.min() - 10):ys.max() + 11, max(0, xs.min() - 12):xs.max() + 13] = True
    ring = nd.binary_dilation(box, iterations=10) & ~box
    w = d[76:121, 545:781]
    print('%d cap px %d px differ, largest %d | box %d px, largest %d | ring %d px, largest %d%s | whole frame %d px differ, %d by over 24'
          % (f, (d[c] > 0).sum(), d[c].max(), (d[box] > 0).sum(), d[box].max(), (d[ring] > 0).sum(), d[ring].max(),
             (' | words box %d px, largest %d' % ((w > 0).sum(), w.max())) if f >= 10150 else '', (d > 0).sum(), (d > 24).sum()))
