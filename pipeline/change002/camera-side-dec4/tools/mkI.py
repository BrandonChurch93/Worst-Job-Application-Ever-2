import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda d,o: Image.open(f'/tmp/k1/sd1128-{d}/f-{o-391:05d}.png').convert('RGB')
L={'d10':'az -90 el 35','d11':'az -100 el 35'}
C=eval(sys.argv[1]) if len(sys.argv)>1 else {'d10':(340,200),'d11':(340,200)}
FR=range(12068,12097,4)
head=["DARK ROOM. CAMERA, SCRATCH TRIAL, in no patch: G8 HELD to own 12096 (H1 opens on 12097) on two end lenses. Every 4th frame. DRAFT.",
"Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
"On it my FINAL dc3b0575 and rider (c); under them the boss's whole tree with its SCRATCH death trial, md5 2f483a78. No patch of the fight is laid.",
"Played = own - 391. Only G8's second lens differs from strip (ii): lens('boss', AZ, 35, 420, 46, { lift: 110 }); the cut moved to 12097 is in no patch.",
"Below the strips: a cut of own 12092 and 12096 at the size drawn (960 wide), 280 by 130, on the cap."]
small=[([f"G8 HELD {L[d]}", f"own {o}, played {o-391}"], O(d,o)) for d in ('d10','d11') for o in FR]
cuts=[([f"CUT {L[d]}", f"own {o}, played {o-391}"], O(d,o).crop((C[d][0],C[d][1],C[d][0]+280,C[d][1]+130))) for d in ('d10','d11') for o in (12092,12096)]
sheet2('/tmp/k1/camera-G8-held-to-12096-two-end-lenses-SCRATCH.png', head, [(small,280,158),(cuts,280,130)], lab=2, W=1120)
