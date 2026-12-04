import json,sys,collections,hashlib
A=json.load(open(sys.argv[1])); B=json.load(open(sys.argv[2])); unit=sys.argv[3]; la,lb=sys.argv[4],sys.argv[5]
a=A['list']; b=B['list']
ua={u['id']:u for u in a['units']}; ub={u['id']:u for u in b['units']}
print('film frames',la,a['frameCount'],lb,b['frameCount'])
for k in ua: print('unit',k,(ua[k]['first'],ua[k]['last']),(ub[k]['first'],ub[k]['last']),'SAME' if ua[k]==ub[k] else 'DIFFERS')
F,L=ua[unit]['first'],ua[unit]['last']
def part(l,key,lo,hi): return [e for e in l if lo<=e[key]<=hi]
bad=0
for name,key in [('events','frame'),('lines','first')]:
    for lab,lo,hi in [('before '+unit,-1,F-1),('inside '+unit,F,L),('after '+unit,L+1,10**9)]:
        pa=part(a[name],key,lo,hi); pb=part(b[name],key,lo,hi)
        sa=[json.dumps(e,sort_keys=True) for e in pa]; sb=[json.dumps(e,sort_keys=True) for e in pb]
        ca=collections.Counter(sa); cb=collections.Counter(sb)
        print(name,lab,la,len(pa),lb,len(pb),'only in',la,sum((ca-cb).values()),'only in',lb,sum((cb-ca).values()),'same order and bytes' if sa==sb else 'NOT byte equal')
        if not lab.startswith('inside') and sa!=sb: bad=1
print('problems',la,len(A['problems']),lb,len(B['problems']))
for p in B['problems'][:6]: print('  ',lb,'problem:',p[:200])
if a['frameCount']!=b['frameCount']: bad=1
ea=part(a['events'],'frame',F,L); eb=part(b['events'],'frame',F,L)
da=[(x['name'],x['frame'],y['frame']) for x,y in zip(ea,eb) if x['name']==y['name'] and x['frame']!=y['frame']]
if len(ea)==len(eb) and all(x['name']==y['name'] for x,y in zip(ea,eb)):
    print('inside',unit,': same names in the same order;',len(da),'events on another frame; largest shift',max([abs(z[2]-z[1]) for z in da]) if da else 0,'; first',da[:1],'last',da[-1:])
else: print('inside',unit,': the names or their order differ')
sys.exit(bad)
