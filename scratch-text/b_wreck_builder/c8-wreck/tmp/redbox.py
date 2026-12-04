# python3 tmp/redbox.py JOINDIRS MINE frames : red share in 100 outside the Submit button's own box (the largest orange piece of the join's frame, 12 px more), the join beside mine.
# red: red over 150 and over twice green. deep: of those, red under 200. hot: red over 200 and green over 100 (yellow-orange).
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
def box(a):
    r,g,b=a[...,0],a[...,1],a[...,2]; m=(r>200)&(g>80)&(g<150)&(b<80); lab,n=ndimage.label(m)
    if not n: return None
    k=1+np.argmax(ndimage.sum(m,lab,range(1,n+1))); ys,xs=np.nonzero(lab==k); return xs.min()-12,ys.min()-12,xs.max()+12,ys.max()+12
def fig(a,bx):
    r,g=a[...,0],a[...,1]; out=np.ones(r.shape,bool)
    if bx: out[max(0,bx[1]):bx[3]+1,max(0,bx[0]):bx[2]+1]=False
    red=(r>150)&(r>2*g)&out; n=out.sum()
    return 100*red.sum()/n, 100*(red&(r<200)).sum()/n, 100*((r>200)&(g>100)&(r>1.3*g)&(a[...,2]<120)&out).sum()/n
for f in sys.argv[3:]:
    jp=[f's47/{d}/f{f}.png' for d in sys.argv[1].split(',') if os.path.exists(f's47/{d}/f{f}.png')]
    mp=f's47/{sys.argv[2]}/f{f}.png'
    if not os.path.exists(mp): continue
    m=load(mp); j=load(jp[0]) if jp else None; bx=box(j if j is not None else m)
    print(f, 'box', bx, 'JOIN red %.2f deep %.2f hot %.2f'%fig(j,bx) if j is not None else 'JOIN none', '| MINE red %.2f deep %.2f hot %.2f'%fig(m,bx))
