import sys
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
# The foot plate's lit side per frame (picture px, 1920 x 1080), tree /tmp/lamp. POLY: the plate's side, set by hand, 14 px
# under the first hand line (TIGHT) so the whole side down to its foot is in; the lit bar = the warm px over LEVEL inside POLY.
TIGHT={8475:[(1545,425),(1680,365),(1690,392),(1552,468)],8497:[(1600,468),(1760,400),(1772,440),(1609,513)],8515:[(1616,485),(1789,410),(1802,445),(1624,530)]}
POLY={f:[p[0],p[1],(p[2][0]+4,p[2][1]+14),(p[3][0]+4,p[3][1]+14)] for f,p in TIGHT.items()}
BOX={8475:(1440,330,1840,570),8497:(1480,380,1880,620),8515:(1500,390,1900,630)}
LEVEL=150
def mask(size,poly):
    m=Image.new('L',size,0); ImageDraw.Draw(m).polygon(poly,fill=255); return np.asarray(m)>0
def measure(f,tag):
    im=Image.open(f'/tmp/s197-{f}-{tag}.png').convert('RGB'); a=np.asarray(im).astype(int)
    wide=mask(im.size,POLY[f]); tight=mask(im.size,TIGHT[f])
    l=a.sum(2)/3; lit=(l>LEVEL)&((a[...,0]-a[...,2])>60)&wide
    keep=lit
    v=l[keep]
    return dict(lit_px=int(keep.sum()),mean=round(float(v.mean()),1) if v.size else 0,p99=round(float(np.percentile(v,99)),1) if v.size else 0,max=int(v.max()) if v.size else 0,light=int(v.sum()/1000))
if __name__=='__main__':
    f=int(sys.argv[1])
    for t in sys.argv[2:]: print(f,t,measure(f,t))
