import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
parts={}; fr=[]; mstate=0
for x,y in zip(a,b):
    d=[k for k in set(x)|set(y) if x.get(k)!=y.get(k)]
    if d: fr.append(x['f'])
    if any(k.startswith('m.') for k in d): mstate+=1
    for k in d: parts.setdefault(k,[]).append(x['f'])
print('frames whose state differs: %d of %d'%(len(fr),len(a)),('first %d last %d'%(fr[0],fr[-1])) if fr else '')
for k,v in sorted(parts.items()): print('  part',k,len(v),'frames',v[0],'to',v[-1])
print('frames on which a part of the machine (m.) differs:',mstate)
