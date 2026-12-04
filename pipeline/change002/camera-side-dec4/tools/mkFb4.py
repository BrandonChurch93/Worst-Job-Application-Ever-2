from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE FIRST BLOW, A3 OLD AND TURNED, own 9039 (the contact). DARK ROOM. DRAFT (preview 960, draft tier).",
"Join: scratch j24 07da4aca = wiring draft 7b4c3150 + its hold mend + local camera d0174c91 + fight to 489248d3 + boss scratch 4 to 7 + the acting's",
"OLDER trial fist; sky commit 08095736. Lengths ON (played = own + 566). Uncommitted. Not in the tree: the fight's mended core, the new plate throw.",
"MEASURED on the turned lens: his white body 74 px wide, 108 tall at 960 on 9039 (old: 74 wide, 100 tall). Eight frames whole at 960 are 4.1 MP: two fit."]
W=960; hh=20+16*3+2; H=hh+2*(14+540)
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((5,3),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
def tile(p,y,lab):
    d.text((3,y),lab,fill=(255,220,120),font=F); S.paste(Image.open(p).convert('RGB'),(0,y+14))
tile('sd751/T0-f009605.png',hh,"OLD, due south: lens('mid', -90, 4, 420, 46, { at: [790, 590], lift: 175 }). 9039 whole at 960.")
tile('sd791/T2-f009605.png',hh+554,"TURNED 20 degrees to the west of south: lens('mid', -110, 4, 420, 46, { at: [790, 590], lift: 175 }). 9039 whole at 960.")
S.save('sheetFb4-first-blow-turned.png'); print(S.size,S.size[0]*S.size[1]/1e6,d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]])
