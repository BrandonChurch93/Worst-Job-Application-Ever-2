import sys, csv, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
TK = sys.argv[1]; LAY = sys.argv[2]; CSV = TK + '/pinball-take-frames.csv'; JS = TK + '/pinball-take.json'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
d = json.load(open(JS)); fr = d['frames']; N0 = fr['s02']; N1 = fr['s03']; NF = N1 - N0; N = NF * SPF; M = g(MASTER_DB); have = sum(1 for r in csv.DictReader(open(CSV)) if N0 <= int(r['n']) < N1)
ON_TAKE = have == NF; R = lambda k: fr[k] - N0
hits = sorted((v, k) for k, v in fr.items() if k.startswith('cupHit.')); ids = {e['name']: e.get('id', '') for e in d['names']}
if ON_TAKE:
    speed, state, rate, _ = read_take(CSV, JS, N0, N1); label = 'ON-THE-TAKE'; made_up = []
else:
    speed = np.interp(np.arange(NF), [0, R('cupsFast'), NF], [9.0, 10.0, 10.0]); state = ['air' if R('tripleAir') <= n < R('tripleKick') or R('edge2') <= n < fr.get('chuteRail.1', fr['edge2'] + 5) - N0 else 'roll' for n in range(NF)]
    label = 'ON-TARGETS-not-the-take_MADE-UP-speed-and-cup-blows'; made_up = ['speed', 'carried', 'cup blows after the first']
if len(hits) < 4:
    rng = np.random.default_rng(2); n = float(fr['cupHit.1']); hits = []; c = 0
    while n < fr['tripleAir'] - 2:
        hits.append((int(round(n)), 'cupHit.%d' % (c + 1))); c += 1; per = 4 + 4 * min(1.0, (n - N0) / max(1, fr['cupsFast'] - N0)) + (27.0 if n >= fr['stormStart'] else 0.0); n += 60 / per * rng.uniform(0.92, 1.08)
    if 'cup blows after the first' not in made_up: made_up.append('cup blows after the first')
hits = [(n - N0, k) for n, k in hits if N0 <= n < fr['tripleAir']]; cupids = sorted(set(ids.get(k, '') for _, k in hits)); cup_of = lambda j, k: (cupids.index(ids.get(k, '')) if len(cupids) >= 2 else j) % 3
A_, K_, P_, E_, FAST, STORM = R('tripleAir'), R('tripleKick'), R('try2Pass'), R('edge2'), R('cupsFast'), R('stormStart'); span = sorted((v - N0, k) for k, v in fr.items() if N0 <= v < N1)
touch = sorted(set([n for n in range(K_ + 1, NF) if ON_TAKE and state[n] == 'rail'] + [n for n, k in span if k.startswith(('chuteRail', 'rail')) and n > K_])); RUNS = []
for n in touch:
    if RUNS and n == RUNS[-1][1]: RUNS[-1][1] = n + 1
    else: RUNS.append([n, n + 1])
rico = [(n, k) for n, k in span if k.startswith('ricochet')]; slings = [(n, k) for n, k in span if 'sling' in k.lower() and n > K_]; esl = [(n, k) for n, k in span if 'sling' in k.lower() and n <= A_]; SPARK = [n for n, k in span if k == 'wireHop']; KT = load('pin-target'); lands = [(n, k) for n, k in span if k.endswith('Land') and n > K_]
kinds = {e['name']: e.get('kind', '') for e in d['names']}; known = lambda k: k.startswith(('cupHit.', 'ricochet', 'chuteRail', 'shot', 's0', 'coin')) or k in ('officeLand', 'cupsFast', 'smokeFirst', 'stormStart', 'gapTry', 'gapBatted', 'tripleAir', 'tripleKick', 'try2Pass', 'edge2', 'wireHop') or 'sling' in k.lower() or k.endswith('Land')
nosound = [(n + N0, k, kinds.get(k, '')) for n, k in span if not known(k)]; MINGAP = int(sys.argv[3]) if len(sys.argv) > 3 else 4; sounded = []
for j, (n, k) in enumerate(hits):
    if not sounded or n - hits[sounded[-1]][0] >= MINGAP: sounded.append(j)
