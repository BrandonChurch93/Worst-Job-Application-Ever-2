import json
from lib import *
def g(d): return 10 ** (d / 20)
def onset(x, pre=24):
    e = np.abs(x); i = int(np.argmax(e >= e.max() * 0.05)); return x[max(0, i - pre):]
def seg(name, ms0, ms1, inMs=2, outMs=30, on=True):
    x = load(name); x = onset(x) if on else x
    return fade(x[int(SR * ms0 / 1000):int(SR * ms1 / 1000)].copy(), inMs, outMs)
def put(buf, x, atMs, gain=1.0):
    i = int(SR * atMs / 1000); m = min(len(x), len(buf) - i); buf[i:i + m] += x[:m] * gain
def norm(x): return topeak(x, 1.0)
def room(x, rt60, lpHz, preMs, seed, tailS):
    rng = np.random.default_rng(seed); n = int(SR * tailS); tt = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-6.908 * tt / rt60); ir = lp(hp(ir, 70, 2), lpHz, 4); ir[:int(SR * 0.004)] *= np.linspace(0, 1, int(SR * 0.004))
    ir /= np.sqrt(np.sum(ir ** 2))
    w = ss.fftconvolve(x, ir); return np.concatenate([np.zeros(int(SR * preMs / 1000)), w])
def cannon(d, take):
    crackA = [('bolt-hit.1', 0, 45), ('bolt-hit.2', 0, 45), ('bolt-hit.3', 0, 45)][take]
    buf = np.zeros(int(SR * 2.4))
    if d in ('A', 'B'):
        put(buf, norm(hp(seg(*crackA, outMs=25), 800)), 0, g(-3)); put(buf, norm(seg('button-crack', 0, 70, outMs=40)), 0, g(-7))
        put(buf, norm(hp(seg('slab-fire.2', 0, 400, outMs=120), 40, 2)), 0, g(0)); put(buf, norm(seg('stamp', 0, 520, outMs=200)), 0, g(-4 - 0.8 * take))
        put(buf, norm(lp(seg('slab-slam', 60, 840, inMs=30, outMs=300), 600)), 40, g(-10))
        dry = buf.copy()
        if d == 'B':
            w = room(dry[:int(SR * 0.9)], 0.9, 2500, 18, 11 + take, 1.3); buf[:min(len(w), len(buf))] += w[:len(buf)] * g(-4) * (np.abs(dry).max() / max(np.abs(w).max(), 1e-9))
        total = 0.9 if d == 'A' else 1.6
    else:
        bb = load('button-burst'); bb = onset(bb); put(buf, norm(bb), 0, g(-1 - 0.8 * take)); put(buf, norm(hp(seg(*crackA, outMs=25), 1200)), 0, g(-7))
        put(buf, norm(hp(seg(['slab-fire.1', 'slab-fire.3', 'slab-fire.2'][take], 0, 400, outMs=150), 35, 2)), 0, g(0)); put(buf, norm(lp(seg('finish-break-5', 0, 930, outMs=400), 500)), 20, g(-8))
        dry = buf.copy(); w = room(dry[:int(SR * 1.1)], 1.4, 1800, 25, 21 + take, 1.9); buf[:min(len(w), len(buf))] += w[:len(buf)] * g(-5) * (np.abs(dry).max() / max(np.abs(w).max(), 1e-9))
        total = 1.9
    return topeak(fade(buf[:int(SR * total)], 0.2, 250 if d != 'A' else 150), 0.562)
def motor(name, ms0, ms1, lpHz, hpHz, amHz, up0, up1):
    x = hp(lp(seg(name, ms0, ms1, inMs=60, outMs=60, on=False), lpHz), hpHz, 2); x = norm(x); n = len(x); tt = np.arange(n) / SR
    ramp = g(np.linspace(up0, up1, n)); am = 1 - 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * amHz * tt))
    return x * ramp * am
