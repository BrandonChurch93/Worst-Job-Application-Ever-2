import json, subprocess, hashlib, os
T = subprocess.run(['date', '-u', '+%H:%MZ'], capture_output=True, text=True).stdout.strip()
old = json.load(open('pinball-sound-names-7.json')); rows = [dict(r) for r in old['sounds']]
ST = {'3': 'MADE, laid on the take in sequence 3 (lay 6, head 9e82a90e)', '4': "MADE, laid in sequence 4 (lay 6: on the take of head 9e82a90e to n 677, past it on pin_s04's T46 stand-in, not lawful there)", '5': "MADE, laid on the one clock's targets in sequence 5 (lay 10, pin_s05's T47 stand-in; no take there yet, not lawful)"}
for r in rows:
    weak = ', WEAK' if 'WEAK' in r['state'] else ''
    for q in '345':
        if 'in sequence %s ' % q in r['state']: r['state'] = ST[q] + weak
H = lambda n: next(r['hangs_on'] for r in rows if r['name'] == n)
U = {
 'sling-crack': {'shots': '2.x, 3.2, 4.1, 4.3', 'hangs_on': H('sling-crack') + "; slingWire (628, new on the take of head 9e82a90e; T56 and T56 c: the left Street slingshot kicks him onto the foot of the wire, one frame after sequence 4 begins), -16.0 by three frames, as on slingHazard"},
 'ricochet-knock': {'hangs_on': H('ricochet-knock').split('; pipeIn (T52')[0] + "; capStrike (T52; named by pin_s05, three frames before pipeIn, an even frame: he strikes the cap of the pipe), the same dull knock, -15.0 by three frames"},
 'street-landing': {'hangs_on': "streetLand (452): a blow of weight, -18.5 dBFS by three frames; try3Land (574, T40: he lands on the right Street flipper, which sags): by ruling T58 B DULL AND SOFT AND UNDER click1 (low-passed at 500 Hz, a front that rises over 8 ms; -31.3 by three frames, its loudest 24 ms 5.0 dB under click1's), so that the click is the first dry sound; carpetLand (5.3, a stand-in name); winLand (T47: he comes down on the Street's road after the roof throws him out), -15.0, my choice, taken by the director until an ear says otherwise"},
 'glass-rattle': {'hangs_on': "pipeIn (shot5.6 opens there on a cut, T52): the pipe's glass as he enters it; the knock on the cap lies three frames earlier, on capStrike"},
}
for r in rows:
    if r['name'] in U: r.update(U[r['name']])
nosound = [(d['name'], d['frame'], d['why']) for d in old['names with no sound of their own']]
note = "The one list of sound names of the pinball scene, list 8. Kept by /root/b_sound_builder under ruling R5. Events are the take's names: spans 1 to 3 and span 4 as far as coilOut are lawful on the take of head 9e82a90e (seq 1 lay 5, seq 2 lay 3, seq 3 lay 6, seq 4 lay 6 to n 677); the rest of span 4 and span 5 are stand-ins on the one clock (wiring's base 2f78ffe7: s04 627, s05 886, out 1079), not a take. Choreography v3.4 and the rulings to T58."
json.dump({'note': note, 'clock read': T, 'sounds': rows, 'struck': old['struck'], 'names with no sound of their own': [{'name': a, 'frame': b, 'why': c} for a, b, c in nosound]}, open('pinball-sound-names-8.json', 'w'), indent=1)
k = lambda kind: sum(r['kind'] == kind for r in rows)
o = ['# The pinball scene: the one list of sound names, list 8\n',
 "Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read %s. Labels: MEASURED, STATED, UNKNOWN.\n" % T,
 'UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means the sound exists in code and was measured in a lay; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git.\n',
 '## What changed against list 7\n',
 "- NO NEW NAME and none struck: %d names as before." % len(rows),
 "- sling-crack also on slingWire (new event of the take, 628; T56 c: laid as on slingHazard, -16.0 by three frames).",
 "- ricochet-knock: the knock on the pipe's cap hangs on capStrike (pin_s05's name, on wiring's clock since base 2f78ffe7), no longer on pipeIn; glass-rattle stays on pipeIn.",
 "- street-landing on try3Land is dull and soft and under click1 (T58 B).",
 "- THE TAKE: head 9e82a90e; lawful to n 677 (coilOut 676). On it wireOn is 629, coilIn 648, coilOut 676. burstCorporate 940, shot5.4 944, capStrike 1054 on the one clock.\n",
 '## How to use it\n',
 "- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.",
 "- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.",
 "- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name, with its kind and the layout's id.\n",
 '## The list (%d names: %d beds, %d shots, %d marks)\n' % (len(rows), k('bed'), k('shot'), k('mark')),
 "| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |\n|---|---|---|---|---|---|"]
o += ['| %s |' % ' | '.join(r[c] for c in ('name', 'kind', 'shots', 'hangs_on', 'made_of', 'state')) for r in rows]
o += ['', '## Names that carry no sound of their own\n'] + ['- %s%s: %s.' % (a, ' (%s)' % b if b else '', c) for a, b, c in nosound]
o += ['', '## Struck (unchanged since list 4)\n'] + ['- %s: %s.' % (s['name'], s['why']) for s in old['struck']]
old_md = open('PINBALL-SOUND-NAMES-7.md').read(); i = old_md.index('## Rules that hold for every lay'); o += ['', old_md[i:].rstrip()]
open('PINBALL-SOUND-NAMES-8.md', 'w').write('\n'.join(o) + '\n'); print(len(rows), 'names;', k('bed'), k('shot'), k('mark'))
for f in ('PINBALL-SOUND-NAMES-8.md', 'pinball-sound-names-8.json'): print(f, os.path.getsize(f), hashlib.sha256(open(f, 'rb').read()).hexdigest())
