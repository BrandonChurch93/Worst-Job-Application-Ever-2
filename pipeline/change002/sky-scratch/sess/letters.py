import sys, glob, re, numpy as np
from PIL import Image
d = sys.argv[1]
base = glob.glob(d + '/040-boss.unfold.2-0.png')[0]
a = np.asarray(Image.open(base).convert('RGBA')).astype(int)
al = a[..., 3]
ys, xs = np.nonzero(al > 200)
box = (xs.min(), ys.min(), xs.max(), ys.max())
solid = al > 200
cols, n = np.unique(a[solid][:, :3], axis=0, return_counts=True)
bg = cols[n.argmax()]
dist = np.abs(a[..., :3] - bg).sum(axis=2)
far = dist[solid].max()
letter = solid & (dist > far / 2)
print('picture', a.shape[1], a.shape[0], 'panel solid box', box, 'ground', bg.tolist(), 'letter pixels', int(letter.sum()))
rows = []
for f in sorted(glob.glob(d + '/040-boss.unfold.2-0-hole-*.png'), key=lambda s: int(re.search(r'hole-(\d+)', s).group(1))):
    fr = int(re.search(r'hole-(\d+)', f).group(1))
    h = np.asarray(Image.open(f).convert('RGBA')).astype(int)[..., 3]
    cut = al - h
    anyc = int((letter & (cut > 0)).sum())
    half = int((letter & (cut * 2 >= al)).sum())
    rows.append((fr, int((cut > 0).sum()), anyc, half))
print('hole frames', len(rows), rows[0][0], 'to', rows[-1][0])
la = [r for r in rows if r[2] > 0]
lh = [r for r in rows if r[3] > 0]
print('frames with any letter pixel under the arrow', len(la), (la[0][0], la[-1][0]) if la else None)
print('frames with a letter pixel at least half covered', len(lh), (lh[0][0], lh[-1][0]) if lh else None)
print('frame cut letterAny letterHalf')
for r in rows: print(*r)
