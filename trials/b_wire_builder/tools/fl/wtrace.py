import json, sys, numpy as np
from PIL import Image
d = json.load(open('/tmp/fl/scr/walk-boxes.json')); by = {fr['f']: fr for fr in d['frames']}
names = sys.argv[3].split(';')
f = int(sys.argv[1]); which = sys.argv[2]; T = 8
fr = by.get(f)
if fr is None or fr.get('none'):
    x0, y0, x1, y1 = (566, 344, 752, 418) if which == 'button' else (545, 76, 780, 120)
else:
    xs = [p[0] for p in fr[which]]; ys = [p[1] for p in fr[which]]
    x0, y0, x1, y1 = int(min(xs) - 5), int(min(ys) - 5), int(max(xs) + 5), int(max(ys) + 5)
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
r = L('/tmp/fl/walk2-cb/f%06d.png' % f); c = L('/tmp/fl/walk4-off/f%06d.png' % f)
m = (np.abs(r - c).max(axis=2) >= T)[y0:y1 + 1, x0:x1 + 1]
print('frame', f, which, 'box', (x0, y0, x1, y1), 'px at 8+ in the counted draw', int(m.sum()))
for i, n in enumerate(names):
    try: t = L('/tmp/fl/wtrace-t1/f%06d-%d.png' % (f, i))
    except Exception: print(i, n, 'not drawn'); continue
    dd = (np.abs(r - t).max(axis=2) >= T)[y0:y1 + 1, x0:x1 + 1]
    print('  hidden: %-40s of those px still at 8+: %4d ; all px at 8+ in box: %5d ; whole picture vs counted draw: %d' % (n or '(none, trace baseline)', int((dd & m).sum()), int(dd.sum()), int((np.abs(c - t).max(axis=2) > 0).sum())))
