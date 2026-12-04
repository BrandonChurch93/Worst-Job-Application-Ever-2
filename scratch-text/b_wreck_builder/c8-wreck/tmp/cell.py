# cell.py DIR: the cell film x 700-760, y 255-285 on every drawn frame of DIR: red count, the vein's own level, the haze over it
import sys, os
import numpy as np
from PIL import Image
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'; D=sys.argv[1]
fr=[f for f in range(10230,10381) if os.path.exists(S+D+'/f%d.png'%f)]
A={f:np.asarray(Image.open(S+D+'/f%d.png'%f).convert('RGB')).astype(int)[255:285,700:760] for f in fr}
red=lambda a:(a[...,0]>140)&(a[...,0]>1.6*a[...,2])
core=np.ones((30,60),bool)
for f in fr: core&=red(A[f])
dark=np.ones((30,60),bool)
for f in fr: dark&=(A[f].max(2)<70)
print('px red on every frame (the vein\'s core):',int(core.sum()),'; px dark on every frame:',int(dark.sum()))
for f in fr:
    a=A[f]; r=red(a)
    print(f,'red',int(r.sum()),'| core mean RGB',tuple(int(v) for v in a[core].mean(0).round()),'| dark ground mean RGB',tuple(round(float(v),1) for v in a[dark].mean(0)),'| R-B of core',round(float((a[core][:,0]-a[core][:,2]).mean()),1))
