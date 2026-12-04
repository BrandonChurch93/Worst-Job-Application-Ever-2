from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE ROOM, THE NEARER TRIAL (trial 6), WHOLE AT 960: frames 9864 and 9929. DARK ROOM. DRAFT (preview 960).",
"Join: j24 (07da4aca), film lengths on (played 13346, 13411), lens patch on src/boss/finish/camera.ts, uncommitted; sky commit 08095736.",
"NEAR.room a { at: palms(155, -35, 75), az: -85, el: 8, tall: 300, fov: 44 } b { at: palms(130, -35, 70), az: -85, el: 8, tall: 280, fov: 44 }; pillar.3 drawn."]
W=960; hh=56
S=Image.new('RGB',(W,hh+1080),(18,18,18)); d=ImageDraw.Draw(S)
assert d.textlength(head[0],font=FB)<W-8,d.textlength(head[0],font=FB); d.text((5,2),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]):
    assert d.textlength(l,font=F)<W-8,(l,d.textlength(l,font=F)); d.text((5,20+17*i),l,fill=(225,225,225),font=F)
def tag(x,y,lab):
    w=int(d.textlength(lab,font=F))+8; d.rectangle([x,y,x+w,y+16],fill=(18,18,18)); d.text((x+4,y+1),lab,fill=(255,220,120),font=F)
for i,(f,p,lab) in enumerate([(9864,13346,'9864 (played 13346): white body 123 px tall, 78 px of air to its left (way 4: 109 and 105)'),(9929,13411,'9929 (played 13411): white body 134 px tall, 51 px of air to its left (way 4: 118 and 72)')]):
    S.paste(Image.open(f'sd891/R6-f{p:06d}.png').convert('RGB'),(0,hh+i*540)); tag(0,hh+i*540,lab)
S.save('camera-room-trial6-960.png'); print(S.size,S.size[0]*S.size[1]/1e6)
