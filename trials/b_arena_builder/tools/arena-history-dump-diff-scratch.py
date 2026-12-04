import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
only=len(sys.argv)>3 and sys.argv[3]=='vis'
n=0
for k in a:
    if k not in b: print('ONLY A',k); continue
    ra,rb=a[k],b[k]
    if ra==rb: continue
    if only and k[0]=='o' and not (ra.get('v') or rb.get('v')): continue
    d={f:(ra.get(f),rb.get(f)) for f in set(ra)|set(rb) if ra.get(f)!=rb.get(f)}
    n+=1
    print(k[:150]); 
    for f,(x,y) in d.items(): print('   ',f,str(x)[:160],'|',str(y)[:160])
for k in b:
    if k not in a: print('ONLY B',k)
print('rows differing',n,'of',len(a))
