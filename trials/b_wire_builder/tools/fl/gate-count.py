import sys
from PIL import Image
import numpy as np
def load(d,f): return np.asarray(Image.open('%s/f%06d.png'%(d,f)).convert('RGB')).astype(int)
a_dir,b_dir,shift=sys.argv[1],sys.argv[2],int(sys.argv[3])
for f in (10250,10310,10370):
    a=load(a_dir,f); b=load(b_dir,f+shift)
    d=np.abs(a-b).max(axis=2)
    bt=d[344:419,566:753]; wd=d[76:121,545:781]
    cols=np.where((wd>0).sum(axis=0)>0)[0]
    print(f, '->', f+shift, '| button', int((bt>0).sum()), 'max', int(bt.max()), '| words', int((wd>0).sum()), 'max', int(wd.max()), ('cols x %d..%d'%(545+cols.min(),545+cols.max()) if len(cols) else ''), '| whole', int((d>0).sum()))
