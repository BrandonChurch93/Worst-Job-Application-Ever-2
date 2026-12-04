import sys, glob, os, numpy as np
from PIL import Image
d='/home/user/workspace/pv/out/work/seam/'
bad=0
for name in sys.argv[1:]:
    fs=sorted(int(os.path.basename(p).split('-')[1][:-4]) for p in glob.glob(d+name+'-*.png'))
    n=0; worst=0; row=[]
    for f in fs:
        pa=d+'runB-%d.png'%f
        if not os.path.exists(pa): print(name,f,'no run picture yet'); bad+=1; continue
        a=np.asarray(Image.open(pa).convert('RGB'),int); b=np.asarray(Image.open(d+'%s-%d.png'%(name,f)).convert('RGB'),int)
        c=int((np.abs(a-b).max(2)>0).sum()); n+=1; worst=max(worst,c); row.append('%d:%d'%(f,c))
        if c: bad+=1
    print(name,'pictures',n,'from',fs[0] if fs else None,'to',fs[-1] if fs else None,'largest count of differing px',worst)
    print(' '.join(row))
print('PROOF','0 px on every picture' if bad==0 else 'NOT EQUAL on %d'%bad)
sys.exit(1 if bad else 0)