def rise(d):
    buf = np.zeros(int(SR * 1.6)); T2, M0, LOCK = 133, 230, 1020
    if d == 'A':
        put(buf, norm(seg('doors-slam', 0, 250, outMs=80)), 0); put(buf, norm(lp(seg('drop-target.2', 0, 200, outMs=80), 2500)), 0, g(-12))
        put(buf, norm(seg('doors-slam', 0, 250, outMs=80)), T2, g(-1.5)); put(buf, norm(seg('tier-fall', 0, 240, outMs=80)), T2, g(-6))
        put(buf, motor('tube-run', 200, 990, 700, 60, 22, -14, -6), M0)
        put(buf, norm(seg('stamp', 0, 320, outMs=150)), LOCK, g(-1)); put(buf, norm(seg('drop-target.1', 0, 130, outMs=50)), LOCK, g(-10))
    elif d == 'B':
        put(buf, norm(seg('slab-drop.1', 0, 195, outMs=60)), 0); put(buf, norm(seg('button-down', 0, 250, outMs=120)), 0, g(-4))
        put(buf, norm(seg('slab-drop.3', 0, 300, outMs=150)), T2, g(-1))
        put(buf, motor('shredder', 300, 1090, 900, 100, 17, -15, -7), M0)
        put(buf, norm(seg('slab-slam', 0, 420, outMs=220)), LOCK, g(0)); put(buf, norm(lp(seg('reel-stop', 0, 140, outMs=50), 3000)), LOCK, g(-14))
    else:
        put(buf, norm(seg('stamp', 0, 250, outMs=120)), 0); put(buf, norm(seg('tier-fall', 0, 240, outMs=80)), 0, g(-3))
        put(buf, norm(seg('stamp', 0, 250, outMs=120)), T2, g(-2)); put(buf, norm(seg('doors-slam', 0, 250, outMs=80)), T2, g(-4))
        put(buf, motor('vacuum-roar', 200, 990, 800, 80, 19, -16, -8), M0); put(buf, motor('carpet-roll', 0, 700, 600, 60, 19, -14, -10), M0 + 60)
        put(buf, norm(seg('doors-slam', 0, 250, outMs=80)), LOCK, g(-1)); put(buf, norm(seg('stamp', 0, 320, outMs=150)), LOCK, g(-2)); put(buf, norm(seg('drop-target.1', 0, 130, outMs=50)), LOCK, g(-12))
    return topeak(fade(buf[:int(SR * 1.45)], 0.2, 80), 0.4)
out = {}
def extra(x):
    b = lp(hp(x, 50, 4), 110, 6); c = hp(x, 2000)
    return dict(boom50to110DbFirst400ms=round(db(rms(b[:int(0.4 * SR)])), 1), crackOver2kFirst30msDbUnderPeak=round(db(np.abs(c[:int(0.03 * SR)]).max()) - db(np.abs(x).max()), 1),
                levelBy100ms=[round(db(rms(x[j:j + 4800])), 0) for j in range(0, len(x) - 4799, 4800)])
for d in 'ABC':
    for k in range(3):
        y = cannon(d, k); f = 'turret/turret-cannon.%s.%d.wav' % (d, k + 1); save(f, y); p = profile(y); p.update(extra(y)); out[f] = p
    y = rise(d); f = 'turret/turret-rise.%s.wav' % d; save(f, y); p = profile(y); p.update(extra(y)); out[f] = p
for n in ('turret-cannon', 'turret-rise', 'lever-pull'):
    y = load(n); p = profile(y); p.update(extra(y)); out['NOW ' + n] = p
json.dump(out, open('turret/profile.json', 'w'), indent=1)
for k, p in out.items():
    print(line(k.replace('turret/', '').replace('.wav', ''), p)); print('      boom 50-110 Hz in first 0.4 s %.1f dBFS | crack over 2 kHz in first 30 ms %.1f dB under peak | level by 100 ms %s' % (p['boom50to110DbFirst400ms'], p['crackOver2kFirst30msDbUnderPeak'], p['levelBy100ms']))
