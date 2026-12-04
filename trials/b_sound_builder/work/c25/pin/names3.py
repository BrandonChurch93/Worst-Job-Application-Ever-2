import json, subprocess
T = subprocess.run(['date', '-u', '+%H:%MZ'], capture_output=True, text=True).stdout.strip()
old = json.load(open('pinball-sound-names-2.json'))['sounds']; rows = {s['name']: s for s in old}; order = [s['name'] for s in old]
U = {  # name: (shots or None, hangs_on, state or None)
'roll': (None, 'carried: roll, rail, door (and the cup from launch); his speed', 'MADE, laid on the take in sequence 1'),
'roll-tube': (None, 'carried: in a tube; his speed (coilIn to coilOut; tubeIn to out)', None),
'roll-wire': ('4.1, 4.2, 5.1', 'carried: on the wire; his speed (wireOn, wireOn2)', None),
'air-rush': (None, 'carried: air; his speed', 'MADE, laid on the take in sequence 1'),
'rail-screech': (None, 'chuteRail.1 to houseMouth', None),
'fire-roar': (None, 'from houseKick to out; follows his speed (and the rate in 3.3); its stages are the marks roar-* below; in the flight it falls and rises by his speed alone (T22)', 'MADE in rehearsal, WEAK'),
'coal-crackle': (None, 'from steelHit.3 to click3', None),
'room': ('the whole scene', 's01 to out, dropping out nowhere (mend 6 of 2:07 AM, T22); -60.0 dBFS', 'MADE, laid on the take in sequence 1; marked for the first ear'),
'wind': ('5.2 (the flight)', 'from shot5.2 to hqStrike', None),
'spring-ratchet': (None, 'cupCatch + 3 frames to launch, quickening', 'MADE, laid on the take in sequence 1'),
'spring-wind': (None, 'houseSlam to houseKick; doorLit to click3', 'MADE in rehearsal'),
'reel-tick': (None, 'officeLand to tripleKick, quickening; never more than 12 a second', None),
'door-whirl': (None, 'doorStrike to doorThrow; two knocks a turn (doorTurn1, 2, 3); it rises to the throw and falls away after it', 'MADE, laid on the take in sequence 1'),
'payout': (None, 'windowFirst, falling away from tubeIn', None),
'cup-drop': (None, 'cupCatch', 'MADE, laid on the take in sequence 1'),
'relay-clunk': ('1.1 (four banks), 2.5, 5.1, 5.2', 'lampPlate, lampStreet, lampOffice, lampCorporate; edge2; burstStreet, burstOffice, burstCorporate. NOT at edge1 (T13)', 'MADE, laid on the take in sequence 1'),
'spring-bang': (None, 'launch; one blow', 'MADE, laid on the take in sequence 1'),
'sling-crack': ('1.2, 3.2, 4.2 (two), 4.3', 'sling1 (6 dB under the door-strike); slingHazard; bank.1, bank.2; kickBack', 'MADE, laid on the take in sequence 1'),
'door-strike': (None, 'doorStrike', 'MADE, laid on the take in sequence 1'),
'door-throw': (None, 'doorThrow; the peak of the door', 'MADE, laid on the take in sequence 1'),
'dead-knock': ('1.3', 'tipTouch (the dead left Corporate flipper\'s tip); 6 dB over the bed. NOT at the throw (T13), NOT in 3.3 (R7)', 'MADE, laid on the take in sequence 1'),
'cup-kicker': (None, 'cupHit.1 to cupHit.N; the event\'s id (the cup) picks one of three kickers', None),
'thunder-crack': (None, 'cupHit.N from stormStart, at most six a second', None),
'thunderclap': (None, 'tripleKick', None),
'electric-tick': ('1.1, 2.4', 'the ring\'s start in 1.1: an event of the take that pin_s01 proposes and the pinball builder names (frame 42 stands in), kept 6 frames clear of any ratchet tick (the director, 2:14 AM); ring2-on in 2.4 (pin_s02\'s: tripleKick or try2Pass plus his number); faint. NOT at doorThrow: by measure it cannot be told from the throw', 'MADE, laid on the take in sequence 1'),
'firehouse-slam': (None, 'houseSlam', 'MADE in rehearsal'),
'firehouse-bell': (None, 'houseSlam + 1 and + 7 frames; struck twice, the only bell of the scene', 'MADE in rehearsal'),
'house-thump': (None, 'houseThump.1, houseThump.2', 'MADE in rehearsal'),
'firehouse-bang': (None, 'houseKick', 'MADE in rehearsal'),
'fire-whoomph': (None, 'houseKick; signHit', 'MADE in rehearsal, WEAK'),
'loans-blow': (None, 'loansBlow; duller', 'MADE in rehearsal'),
'click': (None, 'click1; click2; click3. 24 thousandths of a second; every other sound drops under it for those frames; outside the ladder', None),
'flipper-crack': (None, 'click1 + 30 ms; click3 + 30 ms', 'MADE in rehearsal'),
'flipper-rise': (None, 'click2', None), 'fire-jet': (None, 'click3, with the flipper-crack', None), 'sign-blow': (None, 'signHit', None), 'doors-bang': (None, 'houseDoors; once', None),
'launch-clack': (None, 'steelOut.1, steelOut.2, steelOut.3', None), 'steel-on-glass': (None, 'steelHit.1, steelHit.2, steelHit.3; one rhythm, the third the heaviest, nothing after it', None),
'plunk': (None, 'steelDrain.1, steelDrain.2, steelDrain.3', None), 'glass-break': (None, 'coilSmash', None), 'comet-blow': (None, 'hqStrike; the blow of the scene, one blow, the loudest thing in the scene', None),
'door-rattle-torn': (None, 'hqStrike to doorTorn; no knock and no lock', None), 'steel-and-glass': (None, 'doorTorn, hqDoorsIn', None), 'fire-hiss': (None, 'shot5.6: the fire going out', None),
'bowl-roll': (None, 'after out, on the old page\'s frames: he enters the bowl to his rest; two laps, slower each lap (frames from the pinball builder with span 5)', None),
'flop': (None, 'after out: his rest in the bowl (frame from the pinball builder with span 5)', None),
'cooling-ticks': (None, 'after out: from his rest to played 5400; quiet, not silence', None),
'gap-of-air': (None, 'tripleAir to tripleKick; hqAir to hqStrike: six frames', None), 'machine-cut': (None, 'after tripleKick; lampsOut', None),
'roar-duck': (None, 'steelHit.3', None), 'roar-breath': (None, 'click2 to click3', None), 'roar-full': (None, 'click3; s05 (fiercer)', None)}
STRUCK = ['lock-click', 'true-silence', 'roar-return']
out = []
kept_old = []
MADE = {'room': 'code noise in the smoothed colour of the kept room-tone (the kept file itself is not used)'}
for n in order:
    if n in STRUCK: continue
    r = dict(rows[n]); r['made_of'] = MADE.get(n, r['made_of']); sh, ho, st = U.get(n, (None, None, None)); ho = ho or r['hangs_on']; kept_old.append(n) if n not in U else None; r['hangs_on'] = ho; r['shots'] = sh or r['shots']; r['state'] = st or r['state']; out.append(r)
