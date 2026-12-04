import numpy as np, soundfile as sf, scipy.signal as ss, os, sys, atexit, zlib
SR = 48000; FPS = 60; SPF = SR // FPS
K = '/home/user/workspace/wjae/out/work/sound-trials/round3/src/audio/kept/'
def load(n):
    x, sr = sf.read(K + n + '.wav', dtype='float64'); assert sr == SR and x.ndim == 1; return x
def g(d): return 10 ** (d / 20)
def rms(x): return float(np.sqrt(np.mean(x * x)))
def filt(x, kind, hz, o=4): return ss.sosfiltfilt(ss.butter(o, hz, kind, fs=SR, output='sos'), x)
PUTS = {}
def put(buf, x, i, gain=1.0):
    i = int(round(i)); x = x[:max(0, len(buf) - i)]; buf[i:i + len(x)] += x * gain
    if len(x) and os.environ.get('PIN_PUTS'):
        f = sys._getframe(1); nm = next((k for k, v in list(f.f_locals.items()) + list(f.f_globals.items()) if v is buf), '?'); key = (f.f_code.co_filename, f.f_code.co_name + ':' + nm, i, zlib.crc32(np.ascontiguousarray(x[:256]).tobytes())); st = np.asarray(x[:9600] * gain, dtype='float32')
        if key not in PUTS or float(np.abs(st).max()) > 1e-5: PUTS[key] = (len(x), st, f.f_lineno)
def _dump_puts():
    d = os.environ.get('PIN_PUTS'); m = sys.modules.get('__main__')
    if not d or not PUTS or m is None: return
    n0 = int(getattr(m, 'N0', 0)); mg = float(getattr(m, 'M', 1.0)) if isinstance(getattr(m, 'M', 1.0), float) else 1.0; ks = sorted(PUTS, key=lambda k: (k[2], k[1])); st = np.zeros((len(ks), 9600), dtype='float32')
    for j, k in enumerate(ks): v = PUTS[k][1]; st[j, :len(v)] = v
    np.savez_compressed(os.path.join(d, 'puts-' + os.path.basename(sys.argv[0]).replace('.py', '') + '.npz'), stems=st[:, :1152], full=st, at=np.array([k[2] + n0 * SPF for k in ks]), length=np.array([PUTS[k][0] for k in ks]), buf=np.array([k[1] for k in ks]), src=np.array([os.path.basename(k[0]) for k in ks]), line=np.array([PUTS[k][2] for k in ks]), master=mg, n0=n0)
