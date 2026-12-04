import sys, glob, os
from PIL import Image
import numpy as np
for f in sorted(glob.glob(sys.argv[1] + '/f*.png')):
    im = np.asarray(Image.open(f).convert('RGB').resize((480, 270))).astype(int)
    q = (im // 16)
    key = q[..., 0] * 256 + q[..., 1] * 16 + q[..., 2]
    vals, cnt = np.unique(key, return_counts=True)
    k = vals[cnt.argmax()]
    c = np.array([(k // 256) * 16 + 8, ((k // 16) % 16) * 16 + 8, (k % 16) * 16 + 8])
    near = (np.abs(im - c).max(axis=2) <= 12).mean()
    print(os.path.basename(f), 'flat share %.0f%%' % (near * 100), 'of colour', tuple(int(x) for x in c), 'FLAT' if near > 0.5 else '')
