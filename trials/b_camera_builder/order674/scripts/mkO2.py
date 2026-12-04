import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
import os
def O(p):
    for d in ('c9-th','c8-th'):
        f=f'/tmp/k1/o674/{d}/f-{p:05d}.png'
        if os.path.exists(f): return Image.open(f).convert('RGB')
    raise SystemExit(p)
FB=[11606,11608,11610,11612,11616,11620, 11622,11626,11630,11634,11640,11645, 11650,11655,11660,11664,11668,11669, 11670,11672,11675,11689,11705,11706]
head=["ORDER 674. CAMERA, sheet 1. DARK ROOM. THE FILM'S OWN LENS, nothing of mine changed. Trial in no commit and in no film. DRAFT tier.",
"Tree: Thursday's head bd814772 + overlay 8c0d9379 (film-order, uncommitted). Sky commit 4d69064a is in it. Played = own - 391.",
"It holds the boss's TRIAL 4 (its patch 0d0fb1de). It holds NO patch of the wreck (none has reached me) and NO patch of the fight.",
"Row G8 own 11991 to 12096: high lens to own 12017, the lens moves 12018 to 12044, low lens from 12045. Row H1 from own 12097 (the last tile).",
"Hit own 11997. Lamps and eye to 12018. Tip 12021 to 12059. Strike 12060. Rest from 12066 as the boss states. Tiles 232 x 130 of 960 x 540."]
a=[([f"own {p+391} {'G8' if p<11706 else 'H1'}", f"played {p}"], O(p)) for p in FB]
sheet2('/tmp/k1/o674/order674-camera-sheet-1-film-lens-on-boss-trial-4.png', head, [(a,232,130)], lab=2, W=1392)
