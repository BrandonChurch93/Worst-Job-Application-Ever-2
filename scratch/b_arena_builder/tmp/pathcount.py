# usage: pathcount.py FIRST LAST : px of the ground that differ by over 24 levels on the ground he walks (the fixed lens, played 12676 on): the union of his body and black parts over all frames counted, widened 6 px, without where he stands on that frame
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as ni
sys.argv_keep=sys.argv; exec(open('/tmp/walkcount2.py').read().split("rows=[]; frames=")[0])
frames=[n for n in range(int(sys.argv[1]),int(sys.argv[2])+1,2) if os.path.exists(S%n) and os.path.exists(T%n) and (os.path.exists(S%(n+2)) or os.path.exists('/tmp/slice-12226/done.txt'))]
bodies={}; path=np.zeros((540,960),bool)
for n in frames:
    b=L(T%n); R,G,B=b[...,0],b[...,1],b[...,2]; cap=(R>200)&(G>80)&(G<140)&(B<60); lab,k=ni.label(cap); j=1+int(np.argmax(ni.sum(cap,lab,range(1,k+1)))); ys,xs=np.nonzero(lab==j)
    arrow,t=arrow_of(b,(xs.min(),xs.max(),ys.min(),ys.max())); he=arrow|(ni.binary_dilation(arrow,iterations=16)&(b.max(axis=2)<=45)); bodies[n]=he; path|=he
path=ni.binary_dilation(path,iterations=6); ys,xs=np.nonzero(path); print('the path: %d px, x %d to %d, y %d to %d, from %d frames played %d to %d'%(path.sum(),xs.min(),xs.max(),ys.min(),ys.max(),len(frames),frames[0],frames[-1]))
tot=[]
for n in frames:
    dd=np.abs(L(S%n)-L(T%n)).max(axis=2); m=(dd>24)&path&~ni.binary_dilation(bodies[n],iterations=3); yy,xx=np.nonzero(m); tot.append((n,int(m.sum()),[(int(x),int(y),int(dd[y,x])) for y,x in zip(yy,xx)][:6]))
nz=[t for t in tot if t[1]]; print('frames with any such px: %d of %d'%(len(nz),len(tot))); print(nz[:12]); print('places (x, y) seen in all frames:',sorted(set((p[0],p[1]) for t in nz for p in t[2])))
