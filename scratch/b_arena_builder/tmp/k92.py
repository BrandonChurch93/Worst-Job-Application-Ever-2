from PIL import Image
import numpy as np
for f in ('012563','012570','012580','012604','012620'):
    a=np.asarray(Image.open(f'/tmp/k92off/f{f}.png').convert('RGB')).astype(int)
    for v in ('dust','heave'):
        b=np.asarray(Image.open(f'/tmp/k92{v}/f{f}.png').convert('RGB')).astype(int)
        d=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(d)
        if len(xs)==0: print(f,v,'no change'); continue
        big=d>=8; yb,xb=np.nonzero(big)
        print(f,v,'changed',len(xs),'box',xs.min(),ys.min(),xs.max(),ys.max(),'max',d.max(),'over 8:',len(xb),(xb.min(),yb.min(),xb.max(),yb.max()) if len(xb) else '', 'mean lift', round(float((b-a).mean(axis=2)[d>0].mean()),1))
