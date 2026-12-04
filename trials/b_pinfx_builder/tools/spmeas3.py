# spiral counters, round 3: usage spmeas3.py ONDIR OFFDIR frames...
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
on,off=sys.argv[1:3]
for f in sys.argv[3:]:
    a=np.asarray(Image.open('%s/%s.png'%(on,f)).convert('RGB'),int); b=np.asarray(Image.open('%s/%s.png'%(off,f)).convert('RGB'),int)
    c=json.load(open('%s/%s.json'%(on,f))); bx,by,D=c['ballX'],c['ballY'],c['ballScreenPx']; r=D/2
    yy,xx=np.mgrid[0:1080,0:1920]; dist=np.hypot(xx-bx,yy-by)
    d=np.abs(a-b).max(-1); fire=(d>30)&(a[...,0]>150)&(a[...,0]>a[...,2]+50)&(dist<3.2*D)
    lab,n=ndi.label(fire,structure=np.ones((3,3)))
    if n==0: print(f,'no fire'); continue
    sizes=ndi.sum(fire,lab,range(1,n+1)); bigm=np.isin(lab,1+np.flatnonzero(sizes>400))
    main=1+int(np.argmax(sizes)); m=lab==main
    allf=fire&bigm
    px=a[allf]; pale=((px[:,0]>240)&(px[:,1]>215)&(px[:,2]>120)).mean()*100; red=((px[:,0]>150)&(px[:,1]<95)&(px[:,2]<50)).mean()*100
    reach=(dist[allf].max()-r)/D
    inside=int((allf&(dist<r-6)).sum())
    dt=ndi.distance_transform_edt(~allf)
    objs=ndi.find_objects(lab); em=[]; bodies=[]
    for i,sl in enumerate(objs,1):
        if sizes[i-1]>400: bodies.append((int(sizes[i-1]),int((sl[1].start+sl[1].stop)/2),int((sl[0].start+sl[0].stop)/2))); continue
        L=max(sl[0].stop-sl[0].start,sl[1].stop-sl[1].start)
        if L>=3: em.append(dt[lab==i].min()/D)
    em=np.array(em) if em else np.zeros(1)
    print(f"{f}: ball {D:.0f} px at ({bx:.0f},{by:.0f}) | fire px {int(allf.sum())} in bodies {sorted(bodies,reverse=True)} | reach {reach:.2f} ball widths from the rim | pale {pale:.1f}, deep red {red:.1f} in 100 | fire px more than 6 px inside the outline: {inside} | embers {len(em)}, farthest {em.max():.2f} ball widths from the fire, over one width: {int((em>1).sum())}")
