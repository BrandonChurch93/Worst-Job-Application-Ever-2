import sys; sys.path.insert(0,'/tmp')
from throwsearch2 import *
LINE=124.0
def fly3(law,b,i):
    s=b['serial']; P=law['aim']
    side=1 if b['at'][0]>law.get('line',LINE) else -1
    stray=chance(s,i+1000)<law['stray'][0]
    th=math.atan2(P[1]-b['at'][1],P[0]-b['at'][0])+law['spread']*(2*chance(s,i+720)-1)-(side*law['stray'][1] if stray else 0)
    v=span(law['out'],chance(s,i+760))*(span(law['stray'][2:4],chance(s,i+1040)) if stray else 1)
    u=span(law['up'],chance(s,i+800))
    lf=min(span(law['life'],chance(s,i+960)), skipped(v,u,60,0.5,1e9,*law['skip'])[2]+law['rest'])
    return th,v,u,lf,stray
def cost3(law):
    r=judge(law,fly3); re,sw,em,who=classify(r['A'])
    c=1000*re+300*sw+10*em+100*max(0,5-len(r['S']))+300*max(0,1.5-r['grow'])+5*max(0,30-min(r['least'],30))+60*max(0,2-min(r['nE']))+40*r['near']
    return c,(re,sw,em),r['nW'],r['nE'],len(r['S']),round(r['grow'],2),round(min(r['least'],999)),r['diag']
def mk(R,base=None,w=1.0):
    if base is None:
        ax=R.uniform(-4,3); ay=R.uniform(-8,8)
        o0=R.uniform(6,24); o1=o0+R.uniform(4,24)
        l0=R.uniform(9,14); l1=l0+R.uniform(0,5)
        s0=R.uniform(0.05,1.0)
        return dict(ax=ax,ay=ay,spread=R.uniform(0.1,1.0),out=(o0,o1),up=(R.uniform(-3,0),R.uniform(0,5)),life=(l0/60,l1/60),reach=(34,72),skip=(0.45,R.choice([0.6,0.8,1.0]),1.2),rest=4/60,stray=(R.choice([0.3,0.4,0.5,0.6,0.7]),R.uniform(0.6,3.1),s0,s0+R.uniform(0,1.0)))
    g=lambda v,s: v+R.gauss(0,s*w)
    b=base; o0=max(3,g(b['out'][0],2)); l0=max(7,g(b['life'][0]*60,0.7)); s0=max(0.03,g(b['stray'][2],0.1))
    return dict(ax=g(b['ax'],0.4),ay=g(b['ay'],0.6),spread=max(0.05,g(b['spread'],0.08)),out=(o0,o0+max(2,g(b['out'][1]-b['out'][0],2))),up=(min(0,g(b['up'][0],0.3)),max(0,g(b['up'][1],0.4))),life=(l0/60,(l0+max(0,g((b['life'][1]-b['life'][0])*60,0.6)))/60),reach=(34,72),skip=(0.45,R.choice([b['skip'][1]]*3+[0.6,0.8,1.0]),1.2),rest=4/60,stray=(R.choice([b['stray'][0]]*3+[0.3,0.4,0.5,0.6,0.7]),g(b['stray'][1],0.2),s0,s0+max(0,g(b['stray'][3]-b['stray'][2],0.12))))
def full(l): return dict(l,aim=((10+l['ax'])*96-960, 540-(37.75+l['ay'])*96))
def run(seed):
    R=random.Random(seed); pool=[]
    for n in range(500):
        l=mk(R); pool.append((cost3(full(l)),l))
    pool.sort(key=lambda t:t[0][0]); pool=pool[:6]
    for rnd in range(5):
        new=[]
        for c,l in pool:
            for n in range(40):
                m=mk(R,l,1.0/(1+rnd)); new.append((cost3(full(m)),m))
        pool=sorted(pool+new,key=lambda t:t[0][0])[:6]
    return pool
if __name__=='__main__':
    with mp.Pool(3) as P: rs=P.map(run,range(int(sys.argv[1]),int(sys.argv[1])+6))
    al=sorted([t for r in rs for t in r],key=lambda t:t[0][0])
    pickle.dump(al,open('/tmp/throwsearch3-%s.pkl'%sys.argv[1],'wb'))
    for c,l in al[:10]: print(round(c[0]),c[1:],{k:([round(x,2) for x in v] if isinstance(v,tuple) else round(v,2)) for k,v in l.items() if k not in('reach','rest')})
