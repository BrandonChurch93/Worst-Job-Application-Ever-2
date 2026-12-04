import sys
from PIL import Image
import numpy as np
tip,join=sys.argv[1],sys.argv[2]
for f in sys.argv[3:]:
    f=int(f)
    a=np.asarray(Image.open('%s/f%06d.png'%(tip,f)).convert('RGB')).astype(int); b=np.asarray(Image.open('%s/f%06d.png'%(join,f)).convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2)
    bt=d[344:419,566:753]; wd=d[76:121,545:781]
    print(f,'button box (x 566..752, y 344..418):',int((bt>0).sum()),'of',bt.size,'| words box (x 545..780, y 76..120):',int((wd>0).sum()),'of',wd.size,'max',int(wd.max()),'| whole frame',int((d>0).sum()))
