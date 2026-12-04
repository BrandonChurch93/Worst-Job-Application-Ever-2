import json, sys, hashlib, os
import numpy as np
from PIL import Image
K = ('at', 'seen', 'own', 'row', 'fighter', 'pointer', 'boss', 'eye', 'target')
def dig(p):
    d = json.load(open(p))
    held = d[-1]['frame'] if d else None
    rows = [r for r in d if r['frame'] == held and float(held) - 1 < float(r['at']) < float(held) + 1]
    full = hashlib.md5(json.dumps([[str(r.get(k)) for k in K] for r in rows]).encode()).hexdigest()[:8]
    allc = hashlib.md5(json.dumps([[str(r.get(k)) for k in ('frame',) + K] for r in d]).encode()).hexdigest()[:8]
    eyes = sorted({(str(r['row']), str(r['eye']), str(r['target'])) for r in rows})
    return held, len(d), len(rows), full, allc, len(eyes), [r['row'] for r in rows[-1:]]
def px(a, b):
    A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
    if A.shape != B.shape: return 'SIZE'
    return int((np.abs(A - B).max(axis=2) > 0).sum())
bad = 0
for side in ('off', 'on'):
    a = f'/tmp/k1/pf/T0-{side}'; b = f'/tmp/k1/pf/T1-{side}'
    print(f'lengths {side.upper()}: frame | file frame on screen | row | calls at frame T0, T1 | digest T0, T1 | whole-dump calls T0, T1 | whole-dump digest T0, T1 | lenses | px differ')
    for f in sorted(x for x in os.listdir(a) if x.endswith('.png')):
        n = f[3:-4]; da = dig(f'{a}/pose-f{n}.json'); db = dig(f'{b}/pose-f{n}.json'); p = px(f'{a}/{f}', f'{b}/{f}')
        ok = p == 0 and da[3] == db[3]
        bad += 0 if ok else 1
        print(f'{int(n)} | {da[0]} | {(da[6] or ["none"])[0]} | {da[2]}, {db[2]} | {da[3] if da[2] else "no rows"}, {db[3] if db[2] else "no rows"} | {da[1]}, {db[1]} | {da[4]}, {db[4]} | {da[5]} | {p}{"" if ok else "  <<<"}')
print('ROWS NOT EQUAL', bad)
