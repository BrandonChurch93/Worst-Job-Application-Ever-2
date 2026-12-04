import sys,json,numpy as np
from PIL import Image
o={r['f']:(r['x'],r['y'],r['size']) for r in map(json.loads,open('/tmp/r1-proj.jsonl'))}
Y,X=np.mgrid[0:540,0:960]
base=None
for d in sys.argv[1:]:
    out=[]
    for fr in (6600,6612,6624,6634):
        p='%s/ab-%.2f.png'%(d,(fr-4758)/60+0.0001)
        try: A=np.asarray(Image.open(p).convert('RGB')).astype(int)
        except Exception: out.append('%d none'%fr); continue
        x,y,s=o[fr]; r2=(X-x)**2+(Y-y)**2; D=r2<=(s/2)**2; F=r2<=(s/3)**2; lum=A.min(axis=2)
        try:
            B=np.asarray(Image.open('/tmp/L7/ab-%.2f.png'%((fr-4758)/60+0.0001)).convert('RGB')).astype(int)
            df=(np.abs(A-B).max(axis=2)>2); dd='diff vs L7 in disc %d out %d'%(int((df&D).sum()),int((df&~D).sum()))
        except Exception: dd=''
        out.append('%d face p50 %d p90 %d p99 %d | over225 %d ge235 %d | %s'%(fr,np.percentile(lum[F],50),np.percentile(lum[F],90),np.percentile(lum[F],99),int(((lum>225)&D).sum()),int(((lum>=235)&D).sum()),dd))
    print(d); print('\n'.join(out))
