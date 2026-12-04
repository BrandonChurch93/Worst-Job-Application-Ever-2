import sys, glob, re
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
D=sys.argv[1]; lo=int(sys.argv[2]); hi=int(sys.argv[3])
def words(path):
    a=np.asarray(Image.open(path).convert('RGB')).astype(int)
    H,W=a.shape[:2]
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    glass=(b>=r+4)&(r>120)&(r<215)
    glass=ndi.binary_opening(glass,iterations=2)
    lab,n=ndi.label(glass)
    if n==0: return None
    sz=ndi.sum(glass,lab,range(1,n+1)); k=int(np.argmax(sz))+1
    if sz[k-1]<1500: return None
    ys,xs=np.where(lab==k); px0,px1,py0,py1=xs.min(),xs.max(),ys.min(),ys.max()
    hull=np.zeros_like(glass); hull[py0:py1+1,px0:px1+1]=True
    lum=(r*299+g*587+b*114)//1000
    dark=(lum<105)&hull&(abs(r-b)<25)
    if dark.sum()<20: return dict(panel=(px0,py0,px1,py1),n=0)
    ys,xs=np.where(dark)
    rows=np.where(dark.sum(axis=1)>0)[0]
    bands=1+int((np.diff(rows)>2).sum())
    return dict(panel=(px0,py0,px1,py1),n=int(dark.sum()),box=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())),bands=bands,W=W,H=H)
for p in sorted(glob.glob(D+'/frame-*.png')):
    f=int(re.search(r'frame-(\d+)',p).group(1))
    if f<lo or f>hi: continue
    w=words(p)
    if w is None: print(f,'no panel in view'); continue
    if w['n']==0: print(f,'panel',w['panel'],'no words'); continue
    x0,y0,x1,y1=w['box']; W,H=w['W'],w['H']
    edge=[e for e,c in (('left',x0<=1),('top',y0<=1),('right',x1>=W-2),('bottom',y1>=H-2)) if c]
    print(f,'words box',w['box'],'w/h %.2f'%((x1-x0+1)/(y1-y0+1)),'dark',w['n'],'lines',w['bands'],'at edge',','.join(edge) or 'none')
