#!/usr/bin/env python3
# usage: walk-check.py A_DIR B_DIR SHIFT [OUT.tsv]  : frames of A (file numbers f) against B (f+SHIFT), every frame of A that walk-boxes.json has
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw
A, B, SHIFT = sys.argv[1], sys.argv[2], int(sys.argv[3])
out = sys.argv[4] if len(sys.argv) > 4 else None
d = json.load(open('/tmp/fl/scr/walk-boxes.json'))
pg = d['page']
def flat(x, y): return (x - 300.0, y - 270.0)
def bbox(pts, pad):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return (min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad)
rows = []
tot = {'button': [0, 0, 0], 'words': [0, 0, 0], 'walk': [0, 0, 0]}
worst = {}
n = 0
for fr in d['frames']:
    f = fr['f']
    a = os.path.join(A, 'f%06d.png' % f); b = os.path.join(B, 'f%06d.png' % (f + SHIFT))
    if not (os.path.exists(a) and os.path.exists(b)): continue
    n += 1
    ia = np.asarray(Image.open(a).convert('RGB')).astype(int); ib = np.asarray(Image.open(b).convert('RGB')).astype(int)
    df = np.abs(ia - ib).max(axis=2)
    h, w = df.shape
    if fr.get('none'):
        reg = {'button': (566, 344, 752, 418), 'words': (545, 76, 780, 120)}
        l = pg['walk']; vx = l['to']['x'] - l['from']['x']; vy = l['to']['y'] - l['from']['y']; m = (vx * vx + vy * vy) ** 0.5; hh = pg['half']
        walk = [flat(l['from']['x'] - vy / m * hh, l['from']['y'] + vx / m * hh), flat(l['to']['x'] - vy / m * hh, l['to']['y'] + vx / m * hh), flat(l['to']['x'] + vy / m * hh, l['to']['y'] - vx / m * hh), flat(l['from']['x'] + vy / m * hh, l['from']['y'] - vx / m * hh)]
    else:
        reg = {'button': bbox(fr['button'], 5), 'words': bbox(fr['words'], 0)}
        walk = [tuple(p) for p in fr['walk']]
    line = [str(f), str(f + SHIFT)]
    for name in ('button', 'words', 'walk'):
        mask = Image.new('L', (w, h), 0); dr = ImageDraw.Draw(mask)
        if name == 'walk': dr.polygon(walk, fill=1)
        else:
            x0, y0, x1, y1 = reg[name]; dr.rectangle((x0, y0, x1, y1), fill=1)
        mk = np.asarray(mask).astype(bool)
        v = df[mk]
        c = int((v > 0).sum()); c8 = int((v >= 8).sum()); mx = int(v.max()) if v.size else 0
        line += [str(c), str(c8), str(mx)]
        tot[name][0] += c; tot[name][1] += c8; tot[name][2] = max(tot[name][2], mx)
        if name not in worst or c8 > worst[name][1] or (c8 == worst[name][1] and c > worst[name][2]): worst[name] = (f, c8, c, mx)
    rows.append('\t'.join(line))
print('frames', n)
for k in tot: print(k, 'sum px', tot[k][0], 'sum at 8+', tot[k][1], 'largest', tot[k][2], 'worst frame', worst.get(k))
if out: open(out, 'w').write('f\tf2\tbutton\tbutton8\tbuttonmax\twords\twords8\twordsmax\twalk\twalk8\twalkmax\n' + '\n'.join(rows) + '\n')
