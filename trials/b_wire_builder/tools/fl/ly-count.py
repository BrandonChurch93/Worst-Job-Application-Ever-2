from PIL import Image
import numpy as np, os
names=";arena-wounds;arena-wreck;arena-finish;arena-lava;finish-quake;power-crater;finish-fx;boss-look1;arena-slab-bodies;beyond;stand".split(';')
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
boxes={'white plate top middle (x 349..477, y 2..163)':(349,2,478,164),'slab top right (x 779..957, y 2..136)':(779,2,958,137),'left (x 87..322, y 28..284)':(87,28,323,285),'button':(566,344,753,419),'words':(545,76,781,121)}
base=None
for k,n in enumerate(names):
    a='ly-off/f010250-%d.png'%k; b='ly-on/f013534-%d.png'%k
    if not (os.path.exists(a) and os.path.exists(b)): continue
    d=np.abs(L(a)-L(b)).max(2)
    row=[int((d>=8).sum())]+[int((d[y0:y1,x0:x1]>=8).sum()) for (x0,y0,x1,y1) in boxes.values()]
    if k==0: base=row
    print('%-18s'%(n or 'nothing hidden'),'whole>=8 %6d'%row[0],' plate %5d  slabTR %5d  left %5d  button %3d  words %3d'%tuple(row[1:]), '| any diff: button %d words %d'%(int((d[344:419,566:753]>0).sum()),int((d[76:121,545:781]>0).sum())))
