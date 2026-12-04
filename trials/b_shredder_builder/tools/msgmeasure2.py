import sys, glob, re
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
D=sys.argv[1]; lo=int(sys.argv[2]); hi=int(sys.argv[3]); thr=int(sys.argv[4])
for p in sorted(glob.glob(D+'/frame-*.png')):
    f=int(re.search(r'frame-(\d+)',p).group(1))
    if f<lo or f>hi: continue
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); H,W=a.shape[:2]
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    glass=ndi.binary_opening((b>=r+3)&(r>110)&(r<220),iterations=2)
    lab,n=ndi.label(glass)
    if n==0: print(f,'no panel'); continue
    sz=ndi.sum(glass,lab,range(1,n+1)); k=int(np.argmax(sz))+1
    ys,xs=np.where(lab==k); px0,px1,py0,py1=xs.min(),xs.max(),ys.min(),ys.max()
    lum=(r*299+g*587+b*114)//1000
    m=np.zeros((H,W),bool); m[py0:py1+1,px0:px1+1]=True
    # keep clear of the panel's own rim and stitching: 6% in from each side that is in view
    pw,ph=px1-px0,py1-py0
    dark=(lum<thr)&m&(abs(r-b)<30)
    inner=np.zeros((H,W),bool)
    x0=px0 if px0<=1 else px0+int(0.09*pw); x1=px1 if px1>=W-2 else px1-int(0.09*pw)
    y0=py0 if py0<=1 else py0+int(0.2*ph); y1=py1 if py1>=H-2 else py1-int(0.2*ph)
    inner[y0:y1+1,x0:x1+1]=True; dark&=inner
    if dark.sum()<15: print(f,'panel x %d-%d y %d-%d'%(px0,px1,py0,py1),'no words'); continue
    ys,xs=np.where(dark); rows=np.where(dark.sum(axis=1)>0)[0]; bands=1+int((np.diff(rows)>3).sum())
    print(f,'panel x %d-%d y %d-%d'%(px0,px1,py0,py1),'words x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max()),'w/h %.2f'%((xs.max()-xs.min()+1)/(ys.max()-ys.min()+1)),'lines',bands,'dark',int(dark.sum()),'strong',int(((lum<90)&dark).sum()))
