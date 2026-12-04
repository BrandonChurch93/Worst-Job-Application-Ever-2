import sys
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9 AFTER, sheet 1 of 2: he lies at (200, 458). DARK ROOM, draft tier. Film frames 8400 and 8620, each in three views.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 (pain.ts),",
"script.ts line 81 at (200, 458), arrow.ts closeRows with his four lying rows (80 px kept clear), my trial lenses: lies-near az -55 el 34, beaten az -180.",
"MEASURED on the 1920 frame, to about 10 px: nearest ground between his outline and the plate, film lens: 8400 about 75 px, 8620 over 200 px. From above: 8400 about 70 px."]
W=1400; tw,th=456,259; gap=10; hh=22+17*(len(head)-1)+8
S=Image.new('RGB',(W,hh+2*(th+18)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((8,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((8,24+17*i),l,fill=(225,225,225),font=F)
cuts={8400:(900,450),8620:(700,690)}
for r,f in enumerate((8400,8620)):
    y=hh+r*(th+18)
    a=Image.open(f'sd280/f{f:06d}.png').convert('RGB'); t=Image.open(f'sd281/f{f:06d}.png').convert('RGB')
    cx,cy=cuts[f]; cy=min(cy,1080-th//2-1)
    tiles=[(a.resize((tw,th),Image.LANCZOS),f'{f} whole frame, small'),(a.crop((cx-tw//2,cy-th//2,cx-tw//2+tw,cy-th//2+th)),f'{f} real-size cut of the 1920 frame, at the plate'),(t.crop((380,300,380+2*tw,300+2*th)).resize((tw,th),Image.LANCZOS),f'{f} from above (proof lens, not in the film), half size')]
    for c,(im,lab) in enumerate(tiles):
        x=5+c*(tw+gap); d.text((x+2,y+1),lab,fill=(255,220,120),font=F); S.paste(im,(x,y+17))
S.save('sheetI9d-after1.png'); print(S.size, S.size[0]*S.size[1]/1e6)
