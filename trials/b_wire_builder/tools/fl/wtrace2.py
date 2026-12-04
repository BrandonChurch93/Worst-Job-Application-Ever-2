import json, sys, numpy as np
from PIL import Image
d = json.load(open('/tmp/fl/scr/walk-boxes.json')); by = {fr['f']: fr for fr in d['frames']}
pairs = [('none', 0, 0), ('wounds', 1, 1), ('ground', 3, 2), ('boss-look1', 4, 3), ('lava', 7, 4), ('finish', 8, 5)]
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
for f, which in ((10114, 'button'), (10114, 'words'), (10130, 'button'), (10130, 'words')):
    fr = by[f]
    xs = [p[0] for p in fr[which]]; ys = [p[1] for p in fr[which]]
    pad = 5 if which == 'button' else 0
    x0, y0, x1, y1 = int(min(xs) - pad), int(min(ys) - pad), int(max(xs) + pad), int(max(ys) + pad)
    print('frame', f, which, 'box', (x0, y0, x1, y1))
    for n, i, j in pairs:
        try: a = L('/tmp/fl/wtrace-cb8/f%06d-%d.png' % (f, j)); b = L('/tmp/fl/wtrace-t1/f%06d-%d.png' % (f, i))
        except Exception as e: print('  ', n, 'not drawn'); continue
        df = np.abs(a - b).max(axis=2)
        bx = df[y0:y1 + 1, x0:x1 + 1]
        print('   hidden on both sides: %-11s box px at 8+: %4d any: %5d largest %3d ; whole picture at 8+: %d' % (n, int((bx >= 8).sum()), int((bx > 0).sum()), int(bx.max()), int((df >= 8).sum())))
