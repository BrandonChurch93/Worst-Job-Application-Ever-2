# python3 /tmp/fx/trav.py out.png cw ch scale tw "line|line" tag:frame:dx:dy:label ...
# row 1: cuts of cw x ch film px about the card, drawn at `scale`; row 2: the whole frames tw px wide (fixed lens: the travel reads); labels BELOW each; caption below all
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]; cw=int(sys.argv[2]); ch=int(sys.argv[3]); sc=float(sys.argv[4]); tw=int(sys.argv[5]); cap=sys.argv[6].split('|'); items=sys.argv[7:]
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font=ImageFont.truetype(B,13); small=ImageFont.truetype(R,12)
def find(im):
    a=np.asarray(im).astype(int); mn=a.min(2); mx=a.max(2)
    m=((mn>222)&(mx-mn<22)).astype(float)
    H,W=m.shape; b=48
    g=m[:H//b*b,:W//b*b].reshape(H//b,b,W//b,b).sum((1,3))
    p=np.pad(g,1); s=sum(p[i:i+g.shape[0],j:j+g.shape[1]] for i in range(3) for j in range(3))
    i,j=np.unravel_index(s.argmax(),s.shape); cy0,cx0=(i+0.5)*b,(j+0.5)*b
    ys,xs=np.nonzero(m); k=(abs(ys-cy0)<160)&(abs(xs-cx0)<160)
    return int(xs[k].mean()),int(ys[k].mean())
n=len(items); w=int(cw*sc); h=int(ch*sc); th=tw*9//16 if tw else 0; band=18
W=max(n*w,n*tw); H=h+band+(th+band if tw else 0)+15*len(cap)+6
S=Image.new('RGB',(W,H),(16,16,16)); d=ImageDraw.Draw(S)
for i,it in enumerate(items):
    q=it.split(':'); tag,f=q[0],int(q[1])
    im=Image.open(f'{D}/{tag}-f{f:06d}.png').convert('RGB')
    cx,cy=find(im); print(f,cx,cy)
    cx+=int(q[2]); cy+=int(q[3])
    cx=min(max(cx,cw//2),im.size[0]-cw//2); cy=min(max(cy,ch//2),im.size[1]-ch//2)
    c=im.crop((cx-cw//2,cy-ch//2,cx-cw//2+cw,cy-ch//2+ch)).resize((w,h),Image.LANCZOS)
    S.paste(c,(i*w,0)); d.line([i*w,0,i*w,h],fill=(16,16,16),width=2)
    d.text((i*w+4,h+2),f'{f}  '+q[4],font=font,fill=(255,255,255))
    if tw:
        S.paste(im.resize((tw,th),Image.LANCZOS),(i*tw,h+band)); d.line([i*tw,h+band,i*tw,h+band+th],fill=(16,16,16),width=2)
        d.text((i*tw+4,h+band+th+2),f'{f}  whole frame',font=font,fill=(255,255,255))
y=h+band+(th+band if tw else 0)+3
for k,l in enumerate(cap): d.text((5,y+15*k),l,font=small,fill=(230,230,230))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
