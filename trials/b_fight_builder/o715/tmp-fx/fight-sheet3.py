#!/usr/bin/env python3
"""The fight as data, sheet 3: every cue on its REAL bar of the track "Worst-Job-Boss-Audio.mp3" (bars 42 to 71).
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
NAMES = {'A': 'It can be hit', 'B': 'The exchange', 'C': 'Rockets', 'D': 'Second form and the charge', 'E': 'The lift, the slam, the throw',
         'F': 'It will not stay down', 'G': 'The blasts', 'H': 'Breath'}
PHRASE = {'A': (42, 45), 'B': (46, 49), 'C': (50, 53), 'D': (54, 57), 'E': (58, 61), 'F': (62, 65), 'G': (66, 69), 'H': (70, 71)}

ROWS = """
A1 | 42.1  | kick  | 960,548 | 310,481 |          | s=cannon a=BLOCK | CUT A1. The big cannon fires at him. STRIKE
A1 | 42.3  | snare | =       | =       | hit      |                  | He backhands the shot in two. a-BLOCK
A1 | 42.3+ | low   | =       | =       |          |                  | One half blows corner gun 0, the other opens the slab behind him
A2 | 43.1  | kick  | =       | 330,481 |          |                  | CUT A2. Gone from his mark (dust, a tipped slab); he crosses 460 px low
A3 | 43.3  | snare | =       | 790,500 | hit      | h=straight_right A=BLOCK | CUT A3. Straight right into the shield. BLOCK: the plate holds, a ring round its rim
A3 | 43.4  | low   | =       | 705,440 | air      | s=spear a=DODGE  | A foreleg spears the slab where he stood; he has pushed off the shield. STRIKE, dodged
A4 | 44.1  | kick  | =       | 850,490 | hit air  | h=knee A=OVER    | CUT A4. Knee into the joint of the planted leg. OVER: it drops onto that knee
A5 | 44.2  | any   | =       | 872,468 | hit      | h=flurry_of_four A=BACK | CUT A5. Flank flurry on the sixteenths, punch 1. BACK: rocked a hand's width east with each
A5 | 44.2e | any   | 975,540 | 887,462 | hit      |                  | punch 2: dent, rocked
A5 | 44.2+ | any   | 990,532 | 902,456 | hit      |                  | punch 3: dent, rocked
A5 | 44.2a | any   | 1005,524| 917,450 | hit      |                  | punch 4: dent, rocked
A6 | 44.3  | snare | 1020,515| 935,445 | hit      | h=spin_kick A=BACK | CUT A6. Spin kick. BACK: it slides 115 px east on its knee
A7 | 44.4  | kick  | 1135,490| 1010,452| hit      | s=wing_swat a=BACK | CUT A7. The wing swat takes him square. STRIKE lands: a-BACK 300 px west, two furrows
A7 | 45.1  | snare | =       | 700,460 |          |                  | His heels bite; he stops
A8 | 45.2  | quiet | =       | =       |          |                  | CUT A8. The music thins. The boss gets off its knee; he opens and shuts one hand. Nothing else moves
A8 | 45.4  | any   | =       | =       |          |                  | The pickup: both go at once
B1 | 46.1  | kick  | 955,470 | 850,455 | hit      | h=clash A=BLOCK s=foreleg a=BLOCK | CUT B1. They meet: fist on foreleg, a ring of force lifts the slab pieces. BLOCK and a-BLOCK: neither gives
B2 | 46.2  | kick  | 965,465 | 860,450 | hit      | h=jab A=BLOCK    | CUT B2. He jabs; a foreleg parries. BLOCK
B2 | 46.2+ | low   | 975,460 | 870,445 | hit      | s=stab a=BLOCK   | It stabs; he bats the point aside. a-BLOCK
B2 | 46.3  | snare | 985,455 | 880,440 | hit      | h=hook A=BLOCK   | He hooks; the hook skids off the ducked crown. BLOCK
B3 | 46.4  | kick  | 970,445 | 855,425 |          | s=four_stamps a=DODGE | CUT B3. It stamps at him four times on the sixteenths; he backsteps each. Stamp 1, a hole. STRIKE, dodged
B3 | 46.4e | low   | 945,432 | 825,410 |          |                  | stamp 2, a hole
B3 | 46.4+ | low   | 920,418 | 795,395 |          |                  | stamp 3, a hole
B3 | 46.4a | low   | 895,405 | 765,380 |          |                  | stamp 4, a hole
B4 | 47.1  | kick  | 880,395 | 775,378 | hit      | h=backfist A=BLOCK | CUT B4. He backfists; the other foreleg bars it. BLOCK
B4 | 47.1a | kick  | =       | 775,368 | air      | s=low_stab a=DODGE | It stabs low; he hops it. STRIKE, dodged
B4 | 47.2+ | kick  | =       | 780,375 | hit      | h=front_kick A=BLOCK | He front-kicks; crossed forelegs catch the shoe. BLOCK
B5 | 47.3  | kick  | =       | 765,370 | hit      | s=backhand_swat a=BLOCK | CUT B5. It swats backhand; he takes it on a forearm and is turned half round. a-BLOCK
B5 | 47.4  | kick  | =       | 785,385 | hit      | h=palm A=BLOCK   | Out of the turn he drives a palm up; the flat of the long barrel takes it. BLOCK
B6 | 48.1  | snare | 880,395 | 800,385 | hit air  | h=uppercut A=BACK | CUT B6. Uppercut under the lamp: this one gets through. BACK: 200 px east, legs ploughing
B7 | 48.3  | snare | 1080,405| 990,400 | hit air  | h=drop_kick A=OVER | CUT B7. Drop kick, both feet on the helm. OVER: onto its side
B8 | 48.4  | kick  | 1130,410| 1040,398| hit bdown| s=barrel_bat a=DOWN | CUT B8. From the ground it swings the long barrel. STRIKE lands: a-DOWN, he tumbles 340 px west
B9 | 49.1  | kick  | =       | 700,340 | bdown    |                  | CUT B9. One hand ploughs a furrow under him
B9 | 49.2  | snare | =       | 640,335 | bdown    |                  | He flips onto his feet
B10| 49.3  | snare | 1130,410| =       |          |                  | CUT B10. The boss is up and backs to the middle; twelve rings light round its hull, one after another, on the run of eight sixteenths
C1 | 50.1  | snare | 1000,430| 640,335 |          | s=rockets a=DODGE | CUT C1. The rockets go: twelve trails. STRIKE
C2 | 50.2  | kick  | =       | 600,330 |          |                  | CUT C2. He runs west; crater 1 where his last step was (the sixteenths)
C2 | 50.2e | low   | =       | 545,320 |          |                  | crater 2
C2 | 50.2+ | low   | =       | 490,310 |          |                  | crater 3
C2 | 50.2a | any   | =       | 435,300 |          |                  | crater 4
C2 | 50.3  | snare | =       | 400,265 |          |                  | He turns on one hand, heels sliding
C3 | 50.4  | kick  | =       | 460,215 |          |                  | CUT C3. Back east along the north edge; crater 5 (the sixteenths)
C3 | 50.4e | low   | =       | 520,200 |          |                  | crater 6
C3 | 50.4+ | low   | =       | 580,195 |          |                  | crater 7
C3 | 50.4a | low   | =       | 640,200 |          |                  | crater 8
C3 | 51.1  | any   | =       | 690,210 | air      |                  | He jumps
C3 | 51.1a | kick  | =       | 715,222 | air      |                  | A rocket bursts on the slab under him
C4 | 51.3  | snare | =       | 735,235 | hit air  | h=roundhouse A=BACK | CUT C4. Roundhouse: he turns the last rocket round
C4 | 51.4  | low   | =       | 745,245 | air      |                  | The rocket runs back at the boss
C5 | 52.1  | snare | 1000,430| 760,260 | hit      |                  | CUT C5. It bursts on the flank of the boss. BACK: half a step, the hull thrown round
C5 | 52.2  | low   | 1030,440| 790,290 |          |                  | He comes down through the smoke: four running steps on the sixteenths
C6 | 52.3  | snare | =       | 925,420 | hit air  | h=flying_side_kick A=BLOCK | CUT C6. Flying side kick at the shield. BLOCK: shield turned in, a foreleg crossed behind; he bounces off over its back
C7 | 52.4  | kick  | =       | 1120,365| hit air  | s=cannon a=FLY   | CUT C7. It fires where he hangs. STRIKE lands: a-FLY east
C7 | 53.1  | kick  | =       | 1384,352| hit air p4 |                | He goes into pillar 4, which breaks at the hit
C8 | 53.2  | snare | =       | 1300,400|          |                  | CUT C8. He comes down with the chips in front of the stump, on one knee
C8 | 53.3  | quiet | =       | =       |          |                  | THE STOP. Dust hangs. The shield and both wings drop off the boss. Nothing else moves; he gets up
D1 | 54.1  | kick  | 1030,440| 1300,400|          | s=ring a=BACK    | CUT D1. The roar: white core, lava in the seams, the second form. A ring of force leaves it; pillars 0 and 5 tilt
D2 | 54.2+ | snare | =       | =       | hit      |                  | CUT D2. The ring reaches him: forearms crossed. a-BLOCK, a-BACK 55 px, until his heels stop on the stump
D2 | 54.3  | soft  | =       | 1352,392|          |                  | He drops his arms and sets his feet; the slab cracks under the plant
D3 | 54.4  | snare | =       | =       |          |                  | CUT D3. The helm lowers
D3 | 55.1  | quiet | =       | =       |          |                  | Nothing moves
D4 | 55.2  | snare | =       | =       |          | s=charge a=BACK  | CUT D4. It comes: the charge. STRIKE
D5 | 55.3  | kick  | 1245,400| =       | hit      |                  | CUT D5. He takes the helm on both hands. a-BLOCK. The stump at his back holds them
D5 | 55.4  | kick  | 1250,398| 1357,390|          |                  | The stump cracks, cracks, cracks (three sixteenths)
D6 | 56.1  | snare | 1290,385| 1400,372| hit      |                  | CUT D6. The stump goes. They are through it: a-BACK, his shoes ploughing
D6 | 56.2e | low   | 1455,378| 1560,385|          |                  | Slab pieces at the lens; the line bends south-east
D7 | 56.3  | quiet | 1610,410| 1700,470|          |                  | CUT D7. Between the two: gloves on the lamp, arms shaking. The long slide; only the scrape
D8 | 57.1  | any   | 1735,535| 1820,600| hit      |                  | CUT D8. He stops it dead, a heel from the south-east edge; the lip breaks. a-BACK 520 px in all
D8 | 57.2  | snare | =       | =       |          |                  | It pushes. Nothing gives
D9 | 57.3  | any   | =       | =       |          |                  | CUT D9. He lets the helm come and drops under it
D9 | 57.4  | snare | =       | 1790,575|          |                  | His shoulder is under the hull, knees bent
E1 | 58.1  | snare | 1735,535| 1790,575| hit      | h=lift_and_slam A=OVER | CUT E1. He lifts. The forelegs leave the ground
E1 | 58.1+ | kick  | =       | =       | airb     |                  | The hind legs leave it
E2 | 58.2  | kick  | 1790,575| =       | airb     |                  | CUT E2. Arms locked: the boss over his head, legs treading air
E2 | 58.3+ | soft  | =       | =       | airb     |                  | Held. One shoe sinks an inch into the slab
E3 | 59.1+ | snare | 1770,555| 1770,555| airb     |                  | CUT E3. He runs north-west with it: step 1
E3 | 59.2  | snare | 1740,525| 1740,525| airb     |                  | step 2
E3 | 59.2+ | snare | 1710,495| 1710,495| airb     |                  | step 3
E4 | 59.3  | snare | 1510,470| 1680,470| hit bdown|                  | CUT E4. He brings it down on its back in front of him. OVER: the slab breaks in a star
E4 | 59.4  | kick  | 1505,470| =       | bdown    | h=swing_and_throw A=THROWN | It bounces; he has the long barrel in both hands
E5 | 60.1  | snare | 1510,470| =       | bdown    |                  | CUT E5. He hauls. The boss scrapes round him on its back
E5 | 60.2  | kick  | 1560,590| =       | bdown    |                  | Faster
E5 | 60.3  | kick  | 1680,640| =       | airb     |                  | It leaves the ground
E5 | 60.4  | snare | 1850,470| =       | airb     |                  | Half the turn done, the hull level with his shoulders
E5 | 60.4+ | kick  | 1800,350| =       | airb hit p5 |               | It takes pillar 5
E6 | 61.1  | snare | 1680,300| =       | airb     |                  | CUT E6. The second turn, twice as fast, on the eight sixteenths: the boss a wheel round him
E6 | 61.1e | any   | 1560,350| =       | airb     |                  | (2)
E6 | 61.1+ | any   | 1510,470| =       | airb     |                  | (3)
E6 | 61.1a | any   | 1560,590| =       | airb     |                  | (4)
E6 | 61.2  | any   | 1680,640| =       | airb     |                  | (5)
E6 | 61.2e | any   | 1800,590| =       | airb     |                  | (6)
E6 | 61.2+ | any   | 1850,470| =       | airb     |                  | (7)
E6 | 61.2a | any   | 1800,350| =       | airb     |                  | (8)
E7 | 61.3  | snare | 1680,300| =       | airb     |                  | CUT E7. He lets go. THROWN: 1,440 px west, clean over the arena
E7 | 61.4  | quiet | 960,300 | =       | airb     |                  | Nothing new sounds. The boss crosses the whole arena in the air
F1 | 62.1  | kick  | 240,372 | 1680,470| hit bdown p0 |              | CUT F1. It lands on its back on pillar 0. The heaviest hit of the fight
F1 | 62.2  | low   | =       | 1660,455| bdown    |                  | The top of pillar 0 comes down across it
F2 | 62.3  | kick  | =       | 1580,410| bdown    |                  | CUT F2. Dust. Three bores light in it
F3 | 62.4  | kick  | 250,372 | 1400,360| air      | s=three_beams a=DODGE | CUT F3. Beam 1 across the arena; he is already running and goes over it. STRIKE, dodged
F4 | 63.1  | kick  | =       | 1100,340|          |                  | CUT F4. Beam 2; he slides under it on his knees
F5 | 63.2+ | kick  | =       | 640,345 | air      |                  | CUT F5. Beam 3; he runs up the stump of pillar 1 and turns over it; the beam takes the top of the stump
F5 | 63.3  | snare | =       | 520,360 |          |                  | He lands running: four steps on the sixteenths
F6 | 63.4  | snare | 260,372 | 370,372 | hit air  | h=hammer A=BLOCK | CUT F6. Both fists down. BLOCK: the blades of the helm cross, sparks
F7 | 64.1  | kick  | =       | 360,372 | hit air  | s=helm_butt a=UP | CUT F7. The helm comes up under him. STRIKE lands: a-UP
F8 | 64.2  | kick  | =       | 330,372 | air      |                  | CUT F8. Three card heights up and over the helm, turning backward
F8 | 64.3  | snare | =       | 300,372 | air      |                  | The top of the throw; he tucks
F9 | 65.1  | snare | =       | 330,372 | hit air bdown | h=heel_drop A=OVER | CUT F9. Heel onto the brow. OVER: chin into the floor, hind legs up
F10| 65.2+ | kick  | 250,385 | 95,372  | bdown    |                  | CUT F10. He lands beyond it on the west brink and turns
F10| 65.3  | snare | =       | 150,378 | hit bdown| h=straight_left A=BACK | Straight left into the lamp. BACK: 290 px east on its chin, over the run of four
F11| 65.4  | kick  | 540,400 | 110,385 |          |                  | CUT F11. It digs in, gets its legs under it and turns its guns on him
G1 | 66.1  | kick  | =       | =       |          | s=volley a=BLOCK | CUT G1. Its last volley: three shots (66.1, 66.1+, 66.1a). STRIKE
G1 | 66.2  | quiet | =       | =       |          |                  | The one quiet beat. The shots in the air; his hands open
G2 | 66.3  | snare | =       | =       | hit      |                  | CUT G2. He bats shot 1 aside, left hand. a-BLOCK
G2 | 66.3+ | kick  | =       | =       | hit      |                  | He bats shot 2 aside, right hand. a-BLOCK. Shot 3 goes by his head
G2 | 66.4a | low   | =       | =       | p2       |                  | Shot 2 takes pillar 2 behind him
G3 | 67.1  | kick  | 540,400 | 110,385 | hit      | h=hand_blasts A=BACK blast | CUT G3. Hand blast 1, right hand. BACK: a step with each
G3 | 67.1+ | snare | 560,409 | 125,387 | hit      | blast            | blast 2, left hand. BACK a step
G3 | 67.2+ | kick  | 580,418 | 140,389 | hit      | blast            | blast 3. BACK a step
G4 | 67.3  | snare | 600,427 | 160,392 | hit      | blast            | CUT G4. Hand over hand on the eight sixteenths, walking into it: blast 4
G4 | 67.3e | any   | 624,437 | 180,395 | hit      | blast            | blast 5
G4 | 67.3+ | any   | 648,447 | 200,398 | hit      | blast            | blast 6
G4 | 67.3a | any   | 672,457 | 220,400 | hit      | blast            | blast 7
G4 | 67.4  | any   | 696,467 | 240,402 | hit      | blast            | blast 8; the smoke begins to swallow it
G4 | 67.4e | any   | 720,478 | 260,405 | hit      | blast            | blast 9
G4 | 67.4+ | any   | 745,489 | 280,407 | hit      | blast            | blast 10
G4 | 67.4a | any   | 770,500 | 300,410 | hit      | blast            | blast 11
G5 | 68.1  | kick  | 770,500 | 300,410 |          |                  | CUT G5. He stops. Smoke where the boss was
G5 | 68.1+ | snare | =       | =       |          |                  | The lamp lights in it
G6 | 68.2+ | kick  | =       | =       | hit      | s=bore_shot a=BACK | CUT G6. It fires through the smoke; crossed forearms. STRIKE lands: a-BACK 60 px, onto one knee
G6 | 68.3  | snare | =       | 240,405 |          |                  | His knee ploughs; he stops
G7 | 68.4  | snare | =       | =       |          |                  | CUT G7. Off the knee, both hands together; the light gathers
G7 | 69.1  | kick  | =       | =       |          | h=two_hand_blast A=OVER blast | The last blast, both hands
G8 | 69.2+ | low   | =       | =       | hit      |                  | CUT G8. It takes the boss square
G8 | 69.3  | snare | 790,515 | =       | hit airb |                  | OVER: off its feet backward, plates on the four sixteenths
G8 | 69.4  | snare | 829,544 | =       | bdown    |                  | Down at its mark; the slab cracks round it on the last three sixteenths. The fall follows as it stands
H1 | 70.1  | quiet | 829,544 | 240,405 | bdown    |                  | CUT H1. The band is gone; one held sound. He stands, arms down, and breathes
H1 | 70.3  | quiet | =       | =       | bdown    |                  | One leap
H2 | 71.1  | quiet | =       | 567,742 | bdown    |                  | CUT H2. He lands on his mark and turns to the hole: the stance
H2 | 71.4  | any   | =       | =       | bdown    |                  | The pickup: the first spark in his hands. The power up follows on 72.1
"""

# Marks left on the ground: (from, to, kind, the shot from which it lies there). fa his furrow, fb the boss's plough, dent, hole, star, crater.
MARKS = [
 ((230,470),(232,472),'hole','A1'), ((790,500),(792,502),'hole','A3'), ((1010,516),(1135,490),'fb','A6'), ((980,455),(700,460),'fa','A7'),
 ((855,425),(765,380),'hole','B3'), ((880,395),(1080,405),'fb','B6'), ((1010,395),(720,342),'dent','B8'), ((700,340),(640,335),'fa','B9'),
 ((600,330),(435,300),'crater','C2'), ((460,215),(640,200),'crater','C3'), ((715,250),(717,252),'crater','C3'),
 ((1300,400),(1352,392),'fa','D2'), ((1400,372),(1560,385),'fa','D6'), ((1560,385),(1700,470),'fa','D7'), ((1700,470),(1820,600),'fa','D8'), ((1510,470),(1512,472),'star','E4'), ((1510,470),(1560,590),'dent','E5'),
 ((1500,340),(300,372),'beam','F3'), ((1140,340),(1060,340),'fa','F4'), ((250,385),(540,400),'fb','F10'),
 ((540,400),(770,500),'fb','G4'), ((300,410),(240,405),'fa','G6'),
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
                    'name': NAMES[shot[0]], 'beats': (bar - 1) * 4 + beat - 1})
    return out

def t_of(c): return BAR1 + c['beats'] * BEAT_S
def frame(c, base): return base + int(round((c['beats'] - (FIRST - 1) * 4) * BEAT_S * 60))
END_BEATS = LAST * 4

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
        if cs[i]['beats'] <= cs[i - 1]['beats']: bad.append(('order', cs[i]['label']))
    for c in cs:
        lo, hi = PHRASE[c['k']]
        if not lo <= c['bar'] <= hi: bad.append(('phrase', c['label'], c['shot']))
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
    cs = rows(); fr = [frame(c, base) for c in cs] + [base + int(round((END_BEATS - (FIRST - 1) * 4) * BEAT_S * 60))]
    print(f'Cues of the fight on track bars {FIRST} to {LAST}; {BPM} beats a minute, bar 1 at {BAR1} s; frames at 60 a second, 42.1 on frame {base} (a draft).\n')
    print('| n | bar.beat | shot | track s | frame | to next | boss x,y | arrow x,y | what happens |'); print('|---|---|---|---|---|---|---|---|---|')
    for i, c in enumerate(cs):
        p = c['pos']; print(f"| {i + 1} | {c['label']} | {c['shot']} | {t_of(c):.3f} | {fr[i]} | {fr[i + 1] - fr[i]} | {p[0]}, {p[1]} | {p[2]}, {p[3]} | {c['do']} |")
    print(f'\nEnd of bar {LAST}: frame {fr[-1]}; length {fr[-1] - base} frames = {(fr[-1] - base) / 60:.3f} s.')

def shots(base):
    cs = rows(); ids = []
    for c in cs:
        if c['shot'] not in ids: ids.append(c['shot'])
    first = {s: next(c for c in cs if c['shot'] == s) for s in ids}
    print(f'One row a shot. Frames at 60 a second with 42.1 on frame {base} (a draft). Contacts: bar.beat = frame. Places in page px at the first cue and the last cue of the shot.\n')
    print('| shot | first | last | frames | bars | contacts (frame: who, what) | boss from to | arrow from to |'); print('|---|---|---|---|---|---|---|---|')
    for j, s in enumerate(ids):
        part = [c for c in cs if c['shot'] == s]; f0 = frame(part[0], base)
        f1 = (frame(first[ids[j + 1]], base) if j + 1 < len(ids) else base + int(round((END_BEATS - (FIRST - 1) * 4) * BEAT_S * 60))) - 1
        con = '; '.join(f"{c['label']} = {frame(c, base)}" for c in part if 'hit' in c['pos'][4].split())
        nxt = cs[cs.index(part[-1]) + 1]['pos'] if cs.index(part[-1]) + 1 < len(cs) else part[-1]['pos']
        p, q = part[0]['pos'], nxt
        print(f"| {s} | {f0} | {f1} | {f1 - f0 + 1} | {part[0]['label']} to {part[-1]['label']} | {con or 'none'} | {p[0]}, {p[1]} to {q[0]}, {q[1]} | {p[2]}, {p[3]} to {q[2]}, {q[3]} |")

if __name__ == '__main__':
    a = sys.argv; base = int(a[a.index('--base') + 1]) if '--base' in a else 8868
    if a[1] == 'json': to_json()
    elif a[1] == 'check': sys.exit(check())
    elif a[1] == 'table': table(base)
    elif a[1] == 'shots': shots(base)
