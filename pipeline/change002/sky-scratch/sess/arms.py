import sys
t=sys.argv[1]; after=sys.argv[2]
p=t+'/src/arena/beyond.ts'; s=open(p).read()
a="      { cue: 'ARMS', after: 0, big: false, to: [[598, 438], 'pillar.1', 'gun.0', [745, 805]] },"
assert s.count(a)==1
open(p,'w').write(s.replace(a,a.replace('after: 0','after: '+after))); print('arms strike after',after)
