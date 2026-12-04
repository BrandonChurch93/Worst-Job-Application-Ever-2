from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE WARNING 8076 to 8087: a low moving lens behind him (W1) beside the row as it stands. DARK ROOM. DRAFT (preview size, draft tier).",
"Join: scratch j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9, with the boss helper's ONE patch of 07:39Z laid on it; sky commit 08095736.",
"W1, uncommitted: on the arrow, behind him on the line to the boss (az 0 rel), el 14, fov 48, lift 50, drop 0.05, one push tall 250 (8076) to 228 (8087). No cut inside.",
"I SEE: he in the near ground behind the fallen block, grey on top over a white arrow-shaped light on the floor; the boss between two pillars, muzzle lit, soft.",
"I cannot name the warning line with certainty in either lens: as it stands a pale upright pane at the left; in W1 a pale bar with cyan spikes right of the block.",
"NOT in this tree: the boss helper's muzzle charge and floor line. The row before STRAFE ('behind-arrow') is also a low view from behind him: say if the two read as one."]
W=1280; hh=20+16*5+4; H=hh+14+540+14+180
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((5,3),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
def tile(p,x,y,w,h,lab):
    d.text((x+3,y),lab,fill=(255,220,120),font=F); S.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),(x,y+14))
tile('sd651/W-f008084.png',0,hh,960,540,'8084, W1, whole frame at 960')
tile('sd651/f008082.png',970,hh,300,169,'8082, the row as it stands')
tile('sd651/W-f008076.png',970,hh+183,300,169,'8076, W1 (tall 250)')
tile('sd651/W-f008080.png',970,hh+366,300,169,'8080, W1')
tile('sd651/W-f008087.png',0,hh+554,320,180,'8087, W1 (tall 228), the last before the sweep')
im=Image.open('sd651/W-f008087.png').convert('RGB'); c=im.crop((240,150,720,330))
d.text((323,hh+554),'8087, W1, the middle at its real size (480 by 180 of 960 by 540)',fill=(255,220,120),font=F); S.paste(c,(320,hh+568))
im=Image.open('sd651/f008082.png').convert('RGB'); c=im.crop((0,60,480,240))
d.text((803,hh+554),'8082, the row as it stands, its left at real size',fill=(255,220,120),font=F); S.paste(c,(800,hh+568))
S.save('sheetWn-warning.png'); print(S.size,S.size[0]*S.size[1]/1e6,d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]])
