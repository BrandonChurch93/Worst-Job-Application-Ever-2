# usage: pl1cmp.py dirA dirB frame [name:x0,y0,x1,y1 ...]  (boxes inclusive, 960x540)
import sys
from PIL import Image
import numpy as np
a,b,f=sys.argv[1],sys.argv[2],int(sys.argv[3])
A=np.asarray(Image.open('%s/f%06d.png'%(a,f)).convert('RGB')).astype(int)
B=np.asarray(Image.open('%s/f%06d.png'%(b,f)).convert('RGB')).astype(int)
d=np.abs(A-B).max(axis=2)
def rep(name,x0,y0,x1,y1):
    s=d[y0:y1+1,x0:x1+1]; n=int((s>0).sum()); n8=int((s>=8).sum())
    yy,xx=np.nonzero(s>0)
    bx='(%d,%d)-(%d,%d)'%(x0+xx.min(),y0+yy.min(),x0+xx.max(),y0+yy.max()) if n else 'none'
    lum=(A.sum(axis=2)-B.sum(axis=2))[y0:y1+1,x0:x1+1]
    print('%d %s box (%d,%d)-(%d,%d): differ %d, by 8 levels or more %d, largest %d, extent %s, first darker than second %d, lighter %d'%(f,name,x0,y0,x1,y1,n,n8,int(s.max()),bx,int(((lum<0)&(s>0)).sum()),int(((lum>0)&(s>0)).sum())))
rep('whole',0,0,959,539)
for z in sys.argv[4:]:
    n,c=z.split(':'); x0,y0,x1,y1=[int(v) for v in c.split(',')]; rep(n,x0,y0,x1,y1)
