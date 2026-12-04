import numpy as np
from PIL import Image
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
def name(d,f): return f'/tmp/{d}/ab-%.2f.png'%((f-4758)/60+0.0001)
def diff(a,b,t=8): return (np.abs(a-b).max(axis=2)>t)
# box of the card: from the diff between before the card and long after, in join
a=L(name('cardj',7128)); b=L(name('cardj',7172)); m=diff(a,b)
ys,xs=np.where(m); print('join 7128 against 7172: px',m.sum(),'x',xs.min(),xs.max(),'y',ys.min(),ys.max())
a2=L(name('cardn',7655)); b2=L(name('cardn',7700)); m2=diff(a2,b2)
ys,xs=np.where(m2); print('fourth 7655 against 7700: px',m2.sum(),'x',xs.min(),xs.max(),'y',ys.min(),ys.max())
rows=np.where(m.sum(axis=1)>200)[0]; cols=np.where(m.sum(axis=0)>60)[0]; print('join dense rows',rows.min(),rows.max(),'cols',cols.min(),cols.max())
rows=np.where(m2.sum(axis=1)>200)[0]; cols=np.where(m2.sum(axis=0)>60)[0]; print('fourth dense rows',rows.min(),rows.max(),'cols',cols.min(),cols.max())
BOX=(274,121,696,253)
def cnt(m,box=None):
    if box: x0,y0,x1,y1=box; return int(m[y0:y1,x0:x1].sum())
    return int(m.sum())
for d,f0 in (('cardj',7127),('cardn',7655)):
    print(d)
    prev=L(name(d,f0)); out=[]
    for f in range(f0+1,f0+36):
        cur=L(name(d,f)); m=diff(prev,cur); out.append('%d:%d/%d'%(f,cnt(m,BOX),cnt(m))); prev=cur
    print(' '.join(out))
print('pairs')
for fn,fj in ((7656,7128),(7660,7132),(7670,7142),(7680,7152),(7689,7161),(7700,7172),(8038,7219),(8039,7220)):
    a=L(name('cardn',fn)); b=L(name('cardj',fj)); m=diff(a,b); m1=diff(a,b,0)
    x0,y0,x1,y1=BOX; sub=m[y0:y1,x0:x1]; ys,xs=np.where(sub)
    print(fn,fj,'box over 8:',cnt(m,BOX),'box any:',cnt(m1,BOX),'whole over 8:',cnt(m), ('at x %d..%d y %d..%d'%(xs.min()+x0,xs.max()+x0,ys.min()+y0,ys.max()+y0)) if len(xs) else '', 'max level', int(np.abs(a-b)[y0:y1,x0:x1].max()))
print('all34')
o=[]
for k in range(0,35):
    a=L(name('cardn',7656+k)); b=L(name('cardj',7128+k)); m=diff(a,b); o.append('%d:%d'%(7656+k,cnt(m,BOX)))
print(' '.join(o))
a=L(name('cardn',7660)); b=L(name('cardj',7132)); m=diff(a,b); x0,y0,x1,y1=BOX; sub=m[y0:y1,x0:x1]
print('rows',[(y0+i,int(v)) for i,v in enumerate(sub.sum(axis=1)) if v>3][:20]); print('cols',[(x0+i,int(v)) for i,v in enumerate(sub.sum(axis=0)) if v>3][:20])
print('where')
for k in (4,15,16,27):
    a=L(name('cardn',7656+k)); b=L(name('cardj',7128+k)); m=diff(a,b); x0,y0,x1,y1=BOX; sub=m[y0:y1,x0:x1]
    print(7656+k,'rows',[(y0+i,int(v)) for i,v in enumerate(sub.sum(axis=1)) if v>8][:8],'cols',[(x0+i,int(v)) for i,v in enumerate(sub.sum(axis=0)) if v>8][:8],'max',int(np.abs(a-b)[y0:y1,x0:x1].max()))
