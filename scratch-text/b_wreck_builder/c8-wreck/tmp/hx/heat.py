# The heat of the scorch on the walk: h8 (slow fade) against h7 (as it was), same frames, film px at 960.
import sys
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
def load(d,f): return np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
def red(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    return (r>90)&(g<0.5*r)&(r-b>50)
def box(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>215)&(g>85)&(g<135)&(b<60)
    m[:330]=False; m[430:]=False; m[:,:540]=False; m[:,780:]=False
    ys,xs=np.nonzero(m); return xs.min(),ys.min(),xs.max(),ys.max()
base=load('h7',10106); x0,y0,x1,y1=box(base); bm=np.ones(base.shape[:2],bool); bm[max(0,y0-14):y1+15,max(0,x0-14):x1+15]=False
r106=(red(base)&bm).sum(); print('10106 (h7, unchanged by this) button film box',(x0,y0,x1,y1),'red film px outside box+14:',r106)
for f in [int(v) for v in sys.argv[1:]]:
    a=load('h7',f); b=load('h8',f); x0,y0,x1,y1=box(a)
    out=np.ones(a.shape[:2],bool); out[max(0,y0-14):y1+15,max(0,x0-14):x1+15]=False
    ring=np.zeros(a.shape[:2],bool); ring[max(0,y0-40):y1+41,max(0,x0-40):x1+41]=True
    inbox=np.zeros(a.shape[:2],bool); inbox[y0:y1+1,x0:x1+1]=True
    ring10=np.zeros(a.shape[:2],bool); ring10[max(0,y0-10):y1+11,max(0,x0-10):x1+11]=True
    d=np.abs(a-b).max(axis=2)
    ra=(red(a)&out).sum(); rb=(red(b)&out).sum()
    more=((b[...,0]-a[...,0])>8)|((b.sum(axis=2)-a.sum(axis=2))>24)
    print(f,'box',(x0,y0,x1,y1),'red film px was',ra,'now',rb,'= %.0f%% of 10106'%(100*rb/max(1,r106)),'| changed over 8 levels: in the box',(d[inbox]>8).sum(),'in box+10 ring',(d[ring10]>8).sum(),'| within 40 film px of the box redder or brighter by over 8:',(more&ring).sum(),'| px changed at all',(d>0).sum(),'most',d.max())
