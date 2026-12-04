# usage: like.py TRIAL JOIN FRAMES : the critic's low strip box, x 400 to 760, y 440 to 535 at 960 (half open, as his 2,803 on the join at 10370), and the whole tile and the east
import sys, numpy as np
from PIL import Image
red = lambda p: (lambda a: (a[..., 0] > 140) & (a[..., 0] > 1.6 * a[..., 2]))(np.asarray(Image.open(p).convert('RGB')).astype(int))
t, j = sys.argv[1], sys.argv[2]
for f in sys.argv[3].split(','):
    a, b = red('/tmp/p197-%s-%s.png' % (f, t)), red('/tmp/p197-%s-%s.png' % (f, j))
    for m in (a, b): m[344 - 12:418 + 13, 566 - 12:752 + 13] = False
    s = lambda m, x0, x1, y0, y1: int(m[y0:y1, x0:x1].sum())
    print('%s %s vs %s | low strip %d / %d = %.1f | whole %d / %d = %.1f | east %d / %d = %.1f' % (f, t, j, s(a, 400, 760, 440, 535), s(b, 400, 760, 440, 535), 100.0 * s(a, 400, 760, 440, 535) / s(b, 400, 760, 440, 535), s(a, 0, 960, 0, 540), s(b, 0, 960, 0, 540), 100.0 * s(a, 0, 960, 0, 540) / s(b, 0, 960, 0, 540), s(a, 760, 960, 180, 440), s(b, 760, 960, 180, 440), 100.0 * s(a, 760, 960, 180, 440) / s(b, 760, 960, 180, 440)))
