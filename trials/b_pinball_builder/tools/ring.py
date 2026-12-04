# usage: ring.py DIR FRAME:x:y ...  (strike point in draft px); counts luma>235 pixels 30..160 px from the point, and the max luma in 30..60
import sys,glob,os
from PIL import Image
import numpy as np
d=sys.argv[1]
pts={int(a.split(':')[0]):(float(a.split(':')[1]),float(a.split(':')[2])) for a in sys.argv[2:]}
for f in sorted(glob.glob(d+'/*.png')):
    fr=4758+round(float(os.path.basename(f).rsplit('-',1)[1][:-4])*60)
    if fr not in pts: continue
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)
    l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    yy,xx=np.mgrid[0:l.shape[0],0:l.shape[1]]
    r=np.hypot(xx-pts[fr][0],yy-pts[fr][1])
    m=(r>30)&(r<=160)
    print(d,fr,'over 235 at 30 to 160 px of the strike: %d px (%.1f %%)'%((l[m]>235).sum(),100*(l[m]>235).mean()),'inside 30 px: %d'%((l[r<=30]>235).sum()),'median luma 30 to 160: %.0f'%np.median(l[m]))
