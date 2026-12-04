# python3 /tmp/fx/real.py out.png cw ch cols tag:frame[:cx:cy] ...   real-size cuts round him (white card found by itself), frame number written on each
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4'
out=sys.argv[1]; cw=int(sys.argv[2]); ch=int(sys.argv[3]); cols=int(sys.argv[4]); items=sys.argv[5:]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def find(im):
    a=np.asarray(im).astype(int); mn=a.min(2); mx=a.max(2)
    m=((mn>222)&(mx-mn<22)).astype(float)
    H,W=m.shape; b=48
    g=m[:H//b*b,:W//b*b].reshape(H//b,b,W//b,b).sum((1,3))
    # 3x3 block sums
    p=np.pad(g,1); s=sum(p[i:i+g.shape[0],j:j+g.shape[1]] for i in range(3) for j in range(3))
    i,j=np.unravel_index(s.argmax(),s.shape); cy0,cx0=(i+0.5)*b,(j+0.5)*b
    ys,xs=np.nonzero(m); k=(abs(ys-cy0)<160)&(abs(xs-cx0)<160)
    return int(xs[k].mean()),int(ys[k].mean())
rows=(len(items)+cols-1)//cols
S=Image.new('RGB',(cols*cw,rows*ch),(16,16,16)); d=ImageDraw.Draw(S)
for n,it in enumerate(items):
    q=it.split(':'); tag,f=q[0],int(q[1])
    im=Image.open(f'{D}/{tag}-f{f:06d}.png').convert('RGB')
    cx,cy=find(im)
    if len(q)>3: cx+=int(q[2]); cy+=int(q[3])
    cx=min(max(cx,cw//2),im.size[0]-cw//2); cy=min(max(cy,ch//2),im.size[1]-ch//2)
    x,y=(n%cols)*cw,(n//cols)*ch
    S.paste(im.crop((cx-cw//2,cy-ch//2,cx-cw//2+cw,cy-ch//2+ch)),(x,y))
    t=f'{f}  1:1'; w=d.textlength(t,font=font); d.rectangle([x+2,y+2,x+w+10,y+22],fill=(0,0,0)); d.text((x+6,y+3),t,font=font,fill=(255,255,255))
    d.line([x,y,x,y+ch],fill=(16,16,16),width=2); d.line([x,y,x+cw,y],fill=(16,16,16),width=2)
    print(f,cx,cy)
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6,'MP')
