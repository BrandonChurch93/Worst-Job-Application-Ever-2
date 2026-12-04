import sys
p=sys.argv[1]+'/src/arena/roomlight.ts'
s=open(p).read()
a="  tallIn: [1, 54],"
assert s.count(a)==1
s=s.replace(a,"  tallIn: [60, 56],")
open(p,'w').write(s)
