import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda p: Image.open(f'/tmp/k1/o674/c9-th/f-{p:05d}.png' if p!=11606 else '/tmp/k1/o674/c8-th/f-11606.png').convert('RGB')
BOX=(480,40,940,370)
head=["ORDER 674. CAMERA, sheet 1b. DARK ROOM. THE FILM'S OWN LENS, nothing of mine changed. In no commit, in no film. DRAFT tier.",
"Tree: Thursday's head bd814772 + overlay 8c0d9379. Sky commit 4d69064a is in it. Boss TRIAL 4 (patch 0d0fb1de). NO patch of the wreck, NO patch of the fight.",
"REAL SIZE, cut out of the 960 x 540 picture: columns 480 to 940, rows 40 to 370 (460 x 330 px each, not scaled). Played = own - 391. Row G8.",
"The hit, the barrel's path and the hull's drive back: played 11606, 11608, 11610, 11612, 11616, 11620."]
a=[([f"own {p+391} G8, real size, x 480-940 y 40-370", f"played {p}"], O(p).crop(BOX)) for p in [11606,11608,11610,11612,11616,11620]]
sheet2('/tmp/k1/o674/order674-camera-sheet-1b-film-lens-hit-real-size.png', head, [(a,460,330)], lab=2, W=1380)
