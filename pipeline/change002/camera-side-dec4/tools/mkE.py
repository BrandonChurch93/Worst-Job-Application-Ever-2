import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda d,o: Image.open(f'/tmp/k1/sd1125-{d}/f-{o-391:05d}.png').convert('RGB')
TREE=["Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
      "On it my FINAL dc3b0575 and rider (c); under them the boss's whole tree with its SCRATCH death trial, md5 2f483a78 (it holds the flash mend a066beae).",
      "No patch of the fight is laid. Played = own - 391. H1: lens('arrow', -72, 1, 190, 46, { lift: -9 }).",
      "G8: lens('mid', -100, 45, 700, 40, { over: [0.35, 0.69] }) to lens('boss', -120, 12, 420, 46, { lift: 110 }); the lens is at rest on the boss from own 12045."]
def strip(out, d, owns, head, cut):
    t=[([f"{'G8' if o<cut else 'H1'} own {o}, played {o-391}"], O(d,o)) for o in owns]
    sheet2(out, [head]+TREE, [(t,360,203)], lab=1, W=1080)
strip('/tmp/k1/camera-G8-death-i-as-it-is-12040-12060.png','d4',range(12040,12061,2),"DARK ROOM. CAMERA, rider (c) ON SCRATCH, strip (i) AS IT IS, sheet 1 of 2: every second frame own 12040 to 12060. DRAFT at 360.",12068)
strip('/tmp/k1/camera-G8-death-i-as-it-is-12062-12080.png','d4',range(12062,12081,2),"DARK ROOM. CAMERA, rider (c) ON SCRATCH, strip (i) AS IT IS, sheet 2 of 2: every second frame own 12062 to 12080. DRAFT at 360.",12068)
#strip('/tmp/k1/camera-G8-death-ii-held-to-12076-12058-12080.png','d5',range(12058,12081,2),"DARK ROOM. CAMERA, rider (c) ON SCRATCH, strip (ii) G8 HELD TO OWN 12076, H1 opens on own 12077: every second frame own 12058 to 12080. DRAFT at 360.",12077)