struck = [('lock-click', 'struck by rulings 2, T13: the lock\'s click is dropped from the end of sequence 1 and stood nowhere else'),
 ('true-silence', 'struck by T22 (a): no cut to silence in the flight; the roar falls and rises by his speed alone'),
 ('roar-return', 'struck with it: there is no silence to return from'),
 ('wire-twang', 'struck by the director (lens notes 2, point 14): a twang is a tone'),
 ('slow-bend and fire-low', 'no sound of their own: roll and fire-roar bend on the take\'s rate (R8), in level and colour, frame by frame, with no gliding pitch; the cue file needs no row'),
 ('a stapler, a hum under the blackout, a knock or a lock at the last blow, any bell but the firehouse\'s', 'struck by the director\'s rulings'),
 ('the kept room-tone as a file', 'my own choice, said to the director: it carries seven narrow lines (MEASURED); the floor of room is code noise in its smoothed colour instead')]
json.dump({'note': 'The one list of sound names of the pinball scene, list 3. Kept by /root/b_sound_builder under ruling R5. Events are the pinball builder\'s names (his list 1, camelCase).', 'clock read': T, 'sounds': out, 'struck': [{'name': a, 'why': w} for a, w in struck]}, open('pinball-sound-names-3.json', 'w'), indent=1)
k = lambda kind: sum(r['kind'] == kind for r in out)
o = ['# The pinball scene: the one list of sound names, list 3\n',
 'Kept by the sound helper (/root/b_sound_builder) under the pinball director\'s ruling R5. December 4, 2026, clock read %s. Labels: MEASURED, STATED, UNKNOWN.\n' % T,
 'UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means a file exists and was measured; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git. No voice, no music, no tuned scale, no rising tone, no hum or buzz.\n',
 '## What changed against list 2\n',
 '- Every "hangs on" now gives the PINBALL BUILDER\'S event names (his list 1 of 2:07 AM MT, camelCase, lists as cupHit.1, cuts as shot5.2, borders s01 to s05 and out). No sound name changed.',
 '- STRUCK: lock-click (rulings 2, T13), true-silence and roar-return (T22 a).',
 '- CHANGED USE: room is now the floor under the whole scene at -60.0 dBFS and drops out nowhere; dead-knock sounds only on tipTouch; relay-clunk no longer at edge1; sling-crack no longer in shot 1.4 (cut); electric-tick gains shot 1.1 (T18) and is not laid at doorThrow; door-whirl falls away after the throw (no falling knocks).\n',
 '## How to use it\n',
 '- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event\'s name. I lay the sound from that.',
 '- Three kinds. A SHOT is one sound on one event\'s frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.',
 '- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name.\n',
 '## The list (%d names: %d beds, %d shots, %d marks)\n' % (len(out), k('bed'), k('shot'), k('mark')),
 '| Name | Kind | Shots | Hangs on (the take\'s events) | Made of | State |\n|---|---|---|---|---|---|']
