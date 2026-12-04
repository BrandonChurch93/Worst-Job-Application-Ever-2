import json, sys
import numpy as np
from bench import *

BODY = 2.8
TAIL = 0.2
TARGET = -24.0
CREST = 8.0
S = lambda n: load(f'src/{n}.wav')

CURVE_FROM = -18.0
CURVE_POWER = 0.9

def air(lo, hi, lp_from, lp_to, lp_by, hp_from, hp_to, hp_a, hp_b):
    roar = looped(S('vacuum-roar'), 4.4, 0.3)
    a = fit(varispeed(roar, BODY + TAIL, lambda t: lo + (hi - lo) * np.clip(t / BODY, 0, 1) ** 1.5), BODY + TAIL)
    a = sweep(a, 'lowpass', lambda t: lp_from * (lp_to / lp_from) ** min(1.0, t / lp_by))
    return sweep(a, 'highpass', lambda t: hp_from * (hp_to / hp_from) ** min(1.0, max(0.0, (t - hp_a) / (hp_b - hp_a))))

# The vacuum's motor wound up: one unbroken rise of speed, lo to hi along an even curve of pitch, then held through the tail.
def spinup(lo, hi, lp_from, lp_to, lp_by, hp_from, hp_to, hp_a, hp_b):
    roar = looped(S('vacuum-roar'), 4.4, 0.3)
    a = fit(varispeed(roar, BODY + TAIL, lambda t: lo * (hi / lo) ** np.clip(t / BODY, 0, 1)), BODY + TAIL)
    a = sweep(a, 'lowpass', lambda t: lp_from * (lp_to / lp_from) ** min(1.0, t / lp_by))
    return sweep(a, 'highpass', lambda t: hp_from * (hp_to / hp_from) ** min(1.0, max(0.0, (t - hp_a) / (hp_b - hp_a))))

def windup(lo, hi, lp):
    p = S('power-down')[::-1]
    w = fit(varispeed(p, BODY + TAIL, lambda t: lo + (hi - lo) * np.clip(t / BODY, 0, 1)), BODY + TAIL)
    return butter(w, 'lowpass', lp, 4)

def hum(lo, hi, lp, used=1.19):
    h = S('lights-down')[:int(used * SR)][::-1]
    h = fit(varispeed(h, BODY + TAIL, lambda t: lo + (hi - lo) * np.clip(t / BODY, 0, 1)), BODY + TAIL)
    return butter(h, 'lowpass', lp, 4)

def flare(speed, hp, starts, from_db):
    f = butter(S('power-up'), 'highpass', hp, 4)
    if speed != 1:
        f = varispeed(f, len(f) / SR / speed + 1, lambda t: speed + 0 * t)
    fl = np.zeros(int(round((BODY + TAIL) * SR)))
    at = int(round(starts * SR))
    seg = f[:len(fl) - at]
    fl[at:at + len(seg)] = seg * dbramp(len(seg) / SR, from_db, 0, 1.0)[:len(seg)]
    return fl

LAST = slice(int(1.8 * SR), int(2.8 * SR))
at_db = lambda x, level: x * 10 ** (level / 20) / rms(x[LAST])

def clear_mid(x, a=1.5, b=1.8):
    kept = zero(x, 'lowpass', 160, 6) + zero(x, 'highpass', 2500, 6)
    t = np.arange(len(x)) / SR
    k = np.clip((t - a) / (b - a), 0, 1)
    k = 0.5 - 0.5 * np.cos(np.pi * k)
    return x * (1 - k) + kept * k

# The level made to follow one rising curve: from CURVE_FROM dB at the start to 0 at the end of the body, the gain moving no faster than 4 Hz.
def to_curve(x):
    t = np.arange(len(x)) / SR
    want = 10 ** ((CURVE_FROM * (1 - np.clip(t / BODY, 0, 1) ** CURVE_POWER)) / 20)
    have = np.sqrt(np.maximum(zero(x * x, 'lowpass', 4, 2), 1e-14))
    g = want / have
    mid = np.median(g[LAST])
    g = np.clip(g, mid * 10 ** (-24 / 20), mid * 10 ** (12 / 20))
    return x * zero(g, 'lowpass', 4, 2)

def finish(x):
    n = int(round((BODY + TAIL) * SR))
    x = to_curve(clear_mid(fit(x, BODY + TAIL)))
    env = np.ones(n)
    fi = int(0.03 * SR)
    env[:fi] = np.linspace(0, 1, fi)
    ft = int(round(TAIL * SR))
    env[-ft:] = np.cos(np.linspace(0, np.pi / 2, ft)) ** 2
    x = x * env
    # No peak more than CREST dB over the level of the last second: a soft knee, so that the swell adds little to the peak of the voice over it.
    top = rms(x[LAST]) * 10 ** (CREST / 20)
    x = top * np.tanh(x / top)
    l, _ = loudest(x)
    return x * 10 ** ((TARGET - db(l)) / 20)

def c1():
    return finish(at_db(spinup(0.3, 2.0, 4000, 16000, 1.5, 100, 2500, 0.6, 1.8), -22) + at_db(windup(0.40, 0.776, 220), -22))

def c2():
    return finish(at_db(spinup(0.3, 2.0, 4000, 16000, 1.5, 100, 2500, 0.6, 1.8), -24) + at_db(windup(0.40, 0.776, 220), -23) + at_db(hum(0.25, 0.60, 250), -24) + at_db(flare(1, 2500, BODY - 0.70, -6), -26))

def c3():
    return finish(at_db(spinup(0.2, 1.2, 3000, 12000, 1.5, 100, 2500, 0.6, 1.8), -28) + at_db(windup(0.40, 0.776, 220), -21) + at_db(hum(0.25, 0.60, 250), -23))

def with_shout(x):
    sh = load('src/line.boss.finish.0.mp3')
    g = 10 ** (-1.5 / 20) / np.max(np.abs(sh))
    sh = sh * g
    off = int(round((9727 - 9667) / 60 * SR))
    n = max(len(x), off + len(sh))
    s = np.zeros(n)
    s[:len(x)] += x
    s[off:off + len(sh)] += sh
    a, b = int(1.8 * SR), int(2.8 * SR)
    mid = lambda y: zero(zero(y, 'highpass', 200), 'lowpass', 2000)
    v = np.zeros(n)
    v[off:off + len(sh)] = sh
    sm, vm = db(rms(mid(x[a:b]))), db(rms(mid(v[a:b])))
    lv, _ = loudest(sh)
    k = int(np.argmax(np.abs(s)))
    return s, {'sumPeakAtSeconds': round(k / SR, 3), 'shoutGainDb': round(db(g), 2), 'shoutLoudestSecondDb': round(db(lv), 2), 'sumTruePeakDb': round(db(true_peak(s)), 2), 'sumPeakDb': round(db(np.max(np.abs(s))), 2), 'swellMidLastSecondDb': round(sm, 2), 'voiceMidLastSecondDb': round(vm, 2), 'swellMidUnderVoiceDb': round(vm - sm, 2)}

if __name__ == '__main__':
    out = {}
    for name, fn in (('c1', c1), ('c2', c2), ('c3', c3)):
        if len(sys.argv) > 1 and name not in sys.argv[1:]:
            continue
        x = fn()
        save(f'{name}.wav', x)
        y = load(f'{name}.wav')
        m = measure(y)
        s, w = with_shout(y)
        save(f'{name}-with-shout.wav', s)
        m['withShout'] = w
        m['sha256'] = sha(f'{name}.wav')
        out[name] = m
        print(name, json.dumps(m))
    json.dump(out, open('measures.json', 'w'), indent=1)
