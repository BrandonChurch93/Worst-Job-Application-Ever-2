import sys, json, glob, os, math
import numpy as np
from PIL import Image
def axis(path, box=None):
    im = np.asarray(Image.open(path).convert('L')).astype(float)
    x0, y0, x1, y1 = box or (252, 300, 352, 396)
    w = im[y0:y1, x0:x1]
    ys, xs = np.nonzero(w < 70)
    if len(xs) < 20: return None
    cx, cy = xs.mean(), ys.mean()
    c = np.cov(np.vstack([xs - cx, ys - cy]))
    v, e = np.linalg.eigh(c)
    d = e[:, 1]
    if d[1] > 0: d = -d
    return math.degrees(math.atan2(d[0], -d[1])), cx + x0, cy + y0, len(xs)
if __name__ == '__main__':
    d = sys.argv[1]; out = {}
    for p in sorted(glob.glob(d + '/f*.png')):
        f = int(os.path.basename(p)[1:-4]); a = axis(p)
        out[f] = a
    json.dump(out, open(sys.argv[2], 'w'))
    for f in sorted(out):
        a = out[f]
        print(f, 'none' if a is None else '%.1f at %.1f,%.1f n=%d' % a)
