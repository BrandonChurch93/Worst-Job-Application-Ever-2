from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=HEAD=["CAMERA, THE ROOM ROW OF THE FINISH, 9864 to 9929, WITH 'pillar.3' OUT OF ITS FADE LIST: four ways. DARK ROOM. DRAFT (preview 960, draft tier).",
"Join: scratch j24 07da4aca = wiring draft 7b4c3150 + its hold mend + local camera d0174c91 + fight to 489248d3 + boss scratch 4 to 7; sky commit 08095736.",
"Lengths ON (played 13346, 13382, 13411 = 9864, 9900, 9929). All four uncommitted. Left: the three frames small. Right: 9929, he at real size (300 by 200 of 960 by 540).",
"Drawn and dropped: the eye 32 degrees east (az -65, tall 322 to 300): air on his left, but he is nearly edge-on, grey and thin, his hands a dark lump before him."]
rows=[('R0','WAY 0, the lens as it is (az -97, a palms(108) tall 345, b palms(104) tall 322), the stump standing in the frame. k-shots: red (my stump test).','sd731'),
('R1','WAY 1, the aim east: a palms(165, -35, 75), b palms(146, -35, 70), az -97, tall 345 to 322. k-shots 12 passed, EXIT 0 08:33:13Z.','sd711'),
('R2','WAY 2, the aim as it is, closer: tall 290 to 270, az -97. k-shots 12 passed, EXIT 0 08:47:51Z.','sd711'),
('R4','WAY 4, the eye 12 degrees east and the aim east: az -85, a palms(170, -35, 75) tall 345, b palms(150, -35, 70) tall 322. k-shots 12 passed, EXIT 0 09:09:07Z.','sd731')]
SEE={'R0':'I SEE: he whole, air on his left; the stump a grey soft block at the left edge beside him; the boss whole.','R1':'I SEE: his left wing touches the left edge on 9900 and 9929, no air; feet in; the boss whole; the stump out.','R2':'I SEE: he larger, his left wing at the left edge, no air; the right foreleg of the boss leaves the frame; the stump out.','R4':'I SEE: he whole and white, about 65 px of air on his left at 960 on 9929; the boss to the right edge, its far legs leave the frame; the stump out.'}
W=1204; hh=20+16*3+6; th=200; H=hh+len(rows)*(th+16)
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((5,3),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
mx=0
for r,(t,lab,dr) in enumerate(rows):
    y=hh+r*(th+16); d.text((3,y),lab,fill=(255,220,120),font=F); mx=max(mx,d.textlength(lab,font=F))
    for i,f in enumerate([13346,13382,13411]):
        S.paste(Image.open(f'{dr}/{t}-f{f:06d}.png').convert('RGB').resize((300,169),Image.LANCZOS),(i*301,y+15))
    S.paste(Image.open(f'{dr}/{t}-f013411.png').convert('RGB').crop((0,235,300,435) if t=='R4' else (0,295,300,495)),(904,y+15))
    d.text((3,y+15+172),SEE[t],fill=(225,225,225),font=F); mx=max(mx,d.textlength(SEE[t],font=F))
S.save('sheetRm-room-ways.png'); print(S.size,S.size[0]*S.size[1]/1e6,d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]],mx)
