import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
O=lambda o: Image.open(f'/tmp/k1/sd1133-d6/f-{o-391:05d}.png').convert('RGB')
head=["DARK ROOM. CAMERA, the held row on the COMMITTED boss: G8 held to own 12096, H1 from own 12097. DRAFT.",
"Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
"On it my FINAL dc3b0575 and the held rider 6681f696. NO boss patch, no patch of the fight or of acting. Played = own - 391.",
"G8's lens as in rider (c): lens('boss', -120, 12, 420, 46, { lift: 110 }) at rest from own 12045. H1 opens on beat 70.2.",
"G8: every 2nd frame own 12068 to 12096. H1: every 4th frame own 12098 to 12146."]
g=[([f"G8 HELD own {o}", f"played {o-391}"], O(o)) for o in range(12068,12097,2)]
h=[([f"H1 own {o}", f"played {o-391}"], O(o)) for o in range(12098,12147,4)]
sheet2('/tmp/k1/camera-G8-held-to-12096-H1-from-12097-COMMITTED-boss.png', head, [(g,216,122),(h,216,122)], lab=2, W=1080)
