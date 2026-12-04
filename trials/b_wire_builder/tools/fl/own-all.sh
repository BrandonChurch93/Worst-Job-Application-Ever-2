cd /tmp/j16on
python3 - <<'P'
import json
off=json.load(open('/tmp/r10/sw/off-j23.json')); on=json.load(open('/tmp/r10/sw/seven-and-wait-j23.json'))
def put(d,k):
    if k in('cutStep2','opening'): d[k]=on[k]
    elif k=='pinballRest': d[k]['view']=on[k]['view']
    else: d[k]['on']=True
keys=['cutStep2','opening','pinballRest','vacuumCut','decisionWait','verifyRest','powerUp','fightLong']
sets={'off':[], 'on':keys, 'five-outside-the-boss':keys[:5], 'verifyRest-alone':['verifyRest'], 'powerUp-alone':['powerUp'], 'fightLong-alone':['fightLong'], 'three-of-the-boss':keys[5:]}
for n,ks in sets.items():
    d=json.loads(json.dumps(off))
    for k in ks: put(d,k)
    json.dump(d,open('/tmp/r10/sw/probe-%s.json'%n,'w'),indent=2)
import hashlib
print(hashlib.md5(json.dumps(json.load(open('/tmp/r10/sw/probe-on.json')),sort_keys=True).encode()).hexdigest()==hashlib.md5(json.dumps(on,sort_keys=True).encode()).hexdigest(), json.load(open('/tmp/r10/sw/probe-off.json'))==off)
P
for n in off on five-outside-the-boss verifyRest-alone powerUp-alone fightLong-alone three-of-the-boss; do cp /tmp/r10/sw/probe-$n.json src/film-order.json; echo "$n: $(node scratch-own.mjs 2>&1 | grep COUNT)"; done
cp /tmp/r10/sw/off-j23.json src/film-order.json; cmp -s src/film-order.json /tmp/r10/sw/off-j23.json; echo "restored $?"
