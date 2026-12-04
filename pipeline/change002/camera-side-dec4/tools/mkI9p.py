from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9, the end view of the eased move turned further round, two ways. DARK ROOM, draft tier, tiles 440 px wide.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 at (195, 495),",
"script.ts line 81 at (195, 495), arrow.ts closeRows with his lying rows, the ease on my rows. The move starts as in trial 11 (az -104 el 40 tall 170 at 8317); only its end lens differs.",
"Trial 11 for comparison ended at az -50 (sheet I9n). Under each tile: the least ground between his outline and the pillar's plate, MEASURED on the 960 frame, px at 1920."]
G={('sd460',8452):198,('sd460',8485):226,('sd460',8515):240,('sd461',8452):224,('sd461',8485):262,('sd461',8515):279}
tw=440; th=248; hh=22+16*(len(head)-1)+8
S=Image.new('RGB',(3*(tw+4)+4,hh+2*(th+18)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
for j,(dn,lab) in enumerate((('sd460','WAY A: end lens az -30, el 34, tall 150'),('sd461','WAY B: end lens az -15, el 34, tall 150'))):
    for i,f in enumerate((8452,8485,8515)):
        x=4+i*(tw+4); y=hh+j*(th+18)
        d.text((x+2,y+1),f'{f}  {lab}  gap {G[(dn,f)]} px',fill=(255,220,120),font=F)
        S.paste(Image.open(f'{dn}/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+16))
S.save('sheetI9p-endview.png'); print(S.size,S.size[0]*S.size[1]/1e6)
