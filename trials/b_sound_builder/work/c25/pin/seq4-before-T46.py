import sys, csv, json, hashlib, os, numpy as np, soundfile as sf
from pinlib import *
TK = sys.argv[1]; LAY = sys.argv[2]; CSV = TK + '/pinball-take-frames.csv'; JS = TK + '/pinball-take.json'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
d = json.load(open(JS)); fr = d['frames']; N0 = fr['s04']; N1 = fr['s05']; NF = N1 - N0; N = NF * SPF; NBUF = N + SR; M = g(MASTER_DB); R = lambda k: fr[k] - N0; inspan = sorted((v, k) for k, v in fr.items() if N0 <= v < N1)
have = sum(1 for r in csv.DictReader(open(CSV)) if N0 <= int(r['n']) < N1); ON_TAKE = have == NF; assert not ON_TAKE, 'the take has these frames now: read speed and carried from it'
WIRE, CIN, COUT, B1, B2, SIGN, KB, DOORS, H1, H2, H3, ROLLS, OUT, FLIP, C2, LIT, C3 = [R(k) for k in ('wireOn', 'coilIn', 'coilOut', 'bank.1', 'bank.2', 'signHit', 'kickBack', 'houseDoors', 'steelHit.1', 'steelHit.2', 'steelHit.3', 'heRolls', 'lampsOut', 'flipperOn', 'click2', 'doorLit', 'click3')]; DR = [R('steelDrain.%d' % i) for i in (1, 2, 3)]
pts = [(0, 10), (CIN, 10), (COUT, 8), (SIGN - 1, 8), (SIGN, 6), (KB - 1, 6), (KB, 7), (H1 - 1, 7), (H1, 5), (H1 + 6, 7), (H2 - 1, 7), (H2, 5), (H2 + 6, 7), (H3 - 1, 7), (H3, 0), (ROLLS, 0), (FLIP, 4), (C2, 4), (C2 + 2, 0), (C3, 0), (C3 + 3, 10), (NF, 10)]
speed = np.interp(np.arange(NF), [p[0] for p in pts], [p[1] for p in pts]); fn = np.arange(NF); onwire = ((fn >= WIRE) & (fn < CIN)) | (fn >= C3 + 3); intube = (fn >= CIN) & (fn < COUT); board = ~onwire & ~intube
breath = np.interp(fn, [C2, C3], [2.0, 7.0]); fs = np.where(fn < H3, speed, np.where(fn < C2, 0.0, np.where(fn < C3, breath, np.maximum(speed, 7.0)))); burning = ((fn < H3) | (fn >= C2)).astype(float); foff = np.where(fn >= C3, 2.0, 0.0)
pad = lambda x: np.r_[x, np.zeros(NBUF - len(x))]; z = np.zeros(NF)
RB = pad(roll(speed, board.astype(float), z, seed=1207)[0]); RW = pad(filt(roll(speed, onwire.astype(float), z, seed=1208)[0], 'highpass', 600)); RT = pad(roll(speed, intube.astype(float), z, seed=1209, src=[(load('tube-run'), 0.05, 1.15)])[0]); FRR = pad(fire_roar(fs, burning, lvl_off=foff)[0])
carry = pad(np.load('seq3-over.npy')[:NBUF]) if os.path.exists('seq3-over.npy') else np.zeros(NBUF); prev = np.load('seq3-own.npy'); PT = np.load('seq3-tail.npy'); JC, JF = join_head(PT); JN = np.zeros(NBUF); JN[:JL] = JC
for q_ in (RB, RW, RT, FRR): q_[:JL] *= JF
wm = filt(load('big-fire'), 'lowpass', 700); rng = np.random.default_rng(9); nz = filt(rng.standard_normal(int(0.6 * SR)), 'bandpass', [120, 1400]); nz /= rms(nz); x_ = np.arange(len(nz)) / SR
wh = np.zeros(int(0.8 * SR)); wh[:len(wm[:len(wh)])] += wm[:len(wh)]; wh[:len(nz)] += nz * g(-20) * np.minimum(1, x_ / 0.05) * np.exp(-x_ / 0.18); wh = fade(wh, 0.002, 0.2)
signb = layer([('pin-target', 0, None), ('slab-drop.1', 2, None), ('slab-slam', -2, 400)], 0.5, 0.2); doorsb = layer([('doors-slam', 0, None), ('healthbar-drop', -3, 1200)], 0.6, 0.25)
glance = layer([('healthbar-drop', -2, None), ('ball-drop', 0, None), ('pin-target', -3, None)], 0.25, 0.1); stop = layer([('healthbar-drop', -2, None), ('ball-drop', 0, None), ('pin-target', -3, None), ('slab-drop.2', 2, None), ('slab-slam', 0, 300)], 0.4, 0.15)
plunk = tail(load('firehouse-take'), 0.06); rise = tail(filt(load('flipper.2'), 'lowpass', 1500), 0.2); jn = filt(np.random.default_rng(4).standard_normal(int(0.1 * SR)), 'bandpass', [300, 5000]); jn /= rms(jn); jet = fade(load('big-fire')[:int(0.1 * SR)] + jn * g(-14) * rms(load('big-fire')[:int(0.1 * SR)]) / g(-14) * g(-8), 0.004, 0.04)
mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]; db = lambda x: round(float(10 * np.log10((x ** 2).mean() + 1e-12)), 1)
V = {'c2': 3.5, 'c3': 3.5, 'bank': 0.0, 'sign': 0.0, 'kb': 0.0, 'glance': 0.0, 'steel3': 0.0}; WANT = {'bank': -16.5, 'sign': -10.6, 'kb': -13.5, 'glance': -14.0, 'steel3': -10.2}
def build(v):
    sg = np.zeros(NBUF); put(sg, load('sling.1'), F(B1), g(v['bank'])); put(sg, load('sling.2'), F(B2), g(v['bank'])); put(sg, load('sling.2'), F(KB), g(v['kb']))
    sn = np.zeros(NBUF); put(sn, signb, F(SIGN), g(v['sign'])); put(sn, wh, F(SIGN) + int(0.02 * SR), g(v['sign'] - 6.0))
    dg = np.zeros(NBUF); put(dg, doorsb, F(DOORS), g(v['kb']))
    st = np.zeros(NBUF); put(st, glance, F(H1), g(v['glance'])); put(st, glance, F(H2), g(v['glance'])); put(st, stop, F(H3), g(v['steel3']))
    for s in (sg, sn, dg, st):
        a = F(OUT); f = int(0.008 * SR); s[a - f:a] *= np.linspace(1, 0, f); s[a:] = 0
    pk = np.zeros(NBUF)
    for i, n in enumerate(DR): put(pk, plunk, F(n), g(2.0))
    ck = crackle(NBUF, H3, C3, -25.0); ck = np.r_[ck, np.zeros(max(0, NBUF - len(ck)))][:NBUF]
    wind = wind_ticks(NBUF, LIT, C3 - 1); fx = np.zeros(NBUF); put(fx, rise, F(C2) + int(0.03 * SR), g(3)); put(fx, load('flipper.1'), F(C3) + int(0.03 * SR), g(0)); jt = np.zeros(NBUF); put(jt, jet, F(C3) + int(0.03 * SR), g(0))
    stems = {'carried over from sequence 3': carry / M, 'roll': RB, 'roll-wire': RW, 'roll-tube': RT, 'fire-roar': FRR, 'sling-crack': sg, 'sign-blow and fire-whoomph': sn, 'doors-bang': dg, 'steel-on-glass': st, 'plunk': pk, 'coal-crackle': ck, 'spring-wind': wind, 'flipper-rise and flipper-crack': fx, 'fire-jet': jt, 'the file before, carried on for 5 ms': JN / M}
    others = duck_for_click(duck_for_click(sum(stems.values()), C2), C3); cl = np.zeros(NBUF); put(cl, the_click(), F(C2), g(v['c2'])); put(cl, the_click(), F(C3), g(v['c3'])); stems['click'] = cl
    mix, sq = limit((others + cl) * M, -1.5); return stems, mix, sq, others * M, cl * M
