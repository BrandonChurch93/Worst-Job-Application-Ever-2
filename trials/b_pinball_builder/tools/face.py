import json,sys,os,numpy as np
from PIL import Image
d=json.load(open('/tmp/scan-discs.json'))
rows=[]
for k in sorted(d,key=int):
    f=int(k); name='/tmp/scan/scan-%.2f.png'%((f-4758)/60)
    if not os.path.exists(name): continue
    a=np.asarray(Image.open(name).convert('RGB')).astype(np.int32)
    H,W,_=a.shape; s=W/1920
    yy,xx=np.mgrid[0:H,0:W]
    inner=np.zeros((H,W),bool); ring=np.zeros((H,W),bool)
    for x,y,r in d[k]:
        dd=np.hypot(xx-x*s,yy-y*s)/(r*s)
        inner|=dd<=0.6
    x,y,r=d[k][1]
    dd=np.hypot(xx-x*s,yy-y*s)/(r*s)
    ring=(dd>=0.85)&(dd<=1.0)
    if inner.sum()<20: rows.append((f,None)); continue
    mx=a.max(axis=2); lum=(0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2])
    im=mx[inner]; 
    top=np.sort(lum[inner])[-max(1,inner.sum()//20):].mean()
    rg=lum[ring]; rim=np.median(rg) if rg.size else -1
    j=np.argmax(np.where(inner,mx,-1)); py,px=divmod(j,W)
    rows.append((f,int(im.max()),int((im>235).sum()),int(inner.sum()),round(float(top),1),round(float(rim),1),round(r*s*2),tuple(int(v) for v in a[py,px]),(int(px),int(py))))
json.dump(rows,open('/tmp/face.json','w'))
for r in rows: print(*r)
