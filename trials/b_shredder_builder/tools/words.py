import sys, json, him, views, fam
R=[json.loads(l) for l in open(sys.argv[1])]
names={'mark':(640,827,696,838,36),'prompt':(330,486,730,520,0),'browse':(440,534,620,588,0)}
runs={}; cur={}
for r in R:
    f=r['frame']
    if f<2491 or f>2906: continue
    c=him.cam(r)
    for n,b in names.items():
        st=views.state(views.box(c,*b))
        if st=='CUT':
            cur.setdefault(n,[f,f]); cur[n][1]=f
        elif n in cur:
            runs.setdefault(n,[]).append(tuple(cur.pop(n)))
    off=fam.page(c)
    if off:
        cur.setdefault('offpage',[f,f]); cur['offpage'][1]=f
    elif 'offpage' in cur: runs.setdefault('offpage',[]).append(tuple(cur.pop('offpage')))
for n,v in cur.items(): runs.setdefault(n,[]).append(tuple(v))
for n,v in runs.items(): print(n,[(a,b,b-a+1) for a,b in v])
print('done')
