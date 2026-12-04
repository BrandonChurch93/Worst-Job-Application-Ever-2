from PIL import Image, ImageFilter
import numpy as np
for f in (10166,10250):
    a=np.asarray(Image.open(f's35/on/f{f}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f's35/nopiece/f{f}.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2)>8
    lum=b.mean(axis=2)
    out=[f'{f}:']
    for name,(x0,y0,x1,y1),dark in (('Click to submit',(555,80,765,120),True),('Submit',(605,358,715,402),False)):
        m=np.zeros(lum.shape,bool); sub=lum[y0:y1,x0:x1]
        m[y0:y1,x0:x1]= (sub<95) if dark else (sub>205)
        ys,xs=np.nonzero(m)
        near=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(21)))>0
        out.append(f'{name}: letter px {int(m.sum())} (x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}); changed on a letter {int((d&m).sum())}; changed within 10 px of a letter {int((d&near).sum())} of {int(near.sum())}')
    print(' '.join(out))
