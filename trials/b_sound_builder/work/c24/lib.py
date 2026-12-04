import numpy as np, scipy.signal as ss, soundfile as sf, sys, os
sys.path.insert(0, '../c19')
from pitchlib import measure
SR = 48000
KEPT = '/tmp/wjae-m55/audio/kept/'
def load(name):
    p = name if name.endswith('.wav') else KEPT + name + '.wav'
    y, sr = sf.read(p, dtype='float64')
    if y.ndim > 1: y = y.mean(axis=1)
    assert sr == SR
    return y
def db(v): return 20 * np.log10(max(float(v), 1e-12))
def rms(x): return float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0
def bands(x, edges=(50, 110, 120, 500, 3000)):
    n = max(len(x), SR)
    X = np.abs(np.fft.rfft(x, n)) ** 2; f = np.fft.rfftfreq(n, 1 / SR); tot = X.sum() + 1e-30
    sh = lambda a, b: float(X[(f >= a) & (f < b)].sum() / tot)
    cen = float((f * X).sum() / tot)
    return dict(under50=sh(0, 50), b50_110=sh(50, 110), b120_500=sh(120, 500), b500_3k=sh(500, 3000), over3k=sh(3000, 24000), centroidHz=round(cen))
def env(x, ms=2.0):
    w = int(SR * ms / 1000); return np.sqrt(np.convolve(x * x, np.ones(w) / w, mode='same'))
def lengthMs(x, down=40):
    e = np.abs(x); t = e.max() * 10 ** (-down / 20); i = np.nonzero(e >= t)[0]
    return round((i[-1] - i[0] + 1) / SR * 1000, 1) if len(i) else 0.0
def ringOver(x, hz=3000):
    h = ss.sosfiltfilt(ss.butter(6, hz, 'highpass', fs=SR, output='sos'), np.pad(x, (0, 4800)))
    e = env(h, 1.0); pk = e.max()
    if pk <= 0: return dict(levelDb=-200.0, ms=0.0)
    i = np.nonzero(e >= pk * 10 ** (-20 / 20))[0]
    return dict(levelDb=round(db(np.abs(h).max()) - db(np.abs(x).max()), 1), ms=round((i[-1] - i[0] + 1) / SR * 1000, 1))
def profile(x):
    b = bands(x); r = ringOver(x); m = measure(x, SR)
    return dict(seconds=round(len(x) / SR, 4), peak=round(float(np.abs(x).max()), 3), rmsDb=round(db(rms(x)), 1), lengthMsTo40=lengthMs(x, 40), lengthMsTo20=lengthMs(x, 20),
                shares={k: round(v, 3) for k, v in b.items() if k != 'centroidHz'}, centroidHz=b['centroidHz'],
                over3kPeakDbUnderPeak=r['levelDb'], over3kMsWithin20dB=r['ms'], pitch=m['cls'], pitchKind=m['kind'], tonalShare=m['tonalShare'], longestPitchedMs=m['longestPitchedMs'])
def line(name, p):
    s = p['shares']
    return '%-26s %6.1f ms to -40 (%5.1f to -20) peak %.3f rms %6.1f | <50 %.2f 50-110 %.2f 120-500 %.2f 500-3k %.2f >3k %.2f | centroid %5d Hz | >3k peak %6.1f dB, %5.1f ms | %s %s share %.2f' % (
        name, p['lengthMsTo40'], p['lengthMsTo20'], p['peak'], p['rmsDb'], s['under50'], s['b50_110'], s['b120_500'], s['b500_3k'], s['over3k'], p['centroidHz'], p['over3kPeakDbUnderPeak'], p['over3kMsWithin20dB'], p['pitch'], p['pitchKind'], p['tonalShare'])
def lp(x, hz, order=6): return ss.sosfiltfilt(ss.butter(order, hz, 'lowpass', fs=SR, output='sos'), x)
def hp(x, hz, order=4): return ss.sosfiltfilt(ss.butter(order, hz, 'highpass', fs=SR, output='sos'), x)
def bp(x, lo, hi, order=2): return ss.sosfiltfilt(ss.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def fade(x, inMs=0.5, outMs=5.0):
    x = x.copy(); a = int(SR * inMs / 1000); b = int(SR * outMs / 1000)
    if a > 0: x[:a] *= np.linspace(0, 1, a)
    if b > 0: x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return x
def topeak(x, pk): return x * (pk / max(float(np.abs(x).max()), 1e-12))
def save(path, x): sf.write(path, x, SR, subtype='PCM_24')
