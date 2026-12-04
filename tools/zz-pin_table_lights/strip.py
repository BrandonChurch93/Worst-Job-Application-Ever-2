import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
d, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
ns=[int(x) for x in sys.argv[4].split(',')]; cols=int(sys.argv[5]) if len(sys.argv)>5 else 6
tw,th=480,270; rows=(len(ns)+cols-1)//cols
sh=Image.new('RGB',(tw*cols,34+th*rows),(20,20,20)); dr=ImageDraw.Draw(sh)
dr.text((8,6),title,font=F(18),fill=(255,255,255))
for i,n in enumerate(ns):
    im=Image.open('%s/f%06d.png'%(d,3516+n)).convert('RGB'); lum=np.asarray(im).astype(float).mean()
    x,y=(i%cols)*tw,34+(i//cols)*th
    sh.paste(im.resize((tw,th),Image.LANCZOS),(x,y))
    dr.text((x+6,y+4),'%d x0.5  mean %.0f'%(n,lum),font=F(20),fill=(255,60,60),stroke_width=2,stroke_fill=(255,255,255))
    print(n,'%.1f'%lum)
sh.save(out); print(sh.size)
