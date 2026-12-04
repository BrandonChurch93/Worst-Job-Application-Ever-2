import sys
p=sys.argv[1]+'/src/arena/roomlight.ts'
s=open(p).read()
a="    look.dome.colour[i] = DAY.dome[i]! + (ROOM.tint.dome[i]! - DAY.dome[i]!) * k\n"
assert s.count(a)==1
s=s.replace(a,a+"    if (((globalThis as { __cone?: string }).__cone ?? '').includes('key0')) look.key.colour[i] = 0\n")
open(p,'w').write(s)
