import sys; sys.path.insert(0,'/tmp')
from throwlaw6 import *
import random, multiprocessing as mp, pickle
def classify(A):
    re=sw=em=0; who=[]
    for k,d in A.items():
        st=''.join('1' if p['keep']>=0.999 else ('h' if p['keep']>0 else '0') for F,p in sorted(d.items()) if -20<=p['x']<=980 and -20<=p['y']<=560)
        if '1' not in st and 'h' not in st: continue
        body=st.lstrip('0h') if '1' in st else ''
        if '1' not in st: sw+=1; who.append((k,st,'never whole')); continue
        if body!=st: em+=1; who.append((k,st,'emerge'))
        rest=body.lstrip('1')
        if rest:
            if '1' in rest: re+=1; who.append((k,st,'REAPPEAR'))
            else: sw+=1; who.append((k,st,'swallowed'))
    return re,sw,em,who
def cost(law):
    r=judge(law); re,sw,em,who=classify(r['A'])
    c=1000*re+300*sw+40*em+100*max(0,5-len(r['S']))+300*max(0,1.5-r['grow'])+5*max(0,30-min(r['least'],30))+60*max(0,2-min(r['nE']))+40*r['near']
    return c,(re,sw,em),r['nW'],r['nE'],len(r['S']),round(r['grow'],2),round(min(r['least'],999)),r['diag']
def rnd(seed):
    R=random.Random(seed); best=None
    out=[]
    for n in range(700):
        ax=R.uniform(-4,5); ay=R.uniform(-2,12)
        o0=R.uniform(4,24); o1=o0+R.uniform(4,26)
        l0=R.uniform(6,14); l1=l0+R.uniform(0,6)
        law=dict(aim=((10+ax)*96-960, 540-(37.75+ay)*96),spread=R.uniform(0.1,1.2),out=(o0,o1),up=(R.uniform(-3,0),R.uniform(0,5)),life=(l0/60,l1/60),reach=(34,72),skip=(0.45,R.choice([0.6,0.8,1.0]),1.2),rest=4/60,stray=(R.choice([0,0.3,0.5,0.7]),R.uniform(-2.5,2.5),R.uniform(1,1.6),R.uniform(1.6,2.6)))
        c=cost(law); out.append((c[0],c[1:],law,(ax,ay)))
    out.sort(key=lambda t:t[0]); return out[:8]
if __name__=='__main__':
    with mp.Pool(3) as P: rs=P.map(rnd,range(int(sys.argv[1]),int(sys.argv[1])+9))
    al=sorted([t for r in rs for t in r],key=lambda t:t[0])
    pickle.dump(al,open('/tmp/throwsearch2-%s.pkl'%sys.argv[1],'wb'))
    for t in al[:12]: print(round(t[0]),t[1],'aim',[round(v,2) for v in t[3]],{k:([round(x,2) for x in v] if isinstance(v,tuple) else round(v,2)) for k,v in t[2].items() if k not in('aim','reach','rest')})
