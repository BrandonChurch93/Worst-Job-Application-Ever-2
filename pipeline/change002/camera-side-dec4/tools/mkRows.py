import sys; sys.path.insert(0,'/tmp/k1')
from mkSheet import sheet
def p(own): return f'/tmp/k1/sd1065/none-f{own+566:06d}.png'
def lab(row,own,l2,l3): return [f'fight-{row} own {own} | mine {own+566} | wiring {own-391}', l2, l3]
head=["DARK ROOM. CAMERA: the ten rows of the fight where he may be lost, one drawn frame from the middle of each. DRAFT, whole frames at 0.36. NOTHING MENDED.",
"Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4; lens table = patch (1), md5 77c30c65. Drawn 00:09Z to 00:13Z Dec 3.",
"Counts on every tile: the fight's OWN frame, my played frame (own + 566), wiring's played frame (own - 391). Line 2 = what the row's lens is on. Line 3 = what I SEE on the drawn frame.",
"MEANT SO (lens on the boss or the room): B9, E5, F6, G5. FAULTS (lens on him and he is cut): A7, B8, E3, H1. FAULTS (lens on the boss): C5 he cut by the edge; F1 the boss is not in the frame.",
"E5 and F6: he is about 60 and 50 px tall at 960 (120 and 100 at 1920): small, whole. F1: RECKONED from the fight's boss place the boss stands mid frame; DRAWN it does not; cause not yet proven."]
tiles=[
(lab('A7',9278,'lens on him, tall 150, el 4','tip cut by the top edge, feet at the bottom: FAULT'),p(9278)),
(lab('B8',9696,'lens on him, tall 180, el 3','head down, cut by the bottom edge: FAULT'),p(9696)),
(lab('B9',9753,'lens on the boss, tall 420','hull large in front; he far left, tiny: MEANT'),p(9753)),
(lab('C5',10030,'lens on the boss, tall 420','boss framed; he cut by the bottom edge: FAULT'),p(10030)),
(lab('E3',10843,'lens on him, tall 160, el 2','head out of the top, beam across him: FAULT'),p(10843)),
(lab('E5',10975,'lens on him, the room, tall 720','he small, whole; boss cut at bottom left: MEANT'),p(10975)),
(lab('F1',11194,'lens on the boss, el -8, tall 520','no boss mid frame, a barrel at the right: FAULT'),p(11194)),
(lab('F6',11450,'lens on him, the room, tall 560','he small at the bottom right, whole: MEANT'),p(11450)),
(lab('G5',11858,'lens on the boss, tall 340','boss whole, he not in it: MEANT'),p(11858)),
(lab('H1',12107,'lens on him, tall 120, el 1','fills the frame, cut top and bottom: FAULT'),p(12107)),
]
sheet('/tmp/k1/camera-ten-rows-drawn.png',head,tiles,350,197,4,3)
