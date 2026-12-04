import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ni
S='/home/user/workspace/wjae/out/work/seq/frame-%06d-preview-draft.png'
def pos(f, lim=0.47):
    a=np.asarray(Image.open(S%f).convert('RGB')).astype(int)
    H,W,_=a.shape
    m=(a.min(axis=2)>240)
    m[:, int(W*lim):]=False
    lab,n=ni.label(m)
    if n==0: return None
    sizes=ni.sum(m,lab,range(1,n+1)); i=int(np.argmax(sizes))
    if sizes[i]<40: return None
    sl=ni.find_objects(lab)[i]
    d=(a.max(axis=2)<70)
    y0=max(0,sl[0].start-6); y1=min(H,sl[0].stop+6); x0=max(0,sl[1].start-6); x1=min(W,sl[1].stop+6)
    ys,xs=np.nonzero(d[y0:y1,x0:x1])
    if len(xs)==0: return None
    return ((x0+xs.min()+x0+xs.max())/2/W,(y0+ys.min()+y0+ys.max())/2/H,(x0+xs.min())/W,(x0+xs.max())/W)
if __name__=='__main__':
    a,b,st=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
    prev=None
    for f in range(a,b+1,st):
        p=pos(f)
        if p is None: print(f,'none'); continue
        dx='' if prev is None else '%+5.0f px/f'%((p[0]-prev[0])*1920/st)
        dy='' if prev is None else '%+5.0f'%((p[1]-prev[1])*1080/st)
        print(f,'x %.3f y %.3f  left %4.0f right %4.0f  %s %s'%(p[0],p[1],p[2]*1920,p[3]*1920,dx,dy))
        prev=p
