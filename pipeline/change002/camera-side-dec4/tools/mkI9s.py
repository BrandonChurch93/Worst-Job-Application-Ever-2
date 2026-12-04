from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9 (c2): frame 8516 of the bent push-out with tall 76 (was 80). DARK ROOM, draft, whole frame at 960 px.",
"Scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch:",
"acting draft 2 at (195, 495), script.ts line 81 at (195, 495), arrow.ts closeRows with his lying rows, eased lying rows (way A),",
"the bent lens of 'beaten' (not committed). Key at 8516: aim (175, 505) az -180 el 24 tall 76 fov 24; keys at 8600 and 8682 as on sheet I9q.",
"MEASURED: him x 410 to 1438, y 355 to 1032 at 1920; floor under him 24 px at 960 (9 px at 8540, his lowest, on a preview frame)."]
tw=960; th=540; hh=22+16*(len(head)-1)+8
S=Image.new('RGB',(tw+8,hh+th+6),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
S.paste(Image.open('sd501/f008516.png').convert('RGB').resize((tw,th),Image.LANCZOS),(4,hh))
S.save('sheetI9s-8516.png'); print(S.size,S.size[0]*S.size[1]/1e6, max(d.textlength(l,font=F) for l in head[1:]), d.textlength(head[0],font=FB))
