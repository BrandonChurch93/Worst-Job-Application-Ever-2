import sys
from PIL import Image
import numpy as np
d=sys.argv[1]
gap={int(l.split()[0]):[float(v) for v in l.split()[1:]] for l in open('/tmp/gap.txt')}
r=[]
for n in range(387,413):
    im=np.asarray(Image.open(f'{d}/f{n+3516:06d}.png').convert('RGB')).astype(int)
    cx,cy,dia=gap[n]; top=int(round(cy-dia/2)); x=int(round(cx))
    col=im[:,x-2:x+3].sum(axis=2).mean(axis=1)
    g=0; y=top-1
    # the row at the glass's top may itself be half glass: start one row up if it is bright
    while y>0 and col[y]<330: g+=1; y-=1
    r.append(f'{n}:{g}')
print(' '.join(r))
