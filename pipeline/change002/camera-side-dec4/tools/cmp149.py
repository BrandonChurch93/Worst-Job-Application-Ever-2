import json, sys, hashlib, os
import numpy as np
from PIL import Image
K = ('at', 'seen', 'own', 'row', 'fighter', 'pointer', 'boss', 'eye', 'target')
E = ('own', 'row', 'fighter', 'eye', 'target')
def dig(p):
    d = json.load(open(p))
    held = d[-1]['frame'] if d else None
    rows = [r for r in d if r['frame'] == held and float(held) - 1 < float(r['at']) < float(held) + 1]
    full = hashlib.md5(json.dumps([[str(r.get(k)) for k in K] for r in rows]).encode()).hexdigest()[:8]
    lens = hashlib.md5(json.dumps([[str(r.get(k)) for k in E] for r in rows]).encode()).hexdigest()[:8]
    owns = sorted({round(float(r['own']), 3) for r in rows if r['own'] not in (None, 'None')})
    names = sorted({str(r['row']) for r in rows})
    eyes = len({str(r['eye']) for r in rows})
    return dict(held=held, n=len(rows), full=full, lens=lens, owns=owns, names=names, eyes=eyes)
def px(a, b):
    A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
    d = np.abs(A - B).max(axis=2)
    return int((d > 0).sum()), int((d > 24).sum())
C, x, y = sys.argv[1], sys.argv[2], sys.argv[3]
a = f'/tmp/k1/pf/{C}-{x}'; b = f'/tmp/k1/pf/{C}-{y}'
fs = sorted(f for f in os.listdir(a) if f.endswith('.png') and os.path.exists(f'{b}/{f}'))
bad = 0; out = []
for f in fs:
    n = f[3:-4]; da = dig(f'{a}/pose-f{n}.json'); db = dig(f'{b}/pose-f{n}.json'); p0, p24 = px(f'{a}/{f}', f'{b}/{f}')
    same = da['lens'] == db['lens'] and p0 == 0
    bad += 0 if same else 1
    out.append(f"{int(n)} | file {da['held']} | {','.join(da['names'])} / {','.join(db['names'])} | own {da['owns'][0] if da['owns'] else '-'}..{da['owns'][-1] if da['owns'] else '-'} / {db['owns'][0] if db['owns'] else '-'}..{db['owns'][-1] if db['owns'] else '-'} | calls {da['n']}, {db['n']} | eyes {da['eyes']}, {db['eyes']} | lens digest {da['lens']} {'=' if da['lens'] == db['lens'] else '!='} {db['lens']} | full {'=' if da['full'] == db['full'] else '!='} | px differ {p0} (over 24: {p24})")
print(f'{C}: side {x} against side {y}: played | file frame on screen | rows | own frames | calls | distinct eyes | lens digest | full digest | px')
print('\n'.join(out)); print(f'FRAMES {len(fs)} NOT EQUAL {bad}')
