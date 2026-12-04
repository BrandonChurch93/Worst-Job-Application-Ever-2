import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
C={568:(413,361),580:(438,107),604:(453,239),646:(478,208),652:(471,190)}
for d in sys.argv[1:]:
    for n,(cx,cy) in C.items():
        a=np.asarray(Image.open('/tmp/%s/f%06d.png'%(d,3516+n)).convert('RGB')).astype(float)
        R=45; b=a[cy-R:cy+R,cx-R:cx+R]
        lv=b.mean(2); ch=b.max(2)-b.min(2)
        # the face: the largest low-chroma blob brighter than the 60th percentile of low-chroma pixels near the middle
        m=(ch<45)&(lv>(170 if ((ch<45)&(lv>170)).sum()>150 else 110))
        lab,k=ndi.label(m)
        if k==0: print(d,n,'none'); continue
        sizes=ndi.sum(m,lab,range(1,k+1)); i=int(np.argmax(sizes))+1
        er=ndi.binary_erosion(lab==i,iterations=1); pe=b[er] if er.sum()>20 else b[lab==i]
        md=np.median(pe,axis=0); lvl=pe.mean(1)
        dark=((lv<50)&(ch<40)).sum()
        print(d,n,'face pixels',len(pe),'median RGB',md.round(0),'red-blue %.0f'%(md[0]-md[2]),'p10/p50/p90',np.percentile(lvl,[10,50,90]).round(0),'near-black pixels in the box',int(dark))
