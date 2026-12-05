import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
wav, ck = sys.argv[1], sys.argv[2]; x = sf.read(wav)[0]; x = x[:, 0] if x.ndim > 1 else x; SR = 48000; SPF = 800
nm = {q['name']: q['n'] for q in json.load(open(ck + '/pinball-take.json'))['names']}
db = lambda v: float(10 * np.log10((v ** 2).mean() + 1e-12))
def band(lo, hi):
    if lo is None and hi is None: return x
    sos = butter(4, hi, 'lowpass', fs=SR, output='sos') if lo is None else butter(4, lo, 'highpass', fs=SR, output='sos') if hi is None else butter(4, [lo, hi], 'bandpass', fs=SR, output='sos')
    return sosfiltfilt(sos, x)
def rise(y, n):
    t = n * SPF; a = y[t:t + 1920]; best = max(db(a[i:i + 960]) for i in range(0, 961, 48)); bef = db(y[t - 2880:t - 480]); return round(best - bef, 1), round(best, 1), round(bef, 1)
t3 = lambda y, n: round(db(y[n * SPF:(n + 3) * SPF]), 1)
for spec in sys.argv[3:]:
    name, lo, hi = (spec.split(':') + ['', ''])[:3]; lo = float(lo) if lo else None; hi = float(hi) if hi else None; y = band(lo, hi); n = nm[name]
    print(name, n, 'band', lo, hi, 'rise, loudest 20 ms, before:', rise(y, n), 'three frames:', t3(y, n))
