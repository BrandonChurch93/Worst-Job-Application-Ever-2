# his glass's lower rim on a drawn frame, pixels of 960 by 540 under it to the picture's lower edge: by projection (gap5.txt: the lens's own
# reckoning of his glass with the jolt), and on the drawn frame: in the column through his middle, the row where the pale band of his rim ends
# (the steepest fall of the grey within 2 rows over and 4 under the projected rim).
import sys
from PIL import Image
import numpy as np
d=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3])
gap={int(l.split()[0]):[float(v) for v in l.split()[1:]] for l in open('/tmp/gap5.txt') if 'nolens' not in l}
res={}
for n in range(a,b+1):
    g=np.asarray(Image.open(f'{d}/f{n+3516:06d}.png').convert('L')).astype(float)
    cx,cy,dia=gap[n][:3]; x=int(round(cx)); rim=cy+dia/2
    col=g[:,x-3:x+4].mean(axis=1)
    ys=[y for y in range(int(round(rim))-2,int(round(rim))+5) if 0<y<540]
    if not ys: res[n]=(540-rim,None); continue
    y=min(ys,key=lambda y: col[y]-col[y-1])
    res[n]=(540-rim,540-y)
for n,(p,f) in res.items(): print(n,'proj %.1f drawn %s'%(p,f))
blows=[n for n in (396,404,412) if n in res]; rest=[n for n in res if n not in (396,404,412) and 387<=n<=416]
if blows: m=min(blows,key=lambda n:res[n][1]); print('LEAST on the blows: drawn %d on %d (proj %.1f)'%(res[m][1],m,res[m][0]))
if rest: m=min(rest,key=lambda n:res[n][1]); print('LEAST elsewhere 387-416: drawn %d on %d (proj %.1f)'%(res[m][1],m,res[m][0]))
