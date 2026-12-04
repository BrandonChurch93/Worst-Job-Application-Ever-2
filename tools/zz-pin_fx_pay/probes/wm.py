import sys,os
from PIL import Image
import numpy as np
d=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3]); prev=None
for n in range(a,b+1):
    f='%s/f%06d.png'%(d,3516+n)
    if not os.path.exists(f): print(n,'none'); prev=None; continue
    g=np.asarray(Image.open(f).convert('L').resize((960,540))).astype(float)
    c=abs(g-prev).mean() if prev is not None else float('nan')
    print(n,'mean %.1f  change %.1f  share>=240 %.2f  >=230 %.2f  >=215 %.2f'%(g.mean(),c,(g>=240).mean(),(g>=230).mean(),(g>=215).mean())); prev=g
