import json, subprocess, hashlib, os
T = subprocess.run(['date', '-u', '+%H:%MZ'], capture_output=True, text=True).stdout.strip()
old = json.load(open('pinball-sound-names-4.json')); rows = [dict(r) for r in old['sounds']]
S2 = 'MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list'
U = {
 'sling-crack': {'shots': '1.2, 2.1 and 2.3 (eight), 2.5, 3.2, 4.2 (two), 4.3', 'hangs_on': "sling1 (6 dB under the door-strike); slingOffice.1 to slingOffice.8 (331 to 434; the entry's id, office.sling.left or .right, picks sling.1 or sling.2); slingCrack (458, the right Street slingshot, id street.sling.right; it stands over the lay round it and under the thunderclap); slingHazard; bank.1, bank.2; kickBack"},
 'dead-knock': {'shots': '1.3, 2.4', 'hangs_on': "tipTouch (1.3): the only sound on that event; 8 ms, dry; at least 2 dB under the launch. try2Pass (445, id office.flipper.left) in the second fall: the knock, with the ring's tick on the same frame behind ringBefore. NOT at the throw (T13), NOT in 3.3 (R7), NOT in 5.4"},
 'electric-tick': {'hangs_on': "ringStreet in 1.1; in 2.4 try2Pass's own frame (445; T32). Both behind the switch ringBefore: with it off they are not laid (a twin file without them goes with every lay). NONE in shot 1.3 (rulings 4, O), none at doorThrow"},
 'cup-kicker': {'hangs_on': "cupHit.1 (286, the landing, officeLand) to cupHit.26 (431; gapBatted is that blow); the entry's id (office.bumper.2 or .3) picks the kicker. In the rattle from stormStart (393) to 431 the blows come about 2 frames apart: a kicker sounds only on a blow 4 frames or more after the last one that sounded, because nearer ones would run into one buzz. cupHit.27 (439) is tripleKick's own frame and takes the thunderclap, no kicker of its own", 'state': S2},
 'coin': {'hangs_on': 'the take names no pop of coins. The cups blow only five times before stormStart, so I lay one on each cup blow from cupHit.2 to cupHit.5 (301, 317, 374, 384) and say so in the sheet', 'state': S2},
 'thunder-crack': {'hangs_on': "cup blows from stormStart (393) to tripleAir (434), no two nearer than 10 frames; the storm's loudest three frames stay under the door-throw", 'state': S2 + ', WEAK'},
 'thunderclap': {'hangs_on': 'tripleKick (439); about -13 dBFS by three-frame level (the ladder). try2Pass comes 6 frames after it: the clap stands full for its three frames and is gone one frame before the knock ("then everything cuts off but his roll"); SAID OPENLY, a clap that short is my choice and its rung does not move', 'made_of': 'kept arena-split, bolt-hit, slab-slam, big-fire, doors-slam, slab-drop layered; cut to 5 frames on this take', 'state': S2 + ', WEAK'},
 'rail-screech': {'shots': 'none now', 'hangs_on': 'ONLY on frames where he touches a rail, as the pinball builder tells them, none made up (rulings 4, L). On span 2 he touches no rail and chuteRail.1 is gone (STATED by the pinball builder), so it is laid NOWHERE; the name stays for a later span', 'made_of': 'kept tube-run, the band from 2,500 to 7,000 Hz, level steady, no rising pitch', 'state': 'MADE, laid nowhere, WEAK'},
 'gap-of-air': {'hangs_on': "tripleAir (434) to tripleKick (439): five frames on the take, the floor of room under it. The take's carried says he rolls through them at full speed, so his roll goes on and only the machine's sounds stop. slingOffice.8 falls on tripleAir's own frame and sounds on it. NOT before the last blow: hqAir is struck (rulings 3, point 6)", 'state': S2},
 'machine-cut': {'state': S2},
 'relay-clunk': {'hangs_on': 'lampPlate, lampStreet, lampOffice, lampCorporate; edge2 (447: "another floor down"); burstOffice, burstCorporate. NOT at edge1 (T13). NOT at burstStreet (rulings 3, point 7: the smash covers it)'},
 'firehouse-slam': {'hangs_on': "houseSlam (472, the border s03, id street.firehouse): a blow, the door shuts ON him (T33); it is sequence 3's first sound", 'state': 'MADE in rehearsal; its event is lawful (head b5234ebc)'},
 'air-rush': {'hangs_on': 'carried: air; his speed. On span 2 that is the 7 frames from edge2 (447) to streetLand (452) and round them'}}
for r in rows:
    if r['name'] in U: r.update(U[r['name']])
new = [{'name': 'ricochet-knock', 'kind': 'shot', 'shots': '2.1', 'hangs_on': "ricochet.1 to ricochet.6 (289, 294, 308, 313, 320, 326): the entry's id picks the sound, office.top (the top wall) the dull knock, office.coffee.standup (the standup target) the target's knock; each 2 dB under an early kicker", 'made_of': 'kept drop-target.2 under 3,000 Hz, 70 ms (the wall); kept pin-target, cut to 90 ms (the standup target)', 'state': S2, 'was': 'T33, ricochet.N; new on head b5234ebc'},
       {'name': 'street-landing', 'kind': 'shot', 'shots': '2.5', 'hangs_on': 'streetLand (452, id street.floor): he lands on the Street after the fall over edge2', 'made_of': 'kept ball-drop, its first 0.11 s', 'state': S2, 'was': 'T33, the way; new on head b5234ebc'}]
