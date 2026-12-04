#!/usr/bin/env python3
"""The fight as data, WORKING state ahead of sheet 3b (changes listed at the foot of FIGHT-CUES.md): every cue on its REAL bar of the track "Worst-Job-Boss-Audio.mp3" (bars 42 to 71).
One row a cue:  shot | bar.beat | expect | boss x,y | arrow x,y | flags | tags | what happens
 bar.beat: 46.4 a beat, 46.4+ the eighth after it, 46.4e and 46.4a the sixteenths (counted 1 e + a).
 expect  : what the map must have there (kick, snare, low, soft, hat, any, quiet, none), checked by the skill's linter.
 places  : page px, 1920 by 1080, y down; where each stands AT the cue. PLANNED, not measured. '=' means as the row before.
 flags   : hit (a blow lands or is stopped here), air (he is off the ground), airb (the boss is), bdown (the boss is down), pN (pillar N goes).
 tags    : h=<his blow> A=<BLOCK|BACK|OVER|THROWN> (the boss's answer)  s=<the boss's strike> a=<BLOCK|BACK|FLY|DOWN|UP|DODGE> (the arrow's)  blast (a hand blast).
   python3 fight.py json  > cues.json        the skill's cue sheet
   python3 fight.py check                    places, marks against the kept ground, counts; EXIT 0 or 1
   python3 fight.py table [--base 8868]      every cue with its track second and frame at 60 a second
   python3 fight.py shots [--base 8868]      one row a shot: first and last frame, contacts, places (for the camera and the boss)
Written by the fight helper. Not in any repo. No sound in here, only positions."""
import json, math, re, sys

BPM, BAR1, BEATS = 125.9846, 0.255024, 4      # MEASURED by the sound helper (map.bands.json)
BEAT_S = 0.476249; BAR_S = 1.904995
FIRST, LAST = 42, 71
# The join ruled by the Builder (9:58 PM MT December 1, '(Z)'): after film bar 71 the track goes on at bar 79, and ten beats of it (79.1 to 81.2) are the fight's:
# the stance, the breath in, the hold, the spark. ARMS is on 81.3, where the music is cut to silence. Bars 72 to 78 are not in the film.
TAIL_BAR, TAIL_BEATS = 79, 10
NAMES = {'A': 'It can be hit', 'B': 'The exchange', 'C': 'Rockets', 'D': 'Second form and the charge', 'E': 'The lift, the slams, the throw',
         'F': 'It will not stay down', 'G': 'The blasts', 'H': 'Breath'}
PHRASE = {'A': (42, 45), 'B': (46, 49), 'C': (50, 53), 'D': (54, 57), 'E': (58, 61), 'F': (62, 65), 'G': (66, 69), 'H': (70, 71)}

