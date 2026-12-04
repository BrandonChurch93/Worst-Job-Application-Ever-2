from PIL import Image
import numpy as np, os, sys
a,b=sys.argv[1],sys.argv[2]
for f in sorted(os.listdir(a)):
    x=np.asarray(Image.open(f'{a}/{f}').convert('RGB')).astype(int); y=np.asarray(Image.open(f'{b}/{f}').convert('RGB')).astype(int)
    print(f, x.shape, 'differing pixels', int((np.abs(x-y).max(axis=2)>0).sum()))
