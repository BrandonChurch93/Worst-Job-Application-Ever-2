import sys, csv, json, hashlib, os, numpy as np, soundfile as sf
from pinlib import *
import re
TK = sys.argv[1]; LAY = sys.argv[2]; TAG = sys.argv[3] if len(sys.argv) > 3 else ''; T47 = 'T47' in TAG; CSV = TK + '/pinball-take-frames.csv'; JS = TK + '/pinball-take.json'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
d = json.load(open(JS)); fr = d['frames']; N0 = fr['s05']; N1 = fr['out']; NF = N1 - N0; N = NF * SPF; NBUF = N + SR; M = g(MASTER_DB); R = lambda k: fr[k] - N0; inspan = sorted((v, k) for k, v in fr.items() if N0 <= v < N1)
have = sum(1 for r in csv.DictReader(open(CSV)) if N0 <= int(r['n']) < N1); assert have != NF, 'the take has these frames now: read speed and carried from it'
SMASH, S52, BO, TOP, BC, LAND, HQ, TORN, DIN, WIN, ROOF, TUBE = [R(k) for k in ('coilSmash', 'shot5.2', 'burstOffice', 'arcTop', 'burstCorporate', 'carpetLand' if 'carpetLand' in fr else 'hqStrike', 'hqStrike', 'doorTorn', 'hqDoorsIn', 'windowFirst', 'windowsRoof', 'tubeIn')]; FADE = 12
pts = [(0, 10), (SMASH, 10), (TOP, 5), (BC, 10), (HQ - 1, 10), (HQ, 8)] + ([(ROOF - 1, 8), (ROOF, 10), (TUBE - 1, 10)] if T47 else []) + [(TUBE, 8), (NF, 6)]; speed = np.interp(np.arange(NF), [p[0] for p in pts], [p[1] for p in pts]); fn = np.arange(NF)
onwire = fn < SMASH; inair = ((fn >= SMASH) & (fn < LAND)) | ((fn >= ROOF) & (fn < TUBE) & T47); intube = fn >= TUBE; board = ~onwire & ~inair & ~intube; z = np.zeros(NF); pad = lambda x: np.r_[x, np.zeros(NBUF - len(x))]
end_off = np.interp(fn, [NF - FADE, NF - 1], [0.0, -30.0]); RB = pad(roll(speed, board.astype(float), z, seed=1210)[0]); RW = pad(filt(roll(speed, onwire.astype(float), z, seed=1211)[0], 'highpass', 600)); RT = pad(roll(speed, intube.astype(float), z, seed=1212, src=[(load('tube-run'), 0.05, 1.15)], lvl_off=end_off)[0])
AR = pad(roll(speed, z, inair.astype(float), seed=1213)[1]); foff = np.where(fn < TUBE, 2.0, np.interp(fn, [TUBE, NF - 4], [2.0, -30.0])); FRR = pad(fire_roar(speed, np.ones(NF), lvl_off=foff)[0])
wn = filt(np.random.default_rng(21).standard_normal(NBUF), 'bandpass', [150, 900]); wn /= rms(wn); wmask = smooth(((fn >= S52) & (fn < HQ)).astype(float), N, 60); WIND = pad(wn[:N] * 10 ** ((-34.0 + 1.2 * smooth(speed, N)) / 20) * wmask)
carry = pad(np.load('seq4-over.npy')[:NBUF]) if os.path.exists('seq4-over.npy') else np.zeros(NBUF); prev = np.load('seq4-own.npy'); PT = np.load('seq4-tail.npy'); JC, JF = join_head(PT); JN = np.zeros(NBUF); JN[:JL] = JC
for q_ in (RB, RW, RT, AR, FRR, WIND): q_[:JL] *= JF
hp = lambda n, hz: filt(load(n), 'highpass', hz); glass = np.zeros(int(0.6 * SR))
for x, dd in ((hp('finish-break-1', 1500), 0), (hp('keys-break', 2000), -2), (load('pin-target'), -4), (filt(load('slab-drop.1'), 'lowpass', 500), 0)): glass[:len(x[:len(glass)])] += x[:len(glass)] * g(dd)
glass = fade(glass, 0, 0.2); comet = layer([('slab-slam', 4, None), ('doors-slam', 4, None), ('big-fire', 2, 900), ('slab-drop.1', 2, None), ('slab-drop.2', 2, None)], 0.8, 0.35)
sag = np.zeros(int(0.45 * SR))
for x, dd in ((load('healthbar-drop'), -2), (hp('finish-break-3', 1500), -2), (load('pin-target'), -5)): sag[:len(x[:len(sag)])] += x[:len(sag)] * g(dd)
sag = fade(sag, 0, 0.15); rattle = door(NBUF, HQ, [5, 5, 6], torn_at=TORN, strike_gain=-200.0, knocks=(-200.0, -200.0))[0]
rng = np.random.default_rng(55); pay = np.zeros(NBUF); rs = load('reels-spin'); put(pay, fade(rs[:int(min(len(rs) / SR, (NF - WIN) / FPS) * SR)], 0.01, 0.1), F(WIN), g(0)); ks = [kicker(c) for c in range(3)]; kc = 0; cc = 0; NAMED = sorted(v - N0 for v, k in inspan if re.match(r'^(floor|window|storey|level)[A-Za-z]*\.?\d+$', k) and WIN <= v - N0 < ROOF); NFL = max(1, (ROOF - WIN) // 6); FS = [WIN + int(round(k * (ROOF - WIN) / NFL)) for k in range(NFL)] + [ROOF]
if len(NAMED) >= 2: FS = sorted(set([WIN] + NAMED)) + [ROOF]; NFL = len(FS) - 1
pass; CN = ('pin-coins', 'coins.1', 'coins.2')
for k in range(NFL): put(pay, ks[k % 3], F(FS[k]), g(-3)); kc += 1; put(pay, load(CN[k % 3]), F(FS[k] + 3), g(-4)); cc += 1
n = ROOF + 6.0
while n < NF - 6 and not T47: put(pay, ks[kc % 3], F(n), g(-3)); kc += 1; n += rng.uniform(5, 9)
n = ROOF + (5.0 if T47 else 8.0)
while n < (TUBE + 4 if T47 else NF - 10): put(pay, load(CN[cc % 3]), F(n), g(-4)); cc += 1; n += rng.uniform(4, 7) if T47 else rng.uniform(7, 12)
roofb = np.zeros(NBUF)
for c in range(3): put(roofb, tail(ks[c], min(0.3, len(ks[c]) / SR)), F(ROOF), g(-3))
put(roofb, tail(load('pin-coins'), min(0.3, len(load('pin-coins')) / SR)), F(ROOF), g(-2))
def penv(v):
    xs = []; ys = []
    for k in range(NFL): xs += [FS[k], FS[k + 1] - 0.5]; ys += [v['f%d' % k]] * 2
    fl = v['f%d' % (NFL - 1)]; xs += [ROOF, ROOF + 6, ROOF + 12, TUBE, NF - 2, NF] if T47 else [ROOF, ROOF + 6, TUBE, NF - 2, NF]; ys += [fl, fl, fl - 5, fl - 5, fl - 40, -120] if T47 else [fl, fl, fl - 12, fl - 40, -120]; return 10 ** (np.interp(np.arange(NBUF) / SPF, xs, ys, left=-120) / 20)
grat = np.zeros(NBUF)
for i, q in enumerate((0, 3, 7)): put(grat, load('shield-glance'), F(TUBE + q), g(-3.0 * i))
hiss = np.zeros(NBUF); put(hiss, fade(load('sizzle')[:int(0.3 * SR)], 0.01, 0.15), F(TUBE), g(3))
for s in (grat, hiss):
    a = F(NF - 2); f = int(0.02 * SR); s[a - f:a] *= np.linspace(1, 0, f); s[a:] = 0
mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]
V = {'glass': 0.0, 'comet': 0.0, 'roof': 0.0} | {'f%d' % k: -6.0 for k in range(NFL)}; WANT = {'glass': -10.0, 'comet': -9.0, 'roof': -12.0}; SIX = lambda x: [mean(x, FS[k], FS[k] + 6) for k in range(NFL)]; TF = None
def build(v):
    gl = np.zeros(NBUF); put(gl, glass, F(SMASH), g(v['glass'])); cm = np.zeros(NBUF); put(cm, comet, F(HQ), g(v['comet'])); sg = np.zeros(NBUF); put(sg, sag, F(TORN), g(v['comet'] - 8.0)); put(sg, sag, F(DIN), g(v['comet'] - 10.0))
    cl = np.zeros(NBUF); put(cl, relay_clunk(), F(BO), g(3)); put(cl, relay_clunk(), F(BC), g(3)); ld = np.zeros(NBUF)
    if LAND != HQ: put(ld, filt(load('ball-drop'), 'lowpass', 800)[:int(0.11 * SR)], F(LAND), g(-2))
    stems = {'carried over from sequence 4': carry / M, 'roll': RB, 'roll-wire': RW, 'roll-tube': RT, 'air-rush': AR, 'fire-roar': FRR, 'wind': WIND, 'glass-break': gl, 'relay-clunk': cl, 'landing on the carpet': ld, 'comet-blow': cm, 'door-rattle-torn': rattle * g(v['comet'] - 4.0), 'steel-and-glass': sg, 'payout': pay * penv(v), 'payout, the blow on the roof': roofb * g(v['roof']), 'glass-rattle': grat, 'fire-hiss': hiss, 'the file before, carried on for 5 ms': JN / M}
    mix, sq = limit(sum(stems.values()) * M, -1.5); return stems, mix, sq
