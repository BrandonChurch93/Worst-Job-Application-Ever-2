import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
import numpy as np
from mkS2 import sheet2
D='/tmp/k1/o674/c18-tY4'
O=lambda p: Image.open(f'{D}/f-{p:05d}.png').convert('RGB')
TREE=["Tree: Thursday's head bd814772 + overlay 8c0d9379. Sky commit 4d69064a is in it. Boss TRIAL 9 (patch ee9a9c11) + the fight's watch trial 1 (patch 6f01a55f). NO patch of the wreck or the arena.",
"MY SIDE LENS Y4, row G8, shots.ts only: the film's high lens to own 11997; own 11997 to 12007 to a follow lens lens('mid', -104, 42, 820, 40, { at: [625, 495], lift: 32 });",
"own 12005 to 12031 eased to the side lens lens('mid', -144, 4, 880, 60, { at: [640, 340], lift: 125, open: 0.1 }); still from own 12031. Cut as in the film (H1 from own 12097)."]
def he(p):
    a=np.asarray(O(p),dtype=int); w=(a.min(axis=2)>=225)&((a.max(axis=2)-a.min(axis=2))<=22)
    w[:, 480:]=False
    ys,xs=np.nonzero(w)
    return (len(ys), xs.min(), xs.max(), ys.min(), ys.max()) if len(ys)>40 else (len(ys),0,0,0,0)
def tiles(fs): return [([f"Y4 own {p+391} G8 | played {p}"], O(p)) for p in fs]
A=list(range(11604,11636,2)); B1=[11640,11644,11648,11652,11656,11660]+list(range(11664,11684,2)); B2=list(range(11684,11706,2))
T3="Even played frames only. Tiles 320 x 180, one third of 960 x 540. Played = own - 391."
sheet2('/tmp/k1/o674/order674-camera-sheet-3a-side-lens-Y4-reel-11604-11634.png', ["ORDER 674. CAMERA, sheet 3a. DARK ROOM. MY SIDE LENS Y4: the hit and the reel, played 11604 to 11634. Trial in no commit, in no film. DRAFT."]+TREE+[T3], [(tiles(A),320,180)], lab=1, W=1280)
sheet2('/tmp/k1/o674/order674-camera-sheet-3b-side-lens-Y4-fall-11640-11682.png', ["ORDER 674. CAMERA, sheet 3b. DARK ROOM. MY SIDE LENS Y4: the tip and the strike, played 11640 to 11682. Trial in no commit, in no film. DRAFT."]+TREE+[T3+" 11640 to 11660 every 4th, 11664 to 11682 every 2nd. Strike own 12060 (the boss)."], [(tiles(B1),320,180)], lab=1, W=1280)
sheet2('/tmp/k1/o674/order674-camera-sheet-3c-side-lens-Y4-rest-11684-11704.png', ["ORDER 674. CAMERA, sheet 3c. DARK ROOM. MY SIDE LENS Y4: to the cut, played 11684 to 11704. Trial in no commit, in no film. DRAFT."]+TREE+[T3+" 11704 is the last even picture before the cut."], [(tiles(B2),320,180)], lab=1, W=1280)
Bx=(480,110,940,440); Hx=(40,200,500,530)
r=[([f"Y4 own {p+391}, machine x 480-940 y 110-440", f"played {p}"], O(p).crop(Bx)) for p in [11668,11670,11672,11702,11704]]
r.append(([f"Y4 own {11704+391}, he x 40-500 y 200-530", "played 11704"], O(11704).crop(Hx)))
sheet2('/tmp/k1/o674/order674-camera-sheet-3d-side-lens-Y4-real-size.png', ["ORDER 674. CAMERA, sheet 3d. DARK ROOM. MY SIDE LENS Y4 at REAL SIZE. Trial in no commit, in no film. DRAFT."]+TREE+["Cut out of the 960 x 540 picture, not scaled, 460 x 330 each: the machine = columns 480 to 940, rows 110 to 440; he = columns 40 to 500, rows 200 to 530. Played = own - 391."], [(r,460,330)], lab=2, W=1380)
g=lambda p: np.asarray(O(p).convert('L'),dtype=int)
print('HE white part (count, x0, x1, y0, y1) left of col 480:')
for p in A+B1+B2: print(p, he(p))
print('REST px changing by 40+:')
for a,b in [(11702,11704)]+[(q,q+2) for q in range(11686,11702,2)]:
    x=np.abs(g(a)-g(b))>=40; print(a,b,'whole',int(x.sum()),'of',x.size,'| right of col 250',int(x[:,250:].sum()),'of',x[:,250:].size,'| machine box',int(x[110:440,480:940].sum()),'of',330*460)
