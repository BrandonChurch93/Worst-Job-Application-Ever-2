import json, subprocess, hashlib, os
T = subprocess.run(['date', '-u', '+%H:%MZ'], capture_output=True, text=True).stdout.strip()
old = json.load(open('pinball-sound-names-3.json')); rows = [dict(r) for r in old['sounds']]; S1 = 'MADE, laid on the take in sequence 1 (lay 5, head 763dbe78)'
gone = {'reel-tick': "struck by T23 (the table has dot displays and no score reels): my pick of the two the director gave is to LEAVE IT OUT; v3.1's Heard line of shot 2.1 names kickers, coins and thunder only", 'launch-clack': 'struck by rulings 3, point 10: no launch clacks',
        'bowl-roll': "struck by rulings 3, point 14 b: from today's played 5334 the sound is today's own", 'flop': 'struck with it', 'cooling-ticks': 'struck with it'}
rows = [r for r in rows if r['name'] not in gone]
U = {'spring-ratchet': ('hangs_on', 'cupCatch + 2.5 frames to launch, quickening; its start is moved so that every tick is over 6 frames clear of ringStreet'),
 'relay-clunk': ('hangs_on', 'lampPlate, lampStreet, lampOffice, lampCorporate; edge2; burstOffice, burstCorporate. NOT at edge1 (T13). NOT at burstStreet (rulings 3, point 7: the smash covers it)'),
 'electric-tick': ('hangs_on', "ringStreet in 1.1; in 2.4 try2Pass's own frame (T32). Both behind the switch ringBefore: with it off they are not laid (I send a twin file without them). NONE at tipTouch (rulings 3, points 1 and 2), none at doorThrow"),
 'dead-knock': ('hangs_on', 'tipTouch: the only sound on that event; 8 ms, dry; at least 2 dB under the launch by three-frame level. NOT at the throw (T13), NOT in 3.3 (R7), NOT in 5.4'),
 'door-whirl': ('hangs_on', 'doorStrike to doorThrow, starting on the strike\'s own frame; five knocks in the whirl at one height (two a turn, the sixth is the throw); it falls away after the throw'),
 'gap-of-air': ('hangs_on', 'tripleAir to tripleKick: six frames, the floor of room under it. NOT before the last blow: hqAir is struck (rulings 3, point 6), he goes into the door at full roar'),
 'roll-tube': ('hangs_on', "carried: in a tube; his speed (coilIn to coilOut; tubeIn to out: in 5.6 the tube is today's own outlet pipe, ridden inside, T27)"),
 'cup-kicker': ('hangs_on', 'cupHit.1 (the landing, officeLand) to cupHit.N; the event\'s id (the cup) picks one of three kickers; the landing just under the launch by three-frame level'),
 'coin': ('hangs_on', 'each pop of coins, if the take names them; if it does not, I lay one on every fourth cup blow before stormStart and say so'),
 'thunder-crack': ('hangs_on', 'cup blows from stormStart to tripleAir, no two nearer than 10 frames; the storm\'s loudest three frames stay under the door-throw'),
 'thunderclap': ('hangs_on', 'tripleKick; about -13 dBFS by three-frame level (the ladder)'),
 'rail-screech': ('hangs_on', 'chuteRail.1 to s03 (it ends under the firehouse-slam); rising in level only; as long as the take gives the fall (T32: about 17 frames)'),
 'firehouse-bang': ('hangs_on', 'houseKick; about -11 dBFS by three-frame level; the loudest of the three blows that follow within about 10 frames (houseKick, slingHazard, loansBlow), which get a small ladder of their own'),
 'fire-roar': ('hangs_on', 'from houseKick to out; follows his speed (and the rate in 3.3); its stages are the marks roar-* below; in the flight it falls and rises by his speed alone (T22); it does not thin before hqStrike'),
 'fire-hiss': ('hangs_on', 'shot5.6: the fire going out; it ends before out')}
for r in rows:
    if r['name'] in U: r[U[r['name']][0]] = U[r['name']][1]
    if r['state'].startswith('MADE, laid on the take in sequence 1'): r['state'] = S1 + (r['state'][len('MADE, laid on the take in sequence 1'):])
    if r['name'] in ('cup-kicker', 'coin', 'thunder-crack', 'thunderclap', 'rail-screech', 'gap-of-air', 'machine-cut'): r['state'] = "MADE, rehearsed on the take's targets for sequence 2 (not sent); laid when span 2 comes" + (', WEAK' if 'WEAK' in r['state'] else '')
