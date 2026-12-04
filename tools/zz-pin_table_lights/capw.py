# capw.py ON FRAMES : the cap on the steel ball, measured: the pixels that rose by over half the largest rise against as laid (width and height
# of their box), and what changed above the ball's changed rows.
import sys
from PIL import Image
import numpy as np
on=sys.argv[1]
for n in map(int,sys.argv[2].split(',')):
    f=3516+n
    a=np.asarray(Image.open(f'/tmp/D-laid044/f{f:06d}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/{on}/f{f:06d}.png').convert('RGB')).astype(int)
    r=(b-a).sum(axis=2)/3
    if not (b-a).any(): print(n,'same picture'); continue
    yy,xx=np.unravel_index(np.argmax(r),r.shape)
    half=r>r.max()/2
    # keep the half-rise pixels joined to the peak (flood by box growth)
    from collections import deque
    seen=np.zeros_like(half); q=deque([(yy,xx)]); seen[yy,xx]=True
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            v,u=y+dy,x+dx
            if 0<=v<half.shape[0] and 0<=u<half.shape[1] and half[v,u] and not seen[v,u]: seen[v,u]=True; q.append((v,u))
    ys,xs=np.nonzero(seen)
    d=np.abs(b-a).max(axis=2); cy,cx=np.nonzero(d>0)
    far=np.hypot(cx-xx,cy-yy)>60
    print(n,'peak at',xx,yy,'rise',int(r.max()),'; cap (over half the peak rise)',xs.max()-xs.min()+1,'wide',ys.max()-ys.min()+1,'high; changed pixels over 60 from the peak:',int(far.sum()),'largest',int(d[cy[far],cx[far]].max()) if far.any() else 0,'over 8 levels',int((d[cy[far],cx[far]]>8).sum()) if far.any() else 0)
