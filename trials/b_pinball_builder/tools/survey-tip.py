import json, math, sys
rows=[json.loads(l) for l in open('/tmp/survey-tip.jsonl') if l.startswith('{')]
R={r['f']:r for r in rows if 'none' not in r}
skips=[[9.45,0.9],[12.6,0.15],[13.3,0.75],[23.4,1.3],[31.3,0.5]]
def filmOf(s):
    cut=sum(max(0,min(k[1],s-k[0])) for k in skips); return s-cut+3.6
FILM=[(11.55,'tier-3'),(12.95,'table-lobby'),(13.265,'corporate-low'),(14.46,'office-low'),(16.55,'table-nest'),(20.4,'table-replyall'),(20.9,'table-storm'),(21.9166,'street-gate'),(22.5,'street-low'),(25.9,'street-side'),(27.4,'street-low'),(28.45,'table-fired'),(29.095,'rail'),(29.9666,'street-low'),(31.8,'rail'),(32.2,'street-low'),(33.2,'street-side'),(34.3,'street-low'),(35.23,'table-save'),(35.63,'street-low'),(36.55,'street-side'),(37.76,'follow')]
cuts=[(math.ceil(4758+filmOf(s)*60-1e-6),n) for s,n in FILM]
marks={5547:'launch',5733:'tier-fall',5916:'frenzy on',6054:'frenzy off',6116:'inbox-take',6190:'tier-fall',6216:'frenzy on',6513:'firehouse-take',6524:'firehouse-kick',6531:'ramp-roll',6556:'spiral',6597:'frenzy on',6668:'ramp-roll',6702:'spiral',6745:'bat',6798:'blackout',6907:'flipper-save',6928:'top',6997:'last-shot',7014:'drain'}
edges=sorted(set([c[0] for c in cuts]+list(marks)+[5548,7015]))
def shot(f):
    n=''
    for c,nm in cuts:
        if f>=c: n=nm
    return n
print('from-to frames shot | mark | size px med | screen px/frame med max | ball widths/frame med | table balls/s med max')
for a,b in zip(edges,edges[1:]):
    fs=[f for f in range(a,b) if f in R and f-1 in R and shot(f)==shot(f-1)]
    if not fs: continue
    sp=[math.hypot(R[f]['sx']-R[f-1]['sx'],R[f]['sy']-R[f-1]['sy']) for f in fs]
    tb=[math.hypot(R[f]['x']-R[f-1]['x'],R[f]['y']-R[f-1]['y'],R[f]['z']-R[f-1]['z'])/96*60 for f in fs]
    sz=[R[f]['size'] for f in fs]
    med=lambda v: sorted(v)[len(v)//2]
    print('%d-%d %3d %-14s | %-14s | %4d | %4.0f %4.0f | %.2f | %4.1f %4.1f'%(a,b-1,b-a,shot(a),marks.get(a,''),med(sz),med(sp),max(sp),med([s/z for s,z in zip(sp,sz)]),med(tb),max(tb)))
