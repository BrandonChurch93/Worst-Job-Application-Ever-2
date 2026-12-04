import sys, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
# throw.py OUT "h1" "h2" cw ch cols  then entries "path|label|x0|y0" (x0, y0 = '-' follows the white card)
out, h1, h2, cw, ch, cols = sys.argv[1:7]; cw=int(cw); ch=int(ch); cols=int(cols); es=[e.split('|') for e in sys.argv[7:]]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
rows=(len(es)+cols-1)//cols; HD=52
sh=Image.new('RGB',(cw*cols,ch*rows+HD),(16,16,16)); dr=ImageDraw.Draw(sh)
dr.text((6,2),h1,fill=(255,255,255),font=F); dr.text((6,18),h2,fill=(255,255,255),font=F)
dr.text((6,34),"trial fist of the resume helper, uncommitted; trial fist light (grey sheen, the sky's edge line on the fist cut to a quarter)",fill=(255,220,120),font=F)
for i,(p,label,x0,y0) in enumerate(es):
    im=Image.open(p).convert('RGB'); a=np.asarray(im).astype(int)
    m=(a.min(axis=2)>232); m[:40]=False; m[470:]=False; m[:,700:]=False; ys,xs=np.nonzero(m)
    x0=int(np.median(xs))-cw//2 if x0=='-' else int(x0); y0=int(np.median(ys))-ch//2 if y0=='-' else int(y0)
    x0=max(0,min(im.size[0]-cw,x0)); y0=max(0,min(im.size[1]-ch,y0))
    ox,oy=(i%cols)*cw,(i//cols)*ch+HD; sh.paste(im.crop((x0,y0,x0+cw,y0+ch)),(ox,oy))
    t=f'{label}  x {x0} y {y0}'; dr.rectangle((ox,oy,ox+8*len(t)+8,oy+17),fill=(0,0,0)); dr.text((ox+4,oy+1),t,fill=(255,255,0),font=FB)
    dr.rectangle((ox,oy,ox+cw-1,oy+ch-1),outline=(60,60,60))
sh.save(out); print(sh.size, sh.size[0]*sh.size[1]/1e6,'MP', os.path.getsize(out))
