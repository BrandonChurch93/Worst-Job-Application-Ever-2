import sys
from PIL import Image
import numpy as np
def L(fr,tag):
    a=np.asarray(Image.open(f'K/{tag}-f{fr}.png').convert('RGB')).astype(float); return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def best(l,box,w=160,h=100):
    x0,y0,x1,y1=box; s=l[y0:y1,x0:x1]; c=np.pad(s.cumsum(0).cumsum(1),((1,0),(1,0)))
    m=(c[h:,w:]-c[:-h,w:]-c[h:,:-w]+c[:-h,:-w])/(w*h); i=np.unravel_index(m.argmax(),m.shape); return f'{m.max():.1f} at {x0+int(i[1])},{y0+int(i[0])}'
def mean(l,box):
    x0,y0,x1,y1=box; return f'{l[y0:y1,x0:x1].mean():.1f}'
tag=sys.argv[1]
l=L('8862',tag); print(tag,'8862 | cloud: brightest 160x100 window in sky x 0..560 y 0..420:', best(l,(0,0,560,420)), '| flame column x 620..780 y 20..440 mean', mean(l,(620,20,780,440)), ', its brightest 160x100 window', best(l,(600,0,820,440)), '| body brightest 80x80 window', best(l,(600,860,800,1080),80,80))
l=L('8869',tag); print(tag,'8869 | cloud: brightest 160x100 window in sky x 0..1400 y 0..330:', best(l,(0,0,1400,330)), '| body brightest 80x80 window', best(l,(0,400,260,720),80,80), '| fire at the lower right, brightest 160x100 window', best(l,(1300,760,1920,1080)))
