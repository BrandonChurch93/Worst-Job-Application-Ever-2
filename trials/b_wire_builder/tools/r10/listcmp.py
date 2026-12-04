import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2])); la,lb=sys.argv[3],sys.argv[4]
ra,rb=a['captions'],b['captions']
print('%s: %d rows of %d lines; %s: %d rows of %d lines'%(la,len(ra),len({r['key'] for r in ra}),lb,len(rb),len({r['key'] for r in rb})))
n=0
if len(ra)!=len(rb):
    ka=[(r['key'],r.get('phrase'),r['first'],r['last']) for r in ra]; kb=[(r['key'],r.get('phrase'),r['first'],r['last']) for r in rb]
    print('ROW COUNT DIFFERS; only in %s: %s; only in %s: %s'%(la,[k for k in ka if k not in kb],lb,[k for k in kb if k not in ka])); n=999
else:
    for i,(x,y) in enumerate(zip(ra,rb)):
        if x!=y:
            n+=1; ks=sorted(k for k in set(x)|set(y) if x.get(k)!=y.get(k))
            print('row %d differs, %s frames %s to %s (%s: %s to %s), fields %s'%(i,x.get('key'),x.get('first'),x.get('last'),lb,y.get('first'),y.get('last'),ks))
            for k in ks: print('    %s: %s = %s | %s = %s'%(k,la,json.dumps(x.get(k))[:200],lb,json.dumps(y.get(k))[:200]))
print('rows that differ: %d'%n)
other=sorted(k for k in set(a)|set(b) if k!='captions' and a.get(k)!=b.get(k))
print('other top fields that differ: %s'%other)
for k in other:
    if k in ('made','holes','outside','browser','lowerEdgeYOn','screen','hides','size'): print('    %s: %s = %s | %s = %s'%(k,la,json.dumps(a.get(k))[:400],lb,json.dumps(b.get(k))[:400]))
sys.exit(0 if n==0 else 1)
