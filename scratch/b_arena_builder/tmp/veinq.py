import sys
from PIL import Image
import numpy as np
# bright melt px (R over 220, G over 90, B under 90) and red px (R over 140, R over 1.6 B) in a box at 960 wide
def q(p, box):
    im = Image.open(p).convert('RGB'); 
    if im.width != 960: im = im.resize((960, 540), Image.LANCZOS)
    a = np.asarray(im).astype(int); x0, x1, y0, y1 = box; a = a[y0:y1, x0:x1]
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    return int(((R > 220) & (G > 90) & (B < 90)).sum()), int(((R > 140) & (R > 1.6 * B)).sum())
box = (400, 900, 230, 520)
for tag in sys.argv[1].split(','):
    for f in sys.argv[2].split(','):
        try: print(tag, f, 'bright %d red %d' % q('/tmp/p197-%s-%s.png' % (f, tag), box))
        except Exception as e: print(tag, f, 'none', e)
