import json,sys,subprocess
off=json.loads(subprocess.check_output(['git','-C','/tmp/dr','show','5d9ecfe9~1:src/film-order.json']))
raw=subprocess.check_output(['git','-C','/tmp/dr','show','5d9ecfe9~1:src/film-order.json']).decode()
sw={'cutStep2':('"cutStep2": false','"cutStep2": true'),'opening':('"opening": "scroll"','"opening": "light"'),'pinballRest':('"view": "straight"','"view": "near"')}
import re
def flip(raw,key):
    i=raw.index('"%s": {'%key); j=raw.index('"on": false',i); assert j-i<40
    return raw[:j]+'"on": true'+raw[j+11:]
open('/tmp/r10/sw/off.json','w').write(raw)
for k,(a,b) in sw.items():
    assert raw.count(a)==1; open('/tmp/r10/sw/%s.json'%k,'w').write(raw.replace(a,b))
for k in ('vacuumCut','fightLong','verifyRest','powerUp'):
    open('/tmp/r10/sw/%s.json'%k,'w').write(flip(raw,k))
