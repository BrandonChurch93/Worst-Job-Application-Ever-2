# stroke.py DRAW FRAME [x0 x1 y0 y1]: the bright orange shapes (R>215, G>110, B<100) of a region of a 960 frame: px, box, longest run, widest (twice the deepest px's depth).
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
d, f = sys.argv[1], sys.argv[2]
x0, x1, y0, y1 = (int(v) for v in sys.argv[3:7]) if len(sys.argv) > 6 else (380, 900, 440, 535)
a = np.asarray(Image.open(f's47/{d}/f{f}.png').convert('RGB')).astype(int)[y0:y1, x0:x1]
m = (a[..., 0] > 215) & (a[..., 1] > 110) & (a[..., 2] < 100)
lab, n = nd.label(m, structure=np.ones((3, 3)))
dist = nd.distance_transform_edt(m)
rows = []
for i in range(1, n + 1):
    ys, xs = np.nonzero(lab == i)
    if len(ys) < 6: continue
    rows.append((len(ys), xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0, max(xs.max() - xs.min(), ys.max() - ys.min()) + 1, 2 * dist[lab == i].max()))
rows.sort(reverse=True)
print(f'{d} {f}: bright orange {int(m.sum())} film px in x {x0}-{x1} y {y0}-{y1}; shapes of 6 px or more: {len(rows)}')
for r in rows[:12]: print('  %4d px  x %d-%d  y %d-%d  long %d  wide %.1f' % r)
