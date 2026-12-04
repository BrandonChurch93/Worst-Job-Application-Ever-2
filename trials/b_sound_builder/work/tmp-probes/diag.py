import sys, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
TAKE = sys.argv[1]; FR = TAKE + '/pinball-take-frames.csv'; NM = TAKE + '/pinball-take.json'; LAY = sys.argv[2] if len(sys.argv) > 2 else '4'
NF = 288; N = NF * SPF; speed, state, rate, tk = read_take(FR, NM, 0, NF); assert tk['s02'] == NF
MAP = {'cup': 'cupCatch', 'bank1': 'lampPlate', 'bank2': 'lampStreet', 'bank3': 'lampOffice', 'bank4': 'lampCorporate', 'launch': 'launch', 'sling': 'sling1', 'strike': 'doorStrike', 'throw': 'doorThrow', 'tip': 'tipTouch'}
ev = {k: tk[v] for k, v in MAP.items()}; turns = [tk['doorTurn1'] - tk['doorStrike'], tk['doorTurn2'] - tk['doorTurn1'], tk['doorTurn3'] - tk['doorTurn2']]; assert turns == [12, 10, 8], turns
RING_WANT = ev['bank1'] + 12; label = 'take-' + hashlib.sha256(open(FR, 'rb').read()).hexdigest()[:8]; M = g(MASTER_DB)
rolling = [1.0 if s in ('rail', 'roll', 'door') or (s == 'cup' and n >= ev['launch']) else 0.0 for n, s in enumerate(state)]; air = [1.0 if s == 'air' else 0.0 for s in state]
RL, AR, rinfo = roll(speed, rolling, air)
rat, rt = ratchet(N, ev['cup'] + 3, ev['launch'])
clunks = np.zeros(N); rc = relay_clunk()
for k in ('bank1', 'bank2', 'bank3', 'bank4'): put(clunks, rc, F(ev[k]), g(-2))
cup = np.zeros(N); put(cup, load('ball-drop')[:int(0.11 * SR)], F(ev['cup']), g(-8))
LAUNCH_UP = 2.5; bang = np.zeros(N); put(bang, load('plunger'), F(ev['launch']) - int(0.008 * SR), g(6 + LAUNCH_UP)); put(bang, load('pin-kick'), F(ev['launch']), g(2 + LAUNCH_UP))
e = np.ones(N); a = F(ev['launch']) + int(0.045 * SR); b = a + int(0.015 * SR); e[a:b] = 10 ** (np.linspace(0, -24, b - a) / 20); e[b:] = g(-24); bang *= e
w = lambda x, n0, n1: r10(x)[n0 * 5 // 3:n1 * 5 // 3]; mx = lambda x, n0, n1: float(w(x, n0, n1).max()); mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12))
FT = 2.0; KD = [9.0, 0.0, 0.0, 0.0, 0.0]; KQ = (249, 255, 260, 265, 269); KWANT = 4.3; KLEN = float(sys.argv[4]) if len(sys.argv) > 4 else 0.045; WX = [0.0]; KNOCK_S = float(sys.argv[3]) if len(sys.argv) > 3 else 0.008; UNDER_LAUNCH = 2.1
def KR(mix):
    w5 = r5(mix); o = []
    for q in KQ:
        i = q * 10 // 3; o.append(float(w5[i:i + 3].max() - np.median(np.r_[w5[i - 12:i], w5[i + 3:i + 8]])))
    return o
def lift(lx, ly):
    return 10 ** (np.interp(np.arange(N) / SPF, [0, ev['throw'], ev['throw'] + 3, 284.5, 285.5, NF], [0, 0, lx, lx, ly, ly]) / 20)
def build(throw_gain, sling_db, tip_db, tick_at_throw, lx=0.0, ly=0.0):
    e = lift(lx, ly); rl, ar = RL * e, AR * e
    dr, dinfo = door(N, ev['strike'], turns, tail_frames=NF - ev['throw'], throw=ev['throw'], strike_gain=1.0, throw_gain=throw_gain, knocks=(-7.0, -3.5), env=(-17.0 + FT, -15.0 + FT, -12.9, -12.0 - WX[0]), knock_db=KD, knock_s=KLEN)
    sl = np.zeros(N); put(sl, load('sling.2'), F(ev['sling']), g(sling_db))
    tip = np.zeros(N); put(tip, fade(dry_knock()[:int(KNOCK_S * SR)], 0, KNOCK_S * 0.7), F(ev['tip']), g(2 + tip_db))
    tks = np.zeros(N); put(tks, electric_tick(), F(RING), g(TICK_DB))
    if tick_at_throw: put(tks, electric_tick(), F(ev['throw']), g(TICK_DB))
    stems = {'roll': rl, 'air-rush': ar, 'spring-ratchet': rat, 'relay-clunk': clunks, 'cup-drop': cup, 'spring-bang': bang, 'sling-crack': sl, 'door': dr, 'dead flipper': tip, 'electric-tick': tks}
    return stems, sum(stems.values()) * M, dinfo
TICK_DB = -5.0; tg, sd, _, lx, ly = json.load(open('lay3-exact.json')); td = 20.0; RING = min((n for n in range(ev['bank1'] + 2, ev['bank2'] - 2) if min(abs(n - q) for q in rt) >= 6), key=lambda n: (abs(n - RING_WANT), n)); FLOOR = -22.8
for _ in range(60):
    stems, mix, dinfo = build(tg, sd, td, False, lx, ly); S, T, P = ev['strike'], ev['throw'], ev['tip']
    before = mx(mix, T - 12, T); thr = mx(mix, T, T + 3); stk = mx(mix, S, S + 3); slg = mx(mix, ev['sling'], ev['sling'] + 2); bed = mean(mix - stems['dead flipper'] * M, P - 4, P + 4); kn = mx(mix, P, P + 2)
    g3 = mean(mix, T, T + 3); b3 = max(mean(mix, T - 9, T - 6), mean(mix, T - 6, T - 3), mean(mix, T - 3, T))
    bm = mix - stems['dead flipper'] * M; bx = min(mean(bm, 279, 282), mean(bm, 282, 285), mean(bm, 279, 283)); by = mean(bm, 285, 288)
    tgt = mean(mix, ev['launch'], ev['launch'] + 3) - UNDER_LAUNCH; t3 = mean(mix, P, P + 3); ek = max(10 ** (t3 / 10) - 10 ** (mean(bm, P, P + 3) / 10), 1e-9); want = 10 ** (tgt / 10) - 10 ** (mean(bm, P, P + 3) / 10)
    kr = KR(mix)
    ok = thr >= before + 4.0 and g3 >= b3 + 4.0 and max(abs(v - KWANT) for v in kr) <= 0.3 and abs(slg - (stk - 6.3)) < 0.4 and tgt - 0.15 <= t3 <= tgt + 0.02 and FLOOR <= bx <= FLOOR + 0.5 and FLOOR <= by <= FLOOR + 0.5
    if ok: break
    WX[0] = float(np.clip(WX[0] + 0.8 * max(0.0, b3 + 4.1 - g3, before + 4.1 - thr), 0, 0.8))
    KD[:] = [float(np.clip(d + 0.7 * (KWANT - v), -8, 16)) for d, v in zip(KD, kr)]; sd += 0.6 * (stk - 6.3 - slg); lx += 0.8 * (FLOOR + 0.2 - bx); ly += 0.8 * (FLOOR + 0.2 - by)
    td += 0.9 * 10 * np.log10(max(want, 1e-9) / ek) - 0.02
if not ok:
    import pinlib
    for a0 in (264, 267, 270, 273, 276): print('DIAG group', a0, 'lay', round(mean(mix, a0, a0 + 3), 1), {k: round(mean(v * M, a0, a0 + 3), 1) for k, v in stems.items() if k in ('roll', 'door')})
    for kdb in (None,):
        d0, _ = door(N, ev['strike'], turns, tail_frames=NF - ev['throw'], throw=ev['throw'], strike_gain=1.0, throw_gain=tg, knocks=(-120.0, -120.0), env=(-17.0 + FT, -15.0 + FT, -12.9, -12.0 - WX[0]))
        print('DIAG door without knocks', [round(mean(d0 * M, a0, a0 + 3), 1) for a0 in (264, 267, 270, 273, 276)])
assert ok, (thr, before, g3, b3, slg, stk, kn, bed, bx, by, lx, ly, t3, tgt, kr, KD)
tick = np.zeros(N); put(tick, electric_tick(), F(T), g(TICK_DB)); told = tell(tick * M, (mix - 0) , F(T)); TICK_AT_THROW = max(told.values()) > 0.0
stems, mix, dinfo = build(tg, sd, td, TICK_AT_THROW, lx, ly); rl, ar = stems['roll'], stems['air-rush']; ball = (rl + ar) * M; bm = mix - stems['dead flipper'] * M; mix = mix + room(N); assert np.abs(mix).max() < g(-1)
name = 'PINBALL-SEQ-1_LAY-%s_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_%s' % (LAY, label); sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
off = mix - stems['electric-tick'] * M; twin = name.replace('_ON-THE-TAKE', '_ON-THE-TAKE_ringBefore-OFF_without-the-rings-tick'); sf.write(twin + '.wav', np.stack([off, off], 1), SR, subtype='PCM_16')
def KN(mix):
    o = {}; w5 = r5(mix)
    for q in (249, 255, 260, 265, 269):
        i = q * 10 // 3; pk = w5[i:i + 7].max(); rnd = np.r_[w5[i - 10:i], w5[i + 7:i + 17]]; fr = mean(mix, q, q + 1) - 10 * np.log10(np.mean([10 ** (mean(mix, a, a + 1) / 10) for a in (q - 2, q - 1, q + 2, q + 3)]))
        o[q] = r1([pk - np.median(w5[i - 10:i + 17]), pk - 10 * np.log10(np.mean(10 ** (rnd / 10))), fr])
    return o
L = ev['launch']; BIG = sorted([L, ev['sling'], S, T, P]); T10 = np.round(np.arange(L / FPS + 0.1, NF / FPS - 0.05, 0.1), 1); r1 = lambda v: [round(float(q), 1) for q in v]
la = r10(mix)[L * 5 // 3:L * 5 // 3 + 25]; f5 = lambda n0, n1: r1(r5(mix)[n0 * 10 // 3:n1 * 10 // 3])
rep = {'file': name + '.wav', 'frames': NF, 'seconds': NF / FPS, 'master gain dB': MASTER_DB, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'events (frame)': ev, 'ring 1 (my stand-in frame, the nearest to lampPlate + 12 that lies 6 frames clear of every ratchet tick)': RING, 'ratchet ticks (frame)': rt, 'door': dinfo,
 'gains found dB: throw, sling, dead flipper': [round(tg, 1), round(sd, 1), round(td, 1)],
 'MEND A: the first turn\'s whirl raised dB, the knock at 249 raised dB': [FT, round(KD[0], 1)], 'THE FIVE KNOCKS (249, 255, 260, 265, 269): each raised dB over the old climb of -7 to -3.5': r1(KD), 'THE FIVE KNOCKS: length of each ms (lay 3: 45)': KLEN * 1000, 'THE FIVE KNOCKS: groups of 3 frames from 243 to 278, dBFS': r1([mean(mix, a, a + 3) for a in range(243, 279, 3)]), 'THE FIVE KNOCKS: loudest of the knock\'s first three 5 ms windows over the median of the 12 windows before and the 5 after, dB (my rebuilding of planner A\'s reading)': r1(KR(mix)), 'THE FIVE KNOCKS: the whirl\'s level at the throw lowered dB (so that the throw keeps its 4 dB over the frames before with the ladder unmoved)': round(WX[0], 2), 'THE FIVE KNOCKS: the throw over the loudest 10 ms window of the 12 frames before it, and its three-frame group over the loudest group before it, dB': r1([thr - before, g3 - b3]), 'MEND A: the lay in frames 246 to 254 less the roll before the sling (228 to 236), dB': round(mean(mix, 246, 255) - mean(mix, 228, 237), 1), 'MEND A: frames 248 to 253 each, over that roll, dB': r1([mean(mix, n, n + 1) - mean(mix, 228, 237) for n in range(248, 254)]),
 'MEND A: each knock [loudest 5 ms window over the median 5 ms window round it; over the mean round it; its frame over the two frames each side], dB': KN(mix),
 'MEND B: the roll and air lifted dB (279 to 284; 285 to 287)': r1([lx, ly]), 'MEND B: the bed (the lay without the dead flipper\'s knock) by groups of 3 frames from 276, dBFS': r1([mean(bm, a, a + 3) for a in range(276, 288, 3)]), 'MEND B: the bed 279 to 282 and 285 to 287, dBFS': r1([mean(bm, 279, 283), mean(bm, 285, 288)]), 'MEND B: the whole lay 279 to 282 and 285 to 287, dBFS': r1([mean(mix, 279, 283), mean(mix, 285, 288)]),
 'MEND B: the ball alone in 270 to 275 (his roll at 10 of 10 in the door) dBFS': round(mean(ball, 270, 276), 1), 'MEND B: his speed 276 to 287, of 10': r1(speed[276:288]),
 'THE LADDER by three-frame level dBFS: launch, door-strike, door-throw': r1([mean(mix, L, L + 3), mean(mix, S, S + 3), mean(mix, T, T + 3)]), 'three-frame level of the sling and of the dead flipper\'s knock (outside the ladder), dBFS': r1([mean(mix, ev['sling'], ev['sling'] + 3), mean(mix, P, P + 3)]), 'the dead flipper\'s knock: its three-frame level under the launch\'s, dB': round(mean(mix, L, L + 3) - mean(mix, P, P + 3), 2),
 'the dead flipper\'s knock: length ms; loudest 5 ms window dBFS; the bed in its three frames dBFS; the bed 279 to 286 dBFS; 5 ms peak over each bed dB': [KNOCK_S * 1000] + r1([r5(mix)[P * 10 // 3:P * 10 // 3 + 7].max(), mean(bm, P, P + 3), mean(bm, P - 4, P + 4), r5(mix)[P * 10 // 3:P * 10 // 3 + 7].max() - mean(bm, P, P + 3), r5(mix)[P * 10 // 3:P * 10 // 3 + 7].max() - mean(bm, P - 4, P + 4)]), 'the dead flipper\'s knock: 5 ms windows of frames 282 to 286, dBFS': r1(r5(mix)[282 * 10 // 3:287 * 10 // 3]), 'the same, the bed alone': r1(r5(bm)[282 * 10 // 3:287 * 10 // 3]),
 'TEST A: holes of 0.3 s or more under -40 dBFS from the launch': test_a(mix, L / FPS, NF / FPS), 'lowest 10 ms window from the launch, dBFS': round(float(r10(mix)[L * 5 // 3:].min()), 1),
 'TEST B, the ball alone, every frame [first frame, last frame, largest fall dB]': test_b(ball, speed, L), 'TEST B, the whole lay outside the 15 frames after a big blow': test_b(mix, speed, L, blows=BIG), 'big blows (frame)': BIG,
 'MEND 1: the lay in the 9 frames after the strike (245 to 253) less the lay in 228 to 236 (roll before the sling), dB': round(mean(mix, S + 2, S + 11) - mean(mix, 228, 237), 1), 'MEND 1: those two levels dBFS': r1([mean(mix, S + 2, S + 11), mean(mix, 228, 237)]),
 'MEND 1: the door by groups of 6 frames from the strike to the throw, dBFS': r1(L6(mix)[S:T - 5:6]),
 'MEND 2: loudest 10 ms window of the throw (276 to 278), of the 12 frames before it, of the strike, dBFS': r1([thr, before, stk]), 'MEND 2: by groups of 3 frames from 264 to 281 (the throw is the fifth), dBFS': r1([mean(mix, a, a + 3) for a in range(T - 12, T + 6, 3)]), 'MEND 2: 5 ms windows from frame 273 to 279, dBFS': f5(T - 3, T + 3), 'MEND 2: loudest 10 ms window between the throw + 3 frames and the end, dBFS': round(mx(mix, T + 3, NF), 1),
 'MEND 3: the launch by 10 ms window for 0.25 s, dBFS': r1(la), 'MEND 3: the bang (loudest of the first 40 ms) and the loudest window from 40 to 250 ms, dBFS': r1([la[:4].max(), la[4:].max()]), 'MEND 3: the ball alone in the same 0.25 s, loudest 10 ms window dBFS': round(float(r10(ball)[L * 5 // 3:L * 5 // 3 + 25].max()), 1),
 'MEND 4: 5 ms windows from frame 238 to 244 (sling 239, strike 243), dBFS': f5(238, 245), 'MEND 4: loudest 10 ms window of the sling and of the strike, dBFS': r1([slg, stk]),
 'MEND 5: 10 ms windows from frame 276 to 288, dBFS': r1(w(mix, T, NF)), 'MEND 5: the dead flipper knock (loudest 10 ms) and the bed round it (mean of 279 to 286 without the knock), dBFS': r1([kn, bed]),
 'MEND 6: the floor of room alone dBFS, and the lowest and highest 10 ms window of the whole file': r1([ROOM_DBFS, r10(mix).min(), r10(mix).max()]), 'MEND 6: the lowest 10 ms window in the cup (n 16 to 150)': round(float(w(mix, 16, 150).min()), 1),
 'the tick at the throw less the rest of the lay in the same 20 ms, dB by octave from 125 Hz': told, 'the tick at the throw is laid': bool(TICK_AT_THROW), 'the tick of ring 1: loudest 10 ms dBFS': round(mx(mix, RING, RING + 2), 1), 'the ratchet ticks beside it: frames, loudest 10 ms dBFS': [[q for q in rt if abs(q - RING) < 14], r1([mx(mix, int(q), int(q) + 2) for q in rt if abs(q - RING) < 14])],
 'blows, loudest 10 ms window dBFS': {k: round(mx(mix, ev[k], ev[k] + 3), 1) for k in ('cup', 'bank1', 'bank4', 'launch', 'sling', 'strike', 'throw', 'tip')},
 'the whole lay by half second, dBFS': r1([mean(mix, a, a + 30) for a in range(0, NF - 29, 30)]), 'the ball alone by half second, dBFS': r1([mean(ball, a, a + 30) for a in range(0, NF - 29, 30)]),
 'the roll alone by tenth from the launch: mean frequency Hz': [int(round(spec(rl, a)['mean'], -1)) for a in T10], 'his mean speed in those tenths': r1([speed[int(round(a * 60)):int(round(a * 60)) + 6].mean() for a in T10]),
 'stems peak dBFS after the master gain': {k: round(float(20 * np.log10(np.abs(v).max() * M + 1e-12)), 1) for k, v in stems.items()}}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest(); rep['ringBefore off'] = {'file': twin + '.wav', 'sha256': hashlib.sha256(open(twin + '.wav', 'rb').read()).hexdigest(), 'frames where it differs from the lay': sorted({int(i // SPF) for i in np.nonzero(np.round(off * 32767) != np.round(mix * 32767))[0]})}; json.dump(rep, open('seq1.json', 'w'), indent=1)
for k, v in rep.items(): print(k, ':', v)
