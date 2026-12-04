import json,os,numpy as np
from PIL import Image
d=json.load(open('/tmp/scan-discs.json'))
out={}
for k in sorted(d,key=int):
    f=int(k); name='/tmp/scan/scan-%.2f.png'%((f-4758)/60)
    a=np.asarray(Image.open(name).convert('RGB')).astype(np.int32)
    H,W,_=a.shape; s=W/1920
    yy,xx=np.mgrid[0:H,0:W]
    inner=np.zeros((H,W),bool)
    for x,y,r in d[k]: inner|=np.hypot(xx-x*s,yy-y*s)<=0.6*r*s
    x,y,r=d[k][1]; dd=np.hypot(xx-x*s,yy-y*s)/(r*s); ring=(dd>=0.85)&(dd<=1.0)
    if inner.sum()<20: continue
    mn=a.min(axis=2); mx=a.max(axis=2); lum=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    neutral=inner&((mx-mn)<=30)
    white=int((mn[inner]>235).sum()); anyc=int((mx[inner]>235).sum())
    nb=int(mx[neutral].max()) if neutral.any() else -1
    # face estimate: neutral pixels brighter than 150
    face=neutral&(lum>150)
    fm=float(np.median(lum[face])) if face.sum()>10 else -1
    rim=float(np.median(lum[ring])) if ring.any() else -1
    out[f]=dict(n=int(inner.sum()),any=anyc,white=white,neutralmax=nb,facemed=round(fm,1),rim=round(rim,1),diam=round(2*r*s))
json.dump(out,open('/tmp/face2.json','w'))
ks=sorted(out)
print('frames',len(ks),'with any-channel clip',sum(out[k]['any']>0 for k in ks),'with all-channel clip',sum(out[k]['white']>0 for k in ks))
print('top by white clip:')
for k in sorted(ks,key=lambda k:-out[k]['white'])[:22]: print(k,out[k])
print('face darker than rim (face median < rim median):',[k for k in ks if 0<=out[k]['facemed']<out[k]['rim']],'no face found:',[k for k in ks if out[k]['facemed']<0])
