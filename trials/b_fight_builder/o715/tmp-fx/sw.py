import json,sys
p='src/film-order.json'; o=json.load(open(p))
for k in sys.argv[1].split(','):
    if k: o[k]['on']=True
open(p,'w').write(json.dumps(o,indent=2)+'\n')
