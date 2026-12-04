# yellow and deep-red patches of the fire: how long they are along their own axis. usage: ymeas.py ON.png OFF.png [bx by br]
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
d=np.abs(a-b).max(-1); fire=(d>40)&(a[...,0]>150)&(a[...,0]-a[...,2]>60)
n=fire.sum(); r,g,bl=a[...,0],a[...,1],a[...,2]
pale=fire&(r>240)&(g>215)&(bl>120); deep=fire&(r>150)&(g<95)&(bl<50); yel=fire&(g>165)&~pale
print('fire px %d: pale %.1f, yellow(g>165) %.1f, deep red %.1f in 100'%(n,100*pale.sum()/n,100*yel.sum()/n,100*deep.sum()/n))
for name,m in (('yellow',fire&(g>165)),('deep red',deep)):
    m=nd.binary_opening(m,iterations=1); lab,k=nd.label(m); out=[]
    for i in range(1,k+1):
        ys,xs=np.nonzero(lab==i)
        if len(ys)<150: continue
        w,v=np.linalg.eigh(np.cov(np.vstack([xs,ys])))
        out.append((len(ys),np.sqrt(w[1]/max(w[0],1e-6)),np.degrees(np.arctan2(abs(v[0,1]),abs(v[1,1])))))
    out.sort(reverse=True); big=out[:12]
    if big: print('  %s patches of 150 px or more: %d | long/wide median %.1f, at 3 or more: %d, within 30 deg of upright: %d | largest %d px (long/wide %.1f) | each: %s'%(name,len(out),np.median([o[1] for o in big]),sum(o[1]>=3 for o in big),sum(o[2]<=30 for o in big),big[0][0],big[0][1],' '.join('%d:%.1f'%(o[0],o[1]) for o in big)))
