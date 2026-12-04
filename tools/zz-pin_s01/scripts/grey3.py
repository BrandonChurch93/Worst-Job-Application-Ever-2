import sys, json, glob, numpy as np
from PIL import Image
d=sys.argv[1]; pos={p['n']:p for p in json.load(open('/tmp/pos.json'))}
rows=[]
for f in sorted(glob.glob(d+'/f*.png')):
    n=int(f[-10:-4])-3516
    if (n+86) not in pos or n<158 or n>186: continue
    p=pos[n+86]; im=Image.open(f).convert('RGB'); W,H=im.size; k=W/960
    a=np.asarray(im,dtype=np.float32); g=a.mean(axis=2); sat=a.max(axis=2)-a.min(axis=2)
    yy,xx=np.mgrid[0:H,0:W]
    x,y,r,hx,hy=p['x']*k,p['y']*k,p['r']*k,p['hx']*k,p['hy']*k
    dh=np.hypot(xx-hx,yy-hy); dm=np.hypot(xx-x,yy-y)
    far=((xx-hx)*(x-hx)+(yy-hy)*(y-hy))<0
    door=(dh<1.9*r)&(dh>0.5*r)&far
    pale=door&(sat<60)&(g>110)
    arrow=(dm<0.6*r)&(sat<40)&(g>150)
    def top(m):
        v=np.sort(g[m])
        if len(v)<20: return (0,0,0)
        t=v[int(len(v)*0.99):]; return (t.mean(), np.percentile(v,90), len(v))
    rows.append((n,)+top(pale)+top(arrow))
m=np.array(rows)
if len(sys.argv)>2:
    for r in rows: print('%d ribs top1%% %.0f p90 %.0f (%d) | arrow %.0f %.0f'%r[:6])
print(d,'far half of the door, n 158 to 186 (720 clock): pale pixels brightest hundredth %.0f (least %.0f, most %.0f), ninetieth %.0f, count %.0f | arrow brightest hundredth %.0f ninetieth %.0f'%(m[:,1].mean(),m[:,1].min(),m[:,1].max(),m[:,2].mean(),m[:,3].mean(),m[:,4].mean(),m[:,5].mean()))
