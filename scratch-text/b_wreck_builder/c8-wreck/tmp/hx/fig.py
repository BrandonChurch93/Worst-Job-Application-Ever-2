import sys
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
f=int(sys.argv[1]); J=sys.argv[2]
j=L(J,f)
def red(a):
    m=np.zeros(a.shape[:2],bool); m[230:431,400:761]=True
    bx=(572,351,745,406) if f>=10237 else (476,324,665,392)
    m[bx[1]-12:bx[3]+13,bx[0]-12:bx[2]+13]=False
    r=(a[:,:,0]>170)&(a[:,:,0]>a[:,:,1]*1.6)&m
    return r.sum(), a[:,:,0][m].mean()
print(f,'join',J,'red px %d, mean red %.1f'%red(j))
for B in sys.argv[3:]:
    b=L(B,f); d=np.abs(j-b).max(axis=2)
    print(' ',B,'red px %d, mean red %.1f'%red(b))
    if f>=10237:
        lum=j.sum(axis=2); sat=j.max(axis=2)-j.min(axis=2); fig=np.zeros(d.shape,bool); fig[285:401,455:566]=True; fig&=((lum<75)|(lum>690))&(sat<25)
        ys,xs=np.nonzero(fig&(d>0))
        print('   figure px differ',len(ys),[(int(x),int(y),int(d[y,x]),tuple(int(v) for v in j[y,x])) for y,x in zip(ys,xs)][:20])
        ys,xs=np.nonzero(fig); print('   figure mask x %d..%d y %d..%d'%(xs.min(),xs.max(),ys.min(),ys.max()))
