import sys; sys.path.insert(0,'/tmp/k1')
from proj import *
from mkSheet import sheet
from PIL import Image, ImageDraw
T=pose((222,378),0,-90,89.5,200,20); S=pose((222,378),10,-90,3,110,20)
px,py=185,372
def bx(P,half,z): return [proj(P,room(px+dx,py+dy,z)) for dx,dy in [(-half,-half),(half,-half),(half,half),(-half,half)]]
def whole(a):
    c=Image.new('RGB',(500,312),(18,18,18)); c.paste(a.resize((500,281),Image.LANCZOS),(0,15)); return c
tiles=[]; ws=[]; cs=[]
for name,P,f,lab in [('top',T,8867,'STRAIGHT ABOVE (el 89.5)'),('side',S,8868,'FROM THE SOUTH SIDE (el 3)')]:
    a=Image.open(f'/tmp/k1/sd1078/none-f{f:06d}.png').convert('RGB'); b=a.copy(); d=ImageDraw.Draw(b)
    d.polygon(bx(P,38,0),outline=(0,255,0)); d.polygon(bx(P,38,7),outline=(255,255,0)); d.polygon(bx(P,28,7),outline=(0,200,255))
    cx,cy=proj(P,room(223,378,7)); crop=(int(cx-83),int(cy-52),int(cx+83),int(cy+52))
    ws.append(([f'{lab}: whole frame at 0.52','mine %d'%f],whole(a)))
    cs.append(([f'{lab}: PLAIN, 3 times real size',f'x {crop[0]} to {crop[2]}, y {crop[1]} to {crop[3]} of the 960 frame'],a.crop(crop).resize((500,312),Image.NEAREST)))
    cs.append(([f'{lab}: OUTLINE DRAWN IN, 3 times real size','green plate at the floor, yellow plate top, cyan body'],b.crop(crop).resize((500,312),Image.NEAREST)))
head=["DARK ROOM. CAMERA: HIS TIP AT THE PLINTH. Wiring's played 7910 = my played 8867 = file 8551 (row 'beaten').",
"Two probe lenses on that one lying pose, DRAFT: straight above and from the south side. Probe only: no lens of the film is changed.",
"Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + wiring line (way A) + fight TRIAL 4 + wreck patch 64da4922.",
"Outline RECKONED from the layout: pillar.0 at page (185, 372), foot plate 76 wide and 7 high, body 56 wide. He lies at page (256, 384).",
"MEASURED on the view from above (2.7 px of the 960 frame = 1 floor unit): his dark tip reaches 25 px = 9 floor units WEST of the",
"plate's east edge: it lies OVER the plinth's plate, and ends 4 px (1.5 units) short of the column body. NOT CLEAR of the plinth.",
"I SEE from the side: the crumpled dark tip sits on the plate's top edge at its east end. Not proven: whether it cuts into the plate."]
sheet('/tmp/k1/camera-tip-at-plinth-played-7910.png',head,ws+cs[0:2]+cs[2:4],500,312,2,2)
