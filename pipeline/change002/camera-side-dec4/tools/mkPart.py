import sys; sys.path.insert(0,'/tmp/k1')
from mkSheet import sheet
def p(own): return f'/tmp/k1/sd1065/none-f{own+566:06d}.png'
def lab(row,own,l2,l3): return [f'fight-{row} own {own} | mine {own+566} | wiring {own-391}', l2, l3]
head=["DARK ROOM. CAMERA: the rows of the fight where he may be lost IN PART, one drawn frame of each. DRAFT, whole frames at 0.36. NOTHING MENDED.",
"Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4; lens table = patch (1), md5 77c30c65. Drawn 00:09Z to 00:13Z Dec 3.",
"Counts on every tile: the fight's OWN frame, my played frame (own + 566), wiring's played frame (own - 391). Line 2 = what the row's lens is on. Line 3 = what I SEE on the drawn frame.",
"My reckoned table lists NINE such rows, not four; all nine are here. He whole: B4, B6, C4, D8, G3. FAULTS: D3 (the boss's leg covers him), F8 (boss cut by the right edge, he not in it).",
"D1 and E1 (lens on the boss): the boss stands at the right third (D1) and the left edge (E1), not mid frame; he is not in D1; in E1 he is mid frame, legs behind near rubble."]
tiles=[
(lab('B4',9453,'lens on him','he whole, plain'),p(9453)),
(lab('B6',9549,'lens on him','he whole, mid small, plain'),p(9549)),
(lab('C4',9996,'lens on him','he whole, small, by a lava jet taller than him'),p(9996)),
(lab('D1',10275,'lens on the boss, el -10, tall 440','boss at the right third, he not in it: FAULT'),p(10275)),
(lab('D3',10340,'lens on him, tall 110, el 4','boss leg covers him, a hand and arm seen: FAULT'),p(10340)),
(lab('D8',10620,'lens on him','he with the beam, rubble in front of him'),p(10620)),
(lab('E1',10698,'lens on the boss, el -14, tall 420','boss legs at left edge; he mid, legs in rubble'),p(10698)),
(lab('F8',11589,'lens on the boss, el 3, tall 380','boss cut at the right edge, he not in it: FAULT'),p(11589)),
(lab('G3',11747,'lens on him','he whole from above, plain'),p(11747)),
]
sheet('/tmp/k1/camera-nine-part-rows-drawn.png',head,tiles,350,197,4,3)