ROWS = """
A1 | 42.1  | kick  | 960,548 | 310,481 |          | s=cannon a=BLOCK | CUT A1. The big cannon fires at him. STRIKE
A1 | 42.3  | snare | =       | =       | hit      |                  | He backhands the shot in two. a-BLOCK
A1 | 42.3+ | low   | =       | =       |          |                  | One half blows corner gun 0, the other opens the slab behind him
A2 | 43.1  | kick  | =       | 330,481 |          |                  | CUT A2. Gone from his mark (dust, a tipped slab); he crosses 460 px low
A3 | 43.3  | snare | =       | 682,590 | hit      | h=straight_right A=BLOCK | CUT A3. Straight right into the shield. BLOCK: the plate holds, a ring round its rim
A3 | 43.4  | low   | =       | 604,596 | air      | s=spear a=DODGE  | A foreleg spears the slab where he stood; he has pushed off the shield. STRIKE, dodged
A4 | 44.1  | kick  | =       | 731,618 | hit air  | h=knee A=OVER    | CUT A4. Knee into the joint of the planted leg. OVER: it drops onto that knee
A5 | 44.2  | any   | =       | 678,568 | hit      | h=flurry_of_four A=BACK | CUT A5. Flank flurry on the sixteenths, punch 1. BACK: rocked a hand's width east with each
A5 | 44.2e | any   | 975,540 | 713,557 | hit      |                  | punch 2: dent, rocked
A5 | 44.2+ | any   | 990,532 | 732,549 | hit      |                  | punch 3: dent, rocked
A5 | 44.2a | any   | 1005,524| 719,544 | hit      |                  | punch 4: dent, rocked
A5 | 44.3  | snare | 1020,515| 785,553 | hit      | h=spin_kick A=BACK | Spin kick. BACK: it slides 115 px east on its knee
A6 | 44.4  | kick  | 1135,490| 985,516 | hit      | s=wing_swat a=BACK | CUT A6. The wing swat takes him square. STRIKE lands: a-BACK 300 px west, two furrows
A6 | 45.1  | snare | =       | 545,502 |          |                  | His heels bite; he stops
A7 | 45.2  | quiet | =       | =       |          |                  | CUT A7. The music thins. The boss gets off its knee; he opens and shuts one hand. Nothing else moves
A7 | 45.4  | any   | =       | 541,502 |          |                  | The pickup: both go at once
B1 | 46.1  | kick  | 1010,470| 698,504 | hit      | h=clash A=BLOCK s=foreleg a=BLOCK | CUT B1. They meet: fist on foreleg, a ring of force lifts the slab pieces. BLOCK and a-BLOCK: neither gives
B2 | 46.2  | kick  | 1020,465| 713,497 | hit      | h=jab A=BLOCK    | CUT B2. He jabs; a foreleg parries. BLOCK
B2 | 46.2+ | low   | 1030,460| 701,485 | hit      | s=stab a=BLOCK   | It stabs; he bats the point aside. a-BLOCK
B2 | 46.3  | snare | 1040,455| 804,474 | hit      | h=hook A=BLOCK   | He hooks; the hook skids off the ducked crown. BLOCK
B3 | 46.4  | kick  | 1025,445| 725,489 |          | s=four_stamps a=DODGE | CUT B3. It stamps at him four times on the sixteenths; he backsteps each. Stamp 1, a hole. STRIKE, dodged
B3 | 46.4e | low   | 1000,432| 691,476 |          |                  | stamp 2, a hole
B3 | 46.4+ | low   | 975,418 | 657,462 |          |                  | stamp 3, a hole
B3 | 46.4a | low   | 950,405 | 623,449 |          |                  | stamp 4, a hole
B4 | 47.1  | kick  | 935,395 | 619,430 | hit      | h=backfist A=BLOCK | CUT B4. He backfists; the other foreleg bars it. BLOCK
B4 | 47.1a | kick  | =       | 617,430 | air      | s=low_stab a=DODGE | It stabs low; he hops it. STRIKE, dodged
B4 | 47.2+ | kick  | =       | 652,441 | hit      | h=front_kick A=BLOCK | He front-kicks; crossed forelegs catch the shoe. BLOCK
B5 | 47.3  | kick  | =       | 642,441 | hit      | s=backhand_swat a=BLOCK | CUT B5. It swats backhand; he takes it on a forearm and is turned half round. a-BLOCK
B5 | 47.4  | kick  | =       | 659,418 | hit      | h=palm A=BLOCK   | Out of the turn he drives a palm up; the flat of the long barrel takes it. BLOCK
B6 | 48.1  | snare | 935,395 | 711,416 | hit air  | h=uppercut A=BACK | CUT B6. Uppercut under the lamp: this one gets through. BACK: 200 px east, legs ploughing
B7 | 48.3  | snare | 1075,405| 820,441 | hit air  | h=drop_kick A=OVER | CUT B7. Drop kick, both feet on the helm. OVER: onto its side
B7 | 48.4  | kick  | 1125,410| 736,447 | hit bdown| s=barrel_bat a=DOWN | From the ground it swings the long barrel. STRIKE lands: a-DOWN, he tumbles 340 px west
B8 | 49.1  | kick  | =       | 496,440 | bdown    |                  | CUT B8. One hand ploughs a furrow under him
B8 | 49.2  | snare | =       | 447,439 | bdown    |                  | He flips onto his feet
B9 | 49.3  | snare | 1185,410| 440,439 |          |                  | CUT B9. The boss is up and backs to the middle; twelve rings light round its hull, one after another, on the run of eight sixteenths
C1 | 50.1  | snare | 1000,430| 438,439 |          | s=rockets a=DODGE | CUT C1. The rockets go: twelve trails. STRIKE
C2 | 50.2  | kick  | =       | 380,441 |          |                  | CUT C2. He runs west; crater 1 where his last step was (the sixteenths)
C2 | 50.2e | low   | =       | 335,443 |          |                  | crater 2
C2 | 50.2+ | low   | =       | 290,445 |          |                  | crater 3
C2 | 50.2a | any   | =       | 248,447 |          |                  | crater 4
C2 | 50.3  | snare | =       | 222,447 |          |                  | He turns on one hand, heels sliding
C3 | 50.4  | kick  | =       | 327,480 |          |                  | CUT C3. Back east along the north edge; crater 5 (the sixteenths)
C3 | 50.4e | low   | =       | 392,482 |          |                  | crater 6
C3 | 50.4+ | low   | =       | 458,472 |          |                  | crater 7
C3 | 50.4a | low   | =       | 524,458 |          |                  | crater 8
C3 | 51.1  | any   | =       | 576,448 | air      |                  | He jumps
C3 | 51.1a | kick  | =       | 642,450 | air      |                  | A rocket bursts on the slab under him
C4 | 51.3  | snare | =       | 688,454 | hit air  | h=roundhouse A=BACK | CUT C4. Roundhouse: he turns the last rocket round
C4 | 51.4  | low   | =       | 698,458 | air      |                  | The rocket runs back at the boss
C5 | 52.1  | snare | 1000,430| 704,460 | hit      |                  | CUT C5. It bursts on the flank of the boss. BACK: half a step, the hull thrown round
C5 | 52.2  | low   | 1030,440| 702,464 |          |                  | He comes down through the smoke: four running steps on the sixteenths
C6 | 52.3  | snare | =       | 791,480 | hit air  | h=flying_side_kick A=BLOCK | CUT C6. Flying side kick at the shield. BLOCK: shield turned in, a foreleg crossed behind; he bounces off over its back
C7 | 52.4  | kick  | =       | 1005,436 | hit air  | s=cannon a=FLY   | CUT C7. It fires where he hangs. STRIKE lands: a-FLY east
C7 | 53.1  | kick  | =       | 1322,354 | hit air p4 |                | He goes into pillar 4, which breaks at the hit
C8 | 53.2  | snare | =       | 1230,362 |          |                  | CUT C8. He comes down with the chips in front of the stump, on one knee
C8 | 53.3  | quiet | =       | =       |          |                  | THE STOP. Dust hangs. The shield and both wings drop off the boss. Nothing else moves; he gets up
D1 | 54.1  | kick  | 1030,440| =       |          | s=ring a=BACK    | CUT D1. The roar: white core, lava in the seams, the second form. A ring of force leaves it; pillars 0 and 5 tilt
D2 | 54.2+ | snare | =       | =       | hit      |                  | CUT D2. The ring reaches him: forearms crossed. a-BLOCK, a-BACK 50 px, until his heel is a hand from the stump
D2 | 54.3  | soft  | =       | 1280,356 |          |                  | He drops his arms and sets his feet; the slab cracks under the plant
D3 | 54.4  | snare | =       | =       |          |                  | CUT D3. The helm lowers
D3 | 55.1  | quiet | =       | =       |          |                  | Nothing moves
D4 | 55.2  | snare | =       | =       |          | s=charge a=BACK  | CUT D4. It comes: the charge. STRIKE
D5 | 55.3  | kick  | 1050,366| =       | hit      |                  | CUT D5. He takes the helm on both hands. a-BLOCK. The stump at his back holds them
D5 | 55.4  | kick  | 1055,365| 1284,355 |          |                  | The stump cracks, cracks, cracks (three sixteenths)
D6 | 56.1  | snare | 1170,372| 1320,361 | hit      |                  | CUT D6. The stump goes. They are through it: a-BACK, his shoes ploughing
D6 | 56.2e | low   | 1330,385| 1537,416 |          |                  | Slab pieces at the lens
D7 | 56.3  | quiet | 1480,400| 1665,460 |          |                  | CUT D7. Between the two: gloves on the lamp, arms shaking. The long slide; only the scrape
D8 | 57.1  | any   | 1620,425| 1798,505 | hit      |                  | CUT D8. He stops it dead, a heel from the east edge; the lip breaks. a-BACK 500 px in all. The track thins here: a stop, not a hit
D8 | 57.2  | snare | =       | =       |          |                  | It pushes. Nothing gives
D9 | 57.3  | any   | 1650,425| 1791,505 |          |                  | CUT D9. He lets the helm come and drops under it
D9 | 57.4  | snare | =       | 1648,499 |          |                  | His shoulder is under the hull, knees bent
E1 | 58.1  | snare | 1650,425| =       | hit      | h=lift_and_slam A=OVER | CUT E1. He lifts. The forelegs leave the ground
E1 | 58.1+ | kick  | =       | =       | airb     |                  | The hind legs leave it
E2 | 58.2  | kick  | 1680,428| =       | airb     |                  | CUT E2. Arms locked: the boss over his head, legs treading air
E2 | 58.3+ | soft  | =       | =       | airb     |                  | Held. One shoe sinks an inch into the slab
E3 | 59.1+ | snare | 1640,420| 1613,470 | airb     |                  | CUT E3. He runs west with it: step 1
E3 | 59.2  | snare | 1590,412| 1579,441 | airb     |                  | step 2
E3 | 59.2+ | snare | 1540,405| 1540,405 | airb     |                  | step 3
E4 | 59.3  | snare | 1300,400| 1530,400 | hit bdown|                  | CUT E4. He throws it down on its back before him. OVER: the slab breaks in a star
E4 | 59.4  | kick  | 1295,400| =       | bdown    | h=overhead_swings A=OVER | It bounces; he has the long barrel in both hands
E5 | 60.1  | snare | 1300,400| =       | airb     |                  | CUT E5. He heaves: by the barrel the boss comes up off the ground
E5 | 60.2  | kick  | 1530,400| =       | airb     |                  | Over his head, upside down, at the top of the arc
E5 | 60.3  | kick  | 1700,400| =       | airb     |                  | Past the top: it comes down on the other side
E5 | 60.3+ | kick  | 1760,400| =       | hit bdown p5 |              | Down on its back on pillar 5, which breaks under it. OVER. The top of the pillar comes down on it
E6 | 60.4+ | kick  | 1760,400| =       | airb     |                  | CUT E6. Again, twice as fast: it comes up
E6 | 61.1  | snare | 1530,400| =       | airb     |                  | over his head
E6 | 61.1+ | kick  | 1300,400| =       | hit bdown|                  | down on the west side. OVER
E6 | 61.2  | any   | 1530,400| =       | airb     |                  | over his head
E6 | 61.2+ | snare | 1760,400| =       | hit bdown|                  | down on the east side. OVER
E7 | 61.3  | snare | 1530,400| =       | airb     | h=throw A=THROWN | CUT E7. Up once more, and at the top he lets go. THROWN: 1,290 px west, clean over the arena
E7 | 61.4  | quiet | 885,385 | =       | airb     |                  | Nothing new sounds. The boss crosses the whole arena in the air
F1 | 62.1  | kick  | 240,372 | =       | hit bdown p0 |              | CUT F1. It lands on its back on pillar 0. The heaviest hit of the fight
F1 | 62.2  | low   | =       | 1510,410 | bdown    |                  | The top of pillar 0 comes down across it
F1 | 62.3  | kick  | =       | 1450,440 | bdown    |                  | Dust. Three bores light in it
F2 | 62.4  | kick  | 250,372 | 1330,490 | air      | s=three_beams a=DODGE | CUT F2. Beam 1 across the arena; he is already running and goes over it. STRIKE, dodged
F3 | 63.1  | kick  | 290,395 | 1080,500 |          |                  | CUT F3. Beam 2; he slides under it on his knees
F4 | 63.2+ | kick  | 340,420 | 800,500 | air      |                  | CUT F4. Beam 3; he goes over it flat, wheeling in the air without a hand down
F4 | 63.3  | snare | 365,432 | 734,487 |          |                  | He lands running: four steps on the sixteenths
F5 | 63.4  | snare | 380,440 | 613,442 | hit air  | h=hammer A=BLOCK | CUT F5. Both fists down. BLOCK: the blades of the helm cross, sparks
F5 | 64.1  | kick  | =       | 627,442 | hit air  | s=helm_butt a=UP | The helm comes up under him. STRIKE lands: a-UP
F6 | 64.2  | kick  | =       | 647,442 | air      |                  | CUT F6. Three card heights up and over the helm, turning backward
F6 | 64.3  | snare | =       | 653,442 | air      |                  | The top of the throw; he tucks
F7 | 65.1  | snare | =       | 526,460 | hit air bdown | h=heel_drop A=OVER | CUT F7. Heel onto the brow. OVER: chin into the floor, hind legs up
F8 | 65.2+ | kick  | 380,440 | 145,470 | bdown    |                  | CUT F8. He lands beyond it, behind it, and turns
F8 | 65.3  | snare | =       | 150,470 | hit bdown| h=straight_left A=BACK | Straight left into its upturned hind end. BACK: 290 px east on its chin, over the run of four
F8 | 65.4  | kick  | 670,440 | =       |          |                  | It digs in, gets its legs under it and turns its guns on him
G1 | 66.1  | kick  | =       | =       |          | s=volley a=BLOCK | CUT G1. Its last volley: three shots (66.1, 66.1+, 66.1a). STRIKE
G1 | 66.2  | quiet | =       | =       |          |                  | The one quiet beat. The shots in the air; his hands open
G2 | 66.3  | snare | =       | =       | hit      |                  | CUT G2. He bats shot 1 aside, left hand. a-BLOCK
G2 | 66.3+ | kick  | =       | =       | hit      |                  | He bats shot 2 aside, right hand. a-BLOCK. Shot 3 goes by his head
G2 | 66.4a | low   | =       | =       | p2       |                  | Shot 2 takes pillar 2 behind him
G3 | 67.1  | kick  | 670,440 | =       | hit      | h=hand_blasts A=BACK blast | CUT G3. Hand blast 1, right hand. BACK: a step with each
G3 | 67.1+ | snare | 682,446 | 169,471 | hit      | blast            | blast 2, left hand. BACK a step
G3 | 67.2+ | kick  | 694,453 | 188,472 | hit      | blast            | blast 3. BACK a step
G4 | 67.3  | snare | 706,460 | 207,473 | hit      | blast            | CUT G4. Hand over hand on the eight sixteenths, walking into it: blast 4
G4 | 67.3e | any   | 718,466 | 226,474 | hit      | blast            | blast 5
G4 | 67.3+ | any   | 730,472 | 245,475 | hit      | blast            | blast 6
G4 | 67.3a | any   | 742,479 | 264,476 | hit      | blast            | blast 7
G4 | 67.4  | any   | 754,486 | 283,477 | hit      | blast            | blast 8; the smoke begins to swallow it
G4 | 67.4e | any   | 766,492 | 302,478 | hit      | blast            | blast 9
G4 | 67.4+ | any   | 778,498 | 321,479 | hit      | blast            | blast 10
G4 | 67.4a | any   | 790,505 | 340,480 | hit      | blast            | blast 11
G5 | 68.1  | kick  | 790,505 | 334,462 |          |                  | CUT G5. He stops. Smoke where the boss was
G5 | 68.1+ | snare | =       | =       |          |                  | The lamp lights in it
G6 | 68.2+ | kick  | =       | =       | hit      | s=bore_shot a=BACK | CUT G6. It fires through the smoke; crossed forearms. STRIKE lands: a-BACK 60 px, onto one knee
G6 | 68.3  | snare | =       | 214,462 |          |                  | His knee ploughs; he stops
G7 | 68.4  | snare | =       | =       |          |                  | CUT G7. Off the knee, both hands together; the light gathers
G7 | 69.1  | kick  | =       | =       |          | h=two_hand_blast A=OVER blast | The last blast, both hands
G8 | 69.2+ | low   | =       | =       | hit      |                  | CUT G8. It takes the boss square
G8 | 69.3  | snare | 806,520 | =       | hit airb |                  | OVER: off its feet backward, plates on the four sixteenths
G8 | 69.4  | snare | 829,544 | =       | bdown    |                  | Down at its mark; the slab cracks round it on the last three sixteenths. The fall follows as it stands
H1 | 70.1  | quiet | 829,544 | =       | bdown    |                  | CUT H1. The band is gone; one held sound. He stands, arms down, and breathes
H1 | 70.3  | quiet | =       | =       | bdown    |                  | One leap
H2 | 71.1  | quiet | =       | 567,742 | bdown    |                  | CUT H2. He lands on his mark and turns to the hole: the stance
H2 | 71.4  | any   | =       | =       | bdown    |                  | He stands over the hole, hands low. The track joins bar 79 on the next beat
H3 | 79.1  | any   | =       | =       | bdown    |                  | CUT H3. He drops into the wide stance; dust at both shoes
H3 | 79.3  | any   | =       | =       | bdown    |                  | He sets. The ground cracks round him (the boss helper's cracks)
H3 | 80.1  | any   | =       | =       | bdown    |                  | The breath in: chest out, head back, hands open. The first rocks lift
H3 | 80.3  | any   | =       | =       | bdown    |                  | The hold: he shakes, hands drawn to his hip
H3 | 81.2  | any   | =       | =       | bdown    |                  | The pickup: the first spark in his hands. ARMS on 81.3, where the music is cut to silence
"""

