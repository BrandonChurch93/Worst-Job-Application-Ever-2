import json,sys
from collections import defaultdict
b=json.load(open('/tmp/jets-before.json')); a=json.load(open(sys.argv[1]))
key=lambda g:(g['why'],g['event'])
B=defaultdict(list); A=defaultdict(list)
for g in b: B[key(g)].append(g)
for g in a: A[key(g)].append(g)
print('before',len(b),'after',len(a))
for k in sorted(set(B)|set(A), key=lambda k:k[1]):
    if B.get(k)!=A.get(k): print('  ',k,'before',[(g['frame'],g['x'],g['y'],g['height'],g['jet'],g['stays']) for g in B.get(k,[])],'after',[(g['frame'],g['x'],g['y'],g['height'],g['jet'],g['stays']) for g in A.get(k,[])])
