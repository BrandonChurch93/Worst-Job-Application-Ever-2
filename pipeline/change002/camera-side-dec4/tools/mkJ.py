import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda o: Image.open(f'/tmp/k1/sd1130-d14/f-{o-391:05d}.png').convert('RGB')
head=["DARK ROOM. CAMERA, SCRATCH, in no patch: G8 as ONE MOVE, no cut, held to own 12124 (H1 opens on 12125).",
"Every 4th frame own 12060 to 12124. DRAFT.",
"Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
"On it my FINAL dc3b0575 and rider (c); under them the boss's whole tree with its SCRATCH death trial, md5 2f483a78.",
"No patch of the fight is laid. Played = own - 391. The cut is moved on scratch only.",
"Lens: rider (c)'s az -120 el 12 at rest to own 12066, then round and up to az -90 el 35 by own 12084, held.",
"Below the strip: cuts at the size drawn (960 wide), 270 by 136, on the cap or the heap."]
lab=lambda o: "lens at rest az -120 el 12" if o<=12066 else ("lens moving" if o<12084 else "lens at rest az -90 el 35")
small=[([f"G8 own {o}, played {o-391}", lab(o)], O(o)) for o in range(12060,12125,4)]
C=eval(sys.argv[1])
cuts=[([f"CUT own {o}, played {o-391}", lab(o)], O(o).crop((x,y+7,x+270,y+143))) for o,(x,y) in C.items()]
sheet2('/tmp/k1/camera-G8-one-move-held-to-12124-SCRATCH.png', head, [(small,216,122),(cuts,270,136)], lab=2, W=1080)
