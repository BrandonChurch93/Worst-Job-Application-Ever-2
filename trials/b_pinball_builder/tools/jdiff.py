import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
def walk(x,y,p,out):
    if type(x)!=type(y): out.append(p); return
    if isinstance(x,dict):
        for k in set(x)|set(y):
            if k not in x or k not in y: out.append(p+'.'+k)
            else: walk(x[k],y[k],p+'.'+k,out)
    elif isinstance(x,list):
        if len(x)!=len(y): out.append(p+'[len]'); return
        for i,(u,v) in enumerate(zip(x,y)): walk(u,v,p+'[%d]'%i,out)
    elif x!=y: out.append(p+' %r -> %r'%(x,y))
for k in ['from','to','end']:
    out=[]; walk(a[k]['page'],b[k]['page'],'page',out); walk(a[k]['cursor'],b[k]['cursor'],'cursor',out)
    print(k,len(out)); [print('  ',o[:160]) for o in out[:40]]
