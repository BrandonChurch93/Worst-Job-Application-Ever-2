import sys; sys.path.insert(0,'/tmp/k1')
from mkSheet import sheet
from PIL import Image
a=Image.open('/tmp/k1/sd1066/none-f010748.png').convert('RGB'); b=Image.open('/tmp/k1/sd1069/none-f010748.png').convert('RGB')
box=(170,96,790,445)
head=["DARK ROOM. CAMERA: the C8 PAIR at own 10182 (mine 10748, wiring 9791; the sky's cue STAGE2). DRAFT. NOTHING CHANGED in C8.",
"Left: the row as it is (el 20, tall 200). Right: lowered (el 10, tall 195). Drawn el 20 first, then el 10, the same way.",
"Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4;",
"lens table = patch (1), md5 77c30c65; the right side = that table with C8 lowered.",
"Top row: whole frames at 0.646. Bottom row: the same frames cut at real size (1 px of the 960 frame = 1 px here), x 170 to 790, y 96 to 445.",
"MEASURED by mask at 960: el 20: he 237 wide, 275 tall, 29,938 px. el 10 tall 195: 256 wide, 274 tall, 30,876 px. The same frame of the fight on both.",
"I SEE: el 20: almost no sky, a dark soft near shape top left. el 10: the horizon at about 0.3 of the height from the top, sky above;",
"a hull plate stands behind and beside him on both."]
tiles=[(['C8 own 10182 | mine 10748 | wiring 9791: AS IT IS, el 20, tall 200','whole frame at 0.646'],a),(['C8 own 10182 | mine 10748 | wiring 9791: LOWERED, el 10, tall 195','whole frame at 0.646'],b),
(['AS IT IS, el 20: real size cut','x 170 to 790, y 96 to 445'],a.crop(box)),(['LOWERED, el 10 tall 195: real size cut','x 170 to 790, y 96 to 445'],b.crop(box))]
sheet('/tmp/k1/camera-C8-pair-own-10182.png',head,tiles,620,349,2,2)
