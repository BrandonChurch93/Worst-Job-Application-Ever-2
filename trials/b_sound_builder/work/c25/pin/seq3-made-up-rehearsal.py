import sys, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
TAKE = sys.argv[1]; FR = TAKE + '/pinball-take-frames.csv'; NM = TAKE + '/pinball-take-names.json'; tk = json.load(open(NM)); tk = {e['name']: int(e['n']) for e in tk}
MAP = {'slam': 'firehouseSlam', 'thump1': 'firehouseThump1', 'thump2': 'firehouseThump2', 'bang': 'firehouseKick', 'sling': 'slingHazard', 'loans': 'loansBlow', 'slow0': 'slowBegin', 'slow1': 'slowFull', 'land': 'flipperLand3', 'click': 'click1', 'end': 'seq4'}
ev = {k: tk[v] for k, v in MAP.items()}; N0 = ev['slam']; NF = ev['end'] - N0; N = NF * SPF; speed, state, rate, _ = read_take(FR, NM, N0, N0 + NF); fire = np.array([n + N0 >= ev['bang'] for n in range(NF)], float)
label = ('MADE-UP-table' if 'made' in TAKE else 'take-' + hashlib.sha256(open(FR, 'rb').read()).hexdigest()[:8]); L = lambda n: F(n - N0)
rolling = [1.0 if s in ('rail', 'roll', 'door') else 0.0 for s in state]; air = [1.0 if s == 'air' else 0.0 for s in state]
cs, off = bend(speed, rate); rl, ar, _ = roll(cs, rolling, air, seed=1206, lvl_off=off)
csf, offf = bend(speed, rate, 2.0); fr, _ = fire_roar(speed * 0 + csf, fire, lvl_off=offf)
sh = np.zeros(N)
put(sh, load('doors-slam'), L(ev['slam']), g(2)); bell = load('pin-bell')
for q in (1, 7): put(sh, bell, L(ev['slam'] + q), g(3))
th = layer([('stamp', 0, 500), ('slab-drop.1', -2, 300), ('slab-slam', -6, 200)], 0.3)
for k in ('thump1', 'thump2'): put(sh, th, L(ev[k]), g(6))
bang = layer([('slab-slam', 4, None), ('doors-slam', 5, None), ('pin-kick', 2, None), ('slab-drop.2', 3, None), ('healthbar-drop', -4, 1200)], 0.7, 0.3); put(sh, bang, L(ev['bang']), g(4.5))
wm = filt(load('big-fire'), 'lowpass', 700); rng = np.random.default_rng(9); nz = filt(rng.standard_normal(int(0.6 * SR)), 'bandpass', [120, 1400]); nz /= rms(nz); x = np.arange(len(nz)) / SR
wh = np.zeros(int(0.8 * SR)); wh[:len(wm[:len(wh)])] += wm[:len(wh)] * g(0); wh[:len(nz)] += nz * g(-20) * np.minimum(1, x / 0.05) * np.exp(-x / 0.18); put(sh, fade(wh, 0.002, 0.2), L(ev['bang']) + int(0.02 * SR), g(1))
put(sh, load('sling.2'), L(ev['sling']), g(5.3)); put(sh, layer([('slab-drop.3', 0, 700), ('stamp', -3, 600)], 0.4, 0.15), L(ev['loans']), g(5))
put(sh, load('flipper.1'), L(ev['click']) + int(0.03 * SR), g(4))
wind = wind_ticks(N, 2, ev['bang'] - N0 - 1)
stems = {'roll': rl, 'air': ar, 'fire-roar': fr, 'shots': sh, 'spring-wind': wind}; others = sum(stems.values()); others = duck_for_click(others, ev['click'] - N0)
ck = np.zeros(N); put(ck, the_click(), L(ev['click']), g(9.5 - 6.0)); mix = (others + ck) * g(MASTER_DB); own = duck_for_click(rl + ar + fr, ev['click'] - N0) * g(MASTER_DB)
name = 'PINBALL-SEQ-3_n%d-to-%d_UNHEARD-by-any-person_%s' % (N0, N0 + NF - 1, label); sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
hs = lambda x: [round(float(10 * np.log10((x[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, NF / FPS - 0.25, 0.5)]
BIG = sorted(ev[k] - N0 for k in ('slam', 'thump1', 'thump2', 'bang', 'sling', 'loans', 'click')); c0 = L(ev['click']); w24 = int(0.024 * SR)
db = lambda x: round(float(10 * np.log10((x ** 2).mean() + 1e-12)), 1); kb = ev['bang'] - N0; s0 = ev['slow0'] - N0; s1 = ev['slow1'] - N0; ck_ = ev['click'] - N0
rep = {'file': name + '.wav', 'frames': [N0, N0 + NF - 1], 'events': ev, 'master gain dB': MASTER_DB, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'bend dB for each tenth of rate': BEND_DB_PER_DECADE,
 'TEST A from the bang to the slowing: holes of 0.3 s under -40 dBFS': test_a(mix, kb / FPS, s0 / FPS), 'TEST A from the click to the end': test_a(mix, ck_ / FPS, NF / FPS),
 'TEST B, his own sound (roll, air, roar), speed read as speed times rate': [[a + N0, b + N0, d] for a, b, d in test_b(own, speed * rate, kb + 6)], 'TEST B, the whole lay outside 15 frames after a blow': [[a + N0, b + N0, d] for a, b, d in test_b(mix, speed * rate, kb + 6, blows=BIG)],
 'blows, loudest 10 ms [and 50 ms] dBFS': {k: blow(mix, ev[k] - N0) for k in ('slam', 'thump1', 'thump2', 'bang', 'sling', 'loans')}, 'the bell alone, loudest 10 ms dBFS': round(float(r10(bell * g(3) * g(MASTER_DB)).max()), 1),
 'the click: its 24 ms dBFS, every other sound in those 24 ms, every other sound in the 24 ms before': [db(ck[c0:c0 + w24] * g(MASTER_DB)), db(others[c0:c0 + w24] * g(MASTER_DB)), db(others[c0 - w24 - 96:c0 - 96] * g(MASTER_DB))], 'flipper-crack loudest 10 ms dBFS': blow(mix, ck_ + 2)[0],
 'the whole lay by half second': hs(mix), 'his own sound by half second': hs(own), 'speed times rate at the middle of those': [round(float((speed * rate)[min(int(a * 60) + 15, NF - 1)]), 2) for a in np.arange(0, NF / FPS - 0.25, 0.5)],
 'the slowing, his own sound by groups of 6 frames from slow-begin less 12': [round(float(v), 1) for v in L6(own)[s0 - 12:ck_ - 5:6]], 'rate at those': [round(float(rate[n]), 2) for n in range(s0 - 12, ck_ - 5, 6)],
 'fire-roar alone: mean frequency Hz at full speed, at the slowed stretch, after the click': [int(spec(fr, (kb + 20) / FPS)['mean']), int(spec(fr, (s1 + 12) / FPS)['mean']), int(spec(fr, (ck_ + 6) / FPS)['mean'])],
 'roll alone: mean frequency Hz at full speed, in the slowed stretch, after the click': [int(spec(rl, (kb + 20) / FPS)['mean']), int(spec(rl, (s1 + 12) / FPS)['mean']), int(spec(rl, (ck_ + 6) / FPS)['mean'])],
 'the house: 10 ms windows from the slam to the bang plus 6 frames, dBFS': [round(float(v), 1) for v in r10(mix)[:(kb + 6) * 5 // 3]], 'stems peak dBFS': {k: round(float(20 * np.log10(np.abs(v).max() * g(MASTER_DB) + 1e-12)), 1) for k, v in stems.items()}}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest(); json.dump(rep, open('seq3.json', 'w'), indent=1)
for k, v in rep.items(): print(k, ':', v)
