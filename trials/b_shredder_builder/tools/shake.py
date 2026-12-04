import sys, json, numpy as np
from PIL import Image
def load(p): return np.asarray(Image.open(p).convert('L').resize((960,540),Image.BILINEAR)).astype(np.float32)
def step(a,b,box=(790,290,950,400),R=30):
    x0,y0,x1,y1=box; t=b[y0:y1,x0:x1]; best=None
    for dy in range(-R,R+1):
        for dx in range(-R,R+1):
            s=a[y0-dy:y1-dy,x0-dx:x1-dx]
            if s.shape!=t.shape: continue
            e=float(np.abs(s-t).mean())
            if best is None or e<best[0]: best=(e,dx,dy)
    return best[1],best[2]
if __name__=='__main__':
    d,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
    P=lambda f:'%s/frame-%06d-hd-draft.png'%(d,f)
    res={}; prev=load(P(a))
    for f in range(a+1,b+1):
        cur=load(P(f)); res[f]=step(prev,cur); prev=cur
    json.dump(res,open(out,'w')); print(res)
