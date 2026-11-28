import hashlib, json, subprocess, sys, os
import numpy as np
from scipy import signal

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))

def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f64le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float64).copy()

def save(path, x):
    y = np.clip(x, -1, 1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', path], input=y.astype(np.float64).tobytes(), check=True)

def db(v):
    return 20 * np.log10(max(float(v), 1e-12))

def rms(x):
    return float(np.sqrt(np.mean(x * x))) if len(x) else 0.0

def butter(x, kind, hz, order=4):
    sos = signal.butter(order, hz, kind, fs=SR, output='sos')
    return signal.sosfilt(sos, x)

def zero(x, kind, hz, order=4):
    sos = signal.butter(order, hz, kind, fs=SR, output='sos')
    return signal.sosfiltfilt(sos, x)

# Play x at a speed that changes over the output: speed(t) for t in seconds of the output. 2 is an octave up.
def varispeed(x, seconds, speed):
    n = int(round(seconds * SR))
    t = np.arange(n) / SR
    pos = np.cumsum(speed(t)) - speed(t[:1])
    pos = pos[pos < len(x) - 1]
    i = pos.astype(int)
    f = pos - i
    return x[i] * (1 - f) + x[i + 1] * f

# The source repeated end to start with a crossfade, to last at least `seconds` of source time.
def looped(x, seconds, cross=0.3):
    c = int(cross * SR)
    out = x.copy()
    w = np.linspace(0, 1, c)
    while len(out) < seconds * SR:
        head = x[:c] * np.sqrt(w) + out[-c:] * np.sqrt(1 - w)
        out = np.concatenate([out[:-c], head, x[c:]])
    return out

def fit(x, seconds):
    n = int(round(seconds * SR))
    return np.concatenate([x, np.zeros(max(0, n - len(x)))])[:n]

def ramp(seconds, a, b, power=1.0):
    n = int(round(seconds * SR))
    return a + (b - a) * (np.linspace(0, 1, n) ** power)

def dbramp(seconds, a_db, b_db, power=1.0):
    return 10 ** (ramp(seconds, a_db, b_db, power) / 20)

# A filter whose corner moves: the sound is cut in short overlapping blocks, each filtered at its own corner.
def sweep(x, kind, hz_of_t, block=0.04, order=4):
    n = len(x)
    b = int(block * SR)
    hop = b // 2
    win = np.hanning(b)
    out = np.zeros(n + b)
    xx = np.concatenate([x, np.zeros(b)])
    pad = b
    for s in range(0, n, hop):
        hz = float(hz_of_t((s + hop) / SR))
        lo = max(0, s - pad)
        seg = xx[lo:s + b]
        y = signal.sosfilt(signal.butter(order, hz, kind, fs=SR, output='sos'), seg)[s - lo:]
        out[s:s + b] += y[:b] * win
    return out[:n]

def true_peak(x):
    return float(np.max(np.abs(signal.resample_poly(x, 4, 1))))

def loudest(x, seconds=1.0):
    n = int(seconds * SR)
    if len(x) <= n:
        return rms(x), 0.0
    c = np.concatenate([[0.0], np.cumsum(x * x)])
    e = c[n:] - c[:-n]
    k = int(np.argmax(e))
    return float(np.sqrt(e[k] / n)), k / SR

def short_levels(x, win=0.02):
    n = int(win * SR)
    m = len(x) // n
    return np.array([rms(x[i * n:(i + 1) * n]) for i in range(m)]), win

def measure(x, body=2.8, shout_db=-14.3):
    out = {}
    out['seconds'] = round(len(x) / SR, 3)
    l, at = loudest(x)
    out['loudestSecondDb'] = round(db(l), 2)
    out['loudestSecondFrom'] = round(at, 2)
    out['underShoutDb'] = round(shout_db - db(l), 2)
    out['peakDb'] = round(db(np.max(np.abs(x))), 2)
    out['truePeakDb'] = round(db(true_peak(x)), 2)
    b = x[:int(body * SR)]
    third = len(b) // 3
    out['thirdsDb'] = [round(db(rms(b[i * third:(i + 1) * third])), 2) for i in range(3)]
    out['tailDb'] = round(db(rms(x[int(body * SR):])), 2) if len(x) > body * SR else None
    lv, w = short_levels(b)
    top = lv.max()
    quiet = lv < top * 10 ** (-30 / 20)
    # A gap: a stretch inside the body, after the sound has first come up, that is 30 dB or more under its loudest 20 ms.
    first = int(np.argmax(~quiet))
    run = best = 0
    for q in quiet[first:]:
        run = run + 1 if q else 0
        best = max(best, run)
    out['longestGapSeconds'] = round(best * w, 3)
    out['startsAfterSeconds'] = round(first * w, 3)
    # A dip: the largest fall of the 0.1 s level from one 0.1 s to the next, in dB. A swell with no stops has none of size.
    lv2, _ = short_levels(b, 0.1)
    d = 20 * np.log10(np.maximum(lv2[1:], 1e-9) / np.maximum(lv2[:-1], 1e-9))
    out['largestFallDb'] = round(float(-d.min()), 2)
    out['tenthsDb'] = [round(db(v), 1) for v in lv2]
    last = b[-SR:]
    mid = zero(zero(last, 'highpass', 200), 'lowpass', 2000)
    out['lastSecondDb'] = round(db(rms(last)), 2)
    out['lastSecondMidDb'] = round(db(rms(mid)), 2)
    out['lastSecondMidShare'] = round(float(np.sum(mid * mid) / max(np.sum(last * last), 1e-18)), 4)
    out['lastSecondLowDb'] = round(db(rms(zero(last, 'lowpass', 200))), 2)
    out['lastSecondHighDb'] = round(db(rms(zero(last, 'highpass', 2000))), 2)
    for name, hz in (('laptop', 200), ('phone', 450)):
        y = butter(x, 'highpass', hz, 4)
        ll, _ = loudest(y)
        out[name] = {'loudestSecondDb': round(db(ll), 2), 'lostDb': round(db(l) - db(ll), 2), 'thirdsDb': [round(db(rms(y[i * third:(i + 1) * third])), 2) for i in range(3)]}
    # The pitch of what is heard: the centre of the spectrum's weight in each third, and the strongest tone under 400 Hz.
    cent = []
    lowc = []
    tone = []
    for i in range(3):
        seg = b[i * third:(i + 1) * third] * np.hanning(third)
        sp = np.abs(np.fft.rfft(seg)) ** 2
        fr = np.fft.rfftfreq(len(seg), 1 / SR)
        lowband = (fr > 25) & (fr < 200)
        lowc.append(round(float(np.sum(fr[lowband] * sp[lowband]) / max(np.sum(sp[lowband]), 1e-18)), 0))
        cent.append(round(float(np.sum(fr * sp) / max(np.sum(sp), 1e-18)), 0))
        lowpart = (fr > 30) & (fr < 400)
        tone.append(round(float(fr[lowpart][np.argmax(sp[lowpart])]), 0))
    out['centreHzByThird'] = cent
    out['centreUnder200HzByThird'] = lowc
    out['strongestLowHzByThird'] = tone
    return out

if __name__ == '__main__':
    for f in sys.argv[1:]:
        x = load(f)
        print(f, sha(f)[:16], json.dumps(measure(x)))