# Marks left on the ground: (from, to, kind, the shot from which it lies there). fa his furrow, fb the boss's plough, dent, hole, star, crater.
MARKS = [
 ((230,470),(232,472),'hole','A1'), ((790,500),(792,502),'hole','A3'), ((1010,516),(1135,490),'fb','A5'), ((980,455),(700,460),'fa','A6'),
 ((855,425),(765,380),'hole','B3'), ((880,395),(1080,405),'fb','B6'), ((1010,395),(720,342),'dent','B7'), ((700,340),(640,335),'fa','B8'),
 ((380,441),(248,447),'crater','C2'), ((327,480),(524,458),'crater','C3'), ((642,450),(644,452),'crater','C3'),
 ((1270,362),(1325,356),'fa','D2'), ((1400,372),(1560,385),'fa','D6'), ((1560,385),(1710,408),'fa','D7'), ((1710,408),(1850,430),'fa','D8'), ((1300,400),(1302,402),'star','E4'), ((1760,400),(1762,402),'star','E5'),
 ((1500,340),(300,372),'beam','F2'), ((1140,340),(1060,340),'fa','F3'), ((250,385),(540,400),'fb','F8'),
 ((540,400),(770,500),'fb','G4'), ((334,462),(214,462),'fa','G6'),
]
KEPT = {'from': (440, 650), 'to': (960, 650), 'clear': 140}
SUF = {'': 0.0, 'e': 0.25, '+': 0.5, 'a': 0.75}

