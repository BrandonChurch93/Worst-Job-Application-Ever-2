import sys, glob, numpy as np
from PIL import Image
d=sys.argv[1]; fs=sorted(glob.glob(d+'/f*.png'))
prev=None; out=[]
for f in fs:
    a=np.asarray(Image.open(f).convert('L').resize((480,270)),dtype=np.float32)
    n=int(f[-10:-4])-3516
    black=(a<12).mean()
    if prev is not None: out.append((n, float(np.abs(a-prev).mean()), black))
    else: out.append((n, -1, black))
    prev=a
print(' '.join(f'{n}:{c:.1f}/{int(b*100)}' for n,c,b in out))