new = [{'name': 'glass-rattle', 'kind': 'shot', 'shots': '5.6', 'hangs_on': 'shot5.6: the pipe\'s glass as he enters it', 'made_of': 'kept glass sounds, cut short; made with the three breakings, last', 'state': 'TO MAKE, WEAK', 'was': 'v3.1, Heard line of shot 5.6'},
       {'name': 'hand-over', 'kind': 'mark', 'shots': '5.6', 'hangs_on': "out: my last lay ends here and hands over into today's own sound (from played 5334), measured at the join", 'made_of': "NO SOUND of mine after out: no laps' roll, no flop, no cooling ticks over today's frames (rulings 3, point 14 b)", 'state': 'TO MAKE', 'was': 'rulings 3, point 14 b'}]
i = next(k for k, r in enumerate(rows) if r['name'] == 'fire-hiss'); rows = rows[:i + 1] + new[:1] + rows[i + 1:] + new[1:]
struck = [(s['name'], s['why']) for s in old['struck']] + list(gone.items())
json.dump({'note': "The one list of sound names of the pinball scene, list 4. Kept by /root/b_sound_builder under ruling R5. Events are the take's names (head 763dbe78, choreography v3.1).", 'clock read': T, 'sounds': rows, 'struck': [{'name': a, 'why': w} for a, w in struck]}, open('pinball-sound-names-4.json', 'w'), indent=1)
k = lambda kind: sum(r['kind'] == kind for r in rows)
o = ['# The pinball scene: the one list of sound names, list 4\n',
 "Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read %s. Labels: MEASURED, STATED, UNKNOWN.\n" % T,
 'UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means a file exists and was measured; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git. No voice, no music, no tuned scale, no rising tone, no hum or buzz, no twang.\n',
 '## What changed against list 3 (rulings 3 of 2:28 AM MT, T23, T27, T32, choreography v3.1)\n',
 '- STRUCK, five names: reel-tick (T23; my pick is to leave it out), launch-clack (rulings 3, point 10), bowl-roll, flop and cooling-ticks (rulings 3, point 14 b). If your cue file carries one of them, drop the row.',
 "- NEW, two names: glass-rattle (shot 5.6) and the mark hand-over (on out: my last lay ends there, and from played 5334 the sound is today's own).",
 '- THE RING: electric-tick hangs on ringStreet in 1.1 and on the ring\'s lighting in 2.4, both behind the switch ringBefore; none at tipTouch. In 2.4 it sits on the own frame of try2Pass (T32). Every lay that holds one goes out with a twin file without it.',
 '- CHANGED USE: gap-of-air is only tripleAir to tripleKick (hqAir is struck, no thinning before the last blow); relay-clunk is not laid at burstStreet; dead-knock is 8 ms and lies under the launch; the firehouse\'s three blows get a small ladder of their own, the kick the loudest.',
 '- No other name changed.\n',
 '## How to use it\n',
 "- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.",
 "- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.",
 '- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name.\n',
 '## The list (%d names: %d beds, %d shots, %d marks)\n' % (len(rows), k('bed'), k('shot'), k('mark')),
 "| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |\n|---|---|---|---|---|---|"]
o += ['| %s |' % ' | '.join(r[c] for c in ('name', 'kind', 'shots', 'hangs_on', 'made_of', 'state')) for r in rows]
o += ['', '## Struck\n'] + ['- %s: %s.' % s for s in struck]
o += ['', '## Rules that hold for every lay\n',
 '- His roll never breaks off while he rolls (Test A: no 0.3 s under -40 dBFS; Test B: his own sound may not fall by more than 4 dB within 6 frames unless his speed falls; on the whole lay it is read outside the 15 frames after a big blow).',
 '- The click: every other sound drops under it for its frames.',
 "- THE LADDER OF THE BIG BLOWS (the director, 2:14 and 2:19 AM MT), by THREE-FRAME LEVEL in dBFS: the launch (spring-bang) -19.7, the door-strike -16.9, the door-throw -14.9 (these three MEASURED on lay 5 and by planner A); then the thunderclap about -13, the firehouse-bang about -11, the comet-blow about -9 and the loudest thing in the scene; the sign-blow, the third steel-on-glass and the coil's smash (glass-break) lie between the bang and the comet-blow and none of them over it. The steps are made by length and low body; the master gain is not brought down; peaks are held under -1 dBFS in code. The clicks and the dead-knock stand outside it. Whether steps of 2 dB are heard as bigger is UNKNOWN until heard.",
 '- The floor of room (-60.0 dBFS) lies under everything and drops out nowhere.',
 '- WEAK means: by my own reading of what it is made of, it may not read as the named thing. Glass, thunder, fire and wind are the weak ones; the three breakings are made last.']
open('PINBALL-SOUND-NAMES-4.md', 'w').write('\n'.join(o) + '\n'); print(len(rows), 'names;', k('bed'), k('shot'), k('mark'), '; to make', sum(r['state'].startswith('TO MAKE') for r in rows))
for f in ('PINBALL-SOUND-NAMES-4.md', 'pinball-sound-names-4.json'): print(f, os.path.getsize(f), hashlib.sha256(open(f, 'rb').read()).hexdigest())