def rows():
    out = []; last_b = last_a = None
    for ln in ROWS.strip().splitlines():
        shot, at, exp, b, a, flags, tags, do = [x.strip() for x in ln.split('|')]
        m = re.fullmatch(r'(\d+)\.(\d)([e+a]?)', at); bar, beat = int(m[1]), int(m[2]) + SUF[m[3]]
        bp = last_b if b == '=' else tuple(int(v) for v in b.split(',')); ap = last_a if a == '=' else tuple(int(v) for v in a.split(','))
        last_b, last_a = bp, ap
        tg = dict(t.split('=') for t in tags.split() if '=' in t); bl = 'blast' in tags.split()
        out.append({'k': shot[0], 'shot': shot, 'bar': bar, 'beat': beat, 'label': at, 'expect': exp, 'pos': (*bp, *ap, flags), 'tags': tg, 'blast': bl, 'do': do,
                    'name': NAMES[shot[0]], 'beats': (bar - 1) * 4 + beat - 1,
                    'fb': ((bar - FIRST) * 4 if bar <= LAST else (LAST - FIRST + 1) * 4 + (bar - TAIL_BAR) * 4) + beat - 1})
    return out

def t_of(c): return BAR1 + c['beats'] * BEAT_S
def frame(c, base): return base + int(round(c['fb'] * BEAT_S * 60))
END_FB = (LAST - FIRST + 1) * 4 + TAIL_BEATS

