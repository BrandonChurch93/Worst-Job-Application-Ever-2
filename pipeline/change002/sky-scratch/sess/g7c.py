import numpy as np
from PIL import Image
G='/tmp/sess/G6p/'
x0,x1,y0,y1=int((806.3-8)/2),int(np.ceil((1113.6+8)/2)),int((982-8)/2),526
ref=np.asarray(Image.open(G+'frame-8518.png').convert('RGB')).astype(int)[y0:y1,x0:x1]
worst=(0,None,0); moved=0
for f in range(8518,8665):
    a=np.asarray(Image.open(G+f'frame-{f}.png').convert('RGB')).astype(int)[y0:y1,x0:x1]
    d=np.abs(a-ref).max(axis=2); n=int((d>24).sum())
    if n: moved+=1
    if n>worst[0] or (worst[1] is None): worst=(n,f,int(d.max())) if n>=worst[0] else worst
print('region at 960x540: x',x0,x1,'y',y0,y1,'pixels',(x1-x0)*(y1-y0))
print('frames whose region differs from frame 8518 by more than 24 of 255 on any pixel:',moved,'of 147; most such pixels',worst)
# how far left the boss reaches in rows y 974..1080 of 1920: darkest twig pixels right of the box
for f in (8518,8590,8664):
    a=np.asarray(Image.open(G+f'frame-{f}.png').convert('RGB')).astype(int)
    band=a[y0:y1, x1:900]
    dark=(band.sum(axis=2)<150)
    ys,xs=np.nonzero(dark)
    print(f,'dark pixels right of the box in its rows:',len(xs),'leftmost at x of 1920:',(x1+xs.min())*2 if len(xs) else None,'box plus 8 px ends at',x1*2)
