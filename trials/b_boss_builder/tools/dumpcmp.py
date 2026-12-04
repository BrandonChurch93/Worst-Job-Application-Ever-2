import json,sys,re,collections
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
print('figure A',a['figure'][12:15],'B',b['figure'][12:15])
g=collections.defaultdict(lambda:[0,0,0.0,0.0,None])
def grp(k):
    p=k.split('/')
    for s in p:
        if re.match(r'(thigh|shin|foot)\.\d',s): return s
    return '/'.join(p[:6])
for k in sorted(set(a)|set(b)):
    if k=='figure': continue
    G=g[grp(k)]
    G[0]+=1
    if k not in a or k not in b: G[1]+=1; continue
    dp=max(abs(a[k][i]-b[k][i]) for i in (12,13,14)); dr=max(abs(a[k][i]-b[k][i]) for i in range(11))
    if dp>0.05 or dr>0.011: G[1]+=1
    if dp>G[2]: G[2]=dp; G[4]=(a[k][16:],b[k][16:])
    G[3]=max(G[3],dr)
for k,G in g.items():
    if G[1]: print(k,'n',G[0],'differ',G[1],'maxpos %.1f maxrot %.2f'%(G[2],G[3]),G[4])
print('groups',len(g),'same',sum(1 for G in g.values() if not G[1]))
