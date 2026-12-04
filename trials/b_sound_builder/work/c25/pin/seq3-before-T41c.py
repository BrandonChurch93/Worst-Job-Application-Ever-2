import sys, csv, json, hashlib, os, numpy as np, soundfile as sf
from pinlib import *
TK = sys.argv[1]; LAY = sys.argv[2]; TAG = sys.argv[3] if len(sys.argv) > 3 else ''; CSV = TK + '/pinball-take-frames.csv'; JS = TK + '/pinball-take.json'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
d = json.load(open(JS)); fr = d['frames']; N0 = fr['s03']; N1 = fr['s04']; NF = N1 - N0; N = NF * SPF; NB = N + SR; M = g(MASTER_DB); have = sum(1 for r in csv.DictReader(open(CSV)) if N0 <= int(r['n']) < N1)
ON_TAKE = have == NF; R = lambda k: fr[k] - N0; inspan = sorted((v, k) for k, v in fr.items() if N0 <= v < N1); pick = lambda want, after=0: next((k for v, k in inspan if v - N0 >= after and want(k)), None)
SLAM, KICK, CLICK = R('houseSlam'), R('houseKick'), R('click1'); TH = [v - N0 for v, k in inspan if k.startswith('houseThump')]; kS = pick(lambda k: 'sling' in k.lower(), KICK); kL = pick(lambda k: 'loans' in k.lower(), KICK); SLING, LOANS = R(kS), R(kL); kW = pick(lambda k: 'wall' in k.lower(), KICK); kT = pick(lambda k: k.endswith('Land'), KICK); T40 = kW is not None; WALL = R(kW) if T40 else SLING; LAND = R(kT) if kT else CLICK - 40
S0 = R('slowBegin') if 'slowBegin' in fr else None; S1 = R('slowFull') if 'slowFull' in fr else None
if ON_TAKE: speed, state, rate, _ = read_take(CSV, JS, N0, N1); label = 'ON-THE-TAKE'; made_up = []
else:
    speed = np.array([0.0 if SLAM <= n < KICK else 10.0 for n in range(NF)])
    if T40: speed[WALL:LAND] = np.round(np.linspace(4, 9, LAND - WALL)); speed[LAND:CLICK] = 5.0
    pass; state = ['house' if SLAM <= n < KICK else 'roll' for n in range(NF)]; rate = np.interp(np.arange(NF), [S0, S1, CLICK - 1, CLICK], [1, 0.25, 0.25, 1.0]) if S0 is not None else np.ones(NF)
    label = 'ON-TARGETS-not-the-take_MADE-UP-speed-and-rate' + TAG; made_up = ['speed', 'carried', 'rate']
S0 = S0 if S0 is not None else int(next((n for n in range(KICK, NF) if rate[n] < 0.999), CLICK - 12)); LAID = {'houseSlam', 'houseKick', 'click1', kS, kL, kW, kT} | {k for v, k in inspan if k.startswith('houseThump')}
fire = np.array([1.0 if n >= KICK else 0.0 for n in range(NF)]); rolling = [1.0 if s not in ('air', 'house', 'hold') and speed[n] > 0.05 else 0.0 for n, s in enumerate(state)]; air = [1.0 if s == 'air' else 0.0 for s in state]
cs, off = bend(speed, rate); RL, AR, _ = roll(cs, rolling, air, seed=1206, lvl_off=off); csf, offf = bend(speed, rate, 2.0); FRR, _ = fire_roar(speed * 0 + csf, fire, lvl_off=offf); pad = lambda x: np.r_[x, np.zeros(NB - len(x))]; RL, AR, FRR = pad(RL), pad(AR), pad(FRR); PT = np.load('seq2-tail.npy'); JC, JF = join_head(PT); JN = np.zeros(NB); JN[:JL] = JC
for q_ in (RL, AR, FRR): q_[:JL] *= JF
LIFT = np.zeros(NF)
if T40:
    ow_ = (RL + FRR) * M; lv_ = np.array([10 * np.log10((ow_[F(n):F(n + 1)] ** 2).mean() + 1e-12) for n in range(NF)]); need = np.clip(-37.0 - lv_, 0, 14); need[:WALL] = 0; need[CLICK:] = 0; LIFT = np.maximum(need, np.convolve(need, np.ones(5) / 5, 'same')); LIFT[:WALL] = 0; LIFT[CLICK:] = 0
    gn_ = g(np.interp(np.arange(NB), (np.arange(NF) + 0.5) * SPF, LIFT)); RL *= gn_; FRR *= gn_
