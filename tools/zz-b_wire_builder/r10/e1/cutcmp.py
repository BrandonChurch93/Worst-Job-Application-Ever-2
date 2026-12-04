import json,sys,collections
A=json.load(open(sys.argv[1])); B=json.load(open(sys.argv[2]))
a=A['list']; b=B['list']
ua={u['id']:u for u in a['units']}; ub={u['id']:u for u in b['units']}
print('film frames', a['frameCount'], b['frameCount'], 'seconds', a['seconds'], b['seconds'])
for k in ua: print('unit',k,(ua[k]['first'],ua[k]['last']),(ub[k]['first'],ub[k]['last']), 'SAME' if ua[k]==ub[k] else 'DIFFERS')
s1=ua['step1']; F,L=s1['first'],s1['last']
def part(l,key,lo,hi): return [e for e in l if lo<=e[key]<=hi]
for name,key in [('events','frame'),('lines','first')]:
    for lab,lo,hi in [('before step 1',-1,F-1),('inside step 1',F,L),('after step 1',L+1,10**9)]:
        pa=part(a[name],key,lo,hi); pb=part(b[name],key,lo,hi)
        sa=[json.dumps(e,sort_keys=True) for e in pa]; sb=[json.dumps(e,sort_keys=True) for e in pb]
        ca=collections.Counter(sa); cb=collections.Counter(sb)
        print(name,lab,'was',len(pa),'one',len(pb),'only in was',sum((ca-cb).values()),'only in one',sum((cb-ca).values()),'same order and bytes' if sa==sb else 'NOT byte equal')
print('beats differ:', [ (x['id']) for x,y in zip(a['beats'],b['beats']) if x!=y], len(a['beats']),len(b['beats']))
print('opening', a['opening']==b['opening'], 'loop', a['loop']==b['loop'], 'problems', A['problems'], B['problems'])
print('shots text equal', A['shots']==B['shots'])
# lines inside step 1
for l in part(a['lines'],'first',F,L): 
    m=[x for x in b['lines'] if x['id']==l['id']]
    print('line',l['id'],'was',l['first'],l['last'],'one',(m[0]['first'],m[0]['last']) if m else None, 'SAME' if m and m[0]==l else 'MOVES')
for l in part(b['lines'],'first',F,L):
    if not [x for x in a['lines'] if x['id']==l['id']]: print('line only in one',l['id'],l['first'],l['last'])
# beats in step1
for x,y in zip(a['beats'],b['beats']):
    if x['unit']=='step1': print('beat',x['id'],x['first'],x['last'],'event was',x.get('event') and (x['event']['name'],x['event']['frame'],x['event']['inside']),'one',y.get('event') and (y['event']['name'],y['event']['frame'],y['event']['inside']))
# events inside step1 by name
ca=collections.Counter(e['name'] for e in part(a['events'],'frame',F,L)); cb=collections.Counter(e['name'] for e in part(b['events'],'frame',F,L))
print('step 1 events by name (was/one):', {k:(ca.get(k,0),cb.get(k,0)) for k in sorted(set(ca)|set(cb))})
# where inside step 1 do the two part and meet again
ea=part(a['events'],'frame',F,L); eb=part(b['events'],'frame',F,L)
i=0
while i<min(len(ea),len(eb)) and ea[i]==eb[i]: i+=1
j=0
while j<min(len(ea),len(eb))-i and ea[-1-j]==eb[-1-j]: j+=1
print('same from the start of step 1:',i,'events, to frame',ea[i-1]['frame'] if i else None,'; first differing was',ea[i]['frame'],ea[i]['name'],'one',eb[i]['frame'],eb[i]['name'])
print('same at the end of step 1:',j,'events, from frame',ea[-j]['frame'] if j else None,'; last differing was',ea[-1-j]['frame'],ea[-1-j]['name'],'one',eb[-1-j]['frame'],eb[-1-j]['name'])
