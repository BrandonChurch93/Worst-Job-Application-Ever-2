import json,sys,numpy as np
from PIL import Image
d=json.load(open(sys.argv[1])); pre=sys.argv[2]
for k in sorted(d,key=int):
    f=int(k); name='%s-%.2f.png'%(pre,(f-4758)/60)
    try: a=np.asarray(Image.open(name).convert('RGB')).astype(np.int32)
    except Exception: continue
    H,W,_=a.shape; s=W/1920
    yy,xx=np.mgrid[0:H,0:W]
    inner=np.zeros((H,W),bool)
    for x,y,r in d[k]: inner|=np.hypot(xx-x*s,yy-y*s)<=0.6*r*s
    mn=a.min(axis=2)
    print(f,'disc px',int(inner.sum()),'white',int((mn[inner]>235).sum()),'ball px wide at 1920',round(2*d[k][1][2]))