i = next(k for k, r in enumerate(rows) if r['name'] == 'cup-kicker'); rows = rows[:i + 1] + new[:1] + rows[i + 1:]
i = next(k for k, r in enumerate(rows) if r['name'] == 'thunderclap'); rows = rows[:i + 1] + new[1:] + rows[i + 1:]
nosound = [('wireHop', 469, 'a cue (id highway): the spark and the small hop on the wire. NO SOUND of mine: a twang is forbidden; if a sound is wanted there it is a dry spark tick and the director says so'), ('houseMouth', 471, 'a cue'), ('gapTry', 425, 'a cue'), ('smokeFirst', 379, 'a cue'), ('cupsFast', 369, 'a cue; slingOffice.5 on the same frame sounds'), ('stormStart', 393, 'a mark: thunder-cracks begin'), ('edge2', 447, 'carries the relay-clunk'), ('shot2.1, shot2.4, shot2.5, shot3.1', '', 'names of views, no sound')]
json.dump({'note': "The one list of sound names of the pinball scene, list 5. Kept by /root/b_sound_builder under ruling R5. Events are the take's names: span 1 on head 763dbe78 (lay 5), span 2 lawful on head b5234ebc (take json sha256 89e3d273..., frames csv 74eda92e...); spans 3 to 5 are stand-in targets and nothing is laid on them. Choreography v3.3 and the rulings after it.", 'clock read': T, 'sounds': rows, 'struck': old['struck'], 'names of span 2 with no sound': [{'name': a, 'frame': b, 'why': c} for a, b, c in nosound]}, open('pinball-sound-names-5.json', 'w'), indent=1)
k = lambda kind: sum(r['kind'] == kind for r in rows)
o = ['# The pinball scene: the one list of sound names, list 5\n',
 "Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read %s. Labels: MEASURED, STATED, UNKNOWN.\n" % T,
 'UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means the sound exists in code and was measured in a lay or a rehearsal; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git. No voice, no music, no tuned scale, no rising tone, no hum or buzz, no twang.\n',
 '## What changed against list 4 (span 2 lawful on head b5234ebc, STATED by the pinball builder at 3:06 AM MT; T33; rulings 4; choreography v3.3)\n',
 '- Span 2 is not laid at this clock; its lay follows this list, and sequences 3 to 5 are laid again on the one clock (targets past 472) by the lead\'s word of 3:10 AM MT (STATED by the director).',
 '- NEW, two names: ricochet-knock (ricochet.1 to ricochet.6; the id picks wall or standup target) and street-landing (streetLand).',
 "- NEW USES: sling-crack also on slingOffice.1 to slingOffice.8 and on slingCrack (the right Street slingshot); dead-knock also on try2Pass (the left dead Office flipper's tip), with the ring's tick on that frame behind ringBefore.",
 '- rail-screech is laid NOWHERE now: he touches no rail in the second fall and chuteRail.1 is gone (rulings 4, L: only on frames told, none made up). The name stays.',
 '- THE CUPS: 27 cup blows; in the rattle from 393 to 431 they come about 2 frames apart, and a kicker sounds only on blows 4 frames or more apart. cupHit.27 on tripleKick takes the thunderclap.',
 '- THE CLAP: try2Pass is 6 frames after tripleKick, so the thunderclap is 5 frames long (full for three, gone one frame before the knock). Its rung, about -13 dBFS, does not move.',
 "- THE GAP: tripleAir to tripleKick is five frames on the take, and the take says he rolls through them; his roll goes on, the machine's sounds stop.",
 '- NO SOUND, said openly: wireHop (469, the hop on the wire) has none of mine, because a twang is forbidden; a dry spark tick can be laid there if the director says so.',
 '- No name is struck. No other name changed. Spans 3 to 5 are stand-in targets on the one clock (s03 472, s04 608, s05 888, out 1046), not lawful.\n',
 '## How to use it\n',
 "- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.",
 "- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.",
 "- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name, with its kind and the layout's id.\n",
 '## The list (%d names: %d beds, %d shots, %d marks)\n' % (len(rows), k('bed'), k('shot'), k('mark')),
 "| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |\n|---|---|---|---|---|---|"]
o += ['| %s |' % ' | '.join(r[c] for c in ('name', 'kind', 'shots', 'hangs_on', 'made_of', 'state')) for r in rows]
o += ['', '## Names of span 2 that carry no sound of their own\n'] + ['- %s%s: %s.' % (a, ' (%s)' % b if b else '', c) for a, b, c in nosound]
o += ['', '## Struck (unchanged since list 4)\n'] + ['- %s: %s.' % (s['name'], s['why']) for s in old['struck']]
old_md = open('PINBALL-SOUND-NAMES-4.md').read(); i = old_md.index('## Rules that hold for every lay'); o += ['', old_md[i:].rstrip()]
open('PINBALL-SOUND-NAMES-5.md', 'w').write('\n'.join(o) + '\n'); print(len(rows), 'names;', k('bed'), k('shot'), k('mark'), '; to make', sum(r['state'].startswith('TO MAKE') for r in rows))
for f in ('PINBALL-SOUND-NAMES-5.md', 'pinball-sound-names-5.json'): print(f, os.path.getsize(f), hashlib.sha256(open(f, 'rb').read()).hexdigest())
