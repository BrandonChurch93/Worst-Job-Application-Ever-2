import json, math
rows=[json.loads(l) for l in open('/tmp/survey-tip.jsonl') if l.startswith('{')]
R={r['f']:r for r in rows if 'none' not in r}
FILM=[(0,'follow'),(4.35,'tube'),(5.3,'table-wide'),(9.3,'ride'),(11.55,'tier-3'),(12.95,'table-lobby'),(13.265,'corporate-low'),(14.46,'office-low'),(16.55,'table-nest'),(20.4,'table-replyall'),(20.9,'table-storm'),(21.9166,'street-gate'),(22.5,'street-low'),(25.9,'street-side'),(27.4,'street-low'),(28.45,'table-fired'),(29.095,'rail'),(29.9666,'street-low'),(31.8,'rail'),(32.2,'street-low'),(33.2,'street-side'),(34.3,'street-low'),(35.23,'table-save'),(35.63,'street-low'),(36.55,'street-side'),(37.76,'follow')]
def shot(f):
    s=R[f]['scene']; n=''
    for t,nm in FILM:
        if s>=t-1e-4: n=nm
    return n
ev=json.load(open('/tmp/s-t6l/src/pages/step3/film-events.json'))['events']
v={}
for f in sorted(R):
    if f-1 in R and shot(f)==shot(f-1):
        v[f]=math.hypot(R[f]['sx']-R[f-1]['sx'],R[f]['sy']-R[f-1]['sy'])/2
W=6
sm={}
for f in v:
    win=[v[g] for g in range(f-W+1,f+1) if g in v and shot(g)==shot(f)]
    if len(win)==W: sm[f]=sum(win)/W
picked=[]
cand=sorted(sm,key=lambda f:-sm[f])
def span(f):
    pk=sm[f]; a=f; b=f
    while a-1 in sm and sm[a-1]>=0.6*pk and shot(a-1)==shot(f): a-=1
    while b+1 in sm and sm[b+1]>=0.6*pk and shot(b+1)==shot(f): b+=1
    return a-W+1,b
for f in cand:
    a,b=span(f)
    if all(b<pa-12 or a>pb+12 for pa,pb,_ in picked):
        picked.append((a,b,f))
    if len(picked)==14: break
print('rank frames n view | mean peak1 px/f at 960 | ball px at 960 | widths/f mean | table balls/s | strikes of the clear ball and events')
for i,(a,b,f) in enumerate(picked):
    fs=[g for g in range(a,b+1) if g in v]
    sp=[v[g] for g in fs]; sz=[R[g]['size']/2 for g in fs]
    tb=[math.hypot(R[g]['x']-R[g-1]['x'],R[g]['y']-R[g-1]['y'],R[g]['z']-R[g-1]['z'])/96*60 for g in fs]
    what=[(e['frame'],e.get('id') or e['kind']) for e in ev if a-3<=e['frame']<=b+3 and (e.get('ball',0)==0 or e['kind']!='strike')]
    cutin=min(g for g in R if shot(g)==shot(f) and all(h in R and shot(h)==shot(f) for h in range(g,f+1)) ) if True else 0
    print(i+1,'%d-%d'%(a,b),b-a+1,shot(f),'| %.0f %.0f | %.0f | %.2f | %.0f |'%(sum(sp)/len(sp),max(sp),sorted(sz)[len(sz)//2],sum(s/z for s,z in zip(sp,sz))/len(sp),sorted(tb)[len(tb)//2]),what[:14])
print()
cf=[f for f in sorted(R) if f-1 in R and shot(f)!=shot(f-1)]
print('cuts',[(f,shot(f)) for f in cf])
for a,b in ((6493,6534),(6590,6612),(6748,6784),(6855,6873)):
    print(a,b,[ (f,round(v[f])) if f in v else (f,'-') for f in range(a,b)])
allv=sorted(v.values()); n=len(allv)
print('frames measured',n,'median',allv[n//2],'p90',allv[int(n*0.9)],'max',allv[-1])
print('6-frame mean peak per pick',[(a,b,round(sm[f])) for a,b,f in picked])
