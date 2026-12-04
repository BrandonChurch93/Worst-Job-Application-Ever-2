from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, 'slam-ring' trial 2 (from the east, he flies left to right), 8230 to 8251, your table. DARK ROOM. DRAFT (preview size, draft tier).",
"Join: scratch j21 96784885 = cb4be3a6 + local camera a9dae8a9, with the boss helper's ONE patch of 07:39Z laid on it; sky commit 08095736. Uncommitted.",
"Lens, held still: { on: 'arrow', at: [252, 502], lift: 30, az: -8, el: 28, tall: 235, fov: 44, drop: 0.04 }. MEASURED: he lies at (248.6, 620.0), not at the script's (248, 522).",
"I SEE: he whole in every tile; white, but grey and smeared inside the ring's dust on 8243 and 8244; pillar 2's foot cut by the left edge; he lands before pillar 0's foot."]
fs=(8230,8242,8243,8244,8246,8248,8250,8251); w,h=340,191
W=w*4; hh=20+16*3+4; H=hh+2*(14+h)
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((5,3),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
for i,f in enumerate(fs):
    x=(i%4)*w; y=hh+(i//4)*(14+h); d.text((x+3,y),str(f),fill=(255,220,120),font=F)
    S.paste(Image.open(f'sd661/T5-f{f:06d}.png').convert('RGB').resize((w,h),Image.LANCZOS),(x,y+14))
S.save('sheetSl2-slam-ring.png'); print(S.size,S.size[0]*S.size[1]/1e6,d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]])
