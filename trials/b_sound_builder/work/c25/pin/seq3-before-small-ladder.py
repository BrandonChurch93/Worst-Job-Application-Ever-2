import sys, csv, json, hashlib, os, numpy as np, soundfile as sf
from pinlib import *
TK = sys.argv[1]; LAY = sys.argv[2]; CSV = TK + '/pinball-take-frames.csv'; JS = TK + '/pinball-take.json'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
d = json.load(open(JS)); fr = d['frames']; N0 = fr['s03']; N1 = fr['s04']; NF = N1 - N0; N = NF * SPF; NB = N + SR; M = g(MASTER_DB); have = sum(1 for r in csv.DictReader(open(CSV)) if N0 <= int(r['n']) < N1)
ON_TAKE = have == NF; R = lambda k: fr[k] - N0; SLAM, T1, T2, KICK, SLING, LOANS, S0, S1, LAND, CLICK = [R(k) for k in ('houseSlam', 'houseThump.1', 'houseThump.2', 'houseKick', 'slingHazard', 'loansBlow', 'slowBegin', 'slowFull', 'try3Land', 'click1')]
if ON_TAKE: speed, state, rate, _ = read_take(CSV, JS, N0, N1); label = 'ON-THE-TAKE'; made_up = []
else:
    speed = np.array([0.0 if SLAM <= n < KICK else 10.0 for n in range(NF)]); state = ['house' if SLAM <= n < KICK else 'roll' for n in range(NF)]; rate = np.interp(np.arange(NF), [S0, S1, CLICK - 1, CLICK], [1, 0.25, 0.25, 1.0])
    label = 'ON-TARGETS-not-the-take_MADE-UP-speed-and-rate'; made_up = ['speed', 'carried', 'rate']
