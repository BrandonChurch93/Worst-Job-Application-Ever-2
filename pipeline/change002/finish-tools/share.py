import sys, glob
from PIL import Image
import numpy as np
for d in sys.argv[1:]:
    for f in sorted(glob.glob(d + '/f*.png')):
        a = np.asarray(Image.open(f).convert('RGB')).astype(int)
        w = (a.min(axis=2) > 240).mean()
        print(f.split('/')[-1], 'white share %.3f' % w, 'mean %.0f' % a.mean())
