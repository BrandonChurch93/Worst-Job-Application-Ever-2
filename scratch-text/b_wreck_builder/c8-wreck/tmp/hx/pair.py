import sys
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
f=int(sys.argv[1]); A,B=sys.argv[2],sys.argv[3]
def grow(bx,n,shape):
    m=np.zeros(shape,bool); m[max(0,bx[1]-n):bx[3]+n+1,max(0,bx[0]-n):bx[2]+n+1]=True; return m
a=L(A,f); b=L(B,f); d=np.abs(a-b).max(axis=2); sh=d.shape
bx=(572,351,745,406)
print(f,A,'|',B,'differ',(d>0).sum(),'over 8',(d>8).sum(),'most',d.max())
for n in (0,10,20,30,40,48,60,80,100,130):
    m=grow(bx,n,sh); print('  within %3d film px of the cap: differ %6d over 3: %6d over 8: %6d most %3d'%(n,(d[m]>0).sum(),(d[m]>3).sum(),(d[m]>8).sum(),d[m].max()))
wm=grow((570,89,750,108),0,sh); print('  words box differ',(d[wm]>0).sum(),'most',d[wm].max())
j=L('b14',f); lum=j.sum(axis=2); sat=j.max(axis=2)-j.min(axis=2); fig=grow((455,285,565,400),0,sh)&(((lum<75)|(lum>690))&(sat<25)); print('  figure px',fig.sum(),'differ',(d[fig]>0).sum(),'most',d[fig].max())
