#!/usr/bin/env python3
# usage: sparks.py RULER_DIR B_DIR SHIFT [LEVEL]  : frames 10070..10129 that both have; patches in the button's box differing by LEVEL or more
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage
A, B, SHIFT = sys.argv[1], sys.argv[2], int(sys.argv[3])
T = int(sys.argv[4]) if len(sys.argv) > 4 else 24
d = json.load(open('/tmp/fl/scr/walk-boxes.json'))
by = {fr['f']: fr for fr in d['frames']}
prev = None; pf = None
over = 0; big = 0; same = 0; n = 0
for f in range(10070, 10130):
    a = os.path.join(A, 'f%06d.png' % f); b = os.path.join(B, 'f%06d.png' % (f + SHIFT))
    if not (os.path.exists(a) and os.path.exists(b)): prev = None; continue
    fr = by.get(f) or by.get(f - 1) or by.get(f + 1)
    if fr is None or fr.get('none'): x0, y0, x1, y1 = 566, 344, 752, 418
    else:
        xs = [p[0] for p in fr['button']]; ys = [p[1] for p in fr['button']]
        x0, y0, x1, y1 = int(min(xs) - 5), int(min(ys) - 5), int(max(xs) + 5), int(max(ys) + 5)
    ia = np.asarray(Image.open(a).convert('RGB')).astype(int); ib = np.asarray(Image.open(b).convert('RGB')).astype(int)
    df = np.abs(ia - ib).max(axis=2)[y0:y1 + 1, x0:x1 + 1]
    lab, k = ndimage.label(df >= T, structure=np.ones((3, 3)))
    pts = [np.argwhere(lab == i) for i in range(1, k + 1)]
    par = list(range(k))
    def root(i):
        while par[i] != i: i = par[i]
        return i
    for i in range(k):
        for j in range(i + 1, k):
            dd = pts[i][:, None, :] - pts[j][None, :, :]
            if np.sqrt((dd ** 2).sum(axis=2)).min() <= 3.0: par[root(j)] = root(i)
    groups = {}
    for i in range(k): groups.setdefault(root(i), []).append(pts[i])
    spots = []
    for g in groups.values():
        p = np.concatenate(g); area = len(p); hgt = p[:, 0].max() - p[:, 0].min() + 1; wid = p[:, 1].max() - p[:, 1].min() + 1
        spots.append((area, int(max(hgt, wid)), x0 + p[:, 1].mean(), y0 + p[:, 0].mean()))
    n += 1
    rep = 0
    if prev is not None and pf == f - 1:
        for s in spots:
            if any(abs(s[2] - p[2]) <= 2 and abs(s[3] - p[3]) <= 2 for p in prev): rep += 1
    if len(spots) > 3: over += 1
    if any(s[0] >= 12 or s[1] >= 12 for s in spots): big += 1
    if rep: same += 1
    print(f, 'patches', k, 'streaks', len(spots), 'largest area', max([s[0] for s in spots], default=0), 'longest', max([s[1] for s in spots], default=0), 'at the place of one on the frame before', rep if pf == f - 1 and prev is not None else 'n/a', 'box', (x0, y0, x1, y1))
    prev = spots; pf = f
print('frames', n, 'with more than 3:', over, 'with one of 12 px or more:', big, 'with one at the same place as the frame before:', same)
