import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
import numpy as np, os
from mkS2 import sheet2
def O(p):
    for d in ('c11-tD','c10-tD'):
        f=f'/tmp/k1/o674/{d}/f-{p:05d}.png'
        if os.path.exists(f): return Image.open(f).convert('RGB')
    raise SystemExit(p)
L="lens('mid', -100, 60, 900, 40, { at: [720, 560] })"
TREE=["Tree: Thursday's head bd814772 + overlay 8c0d9379. Sky commit 4d69064a is in it. Boss TRIAL 4 (patch 0d0fb1de). NO patch of the wreck, NO patch of the fight.",
f"MY TRIAL LENS D: G8's second lens alone changed to {L}. First lens, the move own 12018 to 12044 and the cut (H1 from own 12097) as in the film."]
FB=[11640,11650,11656,11660,11664,11668,11670,11672,11676,11684,11698,11704]
head=["ORDER 674. CAMERA, sheet 2. DARK ROOM. MY TRIAL LENS D for the fall. Trial in no commit and in no film. DRAFT tier."]+TREE+[
"Even played frames only. Tiles 320 x 180, one third of 960 x 540. Played = own - 391. Row G8. Strike own 12060, rest from own 12066 as the boss states."]
a=[([f"TRIAL D own {p+391} G8", f"played {p}"], O(p)) for p in FB]
sheet2('/tmp/k1/o674/order674-camera-sheet-2-trial-lens-D-on-boss-trial-4.png', head, [(a,320,180)], lab=2, W=1280)
B=(430,80,890,410); H=(40,150,500,480)
head=["ORDER 674. CAMERA, sheet 2b. DARK ROOM. MY TRIAL LENS D, REAL SIZE. Trial in no commit and in no film. DRAFT tier."]+TREE+[
"Cut out of the 960 x 540 picture, not scaled, 460 x 330 px each: the machine = columns 430 to 890, rows 80 to 410; he = columns 40 to 500, rows 150 to 480.",
"Played = own - 391. Row G8. The last two pictures before the cut are played 11702 and 11704."]
b=[([f"TRIAL D own {p+391}, machine x 430-890 y 80-410", f"played {p}"], O(p).crop(B)) for p in [11668,11670,11672,11702,11704]]
b.append(([f"TRIAL D own {11704+391}, he x 40-500 y 150-480", "played 11704"], O(11704).crop(H)))
sheet2('/tmp/k1/o674/order674-camera-sheet-2b-trial-lens-D-real-size.png', head, [(b,460,330)], lab=2, W=1380)
g=lambda p: np.asarray(O(p).convert('L'),dtype=int)
x=np.abs(g(11702)-g(11704))>=40
print('11702|11704 whole',int(x.sum()),x.size,'col250+',int(x[:,250:].sum()),x[:,250:].size,'machine box',int(x[80:410,430:890].sum()),330*460,'outside box',int(x.sum()-x[80:410,430:890].sum()))
Image.fromarray((x*255).astype('uint8')).save('/tmp/k1/o674/zz-diff-02-04.png')
