import sys; sys.path.insert(0,'/tmp')
from throwsearch4 import *
DROP={'fx.199'}
def strict(A):
    dips=em=0; who=[]
    for k,d in A.items():
        if k[0] in DROP: continue
        seq=[p for F,p in sorted(d.items()) if -20<=p['x']<=980 and -20<=p['y']<=560]
        seen=False
        for p in seq:
            if seen and p['keep']<0.999: dips+=1; who.append((k,'dip')); break
            if p['keep']>0: seen=True
        if seq and seq[0]['keep']<0.999 and any(p['keep']>0 for p in seq): em+=1; who.append((k,'emerge'))
    return dips,em,who
def judge5(law):
    r=judge(law,fly4)
    for D in (r['W'],r['E']):
        for F in D:
            for k in [k for k in D[F] if k[0] in DROP]: del D[F][k]
    W=r['W']; S=sorted(set(W[6919])&set(W[6920])&set(W[6921]))
    def diag(F):
        if len(S)<2: return 0
        xs=[W[F][k]['x'] for k in S]; ys=[W[F][k]['y'] for k in S]; return math.hypot(max(xs)-min(xs),max(ys)-min(ys))
    near=0; least=1e9
    for a in range(len(S)):
        for c in range(a):
            ds=[math.hypot(W[F][S[a]]['x']-W[F][S[c]]['x'],W[F][S[a]]['y']-W[F][S[c]]['y']) for F in (6919,6920,6921)]
            least=min(least,min(ds)); near+=max(ds)<30
    r.update(S=S,diag=[round(diag(F)) for F in (6919,6920,6921)],grow=(diag(6921)/diag(6919) if diag(6919) else 0),least=least,near=near,nW=[len(W[F]) for F in W],nE=[len(r['E'][F]) for F in r['E']])
    return r
def cost5(law):
    r=judge5(law); dips,em,who=strict(r['A'])
    c=1000*dips+1000*em+100*max(0,7-len(r['S']))+300*max(0,1.6-r['grow'])+8*max(0,36-min(r['least'],36))+40*r['near']-3*min(r['nW'])
    return c,(dips,em),r['nW'],r['nE'],len(r['S']),round(r['grow'],2),round(min(r['least'],999)),r['diag']
def mk5(R,base=None,w=1.0):
    l=mk(R,base,w); l['stray']=(0,0,1,1); return l
def run5(seed):
    R=random.Random(seed); pool=[]
    for n in range(500):
        l=mk5(R); pool.append((cost5(full(l)),l))
    pool.sort(key=lambda t:t[0][0]); pool=pool[:6]
    for rnd in range(5):
        new=[]
        for c,l in pool:
            for n in range(40):
                m=mk5(R,l,1.0/(1+rnd)); new.append((cost5(full(m)),m))
        pool=sorted(pool+new,key=lambda t:t[0][0])[:6]
    return pool
if __name__=='__main__':
    with mp.Pool(3) as P: rs=P.map(run5,range(int(sys.argv[1]),int(sys.argv[1])+6))
    al=sorted([t for r in rs for t in r],key=lambda t:t[0][0])
    pickle.dump(al,open('/tmp/throwsearch5-%s.pkl'%sys.argv[1],'wb'))
    for c,l in al[:10]: print(round(c[0]),c[1:],{k:([round(x,2) for x in v] if isinstance(v,tuple) else round(v,2)) for k,v in l.items() if k not in('reach','rest','stray')})
