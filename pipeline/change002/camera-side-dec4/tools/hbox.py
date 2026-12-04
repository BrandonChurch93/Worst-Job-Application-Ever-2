import sys, glob, os
from PIL import Image
import numpy as np
from scipy import ndimage
for d in sys.argv[1:]:
    for a in sorted(glob.glob(d + '/none-f*.png')):
        b = a.replace('none-f', 'him-f')
        if not os.path.exists(b): continue
        A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
        m = np.abs(A - B).max(axis=2) > int(os.environ.get("TH", "50"))
        m = ndimage.binary_opening(m, iterations=1)
        lab, n = ndimage.label(m)
        if not n: print(a, 'NO MASK'); continue
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= max(40, sizes.max() * 0.03)])
        ys, xs = np.nonzero(keep)
        H, W = m.shape
        played = int(os.path.basename(a)[6:12])
        print(d.split('/')[-1], 'played', played, 'own', played - 566, 'size', W, H, 'box x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), '| room L', xs.min(), 'R', W - 1 - xs.max(), 'T', ys.min(), 'B', H - 1 - ys.max(), '| wide', xs.max() - xs.min() + 1, 'tall', ys.max() - ys.min() + 1, 'px', int(keep.sum()), 'parts', n)
