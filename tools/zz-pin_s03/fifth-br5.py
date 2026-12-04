# the bricks under the sign (the house's face over the doorway: a box set by his glass on the take's place as the lens sees it, so it rides with the lens):
# mean of the red channel on every frame, against the mean of 406 and 407
import sys
from PIL import Image
import numpy as np
d=sys.argv[1]
gap={int(l.split()[0]):[float(v) for v in l.split()[1:]] for l in open('/tmp/gap5.txt') if 'nolens' not in l}
v={}
for n in range(388,417):
    a=np.asarray(Image.open(f'{d}/f{n+3516:06d}.png').convert('RGB')).astype(int)
    cx,cy,dia=gap[n][3:6]; s=dia/210; top=cy-dia/2
    box=a[max(0,int(top-230*s)):int(top-110*s),int(cx-150*s):int(cx+150*s)]
    v[n]=box[...,0].mean()
ref=(v[406]+v[407])/2
print('ref (406, 407): %.1f %.1f'%(v[406],v[407]))
print(' '.join('%d:%.0f'%(n,v[n]) for n in v))
blow=(396,397,404,405,412,413)
out=[(n,v[n]-ref) for n in v if 390<=n<=415 and n not in blow and abs(v[n]-ref)>8]
print('not a blow or the frame after, 390 to 415, more than 8 from the reference:',['%d:%+.0f'%x for x in out])
print('blows: '+' '.join('%d:%+.0f'%(n,v[n]-ref) for n in blow))
