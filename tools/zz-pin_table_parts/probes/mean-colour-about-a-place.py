# Scratch probe (never wired): the mean colour inside a round of a drawn picture and in a band round it, for each picture named, and how
# many pixels differ from the first picture named.
#   python3 mean-colour-about-a-place.py ACROSS DOWN RADIUS FIRST.png OTHER.png ...
import sys
from PIL import Image
import numpy as np
cx, cy, r = float(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3])
base = np.asarray(Image.open(sys.argv[4]).convert('RGB')).astype(float)
yy, xx = np.mgrid[0:base.shape[0], 0:base.shape[1]]
d = np.hypot(xx - cx, yy - cy) / r
inside, ring = d < 0.85, (d > 1.15) & (d < 1.8)
for p in sys.argv[4:]:
    im = np.asarray(Image.open(p).convert('RGB')).astype(float)
    diff = np.abs(im - base).max(2)
    print(p, 'inside', im[inside].mean(0).round(0), 'round', im[ring].mean(0).round(0), 'bright share of the round', round(100 * (im.mean(2)[d < 0.95] > 225).mean()), 'in 100 | pixels differing', int((diff > 0).sum()), 'greatest', int(diff.max()))
