# Pixels changing by 40 levels and more between even frames in the ground before the hull (x 400 to 959, y 340 to 539 of the 960 by 540 draw), lava apart.
import numpy as np
from PIL import Image
def a(f, t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)[340:540, 400:960]
def lava(p): return (p[..., 0] > 230) & (p[..., 1] > 110) & (p[..., 2] < 110)
for t in ('AY', 'QZ'):
    out = []
    for f in range(11686, 11704, 2):
        p, q = a(f, t), a(f + 2, t)
        ch = np.abs(p - q).max(axis=2) >= 40
        lv = lava(p) | lava(q)
        out.append(f'{f}-{f+2}: ground {int((ch & ~lv).sum())}, lava {int((ch & lv).sum())}')
    print(t, '; '.join(out))
