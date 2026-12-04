import sys; sys.path.insert(0,'/tmp')
import math
from PIL import Image, ImageDraw
from throwlaw3 import *
law=dict(aim=((10+1.04)*96-960, 540-(37.75+6.42)*96), spread=math.degrees(0.44), out=(8,18), up=(-2,3), life=(13/60,17/60), reach=(34,72))
print(law)
for F in Fs:
    im=Image.open('/tmp/thr5/ab-%s.png'%NAME[F]).convert('RGB'); d=ImageDraw.Draw(im)
    ps=pieces(F,law); n=0
    r=C[F]; site=None
    for b in r['bursts']:
        s=proj(F,b['at']); d.line([s[0]-8,s[1],s[0]+8,s[1]],fill=(0,255,0)); d.line([s[0],s[1]-8,s[0],s[1]+8],fill=(0,255,0))
    for p in ps:
        if not p['inf']: continue
        n+=1; R=p['px']/2+5
        col=(0,255,255) if good(p) else (255,0,255)
        d.ellipse([p['x']-R,p['y']-R,p['x']+R,p['y']+R],outline=col)
        d.text((p['x']+R,p['y']-R),'%s.%d %.0f'%(p['id'][-2:],p['i'],p['px']),fill=col)
    im.save('/tmp/thr5-ov-%d.png'%F)
    ok=[p for p in ps if good(p)]
    print(F,'alive',len(ps),'in frame',n,'seen',len(ok),'zone',sum(100<=p['x']<=420 for p in ok),'px %.0f..%.0f'%(min(p['px'] for p in ok),max(p['px'] for p in ok)),'furthest %.0f'%max(p['out'] for p in ok), 'sites',[tuple(round(v) for v in proj(F,b['at'])[:2]) for b in r['bursts']])