def seg_dist(p, a, b):
    ax, ay = a; bx, by = b; px, py = p; dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))

def counts(cs):
    his = [(c['tags']['h'], c['tags'].get('A')) for c in cs if 'h' in c['tags']]
    its = [(c['tags']['s'], c['tags'].get('a')) for c in cs if 's' in c['tags']]
    return his, its, sum(1 for c in cs if c['blast'])

def check():
    cs = rows(); bad = []
    for i in range(1, len(cs)):
        if cs[i]['fb'] <= cs[i - 1]['fb']: bad.append(('order', cs[i]['label']))
    for c in cs:
        lo, hi = PHRASE[c['k']]
        tail = c['k'] == 'H' and c['bar'] >= TAIL_BAR and c['fb'] < END_FB
        if not (lo <= c['bar'] <= hi or tail): bad.append(('phrase', c['label'], c['shot']))
        if not (20 <= c['pos'][2] <= 1900 and 20 <= c['pos'][3] <= 1060): bad.append(('arrow off the page', c['label']))
    for a, b, k, _ in MARKS:
        for i in range(21):
            p = (a[0] + (b[0] - a[0]) * i / 20, a[1] + (b[1] - a[1]) * i / 20)
            if seg_dist(p, KEPT['from'], KEPT['to']) < KEPT['clear']: bad.append(('mark in the kept ground', k, a, b, tuple(round(v) for v in p))); break
    shots = []
    for c in cs:
        if not shots or shots[-1] != c['shot']: shots.append(c['shot'])
    if len(shots) != len(set(shots)): bad.append(('a shot comes twice', [s for s in shots if shots.count(s) > 1]))
    for c in cs:
        if c['do'].startswith('CUT') != (c is next(x for x in cs if x['shot'] == c['shot'])): bad.append(('CUT word', c['label']))
    his, its, nb = counts(cs)
    print(f'cues {len(cs)}, shots {len(shots)}, bars {FIRST} to {LAST}')
    print('his blows (kind: answer):', ', '.join(f'{h}: {a}' for h, a in his))
    kinds = [h for h, _ in his]; print(f'  kinds {len(kinds)}, each once: {len(kinds) == len(set(kinds))}; hand blasts {nb} (11 single, 1 with both hands)')
    for a in ('BLOCK', 'BACK', 'OVER', 'THROWN'): print(f'  {a}: {sum(1 for _, x in his if x == a)}')
    print('its strikes (kind: what the arrow does):', ', '.join(f'{s}: {a}' for s, a in its))
    for a in ('BLOCK', 'BACK', 'FLY', 'DOWN', 'UP', 'DODGE'): print(f'  a-{a}: {sum(1 for _, x in its if x == a)}')
    if len(kinds) != len(set(kinds)): bad.append(('a kind of blow comes twice',))
    if any(a is None for _, a in his): bad.append(('a blow without an answer',))
    print('marks', len(MARKS), 'problems', bad)
    print(f'CHECK EXIT {1 if bad else 0}')
    return 1 if bad else 0

