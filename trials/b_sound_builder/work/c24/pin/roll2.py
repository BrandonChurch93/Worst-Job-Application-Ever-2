import sys, shutil
sys.path.insert(0, '.')
from lib import *
rng = np.random.default_rng(7)
def even(x, ms=50):
    e = env(x, ms); return x / np.maximum(e, rms(x) * 0.1)
def body(name, a, b): return even(load(name))[int(a * SR):int(b * SR)]
def grains(src, seconds, gms=40, hopms=5):
    g = int(gms / 1000 * SR); h = int(hopms / 1000 * SR); n = int(seconds * SR); w = np.hanning(g); out = np.zeros(n + g)
    for s in range(0, n, h):
        p = rng.integers(0, len(src) - g); out[s:s + g] += src[p:p + g] * w * rng.choice((-1.0, 1.0))
    return out[:n]
def wander(n, depthDb=2.5):
    w = ss.sosfiltfilt(ss.butter(2, [0.5, 4], 'bandpass', fs=SR, output='sos'), rng.standard_normal(n)); return 10 ** (depthDb * w / np.abs(w).max() / 20)
def report(name, y):
    w = int(0.05 * SR); e = [db(rms(y[i:i + w])) for i in range(0, len(y) - w + 1, w)]; m = measure(y, SR); b = bands(y)
    en = env(y, 20.0)[::480]; en = en - en.mean(); X = np.abs(np.fft.rfft(en)) ** 2; f = np.fft.rfftfreq(len(en), 480 / SR); k = np.argsort(X)[-3:][::-1]
    print('%-22s rms per 0.05 s spread %.1f dB | crest %.1f dB | pitch %s share %.3f | 120-500 %.2f 500-3k %.2f >3k %.2f centroid %d Hz | strongest beats %s a second' % (
        name, max(e) - min(e), db(np.abs(y).max()) - db(rms(y)), m['cls'], m['tonalShare'], b['b120_500'], b['b500_3k'], b['over3k'], b['centroidHz'], ', '.join('%.1f' % f[i] for i in k)))
tube = body('tube-run', 0.1, 1.3); ramp = body('ramp-roll', 0.3, 1.5)
tube /= rms(tube); ramp /= rms(ramp)
S = 5.0
A = {'floor': np.tile(load('pin/ts/roll-floor.wav'), 5), 'along': np.tile(load('pin/ts/roll-along.wav'), 5)}
gt = grains(tube, S); gr = grains(ramp, S); gt /= rms(gt); gr /= rms(gr)
B = {'floor': gt + gr * 10 ** (-6 / 20), 'along': gr + gt * 10 ** (-6 / 20)}
C = {k: v * wander(len(v)) for k, v in B.items()}
D = {'floor': lp(B['floor'], 700, 2) * wander(len(gt)), 'along': lp(B['along'], 1500, 2) * wander(len(gt))}
for nm, d in (('A', A), ('B', B), ('C', C), ('D', D)):
    for k, y in d.items():
        y = fade(topeak(y, 0.4), 20, 60); report('roll-%s-%s' % (nm, k), y); save('pin/snd/roll-%s-%s.wav' % (nm, k), y)
