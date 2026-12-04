from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9 (c2): 'beaten' with the pillar out of frame, one eased move 8516 to 8682 bent through a key at 8600. DARK ROOM. Whole frames at 628 px.",
"Tier: DRAFT (2 samples) on 8516, 8560, 8682; 8600 at REVIEW (8 samples), drawn once by the Builder's word. No cut inside 8516 to 8682; he is not moved; no part of the pillar or its plate in any frame.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 at (195, 495), script.ts",
"line 81 at (195, 495), arrow.ts closeRows with his lying rows, the eased lying rows (way A), and on 'beaten' a third lens the move bends through. fov 24, lift 18, open 0.6.",
"Keys: 8516 aim (176.5, 505) az -180 el 24 tall 80;  8600 aim (194, 500) az -180 el 23 tall 64;  8682 aim (169, 500) az -181 el 18 tall 62.  Under each: floor below him, px at 960, MEASURED."]
T=[('sd491',8516,'draft','floor under him 29 px'),('sd491',8560,'draft','floor under him 189 px (he is up on his edge)'),('sd492',8600,'REVIEW, 8 samples','floor under him about 100 to 115 px'),('sd491',8682,'draft','floor under him 74 px')]
tw=628; th=353; hh=22+16*(len(head)-1)+8
S=Image.new('RGB',(2*(tw+4)+4,hh+2*(th+18)+2),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
for n,(dn,f,tier,note) in enumerate(T):
    x=4+(n%2)*(tw+4); y=hh+(n//2)*(th+18)
    d.text((x+2,y+1),f'{f}  {tier}  {note}',fill=(255,220,120),font=F)
    S.paste(Image.open(f'{dn}/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+16))
S.save('sheetI9q-bent.png'); print(S.size,S.size[0]*S.size[1]/1e6, max(d.textlength(l,font=F) for l in head[1:]), d.textlength(head[0],font=FB))