def to_json():
    cs = rows(); scenes = []
    for i, k in enumerate('ABCDEFGH'):
        lo, hi = PHRASE[k]; part = [c for c in cs if c['k'] == k]
        def at(c):
            return [c['bar'], c['beat']] if abs(c['beat'] * 2 - round(c['beat'] * 2)) > 1e-9 else f"{c['bar']}.{int(c['beat'])}{'+' if c['beat'] % 1 else ''}"
        scenes.append({'id': i + 1, 'name': f'{k} {NAMES[k]} (bars {lo} to {hi})', 'cues': [{'at': at(c), 'do': f"[{c['shot']}] {c['do']}", 'expect': c['expect']} for c in part]})
    json.dump({'schema': 'beat-sync/cues 1', 'fps': 60, 'scenes': scenes}, sys.stdout, indent=1)

def table(base):
    cs = rows(); fr = [frame(c, base) for c in cs] + [base + int(round(END_FB * BEAT_S * 60))]
    print(f'Cues of the fight on film bars {FIRST} to {LAST} and, after the join, the ten beats from {TAIL_BAR}.1 (bars {LAST + 1} to {TAIL_BAR - 1} are not in the film); {BPM} beats a minute, bar 1 at {BAR1} s; frames at 60 a second, 42.1 on frame {base} (a draft).\n')
    print('| n | bar.beat | shot | track s | frame | to next | boss x,y | arrow x,y | what happens |'); print('|---|---|---|---|---|---|---|---|---|')
    for i, c in enumerate(cs):
        p = c['pos']; print(f"| {i + 1} | {c['label']} | {c['shot']} | {t_of(c):.3f} | {fr[i]} | {fr[i + 1] - fr[i]} | {p[0]}, {p[1]} | {p[2]}, {p[3]} | {c['do']} |")
    print(f'\nEnd of the fight (ARMS, 81.3): frame {fr[-1]}; length {fr[-1] - base} frames = {(fr[-1] - base) / 60:.3f} s.')