o += ['| %s |' % ' | '.join(r[c] for c in ('name', 'kind', 'shots', 'hangs_on', 'made_of', 'state')) for r in out]
o += ['', '## Struck\n'] + ['- %s: %s.' % s for s in struck]
o += ['', '## Rules that hold for every lay\n',
 '- His roll never breaks off while he rolls (Test A: no 0.3 s under -40 dBFS; Test B: his own sound may not fall by more than 4 dB within 6 frames unless his speed falls, his speed read as the mean of the same two groups of six, T14).',
 '- The click: every other sound drops under it for its frames.',
 '- THE LADDER OF THE BIG BLOWS (the director, 2:14 AM MT, replacing his ladder of 2:11), by THREE-FRAME LEVEL in dBFS: the launch (spring-bang) -19.7, the door-strike -17.2, the door-throw -15.2 (these three MEASURED by planner A on lay 2); then the thunderclap about -13, the firehouse-bang about -11, the comet-blow about -9 and the loudest thing in the scene; the sign-blow, the third steel-on-glass and the coil\'s smash (glass-break) lie between the bang and the comet-blow and none of them over it. The steps are made by length and low body; the master gain is not brought down; peaks are held under -1 dBFS in code. The clicks stand outside it. Whether steps of 2 dB are heard as bigger is UNKNOWN until heard.',
 '- The floor of room lies under everything and drops out nowhere.',
 '- WEAK means: by my own reading of what it is made of, it may not read as the named thing. Glass, thunder, fire and wind are the weak ones; the three breakings are made last.']
open('PINBALL-SOUND-NAMES-3.md', 'w').write('\n'.join(o) + '\n'); print(len(out), 'names;', k('bed'), k('shot'), k('mark'), '; to make', sum(r['state'].startswith('TO MAKE') for r in out))
print('rows kept as in list 2:', kept_old)
