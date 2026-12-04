from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
def capbox(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>215)&(g>85)&(g<135)&(b<60); m[:300]=False; m[430:]=False; m[:,:440]=False; m[:,780:]=False
    ys,xs=np.nonzero(m); return int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())
for d,f in (('b13',10106),('b14',10250),('b14',10310),('b14',10370)): print(d,f,capbox(L(d,f)))
ex={}
for f,J,N in ((10106,'b13','h7'),(10250,'b14','h10'),(10310,'b14','h10'),(10370,'b14','h10')):
    j=L(J,f); n=L(N,f); e=(n[...,0]-n[...,1])-(j[...,0]-j[...,1]); ex[f]=np.clip(e,0,None)
# best box 80x40 by the least of the four frames' sums
w,h=80,40
def boxsum(a):
    c=np.cumsum(np.cumsum(a,axis=0),axis=1); c=np.pad(c,((1,0),(1,0)))
    return c[h:,w:]-c[:-h,w:]-c[h:,:-w]+c[:-h,:-w]
s=[boxsum(ex[f]) for f in (10106,10250,10310,10370)]
best=np.minimum.reduce(s[1:]); 
for k in range(6):
    y,x=np.unravel_index(best.argmax(),best.shape)
    print('box x %d-%d y %d-%d mean rise of (r-g):'%(x,x+w-1,y,y+h-1),[round(float(q[y,x])/(w*h),1) for q in s])
    best[max(0,y-40):y+40,max(0,x-80):x+80]=0
