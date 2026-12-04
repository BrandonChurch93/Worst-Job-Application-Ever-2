import sys; sys.path.insert(0,'/tmp')
from throwsearch5 import *
from PIL import Image, ImageDraw
law=dict(ax=-1.7,ay=6.4,spread=1.0,out=(5,14),up=(-2.8,4),life=(13/60,16/60),reach=(34,72),skip=(0.45,0.6,1.2),rest=4/60,stray=(0,0,1,1))
r=judge5(full(law))
print({k:(v if not isinstance(v,dict) else '...') for k,v in r.items() if k not in ('A',)})
T={6917:'35.98',6918:'36.00',6919:'36.02',6920:'36.03',6921:'36.05'}
S=Image.new('RGB',(1500,2*440),(0,0,0)); i=0
rows={}
for F in (6918,6919,6920,6921):
    im=Image.open('/tmp/thr12/ab-%s.png'%T[F]).convert('RGB'); d=ImageDraw.Draw(im); n=0; pts=[]
    for k,dd in sorted(r['A'].items()):
        if k[0] in DROP or F not in dd: continue
        p=dd[F]
        if p['px']<=0: continue
        inf=0<=p['x']<=960 and 0<=p['y']<=540
        if inf: n+=1; pts.append((k[0][-3:]+'.'+str(k[1]),round(p['x']),round(p['y']),round(p['px']),round(p['keep'],2)))
        d.ellipse((p['x']-p['px']/2,p['y']-p['px']/2,p['x']+p['px']/2,p['y']+p['px']/2),outline=(0,255,0))
        d.text((p['x']+4,p['y']-6),k[0][-3:]+'.'+str(k[1]),fill=(0,255,0))
    rows[F]=pts; print(F,n,pts)
    c=im.crop((0,120,750,540)); S.paste(c,((i%2)*750,(i//2)*440)); i+=1
S.save('/tmp/pb/throv.png')
import pickle; pickle.dump(rows,open('/tmp/throv.pkl','wb'))
