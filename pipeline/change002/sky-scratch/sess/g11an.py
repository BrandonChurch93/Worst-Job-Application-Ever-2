import json, re, sys
from PIL import Image
import numpy as np
D='/tmp/sess/G11/'
log=open('/tmp/job.log').read()
rec={}
for m in re.finditer(r'^(\d+x\d+-\w+) (a|b later|b) [^{]*(\{.*\})$', log, re.M):
    rec[(m.group(1), m.group(2))]=json.loads(m.group(3))
def ink(im):
    a=np.asarray(im.convert('RGB')).astype(int)
    mn=a.min(axis=2); mx=a.max(axis=2)
    return ~((mn>=205)&((mx-mn)<=14))
def gaps(name, tag):
    r=rec[(name,tag)]; im=Image.open(f'{D}{name}-{"a" if tag=="a" else "b"}.png'); W,H=im.size
    k=ink(im); l,t,rt,b=r['capsule']; L,T,Rt,B=int(l)-2,int(t)-2,int(rt+0.999)+2,int(b+0.999)+2
    bar=r['bar']; floor=int(bar[1]) if bar else H
    out={}
    # under
    ys=[y for y in range(B,floor) if k[y,max(L,0):Rt].any()]
    out['under']=(ys[0]-b) if ys else None
    xs=[x for x in range(Rt,W) if k[max(T,0):min(B,floor),x].any()]
    out['right']=(xs[0]-rt) if xs else None
    ya=[y for y in range(T-1,-1,-1) if k[y,max(L,0):Rt].any()]
    out['above']=(t-ya[0]-1) if ya else None
    # nearest in any direction (box distance), outside the capsule's box grown by 2, above the bar
    best=None
    for y in range(max(0,T-150),min(floor,B+150)):
        for x in np.nonzero(k[y,max(0,L-150):min(W,Rt+150)])[0]:
            x=x+max(0,L-150)
            if L<=x<Rt and T<=y<B: continue
            dx=max(l-x-1, x-rt, 0); dy=max(t-y-1, y-b, 0); dd=(dx*dx+dy*dy)**0.5
            if best is None or dd<best[0]: best=(round(dd,1),int(x),int(y))
    out['nearest']=best
    out['bar']=(bar[1]-b) if bar else None
    return out
def heading(name):
    a=Image.open(f'{D}{name}-a.png'); b=Image.open(f'{D}{name}-b.png'); W,H=a.size
    ka=ink(a)[:int(H*0.80), int(W*0.2):int(W*0.8)]; kb=ink(b)[:int(H*0.80), int(W*0.2):int(W*0.8)]
    pa=ka.sum(axis=1); pb=kb.sum(axis=1)
    def first(p):
        run=0
        for y,v in enumerate(p):
            if v==0: run+=1
            else:
                if run>=12: return y
                run=0
        return None
    best=min(range(-60,61), key=lambda s: np.abs(pa[60:len(pa)-60]-pb[60+s:len(pb)-60+s]).sum())
    return first(pa), first(pb), best, int(np.abs(pa-pb).sum())
for name in ('1920x1080-foot','960x540-foot','1920x1080-half'):
    if (name,'a') not in rec: continue
    for tag in ('a','b'):
        r=rec[(name,tag)]
        print(name,tag,'capsule',r['capsule'],'bar',r['bar'],'gaps',gaps(name,tag),'leaving',r['leaving'])
    print(name,'first block row a, b; best shift; profile difference:',heading(name))
