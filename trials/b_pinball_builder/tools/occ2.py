import sys,time,numpy as np; sys.path.insert(0,'/tmp'); import occ, coil13 as t, coil22
RAIL=[7,10,11]
def ev(p0,p1,slack,warp=None,lo=6596,hi=6636):
    R=occ.run(p0,p1,slack=slack,warp=warp,frames=set(range(lo,hi+1)))
    m={}
    m['bat']=[r['f'] for r in R if r['bat'][0]<0.7 and r['bat'][2]<22 and 0.5<r['bat'][1]<3.5]
    m['batb']=[r['f'] for r in R if r['bat'][0]<0.5 and r['bat'][1]<=0.5 and r['bat'][0]<1e3]
    m['arm']=[r['f'] for r in R if r['f']>=6606 and (r['rim'][1]>0 or r['face'][1]>0)]
    m['armface']=[r['f'] for r in R if r['face'][1]>0]
    rail=[(r['f'],sum(r['face'][i] for i in RAIL)) for r in R]
    m['rail']=[f for f,s in rail if s>=0.08]
    best=0;run=0;prev=None
    for f in m['rail']:
        run=run+1 if prev==f-1 else 1; best=max(best,run); prev=f
    m['railrun']=best
    m['newel']=[r['f'] for r in R if r['face'][9]>0.08]
    best=0;run=0;prev=None
    for f in m['newel']:
        run=run+1 if prev==f-1 else 1; best=max(best,run); prev=f
    m['newelrun']=best
    m['late']=[r['f'] for r in R if r['f']>=6627 and (r['face'][9]>0 or r['tube'])]
    m['foot']=[r['f'] for r in R if r['face'][8]>=0.08]
    ov=sorted(set(m['rail'])|set(m['newel'])|set(m['armface']))
    best=0;run=0;prev=None
    for f in ov:
        run=run+1 if prev==f-1 else 1; best=max(best,run); prev=f
    m['over']=ov; m['overrun']=best
    m['R']=R
    return m
def pen(m):
    return len(m['bat'])*3+len(m['arm'])*2+max(0,m['railrun']-3)*3+max(0,m['newelrun']-6)*4+len(m['late'])*5+len(m['rail'])*0.2+len(m['batb'])*0.1
def line(m):
    return 'bat in line %s | bat behind disc %d | arm from 6606 %s (on face %s) | rail 6608-6627 %s run %d | newel %s run %d | late %s | foot %d'%(m['bat'],len(m['batb']),m['arm'],m['armface'],m['rail'],m['railrun'],m['newel'],m['newelrun'],m['late'],len(m['foot']))
if __name__=='__main__':
    t0=time.time(); m=ev(*occ.D14,0.7); print(line(m)); print('pen',pen(m),'s',round(time.time()-t0,1))