def shots(base):
    cs = rows(); ids = []
    for c in cs:
        if c['shot'] not in ids: ids.append(c['shot'])
    first = {s: next(c for c in cs if c['shot'] == s) for s in ids}
    print(f'One row a shot. Frames at 60 a second with 42.1 on frame {base} (a draft). Contacts: bar.beat = frame. Places in page px at the first cue and the last cue of the shot.\n')
    print('| shot | first | last | frames | bars | contacts (frame: who, what) | boss from to | arrow from to |'); print('|---|---|---|---|---|---|---|---|')
    for j, s in enumerate(ids):
        part = [c for c in cs if c['shot'] == s]; f0 = frame(part[0], base)
        f1 = (frame(first[ids[j + 1]], base) if j + 1 < len(ids) else base + int(round(END_FB * BEAT_S * 60))) - 1
        con = '; '.join(f"{c['label']} = {frame(c, base)}" for c in part if 'hit' in c['pos'][4].split())
        nxt = cs[cs.index(part[-1]) + 1]['pos'] if cs.index(part[-1]) + 1 < len(cs) else part[-1]['pos']
        p, q = part[0]['pos'], nxt
        print(f"| {s} | {f0} | {f1} | {f1 - f0 + 1} | {part[0]['label']} to {part[-1]['label']} | {con or 'none'} | {p[0]}, {p[1]} to {q[0]}, {q[1]} | {p[2]}, {p[3]} to {q[2]}, {q[3]} |")

