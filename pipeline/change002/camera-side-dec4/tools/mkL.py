import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda o: Image.open(f'/tmp/k1/sd1134-h1/f-{o-391:05d}.png').convert('RGB')
TREE=["Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
"On it my FINAL dc3b0575 and the held rider 6681f696 (its own shots.ts). NO boss patch, no patch of the fight or of acting.",
"Played = own - 391. G8's lens at rest: lens('boss', -120, 12, 420, 46, { lift: 110 }). Tiles at half size, 480 by 270."]
for n,fs in ((1,range(12086,12092)),(2,range(12092,12097))):
    t=[([f"G8 HELD own {o}, played {o-391}"], O(o)) for o in fs]
    sheet2(f'/tmp/k1/camera-G8-held-every-frame-12086-12096-COMMITTED-{n}-of-2.png', [f"DARK ROOM. CAMERA, G8 held on the COMMITTED boss, EVERY frame own {fs[0]} to {fs[-1]}, sheet {n} of 2. DRAFT."]+TREE, [(t,480,270)], lab=1, W=960)
