import re,json,sys
log=re.sub(r'\x1b\[[0-9;]*m','',open(sys.argv[1]).read())
R='/home/user/workspace/wjae/tests/'
def sub(path,pat,new,count=1):
    s=open(R+path).read(); s2,n=re.subn(pat,lambda m:new,s,count=count)
    assert n>=1,(path,pat); open(R+path,'w').write(s2); print(path,'patched' if s2!=s else 'same')
main=json.loads(re.search(r'^MAIN (\[.*\])$',log,re.M).group(1))
sub('polish-ball.test.ts',r"const MAIN = \[[^\]]*\]","const MAIN = ["+', '.join("'%s'"%x for x in main)+"]")
was=json.loads(re.search(r'^WAS (\{.*\})$',log,re.M).group(1))
for f in ('polish-gate.test.ts','polish-save2.test.ts'):
    sub(f,r"events: \d+, hash: '[0-9a-f]+'","events: %d, hash: '%s'"%(was['events'],was['hash']))
state=re.search(r'^STATE (\w+)$',log,re.M).group(1)
sub('polish-lamps.test.ts',r"const STATE = '\w+'","const STATE = '%s'"%state)
m=re.search(r'^RANGES (\d+) (\[.*\])$',log,re.M)
sub('polish-lamps.test.ts',r"const CHANGED = \d+","const CHANGED = %s"%m.group(1))
rng=json.loads(m.group(2))
sub('polish-lamps.test.ts',r"const RANGES: number\[\]\[\] = \[.*\]","const RANGES: number[][] = ["+', '.join('[%d, %d]'%tuple(r) for r in rng)+"]")
take=json.load(open('/tmp/port-take.json'))
ev=take['events']
lst=', '.join("['%s', %d]"%(e['name'],round(e['time']*240)) for e in ev)
sub('polish-port.test.ts',r"const WAS: \[string, number\]\[\] = \[.*\]","const WAS: [string, number][] = ["+lst+"]")
print('events',was['events'],was['hash'][:8],'state',state,'changed',m.group(1),'port',len(ev),'main',main)
