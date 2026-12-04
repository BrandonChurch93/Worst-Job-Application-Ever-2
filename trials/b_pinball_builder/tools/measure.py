import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def measure(path, thr=150):
    im=np.asarray(Image.open(path).convert('RGB')).astype(float)
    lum=im@np.array([0.2126,0.7152,0.0722])
    dark=lum<70
    lab,n=ndi.label(dark)
    sizes=ndi.sum(dark,lab,range(1,n+1))
    disc=lab==(1+int(np.argmax(sizes)))
    filled=ndi.binary_fill_holes(disc)
    inner=filled&~disc&(lum>thr)
    lab2,n2=ndi.label(inner)
    s2=ndi.sum(inner,lab2,range(1,n2+1))
    m=lab2==(1+int(np.argmax(s2)))
    ys,xs=np.nonzero(m)
    pts=np.stack([xs,ys],1).astype(float)
    c=pts.mean(0); w,v=np.linalg.eigh(np.cov((pts-c).T))
    ax=v[:,1]; pr=(pts-c)@ax; pr2=(pts-c)@v[:,0]
    hull=pts[np.r_[np.argmin(xs),np.argmax(xs),np.argmin(ys),np.argmax(ys)]]
    from scipy.spatial import ConvexHull
    h=pts[ConvexHull(pts).vertices]
    d=np.sqrt(((h[:,None]-h[None])**2).sum(-1)); i,j=np.unravel_index(np.argmax(d),d.shape)
    return dict(pixels=int(m.sum()),box=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())),centre=(round(c[0],1),round(c[1],1)),axis_deg=round(float(np.degrees(np.arctan2(ax[1],ax[0]))),1),long=round(float(pr.max()-pr.min()+1),1),across=round(float(pr2.max()-pr2.min()+1),1),feret=round(float(d.max()+1),1),ends=(tuple(h[i].astype(int)),tuple(h[j].astype(int))),blobs=int(n2),second=int(sorted(s2)[-2]) if n2>1 else 0)
if __name__=='__main__':
    for p in sys.argv[1:]:
        for t in (130,150,170): print(p.split('/')[-2:],t,measure(p,t))
