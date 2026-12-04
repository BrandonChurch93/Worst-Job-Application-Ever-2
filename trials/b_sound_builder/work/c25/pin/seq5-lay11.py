import sys, csv, json, hashlib, os, re, numpy as np, soundfile as sf
from pinlib import *
TK = sys.argv[1]; LAY = sys.argv[2]; TAG = sys.argv[3] if len(sys.argv) > 3 else ''; CSV = TK + '/pinball-take-frames.csv'; JS = TK + '/pinball-take.json'; SIN = TK + '/span5-stand-in-frames.csv'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
d = json.load(open(JS)); fr = d['frames']; N0 = fr['s05']; N1 = fr['out']; NF = N1 - N0; N = NF * SPF; NBUF = N + SR; M = g(MASTER_DB); R = lambda k: fr[k] - N0; inspan = sorted((v, k) for k, v in fr.items() if N0 <= v < N1)
tk = {int(r['n']): r for r in csv.DictReader(open(CSV)) if N0 <= int(r['n']) < N1}; ON_TAKE = all(N0 + k in tk for k in range(NF))
if not ON_TAKE: tk = {int(r['n']): r for r in csv.DictReader(open(SIN))}; assert all(N0 + k in tk for k in range(NF)), 'no take and no stand-in rows for span 5'
BS, RTH, BO, TOP, BC, HQ, TORN, DIN, ROOF, LANDW, DRAIN, TUBE = [R(k) for k in ('burstStreet', 'rampThrow', 'burstOffice', 'arcTop', 'burstCorporate', 'hqStrike', 'doorTorn', 'hqDoorsIn', 'windowsRoof', 'winLand', 'drainIn', 'pipeIn')]; FADE = 12
FS = sorted(v - N0 for v, k in inspan if re.match(r'^window\.\d+$', k)) + [ROOF]; NFL = len(FS) - 1; WIN = FS[0]; assert NFL >= 2 and BS < RTH < HQ < WIN < ROOF < LANDW < DRAIN < TUBE < NF
fn = np.arange(NF); speed = np.array([float(tk[N0 + k]['speed']) for k in range(NF)]) / FULL_SPEED * 10.0; tc = [tk[N0 + k]['carried'] for k in range(NF)]; assert all(abs(float(tk[N0 + k].get('rate', 1)) - 1) < 1e-6 for k in range(NF))
inair = np.array([c == 'air' for c in tc]); house = np.array([c == 'house' for c in tc]); intube = np.array([c in ('pipe', 'tube') for c in tc]) | (np.array([c == 'rail' for c in tc]) & (fn >= TUBE)); board = np.array([c not in ('air', 'house', 'hold', 'held') and v > 0.05 for c, v in zip(tc, speed)]) & ~intube
runs = [(N0 + k, tc[k]) for k in range(NF) if k == 0 or tc[k] != tc[k - 1]]; print('carried by runs', runs)
z = np.zeros(NF); pad = lambda x: np.r_[x, np.zeros(NBUF - len(x))]; mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]
end_off = np.interp(fn, [NF - FADE, NF - 1], [0.0, -30.0]); RB = pad(roll(speed, board.astype(float), z, seed=1210)[0]); RT = pad(roll(speed, intube.astype(float), z, seed=1212, src=[(load('tube-run'), 0.05, 1.15)], lvl_off=end_off)[0])
AR = pad(roll(speed, z, inair.astype(float), seed=1213)[1]); FO = TUBE + 3; foff = np.where(fn < FO, 2.0, np.interp(fn, [FO, NF - 4], [2.0, -30.0])); FRR = pad(fire_roar(speed, np.ones(NF), lvl_off=foff)[0])
carry = pad(np.load('seq4-over.npy')[:NBUF]) if os.path.exists('seq4-over.npy') else np.zeros(NBUF); prev = np.load('seq4-own.npy'); PT = np.load('seq4-tail.npy'); JC, JF = join_head(np.load('seq4-tailbeds.npy') if os.path.exists('seq4-tailbeds.npy') else PT); JN = np.zeros(NBUF); JN[:JL] = JC
for q_ in (RB, RT, AR, FRR): q_[:JL] *= JF
wn = filt(np.random.default_rng(21).standard_normal(NBUF), 'bandpass', [150, 900]); wn /= rms(wn); own0 = (RB + RT + AR + FRR) * M; G = list(range(RTH, HQ - 2, 3)); RISE = 0.1; tgt = [mean(own0, G[0], G[0] + 3) + 0.3 + RISE * i for i in range(len(G))]; gdb = [t - 6.0 for t in tgt]; ts = np.arange(NBUF) / SPF; base = -34.0 + 1.2 * speed + 20 * np.log10(M)
def wind_of(gdb): return wn * 10 ** (np.interp(ts, [0, RTH - 1] + [q + 1.5 for q in G] + [HQ, HQ + 1.2], [base[0], base[RTH - 1]] + list(gdb) + [gdb[-1] + RISE, -90.0], right=-200.0) / 20)
for it_ in range(12):
    wM = wind_of(gdb); lw = [mean(wM, q, q + 3) for q in G]; lo = [mean(own0, q, q + 3) for q in G]; lb = [mean(own0 + wM, q, q + 3) for q in G]
    gdb = [float(np.clip(a_ + np.clip(10 * np.log10(max(10 ** (t / 10) - (10 ** (b_ / 10) - 10 ** (w_ / 10)), 1e-9)) - w_, -6, 6), -60, -10)) for a_, t, b_, w_ in zip(gdb, tgt, lb, lw)]
