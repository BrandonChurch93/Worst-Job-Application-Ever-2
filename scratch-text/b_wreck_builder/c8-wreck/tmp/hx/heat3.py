import sys
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
def load(d,f): return np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
def grow(bx,n,shape):
    m=np.zeros(shape,bool); m[max(0,bx[1]-n):bx[3]+n+1,max(0,bx[0]-n):bx[2]+n+1]=True; return m
for f in [int(v) for v in sys.argv[1:]]:
    j=load('b14',f); a=load('h7',f); b=load('h8',f); sh=j.shape[:2]
    bx=(572,351,745,406); inb=grow(bx,0,sh); ring=grow(bx,10,sh)&~inb; wm=grow((570,89,750,108),0,sh)
    fb=grow((455,285,565,400),0,sh); lum=j.sum(axis=2); sat=j.max(axis=2)-j.min(axis=2); fig=fb&(((lum<75)|(lum>690))&(sat<25))
    for na,x,y in (('join|h7',j,a),('h7|h8',a,b),('join|h8',j,b)):
        d=np.abs(x-y).max(axis=2); s=(y.sum(axis=2)-x.sum(axis=2))
        print(f,na,'box',(d[inb]>0).sum(),d[inb].max(),'ring10',(d[ring]>0).sum(),d[ring].max(),'words',(d[wm]>0).sum(),d[wm].max(),'mean step %.2f'%s[wm].mean(),'figure px',fig.sum(),'differ',(d[fig]>0).sum(),d[fig].max(), 'whole',(d>0).sum())
    d=np.abs(j-b).max(axis=2); ys,xs=np.nonzero(ring&(d>0)); print('  ring px that differ: x',xs.min(),xs.max(),'y',ys.min(),ys.max()); 
    ys,xs=np.nonzero(fig&(d>0)); 
    if len(xs): print('  figure px that differ: x',xs.min(),xs.max(),'y',ys.min(),ys.max(), 'over 8:',(d[fig]>8).sum())
