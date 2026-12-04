#!/usr/bin/env python3
# gate.py NEWDIR OLDDIR FIRST LAST [boxes "x0,y0,x1,y1;..."]  : per even frame, px differing (any channel), px >=8 levels, max level, bbox, px outside the boxes. Reads only.
import sys, os, numpy as np
from PIL import Image
new, old, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
boxes = [tuple(int(v) for v in s.split(',')) for s in sys.argv[5].split(';')] if len(sys.argv) > 5 and sys.argv[5] else []
quiet = len(sys.argv) > 6
tot = dict(n=0, eq=0, miss=0, px=0, px8=0, out=0, out8=0, black=0, mx=0)
for f in range(a, b + 1, 2):
    pn, po = f'{new}/f-{f:05d}.png', f'{old}/f-{f:05d}.png'
    if not (os.path.exists(pn) and os.path.exists(po)): tot['miss'] += 1; continue
    A = np.asarray(Image.open(pn).convert('RGB')).astype(np.int16); B = np.asarray(Image.open(po).convert('RGB')).astype(np.int16)
    tot['n'] += 1
    if A.max() == 0: tot['black'] += 1
    d = np.abs(A - B).max(axis=2); m = d > 0; px = int(m.sum()); px8 = int((d >= 8).sum())
    if px == 0: tot['eq'] += 1; 
    out = out8 = 0; bb = ''
    if px:
        ys, xs = np.nonzero(m); bb = f'x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}'
        keep = np.ones_like(m)
        for (x0, y0, x1, y1) in boxes: keep[y0:y1 + 1, x0:x1 + 1] = False
        out = int((m & keep).sum()); out8 = int(((d >= 8) & keep).sum())
    tot['px'] += px; tot['px8'] += px8; tot['out'] += out; tot['out8'] += out8; tot['mx'] = max(tot['mx'], int(d.max()))
    if not quiet or (boxes and out) or (not boxes and px): print(f'{f}: differ {px} px, >=8 levels {px8}, max {int(d.max())}, {bb}' + (f', outside boxes {out} px ({out8} >=8)' if boxes else '') + (' ALL BLACK' if A.max() == 0 else ''))
print('TOTAL', a, b, tot)
