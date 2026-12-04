import sys
from PIL import Image, ImageDraw, ImageFont
d_, a, b, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
step = int(sys.argv[5]) if len(sys.argv) > 5 else 1; cols = int(sys.argv[6]) if len(sys.argv) > 6 else 4; W = int(sys.argv[7]) if len(sys.argv) > 7 else 480
H = W * 540 // 960
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
ns=list(range(a,b+1,step)); rows=(len(ns)+cols-1)//cols
sh=Image.new('RGB',(W*cols,(H+20)*rows)); d=ImageDraw.Draw(sh)
import numpy as np
for i,n in enumerate(ns):
    im=Image.open(f'{d_}/f{n+3516:06d}.png').convert('RGB'); m=np.asarray(im.convert('L')).mean()
    X,Y=(i%cols)*W,(i//cols)*(H+20); sh.paste(im.resize((W,H),Image.LANCZOS),(X,Y+20)); d.text((X+4,Y+1),f'piece 3  n {n}   mean {m:.0f}',font=f,fill=(255,255,255))
sh.save(out,quality=85)
