# usage: patchq.py TAG FRAMES.. : red px (R over 140 and R over 1.6 B) and mean R in fixed ground patches of the walk's lens at 960
import sys
from PIL import Image
import numpy as np
P=(('SEAM PATCH A, the fork and the south east seam, x 290 to 420, y 395 to 520',(290,420,395,520)),('SEAM PATCH B, the north seam over the words, x 540 to 760, y 8 to 40',(540,760,8,40)),('SCORCH PATCH C, east of the button, x 760 to 900, y 200 to 300',(760,900,200,300)),('TOP LEFT PATCH D, x 384 to 576, y 0 to 90',(384,576,0,90)))
T=sys.argv[1]
for name,(x0,x1,y0,y1) in P:
    out=[]
    for F in sys.argv[2:]:
        a=np.asarray(Image.open(f'/tmp/p197-{F}-{T}.png').convert('RGB')).astype(int)[y0:y1,x0:x1]
        r=(a[...,0]>140)&(a[...,0]>1.6*a[...,2]); out.append(f"{F}: {int(r.sum())} red px, mean R {a[...,0].mean():.1f}, mean R minus B {(a[...,0]-a[...,2]).mean():.1f}")
    print(T,name,'|',' | '.join(out))
