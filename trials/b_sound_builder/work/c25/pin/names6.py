import json, subprocess, hashlib, os
T = subprocess.run(['date', '-u', '+%H:%MZ'], capture_output=True, text=True).stdout.strip()
old = json.load(open('pinball-sound-names-5.json')); rows = [dict(r) for r in old['sounds']]
L2 = 'MADE, laid on the take in sequence 2 (lay 2, head b5234ebc)'; LT = "MADE, laid on the one clock's targets in sequence %s (lay 2; no take there yet, not lawful)"
S3 = ['firehouse-slam', 'firehouse-bell', 'house-thump', 'firehouse-bang', 'fire-whoomph', 'loans-blow', 'click', 'flipper-crack', 'spring-wind', 'fire-roar']
S4 = ['roll-wire', 'roll-tube', 'sign-blow', 'doors-bang', 'steel-on-glass', 'plunk', 'flipper-rise', 'fire-jet', 'coal-crackle', 'roar-duck', 'roar-breath', 'roar-full']
S5 = ['glass-break', 'comet-blow', 'door-rattle-torn', 'steel-and-glass', 'fire-hiss', 'glass-rattle', 'payout', 'wind', 'hand-over']
for r in rows:
    weak = ', WEAK' if 'WEAK' in r['state'] else ''
    if 'span 2' in r['state']: r['state'] = L2 + weak
    for names, q in ((S3, '3'), (S4, '4'), (S5, '5')):
        if r['name'] in names: r['state'] = LT % q + weak
U = {
 'street-landing': {'shots': '2.5, 3.3, 5.3', 'hangs_on': "streetLand (452, id street.floor): he lands on the Street after the fall over edge2, a blow of weight, its three frames -18.5 dBFS (the director's word of 3:21 AM MT); try3Land (T40: he lands on the right Street flipper, which sags); carpetLand (5.3, on the one clock, a stand-in)", 'made_of': 'kept ball-drop, its first 0.11 s, with the low thump of the kept stamp (under 260 Hz, 0.09 s)'},
 'plunk': {'hangs_on': 'steelDrain.1, steelDrain.2, steelDrain.3: THREE, one stroke each', 'made_of': 'the first 60 ms of kept firehouse-take (one stroke; a longer cut holds a second stroke at 70 ms, which made six in lay 1)'},
 'click': {'hangs_on': "click1; click2; click3. 24 thousandths of a second; every other sound drops under it for those frames; outside the ladder. AIM (the director's word of 3:21 AM MT, not a pass): each click stands 6 dB over the 24 ms before it, or 6 dB under the loudest 10 ms of the 100 ms after it, the higher; whether it is heard apart is for the first ear"},
 'flipper-crack': {'hangs_on': 'click1 + 30 ms; click3 + 30 ms; laid 4 dB lower from lay 2 on, so that it does not swallow the click'},
 'house-thump': {'hangs_on': "houseThump.1, houseThump.2: they RISE toward the kick (the director's word of 3:21 AM MT: the house winds up), under the slam and the bang; the three frames before the kick dip, a breath before the bang (kept by the director's word of 3:29 AM MT)"},
 'firehouse-bang': {'hangs_on': 'houseKick; about -11 dBFS by three-frame level. T40: the three blows are now the kick (with Student Loans on its own frame), the right slingshot (about 13.5 frames on) and the top wall (about 9 frames after that); the kick is the loudest, each of the other two a step under the one before'},
 'loans-blow': {'hangs_on': "loansBlow: T40 puts it on houseKick's own frame, under the bang (4 dB under it by gain); on the one clock's lay 2 it still lies 10 frames after the kick"},
 'ricochet-knock': {'shots': '2.1, 3.2', 'hangs_on': "ricochet.1 to ricochet.6 (289, 294, 308, 313, 320, 326): the entry's id picks the sound, office.top (the top wall) the dull knock, office.coffee.standup (the standup target) the target's knock; each 2 dB under an early kicker. T40: the Street's top wall after the right slingshot (the dull knock); the slowing begins on that blow"},
 'sling-crack': {'hangs_on': "sling1 (6 dB under the door-strike); slingOffice.1 to slingOffice.8 (331 to 434; the entry's id, office.sling.left or .right, picks sling.1 or sling.2; held at one level, median -21.7 dBFS); slingCrack (458, the right Street slingshot); slingHazard (T40: the right Street slingshot kicks him straight up the page, about 13.5 frames after the kick); bank.1, bank.2; kickBack"},
 'fire-roar': {'hangs_on': 'from houseKick to out; follows his speed (and the rate in 3.3: T40, the slowing begins on the top wall\'s blow; rulings 4 G is struck for this); while the film is slowed his own sound is held over -40 dBFS (Test A); its stages are the marks roar-* below'}}
for r in rows:
    if r['name'] in U: r.update(U[r['name']])
