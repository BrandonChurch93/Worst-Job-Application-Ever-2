import sys, json, numpy as np, soundfile as sf
J = json.load(open('join.json')); x, sr = sf.read(J['file']); x = x if x.ndim == 1 else x.mean(1); fr = json.load(open(sys.argv[1] + '/pinball-take.json'))['frames']
db = lambda v: round(float(10 * np.log10(np.mean(v ** 2) + 1e-12)), 1)
out = {}
for c in ('click1', 'click2', 'click3'):
    n = fr[c]; s = n * 800; pre = [db(x[(n - k) * 800:(n - k + 1) * 800]) for k in range(6, 0, -1)]; ck = db(x[s:s + 1152]); w10 = max(db(x[i:i + 480]) for i in range(s - 4800, s - 479, 80))
    out[c] = {'frame': n, 'click 24 ms': ck, 'six frames before, by frame': pre, 'loudest of them': max(pre), 'click over it': round(ck - max(pre), 1), 'loudest 10 ms in the six frames': w10, '24 ms before': db(x[s - 1152:s]), 'three frames from it': db(x[s:s + 2400]), 'six frames after, by frame': [db(x[(n + k) * 800:(n + k + 1) * 800]) for k in range(0, 6)]}
    print(c, out[c])
json.dump(out, open('clickm.json', 'w'), indent=1)
