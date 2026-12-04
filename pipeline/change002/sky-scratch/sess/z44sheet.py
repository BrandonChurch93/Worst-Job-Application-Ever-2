import numpy as np
from PIL import Image, ImageDraw, ImageFont
fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
tw,th=432,243; W=3*tw; H=46+3*(22+th)
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((8,5),'z30  ITEM 8, FRAMES 7602 TO 7644: FRESH SESSION, ASCENDING ORDER, on local head 0cf91e3c (clean copy)',font=fb,fill=(240,240,240))
d.text((8,26),'format hd 1920x1080, draft tier (2 samples); drawn 7602, 7603, 7620, 7640, 7643, 7644 in that order, no frame before them. Tiles scaled to 432x243. Two tiles from z28 (bf45e6b2) beside.',font=fs,fill=(200,200,200))
Z=Image.open('z28-item8-fresh.png').convert('RGB')
def N(i,f): return Image.open(f'K/zp{i}-f{f}.png').convert('RGB')
tiles=[(Z.crop((0,72,480,342)),'BEFORE, z28 (bf45e6b2, fresh, ascending): 7601'),(N(0,7602),'AFTER 0cf91e3c: 7602'),(N(1,7603),'0cf91e3c: 7603'),
       (N(2,7620),'0cf91e3c: 7620'),(N(3,7640),'0cf91e3c: 7640'),(N(4,7643),'0cf91e3c: 7643'),
       (Z.crop((480,72,960,342)),'BEFORE, z28 (bf45e6b2): 7644'),(N(5,7644),'AFTER 0cf91e3c: 7644 (0 px from z28 tile at 480)'),None]
for k,t in enumerate(tiles):
    x=(k%3)*tw; y=46+(k//3)*(22+th)
    if t is None:
        d.text((x+6,y+3),'cap at 1:1 hd (x 744..1176, y 898..1018): 7603, 7644',font=fs,fill=(255,220,120))
        S.paste(N(1,7603).crop((744,898,1176,1018)),(x,y+22)); S.paste(N(5,7644).crop((744,898,1176,1018)),(x,y+22+123))
        continue
    im,l=t; d.text((x+6,y+3),l,font=fs,fill=(255,220,120)); S.paste(im.resize((tw,th),Image.LANCZOS),(x,y+22))
S.save('z30-item8-fresh-0cf9.png'); print(S.size,S.size[0]*S.size[1])