def to_ts(base):
    cs = rows(); end = int(round(END_FB * BEAT_S * 60))
    P = lambda *a: print(*a)
    P('// GENERATED from the fight\'s cue sheet (the fight helper\'s fight.py, command `ts`). Do not edit by hand: change the sheet and generate again.')
    P('// The score of round two: the bars and beats of the owner\'s track the fight is laid on, and every cue of the sheet with its film frame and the planned places.')
    P('// Plain numbers. No sound in here and no file of sound is read: only where in the film each beat falls.')
    P(f'// `base` is the film frame of bar {FIRST}, beat 1 (a DRAFT: the film\'s cue file is the Builder\'s). Every `d` is frames after `base`, at 60 a second.')
    P(f'export const SCORE = {{ bpm: {BPM}, beatSeconds: {BEAT_S}, fps: 60, base: {base}, firstBar: {FIRST}, lastBar: {LAST}, tailBar: {TAIL_BAR}, tailBeats: {TAIL_BEATS}, frames: {end}, trackSecondsAtBase: {BAR1 + (FIRST - 1) * 4 * BEAT_S:.6f} }} as const')
    P(f'// The film leaves the track after bar {LAST} and joins it again at bar {TAIL_BAR} (the Builder\'s ruling "(Z)"): `tailBeats` beats from {TAIL_BAR}.1 on are the fight\'s last, and')
    P(f'// `frames` counts them. A beat of bars {LAST + 1} to {TAIL_BAR - 1} is in no frame of the film: beatAt() refuses it.')
    P('export type Answer = \'BLOCK\' | \'BACK\' | \'OVER\' | \'THROWN\'')
    P('export type Taken = \'BLOCK\' | \'BACK\' | \'FLY\' | \'DOWN\' | \'UP\' | \'DODGE\'')
    P('// `at`: bar.beat (e, + and a are the sixteenths after the beat). `boss`, `arrow`: page px at the cue, PLANNED. `hit`: a blow lands or is stopped. `air`: he is off the')
    P('// ground; `bossAir`, `bossDown`: the boss is. `pillar`: the pillar that goes. `blow` with `answer`: his blow and what the boss does; `strike` with `taken`: its strike and what he does.')
    P('export interface Cue { at: string; d: number; shot: string; boss: readonly [number, number]; arrow: readonly [number, number]; hit?: true; air?: true; bossAir?: true; bossDown?: true; pillar?: number; blast?: true; blow?: string; answer?: Answer; strike?: string; taken?: Taken }')
    P('export const CUES: readonly Cue[] = [')
    for c in cs:
        p = c['pos']; fl = p[4].split(); t = c['tags']; x = []
        if 'hit' in fl: x.append('hit: true')
        if 'air' in fl: x.append('air: true')
        if 'airb' in fl: x.append('bossAir: true')
        if 'bdown' in fl: x.append('bossDown: true')
        for f in fl:
            if re.fullmatch(r'p\d', f): x.append(f'pillar: {f[1]}')
        if c['blast']: x.append('blast: true')
        if 'h' in t: x.append(f"blow: '{t['h']}'")
        if 'A' in t: x.append(f"answer: '{t['A']}'")
        if 's' in t: x.append(f"strike: '{t['s']}'")
        if 'a' in t: x.append(f"taken: '{t['a']}'")
        P(f"  {{ at: '{c['label']}', d: {frame(c, 0)}, shot: '{c['shot']}', boss: [{p[0]}, {p[1]}], arrow: [{p[2]}, {p[3]}]{', ' if x else ''}{', '.join(x)} }},")
    P(']')
    P('const SIXTEENTH: Readonly<Record<string, number>> = { \'\': 0, e: 0.25, \'+\': 0.5, a: 0.75 }')
    P('// The Breath (phrase H) is the one length of the fight that is not the track\'s: between the end of bar 69 and bar 70 the band may be silent for some beats, while')
    P('// the plain part of the narrator\'s line is said. ONE number, and it is not typed here: whoever wires the line sets it from the take\'s marks (setBreathSilence),')
    P('// before the fight is asked for anything. 0 until then: `SCORE.frames` and every `d` above are the lengths with no silent beat. Bars 42 to 69 never move.')
    P(f'export const BREATH = {{ bar: {LAST - 1} }} as const')
    P('const TAIL_END = SCORE.tailBar * 4 + SCORE.tailBeats')
    P('let silent = 0')
    P('let stamp = 0')
    P('// `beats`: silent beats before bar 70 (a part of a beat is allowed). Everything laid out on the old number is laid out again when next asked for.')
    P('export function setBreathSilence(beats: number): void {')
    P('  const b = Number.isFinite(beats) ? Math.max(0, beats) : 0')
    P('  if (b !== silent) { silent = b; stamp++ }')
    P('}')
    P('export const breathSilence = (): number => silent')
    P('// Changes whenever the Breath\'s length does: for whoever keeps something worked out from the score.')
    P('export const scoreStamp = (): number => stamp')
    P('const framesOf = (beats: number): number => Math.round(beats * SCORE.beatSeconds * SCORE.fps)')
    P('// Frames after `base` of a place in the track: beatAt(\'44.2e\'). The same rounding as the sheet\'s table. From bar 70 on the silent beats are counted in.')
    P('export function beatAt(at: string): number {')
    P('  const m = /^(\\d+)\\.([1-4])([e+a]?)$/.exec(at)')
    P('  if (!m) throw new Error(`no such beat: ${at}`)')
    P('  const bar = Number(m[1]), part = Number(m[2]) - 1 + SIXTEENTH[m[3]!]!')
    P('  if (bar < SCORE.firstBar || (bar > SCORE.lastBar && bar < SCORE.tailBar) || bar * 4 + part > TAIL_END) throw new Error(`not a beat of the film: ${at}`)')
    P('  const bars = bar <= SCORE.lastBar ? bar - SCORE.firstBar : SCORE.lastBar - SCORE.firstBar + 1 + bar - SCORE.tailBar')
    P('  return framesOf(bars * 4 + part + (bar >= BREATH.bar ? silent : 0))')
    P('}')
    P('// Frames after `base` of the end of bar 69, where the band stops and the Breath begins: it never moves.')
    P('export const breathAt = (): number => framesOf((BREATH.bar - SCORE.firstBar) * 4)')
    P('// The length of the whole fight in frames, the silent beats counted in.')
    P('export const fightFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SCORE.tailBeats + silent)')
    P('// Frames after `base` of a cue as it stands now (a cue of the Breath moves with the silent beats; `d` does not).')
    P('export const cueFrames = (c: Cue): number => beatAt(c.at)')
    P('// The film file may keep its old frame numbers while the fight is longer than its old place in it (the wiring helper\'s switch). Whoever owns that table gives')
    P('// it here once (the file\'s frame in, the fight\'s own frame out: 8868 for bar 42 beat 1, and on by the bars); with none, the file\'s frame IS the fight\'s frame.')
    P('let clock: ((file: number) => number) | null = null')
    P('export function setFightClock(toFight: ((file: number) => number) | null): void { clock = toFight }')
    P('export const fightClock = (file: number): number => (clock ? clock(file) : file)')
    P('// The film frame of a place in the track.')
    P('export const frameAt = (at: string): number => SCORE.base + beatAt(at)')
    P('// The cue on a place of the track; it must be on the sheet.')
    P('export function cueAt(at: string): Cue {')
    P('  const c = CUES.find((k) => k.at === at)')
    P('  if (!c) throw new Error(`no cue on ${at}`)')
    P('  return c')
    P('}')

if __name__ == '__main__':
    a = sys.argv; base = int(a[a.index('--base') + 1]) if '--base' in a else 8868
    if a[1] == 'json': to_json()
    elif a[1] == 'check': sys.exit(check())
    elif a[1] == 'table': table(base)
    elif a[1] == 'shots': shots(base)
    elif a[1] == 'ts': to_ts(base)
