import sys, math
from PIL import Image
import numpy as np
T=sys.argv[1]
def load(n): return np.asarray(Image.open(f'/tmp/fl/{T}-g/{n}/f0{n}.png').convert('RGB')).astype(int)
a,b=load(12832),load(12833)
d=np.abs(a-b).max(axis=2)
print('12832 against 12833: over 8 levels %.1f percent, over 24 levels %.1f percent, mean %.2f'%((d>8).mean()*100,(d>24).mean()*100,np.abs(a-b).mean()))
def button(im,name):
    crop=im[260:400,380:660]
    r,g,bb=crop[...,0],crop[...,1],crop[...,2]
    m=(r>110)&(r-bb>70)&(r>g*1.5)
    ys,xs=np.nonzero(m)
    if len(xs)<20: print(name,'button: no orange found',len(xs)); return
    cx,cy=xs.mean()+380,ys.mean()+260
    col=crop[m].mean(axis=0)
    X=np.stack([xs-xs.mean(),ys-ys.mean()]); w,v=np.linalg.eigh(np.cov(X)); ang=math.degrees(math.atan2(v[1,1],v[0,1]))
    print(name,'button pixels',len(xs),'rgb(%d,%d,%d)'%tuple(col.round()),'centre at 1920 (%d,%d)'%(cx*2,cy*2),'long axis %.1f'%ang,'size %dx%d'%(xs.max()-xs.min()+1,ys.max()-ys.min()+1))
def him(im,name):
    # he stands at the lower left: his white head lies in 960 by 540 inside x 20..150, y 380..480
    x0,x1,y0,y1=20,150,380,480
    c=im[y0:y1,x0:x1]; lum=(0.2126*c[...,0]+0.7152*c[...,1]+0.0722*c[...,2])
    sat=c.max(axis=2)-c.min(axis=2)
    grey=(sat<28)
    l2=np.where(grey,lum,0)
    iy,ix=np.unravel_index(l2.argmax(),l2.shape)
    k=np.argsort(l2.ravel())[-60:]
    col=c.reshape(-1,3)[k].mean(axis=0)
    print(name,'him: brightest near-white pixel rgb(%d,%d,%d) at 1920 (%d,%d); mean of his 60 brightest rgb(%d,%d,%d)'%(*c[iy,ix],(ix+x0)*2,(iy+y0)*2,*col.round()))
for im,n in((a,'12832'),(b,'12833')): button(im,n); him(im,n)
