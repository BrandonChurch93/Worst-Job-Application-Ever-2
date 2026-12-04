import json,hashlib,sys
d=json.load(open(sys.argv[1])); s=json.dumps(d['list'],indent=2,ensure_ascii=False)+'\n'
m=hashlib.md5(s.encode()).hexdigest(); out=sys.argv[2].replace('MD5',m[:8]); open(out,'w').write(s)
print(out, m, len(s), 'frames', d['list']['frameCount'], 'events', len(d['list']['events']), 'lines', len(d['list']['lines']), 'problems', len(d['problems']))
