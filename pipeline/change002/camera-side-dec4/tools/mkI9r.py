from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9: the cut at 8682 / 8683 into 'turn', two ways of 'beaten'. DARK ROOM, draft tier, preview frames at 480 px.",
"Scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch:",
"acting draft 2 at (195, 495), script.ts line 81 at (195, 495), arrow.ts closeRows with his lying rows, eased lying rows (way A), 'beaten' under trial.",
"The row 'turn' (8683 on: az -120 el 44 tall 200 fov 46) is today's placeholder, the same in both rows; it waits for the acting helper's get-up mend."]
R=[('sd481','TRIAL 9 (pillar in frame): ends az -138 el 27 tall 112 fov 38'),('sd490','PUSH-OUT bent (sheet I9q): ends az -181 el 18 tall 62 fov 24')]
tw=480; th=270; hh=22+16*(len(head)-1)+8
S=Image.new('RGB',(2*(tw+4)+4,hh+2*(th+18)+2),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
for j,(dn,lab) in enumerate(R):
    for i,f in enumerate((8682,8683)):
        x=4+i*(tw+4); y=hh+j*(th+18)
        d.text((x+2,y+1),f'{f}  '+(lab if i==0 else "first frame of 'turn'"),fill=(255,220,120),font=F)
        S.paste(Image.open(f'{dn}/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+16))
S.save('sheetI9r-cut8683.png'); print(S.size,S.size[0]*S.size[1]/1e6, max(d.textlength(l,font=F) for l in head[1:]), d.textlength(head[0],font=FB))
