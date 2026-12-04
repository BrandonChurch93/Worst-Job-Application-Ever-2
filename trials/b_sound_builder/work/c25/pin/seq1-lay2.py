import sys, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
TAKE = sys.argv[1]; FR = TAKE + '/pinball-take-frames.csv'; NM = TAKE + '/pinball-take.json'; LAY = sys.argv[2] if len(sys.argv) > 2 else '2'
NF = 288; N = NF * SPF; speed, state, rate, tk = read_take(FR, NM, 0, NF); assert tk['s02'] == NF
MAP = {'cup': 'cupCatch', 'bank1': 'lampPlate', 'bank2': 'lampStreet', 'bank3': 'lampOffice', 'bank4': 'lampCorporate', 'launch': 'launch', 'sling': 'sling1', 'strike': 'doorStrike', 'throw': 'doorThrow', 'tip': 'tipTouch'}
ev = {k: tk[v] for k, v in MAP.items()}; turns = [tk['doorTurn1'] - tk['doorStrike'], tk['doorTurn2'] - tk['doorTurn1'], tk['doorTurn3'] - tk['doorTurn2']]; assert turns == [12, 10, 8], turns
RING1 = ev['bank1'] + 12; label = 'take-' + hashlib.sha256(open(FR, 'rb').read()).hexdigest()[:8]; M = g(MASTER_DB)
rolling = [1.0 if s in ('rail', 'roll', 'door') or (s == 'cup' and n >= ev['launch']) else 0.0 for n, s in enumerate(state)]; air = [1.0 if s == 'air' else 0.0 for s in state]
rl, ar, rinfo = roll(speed, rolling, air); ball = (rl + ar) * M
rat, rt = ratchet(N, ev['cup'] + 3, ev['launch'])
clunks = np.zeros(N); rc = relay_clunk()
for k in ('bank1', 'bank2', 'bank3', 'bank4'): put(clunks, rc, F(ev[k]), g(-2))
cup = np.zeros(N); put(cup, load('ball-drop')[:int(0.11 * SR)], F(ev['cup']), g(-8))
LAUNCH_UP = 2.5; bang = np.zeros(N); put(bang, load('plunger'), F(ev['launch']) - int(0.008 * SR), g(6 + LAUNCH_UP)); put(bang, load('pin-kick'), F(ev['launch']), g(2 + LAUNCH_UP))
e = np.ones(N); a = F(ev['launch']) + int(0.045 * SR); b = a + int(0.015 * SR); e[a:b] = 10 ** (np.linspace(0, -24, b - a) / 20); e[b:] = g(-24); bang *= e
w = lambda x, n0, n1: r10(x)[n0 * 5 // 3:n1 * 5 // 3]; mx = lambda x, n0, n1: float(w(x, n0, n1).max()); mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12))
def build(throw_gain, sling_db, tip_db, tick_at_throw):
    dr, dinfo = door(N, ev['strike'], turns, tail_frames=NF - ev['throw'], throw=ev['throw'], strike_gain=1.0, throw_gain=throw_gain, knocks=(-7.0, -3.5), env=(-17.0, -15.0, -13.5, -12.0))
    sl = np.zeros(N); put(sl, load('sling.2'), F(ev['sling']), g(sling_db))
    tip = np.zeros(N); put(tip, dry_knock(), F(ev['tip']), g(2 + tip_db)); put(tip, load('ball-drop')[:int(0.11 * SR)], F(ev['tip']), g(-6 + tip_db))
    tks = np.zeros(N); put(tks, electric_tick(), F(RING1), g(TICK_DB))
    if tick_at_throw: put(tks, electric_tick(), F(ev['throw']), g(TICK_DB))
    stems = {'roll': rl, 'air-rush': ar, 'spring-ratchet': rat, 'relay-clunk': clunks, 'cup-drop': cup, 'spring-bang': bang, 'sling-crack': sl, 'door': dr, 'dead flipper': tip, 'electric-tick': tks}
    return stems, sum(stems.values()) * M, dinfo
TICK_DB = -5.0; tg, sd, td = 4.0, 0.8, 10.0
for _ in range(40):
    stems, mix, dinfo = build(tg, sd, td, False); S, T, P = ev['strike'], ev['throw'], ev['tip']
    before = mx(mix, T - 12, T); thr = mx(mix, T, T + 3); stk = mx(mix, S, S + 3); slg = mx(mix, ev['sling'], ev['sling'] + 2); bed = mean(mix - stems['dead flipper'] * M, P - 4, P + 4); kn = mx(mix, P, P + 2)
    g3 = mean(mix, T, T + 3); b3 = max(mean(mix, T - 9, T - 6), mean(mix, T - 6, T - 3), mean(mix, T - 3, T))
    ok = thr >= before + 4.2 and g3 >= b3 + 4.2 and abs(slg - (stk - 6.3)) < 0.4 and 6.2 <= kn - bed <= 7.2
    if ok: break
    tg += 0.6 * max(0.0, before + 4.4 - thr, b3 + 4.4 - g3); sd += 0.6 * (stk - 6.3 - slg); td += 0.6 * (bed + 6.6 - kn)
assert ok, (thr, before, slg, stk, kn, bed)
tick = np.zeros(N); put(tick, electric_tick(), F(T), g(TICK_DB)); told = tell(tick * M, (mix - 0) , F(T)); TICK_AT_THROW = max(told.values()) > 0.0
stems, mix, dinfo = build(tg, sd, td, TICK_AT_THROW); mix = mix + room(N)
name = 'PINBALL-SEQ-1_LAY-%s_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_%s' % (LAY, label); sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
L = ev['launch']; BIG = sorted([L, ev['sling'], S, T, P]); T10 = np.round(np.arange(L / FPS + 0.1, NF / FPS - 0.05, 0.1), 1); r1 = lambda v: [round(float(q), 1) for q in v]
la = r10(mix)[L * 5 // 3:L * 5 // 3 + 25]; f5 = lambda n0, n1: r1(r5(mix)[n0 * 10 // 3:n1 * 10 // 3])
rep = {'file': name + '.wav', 'frames': NF, 'seconds': NF / FPS, 'master gain dB': MASTER_DB, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'events (frame)': ev, 'ring 1 (my stand-in frame: lampPlate + 12)': RING1, 'ratchet ticks (frame)': rt, 'door': dinfo,
 'gains found dB: throw, sling, dead flipper': [round(tg, 1), round(sd, 1), round(td, 1)],
 'TEST A: holes of 0.3 s or more under -40 dBFS from the launch': test_a(mix, L / FPS, NF / FPS), 'lowest 10 ms window from the launch, dBFS': round(float(r10(mix)[L * 5 // 3:].min()), 1),
 'TEST B, the ball alone, every frame [first frame, last frame, largest fall dB]': test_b(ball, speed, L), 'TEST B, the whole lay outside the 15 frames after a big blow': test_b(mix, speed, L, blows=BIG), 'big blows (frame)': BIG,
 'MEND 1: the lay in the 9 frames after the strike (245 to 253) less the lay in 228 to 236 (roll before the sling), dB': round(mean(mix, S + 2, S + 11) - mean(mix, 228, 237), 1), 'MEND 1: those two levels dBFS': r1([mean(mix, S + 2, S + 11), mean(mix, 228, 237)]),
 'MEND 1: the door by groups of 6 frames from the strike to the throw, dBFS': r1(L6(mix)[S:T - 5:6]),
 'MEND 2: loudest 10 ms window of the throw (276 to 278), of the 12 frames before it, of the strike, dBFS': r1([thr, before, stk]), 'MEND 2: by groups of 3 frames from 264 to 281 (the throw is the fifth), dBFS': r1([mean(mix, a, a + 3) for a in range(T - 12, T + 6, 3)]), 'MEND 2: 5 ms windows from frame 273 to 279, dBFS': f5(T - 3, T + 3), 'MEND 2: loudest 10 ms window between the throw + 3 frames and the end, dBFS': round(mx(mix, T + 3, NF), 1),
 'MEND 3: the launch by 10 ms window for 0.25 s, dBFS': r1(la), 'MEND 3: the bang (loudest of the first 40 ms) and the loudest window from 40 to 250 ms, dBFS': r1([la[:4].max(), la[4:].max()]), 'MEND 3: the ball alone in the same 0.25 s, loudest 10 ms window dBFS': round(float(r10(ball)[L * 5 // 3:L * 5 // 3 + 25].max()), 1),
 'MEND 4: 5 ms windows from frame 238 to 244 (sling 239, strike 243), dBFS': f5(238, 245), 'MEND 4: loudest 10 ms window of the sling and of the strike, dBFS': r1([slg, stk]),
 'MEND 5: 10 ms windows from frame 276 to 288, dBFS': r1(w(mix, T, NF)), 'MEND 5: the dead flipper knock (loudest 10 ms) and the bed round it (mean of 279 to 286 without the knock), dBFS': r1([kn, bed]),
 'MEND 6: the floor of room alone dBFS, and the lowest and highest 10 ms window of the whole file': r1([ROOM_DBFS, r10(mix).min(), r10(mix).max()]), 'MEND 6: the lowest 10 ms window in the cup (n 16 to 150)': round(float(w(mix, 16, 150).min()), 1),
 'the tick at the throw less the rest of the lay in the same 20 ms, dB by octave from 125 Hz': told, 'the tick at the throw is laid': bool(TICK_AT_THROW), 'the tick of ring 1: loudest 10 ms dBFS': round(mx(mix, RING1, RING1 + 2), 1), 'the ratchet ticks beside it (frames 33 and 46): loudest 10 ms dBFS': r1([mx(mix, 33, 35), mx(mix, 46, 48)]),
 'blows, loudest 10 ms window dBFS': {k: round(mx(mix, ev[k], ev[k] + 3), 1) for k in ('cup', 'bank1', 'bank4', 'launch', 'sling', 'strike', 'throw', 'tip')},
 'the whole lay by half second, dBFS': r1([mean(mix, a, a + 30) for a in range(0, NF - 29, 30)]), 'the ball alone by half second, dBFS': r1([mean(ball, a, a + 30) for a in range(0, NF - 29, 30)]),
 'the roll alone by tenth from the launch: mean frequency Hz': [int(round(spec(rl, a)['mean'], -1)) for a in T10], 'his mean speed in those tenths': r1([speed[int(round(a * 60)):int(round(a * 60)) + 6].mean() for a in T10]),
 'stems peak dBFS after the master gain': {k: round(float(20 * np.log10(np.abs(v).max() * M + 1e-12)), 1) for k, v in stems.items()}}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest(); json.dump(rep, open('seq1.json', 'w'), indent=1)
for k, v in rep.items(): print(k, ':', v)
