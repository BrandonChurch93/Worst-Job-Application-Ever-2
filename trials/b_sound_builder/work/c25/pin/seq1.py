import sys, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
TAKE, LAY = sys.argv[1], sys.argv[2]; FR = TAKE + '/pinball-take-frames.csv'; NM = TAKE + '/pinball-take.json'
NF = json.load(open(NM))['frames']['s02']; N = NF * SPF; speed, state, rate, tk = read_take(FR, NM, 0, NF); M = g(MASTER_DB)
MAP = {'cup': 'cupCatch', 'bank1': 'lampPlate', 'bank2': 'lampStreet', 'bank3': 'lampOffice', 'bank4': 'lampCorporate', 'launch': 'launch', 'sling': 'sling1', 'strike': 'doorStrike', 'throw': 'doorThrow', 'tip': 'tipTouch', 'edge': 'edge1', 'ring': 'ringStreet'}
ev = {k: tk[v] for k, v in MAP.items()}; turns = [tk['doorTurn1'] - tk['doorStrike'], tk['doorTurn2'] - tk['doorTurn1'], tk['doorTurn3'] - tk['doorTurn2']]; assert all(8 <= q <= 14 for q in turns), turns; WXCAP = 1.6 if turns == [12, 10, 8] else 3.0
L, G_, S, T, P, E, RING = (ev[k] for k in ('launch', 'sling', 'strike', 'throw', 'tip', 'edge', 'ring')); STK = tk['plungerBlow'] if 'plungerBlow' in tk else L + 2; STKN = 'plungerBlow' if 'plungerBlow' in tk else 'launch plus 2'; label = 'take-' + hashlib.sha256(open(FR, 'rb').read()).hexdigest()[:8]
LADDER = {'launch': -19.7, 'door-strike': -16.9, 'door-throw': -14.9}; FT = 2.0; KWANT = 4.0; KNOCK_S = 0.008; UNDER_LAUNCH = 2.1; FLOOR = -22.8; TICK_DB = -5.0; CLEAR = 6.0
KQ = [S + 6, S + 12, S + 17, S + 22, S + 26]; REF = (S - 15, S - 6)
rolling = [1.0 if s in ('rail', 'roll', 'door') or (s == 'cup' and n >= L) else 0.0 for n, s in enumerate(state)]; air = [1.0 if s == 'air' else 0.0 for s in state]; assert state[E] == 'air' and state[E - 1] != 'air'
RL, AR, rinfo = roll(speed, rolling, air)
def ratchet2(N, n0, n1, lo, hi, gap0, shrink=0.9):
    ct = load('crank-turn'); pk = [27, 78, 129, 189, 248, 300, 361, 429, 493, 559]; ticks = [fade(ct[int((p - 6) / 1000 * SR):int((p + 44) / 1000 * SR)], 0.001, 0.012) for p in pk]
    out = np.zeros(N); T = (n1 - n0) / FPS; t = 0.03; k = 0; gap = gap0; tt = []
    while t < T - 0.015:
        put(out, ticks[k % 10], F(n0) + t * SR, g(lo + (hi - lo) * t / T)); tt.append(round(n0 + t * FPS, 1)); k += 1; t += gap; gap = max(0.04, gap * shrink)
    return out, tt
SHORT = L - ev['cup'] < 90; RLO, RHI = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (-3.0, 2.0)
if SHORT: off = RING + CLEAR + 0.2 - 1.8 - ev['cup']; rat, rt = ratchet2(N, ev['cup'] + off, L, RLO, RHI, 0.1)
else:
    for off in (3.0, 2.75, 2.5, 2.25, 2.0, 3.25, 3.5, 3.75, 4.0):
        rat, rt = ratchet(N, ev['cup'] + off, L)
        if min(abs(q - RING) for q in rt) >= CLEAR + 0.2: break
    else: raise SystemExit('no ratchet start keeps the ring clear')
