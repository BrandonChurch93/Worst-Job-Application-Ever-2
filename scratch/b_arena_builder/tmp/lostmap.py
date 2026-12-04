import sys
from PIL import Image
import numpy as np
t, f = sys.argv[1], int(sys.argv[2])
L = lambda f,t: np.asarray(Image.open('/tmp/p197-%d-%s.png'%(f,t)).convert('RGB')).astype(int)
red = lambda a: (a[...,0]>140)&(a[...,0]>1.6*a[...,2])
a, j = L(f,t), L(f,'Jp'); ra, rj = red(a), red(j)
for arr in (ra, rj): arr[332:431, 554:765] = False
lost = rj & ~ra; kept = rj & ra; new = ra & ~rj
print(t, f, 'join red', int(rj.sum()), 'kept', int(kept.sum()), 'lost', int(lost.sum()), 'new', int(new.sum()))
# by 6 by 4 grid cells of 160 by 135
for gy in range(4):
    print('  ' + ' | '.join('%5d/%5d' % (int(ra[gy*135:(gy+1)*135, gx*160:(gx+1)*160].sum()), int(rj[gy*135:(gy+1)*135, gx*160:(gx+1)*160].sum())) for gx in range(6)))
o = (a * 0.35).astype(np.uint8); o[lost] = (60, 120, 255); o[kept] = (255, 150, 0); o[new] = (0, 255, 0)
Image.fromarray(o).save('/tmp/lostmap-%s-%d.png' % (t, f))
