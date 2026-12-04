import sys, numpy as np
from PIL import Image
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
a_dir,b_dir,shift=sys.argv[1],sys.argv[2],int(sys.argv[3])
for f in (10170,10250,10310,10370):
    d=np.abs(L('%s/f%06d.png'%(a_dir,f))-L('%s/f%06d.png'%(b_dir,f+shift))).max(axis=2)
    bt=d[344:419,566:753]; wd=d[76:121,545:781]
    print(f,'->',f+shift,'| button: differ',int((bt>0).sum()),'at 8+',int((bt>=8).sum()),'largest',int(bt.max()),'| words: differ',int((wd>0).sum()),'at 8+',int((wd>=8).sum()),'largest',int(wd.max()))
