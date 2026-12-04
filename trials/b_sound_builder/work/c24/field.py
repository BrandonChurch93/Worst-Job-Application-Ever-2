import json, hashlib, os, subprocess
from lib import *
def g(d): return 10 ** (d / 20)
def t(ms): return np.arange(int(SR * ms / 1000)) / SR
PK = 0.316
def nb(rng, ms, lo, hi, tauMs, attMs=0.15):
    x = t(ms); z = bp(rng.standard_normal(len(x) + 1920), lo, hi)[960:960 + len(x)]; z /= np.abs(z).max()
    a = np.exp(-x / (tauMs / 1000)); n = max(1, int(SR * attMs / 1000)); a[:n] *= np.linspace(0, 1, n); return z * a
def sweep(ms, f0, f1, glideMs, tauMs, attMs):
    x = t(ms); f = f1 + (f0 - f1) * np.exp(-x / (glideMs / 1000)); a = np.exp(-x / (tauMs / 1000)); n = int(SR * attMs / 1000); a[:n] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * a
def done(buf, ms, outMs=6):
    return topeak(fade(buf[:int(SR * ms / 1000)], 0.1, outMs), PK)
def onset(x):
    e = np.abs(x); i = int(np.argmax(e >= e.max() * 0.1)); return x[max(0, i - 12):]
def A():
    buf = np.zeros(int(SR * 0.05)); tick = onset(hp(lp(load('ui-tick'), 5000, 6), 1000)); th = onset(lp(load('key-tap'), 350, 6))
    n = int(SR * 0.006); buf[:n] += topeak(fade(tick[:n], 0.1, 3), 1.0) * g(3)
    m = int(SR * 0.024); buf[:m] += topeak(th[:m], 1.0)
    return done(buf, 24)
def B():
    rng = np.random.default_rng(7); buf = np.zeros(int(SR * 0.05))
    c = nb(rng, 4, 1500, 4500, 0.6); buf[:len(c)] += c * g(0)
    s = sweep(22, 150, 95, 5, 6, 1.0); buf[:len(s)] += s
    return done(buf, 22)
def C():
    rng = np.random.default_rng(8); buf = np.zeros(int(SR * 0.05))
    c = nb(rng, 5, 900, 2800, 0.9); buf[:len(c)] += c * g(-8)
    s = sweep(25, 120, 85, 6, 7, 1.5); buf[:len(s)] += s
    z = nb(rng, 25, 70, 260, 6, 1.0); buf[:len(z)] += z * g(-6)
    return done(buf, 25)
D = {'A': A(), 'B': B(), 'C': C()}; prof = {}
for k, y in D.items():
    save('field/field-click.%s.wav' % k, y); p = profile(y); prof[k] = p
    hi = hp(np.pad(y, (0, 4800)), 1000); lo = lp(np.pad(y, (0, 4800)), 400)
    p['clickPeakDbUnderThump'] = round(db(np.abs(hi).max()) - db(np.abs(lo).max()), 1)
    print(line('field-click.' + k, p), '| click under thump', p['clickPeakDbUnderThump'], 'dB | file', round(len(y) / SR * 1000, 1), 'ms')
kr = load('keyboard-rise'); print(line('NOW keyboard-rise first 200 ms', profile(kr[:9600])))
json.dump(prof, open('field/profile.json', 'w'), indent=1)
F0, F1, AT = 1185, 1300, 1230; SPF = 800; G = g(4.83) * 0.7071
now, _ = sf.read('../c20/film-03dc-no-narrator-no-dip.wav', start=F0 * SPF, stop=F1 * SPF, dtype='float64')
i = (AT - F0) * SPF
bare = now.copy(); bare[i:i + len(kr)] -= (kr * G)[:, None]
tone = now[: (1228 - F0) * SPF]
print('after taking keyboard-rise out: largest sample in its second %.5f, in the 0.7 s before it (page-turn tail and room tone) %.5f' % (np.abs(bare[i:i + len(kr)]).max(), np.abs(tone[-int(0.3*SR):]).max()))
tail = kr.copy(); n0 = int(SR * 0.2); tail[:n0] = 0; r = int(SR * 0.03); tail[n0:n0 + r] *= np.linspace(0, 1, r)
def scene(click, whole):
    y = bare.copy(); k = kr if whole else tail; y[i:i + len(k)] += (k * G)[:, None]
    if click is not None: y[i:i + len(click)] += (click * G)[:, None]
    return y
parts = [('now', now)] + [(k, scene(D[k], False)) for k in 'ABC'] + [('A-over-the-whole-keyboard-rise', scene(D['A'], True))]
gap = np.zeros((SR, 2)); seq = []; marks = []; at = 0.0
for j, (n, y) in enumerate(parts):
    y = y.copy(); e = 480; y[:e] *= np.linspace(0, 1, e)[:, None]; y[-e:] *= np.linspace(1, 0, e)[:, None]
    save('scene/clip-field-%s.wav' % n, y)
    if j: seq.append(gap); at += 1.0
    marks.append((n, round(at, 2), round(at + len(y) / SR, 2))); seq.append(y); at += len(y) / SR
    w = y[i - 480:i + int(0.25 * SR)].mean(axis=1); b = bands(w)
    print(n, 'the quarter second from the tap: peak %.3f rms %.1f dBFS, 120-500 %.2f, 500-3k %.2f, over 3k %.2f, under 120 %.2f, pitch %s' % (np.abs(w).max(), db(rms(w)), b['b120_500'], b['b500_3k'], b['over3k'], b['under50'] + b['b50_110'], measure(w, SR)['cls']))
out = 'LISTEN_field-click_film-frames-%d-to-%d_now-then-A-B-C-then-A-over-keyboard-rise' % (F0, F1); save(out + '.wav', np.concatenate(seq))
subprocess.run(['ffmpeg', '-nostats', '-loglevel', 'error', '-y', '-i', out + '.wav', '-b:a', '192k', out + '.mp3'], check=True)
for e in ('.wav', '.mp3'): print(out + e, os.path.getsize(out + e), hashlib.sha256(open(out + e, 'rb').read()).hexdigest())
print(marks)
