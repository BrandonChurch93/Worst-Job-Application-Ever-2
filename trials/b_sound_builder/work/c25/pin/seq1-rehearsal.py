import sys, csv, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
NF = 480; N = NF * SPF
TABLE = sys.argv[1] if len(sys.argv) > 1 else None
if TABLE is None:
    # made-up table after the v2 choreography; the pinball builder's take replaces it
    speed = np.zeros(NF); state = ['cup'] * NF
    for n in range(NF):
        if n < 10: speed[n] = 6 - 0.6 * n; state[n] = 'air'
        elif n < 150: speed[n] = 0; state[n] = 'cup'
        elif n < 154: speed[n] = 10 * (n - 149) / 4; state[n] = 'rolling'
        elif n < 300: speed[n] = 10 - (n - 154) / 146; state[n] = 'rolling'
        elif n < 330: speed[n] = 9 - (n - 300) / 30; state[n] = 'rolling'
        elif n < 360: speed[n] = 8; state[n] = 'door'
        elif n < 450: speed[n] = 8 + (n - 360) / 90; state[n] = 'rolling'
        else: speed[n] = 9 + 0.5 * (n - 450) / 30; state[n] = 'air'
    ev = {'cup': 9, 'bank1': 30, 'bank2': 60, 'bank3': 90, 'bank4': 120, 'launch': 150, 'sling': 300, 'strike': 330, 'throw': 360, 'cut': 375, 'sling2': 405, 'dead-flipper': 435, 'edge': 450}
    turns = [12, 10, 8]; label = 'MADE-UP-table'
    open('seq1-made-up-table.csv', 'w').write('n,speed,state,event\n' + ''.join('%d,%.3f,%s,%s\n' % (n, speed[n], state[n], ' '.join(k for k, v in ev.items() if v == n)) for n in range(NF)))
else:
    rows = list(csv.DictReader(open(TABLE))); speed = np.array([float(r['speed']) for r in rows[:NF]]); state = [r['state'] for r in rows[:NF]]
    ev = {k: int(r['n']) for r in rows[:NF] for k in r.get('event', '').split() if k}; turns = [12, 10, 8]; label = 'builders-table'
rolling = [1.0 if s in ('rolling', 'door') else 0.0 for s in state]; air = [1.0 if s == 'air' else 0.0 for s in state]
rl, ar, rinfo = roll(speed, rolling, air)
rat, rt = ratchet(N, 12, ev['launch'])
clunks = np.zeros(N); rc = relay_clunk()
for k in ('bank1', 'bank2', 'bank3', 'bank4'): put(clunks, rc, F(ev[k]), g(-2))
put(clunks, rc, F(ev['edge']), g(-1))
blows = np.zeros(N)
put(blows, load('ball-drop'), F(ev['cup']), g(-8))
put(blows, load('plunger'), F(ev['launch']) - int(0.008 * SR), g(6)); put(blows, load('pin-kick'), F(ev['launch']), g(2))
put(blows, load('sling.1'), F(ev['sling']), g(5.3)); put(blows, load('sling.2'), F(ev['sling2']), g(5.3))
put(blows, dry_knock(), F(ev['dead-flipper']), g(2)); put(blows, load('ball-drop'), F(ev['dead-flipper']), g(-6))
dr, dinfo = door(N, ev['strike'], turns, tail_frames=ev['cut'] - ev['throw'])
no = np.zeros(N); put(no, dry_knock(), F(ev['throw']) + int(0.012 * SR), g(1)); put(no, lock_click(), F(ev['throw'] + 5), g(4))
stems = {'roll': rl, 'air': ar, 'ratchet': rat, 'relay clunks': clunks, 'blows': blows, 'door': dr, 'knock and lock': no}
mix = sum(stems.values()); trim = g(MASTER_DB); mix = mix * trim
name = 'PINBALL-SEQ-1_n0-to-479_UNHEARD-by-any-person_%s' % label
sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
L = ev['launch']; ball = (rl + ar) * trim; BIG = sorted(ev[k] for k in ('launch', 'sling', 'strike', 'throw', 'sling2', 'dead-flipper', 'edge') if k in ev)
T10 = np.round(np.arange(L / FPS + 0.1, NF / FPS - 0.05, 0.1), 1); sr_ = [spec(rl, a) for a in T10]
rep = {'file': name + '.wav', 'frames': NF, 'seconds': NF / FPS, 'master gain dB': MASTER_DB, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'trim dB': round(float(20 * np.log10(trim)), 2), 'events (frame)': ev, 'ratchet ticks (frame)': rt, 'door': dinfo, 'roll': rinfo,
 'TEST A: holes of 0.3 s or more under -40 dBFS from the launch': test_a(mix, L / FPS, NF / FPS), 'lowest 10 ms window from the launch, dBFS': round(float(r10(mix)[L * SPF // 480:].min()), 1),
 'TEST B, the ball alone (roll and air), every frame [first frame, last frame, largest fall dB]': test_b(ball, speed, L), 'TEST B, the whole lay outside the 15 frames after a big blow': test_b(mix, speed, L, blows=BIG), 'big blows (frame)': BIG, 'TEST B, the whole lay, every frame (for the record, not a rule)': test_b(mix, speed, L),
 'the 0.2 s after the launch by 10 ms window, dBFS': [round(float(v), 1) for v in r10(mix)[L * SPF // 480:L * SPF // 480 + 20]],
 'blows [loudest 10 ms window, loudest 50 ms window] dBFS': {k: blow(mix, ev[k]) for k in ('bank1', 'bank4', 'launch', 'sling', 'strike', 'throw', 'sling2', 'dead-flipper', 'edge')},
 'the whole lay by half second, dBFS': [round(float(10 * np.log10((mix[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, NF / FPS, 0.5)],
 'roll and air alone by half second, dBFS': [round(float(10 * np.log10((ball[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, NF / FPS, 0.5)],
 'speed at the middle of those half seconds': [round(float(speed[min(int(a * 60) + 15, NF - 1)]), 2) for a in np.arange(0, NF / FPS, 0.5)],
 'the roll alone by tenth from the launch: mean frequency Hz': [int(round(v['mean'], -1)) for v in sr_], 'speed at those tenths': [round(float(speed[min(int(a * 60) + 3, NF - 1)]), 1) for a in T10],
 'the whole lay by frame group of 6 from the strike, dBFS': [round(float(v), 1) for v in L6(mix)[ev['strike']:ev['throw'] + 31:6]]}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest()
json.dump(rep, open('seq1.json', 'w'), indent=1)
for k, v in rep.items(): print(k, ':', v)
