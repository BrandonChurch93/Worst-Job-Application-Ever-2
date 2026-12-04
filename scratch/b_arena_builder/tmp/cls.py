# usage: cls.py frames TAGS : classes of warm px outside the cap's box and its 10 px ring, whole frame at 960 by 540
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ni
L = lambda f, t: np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
for f in [int(x) for x in sys.argv[1].split(',')]:
    for t in sys.argv[2].split(','):
        try: a = L(f, t)
        except Exception: print(f, t, 'no picture'); continue
        R, G, B = a[..., 0], a[..., 1], a[..., 2]
        cap = (R > 200) & (G > 80) & (G < 140) & (B < 60); lab, n = ni.label(cap)
        out = np.ones(R.shape, bool)
        if n:
            k = 1 + int(np.argmax(ni.sum(cap, lab, range(1, n + 1)))); ys, xs = np.nonzero(lab == k); out[max(0, ys.min() - 14):ys.max() + 15, max(0, xs.min() - 14):xs.max() + 15] = False
        pale = (R >= 200) & (G >= 110) & (R > 1.6 * B) & out
        hot = (R >= 150) & (R >= 1.5 * G) & (B < 90) & out
        print('%d %-4s light orange px (R 200+, G 110+) %5d, of them G 150+ %5d | red and orange px (R 150+, R 1.5 G+, B under 90) %5d, mean R+G %3.0f, lightest tenth R+G %3.0f' % (f, t, pale.sum(), (pale & (G >= 150)).sum(), hot.sum(), (R + G)[hot].mean() if hot.any() else 0, np.percentile((R + G)[hot], 90) if hot.any() else 0))
