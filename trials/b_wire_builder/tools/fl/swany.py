import json,sys
p=sys.argv[1]; o=json.load(open(p))
for a in sys.argv[2:]:
    k,v=a.split('='); v=json.loads(v)
    ks=k.split('.'); t=o
    for x in ks[:-1]: t=t[x]
    t[ks[-1]]=v
open(p,'w').write(json.dumps(o,indent=2)+'\n')