for it in range(60):
    stems, mix, squeezed, others, cl = build(V)
    m = {'bank': (mean(mix, B1, B1 + 3) + mean(mix, B2, B2 + 3)) / 2, 'sign': mean(mix, SIGN, SIGN + 3), 'kb': mean(mix, KB, KB + 3), 'glance': (mean(mix, H1, H1 + 3) + mean(mix, H2, H2 + 3)) / 2, 'steel3': mean(mix, H3, H3 + 3)}
    CA2 = click_aim(mix, C2); CA3 = click_aim(mix, C3); ok = all(abs(m[k] - WANT[k]) <= 0.08 for k in WANT) and abs(CA2[0] - CA2[1]) <= 0.3 and abs(CA3[0] - CA3[1]) <= 0.3
    if ok or it == 59: break
    for k in WANT: V[k] = float(np.clip(V[k] + 0.85 * (WANT[k] - m[k]), -40, 40))
    V['c2'] = float(np.clip(V['c2'] + 0.9 * (CA2[1] - CA2[0]), -10, 30)); V['c3'] = float(np.clip(V['c3'] + 0.9 * (CA3[1] - CA3[0]), -10, 30))
rm = room(N); over = mix[N:]; mix = mix[:N] + rm; stems = {k: s[:N] for k, s in stems.items()}; own = duck_for_click(duck_for_click(stems['roll'] + stems['roll-wire'] + stems['roll-tube'] + stems['fire-roar'], C2), C3) * M; np.save('seq4-over.npy', over); np.save('seq4-tail.npy', mix[-400:]); np.save('seq4-own.npy', own[-12 * SPF:])
name = 'PINBALL-SEQ-4_LAY-%s_n%d-to-%d_ON-TARGETS-not-the-take_MADE-UP-speed-and-carried_UNHEARD-by-any-person.wav' % (LAY, N0, N1 - 1); sf.write(name, np.stack([mix, mix], 1), SR, subtype='PCM_16')
both = np.concatenate([prev, own]); grp = [float(10 * np.log10((both[i * 3 * SPF:(i + 1) * 3 * SPF] ** 2).mean() + 1e-12)) for i in range(len(both) // (3 * SPF))][:12]; w24 = int(0.024 * SR); BIG = sorted([B1, B2, SIGN, KB, H1, H2, H3, C2, C3] + DR)
ckl = lambda c: [db(cl[F(c):F(c) + w24]), db(others[F(c):F(c) + w24]), db(others[F(c) - w24 - 96:F(c) - 96])]
LAIDN = {'wireOn', 'coilIn', 'coilOut', 'bank.1', 'bank.2', 'signHit', 'kickBack', 'houseDoors', 'steelHit.1', 'steelHit.2', 'steelHit.3', 'lampsOut', 'steelDrain.1', 'steelDrain.2', 'steelDrain.3', 'click2', 'doorLit', 'click3', 'heRolls', 'flipperOn'}
rep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok), 'on the take': False, 'made up': ['speed', 'carried', 'the fire in the hold'], 'frames': [N0, N1 - 1], 'count': NF, 'ev': {k: v for v, k in inspan}, 'names of the span with no sound of their own': [k for v, k in inspan if k not in LAIDN],
 'made-up speed, 0 to 10, at': {k: round(float(speed[min(NF - 1, R(k) + 1)]), 1) for k in ('s04', 'coilIn', 'coilOut', 'signHit', 'kickBack', 'steelHit.1', 'steelHit.2', 'steelHit.3', 'heRolls', 'flipperOn', 'click2', 'click3')}, 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'limiter deepest dB': round(squeezed, 2), 'master': MASTER_DB, 'gains': {k: round(float(q), 2) for k, q in V.items()}, 'iterations': it,
 'three-frame levels': {'bank.1': round(mean(mix, B1, B1 + 3), 1), 'bank.2': round(mean(mix, B2, B2 + 3), 1), 'signHit (sign-blow, whoomph)': round(m['sign'], 1), 'kickBack and houseDoors (one frame: sling-crack, doors-bang)': round(m['kb'], 1), 'steelHit.1': round(mean(mix, H1, H1 + 3), 1), 'steelHit.2': round(mean(mix, H2, H2 + 3), 1), 'steelHit.3': round(m['steel3'], 1), 'plunks': r1([mean(mix, n, n + 3) for n in DR]), 'flipper-rise after click2': round(mean(mix, C2 + 2, C2 + 5), 1), 'flipper-crack and jet after click3': round(mean(mix, C3 + 2, C3 + 5), 1)},
 'click2: its 24 ms, every other sound in them, every other sound in the 24 ms before': ckl(C2), 'click3: its 24 ms, every other sound in them, every other sound in the 24 ms before': ckl(C3),
 'click2 on the file: its 24 ms, the aim (6 over the 24 ms before, or 6 under the loudest 10 ms of the 100 ms after it, the higher), the 24 ms before, the loudest 10 ms after': r1(CA2), 'click3 on the file, the same': r1(CA3), 'plunks: the lay by frame from steelDrain.1 less 1 to steelDrain.3 plus 6 (three plunks, each the first 60 ms of the kept firehouse-take, one stroke)': r1([mean(mix, n, n + 1) for n in range(DR[0] - 1, DR[2] + 7)]), 'the first sample of this file less the last of the file before, of full scale; the largest step between samples in the first 10 ms': [round(float(abs(mix[0] - PT[-1])), 4), round(float(np.abs(np.diff(mix[:480])).max()), 4)],
 'machine-cut at lampsOut: the blows\' stems in the 6 frames after it (dBFS, -120 is nothing)': round(mean((stems['sling-crack'] + stems['sign-blow and fire-whoomph'] + stems['doors-bang'] + stems['steel-on-glass']) * M, OUT, OUT + 6), 1), 'lay by three frames from steelHit.3 to click2': r1([mean(mix, n, n + 3) for n in range(H3, C2, 3)]), 'his own sound there': r1([mean(own, n, n + 3) for n in range(H3, C2, 3)]),
 'the hold, click2 to click3, lay by six frames': r1([mean(mix, n, n + 6) for n in range(C2, C3, 6)]), 'fire-roar alone there (the breath, MADE UP: it swells as the fire grows)': r1([mean(stems['fire-roar'] * M, n, n + 6) for n in range(C2, C3, 6)]), 'coal-crackle alone, steelHit.3 to click3, mean': round(mean(stems['coal-crackle'] * M, H3, C3), 1),
 'his own sound by half second': r1([mean(own, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'lay by half second': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'own on the wire, in the coil, on the board after it (means)': r1([mean(own, WIRE + 2, CIN - 2), mean(own, CIN + 2, COUT - 2), mean(own, COUT + 2, B1)]),
 'join: three-frame groups of his own sound, 4 of sequence 3 then 8 of sequence 4': r1(grp), 'join steps': r1(np.diff(grp)), 'testA whole': test_a(mix, 0, NF / FPS), 'testB own to steelHit.3': [[a + N0, b + N0, q] for a, b, q in test_b(own, speed, 6, H3)], 'testB lay to steelHit.3': [[a + N0, b + N0, q] for a, b, q in test_b(mix, speed, 6, H3, blows=BIG)],
 'lowest10': round(float(r10(mix).min()), 1), 'room': ROOM_DBFS, 'runs over the border, frames': int(np.nonzero(np.abs(over) > 1e-5)[0].max() // SPF + 1) if np.abs(over).max() > 1e-5 else 0, 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
json.dump(rep, open('seq4.json', 'w'), indent=1)
for k, q in rep.items(): print(k, ':', q)
