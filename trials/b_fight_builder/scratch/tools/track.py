import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
# track.py DIR OUT "h1" "h2" cw ch y0 left   (tile window follows the white card: x0 = card's middle - left; LO, HI, COLS from the environment; FIX=x0 holds the window still)
d, out, h1, h2, cw, ch, y0, left = sys.argv[1:9]; cw=int(cw); ch=int(ch); y0=int(y0); left=int(left)
lo=int(os.environ.get('LO','0')); hi=int(os.environ.get('HI','999999')); cols=int(os.environ.get('COLS','5'))
fs=sorted(glob.glob(d+'/*.png'), key=lambda p:int(p.split('-f')[1][:6])); fs=[p for p in fs if lo<=int(p.split('-f')[1][:6])<=hi]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
rows=(len(fs)+cols-1)//cols; HD=52
sh=Image.new('RGB',(cw*cols,ch*rows+HD),(16,16,16)); dr=ImageDraw.Draw(sh)
dr.text((6,2),h1,fill=(255,255,255),font=F); dr.text((6,18),h2,fill=(255,255,255),font=F)
dr.text((6,34),"trial fist of the resume helper, uncommitted; trial fist light (grey sheen, the sky's edge line on the fist cut to a quarter)",fill=(255,220,120),font=F)
for i,p in enumerate(fs):
    n=int(p.split('-f')[1][:6]); im=Image.open(p).convert('RGB'); a=np.asarray(im).astype(int)
    m=(a.min(axis=2)>232); m[:90]=False; m[420:]=False; xs=np.nonzero(m)[1]
    x0=int(np.median(xs))-left if len(xs) else 0; x0=max(0,min(im.size[0]-cw,x0))
    if os.environ.get('FIX'): x0=int(os.environ['FIX'])
    yy=y0
    # FIXS="9039:390:135,9045:340:120": from that frame on the window stands at x0:y0 (said on each tile)
    for e in os.environ.get('FIXS','').split(','):
        if e and n>=int(e.split(':')[0]): x0=int(e.split(':')[1]); yy=int(e.split(':')[2])
    ox,oy=(i%cols)*cw,(i//cols)*ch+HD; sh.paste(im.crop((x0,yy,x0+cw,yy+ch)),(ox,oy))
    t=f'{n}  x {x0} y {yy}'; dr.rectangle((ox,oy,ox+8*len(t)+8,oy+17),fill=(0,0,0)); dr.text((ox+4,oy+1),t,fill=(255,255,0),font=FB)
    dr.rectangle((ox,oy,ox+cw-1,oy+ch-1),outline=(60,60,60))
sh.save(out); print(sh.size, sh.size[0]*sh.size[1]/1e6,'MP', os.path.getsize(out))
