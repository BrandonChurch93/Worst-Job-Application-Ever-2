import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda d,o: Image.open(f'/tmp/k1/sd1127-{d}/f-{o-391:05d}.png').convert('RGB')
L={'d7':'az -100 el 25','d8':'az -90 el 35','d9':'az -100 el 45'}
C={'d7':(430,180),'d8':(410,165),'d9':(410,160)}
FR=(12044,12052,12060,12066)
head=["DARK ROOM. CAMERA, SCRATCH TRIAL, in no patch: three end lenses for G8 to look for the eye slit. Own 12044, 12052, 12060, 12066. DRAFT.",
"Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
"On it my FINAL dc3b0575 and rider (c); under them the boss's whole tree with its SCRATCH death trial, md5 2f483a78. No patch of the fight is laid.",
"Played = own - 391. Only G8's second lens differs from rider (c): lens('boss', AZ, EL, 420, 46, { lift: 110 }); rider (c) has az -120 el 12.",
"Top: the whole frame small. Below: a cut of each frame at the size drawn (960 wide), 290 by 170, on the dark block and the cap."]
small=[([f"{L[d]}", f"own {o}, played {o-391}"], O(d,o)) for d in ('d7','d8','d9') for o in FR]
cuts=[([f"CUT {L[d]}", f"own {o}, played {o-391}"], O(d,o).crop((C[d][0],C[d][1],C[d][0]+290,C[d][1]+170))) for d in ('d7','d8','d9') for o in FR]
sheet2('/tmp/k1/camera-G8-eye-slit-three-end-lenses-SCRATCH.png', head, [(small,193,109),(cuts,290,170)], lab=2, W=1160)
