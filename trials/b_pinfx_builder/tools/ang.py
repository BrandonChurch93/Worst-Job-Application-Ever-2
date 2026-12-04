# the fire's way in the picture, frame by frame: the joined piece of flame-coloured px that touches the ball's rim; angle from the ball's middle to its centroid and to its far point. usage: ang.py DIR f1 f2 ...
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
d=sys.argv[1]; prev=None
for f in sys.argv[2:]:
    a=np.asarray(Image.open(f'{d}/{f}.png').convert('RGB')).astype(int); c=json.load(open(f'{d}/{f}.json')); k=a.shape[1]/1920; bx,by,r=c['ballX']*k,c['ballY']*k,c['ballScreenPx']/2*k
    R,G,B=a[...,0],a[...,1],a[...,2]
    m=(R>190)&(R-B>90)&(G>50)&(G<235)
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; dist=np.hypot(xx-bx,yy-by)
    m&=(dist>0.9*r)&(dist<6*r)
    lab,n=nd.label(m)
    touch=np.unique(lab[(dist<1.2*r)&m]); touch=touch[touch>0]
    if len(touch)==0: print(f,'no fire at the rim'); continue
    sizes=[(lab==k).sum() for k in touch]; k=touch[int(np.argmax(sizes))]; g=lab==k
    cx,cy=xx[g].mean(),yy[g].mean(); i=np.argmax(dist[g]); tx,ty=xx[g][i],yy[g][i]
    ac=np.degrees(np.arctan2(by-cy,cx-bx)); at=np.degrees(np.arctan2(by-ty,tx-bx)); ln=(dist[g].max()-r)/r
    turn='' if prev is None else ' turn from the frame before: %+.0f (centroid) %+.0f (point)'%(((ac-prev[0]+180)%360)-180,((at-prev[1]+180)%360)-180)
    print(f'{f} ball {bx:.0f},{by:.0f} r {r:.0f}  px {g.sum()}  way {ac:.0f} deg (centroid), {at:.0f} deg (point)  length past the rim {ln:.2f} radii, point at {tx},{ty}{turn}')
    prev=(ac,at)
