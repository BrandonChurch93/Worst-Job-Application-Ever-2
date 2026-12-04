import sys, json, glob, numpy as np
from PIL import Image
d=sys.argv[1]; pos={p['n']:p for p in json.load(open('/tmp/pos.json'))}
rows=[]
for f in sorted(glob.glob(d+'/f*.png')):
    n=int(f[-10:-4])-3516
    if n not in pos or n<244 or n>272: continue
    p=pos[n]; im=Image.open(f).convert('RGB'); W,H=im.size; k=W/960
    a=np.asarray(im,dtype=np.float32); g=a.mean(axis=2); sat=a.max(axis=2)-a.min(axis=2)
    yy,xx=np.mgrid[0:H,0:W]
    x,y,r,hx,hy=p['x']*k,p['y']*k,p['r']*k,p['hx']*k,p['hy']*k
    R=2.6*r
    dh=np.hypot(xx-hx,yy-hy); dm=np.hypot(xx-x,yy-y)
    door=(dh<R)&(dh>0.45*r)&(dm>1.15*r)
    pale=door&(sat<60)&(g>120)
    arrow=(dm<0.6*r)&(sat<40)&(g>150)
    def top(m):
        v=np.sort(g[m]);
        if len(v)<20: return (0,0,0)
        t=v[int(len(v)*0.99):]; return (t.mean(), np.percentile(v,90), len(v))
    rows.append((n,)+top(pale)+top(arrow))
for r in rows: print('%d ribs top1%% %.0f p90 %.0f (%d px) | arrow top1%% %.0f p90 %.0f (%d px)'%r)
m=np.array(rows); print('MEAN ribs top1%% %.0f p90 %.0f pale px %.0f | arrow top1%% %.0f p90 %.0f'%(m[:,1].mean(),m[:,2].mean(),m[:,3].mean(),m[:,4].mean(),m[:,5].mean()))