atexit.register(_dump_puts)
def fade(x, a, b):
    x = x.copy(); a = int(a * SR); b = int(b * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
F = lambda n: int(round(n * SPF))
LO = 45; EDGES = [LO * 2 ** k for k in range(9)]; NB = 8; LC = np.array([-16, -6, 0, 0, 0, 0, 0, 0.0])
ROLL_DB = -36.6; ROLL_DB_PER_SPEED = 2.2; HZ_PER_SPEED = 200.0; AIR_UNDER_ROLL = 3.5

def smooth(v, N, ms=30):
    s = np.interp(np.arange(N) / SPF, np.arange(len(v)) + 0.5, v); m = int(ms / 1000 * SR); hw = np.hanning(2 * m + 1)
    return np.convolve(np.pad(s, m, mode='edge'), hw / hw.sum(), 'same')[m:-m]

def roll(speed, rolling, air, seed=1204, src=None, hz=(0.0, HZ_PER_SPEED), db=None, lc=None, lvl_off=None, hiss_band=(300, 3000)):
    """The ball's roll for a table of speed by frame. rolling, air: one 0 or 1 a frame. Level and colour come from the speed alone."""
    NF = len(speed); N = NF * SPF; rng = np.random.default_rng(seed)
    src = src or [(load('ramp-roll'), 0.20, 1.45), (load('tube-run'), 0.05, 1.15), (load('carpet-roll'), 0.02, 0.42)]; db = db or (ROLL_DB, ROLL_DB_PER_SPEED); LC = lc if lc is not None else globals()['LC']
    G = int(0.22 * SR); hop = G // 8; win = np.hanning(G); bed = np.zeros(N + G + SR)
    for i in range(0, N + SR, hop):
        for x, a, b in src:
            s = int(rng.uniform(a, b - 0.22) * SR); gr = x[s:s + G]; bed[i:i + G] += gr / (rms(gr) + 1e-9) * win
    bed = bed[:N + SR]; bed /= rms(bed); noise = rng.standard_normal(N + SR); bands = []
    for b in range(NB):
        e2 = [EDGES[b], EDGES[b + 1]]; y = filt(bed, 'bandpass', e2)
        if EDGES[b] < 170: y = y / rms(y) + filt(noise, 'bandpass', e2) / rms(filt(noise, 'bandpass', e2))
        wb = max(int(SR * 1.5 / (e2[1] - e2[0])), int(0.004 * SR)); e = np.abs(ss.hilbert(y)); e = np.sqrt(np.convolve(e * e, np.ones(wb) / wb, 'same'))
        y = filt(y / np.maximum(e, 1e-9), 'bandpass', e2)[SR // 2:SR // 2 + N]; bands.append(y / rms(y))
    fbs = []
    for y in bands:
        X = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR); fbs.append(float((f * X).sum() / X.sum()))
    fbs = np.array(fbs)
    def cen(sl):
        p = 10 ** ((-sl * np.arange(NB) + LC) / 10); return float((p * fbs).sum() / p.sum())
    grid = np.linspace(0, 12, 49); sls = []
    for v in grid:
        lo, hi = -6.0, 30.0
        for _ in range(50):
            mid = (lo + hi) / 2
            if cen(mid) > hz[0] + hz[1] * max(v, 1.0): lo = mid
            else: hi = mid
        sls.append((lo + hi) / 2)
    sp = smooth(np.asarray(speed, float), N); slope = np.interp(sp, grid, sls)
    gb = np.stack([10 ** ((-slope * b + LC[b]) / 20) for b in range(NB)]); gb /= np.sqrt((gb ** 2).sum(0))
    body = (gb * np.stack(bands)).sum(0)
    lvl = np.where(sp > 0.05, db[0] + db[1] * sp, -120.0) + (smooth(np.asarray(lvl_off, float), N) if lvl_off is not None else 0.0)
    mr = smooth(np.asarray(rolling, float), N, 20); ma = smooth(np.asarray(air, float), N, 20)
    hiss = filt(rng.standard_normal(N + SR), 'bandpass', list(hiss_band))[SR // 2:SR // 2 + N]; hiss /= rms(hiss)
    return body * 10 ** (lvl / 20) * mr, hiss * 10 ** ((lvl - AIR_UNDER_ROLL) / 20) * ma, {'slope dB an octave at speed 3, 8.5, 10': [round(float(np.interp(v, grid, sls)), 2) for v in (3, 8.5, 10)]}

def ratchet(N, n0, n1, lo=-3.0, hi=2.0):
    ct = load('crank-turn'); pk = [27, 78, 129, 189, 248, 300, 361, 429, 493, 559]
    ticks = [fade(ct[int((p - 6) / 1000 * SR):int((p + 30) / 1000 * SR)], 0.001, 0.012) for p in pk]
    out = np.zeros(N); T = (n1 - n0) / FPS; t = 0.03; k = 0; gap = 0.16 * max(1.0, T / 1.0) ** 0.5; tt = []
    while t < T - 0.015:
        put(out, ticks[k % 10], F(n0) + t * SR, g(lo + (hi - lo) * t / T)); tt.append(round(n0 + t * FPS, 1)); k += 1; t += gap; gap = max(0.04, gap * 0.9)
    return out, tt

def door(N, strike, turns, throw_gain=0.0, tail_frames=15, torn_at=None, seed=7, throw=None, strike_gain=0.0, env=(-17.0, -15.0, -13.0, -11.5), keys=(-6.5, -3.0), knocks=(-7.0, -0.5), after_knocks=0, fall_db_per_frame=2.0, first_knock=0.0, knock_db=None, knock_s=0.045):
    """A still door struck; it whirls the given turns (frames), two knocks a turn, climbing; the throw is its peak; after it the whirl falls away."""
    rng = np.random.default_rng(seed); out = np.zeros(N); throw = strike + sum(turns) if throw is None else throw
    for n, d in (('doors-slam', 3), ('pin-kick', -2), ('slab-drop.2', 1), ('slab-drop.1', 1), ('session-expired', 0)): put(out, load(n), F(strike), g(d + strike_gain))
    knock = fade(filt(load('drop-target.1'), 'lowpass', 2600)[:int(knock_s * SR)], 0.0005, 0.02 * knock_s / 0.045)
    kf = []; n = strike
    for T in turns:
        kf += [n + T * 0.5, n + T]; n += T
    whirl = throw - strike
    for j, q in enumerate(kf[:-1]): put(out, knock, q * SPF, g(knocks[0] + (knocks[1] - knocks[0]) * (q - strike) / whirl + (first_knock if j == 0 else 0.0) + (knock_db[j] if knock_db is not None else 0.0)))
    nd = int(1.2 * SR); x = np.arange(nd) / SR; D = whirl / FPS; tp = [0.0] + list(np.cumsum(turns[:-1]) / FPS) + [D]
    wh = filt(rng.standard_normal(nd + SR), 'bandpass', [110, 900])[SR // 2:SR // 2 + nd]; wh /= rms(wh)
    envdb = np.where(x < D, np.interp(x, tp, env), env[-1] - fall_db_per_frame * FPS * (x - D)); att = int(0.004 * SR); e = 10 ** (envdb / 20); e[:att] *= np.linspace(0, 1, att)
    put(out, wh * e, F(strike))
    ks = filt(load('keys-shuffle'), 'lowpass', 3500); ksl = np.concatenate([ks, ks[::-1], ks, ks[::-1]])[:int(D * SR)]; ksl = fade(ksl, 0, 0.01)
    put(out, ksl * 10 ** (np.linspace(keys[0], keys[1], len(ksl)) / 20), F(strike) + int(0.03 * SR))
    bd = filt(load('slab-drop.1'), 'lowpass', 700)[:int(0.09 * SR)]; put(out, fade(bd, 0, 0.05), F(throw), g(-4 + throw_gain))
    put(out, load('drop-target.2'), F(throw), g(-3 + throw_gain)); put(out, load('pin-kick')[:int(0.06 * SR)] * np.linspace(1, 0, int(0.06 * SR)) ** 2, F(throw), g(-7 + throw_gain))
    q = throw; lv = -5.0; after = []
    for _ in range(after_knocks):
        q += turns[-1] / 2; put(out, knock, q * SPF, g(lv)); after.append(round(q, 1)); lv -= 4.5
    end = min(N, F(throw + tail_frames)) if torn_at is None else F(torn_at); fd = int((0.1 if torn_at is None else 0.012) * SR)
    out[end - fd:end] *= np.linspace(1, 0, fd); out[end:] = 0
    return out, {'knocks in the whirl': [round(v, 1) for v in kf[:-1]], 'knocks after the throw': after, 'throw': throw, 'ends at frame': end / SPF}

def relay_clunk():
    return filt(load('pin-kick'), 'lowpass', 1500) * g(3) + np.pad(load('reel-stop'), (0, len(load('pin-kick')) - len(load('reel-stop')))) * g(-9)
def dry_knock(): return fade(filt(load('flipper.1'), 'lowpass', 900), 0.0005, 0.03)
def lock_click(): return load('stop-press')

# measures
def r10(x):
    m = len(x) // 480; return 10 * np.log10((x[:m * 480].reshape(m, 480) ** 2).mean(1) + 1e-12)
def L6(x):
    NF = len(x) // SPF; c = np.concatenate([[0], np.cumsum(x * x)]); return np.array([10 * np.log10((c[(n + 6) * SPF] - c[n * SPF]) / (6 * SPF) + 1e-12) for n in range(NF - 5)])
def test_b(x, speed, a, b=None, fall_db=4.0, speed_fall=0.25, blows=(), after=15, one_frame=False):
    l = L6(x); gs = []; b = b if b is not None else len(l) - 6; sp = np.asarray(speed, float); sp = sp if one_frame else np.array([sp[n:n + 6].mean() for n in range(len(sp))])
    for n in range(a, min(b, len(l) - 6)):
        if any(n + 5 >= k and n < k + after for k in blows): continue
        d = l[n] - l[n + 6]
        if d > fall_db and not sp[n + 6] < sp[n] - speed_fall:
            if gs and n - gs[-1][1] <= 1: gs[-1][1] = n; gs[-1][2] = max(gs[-1][2], round(float(d), 1))
            else: gs.append([n, n, round(float(d), 1)])
    return gs
def test_a(x, a_s, b_s, th=-40.0, minlen=0.3):
    r = r10(x); out = []; i = int(a_s * 100)
    while i < int(b_s * 100):
        if r[i] < th:
            j = i
            while j < int(b_s * 100) and r[j] < th: j += 1
            if (j - i) / 100 >= minlen: out.append([round(i / 100, 2), round(j / 100, 2)])
            i = j
        else: i += 1
    return out
def spec(x, a):
    i0 = int(round(a * SR)); s = x[i0:i0 + 4800] * np.hanning(4800); X = np.abs(np.fft.rfft(s)) ** 2; f = np.fft.rfftfreq(len(s), 1 / SR); tot = X.sum() + 1e-20
    c = np.cumsum(X); return {'mean': float((f * X).sum() / tot), 'half': float(f[min(np.searchsorted(c, tot / 2), len(f) - 1)]), 'under200': float(X[f < 200].sum() / tot), 'over1k': float(X[f >= 1000].sum() / tot)}
def blow(x, n):
    r = r10(x); i = n * SPF // 480; a = n * SPF
    c = np.concatenate([[0], np.cumsum(x * x)]); w5 = 2400; m50 = max(10 * np.log10((c[j + w5] - c[j]) / w5 + 1e-12) for j in range(max(0, a - 480), min(a + 2400, len(x) - w5), 48))
    return [round(float(r[i:i + 6].max()), 1), round(float(m50), 1)]

MASTER_DB = -9.5
def tail(x, s): return fade(x[:int(s * SR)], 0, min(0.03, s / 3))
def kicker(cup):
    th = tail(filt(load('stamp'), 'lowpass', 260), 0.09) * g(2)
    if cup == 2:
        sk = load('scoop-kick'); r = r10(sk); i = int(np.argmax(r[10:])) + 10; cl = sk[max(0, i * 480 - 240):]
    else: cl = load(('pin-bumper', 'pin-kick')[cup])
    cl = tail(cl, 0.16); out = np.zeros(max(len(th), len(cl))); out[:len(th)] += th; out[:len(cl)] += cl; return out
def reel_tick(): return fade(load('reel-stop')[:int(0.035 * SR)], 0.0003, 0.012)
def thunder(big=False):
    n = int((0.55 if big else 0.4) * SR); out = np.zeros(n)
    for nm, d, lp in (('arena-split', 0, None), ('bolt-hit.1', -6, None), ('slab-slam', 2 if big else -4, 300 if not big else None)) + ((('big-fire', 0, 400), ('doors-slam', 2, None), ('slab-drop.2', 2, None)) if big else ()):
        x = load(nm); x = filt(x, 'lowpass', lp) if lp else x; x = x[:n]; out[:len(x)] += x * g(d)
    return fade(out, 0, 0.3 if big else 0.15)
def electric_tick(): return fade(load('flasher')[:int(0.02 * SR)], 0.0003, 0.008)
def screech(N, n0, n1, lo=-34.0, hi=-17.0, seed=11):
    rng = np.random.default_rng(seed); m = F(n1) - F(n0); x = filt(load('tube-run'), 'bandpass', [2500, 7000]); G = int(0.12 * SR); w = np.hanning(G); bed = np.zeros(m + G)
    for i in range(0, m, G // 4):
        s = int(rng.uniform(0.05, len(x) / SR - 0.13) * SR); gr = x[s:s + G]; bed[i:i + G] += gr / (rms(gr) + 1e-9) * w
    y = filt(bed[:m], 'bandpass', [2500, 7000]); y /= rms(y); fl = np.repeat(rng.uniform(0.7, 1.0, m // 600 + 2), 600)[:m]; fl = np.convolve(fl, np.ones(300) / 300, 'same')
    out = np.zeros(N); out[F(n0):F(n0) + m] = fade(y * fl * 10 ** (np.linspace(lo, hi, m) / 20), 0.02, 0.03); return out

BEND_DB_PER_DECADE = 24.0
def bend(speed, rate, db_per_speed=ROLL_DB_PER_SPEED):
    """The film slows: colour follows speed times rate; level falls BEND_DB_PER_DECADE for each tenth of rate, his true speed's level kept under it."""
    s = np.asarray(speed, float); r = np.maximum(np.asarray(rate, float), 1e-3); return s * r, BEND_DB_PER_DECADE * np.log10(r) + db_per_speed * s * (1 - r)
def fire_roar(speed, burning, seed=77, lvl_off=None, colour_speed=None):
    """The fire's roar: grains of kept fire and air, level by his speed, colour by colour_speed (his speed times the film's rate)."""
    src = [(load('finish-fire'), 0.4, 3.4), (load('vacuum-roar'), 0.2, 2.2), (load('big-fire'), 0.35, 1.3)]
    cs = speed if colour_speed is None else colour_speed
    body, _, info = roll(cs, burning, np.zeros(len(speed)), seed=seed, src=src, hz=(250.0, 60.0), db=(-33.0, 2.0), lc=np.array([-10, -3, 0, 0, 0, 0, -2, -6.0]), lvl_off=lvl_off)
    return body, info
def crackle(N, n0, n1, db=-30.0, seed=5):
    rng = np.random.default_rng(seed); x = filt(load('sizzle')[:int(0.9 * SR)], 'highpass', 900); m = F(n1) - F(n0); G = int(0.09 * SR); w = np.hanning(G); y = np.zeros(m + G)
    for i in range(0, m, G // 2):
        s = int(rng.uniform(0, len(x) - G)); y[i:i + G] += x[s:s + G] / (rms(x[s:s + G]) + 1e-9) * w * rng.uniform(0.3, 1.0)
    out = np.zeros(N); out[F(n0):F(n0) + m] = fade(y[:m] * g(db), 0.03, 0.03); return out
def duck_for_click(x, n, db=-30.0):
    e = np.ones(len(x)); a = F(n); d = int(0.002 * SR); h = int(0.024 * SR); u = int(0.012 * SR); lo = g(db)
    e[a - d:a] = np.linspace(1, lo, d); e[a:a + h] = lo; e[a + h:a + h + u] = np.linspace(lo, 1, u); return x * e
def the_click():
    x, sr = sf.read('/home/user/workspace/wjae/out/work/bs/c24/field/field-click.A.wav', dtype='float64'); assert sr == SR; return x if x.ndim == 1 else x[:, 0]
def wind_ticks(N, n0, n1, seed=3, lo=-6.0, hi=1.0, gap0=0.2):
    rng = np.random.default_rng(seed); ct = load('crank-turn'); dw = load('dial-wind'); pk = [27, 78, 129, 189, 248, 300, 361, 429, 493, 559]
    ticks = [fade(ct[int((p - 6) / 1000 * SR):int((p + 30) / 1000 * SR)], 0.001, 0.012) for p in pk]; out = np.zeros(N); T = (n1 - n0) / FPS; t = 0.02; k = 0; gap = gap0
    put(out, tail(dw, min(0.38, T)), F(n0), g(-8))
    while t < T - 0.02:
        put(out, ticks[k % 10], F(n0) + t * SR, g(lo + (hi - lo) * t / T)); k += 1; t += gap * rng.uniform(0.9, 1.1); gap = max(0.07, gap * 0.88)
    return out
def layer(parts, seconds, fade_out=0.05):
    out = np.zeros(int(seconds * SR))
    for nm, d, lp in parts:
        x = load(nm); x = filt(x, 'lowpass', lp) if lp else x; x = x[:len(out)]; out[:len(x)] += x * g(d)
    return fade(out, 0, fade_out)

FULL_SPEED = 36.0
def read_take(frames_csv, take_json, n0, n1):
    """The pinball builder's take: speed in balls a second (36 is 10 of 10), carried, rate, events by name."""
    import csv, json
    rows = [r for r in csv.DictReader(open(frames_csv)) if n0 <= int(r['n']) < n1]; assert [int(r['n']) for r in rows] == list(range(n0, n1)), 'frames missing'
    d = json.load(open(take_json)); ev = {k: int(v) for k, v in d['frames'].items()} if isinstance(d, dict) else {e['name']: int(e['n']) for e in d}
    return np.array([float(r['speed']) for r in rows]) / FULL_SPEED * 10.0, [r['carried'] for r in rows], (lambda q: np.where(q < 1e-6, 1.0, q))(np.array([float(r['rate']) for r in rows])), ev
ROOM_DBFS = -60.0
def room(N, seed=31):
    """The floor of room: code noise in the colour of the kept room-tone (its spectrum smoothed, so no line with a pitch is carried over), at ROOM_DBFS in the finished file."""
    import scipy.ndimage as ndi
    x, sr = sf.read(K + 'room-tone.wav', dtype='float64'); x = x[:, 0]; M = 1 << 16; S = np.zeros(M // 2 + 1)
    for i in range(0, len(x) - M, M // 2): S += np.abs(np.fft.rfft(x[i:i + M] * np.hanning(M))) ** 2
    S = ndi.median_filter(S, size=301); S = ndi.uniform_filter(S, size=301); f = np.fft.rfftfreq(M, 1 / SR); S[f < 25] *= (f[f < 25] / 25 + 1e-6) ** 4
    rng = np.random.default_rng(seed); out = np.zeros(N + M); w = np.hanning(M)
    for i in range(0, N, M // 2): out[i:i + M] += np.fft.irfft(np.fft.rfft(rng.standard_normal(M)) * np.sqrt(S)) * w
    out = out[M // 4:M // 4 + N]; return out / rms(out) * g(ROOM_DBFS)
def tell(a, b, i0, ms=20):
    """Can sound a be told from sound b where both lie: a's level less b's, by octave from 125 Hz, in the ms after sample i0."""
    n = int(ms / 1000 * SR); A = np.abs(np.fft.rfft(a[i0:i0 + n] * np.hanning(n))) ** 2; B = np.abs(np.fft.rfft(b[i0:i0 + n] * np.hanning(n))) ** 2; f = np.fft.rfftfreq(n, 1 / SR)
    return {int(lo): round(float(10 * np.log10((A[(f >= lo) & (f < 2 * lo)].sum() + 1e-20) / (B[(f >= lo) & (f < 2 * lo)].sum() + 1e-20))), 1) for lo in (125, 250, 500, 1000, 2000, 4000, 8000)}
def r5(x):
    m = len(x) // 240; return 10 * np.log10((x[:m * 240].reshape(m, 240) ** 2).mean(1) + 1e-12)
def limit(x, ceil_db=-1.5, ms=1.0):
    import scipy.ndimage as ndi
    la = int(ms / 1000 * SR); c = 10 ** (ceil_db / 20); e = ndi.maximum_filter1d(np.abs(x), size=2 * la + 1); gn = np.minimum(1.0, c / np.maximum(e, 1e-12)); gn = ndi.minimum_filter1d(gn, size=la + 1); gn = ndi.uniform_filter1d(gn, size=la + 1); return x * gn, float(20 * np.log10(gn.min()))
JL = 240
def join_head(tail):
    """The file before, carried on for 5 ms past its end (its last 5 ms turned about its last sample, so value and slope run on) and let down; and the rise for this file's own beds over the same 5 ms."""
    p = np.asarray(tail, float); t = (np.arange(JL) + 0.5) / JL; return (2 * p[-1] - p[-2:-2 - JL:-1]) * np.cos(np.pi / 2 * t), np.sin(np.pi / 2 * t)
def click_aim(mix, n):
    c0 = F(n); w = int(0.024 * SR); db = lambda v: float(10 * np.log10((v ** 2).mean() + 1e-12)); i0 = n * 5 // 3; before = db(mix[c0 - w:c0]); after = float(r10(mix)[i0 + 3:i0 + 13].max())
    return db(mix[c0:c0 + w]), max(before + 6.0, after - 6.0), before, after
