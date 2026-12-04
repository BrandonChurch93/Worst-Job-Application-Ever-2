import sys
p=sys.argv[1]+'/src/arena/roomlight.ts'
s=open(p).read()
a="  tallIn: [2, 30],"
assert s.count(a)==1
s=s.replace(a,"  tallIn: [1, 54],")
open(p,'w').write(s)
