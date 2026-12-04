import sys; sys.argv=['x','0']
import gap11, numpy as np, math
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
fs=[8317,8332,8347,8362,8377,8392,8407,8422,8437,8452,8467,8482,8497,8512,8515]
head=["ITEM 9 (a2), trial 11: ONE EASED MOVE 8317 to 8515, no cut, slow in and slow out. DARK ROOM, draft tier, tiles 268 px wide, every 15th frame.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 at (195, 495),",
"script.ts line 81 at (195, 495), arrow.ts closeRows with his lying rows, an ease on my rows (shots.ts), lens az -104 el 40 tall 170 at 8317 to az -50 el 34 tall 150 at 8515.",
"Under each tile: the turn in degrees a frame (RECKONED from the ease); how far his outline's edges moved since the tile before, px at 1920 (MEASURED, the largest of its",
"four edges); the least ground between his outline and the pillar's plate, px at 1920 (MEASURED on the 960 frame). The smoke is not mended on these frames."]
cols=5; tw=268; th=151; hh=22+16*(len(head)-1)+8; rows=-(-len(fs)//cols)
S=Image.new('RGB',(cols*(tw+4)+4,hh+rows*(th+32)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
prev=None
for i,f in enumerate(fs):
    p=f'sd440/f{f:06d}.png'; x=4+(i%cols)*(tw+4); y=hh+(i//cols)*(th+32)
    n,vis,res=gap11.gap(p,f,f'/tmp/k1/ov11/n-{f}.png')
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); m=gap11.him(a); yy,xx=np.nonzero(m); bb=(xx.min(),xx.max(),yy.min(),yy.max())
    u=(f-8317)/199; rate=54*6*u*(1-u)/199
    sh='' if prev is None else f'  moved {max(abs(bb[j]-prev[j]) for j in range(4))*2} px'
    prev=bb
    t1=f'{f}  {n}  turn {rate:.2f} deg/f'; t2=('no pillar in frame' if not vis else f'gap {res[0]:.0f} px'+(' OVERLAP' if res[2] else ''))+sh
    d.text((x+2,y+1),t1,fill=(255,220,120),font=F); d.text((x+2,y+15),t2,fill=(255,120,120) if (res and res[0]<150) else (200,230,200),font=F)
    S.paste(Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+30)); print(t1,'|',t2)
S.save('sheetI9n-eased.png'); print(S.size,S.size[0]*S.size[1]/1e6)
