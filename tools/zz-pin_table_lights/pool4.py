# Plays the page's joining of lamps on every sample of every frame the steel ball's light is up (the page draws a frame from several samples
# in time), as laid and with the light and its black light in the two far lights' places, for a row of shares of the pair's cost.
import json,sys
LOG=sys.argv[1]; LIFT=float(sys.argv[2]) if len(sys.argv)>2 else 0.5; HIGH=48.0; BALL=96.0
DOOR=dict(x=-48,y=-1476,z=67.2,p=3.2,r=230.4,tag=['door']); GOLD=dict(x=0,y=-1442.4,z=153.6,p=1.4,r=326.4,tag=['gold'])
w=lambda l:l['p']*l['r']
cost=lambda a,b:((a['x']-b['x'])**2+(a['y']-b['y'])**2+(a['z']-b['z'])**2+1)*min(w(a),w(b))
def choose(L,pool=6):
    L=[dict(l) for l in L]; steps=[]
    while len(L)>pool:
        best=None
        for i in range(len(L)):
            for j in range(i+1,len(L)):
                c=cost(L[i],L[j])
                if best is None or c<best[0]: best=(c,i,j)
        c,i,j=best; a,b=L[i],L[j]; wa,wb=w(a),w(b)
        steps.append((c,a['tag']+b['tag']))
        L[i]=dict(x=(a['x']*wa+b['x']*wb)/(wa+wb),y=(a['y']*wa+b['y']*wb)/(wa+wb),z=(a['z']*wa+b['z']*wb)/(wa+wb),p=a['p']+b['p'],r=max(a['r'],b['r']),tag=a['tag']+b['tag'])
        del L[j]
    return sorted('+'.join(sorted(l['tag'])) for l in L),steps
C=cost(DOOR,GOLD)
QS=[q/100 for q in range(50,101)]
frames={}
for line in open(LOG):
    if not line.startswith('EM '): continue
    _,f,j=line.split(' ',2); n=int(f)-3516; frames[n]=json.loads(j)
allok={q:[] for q in QS}
for n in sorted(frames):
    okq=set(QS); notes=[]; lit=0
    for k,smp in enumerate(frames[n]):
        L=[dict(x=e[0],y=e[1],z=e[2],p=e[3],r=e[4],tag=[f'{i}'],c=e[5],s=e[6]) for i,e in enumerate(smp['all'])]
        M=[l for l in L if l['s']==1]; B=[l for l in L if l['c']=='0/0/0']
        if not M: continue
        lit+=1
        others=[l for l in L if l not in M and l not in B]
        m=dict(M[0]); m['tag']=['M']; m['z']=-192+BALL*LIFT
        g0,s0=choose(others+[DOOR,GOLD])
        one='door+gold' in g0
        J=max([c for c,t in s0 if 'door' not in t and 'gold' not in t] or [0])
        near=min(cost(m,x) for x in others)
        a=set(g0)-{'door+gold','door','gold'}
        for q in list(okq):
            b=dict(x=m['x'],y=m['y'],z=m['z']+HIGH,p=q*C/(HIGH*HIGH+1)/100.8,r=100.8,tag=['B'])
            g1,s1=choose(others+[m,b])
            if set(g1)-{'M','B','B+M'}!=a or not (('B+M' in g1) if one else ('B' in g1 and 'M' in g1)): okq.discard(q)
        notes.append(f"{'ONE' if one else 'TWO'} dearest {J/1e6:.2f} nearest {near/1e6:.2f}")
    if not lit: print(n,'not lit'); continue
    for q in okq: allok[q].append(n)
    print(n,len(frames[n]),'samples,',lit,'lit; shares that hold:',(f'{min(okq):.2f} to {max(okq):.2f}' + ('' if len(okq)==round((max(okq)-min(okq))*100)+1 else ' with gaps')) if okq else 'NONE',';',' | '.join(sorted(set(notes))))
lit=[n for n in sorted(frames)]
best=max(QS,key=lambda q:len(allok[q]))
for q in QS:
    if len(allok[q])>=len(allok[best])-1: print('share',q,'holds on',len(allok[q]),'frames; not on',[n for n in lit if n not in allok[q]])
