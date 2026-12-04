import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
d=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3]); R=float(sys.argv[4]) if len(sys.argv)>4 else 0
prev=None
Y,X=np.mgrid[0:540,0:960]
for F in range(a,b+1):
    im=np.asarray(Image.open('%s/p-%d.png'%(d,F)).convert('RGB')).astype(int)
    mx=im.max(2); dark=mx<70
    lab,n=nd.label(dark); sizes=nd.sum(dark,lab,range(1,n+1))
    big=1+int(np.argmax(sizes)); ys,xs=np.where(lab==big); cx,cy=xs.mean(),ys.mean()
    m=(mx<55)&(np.hypot(X-cx,Y-cy)>250)&(X<cx)
    m=nd.binary_dilation(m,iterations=2)
    lab2,n2=nd.label(m)
    if n2==0: print(F,'none'); continue
    sz=nd.sum(m,lab2,range(1,n2+1)); i=1+int(np.argmax(sz)); yy,xx=np.where(lab2==i)
    x0,y0=(xx.min()+xx.max())/2,(yy.min()+yy.max())/2
    dist=np.hypot(x0-cx,y0-cy); near=np.hypot(xx-cx,yy-cy).min()
    print(F,'ring %.0f,%.0f he box %d..%d,%d..%d n %d centre dist %.1f nearest %.1f %s'%(cx,cy,xx.min(),xx.max(),yy.min(),yy.max(),len(xx),dist,near,'' if prev is None else '%+.1f'%(dist-prev))); prev=dist
