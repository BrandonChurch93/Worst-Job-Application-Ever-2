import sys
from PIL import Image
import numpy as np
d=sys.argv[1]
gap={int(l.split()[0]):[float(v) for v in l.split()[1:]] for l in open('/tmp/gap.txt')}
L=lambda n: np.asarray(Image.open(f'{d}/f{n+3516:06d}.png').convert('L')).astype(int)
SIGN=(68,115,215,625); BR=(120,262,190,650)
box=lambda a,b: a[b[0]:b[1],b[2]:b[3]]
base=L(395)
yy,xx=np.mgrid[0:540,0:960]
for n in (396,397,404,405,412,413):
    a=L(n); p=L(n-1 if n in (396,404,412) else n-2)
    cx,cy,dia=gap[n]; out=(xx-cx)**2+(yy-cy)**2>(dia/2+4)**2
    new=(a>245)&~(base>245)
    print(n,'mean %.1f'%a.mean(),'sign %.1f (before %.1f, most one pixel moves %d)'%(box(a,SIGN).mean(),box(p,SIGN).mean(),np.abs(box(a,SIGN)-box(p,SIGN)).max()),
      'bricks+windows %.1f (before %.1f)'%(box(a,BR).mean(),box(p,BR).mean()),'over245 %d'%(a>245).sum(),'new over 395: %d, outside his glass %d'%(new.sum(),(new&out).sum()),
      'sign over245 %d (395: %d)'%((box(a,SIGN)>245).sum(),(box(base,SIGN)>245).sum()))
