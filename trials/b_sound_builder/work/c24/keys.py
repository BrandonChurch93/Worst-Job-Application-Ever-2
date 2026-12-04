import json
from lib import *
PK = 0.158
def g(dbv): return 10 ** (dbv / 20)
def t(ms): return np.arange(int(SR * ms / 1000)) / SR
def burst(rng, ms, lo, hi, tauMs, attMs, order=2):
    x = t(ms); z = bp(rng.standard_normal(len(x) + 1920), lo, hi, order)[960:960 + len(x)]; z /= np.abs(z).max()
    a = np.exp(-x / (tauMs / 1000)); n = max(1, int(SR * attMs / 1000)); a[:n] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    return z * a
def put(buf, x, atMs, gain=1.0):
    i = int(SR * atMs / 1000); m = min(len(x), len(buf) - i); buf[i:i + m] += x[:m] * gain
def finish(buf, lpHz, totalMs, pk):
    y = lp(np.pad(buf, (0, 2400)), lpHz, 8)[:int(SR * totalMs / 1000)]
    return topeak(fade(y, 0.3, 10.0), pk)
def onset(x):
    e = np.abs(x); i = int(np.argmax(e >= e.max() * 0.1)); return x[max(0, i - 24):]
def draftA(i, space=False):
    rng = np.random.default_rng(100 + i + (50 if space else 0))
    src = onset(lp(load('key-press.%d' % (i + 1)), 2600, 8)); buf = np.zeros(int(SR * 0.12))
    put(buf, topeak(fade(src[:int(SR * 0.05)], 0.3, 18), 1.0), 0, g(-7))
    lo, hi = (120, 380) if space else (150, 520)
    put(buf, burst(rng, 60, lo, hi, 16 if space else 11, 3.0), 0, 1.0)
    at = 50 + 2 * (i % 4) + (8 if space else 0)
    put(buf, burst(rng, 22, 350, 1500, 4.5, 1.5), at, g(-11 - 0.5 * (i % 2)))
    return finish(buf, 2800, 90 if space else 82, PK)
def draftB(i, space=False):
    rng = np.random.default_rng(200 + i + (50 if space else 0)); buf = np.zeros(int(SR * 0.12))
    lo, hi = (120, 420) if space else (140, 640)
    put(buf, burst(rng, 60, lo, hi, 15 if space else 10.5, 3.5), 0, 1.0)
    put(buf, burst(rng, 30, 700, 2300, 5.0, 2.0), 0, g(-10 + 1.2 * ((i % 3) - 1)))
    at = 48 + 2 * (i % 4) + (8 if space else 0)
    put(buf, burst(rng, 22, 300, 1700, 4.5, 1.5), at, g(-11 - 0.5 * (i % 2)))
    return finish(buf, 2600, 90 if space else 80, PK)
def draftC(i, space=False):
    rng = np.random.default_rng(300 + i + (50 if space else 0)); buf = np.zeros(int(SR * 0.12))
    name = ['key-tap', 'skip', 'letter-drop'][i % 3]
    src = onset(lp(load(name), 2500, 8))
    put(buf, topeak(fade(src[:int(SR * 0.045)], 0.3, 16), 1.0), 0, g(-3))
    lo, hi = (120, 360) if space else (140, 480)
    put(buf, burst(rng, 60, lo, hi, 15 if space else 10, 3.0), 0, g(-2))
    at = 50 + 2 * (i % 4) + (8 if space else 0)
    rel = onset(lp(load('key-tap'), 1500, 6))
    put(buf, topeak(fade(rel[:int(SR * 0.02)], 0.5, 9), 1.0), at, g(-12 - 0.5 * (i % 2)))
    return finish(buf, 2700, 90 if space else 80, PK)
LEVELS = [0, -1.5, -0.7, -2.2, -0.4, -1.2]
TRIM = json.load(open('keys/trim.json'))
out = {}
def relDb(x):
    e = env(x, 3.0); a = e[:int(SR * 0.03)].max(); b = e[int(SR * 0.044):].max()
    return round(db(b) - db(a), 1)
for name, fn in (('A', draftA), ('B', draftB), ('C', draftC)):
    for i in range(6):
        y = fn(i) * g(LEVELS[i] + TRIM[name]); f = 'keys/key-press.%s.%d.wav' % (name, i + 1); save(f, y); p = profile(y); p['releaseDbUnderPress'] = relDb(y); out[f] = p
    y = fn(0, True) * g(TRIM[name]); f = 'keys/key-press.%s.space.wav' % name; save(f, y); p = profile(y); p['releaseDbUnderPress'] = relDb(y); out[f] = p
for i in range(1, 7):
    y = load('key-press.%d' % i); p = profile(y); p['releaseDbUnderPress'] = None; out['NOW key-press.%d' % i] = p
json.dump(out, open('keys/profile.json', 'w'), indent=1)
for k, p in out.items(): print(line(k.replace('keys/', '').replace('.wav', ''), p), '| release', p['releaseDbUnderPress'])
