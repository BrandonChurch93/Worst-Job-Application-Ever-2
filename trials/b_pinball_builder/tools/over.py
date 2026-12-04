import sys,glob,os
from PIL import Image
import numpy as np
for d in sys.argv[1:]:
    for f in sorted(glob.glob(d+'/*.png')):
        a=np.asarray(Image.open(f).convert('RGB')).astype(float)
        l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
        fr=4758+round(float(os.path.basename(f).rsplit('-',1)[1][:-4])*60)
        patch=l[380:540,340:640]
        print(d,fr,'luma over 235: whole %.2f %%'%(100*(l>235).mean()),'patch %.1f %%'%(100*(patch>235).mean()),'any channel over 235: whole %.2f %%'%(100*(a.max(axis=2)>235).mean()))
