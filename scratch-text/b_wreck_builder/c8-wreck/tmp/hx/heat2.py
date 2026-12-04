# The heat of the walk: join (b14, cb4be3a6), as it was (h7), slow fade (h8). Film px at 960.
import sys
from PIL import Image
import numpy as np
NEW='h9'
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
def load(d,f): return np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
def red(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    return (r>90)&(g<0.5*r)&(r-b>50)
def glow(a):  # how red: the red over the larger of green and blue, summed
    r,g,b=a[...,0],a[...,1],a[...,2]
    return np.clip(r-np.maximum(g,b)-40,0,None)
def box(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>215)&(g>85)&(g<135)&(b<60)
    m[:300]=False; m[430:]=False; m[:,:440]=False; m[:,780:]=False
    ys,xs=np.nonzero(m); return xs.min(),ys.min(),xs.max(),ys.max()
def grow(bx,n,shape):
    m=np.zeros(shape,bool); m[max(0,bx[1]-n):bx[3]+n+1,max(0,bx[0]-n):bx[2]+n+1]=True; return m
def words(a):
    lum=a.sum(axis=2); m=lum<240; m[:70]=False; m[125:]=False; m[:,:540]=False; m[:,780:]=False
    ys,xs=np.nonzero(m); return xs.min(),ys.min(),xs.max(),ys.max()
def figure(a,bx):  # the arrow: its white head and black hands, left of the button, found as the near-black and near-white px joined in the patch left of the cap
    x0=max(0,bx[0]-150); y0=max(0,bx[1]-90); x1=bx[0]+40; y1=bx[3]+30
    sub=a[y0:y1,x0:x1]; lum=sub.sum(axis=2); sat=sub.max(axis=2)-sub.min(axis=2)
    m=((lum<110)|(lum>720))&(sat<30)
    ys,xs=np.nonzero(m); return x0+xs.min(),y0+ys.min(),x0+xs.max(),y0+ys.max()
for f in [int(v) for v in sys.argv[1:]]:
    j=load('b14',f); a=load('h7',f); b=load(NEW,f); bx=box(j); bx2=box(b)
    sh=j.shape[:2]; inb=grow(bx,0,sh); ring=grow(bx,10,sh)&~inb; r40=grow(bx,40,sh); out=~grow(bx,14,sh)
    d=np.abs(j-b).max(axis=2); wd=words(j); wm=grow(wd,0,sh); fg=figure(j,bx); fm=grow(fg,0,sh)
    print(f,'button box on the join',bx,'on h8',bx2,'| against the join: in the box differ',(d[inb]>0).sum(),'most',d[inb].max(),'| in the 10 px ring differ',(d[ring]>0).sum(),'most',d[ring].max(),
      '| words box',wd,'differ',(d[wm]>0).sum(),'most',d[wm].max(),'| figure box',fg,'differ',(d[fm]>0).sum(),'over 8:',(d[fm]>8).sum(),'most',d[fm].max())
    more=((b[...,0]-a[...,0])>8)|((b.sum(axis=2)-a.sum(axis=2))>24)
    print('   within 40 film px of the box redder or brighter than h7 by over 8:',(more&r40).sum())
    print('   red film px outside box+14: join',(red(j)&out).sum(),'h7',(red(a)&out).sum(),'h8',(red(b)&out).sum(),'| red sum: join',(glow(j)*out).sum(),'h7',(glow(a)*out).sum(),'h8',(glow(b)*out).sum())