assert min(abs(q - RING) for q in rt) >= CLEAR
RATCHET_FROM = off
rc = relay_clunk()
CLG = [-2.0, 1.0, 4.0, 7.0] if SHORT else [-2.0] * 4
cup = np.zeros(N); put(cup, load('ball-drop')[:int(0.11 * SR)], F(ev['cup']), g(-8))
bang0 = np.zeros(N); put(bang0, load('plunger'), F(STK) - int(0.008 * SR), g(6)); put(bang0, load('pin-kick'), F(STK), g(2)); REL = fade(load('plunger')[:int(0.03 * SR)], 0.001, 0.015); rel0 = np.zeros(N); put(rel0, REL, F(L), g(6)); RELU = 8.0; LAMPU = 6.2; w24_ = int(0.024 * SR); p24 = lambda x: float(10 * np.log10(np.convolve(x ** 2, np.ones(w24_) / w24_, 'valid').max() + 1e-12))
RUB0 = max(ev['bank4'] + 6, L - 14); rb_ = filt(load('paper-slide'), 'lowpass', 3000)[2400:2400 + (L - RUB0) * SPF]; rb_ = fade(rb_ / rms(rb_), 0.04, 0.008); RUBW = -46.0; rub0 = np.zeros(N); put(rub0, rb_, F(RUB0), g(RUBW - MASTER_DB))
e = np.ones(N); a = F(STK) + int(0.045 * SR); b = a + int(0.015 * SR); e[a:b] = 10 ** (np.linspace(0, -24, b - a) / 20); e[b:] = g(-24); bang0 *= e
w = lambda x, n0, n1: r10(x)[n0 * 5 // 3:n1 * 5 // 3]; mx = lambda x, n0, n1: float(w(x, n0, n1).max()); mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]
KT = [S + turns[0] / 2, S + turns[0], S + turns[0] + turns[1] / 2, S + turns[0] + turns[1], S + turns[0] + turns[1] + turns[2] / 2]; KI = [q * 10 // 3 if KT[j] * 10 / 3 - q * 10 // 3 < 2 else int(KT[j] * 10 / 3) for j, q in enumerate(KQ)]
def KR(mix):
    w5 = r5(mix); return [float(w5[i:i + 3].max() - np.median(np.r_[w5[i - 12:i], w5[i + 3:i + 8]])) for i in KI]
def KC(mix, nk):
    w5 = r5(mix); return [float(w5[i:i + 3].max() - mean(nk, q - 3, q + 4)) for i, q in zip(KI, KQ)]
HF = list(range(T + 3, NF)); SEEDW = 7
def lift(lx, ly, hx):
    return 10 ** ((np.interp(np.arange(N) / SPF, [0, T, T + 3, E - 0.5, E + 0.5, NF], [0, 0, lx, lx, ly, ly]) + np.interp(np.arange(N) / SPF, [T + 2.5] + [n + 0.5 for n in HF], [0.0] + list(hx))) / 20)
KS = fade(filt(load('drop-target.1'), 'lowpass', 2600)[:int(0.045 * SR)], 0.0005, 0.02); c_ = np.concatenate([[0], np.cumsum(KS * KS)]); PK0 = float(10 * np.log10((c_[240:] - c_[:-240]).max() / 240)) + MASTER_DB
V = {'hx': [0.0] * (NF - T - 3), 'launch': 2.5, 'strike': 1.0, 'throw': 9.9, 'sling': 1.2, 'tip': 21.0, 'lx': 2.2, 'ly': 4.1, 'clo': -4.0, 'rel': -8.0, 'wx': 0.0, 'kd': [9.0, 9.0, 8.0, 4.0, 8.0]}
def build(v, tick=True):
    el = lift(v['lx'], v['ly'], v['hx']); rl, ar = RL * el, AR * el
    dr, dinfo = door(N, S, turns, seed=SEEDW, tail_frames=NF - T, throw=T, strike_gain=v['strike'], throw_gain=v['throw'], knocks=(0.0, 0.0), env=(-17.0 + FT, -15.0 + FT, -12.9 - max(0.0, v['wx'] - 0.8), -12.0 - v['wx']), knock_db=v['kd'])
    sl = np.zeros(N); put(sl, load('sling.2'), F(G_), g(v['sling']))
    tip = np.zeros(N); put(tip, fade(dry_knock()[:int(KNOCK_S * SR)], 0, KNOCK_S * 0.7), F(P), g(2 + v['tip']))
    tks = np.zeros(N); put(tks, electric_tick(), F(RING), g(TICK_DB))
    clunks = np.zeros(N)
    for k, q_ in zip(('bank1', 'bank2', 'bank3', 'bank4'), CLG): put(clunks, rc, F(ev[k]), g(q_ + v['clo']))
    stems = {'roll': rl, 'air-rush': ar, 'spring-ratchet': rat, 'relay-clunk': clunks, 'cup-drop': cup, 'plunger-rod rub': rub0, 'spring-release': rel0 * g(v['launch'] + v['rel']), 'spring-bang': bang0 * g(v['launch']), 'sling-crack': sl, 'door': dr, 'dead flipper': tip, 'electric-tick': tks}
    d0, _ = door(N, S, turns, seed=SEEDW, tail_frames=NF - T, throw=T, strike_gain=v['strike'], throw_gain=v['throw'], knocks=(-200.0, -200.0), env=(-17.0 + FT, -15.0 + FT, -12.9 - max(0.0, v['wx'] - 0.8), -12.0 - v['wx']))
    return stems, sum(stems.values()) * M, dinfo, (sum(stems.values()) - dr + d0) * M
for SEEDW in range(7, 80):
    k0 = KR(build(V)[3])
    if max(k0) <= 2.5: break
else: raise SystemExit('no whirl found')
frozen = False
for it in range(120):
    stems, mix, dinfo, nk = build(V); bm = mix - stems['dead flipper'] * M
    m = {'L3': mean(mix, STK, STK + 3), 'B4': mean(mix, ev['bank4'], ev['bank4'] + 3), 'rel24': p24(stems['spring-release'] * M), 'bang24': p24(stems['spring-bang'] * M), 'S3': mean(mix, S, S + 3), 'T3': mean(mix, T, T + 3), 'b3': max(mean(mix, T - 9, T - 6), mean(mix, T - 6, T - 3), mean(mix, T - 3, T)), 'before': mx(mix, T - 12, T), 'thr': mx(mix, T, T + 3), 'stk': mx(mix, S, S + 3), 'slg': mx(mix, G_, G_ + 2),
         'P3': mean(mix, P, P + 3), 'bedP3': mean(bm, P, P + 3), 'bx': min(mean(bm, T + 3, T + 6), mean(bm, T + 3, E)), 'by': mean(bm, E, NF), 'kr': KR(mix), 'refs': [mean(nk, q - 3, q + 4) for q in KQ], 'tb': mx(mix, T, T + 3) - mx(mix, T - 12, T), 'fr': [mean(bm, n, n + 1) for n in HF]}
    tgt = m['L3'] - UNDER_LAUNCH
    lok = m['B4'] <= m['L3'] - 6.0 and (m['B4'] >= m['L3'] - 6.5 or V['clo'] >= -0.01) and abs(m['rel24'] - (m['bang24'] - RELU)) <= 0.2
    ok = lok and (abs(m['L3'] - LADDER['launch']) <= 0.05 and abs(m['S3'] - LADDER['door-strike']) <= 0.05 and abs(m['T3'] - LADDER['door-throw']) <= 0.05 and m['T3'] >= m['b3'] + 4.0 and (m['thr'] >= m['before'] + 4.0 or V['wx'] >= WXCAP - 0.01) and abs(m['slg'] - (m['stk'] - 6.3)) < 0.4
          and tgt - 0.15 <= m['P3'] <= tgt + 0.02 and FLOOR <= m['bx'] <= FLOOR + 1.0 and FLOOR <= m['by'] <= FLOOR + 1.0 and max(abs(q - KWANT) for q in m['kr']) <= 0.3 and min(m['fr']) >= -22.9)
    if ok: break
    V['clo'] = float(np.clip(V['clo'] + 0.8 * (m['L3'] - LAMPU - m['B4']), -20, 0)); V['rel'] += 0.9 * (m['bang24'] - RELU - m['rel24']); V['launch'] += 0.9 * (LADDER['launch'] - m['L3']); V['strike'] += 0.9 * (LADDER['door-strike'] - m['S3']); V['throw'] += 0.9 * (LADDER['door-throw'] - m['T3']); V['sling'] += 0.6 * (m['stk'] - 6.3 - m['slg'])
    V['tip'] += 0.9 * 10 * np.log10(max(10 ** (tgt / 10) - 10 ** (m['bedP3'] / 10), 1e-9) / max(10 ** (m['P3'] / 10) - 10 ** (m['bedP3'] / 10), 1e-9)) - 0.02
    frozen = (frozen and FLOOR <= m['bx'] <= FLOOR + 1.0 and FLOOR <= m['by'] <= FLOOR + 1.0) or (abs(m['bx'] - FLOOR - 0.2) < 0.1 and abs(m['by'] - FLOOR - 0.2) < 0.1)
    if not frozen: V['lx'] += 0.8 * (FLOOR + 0.2 - m['bx']); V['ly'] += 0.8 * (FLOOR + 0.2 - m['by'])
    else: V['hx'] = [h + 0.8 * max(0.0, -22.75 - q) for h, q in zip(V['hx'], m['fr'])]
    V['wx'] =  V['wx'] = float(np.clip(V['wx'] + 0.35 * max(0.0, m['b3'] + 4.1 - m['T3'], m['before'] + 4.1 - m['thr']), 0, WXCAP))
    V['kd'] = [float(np.clip(d + 0.7 * (KWANT - q), -8, 16)) for d, q in zip(V['kd'], m['kr'])]
assert ok, (m, V)
tick = np.zeros(N); put(tick, electric_tick(), F(T), g(TICK_DB)); told = tell(tick * M, mix, F(T)); assert max(told.values()) <= 0.0
rl, ar = stems['roll'], stems['air-rush']; ball = (rl + ar) * M; mix = mix + room(N); bm = bm + room(N); assert np.abs(mix).max() < g(-1)
name = 'PINBALL-SEQ-1_LAY-%s_n0-to-%d_ON-THE-TAKE_UNHEARD-by-any-person_%s' % (LAY, NF - 1, label); sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
off = mix - stems['electric-tick'] * M; twin = name.replace('_ON-THE-TAKE', '_ON-THE-TAKE_ringBefore-OFF_without-the-rings-tick'); sf.write(twin + '.wav', np.stack([off, off], 1), SR, subtype='PCM_16')
BIG = sorted([L, STK, G_, S, T, P]); T10 = np.round(np.arange(L / FPS + 0.1, NF / FPS - 0.1001, 0.1), 1); la = r10(mix)[L * 5 // 3:L * 5 // 3 + 25]; f5 = lambda x, n0, n1: r1(r5(x)[n0 * 10 // 3:n1 * 10 // 3]); p5 = float(r5(mix)[P * 10 // 3:P * 10 // 3 + 7].max()); h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
near = [q for q in rt if abs(q - RING) < 14]
rep = {'file': name + '.wav', 'sha256': h(name + '.wav'), 'twin': twin + '.wav', 'twin sha256': h(twin + '.wav'), 'twin differs in frames': sorted({int(i // SPF) for i in np.nonzero(np.round(off * 32767) != np.round(mix * 32767))[0]}),
 'take csv sha256': h(FR), 'take json sha256': h(NM), 'frames': NF, 'seconds': NF / FPS, 'master': MASTER_DB, 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'ev': ev, 'turn frames': [tk['doorTurn1'], tk['doorTurn2'], tk['doorTurn3']], 'runs': [[a, b, c] for a, b, c in __import__('itertools').starmap(lambda k, grp: (k, grp[0], grp[-1]), [(k, [i for i, _ in gr]) for k, gr in ((k, list(gr)) for k, gr in __import__('itertools').groupby(enumerate(state), key=lambda q: q[1]))])],
 'ratchet from cupCatch plus': RATCHET_FROM, 'ratchet ticks': rt, 'door': dinfo, 'gains': {k: (r1(q) if isinstance(q, list) else round(float(q), 2)) for k, q in V.items()}, 'iterations': it,
 'T103 h: the name launch is the release; the strike lies on (name; frame); the release alone on its loudest 24 ms; the bang alone on its loudest 24 ms; the lay by frame from 2 before launch to 4 after the strike': [STKN, STK, round(p24(stems['spring-release'] * M), 1), round(p24(stems['spring-bang'] * M), 1), r1([mean(mix, n, n + 1) for n in range(L - 2, STK + 5)])], 'T100 i 1: three frames from the strike; three frames from lampCorporate; the strike over the last lamp (6 dB or more asked); the four clunks lowered together by (dB)': [round(mean(mix, STK, STK + 3), 1), round(mean(mix, ev['bank4'], ev['bank4'] + 3), 1), round(mean(mix, STK, STK + 3) - mean(mix, ev['bank4'], ev['bank4'] + 3), 1), round(V['clo'], 1)], 'T100 i 4: a dull rub (the kept paper-slide under 3 kHz) lies between the ticks from frame; to the release on frame; alone it reads (dBFS)': [RUB0, L, round(mean(stems['plunger-rod rub'] * M, RUB0 + 3, L - 1), 1)], 'T100 i 4: the lay by frame from 3 after lampCorporate to the strike; the lowest single frame there (not under -50 asked)': (lambda q: [q, min(q)])(r1([mean(mix, n, n + 1) for n in range(ev['bank4'] + 3, STK)])),
 'ladder': r1([mean(mix, STK, STK + 3), mean(mix, S, S + 3), mean(mix, T, T + 3)]), 'sling3 tip3': r1([mean(mix, G_, G_ + 3), mean(mix, P, P + 3)]), 'tip under launch': round(mean(mix, STK, STK + 3) - mean(mix, P, P + 3), 2),
 'blows10': {k: round(mx(mix, ev[k], ev[k] + 3), 1) for k in ('cup', 'bank1', 'bank4', 'launch', 'sling', 'strike', 'throw', 'tip')},
 'testA': test_a(mix, L / FPS, NF / FPS), 'T88 K 2: from cupCatch on, runs of 0.3 s in which every 10 ms reads under -40 (empty is clean)': test_a(mix, ev['cup'] / FPS, NF / FPS), 'T88 K 2: from cupCatch on, frames at which a stretch of 0.3 s (18 frames) begins whose mean reads under -40 (empty is clean)': [n for n in range(ev['cup'], NF - 18) if mean(mix, n, n + 18) < -40.0], 'T88 K 2: the lowest 0.3 s from cupCatch to the launch, and its first frame': (lambda q: [round(min(q), 1), ev['cup'] + int(np.argmin(q))])([mean(mix, n, n + 18) for n in range(ev['cup'], max(ev['cup'] + 1, L - 17))]), 'T88 K 2: the lamps wake as a rising run: gains of the four relay clunks, the lay on the three frames from lampPlate (with the drop into the cup), lampStreet, lampOffice, lampCorporate, then the launch': [CLG, r1([mean(mix, ev[k], ev[k] + 3) for k in ('bank1', 'bank2', 'bank3', 'bank4')] + [mean(mix, STK, STK + 3)])], 'the lay by three frames from n 0 to the launch': r1([mean(mix, n, n + 3) for n in range(0, L, 3)]), 'lowest10 from launch': round(float(r10(mix)[L * 5 // 3:].min()), 1), 'testB ball': test_b(ball, speed, L), 'testB lay': test_b(mix, speed, L, blows=BIG), 'big': BIG,
 'ref frames': [REF[0], REF[1] - 1], 'ref level': round(mean(mix, *REF), 1), 'first turn frames': [S + 3, S + 11], 'first turn over ref': round(mean(mix, S + 3, S + 12) - mean(mix, *REF), 1), 'first turn level': round(mean(mix, S + 3, S + 12), 1), 'first turn each frame over ref': r1([mean(mix, n, n + 1) - mean(mix, *REF) for n in range(S + 5, S + 11)]),
 'door stem first turn': round(mean(stems['door'] * M, S + 3, S + 12), 1), 'ball in first turn': round(mean(ball, S + 3, S + 12), 1), 'ball in ref': round(mean(ball, *REF), 1), 'speed in ref and first turn': r1([speed[REF[0]:REF[1]].mean(), speed[S + 3:S + 12].mean()]),
 'knock frames': KQ, 'whirl seed': SEEDW, 'hand-over lift by frame': dict(zip(HF, r1(V['hx']))), 'frames throw to landing': dict(zip(range(T, NF), r1([mean(mix, n, n + 1) for n in range(T, NF)]))), 'lowest frame throw to landing': round(min(mean(mix, n, n + 1) for n in range(T, NF)), 2), 'lowest 5 ms window throw to landing': round(float(r5(mix)[T * 10 // 3:NF * 10 // 3].min()), 2), 'knock alone 5 ms peak dBFS': r1([d + PK0 for d in V['kd']]), 'knocks': r1(KC(mix, nk + room(N))), 'knocks by the median reading': r1(KR(mix)), 'lay without the knocks round each knock': r1([mean(nk, q - 3, q + 4) for q in KQ]), 'KR of the lay without knocks': r1(KR(nk)), 'knock raises': r1([d + 7.0 - 3.5 * (q - S) / (T - S) for d, q in zip(V['kd'], KQ)]), 'whirl env': r1([-17.0 + FT, -15.0 + FT, -12.9 - max(0.0, V['wx'] - 0.8), -12.0 - V['wx']]), 'door groups of 3 from strike': r1([mean(mix, a, a + 3) for a in range(S, T + 3, 3)]),
 'throw10 before10 strike10': r1([mx(mix, T, T + 3), mx(mix, T - 12, T), mx(mix, S, S + 3)]), 'throw group over loudest group before': round(mean(mix, T, T + 3) - max(mean(mix, T - 9, T - 6), mean(mix, T - 6, T - 3), mean(mix, T - 3, T)), 2), 'groups T-12 to T+6': r1([mean(mix, a, a + 3) for a in range(T - 12, T + 6, 3)]), 'loudest10 after throw': round(mx(mix, T + 3, NF), 1),
 'launch10': r1(la), 'bang and after': r1([la[:4].max(), la[4:].max()]), 'ball at launch': round(float(r10(ball)[L * 5 // 3:L * 5 // 3 + 25].max()), 1),
 'sling strike 10': r1([mx(mix, G_, G_ + 2), mx(mix, S, S + 3)]), 'sling 5 ms': f5(mix, G_ - 1, S + 2),
 'bed groups from throw': r1([mean(bm, a, min(a + 3, NF)) for a in range(T, NF, 3)]), 'bed T+3 to edge, edge to end': r1([mean(bm, T + 3, E), mean(bm, E, NF)]), 'lay T+3 to edge, edge to end': r1([mean(mix, T + 3, E), mean(mix, E, NF)]), 'ball in last 6 of door': round(mean(ball, T - 6, T), 1), 'speed from throw': r1(speed[T:NF]),
 'tip': {'ms': KNOCK_S * 1000, 'peak5': round(p5, 1), 'bed3': round(mean(bm, P, P + 3), 1), 'bedwide': round(mean(bm, T + 3, NF), 1), 'over bed3': round(p5 - mean(bm, P, P + 3), 1), 'over bedwide': round(p5 - mean(bm, T + 3, NF), 1), 'lay 5 ms': f5(mix, P - 1, NF), 'bed 5 ms': f5(bm, P - 1, NF)},
 'end 10 ms': r1(w(mix, T, NF)), 'room': ROOM_DBFS, 'lowest10': round(float(r10(mix).min()), 1), 'lowest10 in cup': round(float(w(mix, min(ev['cup'] + 2, L - 1), L).min()), 1),
 'tick at throw by octave': told, 'ring': RING, 'ring tick 10': round(mx(mix, RING, RING + 2), 1), 'ratchet near ring': [near, r1([mx(mix, int(q), int(q) + 2) for q in near])],
 'half seconds lay': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'half seconds ball': r1([mean(ball, a, min(a + 30, NF)) for a in range(0, NF, 30)]),
 'roll hz by tenth': [int(round(spec(rl, a)['mean'], -1)) for a in T10], 'speed by tenth': r1([speed[int(round(a * 60)):int(round(a * 60)) + 6].mean() for a in T10]), 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
json.dump(rep, open('seq1.json', 'w'), indent=1)
np.save('seq1-ball.npy', ((stems['roll'] + stems['air-rush']) * M)[-12 * SPF:])
for k, q in rep.items(): print(k, ':', q)
