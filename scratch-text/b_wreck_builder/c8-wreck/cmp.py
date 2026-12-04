from PIL import Image
import numpy as np, math, sys
def L(p):
    im=np.asarray(Image.open(p).convert('RGB')).astype(float); return 0.2126*im[...,0]+0.7152*im[...,1]+0.0722*im[...,2]
A=L('s27/h/f10250.png'); B=L('s27/i/f10250.png')
print('mean before %.1f after %.1f; right third %.1f -> %.1f; px changed by more than 4: %d'%(A.mean(),B.mean(),A[:,640:].mean(),B[:,640:].mean(),(abs(A-B)>4).sum()))
a=math.radians(10.4); tx,ty=math.cos(a),-math.sin(a); nx,ny=-ty,tx
for d in (-260,-200,-140,-100,100,160,220):
    cx,cy=960+tx*d,650+ty*d
    row=[]
    for o in range(-60,61,15):
        x=int(round(cx+nx*o-300)); y=int(round(cy+ny*o-270))
        row.append('%3d>%3d'%(np.median(A[y-5:y+6,x-5:x+6]),np.median(B[y-5:y+6,x-5:x+6])))
    print('along %4d: '%d+'  '.join(row))
ys,xs=np.nonzero(abs(A-B)>4)
print('changed box x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max()) if len(xs) else 'none')
Image.open('s27/i/f10250.png').convert('RGB').crop((380,270,940,490)).resize((1120,440),Image.LANCZOS).save('s27/i/crop.png')
