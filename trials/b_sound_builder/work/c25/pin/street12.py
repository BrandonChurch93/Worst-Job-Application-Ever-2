import sys, csv, json, hashlib, os, numpy as np, soundfile as sf
from pinlib import *
TK = sys.argv[1]; LAY = sys.argv[2]; CSV = TK + '/pinball-take-frames.csv'; JS = TK + '/pinball-take.json'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
d = json.load(open(JS)); fr = d['frames']; N0 = fr['s03']; NS4 = fr['s04']; N1 = fr['s05']; NF = N1 - N0; N = NF * SPF; NBUF = N + SR; M = g(MASTER_DB); R = lambda k: fr[k] - N0; RO = lambda k: R(k) if k in fr and N0 <= fr[k] < N1 else None
assert not [e['name'] for e in d['names'] if e.get('kind') == 'retired'], 'a name of kind retired is in the take read'
speed, state, rate, _ = read_take(CSV, JS, N0, N1); fire = [r['fire'] for r in csv.DictReader(open(CSV)) if N0 <= int(r['n']) < N1]; fn = np.arange(NF)
BANG, HIT, TIP, GONE, C1, C2, C3, WU, LAND1, LAND2 = [RO(k) for k in ('steelOut.1', 'steelHit.1', 'steelTip.1', 'steelGone.1', 'click1', 'click2', 'click3', 'windUp', 'try3Land', 'flipperOn')]; DARK = RO(os.environ.get('PIN_DARK_ON', 'lampsOut'))
assert None not in (C1, C2, C3), 'the three clicks are not all in the span'
FLAME = os.environ.get('PIN_FLAME', ''); SEEN = np.ones(NF, bool) if not FLAME else np.array([any(int(q.split('-')[0]) <= n + N0 < int(q.split('-')[1]) for q in FLAME.split(',') if '-' in q) for n in range(NF)]); lit = np.array([f == 'lit' for f in fire]) & SEEN; out = np.array([f == 'out' for f in fire]); rolling = np.array([s not in ('air', 'house', 'hold', 'held', 'door', 'pipe', 'cup', 'rail') and v > 0.05 for s, v in zip(state, speed)]).astype(float); air = np.array([s == 'air' for s in state]).astype(float)
cs, off = bend(speed, rate); RL, AR, _ = roll(cs, rolling, air, seed=1206, lvl_off=off); csf, offf = bend(speed, rate, 2.0); fs = np.where(fn < C2, csf, np.where(fn < C3, np.interp(fn, [C2, C3], [2.0, 7.0]), np.maximum(speed, 7.0))); FRR, _ = fire_roar(fs, lit.astype(float), lvl_off=offf)
ck = d['clock']; n_of = lambda t: float(np.interp(t, [c['t'] for c in ck], [c['n'] for c in ck])); onrail = np.zeros(NF); onfloor = np.zeros(NF); sv = np.zeros(NF); STEEL = d.get('steel') or []
for s in STEEL:
    legs = s['legs']; ends = [l['t'] for l in legs[1:]] + [s['t1']]
    for l, e in zip(legs, ends):
        a = int(np.ceil(n_of(l['t']))) - N0; b = int(np.ceil(n_of(e))) - N0; a, b = max(0, a), min(NF, b)
        if b > a: (onrail if l.get('k') == 'rail' else onfloor)[a:b] = 1.0
