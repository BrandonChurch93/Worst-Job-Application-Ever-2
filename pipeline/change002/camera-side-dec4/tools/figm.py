import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def figure(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int); H, W = a.shape[:2]; s = W / 1920
    limb = a.sum(axis=2) < 75
    limb = ndi.binary_opening(limb, iterations=max(1, int(2 * s)))
    lab, n = ndi.label(limb); sz = ndi.sum(limb, lab, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sz)[::-1][:6] if sz[i] > 1500 * s * s]
    out = []
    for i in keep:
        ys, xs = np.nonzero(lab == i); out.append((int(sz[i - 1]), int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())))
    return out, (W, H)
if __name__ == '__main__':
    for p in sys.argv[1:]:
        o, wh = figure(p); print(p, wh); [print('   blob px %d x %d..%d y %d..%d  under it to the edge %d' % (b + (wh[1] - 1 - b[4],))) for b in o]
