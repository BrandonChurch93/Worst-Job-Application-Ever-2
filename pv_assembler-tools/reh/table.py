import json,sys
# example table on cb4be3a6: boss 7278..10436, even frames, cost per picture from the old measured table (slices.json est / pictures; fight row taken at 10 s)
d=json.load(open('/tmp/share/slices.json'))['boss']
cost={}
for s in d:
    c = s['est']/s['pictures'] if s['est'] else 10.0
    last = s['last'] if s['over'] else 10436
    for f in range(s['first'], last+1, 2): cost[f]=c
# verify part cheaper: 7278..7577 at 1.6, rest of the first row so the row keeps its total
row=d[0]; n1=len(range(7278,7578,2)); n2=row['pictures']-n1; c2=(row['est']-n1*1.6)/n2
for f in range(7278,8163,2): cost[f]=1.6 if f<7578 else c2
fr=sorted(f for f in range(7278,10437,2))
for f in fr: cost.setdefault(f,27.8)
tot=sum(cost[f] for f in fr)
who=[('wiring',.5),('pinball',.5),('effects',.5),('email',1),('shredder',1),('camera',1),('acting',1),('arena',1),('boss',1)]
unit=tot/sum(w for _,w in who)
print('pictures',len(fr),'total s',round(tot),'unit s',round(unit))
i=0; rows=[]
acc=0; target=0
for k,(n,w) in enumerate(who):
    target+=w*unit; first=fr[i]; t=0
    while i<len(fr) and (acc+cost[fr[i]]/2<=target or k==len(who)-1):
        acc+=cost[fr[i]]; t+=cost[fr[i]]; i+=1
    last=fr[i-1]
    thr=min(last+60, fr[-1]) if k<len(who)-1 else last
    tt=sum(cost[f] for f in range(last+2,thr+1,2))
    rows.append((n,first,last,thr,(last-first)//2+1,round(t/60),round((t+tt)/60)))
for r in rows: print(r)
