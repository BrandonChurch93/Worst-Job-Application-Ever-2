import sys, numpy as np
from PIL import Image
from scipy import ndimage as ni
def blobs(path):
    a=np.asarray(Image.open(path).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    out=[]
    masks={'M':(r>215)&(g<70)&(b>215),'C':(r<70)&(g>215)&(b>215),'B':(r<70)&(g<70)&(b>215),'W':(r>250)&(g>250)&(b>250)}
    for k,m in masks.items():
        lab,n=ni.label(m)
        for i,sl in enumerate(ni.find_objects(lab)):
            ar=(lab[sl]==i+1).sum()
            if ar<30: continue
            h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start
            if k=='W' and (ar>3000 or abs(h-w)>0.4*max(h,w) or ar<0.6*h*w*0.785): continue
            cy,cx=ni.center_of_mass(lab[sl]==i+1); out.append((k,round(cx+sl[1].start),round(cy+sl[0].start),int(ar)))
    return out
if __name__=='__main__':
    for p in sys.argv[1:]:
        bl=blobs(p); print(p,len(bl))
        for b in sorted(bl,key=lambda t:(t[2]//60,t[1])): print('  ',b)
