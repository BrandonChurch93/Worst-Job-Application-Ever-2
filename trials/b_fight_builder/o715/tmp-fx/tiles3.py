# python3 /tmp/fx/tiles3.py out.png cols cw ch "line|line" tag:frame:dx:dy:label ...   half-size cuts (cw x ch px at half film size) about the card, label BELOW each, caption below all
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]; cols=int(sys.argv[2]); cw=int(sys.argv[3]); ch=int(sys.argv[4]); cap=sys.argv[5].split('|'); items=sys.argv[6:]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
def find(im):
    a=np.asarray(im).astype(int); mn=a.min(2); mx=a.max(2)
    m=((mn>222)&(mx-mn<22)).astype(float)
    H,W=m.shape; b=24
    g=m[:H//b*b,:W//b*b].reshape(H//b,b,W//b,b).sum((1,3))
    p=np.pad(g,1); s=sum(p[i:i+g.shape[0],j:j+g.shape[1]] for i in range(3) for j in range(3))
    i,j=np.unravel_index(s.argmax(),s.shape); cy0,cx0=(i+0.5)*b,(j+0.5)*b
    ys,xs=np.nonzero(m); k=(abs(ys-cy0)<80)&(abs(xs-cx0)<80)
    return int(xs[k].mean()),int(ys[k].mean())
band=18; rows=(len(items)+cols-1)//cols
S=Image.new('RGB',(cols*cw,rows*(ch+band)+15*len(cap)+6),(16,16,16)); d=ImageDraw.Draw(S)
for n,it in enumerate(items):
    q=it.split(':'); tag,f=q[0],int(q[1])
    im=Image.open(f'{D}/{tag}-f{f:06d}.png').convert('RGB')
    if im.size[0]!=960: im=im.resize((960,540),Image.LANCZOS)
    cx,cy=find(im); print(f,cx*2,cy*2)
    cx+=int(q[2]); cy+=int(q[3])
    cx=min(max(cx,cw//2),960-cw//2); cy=min(max(cy,ch//2),540-ch//2)
    x,y=(n%cols)*cw,(n//cols)*(ch+band)
    S.paste(im.crop((cx-cw//2,cy-ch//2,cx-cw//2+cw,cy-ch//2+ch)),(x,y)); d.line([x,y,x,y+ch],fill=(16,16,16),width=2)
    d.text((x+4,y+ch+2),f'{f}  '+(q[4] if len(q)>4 else ''),font=font,fill=(255,255,255))
y=rows*(ch+band)+3
for k,l in enumerate(cap): d.text((5,y+15*k),l,font=small,fill=(230,230,230))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
