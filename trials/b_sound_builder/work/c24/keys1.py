import json
from lib import *
rng = np.random.default_rng(20261202)
PK = 0.158
def t(ms): return np.arange(int(SR * ms / 1000)) / SR
def mode(ms, f0, f1, glideMs, tauMs, attMs):
    x = t(ms); f = f1 + (f0 - f1) * np.exp(-x / (glideMs / 1000)); ph = 2 * np.pi * np.cumsum(f) / SR
    a = np.exp(-x / (tauMs / 1000)); n = int(SR * attMs / 1000); a[:n] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    return np.sin(ph) * a
def noise(ms, lo, hi, tauMs, attMs):
    x = t(ms); z = bp(rng.standard_normal(len(x) + 960), lo, hi)[480:480 + len(x)]; z /= np.abs(z).max()
    a = np.exp(-x / (tauMs / 1000)); n = max(1, int(SR * attMs / 1000)); a[:n] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    return z * a
def put(buf, x, atMs, g=1.0):
    i = int(SR * atMs / 1000); m = min(len(x), len(buf) - i); buf[i:i + m] += x[:m] * g
def finish(buf, lpHz, totalMs):
    y = lp(np.pad(buf, (0, 2400)), lpHz, 8)[:int(SR * totalMs / 1000)]
    return topeak(fade(y, 0.3, 8.0), PK)
def g(dbv): return 10 ** (dbv / 20)
def resamp(x, ratio):
    n = int(round(len(x) / ratio)); return ss.resample(x, n)
def draftA(i, space=False):
    r = 0.72 if space else 1.0; total = 90 if space else 74
    src = load('key-tap'); k6 = load('key-press.6')
    src = lp(src, 2200, 8); k6 = lp(k6, 1200, 6)
    if space: src = resamp(src, r); k6 = resamp(k6, r)
    buf = np.zeros(int(SR * 0.12))
    put(buf, fade(src[:int(SR * 0.045 / r)], 0.3, 10), 0)
    put(buf, fade(k6[:int(SR * 0.04 / r)], 0.3, 12), 0, g(-7 + 0.8 * (i % 3)))
    rel = lp(src, 1300, 6)
    put(buf, fade(rel[:int(SR * 0.024 / r)], 0.5, 10), (46 + 2 * (i % 4)) / (r if space else 1), g(-10 - 0.5 * (i % 2)))
    return finish(buf, 2400, total)
def draftB(i, space=False):
    r = 0.7 if space else 1.0; total = 90 if space else 80
    buf = np.zeros(int(SR * 0.12))
    put(buf, mode(70, 235 * r, 190 * r, 6, 15 / r ** 0.6, 3.0), 0)
    put(buf, mode(50, 380 * r, 330 * r, 5, 8 / r ** 0.6, 2.5), 0, g(-7))
    put(buf, noise(30, 220 * r, 1600 * r, 4.5, 1.2), 0, g(-10 + 0.6 * (i % 3)))
    at = (50 + 2 * (i % 4)) + (6 if space else 0)
    put(buf, mode(30, 250 * r, 225 * r, 4, 6.5, 2.0), at, g(-10 - 0.5 * (i % 2)))
    put(buf, noise(18, 300 * r, 1400 * r, 3, 1.0), at, g(-17))
    return finish(buf, 2600, total)
def draftC(i, space=False):
    r = 0.72 if space else 1.0; total = 90 if space else 84
    sk = lp(load('skip'), 2600, 8); kt = lp(load('key-tap'), 1500, 6)
    if space: sk = resamp(sk, r); kt = resamp(kt, r)
    buf = np.zeros(int(SR * 0.12))
    put(buf, fade(sk[:int(SR * 0.05 / r)], 0.3, 14), 0)
    rb = 0.86 if space else 1.0
    put(buf, mode(60, 170 * rb, 150 * rb, 8, 18 / r ** 0.6, 4.0), 0, g(-5 + 0.7 * (i % 3)))
    at = (52 + 2 * (i % 4)) + (4 if space else 0)
    put(buf, fade(kt[:int(SR * 0.022 / r)], 0.5, 9), at, g(-11 - 0.5 * (i % 2)))
    return finish(buf, 2800, total)
LEVELS = [0, -1.5, -0.7, -2.2, -0.4, -1.2]
TRIM = {'A': 0.0, 'B': -3.6, 'C': -3.6}
out = {}
def relDb(x):
    e = env(x, 3.0); n = len(x); a = e[:int(SR * 0.03)].max(); b = e[int(SR * 0.042):].max()
    return round(db(b) - db(a), 1)
for name, fn in (('A', draftA), ('B', draftB), ('C', draftC)):
    for i in range(6):
        y = fn(i) * g(LEVELS[i] + TRIM[name]); f = 'keys/key-press.%s.%d.wav' % (name, i + 1); save(f, y); p = profile(y); p['releaseDbUnderPress'] = relDb(y); out[f] = p
    y = fn(0, True) * g(TRIM[name]); f = 'keys/key-press.%s.space.wav' % name; save(f, y); p = profile(y); p['releaseDbUnderPress'] = relDb(y); out[f] = p
for i in range(1, 7):
    y = load('key-press.%d' % i); p = profile(y); p['releaseDbUnderPress'] = None; out['NOW key-press.%d' % i] = p
json.dump(out, open('keys/profile.json', 'w'), indent=1)
for k, p in out.items(): print(line(k.replace('keys/', '').replace('.wav', ''), p), '| release', p['releaseDbUnderPress'])
