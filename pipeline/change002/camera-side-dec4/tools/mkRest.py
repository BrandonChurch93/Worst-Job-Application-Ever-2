import sys; sys.path.insert(0,'/tmp/k1')
from mkSheet import sheet
from PIL import Image, ImageDraw
a=Image.open('/tmp/k1/sd1075/none-f010990.png').convert('RGB')
m=a.copy(); d=ImageDraw.Draw(m)
G=(0,255,0); C=(0,220,255); Y=(255,255,0)
plate=[(624,492),(874,558),(868,456),(675,418)]; body=[(662,432),(842,470),(844,410),(695,385)]
d.polygon(plate,outline=G); d.polygon(body,outline=G)
for p,q in zip(plate,body): d.line([p,q],fill=G)
top0=[(888,430),(1010,497),(1344,470),(1169,412)]; top1=[(903,305),(1034,343),(1380,328),(1192,295)]
d.polygon(top0,outline=C); d.polygon(top1,outline=C)
for p,q in zip(top0,top1): d.line([p,q],fill=C)
d.ellipse([484-60,274-75,484+60,274+75],outline=Y,width=2)
d.text((630,500),'STUMP of pillar 4 (reckoned outline)',fill=G); d.text((770,285),'TOP (reckoned, lies off right)',fill=C); d.text((430,180),'HE (reckoned middle)',fill=Y)
box=(340,150,960,499)
head=["DARK ROOM. CAMERA: HIS REST at file 9287 to 9329 (own 10411 to 10451, row fight-D5), one drawn frame, the wreck's stump patch ON (md5 64da4922). DRAFT.",
"Frame: own 10424 | mine 10990 | wiring 10033. Lens of the row: on him, az -60, el 10, tall 240. Drawn 00:47Z Dec 3. NOTHING MENDED in this row.",
"Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4 + the wreck's patch; lens table = patch (1), md5 77c30c65.",
"Top: the whole frame at 0.646, plain and marked. Bottom: cut at real size (1 px of the 960 frame = 1 px here), x 340 to 960, y 150 to 499, plain and marked.",
"Marks are RECKONED from the layout and the wreck's plan on this tree: green = stump of cut pillar 4 (foot plate and torn body), cyan = its lying top, yellow = him.",
"RECKONED on this tree: the top lies at 37.8 degrees (the lens asks 95.1; the wreck's own search turns it one radian), so it lies RIGHT of the stump, not behind it.",
"I SEE: the stump stands whole at the right; a pale faceted lump at the right edge is the top's torn end; he is hidden behind the boss's leg: an open hand, an arm, a shoe.",
"That is a FAULT of this row's lens and is not in my reckoned table. RECKONED: he is 115 floor units west of the stump's middle; the top lies on the stump's other side."]
tiles=[(['own 10424 | mine 10990 | wiring 10033: PLAIN','whole frame at 0.646'],a),(['own 10424 | mine 10990 | wiring 10033: MARKED','whole frame at 0.646'],m),
(['PLAIN: real size cut','x 340 to 960, y 150 to 499'],a.crop(box)),(['MARKED: real size cut','x 340 to 960, y 150 to 499'],m.crop(box))]
sheet('/tmp/k1/camera-rest-D5-own-10424-marked.png',head,tiles,620,349,2,2)
