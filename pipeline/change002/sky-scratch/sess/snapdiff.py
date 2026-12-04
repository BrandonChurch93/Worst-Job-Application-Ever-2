import json,sys,collections
snaps=json.load(open(sys.argv[1]))
def objs(sn):
    d=collections.defaultdict(dict)
    for k,v in sn.items():
        if '#' in k:
            o,f=k.split('#',1); d[o][f]=v
        else: d['@scene'][k]=v
    c=collections.Counter()
    for o,fs in d.items():
        path=o.rsplit('~',1)[0]
        c[(path,json.dumps(fs,sort_keys=True))]+=1
    return c
a=objs(snaps[0][1]); b=objs(snaps[-1][1])
only_a=a-b; only_b=b-a
print('objects first',sum(a.values()),'last',sum(b.values()),'only first',sum(only_a.values()),'only last',sum(only_b.values()))
def show(c,label):
    for (p,s),n in list(c.items())[:int(sys.argv[2]) if len(sys.argv)>2 else 12]:
        print(label,n,p,s[:int(sys.argv[3]) if len(sys.argv)>3 else 500])
show(only_a,'FIRST'); show(only_b,'LAST')