if STEEL and BANG is not None: sv[:] = np.where(fn < (HIT if HIT is not None else NF), 8.1, 7.45); onfloor[:BANG] = 0; onrail[:BANG] = 0
if GONE is not None: onfloor[GONE:] = 0; onrail[GONE:] = 0
z = np.zeros(NF); STEELU = float(os.environ.get('PIN_STEEL_ROLL', '-4')); SRW = filt(roll(sv, onrail, z, seed=1208)[0], 'highpass', 600) * g(STEELU); SRF = roll(sv, onfloor, z, seed=1210)[0] * g(STEELU)
pad = lambda x: np.r_[x, np.zeros(NBUF - len(x))][:NBUF]; RL, AR, FRR, SRW, SRF = pad(RL), pad(AR), pad(FRR), pad(SRW), pad(SRF); PT = np.load('seq2-tail.npy'); JC, JF = join_head(PT); JN = np.zeros(NBUF); JN[:JL] = JC
for q_ in (RL, AR, FRR, SRW, SRF): q_[:JL] *= JF
carry = pad(np.load('seq2-over.npy')) if os.path.exists('seq2-over.npy') else np.zeros(NBUF)
bang = filt(layer([('slab-slam', 4, None), ('doors-slam', 5, None), ('slab-drop.2', 3, None)], 0.7, 0.3), 'lowpass', float(os.environ.get('PIN_BANG_UNDER', '700')))
wm = filt(load('big-fire'), 'lowpass', 700); rng = np.random.default_rng(9); nz = filt(rng.standard_normal(int(0.6 * SR)), 'bandpass', [120, 1400]); nz /= rms(nz); x_ = np.arange(len(nz)) / SR
wh = np.zeros(int(0.8 * SR)); wh[:len(wm[:len(wh)])] += wm[:len(wh)]; wh[:len(nz)] += nz * g(-20) * np.minimum(1, x_ / 0.05) * np.exp(-x_ / 0.18); WHL = min(0.8, (LAND1 - HIT - 1) / FPS - 0.02) if LAND1 is not None and HIT is not None and LAND1 - HIT > 3 else 0.8; wh = fade(wh[:int(WHL * SR)], 0.002, min(0.2, WHL / 2))
stop = layer([('healthbar-drop', -2, None), ('ball-drop', 0, None), ('pin-target', -3, None), ('slab-drop.2', 2, None), ('slab-slam', 0, 300)], 0.4, 0.15)
SLT = tail(load('ball-drop'), 0.11); SLT[:int(0.09 * SR)] += tail(filt(load('stamp'), 'lowpass', 260), 0.09) * g(4); SLT = fade(filt(SLT, 'lowpass', 500), 0.008, 0); rise = tail(filt(load('flipper.2'), 'lowpass', 1500), 0.2)
jn = filt(np.random.default_rng(4).standard_normal(int(0.1 * SR)), 'bandpass', [300, 5000]); jn /= rms(jn); bf = load('big-fire')[:int(0.1 * SR)]; jet = fade(bf + jn * rms(bf) * g(-8), 0.002, 0.05)
mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]; db = lambda x: round(float(10 * np.log10((x ** 2).mean() + 1e-12)), 1); w24 = int(0.024 * SR)
CKW = {'c1': -19.5, 'c2': -22.5, 'c3': -19.0}; LANDW = float(os.environ.get('PIN_LAND', '-27')); QUIET = 7; GLAND = g(LANDW - db(SLT[:w24] * M))
def wind_short(N_, n0, n1, lo=-6.0, hi=1.0):
    ct = load('crank-turn'); dw = load('dial-wind'); pk = [27, 78, 129, 189, 248, 300, 361, 429, 493, 559]; ticks = [fade(ct[int((p - 6) / 1000 * SR):int((p + 30) / 1000 * SR)], 0.001, 0.012) for p in pk]; out = np.zeros(N_); T = (n1 - n0) / FPS; put(out, tail(dw, min(0.38, T)), F(n0), g(-8)); t = 1.0; gap = 2.4; tt = []
    while t + 2.16 <= n1 - n0 + 1.0:
        put(out, ticks[len(tt) % 10], F(n0) + int(t * SPF), g(lo + (hi - lo) * min(1.0, t / max(1.0, n1 - n0 - 1.6)))); tt.append(round(n0 + t, 1)); t += gap; gap = max(1.6, gap - 0.4)
    return out, tt
WIND0, WTT = wind_short(NBUF, WU, C3 - QUIET) if WU is not None and C3 - QUIET - WU >= 2 else (np.zeros(NBUF), [])
OUTS = [int(a) for a in np.nonzero(out)[0]]; CK0 = pad(crackle(NBUF, OUTS[0], OUTS[-1] + 1, -25.0)) if OUTS and os.environ.get('PIN_COAL', '1') == '1' else np.zeros(NBUF)
if OUTS and CK0.any(): CK0 *= g(mean(RL * M, OUTS[0], OUTS[-1] + 1) - 8.0 - mean(CK0 * M, OUTS[0], OUTS[-1] + 1)) * np.interp(np.arange(NBUF) / SPF, [OUTS[0], OUTS[0] + 6, C1 - QUIET - 8, C1 - QUIET], [0, 1, 1, 0] if C1 - QUIET - 8 > OUTS[0] + 6 else [0, 0, 0, 0])
V = {'bang': 4.5, 'steel': 0.0, 'c1': 3.5, 'c2': 3.5, 'c3': 3.5}; WANT = ({'bang': -11.0} if BANG is not None else {}) | ({'steel': -10.2} if HIT is not None else {})
def build(v):
    bg = np.zeros(NBUF); st = np.zeros(NBUF); fw = np.zeros(NBUF); ld = np.zeros(NBUF)
    if BANG is not None: put(bg, bang, F(BANG), g(v['bang']))
    if HIT is not None: put(st, stop, F(HIT), g(v['steel'])); put(fw, wh * float(SEEN[HIT]), F(HIT) + int(0.02 * SR), g(v['steel'] - 6.0))
    if DARK is not None:
        for s in (bg, st):
            a = F(DARK); f = int(0.008 * SR); s[a - f:a] *= np.linspace(1, 0, f); s[a:] = 0
    for n in (LAND1, LAND2):
        if n is not None: put(ld, SLT, F(n), GLAND)
    fx = np.zeros(NBUF); put(fx, load('flipper.1'), F(C1) + int(0.03 * SR), g(0)); put(fx, rise, F(C2) + int(0.03 * SR), g(3)); put(fx, load('flipper.1'), F(C3) + int(0.03 * SR), g(0)); jt = np.zeros(NBUF); put(jt, jet * float(SEEN[C3]), F(C3) + int(0.03 * SR), g(0))
    stems = {'carried over from sequence 2': carry / M, 'roll': RL, 'air-rush': AR, 'fire-roar': FRR, 'roll of the steel ball on its rail': SRW, 'roll of the steel ball on the floor': SRF, 'firehouse-bang': bg, 'steel-on-glass': st, 'fire-whoomph': fw, 'flipper-landing, dead': ld, 'coal-crackle': CK0, 'spring-wind': WIND0, 'flipper-crack and flipper-rise': fx, 'fire-jet': jt, 'the file before, carried on for 5 ms': JN / M}
    others = sum(stems.values())
    for c in (C1, C2, C3): others = duck_for_click(others, c)
    cl = np.zeros(NBUF)
    for k, c in (('c1', C1), ('c2', C2), ('c3', C3)): put(cl, the_click(), F(c), g(v[k]))
    stems['click'] = cl; mix, sq = limit((others + cl) * M, -1.5); return stems, mix, sq, others * M, cl * M
