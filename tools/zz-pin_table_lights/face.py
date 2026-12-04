import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
C={525:(505,266),531:(390,294),537:(606,224),543:(492,400),549:(482,397),555:(450,363)}
def face(d,n,R=75):
    a=np.asarray(Image.open('/tmp/%s/f%06d.png'%(d,3516+n)).convert('RGB')).astype(float)
    cx,cy=C[n]; y0,x0=max(0,cy-R),max(0,cx-R); b=a[y0:cy+R,x0:cx+R]
    m=(b.min(2)>120)&((b.max(2)-b.min(2))<60)
    lab,k=ndi.label(m)
    if k==0: return None
    sizes=ndi.sum(m,lab,range(1,k+1)); i=int(np.argmax(sizes))+1
    px=b[lab==i]
    # the face: the inner pixels (eroded), away from edges
    er=ndi.binary_erosion(lab==i,iterations=2); pe=b[er] if er.sum()>20 else px
    md=np.median(pe,axis=0)
    return len(px),len(pe),md,np.percentile(pe.mean(1),[10,50,90])
for d in sys.argv[1:]:
    for n in C:
        r=face(d,n)
        if r: print(d,n,'pixels',r[0],'inner',r[1],'median RGB',r[2].round(0),'red-blue %.0f'%(r[2][0]-r[2][2]),'level p10/p50/p90',r[3].round(0))
        else: print(d,n,'none')
