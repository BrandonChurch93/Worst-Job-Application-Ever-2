# his face and his outline on scene frames: face = the bright low-colour patch nearest the given middle; outline = the darkest band next to it
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage as ndi
C={543:(492,400),568:(413,361),580:(438,107),604:(453,239),646:(485,350),652:(480,333)}
R=46
def one(d,n,lo=140):
    im=np.asarray(Image.open('%s/f%06d.png'%(d,3516+n)).convert('RGB')).astype(float)
    x,y=C[n]; c=im[y-R:y+R,x-R:x+R]; m=c.mean(axis=2); sat=c.max(axis=2)-c.min(axis=2)
    bright=(m>=lo)&(sat<70)
    lab,k=ndi.label(bright)
    if k==0: return None
    # the biggest patch whose middle lies within 22 pixels of the given middle
    best=None
    for i in range(1,k+1):
        ys,xs=np.where(lab==i)
        if len(ys)<25: continue
        if np.hypot(ys.mean()-R,xs.mean()-R)>24: continue
        if best is None or len(ys)>best[0]: best=(len(ys),i)
    if best is None: return None
    face=lab==best[1]
    core=ndi.binary_erosion(face,iterations=1)
    if core.sum()<20: core=face
    ring=ndi.binary_dilation(face,iterations=4)&~ndi.binary_dilation(face,iterations=1)
    f=c[core]; mf=m[core]; r=np.sort(m[ring])
    return dict(n=int(core.sum()),face=[int(np.median(f[:,i])) for i in range(3)],hot=round(100*float((mf>=250).mean()),1),dark_half=int(np.median(r[:len(r)//2])),ring=int(np.median(r)))
if __name__=='__main__':
    for d in sys.argv[1:]:
        print(d)
        for n in C:
            try: print(' ',n,one(d,n))
            except Exception as e: print(' ',n,'ERR',e)
