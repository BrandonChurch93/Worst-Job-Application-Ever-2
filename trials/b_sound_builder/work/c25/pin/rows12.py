import json, sys, numpy as np, soundfile as sf
d = json.load(open(sys.argv[1] + '/contacts-laid.json')); rows = d['rows'] if isinstance(d, dict) else d; x, sr = sf.read(sys.argv[2]); x = x[:, 0]; a, b = int(sys.argv[3]), int(sys.argv[4])
t3 = lambda n: round(float(10 * np.log10((x[n * 800:(n + 3) * 800] ** 2).mean() + 1e-12)), 1); K = list(rows[0].keys())
for r in rows:
    if a <= r['frame'] <= b: print(r['frame'], '+'.join(r['names']), '|', r['kind'], '|', (r['cue'] or '')[:38], '|', r['laid by'], '| alone', r[K[7]], 'over', r[K[8]], 'duck', r[K[11]], 'up', r[K[12]], 'rise', r[K[14]], 't3', t3(r['frame']))
