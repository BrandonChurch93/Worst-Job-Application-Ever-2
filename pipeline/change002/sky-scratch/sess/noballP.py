import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="lands ? bo.landed[1] * glows :"
assert s.count(a)==1
s=s.replace(a,"lands ? bo.landed[1] * glows * (called.n === 10 ? (wayPart('B')[0] ?? 1) : 1) :")
open(p,'w').write(s)
