# Red px (R over 140 and R over 1.6 B) in the Builder's four regions, at 960 by 540, a box about the button and 12 px out excluded.
import sys
from PIL import Image
import numpy as np
tags = sys.argv[1].split(','); frames = [int(f) for f in sys.argv[2].split(',')]
REG = (('low strip x 400 to 760, y 440 to 535', 400, 760, 440, 535), ('east x 760 to 960, y 180 to 440', 760, 960, 180, 440), ('trench x 300 to 960, y 200 to 540', 300, 960, 200, 540), ('whole tile', 0, 960, 0, 540))
BOX = {'button': (566, 752, 344, 418), 'cap': (572, 745, 351, 406)}
out = {}
for which, (bx0, bx1, by0, by1) in BOX.items():
    for t in tags:
        for f in frames:
            a = np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
            assert a.shape[:2] == (540, 960), a.shape
            red = (a[..., 0] > 140) & (a[..., 0] > 1.6 * a[..., 2])
            red[max(by0 - 12, 0):by1 + 13, bx0 - 12:bx1 + 13] = False
            for n, x0, x1, y0, y1 in REG:
                out[(which, t, f, n)] = int(red[y0:y1 + 1 if y1 < 540 else 540, x0:x1 + 1 if x1 < 960 else 960].sum())
for which in BOX:
    print('EXCLUDED: the', which, 'box x %d to %d, y %d to %d and 12 px out' % BOX[which])
    for n, *_ in REG:
        for f in frames:
            v = [out[(which, t, f, n)] for t in tags]
            s = '  %-38s %d: ' % (n, f) + ' | '.join('%s %6d' % (t, x) for t, x in zip(tags, v))
            if len(v) == 2 and v[1] > 0: s += ' | %s in 100 of %s: %.1f' % (tags[0], tags[1], 100.0 * v[0] / v[1])
            print(s)
