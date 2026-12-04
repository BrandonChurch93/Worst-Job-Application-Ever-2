import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
a=np.asarray(Image.open(sys.argv[1]).convert('RGB'),int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB'),int)
m=np.abs(a-b).max(2); n=(m>0).sum()
if n==0: print('differ 0'); sys.exit()
ys,xs=np.nonzero(m)
print('differ %d, over 32: %d, largest %d, box x %d-%d y %d-%d'%(n,(m>32).sum(),m.max(),xs.min(),xs.max(),ys.min(),ys.max()))
if len(sys.argv)>3:
    im=(a*0.4).astype('uint8'); im[m>0]=(120,0,120); im[m>32]=(255,0,255); Image.fromarray(im).save(sys.argv[3])
