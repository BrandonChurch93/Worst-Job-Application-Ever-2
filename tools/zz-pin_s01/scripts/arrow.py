import sys, json, glob, numpy as np
from PIL import Image
pos={p['n']:p for p in json.load(open('/tmp/pos678.json'))}
d=sys.argv[1]; out=[]
for f in sorted(glob.glob(d+'/f*.png')):
    n=int(f[-10:-4])-3516
    if n not in pos: continue
    p=pos[n]; im=Image.open(f).convert('RGB'); W,H=im.size
    a=np.asarray(im,dtype=np.float32); g=a.mean(axis=2); sat=a.max(axis=2)-a.min(axis=2)
    yy,xx=np.mgrid[0:H,0:W]; x,y,r=p['x']*W,p['y']*H,p['r']*H
    m=(np.hypot(xx-x,yy-y)<0.5*r)
    if m.sum()<30: out.append((n,-1,-1,p['r']*2)); continue
    v=np.sort(g[m&(sat<45)]) if (m&(sat<45)).sum()>20 else np.sort(g[m])
    # the arrow covers roughly a fifth of that disc: its tone = the 85th to 97th hundredth of the low-colour pixels
    out.append((n, float(np.percentile(v,90)), float(np.percentile(v,50)), p['r']*2))
json.dump(out, open(d+'/arrow.json','w'))
low=[o for o in out if 0<=o[1]<200]
print(d, 'frames', len(out), 'arrow tone (90th hundredth of the low-colour pixels in the middle of his glass): mean %.0f least %.0f most %.0f'%(np.mean([o[1] for o in out if o[1]>=0]), min(o[1] for o in out if o[1]>=0), max(o[1] for o in out)))
print('under 200 on n:', ' '.join('%d(%.0f)'%(o[0],o[1]) for o in low))
