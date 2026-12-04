import sys,json,numpy as np
from PIL import Image
o={r['f']:(r['x'],r['y'],r['size']) for r in map(json.loads,open('/tmp/r1-proj.jsonl'))}
Y,X=np.mgrid[0:540,0:960]
for d in sys.argv[1:]:
    for fr in (6580,6612,6624,6634,6636):
        p='%s/ab-%.2f.png'%(d,(fr-4758)/60+0.0001)
        try: A=np.asarray(Image.open(p).convert('RGB')).astype(int)
        except Exception: continue
        x,y,s=o[fr]; r2=(X-x)**2+(Y-y)**2; D=r2<=(s/2)**2; N=(r2<=(3*s)**2)&~D; lum=A.min(axis=2)
        print('%s %d ball %.0f px | outside his disc within three widths: px at 235 or over %d | in his disc: over 225 %d, at 235 or over %d'%(d,fr,s,int(((lum>=235)&N).sum()),int(((lum>225)&D).sum()),int(((lum>=235)&D).sum())))
