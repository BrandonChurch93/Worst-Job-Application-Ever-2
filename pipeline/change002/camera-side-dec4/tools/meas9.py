import sys, numpy as np
from PIL import Image
from scipy import ndimage
d=sys.argv[1]
for f in sys.argv[2:]:
    a=np.asarray(Image.open(f'{d}/none-f{int(f):06d}.png').convert('RGB')).astype(int)
    b=np.asarray(Image.open(f'{d}/him-f{int(f):06d}.png').convert('RGB')).astype(int)
    m=np.abs(a-b).max(axis=2)>24
    lab,n=ndimage.label(m)
    if n==0: print(f,'none'); continue
    sz=ndimage.sum(m,lab,range(1,n+1)); k=1+int(np.argmax(sz))
    ys,xs=np.where(lab==k); H,W=m.shape
    print(f'played {f} own {int(f)-566} size {W}x{H} x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()} tall {ys.max()-ys.min()+1} wide {xs.max()-xs.min()+1} rooms L {xs.min()} R {W-1-xs.max()} T {ys.min()} B {H-1-ys.max()} pieces {n} px {int(sz.max())} of {int(m.sum())}')
