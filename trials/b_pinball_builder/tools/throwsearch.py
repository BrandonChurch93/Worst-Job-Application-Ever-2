import sys; sys.path.insert(0,'/tmp')
from throwlaw6 import *
import itertools
cen=SITES.mean(0)
def strict(r):
    return len(r['vanish'])+len(r['emerge'])
res=[]
for phi in [math.radians(a) for a in range(20,171,10)]:
  for spread in (0.15,0.3,0.5,0.8):
    for out in ((8,18),(10,30),(14,40),(20,44),(6,36)):
      for kx in (0.6,1.0):
        for stray in ((0,0,1,1),(0.4,0.96,1.2,2.0),(0.4,-0.96,1.5,2.4),(0.5,1.6,1.0,1.8)):
          law=dict(aim=(cen[0]+400*96*math.cos(phi),cen[1]+400*96*math.sin(phi)),spread=spread,out=out,up=(-2,3),life=(13/60,17/60),reach=(34,72),skip=(0.45,kx,1.2),rest=4/60,stray=stray)
          r=judge(law)
          res.append((strict(r),-min(len(r['S']),6),-min(r['grow'],1.6),-min(r['least'],30),-min(min(r['nE']),2),math.degrees(phi),spread,out,kx,stray,r['nW'],r['nE'],len(r['S']),round(r['grow'],2),round(r['least']),r['diag']))
res.sort(key=lambda t:t[:5])
for t in res[:25]: print(t[0],t[5:])
ok=[t for t in res if t[0]==0]; print(len(ok),'strict of',len(res))
