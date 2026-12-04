# spiral counters: usage spmeas2.py ONDIR OFFDIR frames...
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
on,off=sys.argv[1:3]
for f in sys.argv[3:]:
    a=np.asarray(Image.open('%s/%s.png'%(on,f)).convert('RGB'),int); b=np.asarray(Image.open('%s/%s.png'%(off,f)).convert('RGB'),int)
    c=json.load(open('%s/%s.json'%(on,f))); bx,by,D=c['ballX'],c['ballY'],c['ballScreenPx']; r=D/2
    yy,xx=np.mgrid[0:1080,0:1920]; dist=np.hypot(xx-bx,yy-by)
    d=np.abs(a-b).max(-1); fire=(d>30)&(a[...,0]>150)&(a[...,0]>a[...,2]+50)&(dist<2.6*D)
    lab,n=ndi.label(fire,structure=np.ones((3,3)))
    if n==0: print(f,'no fire'); continue
    sizes=ndi.sum(fire,lab,range(1,n+1)); main=1+int(np.argmax(sizes)); m=lab==main
    reach=(dist[m].max()-r)/D; root=dist[m].min()-r
    ang=np.degrees(np.arctan2(-(yy[m]-by).mean(),(xx[m]-bx).mean()))
    objs=ndi.find_objects(lab); em=[]; big=[]
    for i,sl in enumerate(objs,1):
        if i==main: continue
        h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start; L=max(h,w)
        if sizes[i-1]>400: big.append((int(sizes[i-1]),sl[1].start,sl[0].start))
        elif L>=3: em.append(L)
    # how much the middle of the tail hides: from the blue channel on a pale ground
    cy,cx=ndi.center_of_mass(m); mid=m&(np.hypot(xx-cx,yy-cy)<0.12*D)&(b[...,2]>120)
    hide=np.median(1-a[...,2][mid]/b[...,2][mid]) if mid.sum()>50 else float('nan')
    pale=((a[m][:,0]>240)&(a[m][:,1]>215)&(a[m][:,2]>120)).mean()*100
    print(f"{f}: ball {D:.0f} px | main body {int(sizes[main-1])} px, reaches {reach:.2f} ball widths from the rim, nearest px {root:.0f} px from the rim, centre at {ang:.0f} deg | other flame bodies over 400 px within 2.6 widths: {big} | embers {len(em)} (lengths {sorted(em)[:20]}) | middle hides at least {hide:.2f} (blue channel, {int(mid.sum())} px) | pale {pale:.1f} in 100")
