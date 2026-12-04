import json,sys
sys.path.insert(0,'/tmp')
from proj import *
d=json.load(open(sys.argv[1])); every=int(sys.argv[2]) if len(sys.argv)>2 else 8
for s in d['steps'][::every]:
    f=4758+round(s['t']*60); row=[]
    for b in s['b'][:4]:
        row.append('-' if b is None else '(%5.2f,%5.2f %s)'%(b[0]-10,b[1]-26.5,b[2][:2]))
    print(f, ' '.join(row))
h=[x for x in d['hits'] if 22.42<=x['t']<23.9]
import collections
c=collections.Counter(x['ball'] for x in h); print('strikes by ball',dict(c),'total',len(h))
for b in range(4): print(b,[ (4758+round(x['t']*60), x['id'].replace('office.','')) for x in h if x['ball']==b])
