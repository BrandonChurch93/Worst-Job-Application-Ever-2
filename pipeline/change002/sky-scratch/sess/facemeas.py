from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage
import sys
tags=sys.argv[1].split(','); frames=[int(v) for v in sys.argv[2].split(',')]
want=np.array([233,101,24])
def face(a):
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    m=(r>170)&(r-b>110)&(g>60)&(g<170)
    lab,n=ndimage.label(m)
    if n==0: return None
    sizes=ndimage.sum(m,lab,range(1,n+1)); return lab==(int(np.argmax(sizes))+1)
for f in frames:
    A={t:np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int) for t in tags}
    m0=face(A[tags[0]])
    for t in tags:
        m=face(A[t]); px=A[t][m]
        mean=px.mean(0); med=np.median(px,0)
        within=(np.abs(px-want).max(1)<=8).mean()*100
        ys,xs=np.where(m)
        print(f, t, 'face px',int(m.sum()),'box x',xs.min(),xs.max(),'y',ys.min(),ys.max(),'mean (%.1f, %.1f, %.1f)'%tuple(mean),'median (%d, %d, %d)'%tuple(med),'off approved (%+.1f, %+.1f, %+.1f)'%tuple(mean-want),'within 8: %.0f in 100'%within,'over 250: %.1f in 100'%((px.max(1)>250).mean()*100))
    if len(tags)>1:
        d=np.abs(A[tags[0]]-A[tags[1]]).max(2)
        ys,xs=np.where(d>0)
        print(f,'  px that differ at all',int((d>0).sum()),'by more than 3',int((d>3).sum()),'box',(xs.min(),xs.max(),ys.min(),ys.max()) if len(xs) else None,'| outside the face blob by more than 3:',int(((d>3)&~m0).sum()))
