import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
def pieces(p,thr=62):
    im=np.asarray(Image.open(p).convert('RGB')).astype(int); mx=im.max(2)
    m=(mx<thr); m[:300,:]=False
    m=nd.binary_opening(m,iterations=1); m=nd.binary_dilation(m,iterations=3)
    lab,n=nd.label(m); out=[]
    for i in range(1,n+1):
        yy,xx=np.where(lab==i)
        if len(xx)<150: continue
        out.append((int(xx.min()),int(xx.max()),int(yy.min()),int(yy.max()),len(xx)))
    return out,im
if __name__=='__main__':
    for t in sys.argv[2:]:
        o,im=pieces('%s/ab-%s.png'%(sys.argv[1],t)); print(t,len(o),o)
