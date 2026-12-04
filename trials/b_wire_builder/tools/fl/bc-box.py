import numpy as np
from PIL import Image
from scipy import ndimage as ndi
def im(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
def comps(m):
    lab,n=ndi.label(m); out=[]
    if n==0: return out
    sl=ndi.find_objects(lab); sz=ndi.sum(m,lab,range(1,n+1))
    for k in range(n):
        ys,xs=sl[k]; out.append((int(xs.start),int(ys.start),int(xs.stop-1),int(ys.stop-1),int(sz[k])))
    return out
def cap(a):
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    c=[x for x in comps((r>=200)&(g>=70)&(g<=150)&(b<=70)&(r-g>=80)) if x[4]>=250 and (x[2]-x[0])>=2.2*(x[3]-x[1])]
    return max(c,key=lambda x:x[4]) if c else None
def him(a,near=None):
    mx=a.max(axis=2); mn=a.min(axis=2)
    best=None
    for x in comps((mn>=225)&(mx-mn<22)):
        w=x[2]-x[0]+1; h=x[3]-x[1]+1
        if x[4]<120 or x[4]>3500 or w>110 or h>110 or w<10 or h<10: continue
        x0,y0,x1,y1=max(0,x[0]-18),max(0,x[1]-18),min(959,x[2]+18),min(539,x[3]+18)
        blk=int((mx[y0:y1+1,x0:x1+1]<=28).sum())
        if blk<0.25*x[4]: continue
        score=blk
        if best is None or score>best[0]: best=(score,(x0,y0,x1,y1),x[4],blk)
    return best
def pad(b,p,w=960,h=540): return (max(0,b[0]-p),max(0,b[1]-p),min(w-1,b[2]+p),min(h-1,b[3]+p))
def words(c):
    s=(c[2]-c[0]+1)/175.0; cx=(c[0]+c[2])/2+3*s; cy=(c[1]+c[3])/2-283*s
    return (int(max(0,cx-118*s-4)),int(max(0,cy-22*s-4)),int(min(959,cx+118*s+4)),int(min(539,cy+22*s+4)))
