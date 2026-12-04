import sys, csv, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
N0 = 480; NF = 270; N = NF * SPF; TABLE = sys.argv[1] if len(sys.argv) > 1 else None
if TABLE is None:
    rng = np.random.default_rng(2); speed = np.full(NF, 9.0); state = ['rolling'] * NF; evs = []
    for k in range(NF):
        n = N0 + k
        if n < 486: speed[k] = 9 - (n - 480) / 6
        elif n < 492: speed[k] = 8 + (n - 486) / 6
        elif n < 570: speed[k] = 9
        elif n < 645: speed[k] = 9 + (n - 570) / 75
        else: speed[k] = 10
        if n >= 690: state[k] = 'rail'
    n = 480.0; c = 0
    while n < 654:
        evs.append((int(round(n)), 'kick-%s' % 'abc'[c % 3])); c += 1; rate = 4 + 4 * min(1, (n - 480) / 60) + (2 * (n - 570) / 75 if n > 570 else 0); n += 60 / rate * rng.uniform(0.9, 1.1)
    evs += [(498, 'coin'), (523, 'coin'), (548, 'coin'), (585, 'thunder'), (611, 'thunder'), (633, 'thunder'), (654, 'air'), (660, 'clap'), (663, 'tick'), (669, 'tick'), (678, 'tick'), (690, 'rail'), (742, 'edge')]
    label = 'MADE-UP-table'
    open('seq2-made-up-table.csv', 'w').write('n,speed,state,event\n' + ''.join('%d,%.3f,%s,%s\n' % (N0 + k, speed[k], state[k], ' '.join(e for m, e in evs if m == N0 + k)) for k in range(NF)))
else:
    rows = [r for r in csv.DictReader(open(TABLE)) if N0 <= int(r['n']) < N0 + NF]; speed = np.array([float(r['speed']) for r in rows]); state = [r['state'] for r in rows]
    evs = [(int(r['n']), k) for r in rows for k in r.get('event', '').split() if k]; label = 'builders-table'
E = lambda p: sorted(n for n, k in evs if k.startswith(p)); L = lambda n: F(n - N0)
air_at = E('air')[0]; clap = E('clap')[0]; rail = E('rail')[0]
rolling = [1.0 if s in ('rolling', 'rail') else 0.0 for s in state]; air = [1.0 if s == 'air' else 0.0 for s in state]
rl, ar, rinfo = roll(speed, rolling, air, seed=1205)
kick = np.zeros(N); ks = [kicker(c) for c in range(3)]; kn = [(n, k) for n, k in evs if k.startswith('kick')]
for n, k in kn: put(kick, ks['abc'.index(k[-1])], L(n), g(2.0 if n == kn[0][0] else (1.0 if n >= 570 else -1.0)))
reels = np.zeros(N); rt = reel_tick(); rng = np.random.default_rng(5); n = 486.0; ticks = []
while n < air_at - 1:
    put(reels, rt, (n - N0) * SPF, g(-6)); ticks.append(round(n, 1)); n += 60 / (5 + 7 * min(1, (n - 486) / 110)) * rng.uniform(0.88, 1.12)
coins = np.zeros(N)
for n in E('coin'): put(coins, tail(load('pin-coins'), 0.5), L(n), g(-4))
th = np.zeros(N)
for n in E('thunder'): put(th, thunder(), L(n), g(0))
put(th, thunder(True), L(clap), g(3))
for s in (kick, reels, coins, th):
    a = L(air_at); f = int(0.008 * SR); s[a - f:a] *= np.linspace(1, 0, f); s[a:L(clap)] = 0
tk = np.zeros(N)
for n in E('tick'): put(tk, electric_tick(), L(n), g(-14))
sc = screech(N, rail - N0, NF, -30.0, -12.0); cl = np.zeros(N)
for n in E('edge'): put(cl, relay_clunk(), L(n), g(-1))
stems = {'roll': rl, 'air': ar, 'kickers': kick, 'reels': reels, 'coins': coins, 'thunder': th, 'electric tick': tk, 'rail': sc, 'relay clunk': cl}
mix = sum(stems.values()) * g(MASTER_DB); ball = (rl + ar) * g(MASTER_DB)
name = 'PINBALL-SEQ-2_n480-to-749_UNHEARD-by-any-person_%s' % label
sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
hs = lambda x: [round(float(10 * np.log10((x[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, NF / FPS, 0.5)]
BIG = sorted([n - N0 for n, k in kn] + [clap - N0] + [n - N0 for n in E('thunder') + E('edge')])
rep = {'file': name + '.wav', 'frames': [N0, N0 + NF - 1], 'master gain dB': MASTER_DB, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'kicks': len(kn), 'kick frames': [n for n, k in kn], 'reel ticks': len(ticks),
 'TEST A: holes of 0.3 s or more under -40 dBFS': test_a(mix, 0, NF / FPS), 'lowest 10 ms window dBFS': round(float(r10(mix).min()), 1),
 'TEST B, the ball alone, every frame': [[a + N0, b + N0, d] for a, b, d in test_b(ball, speed, 0)], 'TEST B, the whole lay outside the 15 frames after a blow': [[a + N0, b + N0, d] for a, b, d in test_b(mix, speed, 0, blows=BIG)],
 'loudest 10 ms window dBFS: kick at the landing, loudest kick of 2.1, loudest kick of the storm, storm thunder, the clap, electric tick, relay clunk': [blow(mix, 0)[0], max(blow(mix, n - N0)[0] for n, k in kn if n < 570), max(blow(mix, n - N0)[0] for n, k in kn if n >= 570), max(blow(mix, n - N0)[0] for n in E('thunder')), blow(mix, clap - N0)[0], max(blow(mix, n - N0)[0] for n in E('tick')), blow(mix, E('edge')[0] - N0)[0]],
 'the six frames of air, 10 ms windows dBFS': [round(float(v), 1) for v in r10(mix)[(air_at - N0) * 5 // 3:(clap - N0) * 5 // 3]], 'the ball alone in those frames': [round(float(v), 1) for v in r10(ball)[(air_at - N0) * 5 // 3:(clap - N0) * 5 // 3]],
 'the 0.5 s after the clap by 50 ms, dBFS': [round(float(10 * np.log10((mix[L(clap) + k * 2400:L(clap) + (k + 1) * 2400] ** 2).mean() + 1e-12)), 1) for k in range(10)],
 'the whole lay by half second': hs(mix), 'the ball alone by half second': hs(ball), 'speed at the middle of those': [round(float(speed[min(int(a * 60) + 15, NF - 1)]), 2) for a in np.arange(0, NF / FPS, 0.5)],
 'the rail alone by half second from its start': hs(sc * g(MASTER_DB))[int((rail - N0) / 30):], 'the rail alone: mean frequency Hz, first and last 0.3 s': [int(spec(sc, (rail - N0) / FPS + 0.1)['mean']), int(spec(sc, NF / FPS - 0.2)['mean'])]}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest(); json.dump(rep, open('seq2.json', 'w'), indent=1)
for k, v in rep.items(): print(k, ':', v)
