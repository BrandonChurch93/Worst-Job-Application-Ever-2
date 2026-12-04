import numpy as np, soundfile as sf, scipy.signal as ss, json, hashlib
SR = 48000; FPS = 60; SPF = SR // FPS; NF = 360; N = NF * SPF
K = '/home/user/workspace/wjae/out/work/sound-trials/round3/src/audio/kept/'
rng = np.random.default_rng(1204)
def load(n):
    x, sr = sf.read(K + n + '.wav', dtype='float64'); assert sr == SR and x.ndim == 1; return x
def g(d): return 10 ** (d / 20)
def rms(x): return float(np.sqrt(np.mean(x * x)))
def filt(x, kind, hz, o=4): return ss.sosfiltfilt(ss.butter(o, hz, kind, fs=SR, output='sos'), x)
def put(buf, x, i, gain=1.0):
    i = int(round(i)); x = x[:max(0, len(buf) - i)]; buf[i:i + len(x)] += x * gain
def fade(x, a, b):
    x = x.copy(); a = int(a * SR); b = int(b * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
F = lambda n: n * SPF

# the made-up numbers
LAUNCH, SLING, STRIKE, THROW = 60, 180, 210, 240
TURNS = [12, 10, 8]
speed = np.zeros(NF); state = ['cup'] * NF
for n in range(NF):
    if n < LAUNCH: speed[n] = 0; state[n] = 'cup'
    elif n < LAUNCH + 4: speed[n] = 10 * (n - LAUNCH + 1) / 4; state[n] = 'rolling'
    elif n < 120: speed[n] = 10; state[n] = 'rolling'
    elif n < SLING: speed[n] = 10 - (n - 120) / (SLING - 120); state[n] = 'rolling'
    elif n < STRIKE: speed[n] = 9 - 0.5 * (n - SLING) / (STRIKE - SLING); state[n] = 'rolling'
    elif n < THROW: speed[n] = 8.5; state[n] = 'door'
    else: speed[n] = 8.5; state[n] = 'rolling'

# the roll: grains of the kept rolls with a low body of noise; then every octave band is levelled, so the colour cannot wander; then the speed sets level and colour
src = [(load('ramp-roll'), 0.20, 1.45), (load('tube-run'), 0.05, 1.15), (load('carpet-roll'), 0.02, 0.42)]
G = int(0.22 * SR); hop = G // 8; win = np.hanning(G); bed = np.zeros(N + G + SR)
for i in range(0, N + SR, hop):
    for x, a, b in src:
        s = int(rng.uniform(a, b - 0.22) * SR); gr = x[s:s + G]; bed[i:i + G] += gr / (rms(gr) + 1e-9) * win
bed = bed[:N + SR]; bed /= rms(bed)
noise = rng.standard_normal(N + SR)
import os
BANG = float(os.environ.get('BANG', 6)); SLG = float(os.environ.get('SLG', 5.3)); WR = float(os.environ.get('WR', 40)); KD = float(os.environ.get('KD', 4.5)); FD = float(os.environ.get('FD', 0.1))
WBK = float(os.environ.get('WBK', 1.5)); PASSES = int(os.environ.get('PASSES', 1)); PO = int(os.environ.get('PO', 1)); LO = float(os.environ.get('LO', 45))
EDGES = [LO * 2 ** (k / PO) for k in range(int(round(np.log2(11520 / LO) * PO)) + 1)]; NB = len(EDGES) - 1
w = int(0.06 * SR); bands = []
for b in range(NB):
    y = filt(bed, 'bandpass', [EDGES[b], EDGES[b + 1]])
    if EDGES[b] < 170: y = y / rms(y) + filt(noise, 'bandpass', [EDGES[b], EDGES[b + 1]]) / rms(filt(noise, 'bandpass', [EDGES[b], EDGES[b + 1]]))
    wb = max(int(SR * WBK / (EDGES[b + 1] - EDGES[b])), int(0.004 * SR))
    for _ in range(PASSES):
        e = np.abs(ss.hilbert(y)); e = np.sqrt(np.convolve(e * e, np.ones(wb) / wb, 'same')); y = y / np.maximum(e, 1e-9); y = filt(y, 'bandpass', [EDGES[b], EDGES[b + 1]])
    y = y[SR // 2:SR // 2 + N]; bands.append(y / rms(y))
sp = np.interp(np.arange(N) / SPF, np.arange(NF) + 0.5, speed)
sm = int(0.03 * SR); hw = np.hanning(2 * sm + 1); sp = np.convolve(np.pad(sp, sm, mode='edge'), hw / hw.sum(), 'same')[sm:-sm]
LC = [float(v) for v in os.environ.get('LC', '-16,-6').split(',')]
fbs = []
for y in bands:
    X = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR); fbs.append(float((f * X).sum() / X.sum()))
fbs = np.array(fbs); lc = np.array([LC[b] if b < len(LC) else 0.0 for b in range(NB)])
def cen(sl):
    p = 10 ** ((-sl * np.arange(NB) / PO + lc) / 10); return float((p * fbs).sum() / p.sum())
grid = np.linspace(0, 10, 41); sls = []
for v in grid:  # the middle of the spectrum (energy-weighted mean frequency) goes as the speed: 200 Hz for each unit of speed
    lo, hi = -6.0, 30.0
    for _ in range(50):
        mid = (lo + hi) / 2
        if cen(mid) > 200 * max(v, 1.0): lo = mid
        else: hi = mid
    sls.append((lo + hi) / 2)
slope = np.interp(sp, grid, sls)
gb = np.stack([10 ** ((-slope * (b / PO) + lc[b]) / 20) for b in range(NB)]); gb /= np.sqrt((gb ** 2).sum(0))
roll = (gb * np.stack(bands)).sum(0)
lvl = np.where(sp > 0.05, float(os.environ.get('RL', -35.7)) + 2.2 * sp, -120.0)
roll *= 10 ** (lvl / 20)

# the spring's ratchet and bang, as in the first lay
ct = load('crank-turn'); pk = [27, 78, 129, 189, 248, 300, 361, 429, 493, 559]
ticks = [fade(ct[int((p - 6) / 1000 * SR):int((p + 30) / 1000 * SR)], 0.001, 0.012) for p in pk]
ratchet = np.zeros(N); t = 0.03; k = 0; gap = 0.16; tt = []
while t < 0.985:
    put(ratchet, ticks[k % 10], t * SR, g(-3 + 5 * t)); tt.append(round(t, 3)); k += 1; t += gap; gap = max(0.04, gap * 0.87)
bang = np.zeros(N); put(bang, load('plunger'), F(LAUNCH) - int(0.008 * SR), g(BANG)); put(bang, load('pin-kick'), F(LAUNCH), g(BANG - 4))
sling = np.zeros(N); put(sling, load('sling.1'), F(SLING), g(SLG))

# the door: he strikes a still door (the hardest blow); it whirls three turns of 14, 10 and 6 frames, two knocks a turn, the rattle quickening and climbing; the throw on the peak; then it runs down
door = np.zeros(N)
put(door, load('doors-slam'), F(STRIKE), g(3)); put(door, load('pin-kick'), F(STRIKE), g(-2)); put(door, load('slab-drop.2'), F(STRIKE), g(1)); put(door, load('slab-drop.1'), F(STRIKE), g(1)); put(door, load('session-expired'), F(STRIKE), g(0))
knock = fade(filt(load('drop-target.1'), 'lowpass', 2600)[:int(0.045 * SR)], 0.0005, 0.02)
kf = []; n = STRIKE
for T in TURNS:
    for h in (0.5, 1.0): kf.append(n + T * h)
    n += T
whirl = THROW - STRIKE
for q in kf[:-1]:
    put(door, knock, q * SPF, g(-7 + 8 * (q - STRIKE) / whirl))
nd = int(1.2 * SR); x = np.arange(nd) / SR; D = whirl / FPS
wh = filt(rng.standard_normal(nd + SR), 'bandpass', [110, 900])[SR // 2:SR // 2 + nd]; wh /= rms(wh)
envdb = np.where(x < D, -20 + 10 * x / D, -10 - WR * (x - D))  # level only: it climbs to the throw, then fades; it does not slow
att = int(0.004 * SR); e = 10 ** (envdb / 20); e[:att] *= np.linspace(0, 1, att)
put(door, wh * e, F(STRIKE))
ks = filt(load('keys-shuffle'), 'lowpass', 3500); ksl = np.concatenate([ks, ks[::-1], ks])[:int(D * SR)]
put(door, ksl * 10 ** (np.linspace(-9, -2, len(ksl)) / 20), F(STRIKE) + int(0.03 * SR))
put(door, load('drop-target.2'), F(THROW), g(-3)); put(door, load('pin-kick'), F(THROW), g(-7))
q = THROW; lv = -5.0; rd = []; 
for _ in range(3):
    q += TURNS[-1] / 2; put(door, knock, q * SPF, g(lv)); rd.append(round(q, 1)); lv -= KD
END = F(THROW + 15); fd = int(FD * SR); door[END - fd:END] *= np.linspace(1, 0, fd); door[END:] = 0

stems = dict(roll=roll, ratchet=ratchet, bang=bang, sling=sling, door=door)
mix = sum(stems.values()); pkv = np.abs(mix).max(); trim = min(1.0, g(-1.5) / pkv); mix = mix * trim
name = 'PINBALL-TEST-LAY-3_UNHEARD-by-any-person_6s_MADE-UP-numbers_launch-to-the-door'
sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')

# measures
def r10(x):
    m = len(x) // 480; return 10 * np.log10((x[:m * 480].reshape(m, 480) ** 2).mean(1) + 1e-12)
def L6(x):  # level of the six frames from n on, for every frame n
    c = np.concatenate([[0], np.cumsum(x * x)]); return np.array([10 * np.log10((c[(n + 6) * SPF] - c[n * SPF]) / (6 * SPF) + 1e-12) for n in range(NF - 5)])
def falls(x, a=LAUNCH):
    l = L6(x); out = []
    for n in range(a, NF - 11):
        d = l[n] - l[n + 6]
        if d > 4.0 and not speed[n + 6] < speed[n] - 0.25: out.append((n, round(float(d), 1)))
    return out
def groups(fl):
    gs = []
    for n, d in fl:
        if gs and n - gs[-1][1] <= 1: gs[-1][1] = n; gs[-1][2] = max(gs[-1][2], d)
        else: gs.append([n, n, d])
    return gs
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
def spec(x, a):
    i0 = int(round(a * SR)); s = x[i0:i0 + 4800] * np.hanning(4800); X = np.abs(np.fft.rfft(s)) ** 2; f = np.fft.rfftfreq(len(s), 1 / SR); tot = X.sum()
    c = np.cumsum(X); med = float(f[np.searchsorted(c, tot / 2)])
    return med, float(X[f < 200].sum() / tot), float(X[f >= 1000].sum() / tot), float((f * X).sum() / tot)
def blow(x, n):
    r = r10(x); i = n * SPF // 480; a = n * SPF
    c = np.concatenate([[0], np.cumsum(x * x)]); w5 = 2400; m50 = max(10 * np.log10((c[j + w5] - c[j]) / w5 + 1e-12) for j in range(a - 480, a + 2400, 48))
    return [round(float(r[i:i + 6].max()), 1), round(float(m50), 1), round(float(20 * np.log10(np.abs(x[a - 48:a + 2880]).max())), 1)]
r = r10(mix); T10 = np.round(np.arange(1.0, 5.95, 0.1), 1)
sr_ = [spec(roll, a) for a in T10]; sm_ = [spec(mix, a) for a in T10]
steady = [i for i, a in enumerate(T10) if 1.1 <= a < 1.95]; st2 = [i for i, a in enumerate(T10) if 4.3 <= a < 5.85]
rep = {
 'file': name + '.wav', 'samples': len(mix), 'seconds': len(mix) / SR, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'trim dB': round(float(20 * np.log10(trim)), 2),
 'frames: launch, sling, strike, throw': [LAUNCH, SLING, STRIKE, THROW], 'door knocks in the whirl, frames': [round(v, 1) for v in kf[:-1]], 'door knocks after the throw, frames': rd,
 'TEST A, holes of 0.3 s or more under -40 dBFS from the launch': holes(mix, 1.0, 6.0), 'lowest 10 ms window from the launch, dBFS': round(float(r[100:600].min()), 1),
 'TEST B, the whole lay: frames n where the level of n..n+5 is more than 4 dB over that of n+6..n+11 and the speed has not fallen [first, last, largest fall dB]': groups(falls(mix)),
 'TEST B, the roll alone': groups(falls(roll)),
 'the blows [loudest 10 ms window, loudest 50 ms window, largest sample] dBFS: spring, sling, door strike; and the throw': [blow(mix, LAUNCH), blow(mix, SLING), blow(mix, STRIKE), blow(mix, THROW)],
 'the whole lay by frame group of 6 from the strike to 0.6 s after the throw, dBFS': [round(float(v), 1) for v in L6(mix)[STRIKE:THROW + 37:6]],
 'the whole lay, 10 ms windows 3.40 to 4.40 s, dBFS': [round(float(v), 0) for v in r[340:440]],
 'loudest 0.1 s of the lay, frame and dBFS': [int(np.argmax(L6(mix))), round(float(L6(mix).max()), 1)],
 'the whole lay, level by 0.25 s, dBFS': [round(float(10 * np.log10((mix[int(a * SR):int((a + 0.25) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, 6.0, 0.25)],
 'the roll alone by tenth from 1.0 s: middle of the spectrum Hz': [round(v[0]) for v in sr_],
 'the roll alone by tenth: share under 200 Hz': [round(v[1], 2) for v in sr_],
 'the roll alone by tenth: share over 1 kHz': [round(v[2], 2) for v in sr_],
 'the roll alone, 1.1 to 2.0 s (speed held at 10): middle of the spectrum lowest/highest Hz, share under 200 Hz lowest/highest, share over 1 kHz lowest/highest, largest ratio of the middle between neighbouring tenths': [round(min(sr_[i][0] for i in steady)), round(max(sr_[i][0] for i in steady)), round(min(sr_[i][1] for i in steady), 2), round(max(sr_[i][1] for i in steady), 2), round(min(sr_[i][2] for i in steady), 2), round(max(sr_[i][2] for i in steady), 2), round(max(max(sr_[i][0], sr_[i + 1][0]) / min(sr_[i][0], sr_[i + 1][0]) for i in steady[:-1]), 2)],
 'the roll alone, 4.3 to 5.9 s (speed held at 8.5): middle lowest/highest Hz, share under 200 Hz lowest/highest, share over 1 kHz lowest/highest, largest ratio of the middle between neighbouring tenths': [round(min(sr_[i][0] for i in st2)), round(max(sr_[i][0] for i in st2)), round(min(sr_[i][1] for i in st2), 2), round(max(sr_[i][1] for i in st2), 2), round(min(sr_[i][2] for i in st2), 2), round(max(sr_[i][2] for i in st2), 2), round(max(max(sr_[i][0], sr_[i + 1][0]) / min(sr_[i][0], sr_[i + 1][0]) for i in st2[:-1]), 2)],
 'the roll alone by tenth from 1.0 s: energy-weighted mean frequency Hz (the middle as planner A reads it)': [round(v[3], -1) for v in sr_],
 'mean frequency, held speed 10 (1.1 to 2.0 s): lowest, highest, largest ratio between neighbouring tenths': [round(min(sr_[i][3] for i in steady)), round(max(sr_[i][3] for i in steady)), round(max(max(sr_[i][3], sr_[i + 1][3]) / min(sr_[i][3], sr_[i + 1][3]) for i in steady[:-1]), 2)],
 'mean frequency, held speed 8.5 (4.3 to 5.9 s): lowest, highest, largest ratio between neighbouring tenths': [round(min(sr_[i][3] for i in st2)), round(max(sr_[i][3] for i in st2)), round(max(max(sr_[i][3], sr_[i + 1][3]) / min(sr_[i][3], sr_[i + 1][3]) for i in st2[:-1]), 2)],
 'slope by speed 3, 8.5, 10 (dB an octave) and the mean frequency the law gives there': [[round(float(np.interp(v, grid, sls)), 2), round(cen(float(np.interp(v, grid, sls))))] for v in (3, 8.5, 10)],
 'door: last sample not zero, frame': round(float(np.nonzero(door)[0].max() / SPF), 2),
 'the roll alone, level by half second from 1.0 s, dBFS': [round(float(10 * np.log10((roll[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() * trim ** 2 + 1e-12)), 1) for a in np.arange(1.0, 6.0, 0.5)],
 'speed at those half seconds (made up)': [round(float(speed[int(a * 60) + 15]), 2) for a in np.arange(1.0, 6.0, 0.5)],
 'the roll alone: lowest 10 ms window 1.0 to 6.0 s, dBFS': round(float(r10(roll * trim)[100:600].min()), 1),
}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest()
json.dump(rep, open('lay3.json', 'w'), indent=1)
open('made-up-numbers-3.csv', 'w').write('n,speed,state\n' + ''.join('%d,%.3f,%s\n' % (n, speed[n], state[n]) for n in range(NF)))
for k, v in rep.items(): print(k, ':', v)
