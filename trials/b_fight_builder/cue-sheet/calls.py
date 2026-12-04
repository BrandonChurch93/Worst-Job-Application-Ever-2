#!/usr/bin/env python3
"""The boss's answers and strikes of sheet 3 as rows for the boss helper's CALLS, with frames. PLANNED.
  python3 calls.py [--base 8868] > FIGHT-CALLS.md
frame = the frame of contact at 60 a second with 42.1 on frame base (a draft). from = where the blow comes from (the arrow), to = where the boss ends."""
import sys
import fight as F
a = sys.argv; base = int(a[a.index('--base') + 1]) if '--base' in a else 8868
cs = {c['label']: c for c in F.rows()}; order = [c['label'] for c in F.rows()]
def nxt(l): i = order.index(l); return cs[order[min(i + 1, len(order) - 1)]]
# (bar.beat of contact, kind, force, note)
ANS = [
 ('43.3', 'block', 0.5, 'the shield plate takes a straight right; a ring round its rim'),
 ('44.1', 'over', 0.4, 'ONLY onto the knee of the planted foreleg; it stays there until 45.2 and is struck and strikes while on it'),
 ('44.2', 'back', 0.15, 'flank punch 1 of 4 on sixteenths: rocked 15 px'), ('44.2e', 'back', 0.15, 'punch 2'), ('44.2+', 'back', 0.15, 'punch 3'), ('44.2a', 'back', 0.15, 'punch 4'),
 ('44.3', 'back', 0.5, 'spin kick: slides 115 px east on its knee'),
 ('46.1', 'block', 0.8, 'the clash: a foreleg meets his fist; neither gives'),
 ('46.2', 'block', 0.3, 'a foreleg parries a jab'), ('46.3', 'block', 0.3, 'the crown ducks; a hook skids off it'),
 ('47.1', 'block', 0.3, 'the other foreleg bars a backfist'), ('47.2+', 'block', 0.4, 'crossed forelegs catch a front kick'), ('47.4', 'block', 0.4, 'the flat of the long barrel takes a palm from below'),
 ('48.1', 'back', 0.7, 'uppercut under the lamp: 200 px east, legs ploughing'),
 ('48.3', 'over', 0.8, 'drop kick on the helm: onto its side; from the ground it swings the long barrel at 48.4; up by 49.3'),
 ('52.1', 'back', 0.3, 'its own rocket bursts on its flank: half a step, the hull thrown round'),
 ('52.3', 'block', 0.6, 'shield turned in, a foreleg crossed behind it; he bounces off over its back'),
 ('58.1', 'NEW: lifted', 1.0, 'he is under the hull: forelegs leave the ground on 58.1, hind legs on 58.1+; overhead and still from 58.2, legs treading air; carried three steps on 59.1+, 59.2, 59.2+'),
 ('59.3', 'over', 1.0, 'NEW: thrown down on its back from overhead, west of him; it bounces on 59.4'),
 ('60.1', 'NEW: swung overhead', 1.0, 'by the long barrel, in the plane of the picture (east-west, seen from the south), your middle 230 px each side of him at (1530, 400) (he grips the long barrel 230 px ahead of your middle, beyond the face of the helm; the muzzle is 274 px ahead): off the ground on 60.1, upside down over his head on 60.2, past the top on 60.3, down on its back EAST of him on pillar 5 on 60.3+ (frame 10997; the pillar breaks under it)'),
 ('60.4+', 'NEW: swung overhead', 1.0, 'twice as fast: off on 60.4+, over his head on 61.1, down on its back WEST of him on 61.1+'),
 ('61.1+', 'NEW: swung overhead', 1.0, 'off at once, over his head on 61.2, down on its back EAST of him on 61.2+'),
 ('61.3', 'thrown', 1.0, 'off again on 61.2+, and at the top over his head on 61.3 he lets go: 1,290 px west in the air for two beats (57 frames), lands on its back on pillar 0 on 62.1; lies to 62.4, fires three beams from where it lies or half risen'),
 ('63.4', 'block', 0.6, 'the blades of the helm cross over it and take both fists; sparks'),
 ('65.1', 'over', 0.7, 'heel on the brow: chin into the floor, hind legs up'),
 ('65.3', 'back', 0.8, 'straight left into the lamp while it is down: 290 px east on its chin; legs under it by 65.4'),
 ('67.1', 'back', 0.2, 'hand blast 1 of 11: a step'), ('67.1+', 'back', 0.2, 'blast 2'), ('67.2+', 'back', 0.2, 'blast 3'),
 ('67.3', 'back', 0.2, 'blast 4, then one on every sixteenth'), ('67.3e', 'back', 0.2, 'blast 5'), ('67.3+', 'back', 0.2, 'blast 6'), ('67.3a', 'back', 0.2, 'blast 7'),
 ('67.4', 'back', 0.2, 'blast 8'), ('67.4e', 'back', 0.2, 'blast 9'), ('67.4+', 'back', 0.2, 'blast 10'), ('67.4a', 'back', 0.2, 'blast 11'),
 ('69.2+', 'over', 1.0, 'the last blast, both hands: off its feet backward on 69.3, down at its mark on 69.4; the fall as it stands follows'),
]
STR = [
 ('42.1', 'the big cannon fires; he splits the shot on 42.3'), ('43.4', 'a foreleg spears the slab where he stood'), ('44.4', 'wing swat from the knee, lands'),
 ('46.1', 'a foreleg into the clash'), ('46.2+', 'a foreleg stab, batted aside'), ('46.4', 'four stamps on sixteenths (46.4, 46.4e, 46.4+, 46.4a), walking at him'),
 ('47.1a', 'a low stab, hopped'), ('47.3', 'a backhand swat, taken on his forearm'), ('48.4', 'from the ground: the long barrel swung as a bat, lands'),
 ('49.3', 'not a strike: twelve rings light one after another over 49.3 to 49.4'), ('50.1', 'the rockets go'), ('52.4', 'the cannon fires where he hangs, lands'),
 ('53.3', 'not a strike: in the stop the shield and both wings drop off (a wish)'), ('54.1', 'the roar and the ring of force; the second form'),
 ('55.2', 'the charge: off on 55.2, into his hands on 55.3, held by the stump to 56.1, then pushing him 520 px to 57.1; still pushing in bar 57'),
 ('62.4', 'beam 1'), ('63.1', 'beam 2'), ('63.2+', 'beam 3'), ('64.1', 'the helm comes up under him, lands'), ('66.1', 'the last volley: three shots on 66.1, 66.1+, 66.1a'),
 ('68.2+', 'a bore shot through the smoke, lands'),
]
p = print
p(f'# FIGHT-CALLS: what sheet 3 asks of the boss, with frames\n\nFight helper. PLANNED. Frames at 60 a second with 42.1 on frame {base} (a DRAFT; the film\'s cue file is the Builder\'s). Places in page px. from = the arrow at contact, at = the boss at contact, to = where the boss is at the next cue.\n')
p('## Answers (rows for CALLS)\n\n| bar.beat | frame | kind | force | from | at | to | what |'); p('|---|---|---|---|---|---|---|---|')
last = None
for l, kind, force, note in ANS:
    c = cs[l]; q = c['pos']; n = nxt(l)['pos']; f = F.frame(c, base)
    p(f"| {l} | {f} | {kind} | {force} | {q[2]}, {q[3]} | {q[0]}, {q[1]} | {n[0]}, {n[1]} | {note} |")
