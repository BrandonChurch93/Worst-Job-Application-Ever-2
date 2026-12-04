from PIL import Image, ImageDraw, ImageFont
import sys
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
common=["Join: scratch j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only: acting draft 2,",
"script.ts line 81 and arrow.ts closeRows at (195, 495), eased lying rows (way A), this lens. One eased push, two keys, no cut, no third lens.",
"Keys az -100, el 60 (was 48), fov 24, lift 18, open 0.6: 8516 aim (197.2, 524.6) tall 98.5; 8682 aim (199.0, 514.6) tall 68.4. He is not moved."]
SH={'u':("ITEM 9 (c4) 'beaten' trial 13, el 60: 8560 and 8600 WHOLE at 960. DARK ROOM. DRAFT (2 samples).",
 "MEASURED at 1920: tip under the top edge 149 px (8560), 144 px (8600); the 140 px over the tip are plain floor; band 243 and 285 px from him.",
 [(8560,'578, 604, 149, 396'),(8600,'484, about 600, 144, 323')],'sheetI9u-8560-8600.png'),
 'v':("ITEM 9 (c4) 'beaten' trial 13, el 60: its two ends, 8516 and 8682, WHOLE at 960. DARK ROOM. DRAFT (2 samples).",
 "MEASURED at 1920: floor around him 150 px or more in both; the dark band (shadow of pillar 0) is 195 px from him at 8516, 389 px at 8682.",
 [(8516,'412, 249 or more, 237, 210'),(8682,'361, 537, 262, 233')],'sheetI9v-8516-8682.png')}
for k,(h0,h4,T,out) in SH.items():
    head=[h0]+common+[h4]
    hh=20+16*4+3; W=960; H=hh+2*(14+540)
    S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
    d.text((5,3),head[0],fill=(255,220,120),font=FB)
    for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
    labs=[]
    for n,(f,note) in enumerate(T):
        y=hh+n*554; lab=f'{f} whole frame at 960. Floor at his left, right, above, below to his outer rim, px at 1920, MEASURED: {note}'; labs.append(d.textlength(lab,font=F))
        d.text((5,y),lab,fill=(255,220,120),font=F)
        S.paste(Image.open(f'sd551/f{f:06d}.png').convert('RGB').resize((960,540),Image.LANCZOS),(0,y+14))
    S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'head widths',d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]],labs)
