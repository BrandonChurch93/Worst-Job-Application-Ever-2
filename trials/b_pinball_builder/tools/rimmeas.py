import sys, numpy as np
from PIL import Image
def meas(path, cx, cy, r, a0=100, a1=170):
    A=np.asarray(Image.open(path).convert('RGB')).astype(float); L=0.2126*A[...,0]+0.7152*A[...,1]+0.0722*A[...,2]
    H,W=L.shape; yy,xx=np.mgrid[0:H,0:W]; d=np.hypot(xx-cx,yy-cy); ang=np.degrees(np.arctan2(yy-cy,xx-cx))%360
    m=(ang>=a0)&(ang<=a1)
    i=L[m&(d>0.93*r)&(d<0.985*r)].mean(); o=L[m&(d>1.03*r)&(d<1.10*r)].mean(); c=L[(d<0.5*r)].mean()
    return i,o,c
if __name__=='__main__':
    for p in sys.argv[4:]:
        for (a0,a1,n) in ((100,170,'lower left'),(190,260,'upper left'),(280,350,'upper right'),(10,80,'lower right')):
            i,o,c=meas(p,float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),a0,a1)
            print(p,n,'rim %.0f outside %.0f apart %.0f'%(i,o,o-i),'middle %.0f'%c)