p('\n## Strikes of the boss\n\n| bar.beat | frame | at | aimed at | what |'); p('|---|---|---|---|---|')
for l, note in STR:
    c = cs[l]; q = c['pos']; p(f"| {l} | {F.frame(c, base)} | {q[0]}, {q[1]} | {q[2]}, {q[3]} | {note} |")
fr = sorted(F.frame(cs[l], base) for l, *_ in ANS)
gaps = [b - a for a, b in zip(fr, fr[1:])]
p(f'\n## What the spans must bear\n\n- {len(ANS)} answers and {len(STR)} strikes. The shortest gap between two answers is {min(gaps)} frames (the sixteenths); {sum(1 for g in gaps if g < 26)} gaps are under 26 frames (your block), {sum(1 for g in gaps if g < 54)} under 54 (your back).')
p('- So a new call must be able to cut the last one short, and the lengths must be fields. In the runs (44.2, 67.3 to 67.4) one answer a sixteenth is a small rock or a step, not a whole slide, hold and walk.')
p('- No answer should walk the boss back to its home: after each it stays where the row says ("to").')
p('- NEW against my list of 01:15Z: lifted and carried overhead (58.1 to 59.2+), slammed (59.3), swung over his head by the long barrel three times and let go at the top of the fourth (60.1 to 61.3). Written OUT because you did not promise them: torn plates, a torn wing, a cracked lamp. Still wished, not promised: bores seen to light in dust (62.3), the lamp seen to light in smoke (68.1+), the shield and wings seen to drop in the stop (53.3).')
