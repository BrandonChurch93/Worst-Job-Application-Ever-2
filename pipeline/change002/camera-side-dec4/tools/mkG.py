import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda d,f: Image.open(f'/tmp/k1/{d}/f-{f}.png').convert('RGB')
TREE="Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a."
T2="On it my first cut 228617ba with rows G4 and G8 swapped. No fight trial, no boss patch, no wreck patch. Played = own - 391 here."
tr=[(11778,'G4 first'),(11815,'G4 middle, he fires'),(11839,'G4 last'),(11992,'G8 first, he fires'),(12030,'G8 middle'),(12067,'G8 last')]
sheet2('/tmp/k1/camera-G4-G8-two-shot-from-due-south.png',
 ["DARK ROOM. CAMERA, rows G4 and G8, one more trial: a two-shot from due south. DRAFT, 960x540, each frame whole at 480.",
  TREE,T2,
  "G4: lens('mid', -90, 45, 520, 40, { drop: 0.3 })      G8: lens('mid', -90, 45, 580, 40, { drop: 0.3 })      (in no patch)",
  "MEASURED: his white body 44 to 54 px wide and 28 to 53 tall at 960. I SEE him lean away from the lens; the boss is cut by the foot of the frame."],
 [([( [f"{n}: own {o}, played {o-391} (on j24 {o+566})", "aim between the two, eye due south, 45 up"], O('sd1104-tr',o-391)) for o,n in tr],480,270)], W=960)
cr=lambda im:(im.crop((480,210,960,540)))
W9=lambda d,f: Image.open(f'/tmp/k1/{d}/none-f{f:06d}.png').convert('RGB')
sheet2('/tmp/k1/camera-G8-death-real-size-and-the-near-two-shot.png',
 ["DARK ROOM. CAMERA, row G8 trial: the boss on own 12060, 12064, 12067 at REAL SIZE; the near two-shot. DRAFT.",
  TREE,T2,
  "Top three: cuts x 480 to 960, y 210 to 540 of the 960x540 frame, G8: lens('mid', -90, 45, 580, 40, { drop: 0.3 }).",
  "The two bottom tiles: ANOTHER TREE (join j24 07da4aca, sky 08095736, + my drafts to 4d6cd530 + wiring line + fight TRIAL 4 + wreck 64da4922)."],
 [([( [f"G8 own {o}, played {o-391}: real size cut", "x 480 to 960, y 210 to 540"], cr(O('sd1104-tr',o-391))) for o in (12060,12064,12067)]+
   [(["(empty)",""], Image.new('RGB',(480,330),(18,18,18)))],480,330),
  ([(["G4 at 360: lens('mid', -90, 12, 360, 40), own 11815","played 12381 on j24 (11424 on the tip); whole frame"], W9('sd1102',12381)),
    (["G8 at 440: lens('mid', -90, 12, 440, 40), own 12030","played 12596 on j24 (11639 on the tip); whole frame"], W9('sd1102',12596))],480,270)], W=960)
pr=[]
for o,n in ((11815,'G4'),(12030,'G8'),(12064,'G8')):
    pr.append(([f"{n} own {o}, played {o-391}: THE TIP'S LENS","tip a4eee659 alone (no fight table on it)"], O('sd1104-tip',o-391)))
    pr.append(([f"{n} own {o}, played {o-391}: 77c30c65'S ROW","tip + first cut, this row as in 77c30c65"], O('sd1104-m2',o-391)))
sheet2('/tmp/k1/camera-G4-G8-pair-tip-and-77c30c65.png',
 ["DARK ROOM. CAMERA, rows G4 and G8: the PAIR for the fall-back, the tip's lens and 77c30c65's row. DRAFT, whole at 480.",
  TREE,"Left: the tip alone. Right: tip + my first cut 228617ba with G4, G8 as in 77c30c65. No fight trial, boss patch or wreck patch. Played = own - 391.",
  "77c30c65: G4: lens('mid', -90, 24, 700, 40)      G8: lens('mid', -100, 45, 700, 40)",
  "I SEE on the tip's lens: the boss's hood at the left; him I do not find. On 77c30c65's row: both in frame, the lump burning between them."],
 [(pr,480,270)], W=960)
