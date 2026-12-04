import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
a=Image.open('/tmp/k1/sd1122-n9/f-08673.png').convert('RGB'); b=Image.open('/tmp/k1/sd1123-n9/f-08673.png').convert('RGB')
box=(305,335,521,443)
z=lambda im: im.crop(box).resize((648,324),Image.NEAREST)
t1=[(["DRAFT tier (2 samples a frame): own 9064, played 8673","real-size cut x 305 to 521, y 335 to 443 of the 960 frame, each dot 3 by 3"], z(a)),
    (["REVIEW tier (8 samples a frame): own 9064, played 8673","the same cut, each dot 3 by 3"], z(b))]
t2=[(["DRAFT tier: own 9064, played 8673","the whole 960 frame at 648"], a),(["REVIEW tier: own 9064, played 8673","the whole 960 frame at 648"], b)]
sheet2('/tmp/k1/camera-A3-comb-lines-draft-and-review-tier.png',
 ["DARK ROOM. CAMERA, row A3, one frame at two tiers: the comb lines on his arm the acting helper saw. Nothing else differs.",
  "Tree: wiring's tip a4eee659, its overlay on (film-order ee6472c2); it holds sky 08095736, its last sky commit is 4d69064a.",
  "On it my FINAL dc3b0575 alone: no patch of the fight, the boss or the acting helper is laid. Played = own - 391.",
  "A3 as in the final: its first lens has open 0.5. Drawn too at draft without that word: the stepped rim was the same (not on this sheet)."],
 [(t1,648,324),(t2,648,365)], W=1296)