WIND = wind_of(gdb) / M; WIND[N:] = 0; WIND[:JL] *= JF
hp = lambda n, hz: filt(load(n), 'highpass', hz); comet = layer([('slab-slam', 4, None), ('doors-slam', 4, None), ('big-fire', 2, 900), ('slab-drop.1', 2, None), ('slab-drop.2', 2, None)], 0.8, 0.35)
sag = np.zeros(int(0.45 * SR))
for x, dd in ((load('healthbar-drop'), -2), (hp('finish-break-3', 1500), -2), (load('pin-target'), -5)): sag[:len(x[:len(sag)])] += x[:len(sag)] * g(dd)
sag = fade(sag, 0, 0.15); rattle = door(NBUF, HQ, [5, 5, 6], torn_at=TORN, strike_gain=-200.0, knocks=(-200.0, -200.0))[0]
thr = np.zeros(int(0.5 * SR))
for x, dd in ((kicker(2), -2), (load('plunger')[240:int(0.25 * SR)], 0), (load('slab-drop.1'), 3), (filt(load('slab-drop.3'), 'lowpass', 1500), 3), (load('pin-bumper'), -2)): thr[:len(x[:len(thr)])] += x[:len(thr)] * g(dd)
thr = fade(thr, 0, 0.2)
rng = np.random.default_rng(55); pay = np.zeros(NBUF); rs = load('reels-spin'); put(pay, fade(rs[:int(min(len(rs) / SR, (NF - WIN) / FPS) * SR)], 0.01, 0.1), F(WIN), g(0)); ks = [kicker(c) for c in range(3)]; CN = ('pin-coins', 'coins.1', 'coins.2'); cc = 0
for k in range(NFL): put(pay, ks[k % 2], F(FS[k]), g(-3)); put(pay, load(CN[k % 3]), F(FS[k] + 2), g(-4)); cc += 1
n = ROOF + 5.0
while n < TUBE + 4: put(pay, load(CN[cc % 3]), F(n), g(-4)); cc += 1; n += rng.uniform(4, 7)
roofb = np.zeros(NBUF)
for c in range(3): put(roofb, tail(ks[c], min(0.3, len(ks[c]) / SR)), F(ROOF), g(-3))
put(roofb, tail(load('pin-coins'), min(0.3, len(load('pin-coins')) / SR)), F(ROOF), g(-2))
def penv(v):
    xs = []; ys = []
    for k in range(NFL): xs += [FS[k], FS[k + 1] - 0.5]; ys += [v['f%d' % k]] * 2
    fl = v['f%d' % (NFL - 1)]; xs += [ROOF, ROOF + 2, TUBE, NF - 2, NF]; ys += [fl, BEDG, BEDG, BEDG - 35, -120]; return 10 ** (np.interp(np.arange(NBUF) / SPF, xs, ys, left=-120) / 20)
