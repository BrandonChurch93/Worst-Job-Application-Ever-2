from PIL import Image
import numpy as np
from scipy import ndimage
import os
want=np.array([233,101,24])
def face(a):
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    m=(r>170)&(r-b>110)&(g>60)&(g<170)
    lab,n=ndimage.label(m)
    sizes=ndimage.sum(m,lab,range(1,n+1)); return lab==(int(np.argmax(sizes))+1)
def one(t,f):
    p=f'K/{t}-f{f}.png'
    if not os.path.exists(p): return None
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); m=face(a); px=a[m]
    return a,np.median(px,0).astype(int),px.mean(0),int(m.sum())
print('frame | pushed median | new median | new minus approved | step of new from the frame before | px of the picture that differ pushed to new (by more than 3)')
last=None
for f in list(range(10060,10231,10)):
    P=one('fp',f); N=one('fn',f)
    if P is None: print(f,'| not drawn yet'); continue
    if N is None: N=P; note='new not drawn: the code draws the same'
    else:
        d=np.abs(P[0]-N[0]).max(2); note='%d (%d)'%((d>0).sum(),(d>3).sum())
    step='' if last is None else '(%+d, %+d, %+d)'%tuple(N[1]-last)
    print(f,'| (%d, %d, %d) | (%d, %d, %d) | (%+d, %+d, %+d) | %s | %s'%(*P[1],*N[1],*(N[1]-want),step,note))
    last=N[1]
