import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
D=sys.argv[1]; a0=int(sys.argv[2]); a1=int(sys.argv[3]); step=int(sys.argv[4]) if len(sys.argv)>4 else 1
X0,Y0,X1,Y1=[int(q) for q in (sys.argv[5:9] if len(sys.argv)>8 else (60,100,330,330))]
for f in range(a0,a1+1,step):
    p='%s/ab-%.2f.png'%(D,(f-4758)/60+0.0001)
    if not os.path.exists(p): continue
    im=np.asarray(Image.open(p).convert('RGB')).astype(float)[Y0:Y1,X0:X1]
    Y=0.2126*im[...,0]+0.7152*im[...,1]+0.0722*im[...,2]; sat=im.max(2)-im.min(2)
    dark=nd.binary_opening(Y<90,iterations=2); lab,n=nd.label(dark)
    if n==0: print(f,'no dish'); continue
    big=1+np.argmax(nd.sum(dark,lab,range(1,n+1))); hole=nd.binary_fill_holes(lab==big)
    inner=nd.binary_erosion(hole,iterations=3)
    m=inner&(Y>150)&(sat<40)
    l2,n2=nd.label(m,structure=np.ones((3,3)))
    if n2==0: print(f,'no him'); continue
    sz=nd.sum(m,l2,range(1,n2+1)); k=1+np.argmax(sz); m=l2==k
    ys,xs=np.nonzero(m); xs=xs.astype(float); ys=ys.astype(float); mx,my=xs.mean(),ys.mean()
    C=np.cov(np.vstack([xs-mx,ys-my])); w,v=np.linalg.eigh(C); ax=v[:,1]
    ang=np.degrees(np.arctan2(abs(ax[0]),abs(ax[1]))); t=(xs-mx)*ax[0]+(ys-my)*ax[1]; L=t.max()-t.min()
    sign='right' if ax[0]*ax[1]<0 else 'left'
    print('%d he at %5.1f,%5.1f | px %4d of %4d bright in the dish (%d bodies) | long %5.1f wide ratio %4.2f | lean %4.1f %s'%(f,mx+X0,my+Y0,int(sz.max()),int(sz.sum()),n2,L,(w[0]/w[1])**0.5,ang,sign))