fire = np.array([1.0 if n >= KICK else 0.0 for n in range(NF)]); rolling = [1.0 if s not in ('air', 'house', 'hold') and speed[n] > 0.05 else 0.0 for n, s in enumerate(state)]; air = [1.0 if s == 'air' else 0.0 for s in state]
cs, off = bend(speed, rate); RL, AR, _ = roll(cs, rolling, air, seed=1206, lvl_off=off); csf, offf = bend(speed, rate, 2.0); FRR, _ = fire_roar(speed * 0 + csf, fire, lvl_off=offf); pad = lambda x: np.r_[x, np.zeros(NB - len(x))]; RL, AR, FRR = pad(RL), pad(AR), pad(FRR)
carry = pad(np.load('seq2-over.npy')[:NB]) if os.path.exists('seq2-over.npy') and ON_TAKE else np.zeros(NB)
bell = load('pin-bell'); thump = layer([('stamp', 0, 500), ('slab-drop.1', -2, 300), ('slab-slam', -6, 200)], 0.3)
bang = layer([('slab-slam', 4, None), ('doors-slam', 5, None), ('pin-kick', 2, None), ('slab-drop.2', 3, None), ('healthbar-drop', -4, 1200)], 0.7, 0.3)
wm = filt(load('big-fire'), 'lowpass', 700); rng = np.random.default_rng(9); nz = filt(rng.standard_normal(int(0.6 * SR)), 'bandpass', [120, 1400]); nz /= rms(nz); x_ = np.arange(len(nz)) / SR
wh = np.zeros(int(0.8 * SR)); wh[:len(wm[:len(wh)])] += wm[:len(wh)]; wh[:len(nz)] += nz * g(-20) * np.minimum(1, x_ / 0.05) * np.exp(-x_ / 0.18); wh = fade(wh, 0.002, 0.2); loans = layer([('slab-drop.3', 0, 700), ('stamp', -3, 600)], 0.4, 0.15)
mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]; on10 = lambda x, n: float(r10(x)[n * 5 // 3:n * 5 // 3 + 3].max() - np.median(r10(x)[n * 5 // 3 - 5:n * 5 // 3]))
V = {'slam': 2.0, 'thump': 6.0, 'bang': 4.5, 'sling': 5.3, 'loans': 5.0}; WANT = {'slam': -14.5, 'thump': -20.5, 'bang': -11.0}
def build(v):
    sl = np.zeros(NB); put(sl, load('doors-slam'), F(SLAM), g(v['slam']))
    for q in (1, 7): put(sl, bell, F(SLAM + q), g(v['slam'] + 1.0))
    tp = np.zeros(NB)
    for n in (T1, T2): put(tp, thump, F(n), g(v['thump']))
    bg = np.zeros(NB); put(bg, bang, F(KICK), g(v['bang'])); put(bg, wh, F(KICK) + int(0.02 * SR), g(v['bang'] - 3.5))
    sg = np.zeros(NB); put(sg, load('sling.2'), F(SLING), g(v['sling'])); ln = np.zeros(NB); put(ln, loans, F(LOANS), g(v['loans']))
    fc = np.zeros(NB); put(fc, load('flipper.1'), F(CLICK) + int(0.03 * SR), g(4)); wind = wind_ticks(NB, SLAM + 2, KICK - 1)
    stems = {'carried over from sequence 2': carry / M, 'roll': RL, 'air-rush': AR, 'fire-roar': FRR, 'firehouse-slam and bell': sl, 'house-thump': tp, 'firehouse-bang and fire-whoomph': bg, 'sling-crack': sg, 'loans-blow': ln, 'flipper-crack': fc, 'spring-wind': wind}
    others = duck_for_click(sum(stems.values()), CLICK); ck = np.zeros(NB); put(ck, the_click(), F(CLICK), g(3.5)); stems['click'] = ck
    mix, sq = limit((others + ck) * M, -1.5); return stems, mix, sq, others * M, ck * M
for it in range(60):
    stems, mix, squeezed, others, ck = build(V)
    m = {'slam': mean(mix, SLAM, SLAM + 3), 'thump': max(mean(mix, T1, T1 + 3), mean(mix, T2, T2 + 3)), 'bang': mean(mix, KICK, KICK + 3), 'sling': mean(mix, SLING, SLING + 3), 'loans': mean(mix, LOANS, LOANS + 3), 'sling on': on10(mix, SLING), 'loans on': on10(mix, LOANS)}
    ok = all(abs(m[k] - WANT[k]) <= 0.08 for k in WANT) and m['sling'] <= m['bang'] - 1.0 and m['loans'] <= m['sling'] - 0.5 and m['sling on'] >= 3.0 and m['loans on'] >= 2.0
    if ok or it == 59: break
    for k in WANT: V[k] += 0.85 * (WANT[k] - m[k])
    V['sling'] += float(np.clip(0.6 * (4.0 - m['sling on']), -1.5, 1.5)) if not (m['sling on'] >= 3.0 and m['sling'] <= m['bang'] - 1.0) else 0.0; V['loans'] += float(np.clip(0.6 * (3.0 - m['loans on']), -1.5, 1.5)) if not (m['loans on'] >= 2.0 and m['loans'] <= m['sling'] - 0.5) else 0.0
rm = room(N); over = mix[N:]; mix = mix[:N] + rm; stems = {k: s[:N] for k, s in stems.items()}; own = duck_for_click(stems['roll'] + stems['air-rush'] + stems['fire-roar'], CLICK) * M; np.save('seq3-over.npy', over); np.save('seq3-own.npy', own[-12 * SPF:])
name = 'PINBALL-SEQ-3_LAY-%s_n%d-to-%d_%s_UNHEARD-by-any-person' % (LAY, N0, N1 - 1, label) + ('_take-' + h(CSV)[:8] if ON_TAKE else '') + '.wav'; sf.write(name, np.stack([mix, mix], 1), SR, subtype='PCM_16')
BIG = sorted([SLAM, T1, T2, KICK, SLING, LOANS, CLICK]); c0 = F(CLICK); w24 = int(0.024 * SR); db = lambda x: round(float(10 * np.log10((x ** 2).mean() + 1e-12)), 1); sp = speed * rate
rep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok), 'on the take': ON_TAKE, 'made up': made_up, 'frames': [N0, N1 - 1], 'count': NF, 'ev': {k: fr[k] for k in ('houseSlam', 'houseThump.1', 'houseThump.2', 'houseKick', 'slingHazard', 'loansBlow', 'slowBegin', 'slowFull', 'try3Land', 'click1', 's04')},
 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'limiter deepest dB': round(squeezed, 2), 'gains': {k: round(float(q), 2) for k, q in V.items()}, 'iterations': it, 'three-frame levels': {k: round(q, 1) for k, q in m.items() if not k.endswith('on')}, 'onset, 10 ms over the 50 ms before': {'sling': round(m['sling on'], 1), 'loans': round(m['loans on'], 1)},
 'three-frame groups from the kick': r1([mean(mix, n, n + 3) for n in range(KICK, min(KICK + 45, NF - 3), 3)]), 'the house, three-frame groups from the slam to the kick': r1([mean(mix, n, n + 3) for n in range(SLAM, KICK, 3)]), 'bell alone 10 ms': round(float(r10(bell * g(V['slam'] + 1.0) * M).max()), 1),
 'click: its 24 ms, every other sound in them, every other sound in the 24 ms before': [db(ck[c0:c0 + w24]), db(others[c0:c0 + w24]), db(others[c0 - w24 - 96:c0 - 96])], 'flipper-crack 10 ms': blow(mix, CLICK + 2)[0],
 'testA kick to slowing': test_a(mix, KICK / FPS, S0 / FPS), 'testA click to end': test_a(mix, CLICK / FPS, NF / FPS), 'testA whole': test_a(mix, 0, NF / FPS), 'testB own': [[a + N0, b + N0, q] for a, b, q in test_b(own, sp, KICK + 6)], 'testB lay': [[a + N0, b + N0, q] for a, b, q in test_b(mix, sp, KICK + 6, blows=BIG)],
 'slowing: own by six frames from slowBegin less 12': r1(L6(own)[S0 - 12:CLICK - 5:6]), 'rate at those': [round(float(rate[n]), 2) for n in range(S0 - 12, CLICK - 5, 6)], 'lowest10': round(float(r10(mix).min()), 1), 'room': ROOM_DBFS,
 'half seconds lay': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'half seconds own': r1([mean(own, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'runs over the border, frames': int(np.nonzero(np.abs(over) > 1e-5)[0].max() // SPF + 1) if np.abs(over).max() > 1e-5 else 0,
 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
json.dump(rep, open('seq3.json', 'w'), indent=1)
for k, q in rep.items(): print(k, ':', q)