grat = np.zeros(NBUF)
for i, q in enumerate((0, 3, 7)): put(grat, load('shield-glance'), F(TUBE + q), g(-3.0 * i))
hiss = np.zeros(NBUF); put(hiss, fade(load('sizzle')[:int(0.3 * SR)], 0.01, 0.15), F(TUBE), g(3))
for s in (grat, hiss):
    a = F(NF - 2); f = int(0.02 * SR); s[a - f:a] *= np.linspace(1, 0, f); s[a:] = 0
CAPK = tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07); SLT = tail(load('ball-drop'), 0.11); SLT[:int(0.09 * SR)] += tail(filt(load('stamp'), 'lowpass', 260), 0.09) * g(4); f1 = lambda x, n: mean(x, n, n + 1)
V = {'thr': 0.0, 'comet': 0.0, 'roof': 0.0, 'wland': 0.0, 'knock': 0.0} | {'f%d' % k: -6.0 for k in range(NFL)}; WANT = {'thr': -10.0, 'comet': -9.0, 'roof': -12.0, 'wland': -15.0, 'knock': -15.0}; TOPF = -13.0; FSTEP = 1.5; BEDG = -5.0; FLV = lambda x: [mean(x, FS[k], FS[k] + 3) for k in range(NFL)]; PAYK = ('payout', 'payout, the blow on the roof')
def build(v):
    th = np.zeros(NBUF); put(th, thr, F(RTH), g(v['thr'])); cm = np.zeros(NBUF); put(cm, comet, F(HQ), g(v['comet'])); sg = np.zeros(NBUF); put(sg, sag, F(TORN), g(v['comet'] - 8.0)); put(sg, sag, F(DIN), g(v['comet'] - 10.0))
    cl = np.zeros(NBUF); put(cl, relay_clunk(), F(BS), g(0)); put(cl, relay_clunk(), F(BO), g(3)); put(cl, relay_clunk(), F(BC), g(3)); ld = np.zeros(NBUF); put(ld, SLT, F(LANDW), g(v['wland'])); kn = np.zeros(NBUF); put(kn, CAPK, F(DRAIN), g(v['knock']))
    stems = {'carried over from sequence 4': carry / M, 'roll': RB, 'roll-tube': RT, 'air-rush': AR, 'fire-roar': FRR, 'wind': WIND, 'relay-clunk': cl, 'ramp-throw': th, 'comet-blow': cm, 'door-rattle-torn': rattle * g(v['comet'] - 4.0), 'steel-and-glass': sg, 'payout': pay * penv(v), 'payout, the blow on the roof': roofb * g(v['roof']), 'landing on the carpet': ld, 'knock on the gate of the drain': kn, 'glass-rattle': grat, 'fire-hiss': hiss, 'the file before, carried on for 5 ms': JN / M}
    mix, sq = limit(sum(stems.values()) * M, -1.5); return stems, mix, sq
