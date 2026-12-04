import json, subprocess, hashlib, os
T = subprocess.run(['date', '-u', '+%H:%MZ'], capture_output=True, text=True).stdout.strip()
old = json.load(open('pinball-sound-names-6.json')); rows = [dict(r) for r in old['sounds']]
ST = {'2': 'MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d)', '3': 'MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d)', '4': "MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful)", '5': "MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful)"}
for r in rows:
    weak = ', WEAK' if 'WEAK' in r['state'] else ''
    for q in '2345':
        if 'in sequence %s ' % q in r['state']: r['state'] = ST[q] + weak
U = {
 'firehouse-slam': {'shots': '3.1, 3.2', 'hangs_on': "houseSlam (472, the border s03): the leaf lands on him (T41 d), the bell twice with it; and houseKick (502): the door slams shut behind him on the kick's frame, the same sound at the same gain, one stroke with the kick and Student Loans (T41 d, T51)"},
 'house-thump': {'hangs_on': "houseThump.1 (482), houseThump.2 (492), houseOut (501): the leaf hammers down on him, each harder; the third, on houseOut, is the hardest (its gain 3 dB over the second: stands by the director's word of 3:53 AM MT) and is the front edge of the one stroke on houseKick. The dip lies on the three frames before houseOut"},
 'firehouse-bang': {'hangs_on': "houseKick (502): the kick, the door's slam and Student Loans are ONE stroke at the kick's level (T51); about -11 dBFS by three frames, held on the louder of the readings from houseOut and from houseKick. Then slingHazard (516), wallTop (525), try3Land (574), each a step under the one before"},
 'loans-blow': {'hangs_on': "loansBlow (502, houseKick's own frame): 4 dB under the bang by gain, inside the one stroke"},
 'sling-crack': {'hangs_on': old_h} if (old_h := next(r['hangs_on'] for r in rows if r['name'] == 'sling-crack') + '; slingHazard (516, T40: the right Street slingshot kicks him up the page), -16.0 dBFS by three frames') else {},
 'ricochet-knock': {'shots': '2.1, 3.2, 5.6', 'hangs_on': next(r['hangs_on'] for r in rows if r['name'] == 'ricochet-knock') + "; wallTop (525, T40: the Street's top wall, the dull knock, -17.5 by three frames; the slowing of the film begins on it); pipeIn (T52: a knock on the pipe's cap, the same dull knock, -15.0 by three frames; called NO BLOW SEEN YET until pin_s05 names the frame on which he is seen striking the cap on two frames running)"},
 'street-landing': {'shots': '2.5, 3.3, 5.3, 5.5', 'hangs_on': "streetLand (452): a blow of weight, -18.5 dBFS by three frames; try3Land (574, T40: he lands on the right Street flipper, which sags), -19.5; carpetLand (5.3, a stand-in name); winLand (T47: he comes down on the Street's road after the roof throws him out), -15.0, my choice, taken by the director until an ear says otherwise"},
 'plunk': {'hangs_on': 'steelDrain.1, steelDrain.2, steelDrain.3: THREE, one stroke each, 8 frames apart (T46), while he lies against the dead flipper'},
 'roar-breath': {'hangs_on': "click2 to click3; it rises from shot4.5 (pin_s04: his fire rises from there)"},
 'payout': {'shots': '5.5, 5.6', 'hangs_on': "windowFirst to pipeIn (T47): a kicker and coins on the first frame of each floor (window.1 to window.5, six frames apart), each floor louder than the one before from the second on (the first holds the tail of HQ's blow); on windowsRoof (window.6) the roof's burst, three kickers and coins at once, -12.0 by three frames, the top of the pay-out; from there coins only, a bed under him through the flight and the roll to pipeIn, into the mouth with him"},
 'air-rush': {'hangs_on': next(r['hangs_on'] for r in rows if r['name'] == 'air-rush') + '; in sequence 5 from coilSmash to carpetLand and (T47) from windowsRoof to winLand'},
 'fire-roar': {'hangs_on': "from houseKick to out; follows his speed and the film's rate; while the film is slowed (wallTop to click1) his own sound is lifted frame by frame so that it does not read under -37 dBFS (the director's word of 3:34 AM MT); his fire does not go out at the torn door; it begins to die 3 frames inside the pipe"},
 'glass-rattle': {'hangs_on': "pipeIn (shot5.6 opens there on a cut, T52): the pipe's glass as he enters it, after the knock on the cap"},
}
for r in rows:
    if r['name'] in U: r.update(U[r['name']])
