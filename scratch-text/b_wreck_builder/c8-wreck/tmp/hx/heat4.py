import sys
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
def grow(bx,n,shape):
    m=np.zeros(shape,bool); m[max(0,bx[1]-n):bx[3]+n+1,max(0,bx[0]-n):bx[2]+n+1]=True; return m
def red(a):
    r,g,b=a[...,0],a[...,1],a[...,2]; return (r>90)&(g<0.5*r)&(r-b>50)
bx=(572,351,745,406)
def amount(n,j,out):  # the red added over the join: sum of the rise of (r-g) where it rose by over 8, outside the cap+14
    e=(n[...,0]-n[...,1])-(j[...,0]-j[...,1]); m=(e>8)&out; return int(e[m].sum()), int(m.sum())
base=None
for f,J,N in ((10106,'b13','h7'),(10238,'b14','h7'),(10250,'b14','h10'),(10310,'b14','h10'),(10370,'b14','h10')):
    j=L(J,f); n=L(N,f); sh=j.shape[:2]; out=~grow(bx,14,sh)
    am,px=amount(n,j,out); rp=int((red(n)&out).sum())
    if base is None: base=(am,rp)
    print('%d %s: red px outside cap+14: %6d (%3.0f%% of 10106) | red added over the join, sum of levels: %8d over %6d px (%3.0f%% of 10106)'%(f,N,rp,100*rp/base[1],am,px,100*am/base[0]))
# within 40 film px of the housing: nothing redder or brighter than h7 of the same frame
for f in (10250,10310,10370):
    a=L('h7',f); n=L('h10',f); sh=a.shape[:2]; m=grow(bx,40,sh)
    dr=(n[...,0]-n[...,1])-(a[...,0]-a[...,1]); dl=n.sum(axis=2)-a.sum(axis=2)
    print('%d within 40 film px of the cap, h10 against h7: redder by over 3: %d px (most %d) | brighter by over 9 (sum of three): %d px (most %d) | differ at all %d'%(f,int((dr[m]>3).sum()),int(dr[m].max()),int((dl[m]>9).sum()),int(dl[m].max()),int((np.abs(n-a).max(axis=2)[m]>0).sum())))