rolling = [0.0 if s == 'air' else 1.0 for s in state]; air = [1.0 if s == 'air' else 0.0 for s in state]
NB = N + SR; RL, AR, rinfo = roll(speed, rolling, air, seed=1205); RL = np.r_[RL, np.zeros(SR)]; AR = np.r_[AR, np.zeros(SR)]; ks = [kicker(c) for c in range(3)]
pre = [n for n, k in hits if n < STORM]; coin_at = [n for n, k in span if k.startswith('coin')] or (pre[1:] if len(pre) < 8 else pre[2::4]); th_at = []
for n, k in hits:
    if n >= STORM and (not th_at or n - th_at[-1] >= 10): th_at.append(n)
prev = np.load('seq1-ball.npy'); JC, JF = join_head(sf.read('PINBALL-SEQ-1_LAY-5_n0-to-285_ON-THE-TAKE_UNHEARD-by-any-person_take-6d1f585f.wav')[0][-400:, 0]); JN = np.zeros(NB); JN[:JL] = JC; SLT = tail(load('ball-drop'), 0.11) ; SLT[:int(0.09 * SR)] += tail(filt(load('stamp'), 'lowpass', 260), 0.09) * g(4); mean = lambda x, n0, n1: float(10 * np.log10((x[F(n0):F(n1)] ** 2).mean() + 1e-12)); r1 = lambda v: [round(float(q), 1) for q in v]; PREV3 = float(10 * np.log10((prev[-3 * SPF:] ** 2).mean()))
def sl3(x, n0, n1): return max(mean(x, n, n + 3) for n in range(n0, n1 - 2))
CL = max(4, P_ - K_ - 1); CLAP = thunder(True)
if F(CL) < len(CLAP): CLAP = CLAP[:F(CL)].copy(); CLAP[F(3):] *= np.linspace(1, 0, len(CLAP) - F(3))
V = {'sland': 0.0, 'esl': -3.0, 'knock': 20.0, 'sling': 3.0, 'land': 0.0, 'kick': 0.0, 'thunder': 0.0, 'clap': 3.0, 'join': 2.0, 'tick': 8.0}; JOIN_FRAMES = 12; ROLL_LIFT = 3.0
def cutk(j, n, k):
    later = [m for m, _ in hits if m > n]; gap = later[0] - n if later else 99
    return ks[cup_of(j, k)] if MINGAP >= 4 or gap >= 4 else tail(ks[cup_of(j, k)], max(2, gap) / FPS)
def build(v, tick=True):
    fa = np.arange(NB) / SPF; rl, ar = RL * 10 ** (np.interp(fa, [0, JOIN_FRAMES], [ROLL_LIFT, 0.0]) / 20), AR * g(v['join']); rl = rl.copy(); ar = ar.copy(); rl[:JL] *= JF; ar[:JL] *= JF
    kick = np.zeros(NB)
    for j, (n, k) in enumerate(hits):
        if j in sounded: put(kick, cutk(j, n, k), F(n), g((v['land'] if j == 0 else v['kick']) + (2.0 if n >= STORM else (1.0 if n >= FAST else 0.0))))
    for n, k in rico: put(kick, tail(KT, 0.09) if 'standup' in ids.get(k, '') else tail(filt(load('drop-target.2'), 'lowpass', 3000), 0.07), F(n), g(v['kick'] - 2.0))
    eg = np.zeros(NB)
    for n, k in esl: put(eg, tail(load('sling.1' if 'left' in ids.get(k, '') else 'sling.2'), 0.05 if n >= A_ else 0.25), F(n), g(v['esl']))
    spk = np.zeros(NB)
    for n in SPARK: put(spk, electric_tick(), F(n), g(v['tick'] - 2.0))
    coins = np.zeros(NB)
    for n in coin_at: put(coins, tail(load('pin-coins'), 0.5), F(n), g(-4))
    th = np.zeros(NB)
    for n in th_at: put(th, thunder(), F(n), g(v['thunder']))
    for s in (kick, coins, th, eg):
        a = F(A_ + (3 if s is eg else 0)); f = int(0.008 * SR); s[a - f:a] *= np.linspace(1, 0, f); s[a:] = 0
    clap = np.zeros(NB); put(clap, CLAP, F(K_), g(v['clap']))
    tk = np.zeros(NB)
    if tick: put(tk, electric_tick(), F(P_), g(v['tick']))
    sc = np.zeros(NB)
    for a, b in RUNS:
        y = screech(NB, a, max(b, a + 4), -20.0, -20.0); e = F(b); f = int(0.003 * SR); y[e - f:e] *= np.linspace(1, 0, f); y[e:] = 0; sc += y
    cl = np.zeros(NB); put(cl, relay_clunk(), F(E_), g(3))
    kn = np.zeros(NB); put(kn, fade(dry_knock()[:int(0.008 * SR)], 0, 0.0056), F(P_), g(v['knock'])); sg = np.zeros(NB)
    for n, k in slings: put(sg, load('sling.2'), F(n), g(v['sling']))
    ld = np.zeros(NB)
    for n, k in lands: put(ld, SLT, F(n), g(v['sland']))
    stems = {'roll': rl, 'air-rush': ar, 'cup-kicker': kick, 'coin': coins, 'thunder-crack': th, 'thunderclap': clap, 'electric-tick': tk, 'rail-screech': sc, 'relay-clunk': cl, 'dead-knock': kn, 'sling-crack and landing': sg, 'sling-crack, the Office': eg, 'spark-tick': spk, 'street-landing': ld, 'the file before, carried on for 5 ms': JN / M}
    return stems, limit(sum(stems.values()) * M, -1.5)
