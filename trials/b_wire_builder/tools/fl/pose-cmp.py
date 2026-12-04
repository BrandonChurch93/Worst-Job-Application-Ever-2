# usage: pose-cmp.py DIR_BEFORE NAME_BEFORE DIR_AFTER NAME_AFTER : per frame, the lens calls at the file frame on screen (the camera helper's rule), callers left out, and the two pictures pixel by pixel
import json, sys, glob, os
import numpy as np
from PIL import Image
A, na, B, nb = sys.argv[1:5]
bad = 0
def rows(p):
    d = json.load(open(p))
    if not d: return None, []
    held = d[-1]['frame']
    r = [x for x in d if x['frame'] == held and held - 1 < x['at'] < held + 1]
    f3 = lambda v: None if v is None else tuple(round(c, 3) for c in v)
    return held, [(round(x['at'], 4), None if x.get('own') is None else round(x['own'], 4), x.get('row'), f3(x.get('fighter')), f3(x['eye']), f3(x['target'])) for x in r]
for pa in sorted(glob.glob(A + '/pose-f*.json')):
    n = os.path.basename(pa)[6:12]
    pb = os.path.join(B, os.path.basename(pa))
    ha, ra = rows(pa); hb, rb = rows(pb)
    same = ra == rb and ha == hb
    eyes = sorted(set((r[2], r[4]) for r in ra)) == sorted(set((r[2], r[4]) for r in rb))
    x = np.asarray(Image.open(f'{A}/{na}-f{n}.png').convert('RGB')).astype(int); y = np.asarray(Image.open(f'{B}/{nb}-f{n}.png').convert('RGB')).astype(int)
    d = np.abs(x - y).max(axis=2)
    row = ra[-1][2] if ra else None
    print(f'played {int(n)} file frame {ha} row {row}: lens calls {len(ra)} and {len(rb)}, rows equal {same}, eyes equal {eyes}; picture px differing {int((d > 0).sum())}, largest {int(d.max())}')
    if not same or (d > 0).any(): bad += 1
print('frames with a difference', bad)
