import json,sys,os,numpy as np
from PIL import Image
sys.path.insert(0,'/tmp')
import importlib.util
spec=importlib.util.spec_from_file_location('i7','/tmp/i7num.py'); i7=importlib.util.module_from_spec(spec); spec.loader.exec_module(i7)
cams=i7.cams
D=sys.argv[1]; a0=int(sys.argv[2]); a1=int(sys.argv[3])
prev=None
for f in range(a0,a1+1):
    p='%s/ab-%.2f.png'%(D,(f-4758)/60+0.0001)
    if not os.path.exists(p): continue
    im=np.asarray(Image.open(p).convert('RGB')).astype(float)
    Y=0.2126*im[...,0]+0.7152*im[...,1]+0.0722*im[...,2]; sat=im.max(2)-im.min(2)
    c=cams[f]; ctr=i7.proj(c,i7.DISH); R=i7.dish(c)/2
    yy,xx=np.mgrid[0:540,0:960]
    m=(np.hypot(xx-ctr[0],(yy-ctr[1]))<R*0.72)&(Y>150)&(sat<40)
    n=int(m.sum())
    if n>20:
        xs=xx[m].astype(float); ys=yy[m].astype(float); mx,my=xs.mean(),ys.mean()
        C=np.cov(np.vstack([xs-mx,ys-my])); w,v=np.linalg.eigh(C); ax=v[:,1]
        ang=np.degrees(np.arctan2(abs(ax[0]),abs(ax[1])))
        t=(xs-mx)*ax[0]+(ys-my)*ax[1]; L=t.max()-t.min()
        sign='R' if ax[0]*ax[1]<0 else 'L'
    else: ang=L=float('nan'); sign='-'
    b=i7.box(c,i7.CARD)
    x0,y0,x1,y1=[int(round(q)) for q in b]
    def mean(bx):
        X0,Y0,X1,Y1=bx; X0=max(0,X0);Y0=max(0,Y0);X1=min(960,X1);Y1=min(540,Y1)
        return float(Y[Y0:Y1,X0:X1].mean()) if X1>X0 and Y1>Y0 else float('nan')
    w10=(x1-x0)//10
    face=mean((x0+w10,y0+(y1-y0)//4,x1-w10,y1-(y1-y0)//4))
    floor=mean((x0+w10,y1+5,x1-w10,y1+8))
    whole=b[0]>=0 and b[1]>=0 and b[2]<=960 and b[3]<=540
    print('%d dish at %4.0f,%4.0f r %3.0f | his px %5d long %5.1f lean %4.1f %s | card box x %4d..%4d y %4d..%4d %s face %5.1f floor 6 px under %5.1f'%(f,ctr[0],ctr[1],R,n,L,ang,sign,x0,x1,y0,y1,'whole' if whole else 'CUT',face,floor))