for it in range(60):
    stems, mix, squeezed = build(V); m = {'glass': mean(mix, SMASH, SMASH + 3), 'comet': mean(mix, HQ, HQ + 3), 'roof': mean(mix, ROOF, ROOF + 3), 'pay': mean(mix, WIN + 3, ROOF)}; six = SIX(mix)
    NOPAY = SIX(limit((sum(stems.values()) - stems['payout'] - stems['payout, the blow on the roof']) * M, -1.5)[0]); TF = [six[0]] + list(np.linspace(NOPAY[1] + 0.4, -14.0, NFL - 1)); V['f0'] = V['f1'] - 2.0
    ok = all(abs(m[k] - WANT[k]) <= 0.08 for k in WANT) and all(abs(a - b) <= 0.15 for a, b in zip(six, TF))
    if ok or it == 59: break
    for k in WANT: V[k] = float(np.clip(V[k] + 0.85 * (WANT[k] - m[k]), -40, 40))
    for k in range(NFL): V['f%d' % k] = float(np.clip(V['f%d' % k] + np.clip(0.8 * (TF[k] - six[k]), -4, 4), -40, 30))
rm = room(N); over = mix[N:]; mix = mix[:N] + rm; stems = {k: s[:N] for k, s in stems.items()}; own = (stems['roll'] + stems['roll-wire'] + stems['roll-tube'] + stems['air-rush'] + stems['fire-roar']) * M
name = 'PINBALL-SEQ-5_LAY-%s_n%d-to-%d_ON-TARGETS-not-the-take_MADE-UP-speed-and-carried%s_UNHEARD-by-any-person.wav' % (LAY, N0, N1 - 1, TAG); sf.write(name, np.stack([mix, mix], 1), SR, subtype='PCM_16')
both = np.concatenate([prev, own]); grp = [float(10 * np.log10((both[i * 3 * SPF:(i + 1) * 3 * SPF] ** 2).mean() + 1e-12)) for i in range(len(both) // (3 * SPF))][:12]; t3 = [mean(mix, n, n + 3) for n in range(NF - 2)]; top = int(np.argmax(t3))
LAIDN = {'wireOn2', 'coilSmash', 'burstOffice', 'burstCorporate', 'carpetLand', 'hqStrike', 'doorTorn', 'hqDoorsIn', 'windowFirst', 'tubeIn', 'shot5.6', 'shot5.2', 'arcTop'}
rep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok), 'on the take': False, 'made up': ['speed', 'carried', 'the payout\'s kickers and coins (their frames)'], 'frames': [N0, N1 - 1], 'count': NF, 'ev': {k: v for v, k in inspan} | {'out': N1}, 'T47 (he climbs the tower inside HQ; the burst on the roof throws him out and he flies on the coins to the pipe)': T47, 'floors read from names of the span': len(NAMED), 'T47: by six frames from windowsRoof to tubeIn: the lay, the air-rush alone, the payout alone': [r1([mean(x_, n, n + 6) for n in range(ROOF, TUBE, 6)]) for x_ in (mix, stems['air-rush'] * M, stems['payout'] * M)] if T47 else [], 'THE PAYOUT CLIMBS: floors (made up: the clock names only windowFirst and windowsRoof), their first frames': [NFL, [n + N0 for n in FS]], 'the payout by six frames, floor by floor, from windowFirst': r1(six), 'aimed at': r1(TF), 'the same six frames without the payout (the tail of the comet and his own sound)': r1(NOPAY), 'the payout alone by six frames, floor by floor, and on the roof': r1(SIX((stems['payout'] + stems['payout, the blow on the roof']) * M) + [mean((stems['payout'] + stems['payout, the blow on the roof']) * M, ROOF, ROOF + 6)]), 'the loudest three frames from windowFirst on, and how far under HQ\'s blow': r1([max(t3[WIN:]), m['comet'] - max(t3[WIN:])]), 'the roof: three frames from windowsRoof; six frames from it; the six frames after those': r1([m['roof'], mean(mix, ROOF, ROOF + 6), mean(mix, ROOF + 6, ROOF + 12)]), 'planner A\'s grid, six frames from windowFirst to pipeIn': r1([mean(mix, n, n + 6) for n in range(WIN, TUBE, 6)]), 'the coil smash under HQ\'s blow, dB': round(m['comet'] - m['glass'], 1), 'names of the span with no sound of their own': [k for v, k in inspan if k not in LAIDN],
 'made-up speed, 0 to 10, at': {k: round(float(speed[min(NF - 1, R(k) + 1)]), 1) for k in ('s05', 'coilSmash', 'arcTop', 'burstCorporate', 'hqStrike', 'windowFirst', 'tubeIn')} | {'the last frame': round(float(speed[-1]), 1)}, 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'limiter deepest dB': round(squeezed, 2), 'master': MASTER_DB, 'gains': {k: round(float(q), 2) for k, q in V.items()}, 'iterations': it,
 'three-frame levels': {'coilSmash (glass-break)': round(m['glass'], 1), 'burstOffice (relay clunk)': round(mean(mix, BO, BO + 3), 1), 'burstCorporate (relay clunk)': round(mean(mix, BC, BC + 3), 1), 'carpetLand': round(mean(mix, LAND, LAND + 3), 1), 'hqStrike (comet-blow)': round(m['comet'], 1), 'doorTorn': round(mean(mix, TORN, TORN + 3), 1), 'windowFirst': round(mean(mix, WIN, WIN + 3), 1)},
 'the loudest three frames of the file: level, at frame': [round(float(t3[top]), 1), top + N0], 'the loudest three frames outside the 6 frames from hqStrike': round(float(max(q for n, q in enumerate(t3) if not HQ - 2 <= n < HQ + 6)), 1),
 'the three frames before hqStrike: lay, fire-roar alone (no air before the last blow)': r1([mean(mix, HQ - 3, HQ), mean(stems['fire-roar'] * M, HQ - 3, HQ)]), 'fire-roar alone by three frames through the flight, coilSmash to carpetLand': r1([mean(stems['fire-roar'] * M, n, n + 3) for n in range(SMASH, LAND, 3)]), 'made-up speed there': r1(speed[SMASH:LAND:3]),
 'wind alone, mean over the flight': round(mean(stems['wind'] * M, S52, HQ), 1), 'door-rattle-torn alone, hqStrike to doorTorn, and in the 3 frames after doorTorn (-120 is nothing)': r1([mean(stems['door-rattle-torn'] * M, HQ, TORN), mean(stems['door-rattle-torn'] * M, TORN, TORN + 3)]), 'lay by frame from hqStrike, 12 frames': r1([mean(mix, n, n + 1) for n in range(HQ, HQ + 12)]),
 'payout: mean from windowFirst to windowsRoof; by six frames from windowsRoof to out': [round(m['pay'], 1), r1([mean(mix, n, min(n + 6, NF)) for n in range(ROOF, NF, 6)])], 'payout: kickers, coin sounds (frames made up, kickers 5 to 9 frames apart)': [kc, cc],
 'the hand-over at out: lay by frame over the last 14 frames': r1([mean(mix, n, n + 1) for n in range(NF - 14, NF)]), 'his own sound on those frames': r1([mean(own, n, n + 1) for n in range(NF - 14, NF)]), 'the last 10 ms of the file': round(float(r10(mix)[-1]), 1), 'runs over out, frames (must be 0: nothing of mine over today\'s frames)': int(np.nonzero(np.abs(over) > 1e-5)[0].max() // SPF + 1) if np.abs(over).max() > 1e-5 else 0,
 'the first sample of this file less the last of the file before, of full scale; the largest step between samples in the first 10 ms': [round(float(abs(mix[0] - PT[-1])), 4), round(float(np.abs(np.diff(mix[:480])).max()), 4)],
 'his own sound by half second': r1([mean(own, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'lay by half second': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'join: three-frame groups of his own sound, 4 of sequence 4 then 8 of sequence 5': r1(grp), 'join steps': r1(np.diff(grp)),
 'testA to tubeIn': test_a(mix, 0, TUBE / FPS), 'testB own to tubeIn': [[a + N0, b + N0, q] for a, b, q in test_b(own, speed, 6, TUBE)], 'lowest10': round(float(r10(mix).min()), 1), 'room': ROOM_DBFS, 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
json.dump(rep, open('seq5.json', 'w'), indent=1)
for k, q in rep.items(): print(k, ':', q)
