import sys
from PIL import Image
import numpy as np
from scipy import ndimage
def measure(f, tag='Md'):
    A=np.asarray(Image.open(f'/tmp/s197-{f}-{tag}.png').convert('RGB')).astype(int); B=np.asarray(Image.open(f'/tmp/s197-{f}-Mb.png').convert('RGB')).astype(int)
    d=np.abs(A-B).max(axis=2)
    r,g,b=B[...,0],B[...,1],B[...,2]
    orange=(r>215)&(g>85)&(g<150)&(b<70)
    lab,n=ndimage.label(orange)
    out=f'{f} {tag}: changed>8 {float((d>8).mean())*100:.1f}% of frame, >51 {float((d>51).mean())*100:.1f}%;'
    if n:
        sizes=ndimage.sum(orange,lab,range(1,n+1)); k=int(np.argmax(sizes))+1
        ys,xs=np.nonzero(lab==k); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
        face=np.zeros_like(orange); face[y0:y1+1,x0:x1+1]=True
        near=np.zeros_like(orange); near[max(0,y0-10):y1+11,max(0,x0-10):x1+11]=True
        out+=f' Submit face box ({x0},{y0})-({x1},{y1}) {int(sizes[k-1])} orange px: changed>2 in box {int((d[face]>2).sum())}, within 10 px {int((d[near]>2).sum())}, max there {int(d[near].max())};'
    else: out+=' no orange face found;'
    # arrow: white body = very bright neutral px joined to black limbs, lower left; take white body mask
    white=(r>235)&(g>235)&(b>235)
    lab,n=ndimage.label(white)
    if n:
        sizes=ndimage.sum(white,lab,range(1,n+1)); k=int(np.argmax(sizes))+1
        ys,xs=np.nonzero(lab==k)
        body=lab==k
        grown=ndimage.binary_dilation(body,iterations=10)
        out+=f' largest white body {int(sizes[k-1])} px at ({xs.min()},{ys.min()})-({xs.max()},{ys.max()}): changed>2 on it {int((d[body]>2).sum())}, within 10 px {int((d[grown]>2).sum())}'
    print(out)
for f in sys.argv[2:]: measure(f, sys.argv[1])