for it in range(60):
    stems, mix, squeezed, others, cl = build(V); m = {'bang': mean(mix, BANG, BANG + 3) if BANG is not None else 0.0, 'steel': mean(mix, HIT, HIT + 3) if HIT is not None else 0.0}
    CA = {k: db(mix[F(c):F(c) + w24]) for k, c in (('c1', C1), ('c2', C2), ('c3', C3))}; ok = all(abs(m[k] - WANT[k]) <= 0.04 for k in WANT) and all(abs(CA[k] - CKW[k]) <= 0.3 for k in CKW)
    if ok or it == 59: break
    for k in WANT: V[k] = float(np.clip(V[k] + 0.85 * (WANT[k] - m[k]), -40, 40))
    for k in CKW: V[k] = float(np.clip(V[k] + 0.9 * (CKW[k] - CA[k]), -10, 30))
rm = room(N); over = mix[N:]; pre = others + cl; q_ = np.abs(pre[N - 200:N]) > 1e-4; GL = float(np.median(mix[N - 200:N][q_] / pre[N - 200:N][q_])) if q_.any() else 1.0; mix = mix[:N] + rm; own = stems['roll'] + stems['air-rush'] + stems['fire-roar']; print('his fire alone, dB by frame from the steel blow to the border :', [] if HIT is None else [[n + N0, round(float(mean(stems['fire-roar'] * M, n, n + 1)), 1)] for n in range(HIT, NF, 2)])
for c in (C1, C2, C3): own = duck_for_click(own, c)
own = own[:N] * M; np.save('seq4-over.npy', over); np.save('seq4-tail.npy', mix[-400:]); np.save('seq4-tailbeds.npy', own[-400:] * GL); np.save('seq4-own.npy', own[-12 * SPF:]); cut = (NS4 - N0) * SPF; tk8 = h(CSV)[:8]
names = ['PINBALL-SEQ-3_LAY-%s_n%d-to-%d_ON-THE-TAKE_THE-NEW-STREET_UNHEARD-by-any-person_take-%s.wav' % (LAY, N0, NS4 - 1, tk8), 'PINBALL-SEQ-4_LAY-%s_n%d-to-%d_ON-THE-TAKE_THE-NEW-STREET_UNHEARD-by-any-person_take-%s.wav' % (LAY, NS4, N1 - 1, tk8)]
for nm, part in zip(names, (mix[:cut], mix[cut:])): sf.write(nm, np.stack([part, part], 1), SR, subtype='PCM_16')
rep = {'files': names, 'sha256': [h(q) for q in names], 'frames': [N0, NS4, N1], 'the ladder met': bool(ok), 'iterations': it, 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'limiter deepest dB': round(squeezed, 2), 'gains': {k: round(float(q), 2) for k, q in V.items()},
       'three frames from the firehouse bang and from the steel blow': r1([m['bang'], m['steel']]), 'the clicks, each on its 24 ms; the aims': [CA, CKW], 'frames: bang, steel blow, steel tip, steel gone, clicks, dark': [None if q is None else q + N0 for q in (BANG, HIT, TIP, GONE, C1, C2, C3, DARK)],
       'the steel ball: frames on its rail, frames on the floor': [int(onrail.sum()), int(onfloor.sum())], 'his fire: frames out, frames lit and seen aflame, the spans given as seen (empty: as the clock reads)': [int(out.sum()), int(lit.sum()), FLAME], 'spring-wind ticks': [round(q + N0, 1) for q in WTT], 'testA whole': test_a(mix, 0, NF / FPS), 'lowest10': round(float(r10(mix).min()), 1),
       'half seconds lay': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'runs over the border, frames': int(np.nonzero(np.abs(over) > 1e-5)[0].max() // SPF + 1) if np.abs(over).max() > 1e-5 else 0, 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
json.dump(rep | {'file': names[0]}, open('seq3.json', 'w'), indent=1); json.dump(rep | {'file': names[1]}, open('seq4.json', 'w'), indent=1)
for k, q in rep.items(): print(k, ':', q)
