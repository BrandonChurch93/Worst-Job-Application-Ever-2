import json,sys,os,numpy as np
from PIL import Image
d=json.load(open(sys.argv[1])); pre=sys.argv[2]
for k in sorted(d,key=int):
    f=int(k); name='%s-%.2f.png'%(pre,(f-4758)/60)
    if not os.path.exists(name): continue
    a=np.asarray(Image.open(name).convert('RGB')).astype(np.int32); H,W,_=a.shape; s=W/1920
    yy,xx=np.mgrid[0:H,0:W]; x,y,r=d[k][1]; dd=np.hypot(xx-x*s,yy-y*s)/(r*s)
    inner=dd<=0.6; ring=(dd>=0.85)&(dd<=1.0)
    mn=a.min(axis=2); mx=a.max(axis=2); lum=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    neutral=inner&((mx-mn)<=30); face=neutral&(lum>120)
    print(f,'white',int((mn[inner]>235).sum()),'brightest neutral',int(mx[neutral].max()) if neutral.any() else -1,'arrow (neutral px over 120): n',int(face.sum()),'median %.1f'%(np.median(lum[face]) if face.sum()>10 else -1),'rim median %.1f'%np.median(lum[ring]))
