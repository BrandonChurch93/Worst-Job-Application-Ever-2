import sys,json,numpy as np
from PIL import Image
pj=sys.argv[1]; o={r['f']:(r['x'],r['y'],r['size']) for r in map(json.loads,open(pj))}
Y,X=np.mgrid[0:540,0:960]
frames=[int(v) for v in sys.argv[2].split(',')]
for d in sys.argv[3:]:
    out=[]
    for fr in frames:
        p='%s/ab-%.2f.png'%(d,(fr-4758)/60+0.0001)
        try: A=np.asarray(Image.open(p).convert('RGB')).astype(int)
        except Exception: continue
        x,y,s=o[fr]; r2=(X-x)**2+(Y-y)**2; F=r2<=(s*0.36)**2
        mx=A.max(axis=2); mn=A.min(axis=2)
        M=F&((mx-mn)<=14)&(mn>=150)
        v=mn[M]
        out.append('%d arrow px %d p10 %d p50 %d p90 %d p99 %d ge235 %d'%(fr,M.sum(),*(np.percentile(v,q) for q in (10,50,90,99)),int((v>=235).sum())) if M.sum()>50 else '%d few'%fr)
    print(d); print('\n'.join(out))
