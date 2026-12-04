# usage: widthq.py TAG FRAMES.. : each ribbon's width per row: the longest run of px changed by over 8 levels against the join, gaps of up to 8 px bridged
import sys
from PIL import Image
import numpy as np
T=sys.argv[1]
for F in sys.argv[2:]:
    J=np.asarray(Image.open(f'/tmp/p197-{F}-Jp.png').convert('RGB')).astype(int); A=np.asarray(Image.open(f'/tmp/p197-{F}-{T}.png').convert('RGB')).astype(int)
    ch=np.abs(A-J).max(axis=2)>8
    for name,(y0,y1) in (('NE',(125,334)),('SE',(300,470))):
        ws=[]
        for y in range(y0,y1):
            xs=np.where(ch[y,780:960])[0]
            if len(xs)==0: ws.append(0); continue
            best=0; s=xs[0]; p=xs[0]
            for x in xs[1:]:
                if x-p>9: best=max(best,p-s+1); s=x
                p=x
            best=max(best,p-s+1); ws.append(best)
        w=np.array(ws); n=len(w); body=w[int(n*0.3):]  # lower 70 per cent: the body below the torn top
        print(f"{F} {T} {name} ribbon rows {y0} to {y1}: widest run {w.max()} px (row {y0+int(w.argmax())}); lower 70 per cent of its height: mean {body.mean():.0f}, least {body[:-8].min()}, widest {body.max()}; upper 30 per cent widest {w[:int(n*0.3)].max()}")
