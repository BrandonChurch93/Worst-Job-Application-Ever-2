from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9 (c), trial of 'beaten' with the pillar pushed out. DARK ROOM, draft tier.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736.",
"In scratch only, in no branch: acting draft 2 at (195, 495), script.ts line 81 at (195, 495), arrow.ts closeRows, my lenses.",
"Lens 8516: aim (192, 516), az -167, el 30.5, tall 105, fov 24.",
"Lens 8682: aim (172.5, 506), az -179.6, el 21.4, tall 68, fov 24. One straight push between the two.",
"Whole frames at 718 px wide, not 960: three at 960 are 1.6 MP, over the 1.15 MP cap.",
"Figures under each frame are MEASURED on the 1920 frame."]
cap={8516:"8516  pillar's plate corner in frame at the left edge, gap 431 px at 1920. Bare floor under him 55 px at 960.",
8600:"8600  no pillar in frame. Bare floor under him 172 px at 960: OVER the 90 asked.",
8682:"8682  no pillar in frame. Bare floor under him 75 px at 960."}
tw=718; th=404; hh=22+16*(len(head)-1)+8
S=Image.new('RGB',(tw+8,hh+3*(th+20)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
for i,f in enumerate((8516,8600,8682)):
    y=hh+i*(th+20); d.text((6,y+2),cap[f],fill=(255,120,120) if f==8600 else (255,220,120),font=F)
    S.paste(Image.open(f'sd441/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(4,y+18))
S.save('sheetI9o-pushout.png'); print(S.size,S.size[0]*S.size[1]/1e6)
