import gap10, numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
fs=[8317,8340,8345,8350,8355,8356,8357,8360,8365,8370,8375,8401,8431,8461,8491,8515]
head=["ITEM 9 (a), trial 10: NO CUT at 8356/8357. One lens travels from 'lies' to 'lies-near', 8317 to 8515. DARK ROOM, draft tier, tiles 268 px wide.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 at (195, 495),",
"script.ts line 81 at (195, 495), arrow.ts closeRows with his lying rows, and these lenses: 8317 az -104 el 40 tall 170; 8357 az -98.6 el 39.4 tall 168; 8515 az -50 el 34 tall 150.",
"The move is two straight pieces, slow to 8357, then steady to 8515. It is NOT eased: the rows have no easing. Every 5th frame 8340 to 8375, with 8356 and 8357, then every 30th.",
"Under each tile: the least ground between his outline and the pillar's plate, MEASURED on the 960 frame, in px at 1920. The smoke is not mended on these frames."]
cols=5; tw=268; th=151; hh=22+16*(len(head)-1)+8; rows=-(-len(fs)//cols)
S=Image.new('RGB',(cols*(tw+4)+4,hh+rows*(th+18)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
for i,f in enumerate(fs):
    p=f'sd410/f{f:06d}.png'; x=4+(i%cols)*(tw+4); y=hh+(i//cols)*(th+18)
    n,vis,res=gap10.gap(p,f,None)
    t=f'{f}  {n}  ' + ('no pillar in frame' if not vis else f'gap {res[0]:.0f} px'+(' OVERLAP' if res[2] else ''))
    d.text((x+2,y+1),t,fill=(255,120,120) if (res and res[0]<150) else (255,220,120),font=F)
    S.paste(Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+16)); print(t)
S.save('sheetI9m-onemove.png'); print(S.size,S.size[0]*S.size[1]/1e6)
