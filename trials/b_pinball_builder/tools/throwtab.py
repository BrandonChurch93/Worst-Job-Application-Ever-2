import sys; sys.path.insert(0,'/tmp')
import throwlaw4 as T
from throwlaw4 import *
_fl=T.flame; T.flame=lambda F,x,y,r: _fl(F,x,y,r) if F in T.M else 0
law=dict(BASE,aim=((10+1.04)*96-960, 540-(37.75+6.42)*96),stray=(0.6,-55.0,1.5,2.4),skip=(0.45,0.6,1.2))
allp={}
for F in range(6916,6922):
    ps=T.pieces(F,law)
    for p in ps: allp.setdefault((p['id'],p['i']),{})[F]=p
    if F in Fs:
        ok=[p for p in ps if good(p)]; hero=proj(F,C[F]['hero'])
        young=[p for p in ok if p['id'] in('fx.201','fx.202') and p['x']>hero[0]+48*hero[3]]
        print(F,'alive',len(ps),'seen',len(ok),'x 100..420:',sum(100<=p['x']<=420 for p in ok),'at rest',sum(p['rest'] for p in ps),'east of his ball',sum(p['x']>hero[0]+48*hero[3] for p in ok),'young east',[(p['id'][-3:]+'.%d'%p['i'],round(p['x']),round(p['y']),round(p['px'])) for p in young],'x span %.0f..%.0f'%(min(p['x'] for p in ok),max(p['x'] for p in ok)))
rows=[k for k,d in sorted(allp.items()) if all(F in d and good(d[F]) for F in Fs)]
print('seen on all five:',rows)
out={}
for k in rows:
    d=allp[k]; print(k, 'stray' if d[6917]['stray'] else ''); out[k]=[]
    for F in Fs:
        p=d[F]; q=d.get(F-1)
        b=[b for b in C[F]['bursts'] if b['id']==k[0]][0]
        G=[p['W'][0],p['W'][1],b['at'][2]-0.5*BALL]
        a=proj(F,G); a0=proj(F-1,G)
        high=(p['W'][2]-b['at'][2])/BALL-0.25
        mv=(p['x']-q['x'],p['y']-q['y']) if q else (float('nan'),)*2
        out[k].append((F,p['x'],p['y'],p['px'],high,mv[0],mv[1],a[0]-a0[0],a[1]-a0[1]))
        print('  %d at %4.0f,%4.0f  %2.0f px  height %.2f  own move %+6.1f,%+6.1f  floor there %+6.1f,%+6.1f  rest %s'%(F,p['x'],p['y'],p['px'],high,mv[0],mv[1],a[0]-a0[0],a[1]-a0[1],p['rest']))
import pickle; pickle.dump(out,open('/tmp/throwtab.pkl','wb'))
