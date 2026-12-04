# usage: arrow.py TAG JOINTAG frames : the arrow's own px (its white body, largest white piece in the join's frame left of the cap, and the black of its edge and hands within 14 px of it) against the join
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ni
T, J = sys.argv[1], sys.argv[2]
L = lambda f, t: np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
for f in [int(x) for x in sys.argv[3].split(',')]:
    a, j = L(f, T), L(f, J)
    w = (j.min(axis=2) >= 245); w[:, :150] = False; w[:230] = False; w[480:] = False; w[:, 760:] = False
    lab, n = ni.label(w); sizes = ni.sum(w, lab, range(1, n + 1)); k = 1 + int(np.argmax(sizes)); body = lab == k
    ys, xs = np.nonzero(body); near = ni.binary_dilation(body, iterations=14); black = near & (j.max(axis=2) <= 40)
    d = np.abs(a - j).max(axis=2)
    print(f, 'arrow white body %d px at x %d to %d, y %d to %d: %d px differ, largest %d | its black edge and hands %d px: %d px differ, largest %d | all within 14 px of the body: %d px differ, largest %d' % (body.sum(), xs.min(), xs.max(), ys.min(), ys.max(), (d[body] > 0).sum(), d[body].max(), black.sum(), (d[black] > 0).sum(), d[black].max() if black.any() else 0, (d[near] > 0).sum(), d[near].max()))
