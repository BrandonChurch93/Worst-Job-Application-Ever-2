import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="taper: [2.25, 0.75], forks: 1.5"
assert s.count(a)==1
open(p,'w').write(s.replace(a,"taper: [2.25, 1], forks: 1.5"))
