import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="{ cue: 'FALL', after: 0, big: true,"
assert s.count(a)==1
open(p,'w').write(s.replace(a,"{ cue: 'FALL', after: 4, big: true,"))
