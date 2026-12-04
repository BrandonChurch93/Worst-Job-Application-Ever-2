# dp.py: picks a way through the table of sc6.ts: least places crossed, short steps
import json, sys, math, itertools
T={}; 
for f in ('410','417','424','431'):
    d=json.load(open(f'/tmp/sc6.{f}.json')); xs,ys,us=d['xs'],d['ys'],d['us']; T.update({int(k):v for k,v in d['frames'].items()}); 
    HE=globals().setdefault('HE',{}); HE.update({int(k):v for k,v in d['he'].items()})
P=[(x,y,u) for x in xs for y in ys for u in us]
idx={p:i for i,p in enumerate(P)}
nb={}
for i,p in enumerate(P):
    l=[]
    for dx in (-.5,0,.5):
        for dy in (-.5,0,.5):
            for du in (-.5,0,.5):
                q=(round(p[0]+dx,3),round(p[1]+dy,3),round(p[2]+du,3))
                if q in idx:
                    dist=math.sqrt(dx*dx+dy*dy+du*du)
                    if dist<=0.75: l.append((idx[q],dist))
    nb[i]=l
SIGN=(4.5,3.61,2.12)
def run(a,b,start=None,end=None,ok=None,wmove=1.0,name=''):
    INF=1e9
    def c(n,i):
        v=T[n][i]
        if v<0: return INF
        if ok and not ok(n,P[i]): return INF
        return v*(1.0 if n%2==0 else 0.5)
    cost=[c(a,i) if (start is None or math.dist(P[i],start[0])<=start[1]) else INF for i in range(len(P))]
    back=[]
    for n in range(a+1,b+1):
        new=[INF]*len(P); bk=[-1]*len(P)
        for i in range(len(P)):
            if cost[i]>=INF: continue
            for j,d in nb[i]:
                v=cost[i]+wmove*d*d+(0.15 if d==0 else 0)
                if v<new[j]: new[j]=v; bk[j]=i
        for j in range(len(P)):
            if new[j]<INF: new[j]+=c(n,j)
        cost=new; back.append(bk)
    cand=[i for i in range(len(P)) if cost[i]<INF and (end is None or math.dist(P[i],end[0])<=end[1])]
    if not cand: print(name,'NO WAY'); return
    j=min(cand,key=lambda i:cost[i]); path=[j]
    for bk in reversed(back): j=bk[j]; path.append(j)
    path.reverse()
    print(name,'cost %.1f'%min(cost[i] for i in cand))
    for k,i in enumerate(path):
        n=a+k; print('  ',n,P[i],'crossed',T[n][i],'from him %.1f'%math.dist(P[i],HE[n]))
def face(p):
    v=[SIGN[k]-p[k] for k in range(3)]; l=math.sqrt(sum(x*x for x in v)); return math.degrees(math.acos(abs(v[1])/l))
run(410,421,start=((9.5,9.5,1.5),0.8),ok=lambda n,p:p[2]<=2.5 and p[1]>=6,name='LOW to the cut')
run(422,436,end=((6.0,8.0,4.0),0.8),ok=lambda n,p:(p[2]>=3.5) and (not 428<=n<=433 or face(p)<=50),wmove=2.0,name='HIGH after the cut')
run(422,436,ok=lambda n,p:(p[2]>=3.5) and (not 428<=n<=433 or face(p)<=50),wmove=2.0,name='HIGH after the cut, end free')
print('--- standing places clear on every frame 422 to 434')
def ang(p,a,b):
    va=[a[k]-p[k] for k in range(3)]; vb=[b[k]-p[k] for k in range(3)]
    return math.degrees(math.acos(sum(x*y for x,y in zip(va,vb))/math.dist(p,a)/math.dist(p,b)))
W=(3.41,3.61,2.12)
for i,p in enumerate(P):
    if all(T[n][i]==0 for n in range(422,435)) :
        v=[SIGN[k]-p[k] for k in range(3)]
        if v[1]>=0: continue
        sp=ang(p,HE[422],W); 
        if face(p)<=55 and sp<=56: print(p,'face %.0f'%face(p),'span sign end to him on 422 %.0f, on 424 %.0f'%(sp,ang(p,HE[424],W)),'turn him 422 to 430 %.0f'%ang(p,HE[422],HE[430]),'from him 422 %.1f 430 %.1f'%(math.dist(p,HE[422]),math.dist(p,HE[430])),'435/436:',T[435][i],T[436][i])
