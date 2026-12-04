import json, math, sys
d=json.load(open('/tmp/balls.json'))
st=d['steps']
prev=None
for q in st:
    t=q['t']; b=q['b']
    n=sum(1 for k in b[1:] if k and k[2]!='none')
    if prev is not None and n!=prev: print('t',round(t,4),'frame',4758+int(60*t+1e-6),'steel left',n,[(round(k[0]-10,2),round(k[1]-37.75,2)) if k else None for k in b])
    prev=n
sp=[q['b'][0][4] for q in st if 36.0<q['t']<37.6]
print('clear speed least',min(sp),'most',max(sp), 'under 25:',sum(1 for v in sp if v<25),'of',len(sp))
m=9;mt=0
for q in st:
    c=q['b'][0]
    for k in [z for z in q['b'][1:] if z]:
        if k[2]!='none':
            dd=math.hypot(c[0]-k[0],c[1]-k[1])
            if dd<m: m=dd; mt=q['t']
print('least clear-steel distance',round(m,3),'at',mt)
