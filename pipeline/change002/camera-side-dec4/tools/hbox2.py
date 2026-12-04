import sys, glob, os, json
from PIL import Image
import numpy as np
from scipy import ndimage
def box(a, th=50):
    b = a.replace('none-f', 'him-f')
    A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
    m = ndimage.binary_opening(np.abs(A - B).max(axis=2) > th, iterations=1)
    lab, n = ndimage.label(m)
    if not n: return None
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    big = lab == (int(np.argmax(sizes)) + 1)
    for _ in range(3):
        near = ndimage.binary_dilation(big, iterations=14)
        ids = [i for i in np.unique(lab[near]) if i and sizes[i - 1] >= 25]
        big = np.isin(lab, ids)
    ys, xs = np.nonzero(big); H, W = m.shape
    return dict(x0=int(xs.min()), x1=int(xs.max()), y0=int(ys.min()), y1=int(ys.max()), L=int(xs.min()), R=int(W - 1 - xs.max()), T=int(ys.min()), B=int(H - 1 - ys.max()), wide=int(xs.max() - xs.min() + 1), tall=int(ys.max() - ys.min() + 1), px=int(big.sum()))
if __name__ == '__main__':
    out = {}
    for d in sys.argv[1:]:
        for a in sorted(glob.glob(d + '/none-f*.png')):
            if not os.path.exists(a.replace('none-f', 'him-f')): continue
            played = int(os.path.basename(a)[6:12]); r = box(a)
            out[f"{d.split('/')[-1]}:{played - 566}"] = r
            print(d.split('/')[-1], 'own', played - 566, 'played', played, r)
