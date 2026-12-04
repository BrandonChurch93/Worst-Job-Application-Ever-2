import sys,numpy as np; sys.path.insert(0,'/tmp'); import occ, occ2, occ4, coil13 as t, coil22
D0,D1=occ.D14
occ.only([1,7,9,10,11])
NM=['dA','slack','phase','sag','bow','dz','dAend']
X0=np.array([0,0.7,0,0,0,0,0.0])
def poses(x):
    p0=list(D0); p1=list(D1)
    p0[0]+=x[0]; p1[0]+=x[0]+x[6]; p0[5]+=x[5]; p1[5]+=x[5]
    return p0,p1
def ev(x):
    p0,p1=poses(x); t.PHASE=float(x[2]); t.SAG=float(x[3]); t.BOW=float(x[4])
    m=occ2.ev(p0,p1,float(x[1]),lo=6596,hi=6636)
    v=occ4.batv(p0,p1,float(x[1]),6596,6630); m['line']=occ4.fault(v); m['behind']=occ4.behind(v)
    o=t.frames(p0,p1,0); m['s']=(min(q['s'] for q in o),max(q['s'] for q in o)); m['y']=(min(q['y'] for q in o),max(q['y'] for q in o))
    t.ROLL=0; m['old']=coil22.f(p0+p1+[0])
    return m
def pen(m):
    p=len(m['arm'])*3+max(0,m['railrun']-3)*3+len(m['rail'])*0.5+max(0,m['newelrun']-6)*5+len(m['late'])*5+max(0,m['overrun']-6)*1.0+len(m['over'])*0.3
    p+=len(m['line'])*1.0+len(m['behind'])*0.2
    p+=max(0,180-m['y'][0])*0.5+max(0,m['y'][1]-360)*0.5+max(0,157-m['s'][0])+max(0,m['s'][1]-230)*0.5
    p+=max(0,m['old']-55.5)
    return p
def line(x,m):
    return 'pen %.1f | %s | ball %d..%d y %d..%d old %.1f | line %s behind %d | arm %s face %s | rail %s run %d | newel %s run %d | late %s | over %d run %d | foot %d'%(pen(m),' '.join('%s %.2f'%(a,b) for a,b in zip(NM,x)),m['s'][0],m['s'][1],m['y'][0],m['y'][1],m['old'],m['line'],len(m['behind']),m['arm'],m['armface'],m['rail'],m['railrun'],m['newel'],m['newelrun'],m['late'],len(m['over']),m['overrun'],len(m['foot']))
if __name__=='__main__':
    seed=int(sys.argv[1]); n=int(sys.argv[2]); x=np.array([float(v) for v in sys.argv[3:10]]) if len(sys.argv)>3 else X0.copy()
    rng=np.random.default_rng(seed); step=np.array([4,0.15,0.05,0.25,0.25,0.1,3.0])
    m=ev(x); best=pen(m); print('START',line(x,m),flush=True)
    for i in range(n):
        y=x+rng.normal(size=7)*step*(rng.random(7)<0.4)*(0.5 if i>n*0.6 else 1)
        y[1]=min(0.95,max(0,y[1])); y[3]=max(-0.2,y[3]); y[4]=max(-0.3,y[4]); y[2]=min(0.2,max(-0.2,y[2])); y=np.round(y,2)
        m2=ev(y); p=pen(m2)
        if p<best: best=p; x=y; m=m2; print(i,line(x,m),flush=True)
    print('BEST',line(x,m),flush=True)
