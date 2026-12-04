import sys; sys.path.insert(0,'/tmp')
from throwsearch3 import *
def fly4(law,b,i):
    s=b['serial']; P=law['aim']
    stray=b['at'][0]>law.get('line',LINE) and chance(s,i+1000)<law['stray'][0]
    th=math.atan2(P[1]-b['at'][1],P[0]-b['at'][0])+law['spread']*(2*chance(s,i+720)-1)-(law['stray'][1] if stray else 0)
    v=span(law['stray'][2:4],chance(s,i+1040)) if stray else span(law['out'],chance(s,i+760))
    u=span(law['up'],chance(s,i+800))
    lf=min(span(law['life'],chance(s,i+960)), skipped(v,u,60,0.5,1e9,*law['skip'])[2]+law['rest'])
    return th,v,u,lf,stray
def cost4(law):
    r=judge(law,fly4); re,sw,em,who=classify(r['A'])
    c=1000*re+300*sw+10*em+100*max(0,6-len(r['S']))+300*max(0,1.6-r['grow'])+5*max(0,34-min(r['least'],34))+60*max(0,2-min(r['nE'][1:]))+40*r['near']-3*min(r['nW'])
    return c,(re,sw,em),r['nW'],r['nE'],len(r['S']),round(r['grow'],2),round(min(r['least'],999)),r['diag']
def mk4(R,base=None,w=1.0):
    l=mk(R,base,w)
    if base is None: s0=R.uniform(0.2,6); l['stray']=(R.choice([0.4,0.6,0.8]),R.uniform(0.5,3.1),s0,s0+R.uniform(0,6))
    else:
        b=base; s0=max(0.1,b['stray'][2]+R.gauss(0,0.5*w)); l['stray']=(R.choice([b['stray'][0]]*3+[0.4,0.6,0.8]),b['stray'][1]+R.gauss(0,0.2*w),s0,s0+max(0,b['stray'][3]-b['stray'][2]+R.gauss(0,0.5*w)))
    return l
def run4(seed):
    R=random.Random(seed); pool=[]
    for n in range(500):
        l=mk4(R); pool.append((cost4(full(l)),l))
    pool.sort(key=lambda t:t[0][0]); pool=pool[:6]
    for rnd in range(5):
        new=[]
        for c,l in pool:
            for n in range(40):
                m=mk4(R,l,1.0/(1+rnd)); new.append((cost4(full(m)),m))
        pool=sorted(pool+new,key=lambda t:t[0][0])[:6]
    return pool
if __name__=='__main__':
    with mp.Pool(3) as P: rs=P.map(run4,range(int(sys.argv[1]),int(sys.argv[1])+6))
    al=sorted([t for r in rs for t in r],key=lambda t:t[0][0])
    pickle.dump(al,open('/tmp/throwsearch4-%s.pkl'%sys.argv[1],'wb'))
    for c,l in al[:10]: print(round(c[0]),c[1:],{k:([round(x,2) for x in v] if isinstance(v,tuple) else round(v,2)) for k,v in l.items() if k not in('reach','rest')})
