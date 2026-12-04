import numpy as np, soundfile as sf, scipy.signal as ss, json, hashlib
SR = 48000; FPS = 60; SPF = SR // FPS; NF = 360; N = NF * SPF
K = '/home/user/workspace/wjae/out/work/sound-trials/round3/src/audio/kept/'
rng = np.random.default_rng(1204)
def load(n):
    x, sr = sf.read(K + n + '.wav', dtype='float64'); assert sr == SR and x.ndim == 1; return x
def g(d): return 10 ** (d / 20)
def rms(x): return float(np.sqrt(np.mean(x * x)))
def sos(kind, hz, o=4): return ss.butter(o, hz, kind, fs=SR, output='sos')
def filt(x, kind, hz, o=4): return ss.sosfiltfilt(sos(kind, hz, o), x)
def put(buf, x, i, gain=1.0):
    i = int(i); x = x[:max(0, len(buf) - i)]; buf[i:i + len(x)] += x * gain
def fade(x, a, b):
    x = x.copy(); a = int(a * SR); b = int(b * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x

# the made-up numbers: one row per frame
speed = np.zeros(NF); state = ['cup'] * NF
for n in range(NF):
    if n < 60: speed[n] = 0; state[n] = 'cup'
    elif n < 64: speed[n] = 10 * (n - 59) / 4; state[n] = 'rolling'
    elif n < 180: speed[n] = 10 - (n - 64) / 116; state[n] = 'rolling'
    elif n < 210: speed[n] = 9 - (n - 180) / 30; state[n] = 'rolling'
    elif n < 255: speed[n] = 8; state[n] = 'door'
    else: speed[n] = 8 - 1.5 * (n - 255) / 104; state[n] = 'rolling'
events = [(0, 'spring ratchet begins'), (60, 'spring bang, the launch'), (180, 'kicker 1: sling crack'), (210, 'kicker 2: the door takes him; the door turns'), (255, 'the door lets him go; the roll again')]

# the roll bed: grains of the kept rolls, overlapped, so that it has no gaps and no pitch change; a low body of filtered noise by code
src = [(load('ramp-roll'), 0.20, 1.45), (load('tube-run'), 0.05, 1.15), (load('carpet-roll'), 0.02, 0.42)]
G = int(0.22 * SR); hop = G // 8; win = np.hanning(G); bed = np.zeros(N + G)
for i in range(0, N, hop):
    for x, a, b in src:
        s = int(rng.uniform(a, b - 0.22) * SR); gr = x[s:s + G]
        bed[i:i + G] += gr / (rms(gr) + 1e-9) * win
bed = bed[:N]
body = filt(rng.standard_normal(N + SR), 'bandpass', [45, 190])[SR // 2:SR // 2 + N]
slow = 1 + 0.35 * filt(rng.standard_normal(N + SR), 'lowpass', 7)[SR // 2:SR // 2 + N] / 0.02
body *= np.clip(slow, 0.5, 1.6)
bed = bed / rms(bed) + 0.9 * body / rms(body)
# level steadied over 80 ms so that the grain pattern leaves no dips
w = int(0.08 * SR); e = np.sqrt(np.convolve(bed * bed, np.ones(w) / w, 'same')); bed = bed / np.maximum(e, 1e-6)
# brightness: a bank of low-passed copies, each at the same level; the speed picks between them
FC = [300, 600, 1200, 2400, 5000]
bank = []
for fc in FC:
    y = filt(bed, 'lowpass', fc, 4); bank.append(y / rms(y))
sp = np.interp(np.arange(N) / SPF, np.arange(NF) + 0.5, speed)
sm = int(0.03 * SR); sp = np.convolve(np.pad(sp, sm, mode='edge'), np.hanning(2 * sm + 1) / np.hanning(2 * sm + 1).sum(), 'same')[sm:-sm]
pos = np.clip((sp - 1) / 9, 0, 1) * (len(FC) - 1)
roll = np.zeros(N)
for k in range(len(FC)):
    wgt = np.clip(1 - np.abs(pos - k), 0, 1); roll += bank[k] * wgt
lvl = np.where(sp > 0.05, -40 + 2.2 * sp, -120.0)
st = np.repeat(np.array([s == 'door' for s in state], dtype=float), SPF); st = np.convolve(st, np.ones(sm) / sm, 'same')
lvl = lvl - 9 * st
roll *= 10 ** (lvl / 20)

# the spring's ratchet: the ten ticks of the kept crank turn, set closer and closer
ct = load('crank-turn'); pk = [27, 78, 129, 189, 248, 300, 361, 429, 493, 559]
ticks = [fade(ct[int((p - 6) / 1000 * SR):int((p + 30) / 1000 * SR)], 0.001, 0.012) for p in pk]
ratchet = np.zeros(N); t = 0.03; k = 0; gap = 0.16; tt = []
while t < 0.985:
    put(ratchet, ticks[k % 10], t * SR, g(-3 + 5 * t)); tt.append(round(t, 3)); k += 1; t += gap; gap = max(0.04, gap * 0.87)
# the bang: the kept plunger with the kept kicker under it
bang = np.zeros(N); put(bang, load('plunger'), 1.0 * SR - int(0.008 * SR), g(0)); put(bang, load('pin-kick'), 1.0 * SR, g(-4))
# two kickers
kick = np.zeros(N); put(kick, load('sling.1'), 3.0 * SR, g(-1)); put(kick, load('pin-kick'), 3.5 * SR, g(-2))
# the revolving door: a whoosh of filtered noise that swells with the turn (level only, the filter stays), a rattle from kept sounds, a knock as each wing passes
D0 = 3.5; DL = 0.75; nd = int((DL + 0.25) * SR); x = np.arange(nd) / SR
wh = filt(rng.standard_normal(nd + SR), 'bandpass', [110, 900])[SR // 2:SR // 2 + nd]; wh /= rms(wh)
envd = np.where(x < 0.6, 0.15 + 0.85 * (0.5 - 0.5 * np.cos(np.pi * x / 0.6)), np.exp(-(x - 0.6) / 0.11)); envd[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
flut = 1 + 0.3 * np.sin(2 * np.pi * 4 * x)  # four wings a turn of 0.75 s, the air beating
door = np.zeros(N); put(door, wh * envd * flut, D0 * SR, g(-19))
ks = filt(load('keys-shuffle'), 'lowpass', 3500); put(door, ks, (D0 + 0.05) * SR, g(-6)); put(door, ks[::-1].copy(), (D0 + 0.36) * SR, g(-7))
dt = load('drop-target.1')
for q in (0.19, 0.375, 0.56): put(door, filt(dt, 'lowpass', 1800), (D0 + q) * SR, g(-9))
put(door, load('drop-target.2'), (D0 + DL) * SR, g(-5))

stems = dict(roll=roll, ratchet=ratchet, bang=bang, kickers=kick, door=door)
mix = sum(stems.values()); pkv = np.abs(mix).max(); trim = min(1.0, g(-1.5) / pkv); mix *= trim
name = 'PINBALL-TEST-LAY_UNHEARD-by-any-person_6s_MADE-UP-numbers_launch-to-the-door'
sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
# measures
def r10(x):
    w = 480; m = len(x) // w; return 10 * np.log10((x[:m * w].reshape(m, w) ** 2).mean(1) + 1e-12)
def holes(x, a, b, th=-40.0, minlen=0.3):
    r = r10(x); out = []; i = int(a * 100)
    while i < int(b * 100):
        if r[i] < th:
            j = i
            while j < int(b * 100) and r[j] < th: j += 1
            if (j - i) / 100 >= minlen: out.append([round(i / 100, 2), round(j / 100, 2)])
            i = j
        else: i += 1
    return out
r = r10(mix); rr = r10(roll * trim)
longest = 0; cur = 0
for v in r[100:600]:
    cur = cur + 1 if v < -40 else 0; longest = max(longest, cur)
rep = {
 'file': name + '.wav', 'samples': len(mix), 'seconds': len(mix) / SR, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'trim dB': round(float(20 * np.log10(trim)), 2),
 'holes of 0.3 s or more under -40 dBFS, launch (1.0 s) to the end': holes(mix, 1.0, 6.0),
 'longest run under -40 dBFS in that stretch, s': longest / 100, 'lowest 10 ms window in that stretch, dBFS': round(float(r[100:600].min()), 1),
 'holes before the launch (the ratchet over silence)': holes(mix, 0.0, 1.0, minlen=0.1),
 'the roll alone, holes of 0.3 s under -40 dBFS, 1.0 to 6.0 s': holes(roll * trim, 1.0, 6.0),
 'the roll alone: lowest 10 ms window 1.0 to 6.0 s, dBFS': round(float(rr[100:600].min()), 1),
 'the roll alone, level by half second from 1.0 s, dBFS': [round(float(10 * np.log10((roll[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() * trim ** 2 + 1e-12)), 1) for a in np.arange(1.0, 6.0, 0.5)],
 'the roll alone, share of energy over 1 kHz by half second': [round(float((filt(roll[int(a * SR):int((a + 0.5) * SR)], 'highpass', 1000) ** 2).sum() / (roll[int(a * SR):int((a + 0.5) * SR)] ** 2).sum()), 3) for a in np.arange(1.0, 6.0, 0.5)],
 'speed at those half seconds (made up)': [round(float(speed[int(a * 60) + 15]), 2) for a in np.arange(1.0, 6.0, 0.5)],
 'the whole lay, level by 0.25 s, dBFS': [round(float(10 * np.log10((mix[int(a * SR):int((a + 0.25) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, 6.0, 0.25)],
 'stems, level over its own sounding part, dBFS': {k: round(float(20 * np.log10(rms(v[np.abs(v) > 1e-5]) * trim)), 1) for k, v in stems.items()},
 'ratchet ticks at s': tt, 'events (frame, what)': events,
}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest()
json.dump(rep, open('lay.json', 'w'), indent=1)
open('made-up-numbers.csv', 'w').write('n,speed,state\n' + ''.join('%d,%.3f,%s\n' % (n, speed[n], state[n]) for n in range(NF)))
for k, v in rep.items(): print(k, ':', v)
