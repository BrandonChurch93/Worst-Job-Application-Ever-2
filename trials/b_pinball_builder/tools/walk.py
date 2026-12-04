import json,sys
a=json.load(open(sys.argv[1]));b=json.load(open(sys.argv[2]))
def walk(x,y,path):
    if type(x)!=type(y): print(path,'type',str(x)[:60],str(y)[:60]);return
    if isinstance(x,dict):
        for k in sorted(set(x)|set(y)):
            if k not in x or k not in y: print(path+'.'+k,'only one side', str(x.get(k,y.get(k)))[:80]); continue
            walk(x[k],y[k],path+'.'+k)
    elif isinstance(x,list):
        if len(x)!=len(y): print(path,'len',len(x),len(y)); return
        for i,(p,q) in enumerate(zip(x,y)): walk(p,q,f'{path}[{i}]')
    elif x!=y:
        print(path,str(x)[:50],str(y)[:50])
walk(a,b,'')
