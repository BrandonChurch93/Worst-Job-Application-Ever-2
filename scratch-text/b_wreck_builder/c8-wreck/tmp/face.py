# python3 tmp/face.py JOIN.png MINE.png [x0 x1 y0 y1]  : px that differ inside the button's face box (film px, draft 960 by 540)
import sys
from PIL import Image
import numpy as np
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
x0,x1,y0,y1=[int(v) for v in sys.argv[3:7]] if len(sys.argv)>6 else (436,613,290,359)
d=b[y0:y1+1,x0:x1+1]-a[y0:y1+1,x0:x1+1]; m=np.abs(d).max(axis=2)
# the face: full orange
o=a[y0:y1+1,x0:x1+1]; face=(o[...,0]>200)&(o[...,1]>80)&(o[...,1]<150)&(o[...,2]<70)
print(sys.argv[2].split('/')[-2:], 'box px differ', int((m>0).sum()), 'of', m.size, 'max', int(m.max()), '| on the orange face', int(((m>0)&face).sum()), 'of', int(face.sum()), 'max', int(m[face].max()) if face.any() else 0, 'mean dRGB on face', [round(float(d[...,k][face].mean()),2) for k in range(3)])
