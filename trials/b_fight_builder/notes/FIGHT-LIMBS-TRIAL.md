# Limb length (the critic's rule (i)): what causes it and a measured trial

Fight helper, written 2026-12-02T23:29:10Z. MEASURED by probe on commit e652c0a6 (poses asked, not pictures). Nothing here is committed, drawn or in any join.

## The cause (MEASURED in the code)

A pose says where each fist and shoe IS on his upright plane; the body card is then leaned or turned about its pivot. The rig draws each limb from its shoulder or hip straight to that point, however far. So a pose written by eye for a leaning or flying body asks limbs longer than an arm (43) or a leg (40), and a body that turns between two keys drags its shoulders round while the fists go in a straight line.

- 924 of the 3,200 frames of phrases A to G ask a limb over its length: 178 on a key frame, 746 between keys. Only 12 of the 746 are the mixing alone (both keys round them within length); the rest follow from keys that ask too much.
- 29 of the 37 contact frames ask a limb over its length, some by a great deal: 9354 rear arm 73 of 43; 9611 rear leg 64 of 40; 11554 fore arm 71; the eleven hand blasts rear arm 76 or fore arm 57. On most of them the long limb is NOT the one that lands.
- Within length on their contact frame: 9039, 9097, 9154, 9368, 9482, 9954, 11497, 11683.

## Trial 1, one stretch: the spin into the kick, 9147 to 9153 (script /tmp/fxB/spinA.py)

Every whole frame its own key; the body where and how it was; each limb said from its own shoulder or hip and carried round with the body, its length never over its own.

| frame | longest limb WAS | longest limb NOW | nearest two limbs NOW (degrees) | his place moved |
|---|---|---|---|---|
| 9147 (contact, the hammer) | rear leg 45.9 | 40.0 | 7 (as it was) | 0.000 px |
| 9148 | rear leg 49.2 | 36.6 | 30 | 0.000 |
| 9149 | rear arm 48.0, rear leg 47.3 | 35.7 | 27 | 0.000 |
| 9150 | rear arm 51.0, fore arm 43.2 | 39.3 | 19 (the two arms) | 0.000 |
| 9151 | both arms 47.6 | 43.0 | 65 | 0.000 |
| 9152 | fore arm 45.5 | 43.0 | 62 | 0.000 |
| 9153, 9154 (contact, the kick) | within | the same picture | 33, 75 | 0.000 |

Frames that differ from e652c0a6: 9145.5 to 9153.5 only. The hit marks of 9147 and 9154 are the same. Not drawn: the critic asked for it on the next strip that holds those frames. To be judged by eye there: on 9150 the two arms lie 19 degrees apart.

## Trial 2, the whole fight at once (script /tmp/fxB/within.py): a MEASURE, not a proposal to lay it blind

One rule where a pose is laid and where two are mixed: a fist or a shoe in the air keeps the way it points and is drawn in to its limb's length; a sole on the floor stays on the floor and is drawn in along it. Because the place of his feet for a blow is worked out from the pose, a blow whose own limb was too long brings his body nearer and the contact point stays.

| phrase | frames over length WAS | NOW | frames whose pose changes | his middle moves over 0.5 px on | most | his lowest point changes on |
|---|---|---|---|---|---|---|
| A | 125 | 2 | 251 | 123 | 15 px on 9131 | 28 |
| B | 83 | 29 | 439 | 333 | 45 px on 9356 | 235 |
| C | 59 | 10 | 344 | 342 | 24 px on 9896 | 123 |
| D | 239 | 13 | 239 | 0 | 0.2 px | 0 |
| E | 104 | 2 | 225 | 0 | 0 | 0 |
| F | 136 | 0 | 340 | 109 | 21 px on 11532 | 23 |
| G | 178 | 0 | 457 | 457 | 21 px on 11611 | 0 |
| H | 321 | 0 | 423 | 108 | 21 px on 12068 | 28 |

- Over length falls from 1,245 frames (A to H) to 56. The 56 left are keys laid by other ways than the common one (the stretched frame before a heavy blow, hand-written flights).
- 31 of the 37 contact points do not move. SIX MOVE, which is why it cannot be laid blind: 9039 by 10.3 px (9039 STANDS: the critic's and the Builder's ruling), 9954 parry 13.3, 10411 punch 4.2, 11554 punch 4.1, 11668 parry 11.5, 11683 parry 21.2.
- His place changes in A, B, C, F, G, H: the lens rows, the arena's score and the boss's aim read his place, so each of those phrases is a change for three other helpers. D and E change no place at all.

## What I take from it (my reading, for the Builder to rule)

1. Rule (i) is not 924 separate faults: it is one cause, and one rule in the pose-laying code answers most of it. It is a rewrite of how every pose is laid, phrase by phrase, each with its strip for the critic; it is not a night's patch.
2. It can be switched on by stretch (a list of frame spans), so a phrase goes in only when its strip is taken, and 9033 to 9066 (43.3, ruled frame by frame) stay out of it.
3. D and E could go first after the toe: no place moves there, so no other helper's work changes. That departs from the order A, B, E, G, F, C, D; I do not change the order without the Builder's word.