for it in range(60):
    stems, (mix, squeezed) = build(V); ball = (stems['roll'] + stems['air-rush']) * M; early = [mean(mix, n, n + 3) for j, (n, k) in enumerate(hits) if 0 < j and n < FAST]
    nokn = mix - stems['dead-knock'] * M; nosl = mix - stems['sling-crack and landing'] * M; w5 = lambda x, n, a, b: r5(x)[n * 10 // 3 + a:n * 10 // 3 + b]
    m = {'kn': float(w5(mix - stems['electric-tick'] * M, P_, 0, 3).max() - np.median(w5(nokn, P_, -6, 9))), 'sl': [float(r10(mix)[n * 5 // 3:n * 5 // 3 + 2].max() - np.median(r10(nosl)[n * 5 // 3 - 4:n * 5 // 3 + 6])) for n, k in slings], 'land': mean(mix, 0, 3), 'early': float(np.median(early)), 'storm': sl3(mix, STORM, A_), 'clap': mean(mix, K_, K_ + 3), 'j0': mean(ball, 0, 3), 'esl': float(np.median([mean(mix, n, n + 3) for n, k in esl if n < FAST] or [-21.0])), 'sland': mean(mix, lands[0][0], lands[0][0] + 3) if lands else -18.5, 'tick5': float(r5(stems['electric-tick'] * M)[P_ * 10 // 3:P_ * 10 // 3 + 6].max()), 'lay5': float(np.median(r5(nokn - stems['electric-tick'] * M)[P_ * 10 // 3 - 6:P_ * 10 // 3 + 9]))}
    ok = abs(m['kn'] - 4.0) <= 0.3 and all(abs(q - 5.0) <= 0.3 for q in m['sl'][:1]) and abs(m['land'] + 20.2) <= 0.1 and abs(m['early'] + 21.7) <= 0.1 and abs(m['storm'] + 15.5) <= 0.15 and abs(m['clap'] + 13.0) <= 0.05 and abs(m['j0'] - PREV3) <= 0.3 and abs(m['tick5'] - m['lay5']) <= 0.3 and abs(m['esl'] + 21.7) <= 0.15 and abs(m['sland'] + 18.5) <= 0.1
    if ok: break
    V['esl'] += 0.8 * (-21.7 - m['esl']); V['sland'] += 0.8 * (-18.5 - m['sland']); V['knock'] = float(np.clip(V['knock'] + 0.7 * (4.0 - m['kn']), -30, 40)); V['sling'] = float(np.clip(V['sling'] + (0.7 * (5.0 - m['sl'][0]) if m['sl'] else 0.0), -10, 20)); V['land'] = float(np.clip(V['land'] + 0.8 * (-20.2 - m['land']), -30, 12)); V['kick'] += 0.8 * (-21.7 - m['early']); V['thunder'] += 0.8 * (-15.5 - m['storm']); V['clap'] += 0.9 * (-13.0 - m['clap']); V['join'] += 0.8 * (PREV3 - m['j0']); V['tick'] += 0.8 * (m['lay5'] - m['tick5'])
assert ok, (m, V)
rm = room(N); over = mix[N:]; mix = mix[:N] + rm; twin = build(V, tick=False)[1][0][:N] + rm; stems = {k: s[:N] for k, s in stems.items()}; np.save('seq2-over.npy', over); np.save('seq2-tail.npy', mix[-400:]); ball = ball[:N]
tag = 'PINBALL-SEQ-2_LAY-%s_n%d-to-%d_%s_UNHEARD-by-any-person' % (LAY, N0, N1 - 1, label) + ('_take-' + h(CSV)[:8] if ON_TAKE else ''); name = tag + '.wav'; tname = tag.replace('_UNHEARD', '_ringBefore-OFF_without-the-rings-tick_UNHEARD') + '.wav'
sf.write(name, np.stack([mix, mix], 1), SR, subtype='PCM_16'); sf.write(tname, np.stack([twin, twin], 1), SR, subtype='PCM_16'); df = sorted(set(int(i) // SPF + N0 for i in np.nonzero(np.abs(mix - twin) > 1e-9)[0]))
BIG = sorted([n for n, k in hits] + [K_, E_]); both = np.concatenate([prev, ball]); grp = [float(10 * np.log10((both[i * 3 * SPF:(i + 1) * 3 * SPF] ** 2).mean())) for i in range(len(both) // (3 * SPF))][:16]
nomachine = mix - (stems['thunderclap'] + stems['electric-tick']) * M; told = tell(stems['electric-tick'] * M, mix - stems['electric-tick'] * M, F(P_))
rep = {'file': name, 'sha256': h(name), 'twin': tname, 'twin sha256': h(tname), 'twin differs in frames': [df[0], df[-1]] if df else [], 'on the take': ON_TAKE, 'made up': made_up, 'take csv sha256': h(CSV), 'take json sha256': h(JS), 'frames': [N0, N1 - 1], 'count': NF, 'seconds': NF / FPS, 'master': MASTER_DB,
 'runs over the border into sequence 3, frames and its loudest three frames there': [int(np.nonzero(np.abs(over) > 1e-5)[0].max() // SPF + 1) if np.abs(over).max() > 1e-5 else 0, round(float(10 * np.log10((over[:3 * SPF] ** 2).mean() + 1e-12)), 1)], 'peak': round(float(20 * np.log10(np.abs(mix).max())), 2), 'limiter deepest dB': round(squeezed, 2), 'ev': {k: v + N0 for v, k in span if not k.startswith('cupHit.')},
 'cup blows': [n + N0 for n, k in hits], 'cup blows that sound (never nearer than %d frames)' % MINGAP: len(sounded), 'cup blows in all': len(hits), 'ricochets': [(n + N0, ids.get(k, '')) for n, k in rico], 'Office slings (the id picks sling.1 for the left, sling.2 for the right; the one on tripleAir is cut to 3 frames)': [(n + N0, ids.get(k, '')) for n, k in esl], 'Office slings before cupsFast, median of three frames': round(m['esl'], 1), 'Office slings three frames each': r1([mean(mix, n, n + 3) for n, k in esl]), 'spark tick at wireHop, frame; 5 ms peak; lay 5 ms median round it': [[n + N0 for n in SPARK], r1([float(r5(stems['spark-tick'] * M)[n * 10 // 3:n * 10 // 3 + 6].max()) for n in SPARK]), r1([float(np.median(r5(mix - stems['spark-tick'] * M)[n * 10 // 3 - 6:n * 10 // 3 + 9])) for n in SPARK])], 'gap of air, frames; lay by frame from tripleAir to tripleKick; roll alone': [K_ - A_, r1([mean(mix, n, n + 1) for n in range(A_, K_)]), r1([mean(ball, n, n + 1) for n in range(A_, K_)])], 'slings after the clap': [(n + N0, k) for n, k in slings], 'landings after the clap': [(n + N0, k) for n, k in lands], 'names of the span with no sound laid': nosound, 'the clap: frames from tripleKick to try2Pass, the clap\'s length in frames (full for 3, then falling to nothing one frame before the knock; 33 at most)': [P_ - K_, round(len(CLAP) / SPF, 1)], 'lay by frame from the clap to 4 frames after the knock': r1([mean(mix, n, n + 1) for n in range(K_, min(P_ + 5, NF))]), 'roll alone on those frames': r1([mean(ball, n, n + 1) for n in range(K_, min(P_ + 5, NF))]),
 'dead knock at try2Pass: 5 ms peak over the lay round it, its three frames, by octave over the lay': [round(m['kn'], 1), round(mean(mix, P_, P_ + 3), 1), tell(stems['dead-knock'] * M, nokn, F(P_), 10)], 'the Street\'s landing at streetLand (kept ball-drop with the low thump of the kept stamp): its three frames; the lay by frame from 3 before it to 8 after': [round(m['sland'], 1), r1([mean(mix, n, n + 1) for n in range(lands[0][0] - 3, lands[0][0] + 9)])] if lands else [], 'the first sample of this file less the last of the file before, of full scale; the largest step between samples in this file\'s first 10 ms': [round(float(abs(mix[0] - JC[0] * 0 - sf.read('PINBALL-SEQ-1_LAY-5_n0-to-285_ON-THE-TAKE_UNHEARD-by-any-person_take-6d1f585f.wav')[0][-1, 0])), 4), round(float(np.abs(np.diff(mix[:480])).max()), 4)], 'sling after the clap: 10 ms over the lay round it, its three frames': [r1(m['sl']), r1([mean(mix, n, n + 3) for n, k in slings])], 'coins': [n + N0 for n in coin_at], 'thunder cracks': [n + N0 for n in th_at], 'gains': {k: round(float(q), 2) for k, q in V.items()}, 'iterations': it,
 'clap3': round(m['clap'], 2), 'storm loudest three frames': round(m['storm'], 2), 'early kicks three frames': r1(early), 'landing three frames': round(mean(mix, 0, 3), 1), 'storm kicks three frames': r1([mean(mix, n, n + 3) for n, k in hits if n >= STORM]),
 'loudest three frames before the storm': round(sl3(mix, 0, STORM), 2), 'clunk3': round(mean(mix, E_, E_ + 3), 1), 'clunk by octave over the lay': tell(stems['relay-clunk'] * M, mix - stems['relay-clunk'] * M, F(E_), 40), 'storm mean': round(mean(mix, STORM, A_), 1), 'grind mean before storm': round(mean(mix, 0, STORM), 1),
 'join: three-frame groups of the ball alone, 4 of sequence 1 then 12 of sequence 2': r1(grp), 'join steps': r1(np.diff(grp)), 'join: lift of the air-rush in dB (it has only the border\'s two frames of flight); lift of the roll at his landing, falling to nothing over frames': [round(V['join'], 2), ROLL_LIFT, JOIN_FRAMES], 'speed first 30': r1(speed[:30:3]),
 'air 10 ms': r1(r10(mix)[A_ * 5 // 3:K_ * 5 // 3]), 'air ball 10 ms': r1(r10(ball)[A_ * 5 // 3:K_ * 5 // 3]), 'after clap 50 ms': r1([mean(mix, K_ + 3 * k, K_ + 3 * k + 3) for k in range(12)]),
 'tick 5 ms peak, lay 5 ms median round it': [round(m['tick5'], 1), round(m['lay5'], 1)], 'tick by octave over the lay': told,
 'testA': test_a(mix, 0, NF / FPS), 'testB ball': [[a + N0, b + N0, q] for a, b, q in test_b(ball, speed, 0)], 'testB lay': [[a + N0, b + N0, q] for a, b, q in test_b(mix, speed, 0, blows=BIG)], 'lowest10': round(float(r10(mix).min()), 1), 'room': ROOM_DBFS,
 'rail touches told (frames of state rail after the kick, or names chuteRail.N), runs': [[a + N0, b + N0] for a, b in RUNS], 'rail-screech by three frames in each run': [r1([mean(stems['rail-screech'] * M, n, n + 3) for n in range(a, max(b, a + 3), 3)]) for a, b in RUNS], 'lay by three frames from the clap': r1([mean(mix, a, a + 3) for a in range(K_, NF - 2, 3)]),
 'half seconds lay': r1([mean(mix, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'half seconds ball': r1([mean(ball, a, min(a + 30, NF)) for a in range(0, NF, 30)]), 'stems peak': {k: round(float(20 * np.log10(np.abs(q).max() * M + 1e-12)), 1) for k, q in stems.items()}}
json.dump(rep, open('seq2.json', 'w'), indent=1); np.save('seq2-ball.npy', ball[-12 * SPF:])
for k, q in rep.items(): print(k, ':', q)
