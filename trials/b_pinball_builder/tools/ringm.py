import sys, math, numpy as np
from PIL import Image
def fit(x,y):
    A=np.c_[2*x,2*y,np.ones(len(x))]; b=x*x+y*y
    c=np.linalg.lstsq(A,b,rcond=None)[0]; return c[0],c[1],math.sqrt(c[2]+c[0]**2+c[1]**2)
with_dir,none_dir=sys.argv[1],sys.argv[2]
for t in sys.argv[3:]:
    a=np.asarray(Image.open(f'{with_dir}/ring-{t}.png').convert('RGB')).astype(int)
    b=np.asarray(Image.open(f'{none_dir}/ring-{t}.png').convert('RGB')).astype(int)
    d=(a-b).max(axis=2)
    ys,xs=np.nonzero(d>12)
    if len(xs)<50: print(t,'no ring pixels'); continue
    cx,cy,R=fit(xs.astype(float),ys.astype(float))
    for _ in range(3):
        rr=np.hypot(xs-cx,ys-cy); keep=np.abs(rr-R)<60
        cx,cy,R=fit(xs[keep].astype(float),ys[keep].astype(float))
    rr=np.hypot(xs-cx,ys-cy); ang=np.arctan2(ys-cy,xs-cx)
    keep=np.abs(rr-R)<60; rr=rr[keep]; ang=ang[keep]
    ws=[]
    for s in range(36):
        m=(ang>=-math.pi+s*math.pi/18)&(ang<-math.pi+(s+1)*math.pi/18)
        if m.sum()<20: continue
        ws.append(np.percentile(rr[m],98)-np.percentile(rr[m],2))
    ws=np.array(ws)
    print(f'{t}: radius {R:.0f} px, band median {np.median(ws):.1f} px, widest sector {ws.max():.1f} px, {len(ws)} sectors, peak added light {d.max()}')
