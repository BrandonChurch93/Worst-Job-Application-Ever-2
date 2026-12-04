import runpy, sys, io, contextlib, numpy as np
sys.argv = ['seq5.py'] + sys.argv[1:]
with contextlib.redirect_stdout(io.StringIO()): G = runpy.run_path('seq5.py')
st = G['stems']; M = G['M']; N0 = G['N0']; NF = G['NF']; ROOF = G['ROOF']; mix = G['mix']
f = lambda x, n: round(float(10 * np.log10((x[n * 800:(n + 1) * 800] ** 2).mean() + 1e-12)), 1)
for k in ('payout', 'payout, the blow on the roof', 'landing on the carpet', 'knock on the gate of the drain', 'roll', 'roll-tube', 'fire-roar', 'air-rush', 'glass-rattle', 'fire-hiss', 'comet-blow'):
    print(k, [f(st[k] * M, n) for n in range(ROOF - 3, NF)])
print('mix', [f(mix, n) for n in range(ROOF - 3, NF)]); print('frames', ROOF - 3 + N0, NF + N0)
