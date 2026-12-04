import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
d=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3])
prev=None
for F in range(a,b+1):
    im=np.asarray(Image.open('%s/p-%d.png'%(d,F)).convert('RGB')).astype(int)
    mx=im.max(2)
    # ring hole: big dark blob
    dark=mx<70
    lab,n=nd.label(dark); sizes=nd.sum(dark,lab,range(1,n+1))
    big=1+int(np.argmax(sizes)); ys,xs=np.where(lab==big); cx,cy=xs.mean(),ys.mean(); 
    # arrow: white core (>=250 all channels) components away from ring
    wh=(im.min(2)>=247)
    lab2,n2=nd.label(wh); best=None
    for i in range(1,n2+1):
        yy,xx=np.where(lab2==i)
        if len(xx)<60 or len(xx)>4000: continue
        x0,y0=xx.mean(),yy.mean()
        if np.hypot(x0-cx,y0-cy)<200 or np.hypot(x0-cx,y0-cy)>520: continue
        box=mx[max(0,yy.min()-4):yy.max()+5,max(0,xx.min()-4):xx.max()+5]
        if (box<60).sum()<60: continue
        if best is None or len(xx)>best[0]: best=(len(xx),x0,y0)
    if best is None: print(F,'none'); continue
    dist=np.hypot(best[1]-cx,best[2]-cy)
    print(F,'ring %.0f,%.0f area %d  he %.0f,%.0f n %d  dist %.1f px %s'%(cx,cy,len(xs),best[1],best[2],best[0],dist,'' if prev is None else '%+.1f'%(dist-prev))); prev=dist
