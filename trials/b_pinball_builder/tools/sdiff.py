import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
def walk(x,y,p,out):
    if type(x)!=type(y): out.append((p,None)); return
    if isinstance(x,dict):
        for k in set(x)|set(y):
            if k not in x or k not in y: out.append((p+'.'+k,None))
            else: walk(x[k],y[k],p+'.'+k,out)
    elif isinstance(x,list):
        if len(x)!=len(y): out.append((p+'[len]',None)); return
        for i,(u,v) in enumerate(zip(x,y)): walk(u,v,p+'[%d]'%i,out)
    elif x!=y: out.append((p,(x,y)))
for f in a:
    out=[]; walk(a[f],b[f],'',out)
    print(f,len(out),'values differ')
    for p,v in out[:14]: print('   ',p[:60],v if v is None else ('%r -> %r'%v)[:70], '' if v is None or not all(isinstance(t,(int,float)) for t in v) else 'by %.3g'%abs(v[0]-v[1]))
