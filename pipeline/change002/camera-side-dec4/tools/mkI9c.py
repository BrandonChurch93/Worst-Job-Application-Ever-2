from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9 AFTER, sheet 2 of 2: each lens from HIT2 to the rise, he lies at (200, 458). DARK ROOM, draft tier, whole film frames small.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 (pain.ts), script.ts line 81",
"at (200, 458), arrow.ts closeRows with his four lying rows, my trial lenses (lies az -180 el 14; lies-near az -55 el 34; beaten az -180; turn from az -120 el 44). Bottom row: proof lens from above.",
"SEEN: in the air at 8250, flat at 8251. Flat until 8713, tip lifted at 8714, on his feet at 8717. NOT MET: from 8705 to 8713 he moves about 20 page px east while flat; from 8714 his tip crosses the foot of the pillar."]
tiles=[('sd280',8262,'hit2 8262'),('sd280',8320,'lies 8320'),('sd280',8400,'lies-near 8400'),('sd282',8515,'lies-near 8515, its last frame'),
('sd280',8516,'beaten 8516'),('sd280',8620,'beaten 8620'),('sd282',8680,'beaten 8680'),('sd280',8689,'turn 8689'),
('sd280',8707,'turn 8707'),('sd282',8713,'turn 8713, last frame flat'),('sd282',8714,'turn 8714, tip lifted'),('sd282',8717,'turn 8717, on his feet'),
('top',8250,'from above 8250, in the air'),('top',8251,'from above 8251, at rest'),('top',8689,'from above 8689'),('top',8713,'from above 8713, about 20 page px east')]
tw,th=320,180; cols=4; hh=22+16*(len(head)-1)+8; W=cols*(tw+6)+6
S=Image.new('RGB',(W,hh+4*(th+16)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
for i,(src,f,lab) in enumerate(tiles):
    x=6+(i%cols)*(tw+6); y=hh+(i//cols)*(th+16)
    if src=='top': im=Image.open(f'sd283/f{f:06d}.png').convert('RGB').crop((200,170,200+320,170+180))
    else: im=Image.open(f'{src}/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
    d.text((x+2,y+1),lab,fill=(255,220,120),font=F); S.paste(im,(x,y+15))
S.save('sheetI9e-after2.png'); print(S.size, S.size[0]*S.size[1]/1e6)
