import sys
from PIL import Image
import numpy as np
f=int(sys.argv[1]); tags=sys.argv[2:]
L=lambda t:np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
a,b=L('m0'),L('m1')
d=(a-b).max(2)
ys,xs=np.mgrid[0:1080,0:1920]
# the two things, found from the pictures with the cone and without: limbs are the dark px of the cone-off picture that the cone lifts by more than 30; the rim is the grey px round the face lifted by more than 12; the face is the orange px
dark=b.max(2)<70
limbs=dark&(d>30)
orange=(b[...,0]>150)&(b[...,2]<90)&(b[...,0]-b[...,2]>90)
oy,ox=np.nonzero(orange&(d<3)); 
import scipy.ndimage as nd
lab,n=nd.label(orange); sizes=nd.sum(orange,lab,range(1,n+1)); big=lab==(1+int(np.argmax(sizes)))
by,bx=np.nonzero(big); x0,x1,y0,y1=bx.min(),bx.max(),by.min(),by.max()
grow=nd.binary_dilation(nd.binary_fill_holes(big),iterations=26)
rim=grow&~nd.binary_dilation(nd.binary_fill_holes(big),iterations=2)&(d>12)&(b.max(2)-b.min(2)<40)
limbs=limbs&~grow
ly,lx=np.nonzero(limbs)
lab2,n2=nd.label(limbs); s2=nd.sum(limbs,lab2,range(1,n2+1)); keep=np.isin(lab2,1+np.nonzero(s2>150)[0]); limbs=keep
print(f'frame {f}: face box x {x0}..{x1} y {y0}..{y1}, face px {int(big.sum())}, rim px {int(rim.sum())}, limb px {int(limbs.sum())}')
for t in tags:
    c=L(t)
    out=[]
    for name,m in (('face',big),('rim',rim),('limbs',limbs)):
        mean=c[m].mean(0).round(1); off=np.abs(c-b).max(2)[m]
        out.append(f'{name} mean {tuple(float(v) for v in mean)} px over 3 from cone off {int((off>3).sum())}')
    ground=~(nd.binary_dilation(grow,iterations=40)|nd.binary_dilation(limbs,iterations=60))
    g=np.abs(c-a).max(2)
    out.append(f'px that differ from pushed: {int((g>0).sum())}, of them outside the two places {int(((g>0)&ground).sum())}')
    print(' ',t,'; '.join(out))
