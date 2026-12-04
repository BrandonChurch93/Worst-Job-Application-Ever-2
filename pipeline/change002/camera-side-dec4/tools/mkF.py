import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda d,o: Image.open(f'/tmp/k1/sd1126-{d}/f-{o-391:05d}.png').convert('RGB')
TREE=["Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
      "On it my FINAL dc3b0575 and rider (c); under them the boss's whole tree with its SCRATCH death trial, md5 2f483a78 (it holds the flash mend a066beae).",
      "No patch of the fight is laid. Played = own - 391. The held lens: lens('boss', -120, 12, 420, 46, { lift: 110 }), at rest from own 12045 as in strip (i).",
      "TWO SCRATCH FORMS, a cut moved off 70.1 (own 12068), in no patch: H1 opens on own 12077 (one frame after 70.1e), or on own 12097 (70.2)."]
t=[([f"G8 HELD own {o}, played {o-391}", "both forms" if o<=12076 else "only if H1 opens on 12097"], O('d6',o)) for o in range(12068,12091,2)]
sheet2('/tmp/k1/camera-G8-death-ii-held-12068-12090.png', ["DARK ROOM. CAMERA, rider (c) ON SCRATCH, strip (ii) G8 HELD past own 12068, sheet 1 of 2: every 2nd frame own 12068 to 12090. DRAFT, 360."]+TREE, [(t,360,203)], lab=2, W=1080)
ta=[([f"G8 HELD own {o}, played {o-391}", "only if H1 opens on 12097"], O('d6',o)) for o in (12092,12094,12096)]+[([f"H1 own {o}, played {o-391}", "H1 opened on 12097"], O('d6',o)) for o in (12098,12100)]
tb=[([f"H1 own {o}, played {o-391}", "H1 opened on 12077"], O('d5',o)) for o in (12078,12082,12086,12090,12094,12096)]
sheet2('/tmp/k1/camera-G8-death-ii-held-12092-12100-and-H1.png', ["DARK ROOM. CAMERA, rider (c) ON SCRATCH, strip (ii), sheet 2 of 2: own 12092 to 12100, H1 opens on 12097; below, H1 opens on 12077. DRAFT."]+TREE, [(ta,360,203),(tb,360,203)], lab=2, W=1080)