for it in range(60):
    stems, mix, squeezed = build(V); m = {'thr': mean(mix, RTH, RTH + 3), 'comet': mean(mix, HQ, HQ + 3), 'roof': mean(mix, ROOF, ROOF + 3), 'wland': mean(mix, LANDW, LANDW + 3), 'knock': mean(mix, DRAIN, DRAIN + 3)}
    flv = FLV(mix); NOPAY = FLV(limit((sum(stems.values()) - sum(stems[k] for k in PAYK)) * M, -1.5)[0]); TF = [None] * (NFL - 1) + [TOPF]
    ok = all(abs(m[k] - WANT[k]) <= 0.08 for k in WANT) and abs(flv[-1] - TOPF) <= 0.1
    if ok or it == 59: break
    for k in WANT: V[k] = float(np.clip(V[k] + 0.85 * (WANT[k] - m[k]), -40, 40))
    V['f%d' % (NFL - 1)] = float(np.clip(V['f%d' % (NFL - 1)] + np.clip(0.8 * (TOPF - flv[-1]), -4, 4), -40, 30))
    for k in range(NFL - 1): V['f%d' % k] = V['f%d' % (NFL - 1)] - FSTEP * (NFL - 1 - k)
rm = room(N); over = mix[N:]; mix = mix[:N] + rm; stems = {k: s[:N] for k, s in stems.items()}; own = (stems['roll'] + stems['roll-tube'] + stems['air-rush'] + stems['fire-roar']) * M; bed = own + stems['wind'] * M
SRC = 'ON-THE-TAKE' if ON_TAKE else 'ROUGH_ON-THE-STAND-IN-CLOCK_speed-and-carried-from-pin_take_5-SCRATCH-by-names'
name = 'PINBALL-SEQ-5_LAY-%s_n%d-to-%d_%s%s_UNHEARD-by-any-person.wav' % (LAY, N0, N1 - 1, SRC, TAG); sf.write(name, np.stack([mix, mix], 1), SR, subtype='PCM_16')
both = np.concatenate([prev, own]); grp = [float(10 * np.log10((both[i * 3 * SPF:(i + 1) * 3 * SPF] ** 2).mean() + 1e-12)) for i in range(len(both) // (3 * SPF))][:12]; t3 = [mean(mix, n, n + 3) for n in range(NF - 2)]; top = int(np.argmax(t3)); nopay = mix - sum(stems[k] for k in PAYK) * M
LAIDN = {'burstStreet', 'rampThrow', 'burstOffice', 'burstCorporate', 'hqStrike', 'doorTorn', 'hqDoorsIn', 'windowFirst', 'windowsRoof', 'winLand', 'drainIn', 'pipeIn', 'tubeIn'} | {'window.%d' % i for i in range(1, 10)}
rep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok), 'on the take': bool(ON_TAKE), 'made up': ['the frames of the coins after the roof (4 to 7 frames apart)', 'the level of the wind under the flight (set so that the bed climbs %.1f dB every three frames from rampThrow to hqStrike)' % RISE], 'frames': [N0, N1 - 1], 'count': NF, 'ev': {k: v for v, k in inspan} | {'out': N1},
 'names of the span with no sound of their own': [k for v, k in inspan if k not in LAIDN], 'where he is by runs (from the rows read)': [[a, b] for a, b in runs], 'his speed, 0 to 10, at': {k: round(float(speed[R(k)]), 1) for k in ('s05', 'rampThrow', 'arcTop', 'burstCorporate', 'hqStrike', 'window.1', 'window.3', 'windowsRoof', 'winLand', 'drainIn', 'pipeIn')} | {'one frame before hqStrike': round(float(speed[HQ - 1]), 1), 'the last frame': round(float(speed[-1]), 1)},
 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'limiter deepest dB': round(squeezed, 2), 'master': MASTER_DB, 'gains': {k: round(float(q), 2) for k, q in V.items()}, 'iterations': it,
 'three-frame levels': {'burstStreet (relay clunk, low)': round(mean(mix, BS, BS + 3), 1), 'rampThrow (the ramp snaps and throws him)': round(m['thr'], 1), 'burstOffice (relay clunk)': round(mean(mix, BO, BO + 3), 1), 'burstCorporate (relay clunk)': round(mean(mix, BC, BC + 3), 1), 'hqStrike (comet-blow)': round(m['comet'], 1), 'doorTorn': round(mean(mix, TORN, TORN + 3), 1), 'windowsRoof': round(m['roof'], 1), 'winLand': round(m['wland'], 1), 'drainIn (the knock)': round(m['knock'], 1), 'pipeIn': round(mean(mix, TUBE, TUBE + 3), 1)},
 'T62 C5: the relay clunk on burstStreet alone on its three frames; the lay there without it; the clunks alone on burstOffice and burstCorporate': r1([mean(stems['relay-clunk'] * M, BS, BS + 3), mean(mix - stems['relay-clunk'] * M, BS, BS + 3), mean(stems['relay-clunk'] * M, BO, BO + 3), mean(stems['relay-clunk'] * M, BC, BC + 3)]),
 'T60: rampThrow, the blow alone on its first frame; its first 10 ms over the 50 ms before, dB; the lay by frame from rampThrow, 12 frames': [round(f1(stems['ramp-throw'] * M, RTH), 1), round(float(10 * np.log10((mix[F(RTH):F(RTH) + 480] ** 2).mean() / (mix[F(RTH) - 2400:F(RTH)] ** 2).mean())), 1), r1([f1(mix, n) for n in range(RTH, RTH + 12)])],
 'the loudest three frames of the file: level, at frame': [round(float(t3[top]), 1), top + N0], 'the loudest three frames outside the 6 frames from hqStrike': round(float(max(q for n, q in enumerate(t3) if not HQ - 2 <= n < HQ + 6)), 1),
 'THE BED UNDER THE FLIGHT (his fire, the air-rush and the wind, no blow in it) by three frames from rampThrow to hqStrike': r1([mean(bed, n, n + 3) for n in range(RTH, HQ - 2, 3)]), 'its largest fall from one three frames to the next, dB': round(float(max([0.0] + [mean(bed, n, n + 3) - mean(bed, n + 3, n + 6) for n in range(RTH, HQ - 5, 3)])), 2),
 'his fire and the air-rush alone there (they follow his speed by the law)': r1([mean(own, n, n + 3) for n in range(RTH, HQ - 2, 3)]), 'the wind alone there': r1([mean(stems['wind'] * M, n, n + 3) for n in range(RTH, HQ - 2, 3)]), 'his speed there': r1(speed[RTH:HQ - 2:3]), 'the whole lay there (the tail of the ramp blow in it)': r1([mean(mix, n, n + 3) for n in range(RTH, HQ - 2, 3)]),
 'the three frames before hqStrike: lay, fire-roar alone (no air before the last blow)': r1([mean(mix, HQ - 3, HQ), mean(stems['fire-roar'] * M, HQ - 3, HQ)]), 'door-rattle-torn alone, hqStrike to doorTorn, and in the 3 frames after doorTorn (-120 is nothing)': r1([mean(stems['door-rattle-torn'] * M, HQ, TORN), mean(stems['door-rattle-torn'] * M, TORN, TORN + 3)]), 'lay by frame from hqStrike, 12 frames': r1([f1(mix, n) for n in range(HQ, HQ + 12)]),
 'T66 d: hqStrike rings on under the floors: the comet-blow alone by three frames from hqStrike, 12 groups': r1([mean(stems['comet-blow'] * M, n, n + 3) for n in range(HQ, HQ + 36, 3)]),
 'T66 c: the floors are blows on a rising ladder: the frames of the six floors and the roof': [n + N0 for n in FS], 'the six blows are one make and each is laid %.1f dB over the one before BY GAIN; the sixth is set so that the lay on its three frames reads %.1f, a step under the roof (-12.0). The payout alone (blows and coins) on the three frames from each floor' % (FSTEP, TOPF): r1(FLV(stems['payout'] * M)), 'the lay on the three frames from each floor (none may reach the roof)': r1(FLV(mix)), 'the lay without the payout on the three frames from each floor': r1(FLV(nopay)), 'the lay on each floor (from its name to the next name), then on the three frames from the roof': r1([mean(mix, FS[k], FS[k + 1]) for k in range(NFL)] + [m['roof']]),
 'the lay on the first frame of each floor, then of the roof': r1([f1(mix, n) for n in FS]), 'the lay without the payout on each floor (the tail of hqStrike and his own sound)': r1([mean(nopay, FS[k], FS[k + 1]) for k in range(NFL)]),
 'the lay by three frames from windowsRoof to pipeIn (the roof, the flight out, winLand, the roll to the drain)': r1([mean(mix, n, n + 3) for n in range(ROOF, TUBE, 3)]), 'payout: by six frames from windowsRoof to out': r1([mean(mix, n, min(n + 6, NF)) for n in range(ROOF, NF, 6)]), 'payout: floor blows, coin sounds (frames after the roof made up)': [NFL, cc],
 'winLand: its first 10 ms over the 50 ms before, dB': round(float(10 * np.log10((mix[F(LANDW):F(LANDW) + 480] ** 2).mean() / (mix[F(LANDW) - 2400:F(LANDW)] ** 2).mean())), 1),
 'T62 C6: the knock lies on drainIn (the dull knock of the top wall: kept drop-target.2 under 3,000 Hz, 70 ms): three frames from it, the three before, its first 10 ms over the 50 ms before, the knock alone on its frame; three frames from pipeIn': r1([m['knock'], mean(mix, DRAIN - 3, DRAIN), 10 * np.log10((mix[F(DRAIN):F(DRAIN) + 480] ** 2).mean() / (mix[F(DRAIN) - 2400:F(DRAIN)] ** 2).mean()), f1(stems['knock on the gate of the drain'] * M, DRAIN), mean(mix, TUBE, TUBE + 3)]),
 'the hand-over at out: lay by frame over the last 14 frames': r1([f1(mix, n) for n in range(NF - 14, NF)]), 'his own sound on those frames': r1([f1(own, n) for n in range(NF - 14, NF)]), 'the last 10 ms of the file': round(float(r10(mix)[-1]), 1), 'runs over out, frames (must be 0: nothing of mine over the frames of today)': int(np.nonzero(np.abs(over) > 1e-5)[0].max() // SPF + 1) if np.abs(over).max() > 1e-5 else 0,
 'the step over the border in the uncut lay of sequence 4 (the flipper crack after click3 lies across the border), of full scale': round(float(abs(np.load('seq4-over.npy')[0] - PT[-1])), 4),
 'the first sample of this file less the last of the file before, of full scale; the largest step between samples in the first 10 ms': [round(float(abs(mix[0] - PT[-1])), 4), round(float(np.abs(np.diff(mix[:480])).max()), 4)],
 'his own sound by half second': r1([mean(own, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'lay by half second': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'join: three-frame groups of his own sound, 4 of sequence 4 then 8 of sequence 5': r1(grp), 'join steps': r1(np.diff(grp)),
 'testA to pipeIn': test_a(mix, 0, TUBE / FPS), 'testB own to pipeIn': [[a + N0, b + N0, q] for a, b, q in test_b(own, speed, 6, TUBE)], 'lowest10': round(float(r10(mix).min()), 1), 'room': ROOM_DBFS, 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
if not ON_TAKE: rep['stand-in'] = 'ROUGH, ON THE STAND-IN CLOCK, NOT LAWFUL. The frames of the names are the stand-in clock of span 5. His speed and where he is (on the board, in the air, in the door, carried by HQ, in the pipe) are read frame by frame from the SCRATCH take of pin_take_5 and moved onto the clock by its names: between two names his frames are stretched or squeezed to the frames of the clock (by 3 frames at the most between two names). Nothing of his speed is made up by me. When the lawful frames of span 5 stand it is laid again on them.'
json.dump(rep, open('seq5.json', 'w'), indent=1)
for k, q in rep.items(): print(k, ':', q)