carry = pad(np.load('seq2-over.npy')[:NB]) if os.path.exists('seq2-over.npy') and ON_TAKE else np.zeros(NB)
bell = load('pin-bell'); thump = layer([('stamp', 0, 500), ('slab-drop.1', -2, 300), ('slab-slam', -6, 200)], 0.3)
TIGHT = SLING - KICK < 12 or T40
bang = layer([('slab-slam', 4, None), ('doors-slam', 5, None), ('pin-kick', 2, None), ('slab-drop.2', 3, None), ('healthbar-drop', -4, 1200)], 0.7, 0.3)
if TIGHT:
    FG = 9.0; SG = -8.0; bang = layer([('slab-slam', SG, 300), ('doors-slam', 5, None), ('pin-kick', 2, None), ('slab-drop.2', 3, None), ('healthbar-drop', -4, 1200)], 0.7, 0.3); fh = fade(load('big-fire')[int(0.094 * SR):int(0.159 * SR)], 0.002, 0.018); bang[:len(fh)] += fh * g(FG)
wm = filt(load('big-fire'), 'lowpass', 700); rng = np.random.default_rng(9); nz = filt(rng.standard_normal(int(0.6 * SR)), 'bandpass', [120, 1400]); nz /= rms(nz); x_ = np.arange(len(nz)) / SR
wh = np.zeros(int(0.8 * SR)); wh[:len(wm[:len(wh)])] += wm[:len(wh)]; wh[:len(nz)] += nz * g(-20) * np.minimum(1, x_ / 0.05) * np.exp(-x_ / 0.18); wh = fade(wh, 0.002, 0.2); loans = layer([('slab-drop.3', 0, 700), ('stamp', -3, 600)], 0.4, 0.15)
mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]; p10 = lambda x, n: float(r10(x)[n * 5 // 3:n * 5 // 3 + 3].max()); on10 = lambda x, n: float(r10(x)[n * 5 // 3:n * 5 // 3 + 3].max() - np.median(r10(x)[n * 5 // 3 - 5:n * 5 // 3]))
V = {'slam': 2.0, 'th1': 6.0, 'th2': 9.0, 'wind': 10.0, 'c1': 3.5, 'bang': 4.5, 'sling': 5.3, 'loans': 5.0, 'wall': 0.0, 'land': 0.0}; T3 = {'sling': -16.0, 'wall': -17.5, 'land': -19.5}; WK = tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07); SLT = tail(load('ball-drop'), 0.11); SLT[:int(0.09 * SR)] += tail(filt(load('stamp'), 'lowpass', 260), 0.09) * g(4); WANT = {'slam': -14.5, 'bang': -11.0}
WT = wind_ticks(NB, SLAM + 2, KICK - 1, lo=-8.0, hi=2.0, gap0=0.1)
def build(v):
    sl = np.zeros(NB); put(sl, load('doors-slam'), F(SLAM), g(v['slam']))
    for q in (1, 7): put(sl, bell, F(SLAM + q), g(v['slam'] + 1.0))
    tp = np.zeros(NB)
    for j, n in enumerate(TH): put(tp, thump, F(n), g(v['th1'] + (v['th2'] - v['th1']) * j / max(1, len(TH) - 1)))
    bg = np.zeros(NB); put(bg, bang, F(KICK), g(v['bang'])); put(bg, wh, F(KICK) + int(0.02 * SR), g(v['bang'] - (12.0 if TIGHT else 3.5)))
    sg = np.zeros(NB); put(sg, load('sling.2'), F(SLING), g(v['sling'])); ln = np.zeros(NB); put(ln, loans, F(LOANS), g(v['bang'] - 4.0 if T40 else v['loans'])); wk = np.zeros(NB); fl = np.zeros(NB)
    if T40: put(wk, WK, F(WALL), g(v['wall'])); put(fl, SLT, F(LAND), g(v['land']))
    fc = np.zeros(NB); put(fc, load('flipper.1'), F(CLICK) + int(0.03 * SR), g(0)); wind = WT * g(v['wind'])
    stems = {'carried over from sequence 2': carry / M, 'roll': RL, 'air-rush': AR, 'fire-roar': FRR, 'firehouse-slam and bell': sl, 'house-thump': tp, 'firehouse-bang and fire-whoomph': bg, 'sling-crack': sg, 'loans-blow': ln, 'flipper-crack': fc, 'spring-wind': wind, 'top-wall-knock': wk, 'flipper-landing': fl, 'the file before, carried on for 5 ms': JN / M}
    others = duck_for_click(sum(stems.values()), CLICK); ck = np.zeros(NB); put(ck, the_click(), F(CLICK), g(v['c1'])); stems['click'] = ck
    mix, sq = limit((others + ck) * M, -1.5); return stems, mix, sq, others * M, ck * M
for it in range(60):
    stems, mix, squeezed, others, ck = build(V)
    m = {'slam': mean(mix, SLAM, SLAM + 3), 'thump': max([mean(mix, n, n + 3) for n in TH] or [-99.0]), 'bang': mean(mix, KICK, KICK + 3), 'sling': mean(mix, SLING, SLING + 3), 'loans': mean(mix, LOANS, LOANS + 3), 'kick p': float(r10(mix)[KICK * 5 // 3:KICK * 5 // 3 + 5].max()), 'sling p': p10(mix, SLING), 'loans p': p10(mix, LOANS), 'sling on': on10(mix, SLING), 'loans on': on10(mix, LOANS)}
    ws = min(m['kick p'] - 1.0, max(m['kick p'] - 2.0, m['sling p'] - m['sling on'] + 3.0)); wl = min(ws - 1.0, max(ws - 2.0, m['loans p'] - m['loans on'] + 3.0)); m['sling want'] = ws; m['loans want'] = wl
    m['thump on'] = min([on10(mix, n) for n in TH] or [4.0]); m['th1'] = mean(mix, TH[0], TH[0] + 3); m['th2'] = mean(mix, TH[-1], TH[-1] + 3); m['wind'] = mean(mix, KICK - 3, KICK); CA = click_aim(mix, CLICK); m['wall'] = mean(mix, WALL, WALL + 3); m['land'] = mean(mix, LAND, LAND + 3); wok = all(abs(m[k] - T3[k]) <= 0.15 for k in T3) if T40 else abs(m['sling p'] - ws) <= 0.15 and abs(m['loans p'] - wl) <= 0.15
    ok = all(abs(m[k] - WANT[k]) <= 0.08 for k in WANT) and abs(m['th1'] + 16.2) <= 0.15 and abs(m['th2'] + 14.9) <= 0.15 and wok and abs(CA[0] - CA[1]) <= 0.3
    if ok or it == 59: break
    for k in WANT: V[k] = float(np.clip(V[k] + 0.85 * (WANT[k] - m[k]), -30, 30))
    V['th1'] += 0.8 * (-16.2 - m['th1']); V['th2'] += 0.8 * (-14.9 - m['th2']); V['c1'] = float(np.clip(V['c1'] + 0.9 * (CA[1] - CA[0]), -10, 30))
    if T40:
        for k in T3: V[k] = float(np.clip(V[k] + np.clip(0.8 * (T3[k] - m[k]), -3, 3), -30, 30))
        continue
    V['sling'] = float(np.clip(V['sling'] + np.clip(0.7 * (ws - m['sling p']), -2, 2), -30, 30)); V['loans'] = float(np.clip(V['loans'] + np.clip(0.7 * (wl - m['loans p']), -2, 2), -30, 30))
rm = room(N); over = mix[N:]; mix = mix[:N] + rm; stems = {k: s[:N] for k, s in stems.items()}; own = duck_for_click(stems['roll'] + stems['air-rush'] + stems['fire-roar'], CLICK) * M; np.save('seq3-over.npy', over); np.save('seq3-tail.npy', mix[-400:]); np.save('seq3-own.npy', own[-12 * SPF:])
name = 'PINBALL-SEQ-3_LAY-%s_n%d-to-%d_%s_UNHEARD-by-any-person' % (LAY, N0, N1 - 1, label) + ('_take-' + h(CSV)[:8] if ON_TAKE else '') + '.wav'; sf.write(name, np.stack([mix, mix], 1), SR, subtype='PCM_16')
BIG = sorted(set([SLAM] + TH + [KICK, SLING, LOANS, CLICK] + ([WALL, LAND] if T40 else []))); c0 = F(CLICK); w24 = int(0.024 * SR); db = lambda x: round(float(10 * np.log10((x ** 2).mean() + 1e-12)), 1); sp = speed * rate
rep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok), 'on the take': ON_TAKE, 'made up': made_up, 'frames': [N0, N1 - 1], 'count': NF, 'ev': {k: v for v, k in inspan}, 'the way is T40 (kick with Student Loans on its frame, slingshot, top wall, landing on the flipper)': T40, 'T40: frames of the kick with the loans blow, the slingshot, the top wall, the landing, click1': [n + N0 for n in (KICK, SLING, WALL, LAND, CLICK)] if T40 else [], 'T40: three frames of the kick, the slingshot, the top wall, the landing': r1([m['bang'], m['sling'], m['wall'], m['land']]) if T40 else [], 'T40: 10 ms over the 50 ms before: slingshot, top wall, landing': r1([on10(mix, n) for n in (SLING, WALL, LAND)]) if T40 else [], 'T40: made-up speed by frame from the kick to click1': [int(q) for q in speed[KICK:CLICK + 1]] if T40 and not ON_TAKE else [], 'T40: the lay by frame from the kick to 6 past the landing': r1([mean(mix, n, n + 1) for n in range(KICK, LAND + 7)]) if T40 else [], 'T40: his own sound (roll and roar) lifted so that it does not read under -37 dBFS while the film is slowed (Test A), dB by six frames from the top wall to click1': r1(LIFT[WALL:CLICK:6]) if T40 else [], 'the top wall is': kW, 'the landing is': kT, 'the sling is': kS, 'the loans blow is': kL, 'names of the span with no sound laid': [k for v, k in inspan if k not in LAID],
 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'limiter deepest dB': round(squeezed, 2), 'gains': {k: round(float(q), 2) for k, q in V.items()}, 'iterations': it, 'three-frame levels': {k: round(m[k], 1) for k in ('slam', 'thump', 'bang', 'sling', 'loans')}, 'the house winds up: three frames from houseThump.1, from houseThump.2, the three frames before the kick': r1([m['th1'], m['th2'], m['wind']]), 'the house by frame from the slam to the kick': r1([mean(mix, n, n + 1) for n in range(SLAM, KICK)]), 'click1 on the file: its 24 ms, the aim (6 over the 24 ms before, or 6 under the loudest 10 ms of the 100 ms after it, the higher), the 24 ms before, the loudest 10 ms after': r1(CA), 'the first sample of this file less the last of the file before, of full scale; the largest step between samples in the first 10 ms': [round(float(abs(mix[0] - PT[-1])), 4), round(float(np.abs(np.diff(mix[:480])).max()), 4)], 'small ladder, loudest 10 ms: in the three frames of the kick, in the 30 ms from the sling, from the loans blow': r1([m['kick p'], m['sling p'], m['loans p']]), 'small ladder aimed at: sling, loans': r1([m['sling want'], m['loans want']]), 'onset, 10 ms over the 50 ms before': {'thump, the lesser': round(m['thump on'], 1), 'sling': round(m['sling on'], 1), 'loans': round(m['loans on'], 1)}, 'tight cluster (sling under 12 frames from the kick)': bool(TIGHT), 'the bang\'s make': ('tight: doors-slam, pin-kick, slab-drop.2, healthbar-drop under 1200 Hz, slab-slam under 300 Hz and 12 dB lower than in the wide make, 65 ms of the kept big-fire at its head; the whoomph 8.5 dB lower than in the wide make' if TIGHT else 'wide: slab-slam, doors-slam, pin-kick, slab-drop.2, healthbar-drop under 1200 Hz; the whoomph 3.5 dB under it'), '10 ms groups from the kick': r1(r10(mix)[KICK * 5 // 3:KICK * 5 // 3 + 30]), 'frames from the kick to the sling, to the loans blow': [SLING - KICK, LOANS - KICK],
 'three-frame groups from the kick': r1([mean(mix, n, n + 3) for n in range(KICK, min(KICK + 45, NF - 3), 3)]), 'the house, three-frame groups from the slam to the kick': r1([mean(mix, n, n + 3) for n in range(SLAM, KICK, 3)]), 'bell alone 10 ms': round(float(r10(bell * g(V['slam'] + 1.0) * M).max()), 1),
 'click: its 24 ms, every other sound in them, every other sound in the 24 ms before': [db(ck[c0:c0 + w24]), db(others[c0:c0 + w24]), db(others[c0 - w24 - 96:c0 - 96])], 'flipper-crack 10 ms': blow(mix, CLICK + 2)[0],
 'testA kick to slowing': test_a(mix, KICK / FPS, S0 / FPS), 'testA click to end': test_a(mix, CLICK / FPS, NF / FPS), 'testA whole': test_a(mix, 0, NF / FPS), 'testB own': [[a + N0, b + N0, q] for a, b, q in test_b(own, sp, KICK + 6)], 'testB lay': [[a + N0, b + N0, q] for a, b, q in test_b(mix, sp, KICK + 6, blows=BIG)],
 'slowing: own by six frames from slowBegin less 12': r1(L6(own)[S0 - 12:CLICK - 5:6]), 'rate at those': [round(float(rate[n]), 2) for n in range(S0 - 12, CLICK - 5, 6)], 'lowest10': round(float(r10(mix).min()), 1), 'room': ROOM_DBFS,
 'half seconds lay': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'half seconds own': r1([mean(own, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'runs over the border, frames': int(np.nonzero(np.abs(over) > 1e-5)[0].max() // SPF + 1) if np.abs(over).max() > 1e-5 else 0,
 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
json.dump(rep, open('seq3.json', 'w'), indent=1)
for k, q in rep.items(): print(k, ':', q)
