import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
A, B, SHIFT = sys.argv[1], sys.argv[2], int(sys.argv[3])
frames = [int(x) for x in sys.argv[4].split(',')]
for f in frames:
    a = os.path.join(A, 'f%06d.png' % f); b = os.path.join(B, 'f%06d.png' % (f + SHIFT))
    if not (os.path.exists(a) and os.path.exists(b)): print(f, 'MISSING'); continue
    ia = np.asarray(Image.open(a).convert('RGB')).astype(int); ib = np.asarray(Image.open(b).convert('RGB')).astype(int)
    df = np.abs(ia - ib).max(axis=2)
    bx = df[344:419, 566:753]; wx = df[76:121, 545:781]
    lab, k = ndimage.label(df >= 24, structure=np.ones((3, 3)))
    ys, xs = np.nonzero(df >= 8)
    ext = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None
    print(f, f + SHIFT, 'whole frame px', int((df > 0).sum()), 'at 8+', int((df >= 8).sum()), 'at 24+', int((df >= 24).sum()), 'patches at 24+', k, 'button box at 8+', int((bx >= 8).sum()), 'any', int((bx > 0).sum()), 'words box at 8+', int((wx >= 8).sum()), 'any', int((wx > 0).sum()), 'extent of 8+', ext)
