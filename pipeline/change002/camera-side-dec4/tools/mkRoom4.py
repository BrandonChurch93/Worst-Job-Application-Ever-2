from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE ROOM, way 4, WHOLE AT 960: frames 9864 and 9929. DARK ROOM. DRAFT (the word from a 1920 draw).",
"Join: j24 (07da4aca), film lengths on (played 13346, 13411), lens patch on src/boss/finish/camera.ts, uncommitted; sky commit 08095736.",
"NEAR.room a { at: palms(170, -35, 75), az: -85, el: 8, tall: 345, fov: 44 } b { at: palms(150, -35, 70), az: -85, el: 8, tall: 322, fov: 44 }; pillar.3 drawn."]
W=960; hh=56
S=Image.new('RGB',(W,hh+1080+61),(18,18,18)); d=ImageDraw.Draw(S)
assert d.textlength(head[0],font=FB)<W-8,d.textlength(head[0],font=FB); d.text((5,2),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]):
    assert d.textlength(l,font=F)<W-8,(l,d.textlength(l,font=F)); d.text((5,20+17*i),l,fill=(225,225,225),font=F)
def tag(x,y,lab):
    w=int(d.textlength(lab,font=F))+8; d.rectangle([x,y,x+w,y+16],fill=(18,18,18)); d.text((x+4,y+1),lab,fill=(255,220,120),font=F)
for i,(f,p,lab) in enumerate([(9864,13346,'9864 (played 13346): white body 109 px tall, 105 px of air to its left'),(9929,13411,'9929 (played 13411): white body 118 px tall, 72 px of air to its left')]):
    S.paste(Image.open(f'sd731/R4-f{p:06d}.png').convert('RGB'),(0,hh+i*540)); tag(0,hh+i*540,lab)
y=hh+1080
for i,(f,p,box) in enumerate([(9864,13346,(1042,593,1522,654)),(9929,13411,(1106,588,1586,649))]):
    S.paste(Image.open(f'sd881/R4hd-f{p:06d}.png').convert('RGB').crop(box),(i*480,y)); tag(i*480,y+45,f'{f}: the word, real size of 1920')
S.save('camera-room-way4-960.png'); print(S.size,S.size[0]*S.size[1]/1e6)
