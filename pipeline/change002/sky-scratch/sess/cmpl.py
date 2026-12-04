import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
d=[k for k in sorted(set(a)|set(b)) if a.get(k)!=b.get(k)]
out=[]
for k in d:
    if k=='holes': out.append('holes.'+','.join(q for q in a[k] if a[k][q]!=b[k].get(q)))
    else: out.append(k)
print(sys.argv[3], 'fields that differ:', out, '| phrases', len(b['captions']))
