from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE ROOM, trial 6, THE MOVE: 9864, 9877, 9890, 9903, 9916, 9929, each whole. DARK ROOM. DRAFT (preview 960, set down to 466).",
"Join: j24 (07da4aca), film lengths on (played 13346 to 13411), lens patch on src/boss/finish/camera.ts, uncommitted; sky commit 08095736.",
"NEAR.room a { at: palms(155, -35, 75), az: -85, el: 8, tall: 300, fov: 44 } b { at: palms(130, -35, 70), az: -85, el: 8, tall: 280, fov: 44 }; pillar.3 drawn.",
"Two rows of three at 466 px: one row of six at 480 is 2880 px wide, over the 1400 of a sheet."]
w,h=466,262; W=3*w; hh=20+17*3+4
S=Image.new('RGB',(W,hh+2*(h+16)),(18,18,18)); d=ImageDraw.Draw(S)
assert d.textlength(head[0],font=FB)<W-8; d.text((5,2),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]):
    assert d.textlength(l,font=F)<W-8,l; d.text((5,20+17*i),l,fill=(225,225,225),font=F)
fr=[(9864,13346),(9877,13359),(9890,13372),(9903,13385),(9916,13398),(9929,13411)]
for k,(f,p) in enumerate(fr):
    x=(k%3)*w; y=hh+(k//3)*(h+16)
    d.text((x+3,y+1),f'{f} (played {p})',fill=(255,220,120),font=F)
    S.paste(Image.open(f'sd891/R6-f{p:06d}.png').convert('RGB').resize((w,h),Image.LANCZOS),(x,y+16))
S.save('camera-room-trial6-move-6-frames.png'); print(S.size,S.size[0]*S.size[1]/1e6)