new = {'name': 'spark-tick', 'kind': 'shot', 'shots': '2.5', 'hangs_on': "wireHop (469): the spark there is seen (T33; the director's YES of 3:11 AM MT). Small: 2 dB under the ring's tick. NOT behind ringBefore, it lies in both files. No twang", 'made_of': 'the first 20 ms of kept flasher', 'state': L2, 'was': 'new in list 6'}
i = next(k for k, r in enumerate(rows) if r['name'] == 'electric-tick'); rows = rows[:i + 1] + [new] + rows[i + 1:]
nosound = [('houseMouth', 471, 'a cue; no sound'), ('gapTry', 425, 'a cue'), ('smokeFirst', 379, 'a cue'), ('cupsFast', 369, 'a cue; slingOffice.5 on the same frame sounds'), ('stormStart', 393, 'a mark: thunder-cracks begin'), ('edge2', 447, 'carries the relay-clunk'), ('slowBegin, slowFull, slowEnd', '', 'the film\'s rate; his own sound follows it, no sound of their own'), ('steelOut.1 to .3, catchHeld, hqAir, windowsRoof, pipeIn, burstStreet', '', 'on the one clock; no sound of their own (burstStreet by rulings 3: the smash covers it)'), ('every shotN.N and sNN', '', 'names of views and borders, no sound')]
json.dump({'note': "The one list of sound names of the pinball scene, list 6. Kept by /root/b_sound_builder under ruling R5. Events are the take's names: span 1 on head 763dbe78 (lay 5), span 2 lawful on head b5234ebc (lay 2); spans 3 to 5 are laid on the one clock's targets (wip/scene-pinball e218ee79: s03 472, s04 608, s05 888, out 1046), not on a take. Choreography v3.3 and the rulings to T40.", 'clock read': T, 'sounds': rows, 'struck': old['struck'], 'names with no sound of their own': [{'name': a, 'frame': b, 'why': c} for a, b, c in nosound]}, open('pinball-sound-names-6.json', 'w'), indent=1)
k = lambda kind: sum(r['kind'] == kind for r in rows)
o = ['# The pinball scene: the one list of sound names, list 6\n',
 "Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read %s. Labels: MEASURED, STATED, UNKNOWN.\n" % T,
 'UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means the sound exists in code and was measured in a lay; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git. No voice, no music, no tuned scale, no rising tone, no hum or buzz, no twang.\n',
 '## What changed against list 5\n',
 '- ALL FIVE SEQUENCES ARE LAID (STATED; the files went out at 3:27 AM MT): sequence 1 lay 5 and sequence 2 lay 2 on the take; sequences 3 to 5 lay 2 on the one clock\'s targets, with speeds I made up, because there is no take past frame 471. No name is left "TO MAKE". Every name of sequences 3 to 5 is laid again when its span is lawful.',
 "- NEW, one name: spark-tick on wireHop (469), by the director's YES of 3:11 AM MT. It is not behind ringBefore.",
 "- THE DIRECTOR'S MENDS OF 3:21 AM MT are in the names: street-landing has a blow of weight; house-thump rises toward the kick; the click has an aim over the sound before it and the flipper-crack is laid 4 dB lower; plunk is three single strokes; the joins between the files are clean (a file is carried on for 5 ms into the next and let down; no blow touched).",
 '- T40 (3:23 AM MT) is in the names but NOT YET IN A LAY SENT: loans-blow on the kick\'s own frame; sling-crack on slingHazard about 13.5 frames after the kick; ricochet-knock on the Street\'s top wall; street-landing on try3Land; the slowing from the top wall\'s blow. The code reads them by name: the first name after the kick that holds "sling", the first that holds "wall", the one that holds "loans", the first that ends in "Land". Sequence 3 is laid on it when the pinball builder\'s span 3 names are up.',
 '- street-landing now also hangs on try3Land and carpetLand; ricochet-knock also on the Street\'s top wall. No name is struck.\n',
 '## How to use it\n',
 "- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.",
 "- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.",
 "- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name, with its kind and the layout's id.\n",
 '## The list (%d names: %d beds, %d shots, %d marks)\n' % (len(rows), k('bed'), k('shot'), k('mark')),
 "| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |\n|---|---|---|---|---|---|"]
o += ['| %s |' % ' | '.join(r[c] for c in ('name', 'kind', 'shots', 'hangs_on', 'made_of', 'state')) for r in rows]
o += ['', '## Names that carry no sound of their own\n'] + ['- %s%s: %s.' % (a, ' (%s)' % b if b else '', c) for a, b, c in nosound]
o += ['', '## Struck (unchanged since list 4)\n'] + ['- %s: %s.' % (s['name'], s['why']) for s in old['struck']]
old_md = open('PINBALL-SOUND-NAMES-5.md').read(); i = old_md.index('## Rules that hold for every lay'); o += ['', old_md[i:].rstrip()]
open('PINBALL-SOUND-NAMES-6.md', 'w').write('\n'.join(o) + '\n'); print(len(rows), 'names;', k('bed'), k('shot'), k('mark'), '; to make', [r['name'] for r in rows if 'TO MAKE' in r['state'] or 'rehearsal' in r['state']])
for f in ('PINBALL-SOUND-NAMES-6.md', 'pinball-sound-names-6.json'): print(f, os.path.getsize(f), hashlib.sha256(open(f, 'rb').read()).hexdigest())
