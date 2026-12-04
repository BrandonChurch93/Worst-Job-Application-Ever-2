# python3 /tmp/fx/strip.py out.png cw ch cols "line|line" tag:frame[:dx:dy[:label]] ...  real-size cuts, each frame's label in a band BELOW its cut, caption below all
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]; cw=int(sys.argv[2]); ch=int(sys.argv[3]); cols=int(sys.argv[4]); cap=sys.argv[5].split('|'); items=sys.argv[6:]
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font=ImageFont.truetype(B,15); small=ImageFont.truetype(R,13)
def find(im):
    a=np.asarray(im).astype(int); mn=a.min(2); mx=a.max(2)
    m=((mn>222)&(mx-mn<22)).astype(float)
    H,W=m.shape; b=48
    g=m[:H//b*b,:W//b*b].reshape(H//b,b,W//b,b).sum((1,3))
    p=np.pad(g,1); s=sum(p[i:i+g.shape[0],j:j+g.shape[1]] for i in range(3) for j in range(3))
    i,j=np.unravel_index(s.argmax(),s.shape); cy0,cx0=(i+0.5)*b,(j+0.5)*b
    ys,xs=np.nonzero(m); k=(abs(ys-cy0)<160)&(abs(xs-cx0)<160)
    return int(xs[k].mean()),int(ys[k].mean())
band=24; rows=(len(items)+cols-1)//cols; ch2=ch+band; capH=18*len(cap)+10
S=Image.new('RGB',(cols*cw,rows*ch2+capH),(16,16,16)); d=ImageDraw.Draw(S)
for n,it in enumerate(items):
    q=it.split(':'); tag,f=q[0],int(q[1])
    im=Image.open(f'{D}/{tag}-f{f:06d}.png').convert('RGB')
    cx,cy=find(im)
    if len(q)>3: cx+=int(q[2]); cy+=int(q[3])
    cx=min(max(cx,cw//2),im.size[0]-cw//2); cy=min(max(cy,ch//2),im.size[1]-ch//2)
    x,y=(n%cols)*cw,(n//cols)*ch2
    S.paste(im.crop((cx-cw//2,cy-ch//2,cx-cw//2+cw,cy-ch//2+ch)),(x,y))
    t=f'{f}  1:1' + ('  '+q[4] if len(q)>4 else '')
    d.text((x+6,y+ch+3),t,font=font,fill=(255,255,255))
    d.line([x,y,x,y+ch2],fill=(16,16,16),width=2)
    print(f,cx,cy)
for i,l in enumerate(cap): d.text((6,rows*ch2+5+18*i),l,font=small,fill=(230,230,230))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
