# The whole button's box, its 10 px ring and the words' box: px that differ between two tags, at 960 by 540.
import sys
from PIL import Image
import numpy as np
ta, tb = sys.argv[1], sys.argv[2]
L = lambda f, t: np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
for f in [int(x) for x in sys.argv[3:]]:
    d = np.abs(L(f, ta) - L(f, tb)).max(axis=2)
    for name, (x0, x1, y0, y1) in (('button box x 566 to 752, y 344 to 418', (566, 752, 344, 418)), ('wreck box x 566 to 752, y 344 to 417', (566, 752, 344, 417)), ('cap box x 572 to 745, y 351 to 406', (572, 745, 351, 406))):
        box = np.zeros(d.shape, bool); box[y0:y1 + 1, x0:x1 + 1] = True
        ring = np.zeros(d.shape, bool); ring[y0 - 10:y1 + 11, x0 - 10:x1 + 11] = True; ring &= ~box
        m = ring & (d > 0); ys, xs = np.nonzero(m)
        print(f, ta, 'vs', tb, '|', name, ': box', int((box & (d > 0)).sum()), 'px | its 10 px ring', int(m.sum()), 'px, largest', int(d[ring].max()), ('at x %d to %d, y %d to %d' % (xs.min(), xs.max(), ys.min(), ys.max()) if m.any() else ''))
    w = d[76:121, 545:781]; print(f, ta, 'vs', tb, '| words box x 545 to 780, y 76 to 120:', int((w > 0).sum()), 'px, largest', int(w.max()))