nosound = [(d['name'], d['frame'], d['why']) for d in old['names with no sound of their own']]
nosound = [q for q in nosound if not q[0].startswith('steelOut')] + [('steelOut.1 to .3, catchHeld, hqAir, burstStreet', '', 'no sound of their own (burstStreet by rulings 3: the smash covers it)'), ('drainIn', '', "no knock (the director, 3:46 AM MT: a sound with no blow seen is not laid)"), ('flipperOn, lampsOut, heRolls', '', 'T46: he lies against the dead flipper; lampsOut is the machine-cut; no sound of their own'), ('slowBegin (with wallTop)', 525, 'the slowing begins on the top wall; the knock is wallTop')]
note = "The one list of sound names of the pinball scene, list 7. Kept by /root/b_sound_builder under ruling R5. Events are the take's names: spans 1 to 3 lawful on the take of head 0cc15d5d (seq 1 lay 5, seq 2 lay 3, seq 3 lay 4); spans 4 and 5 are stand-ins on the one clock (wiring, 3:47 AM MT: s03 472, s04 627, s05 886, out 1079), not a take. Choreography v3.4 and the rulings to T52."
json.dump({'note': note, 'clock read': T, 'sounds': rows, 'struck': old['struck'], 'names with no sound of their own': [{'name': a, 'frame': b, 'why': c} for a, b, c in nosound]}, open('pinball-sound-names-7.json', 'w'), indent=1)
k = lambda kind: sum(r['kind'] == kind for r in rows)
o = ['# The pinball scene: the one list of sound names, list 7\n',
 "Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read %s. Labels: MEASURED, STATED, UNKNOWN.\n" % T,
 'UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means the sound exists in code and was measured in a lay; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git.\n',
 '## What changed against list 6\n',
 "- NO NEW NAME and none struck: %d names as before. The names hang on more events." % len(rows),
 "- THE CLOCK (STATED by wiring, 3:47 AM MT): s01 0, s02 286, s03 472, s04 627, s05 886, out 1079. Spans 1 to 3 are lawful on the take of head 0cc15d5d and sequences 1 to 3 are laid ON THE TAKE; spans 4 and 5 are stand-ins and sequences 4 and 5 are laid on their targets with speeds partly made up.",
 "- THE FIREHOUSE (T41 d, T51): firehouse-slam on houseSlam is the leaf landing on him, and it lies again on houseKick, where the door slams shut behind him; house-thump on houseThump.1, houseThump.2 and houseOut (new event, the hardest); firehouse-bang, the door's slam and loans-blow are one stroke on houseKick.",
 "- T40'S WAY: sling-crack on slingHazard; ricochet-knock on wallTop; street-landing on try3Land; the slowing from wallTop; his own sound lifted while the film is slowed.",
 "- T46: plunk three times, 8 frames apart, on steelDrain.1 to .3, while he lies against the dead flipper; roar-breath rises from shot4.5.",
 "- T47 AND T52: payout climbs on window.1 to window.6 and its top is the roof's burst on windowsRoof; coins under him to pipeIn; street-landing on winLand; ricochet-knock on pipeIn (the cap), called NO BLOW SEEN YET; drainIn carries no sound.\n",
 '## How to use it\n',
 "- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.",
 "- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.",
 "- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name, with its kind and the layout's id.\n",
 '## The list (%d names: %d beds, %d shots, %d marks)\n' % (len(rows), k('bed'), k('shot'), k('mark')),
 "| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |\n|---|---|---|---|---|---|"]
o += ['| %s |' % ' | '.join(r[c] for c in ('name', 'kind', 'shots', 'hangs_on', 'made_of', 'state')) for r in rows]
o += ['', '## Names that carry no sound of their own\n'] + ['- %s%s: %s.' % (a, ' (%s)' % b if b else '', c) for a, b, c in nosound]
o += ['', '## Struck (unchanged since list 4)\n'] + ['- %s: %s.' % (s['name'], s['why']) for s in old['struck']]
old_md = open('PINBALL-SOUND-NAMES-6.md').read(); i = old_md.index('## Rules that hold for every lay'); o += ['', old_md[i:].rstrip()]
open('PINBALL-SOUND-NAMES-7.md', 'w').write('\n'.join(o) + '\n'); print(len(rows), 'names;', k('bed'), k('shot'), k('mark'))
for f in ('PINBALL-SOUND-NAMES-7.md', 'pinball-sound-names-7.json'): print(f, os.path.getsize(f), hashlib.sha256(open(f, 'rb').read()).hexdigest())
