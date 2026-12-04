import sys, csv, json, hashlib, numpy as np, soundfile as sf
from pinlib import *
TAKE = sys.argv[1]; FR = TAKE + '/pinball-take-frames.csv'; NM = TAKE + '/pinball-take-names.json'
NF = 288; N = NF * SPF; speed, state, rate, tk = read_take(FR, NM, 0, NF)
MAP = {'cup': 'cupCatch', 'bank1': 'lampPlate', 'bank2': 'lampStreet', 'bank3': 'lampOffice', 'bank4': 'lampCorporate', 'launch': 'launch', 'sling': 'sling1', 'strike': 'doorStrike', 'throw': 'doorThrow', 'cut': 'shot1.4', 'dead-flipper': 'try1Land', 'edge': 'edge1'}
ev = {k: tk[v] for k, v in MAP.items()}; turns = [tk['doorTurn1'] - tk['doorStrike'], tk['doorTurn2'] - tk['doorTurn1'], tk['doorTurn3'] - tk['doorTurn2']]; assert turns == [12, 10, 8], turns
label = 'take-' + hashlib.sha256(open(FR, 'rb').read()).hexdigest()[:8]
rolling = [1.0 if s in ('rail', 'roll', 'door') or (s == 'cup' and n >= ev['launch']) else 0.0 for n, s in enumerate(state)]; air = [1.0 if s == 'air' else 0.0 for s in state]
rl, ar, rinfo = roll(speed, rolling, air)
rat, rt = ratchet(N, ev['cup'] + 3, ev['launch'])
clunks = np.zeros(N); rc = relay_clunk()
for k in ('bank1', 'bank2', 'bank3', 'bank4'): put(clunks, rc, F(ev[k]), g(-2))
put(clunks, rc, F(ev['edge']), g(-1))
blows = np.zeros(N)
put(blows, load('ball-drop'), F(ev['cup']), g(-8))
put(blows, load('plunger'), F(ev['launch']) - int(0.008 * SR), g(6)); put(blows, load('pin-kick'), F(ev['launch']), g(2))
put(blows, load('sling.1'), F(ev['sling']), g(5.3))
put(blows, dry_knock(), F(ev['dead-flipper']), g(2)); put(blows, load('ball-drop'), F(ev['dead-flipper']), g(-6))
dr, dinfo = door(N, ev['strike'], turns, tail_frames=NF - ev['throw'], throw=ev['throw'])
no = np.zeros(N); put(no, dry_knock(), F(ev['throw']) + int(0.012 * SR), g(1)); put(no, lock_click(), F(ev['throw'] + 5), g(4))
stems = {'roll': rl, 'air': ar, 'ratchet': rat, 'relay clunks': clunks, 'blows': blows, 'door': dr, 'knock and lock': no}
mix = sum(stems.values()); trim = g(MASTER_DB); mix = mix * trim
name = 'PINBALL-SEQ-1_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_%s' % label
sf.write(name + '.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
L = ev['launch']; ball = (rl + ar) * trim; BIG = sorted(ev[k] for k in ('launch', 'sling', 'strike', 'throw', 'dead-flipper', 'edge') if k in ev)
T10 = np.round(np.arange(L / FPS + 0.1, NF / FPS - 0.05, 0.1), 1); sr_ = [spec(rl, a) for a in T10]
rep = {'file': name + '.wav', 'frames': NF, 'seconds': NF / FPS, 'master gain dB': MASTER_DB, 'peak dBFS': round(float(20 * np.log10(np.abs(mix).max())), 2), 'trim dB': round(float(20 * np.log10(trim)), 2), 'events (frame)': ev, 'ratchet ticks (frame)': rt, 'door': dinfo, 'roll': rinfo,
 'TEST A: holes of 0.3 s or more under -40 dBFS from the launch': test_a(mix, L / FPS, NF / FPS), 'lowest 10 ms window from the launch, dBFS': round(float(r10(mix)[L * SPF // 480:].min()), 1),
 'TEST B, the ball alone (roll and air), every frame [first frame, last frame, largest fall dB]': test_b(ball, speed, L), 'TEST B, the whole lay outside the 15 frames after a big blow': test_b(mix, speed, L, blows=BIG), 'TEST B, the ball alone, as I ran it before today (speed read at one frame, not over the six)': test_b(ball, speed, L, one_frame=True), 'big blows (frame)': BIG, 'TEST B, the whole lay, every frame (for the record, not a rule)': test_b(mix, speed, L),
 'the 0.2 s after the launch by 10 ms window, dBFS': [round(float(v), 1) for v in r10(mix)[L * SPF // 480:L * SPF // 480 + 20]],
 'blows [loudest 10 ms window, loudest 50 ms window] dBFS': {k: blow(mix, ev[k]) for k in ('cup', 'bank1', 'bank4', 'launch', 'sling', 'strike', 'throw', 'dead-flipper', 'edge')},
 'the whole lay by half second, dBFS': [round(float(10 * np.log10((mix[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, NF / FPS, 0.5)],
 'roll and air alone by half second, dBFS': [round(float(10 * np.log10((ball[int(a * SR):int((a + 0.5) * SR)] ** 2).mean() + 1e-12)), 1) for a in np.arange(0, NF / FPS, 0.5)],
 'speed at the middle of those half seconds': [round(float(speed[min(int(a * 60) + 15, NF - 1)]), 2) for a in np.arange(0, NF / FPS, 0.5)],
 'the roll alone by tenth from the launch: mean frequency Hz': [int(round(v['mean'], -1)) for v in sr_], 'his mean speed in those tenths': [round(float(speed[int(round(a * 60)):int(round(a * 60)) + 6].mean()), 1) for a in T10],
 'the ball alone by frame group of 6 from frame 230, dBFS': [round(float(v), 1) for v in L6(ball)[230:NF - 5:6]], 'his mean speed in those groups': [round(float(speed[n:n + 6].mean()), 2) for n in range(230, NF - 5, 6)], 'the whole lay by frame group of 6 from the strike, dBFS': [round(float(v), 1) for v in L6(mix)[ev['strike']:NF - 5:6]],
 'the last 15 frames by 10 ms window, dBFS': [round(float(v), 1) for v in r10(mix)[(NF - 15) * 5 // 3:]], 'the take: carried by run [state, first frame, last frame]': [[state[a], a, b] for a, b in zip([0] + [i for i in range(1, NF) if state[i] != state[i - 1]], [i - 1 for i in range(1, NF) if state[i] != state[i - 1]] + [NF - 1])],
 'his speed (0 to 10) at the feed tube, the cup, the launch frames, the lane\'s end, before and after the strike, the throw, the last frame': [round(float(speed[i]), 2) for i in (0, 13, 14, 149, 150, 151, 152, 153, 230, 242, 243, 276, 287)], 'stems peak dBFS after the master gain': {k: round(float(20 * np.log10(np.abs(v).max() * trim + 1e-12)), 1) for k, v in stems.items()}}
rep['sha256'] = hashlib.sha256(open(name + '.wav', 'rb').read()).hexdigest()
json.dump(rep, open('seq1.json', 'w'), indent=1)
for k, v in rep.items(): print(k, ':', v)
