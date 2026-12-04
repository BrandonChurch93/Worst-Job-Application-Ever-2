import sys
# usage: pressr.py "<row line>" "<row line>" ...   each a full row(...) expression
p='src/boss/film/shots.ts'; s=open(p).read()
k="  row('leap-south', CUE.DOWN + 12, CUE.ARMS, { on: 'arrow', at: [620, 600], lift: 100, az: -78, el: 12, tall: 520, fov: 60, drop: 0 })\n]\n"
assert s.count(k)==1
s=s.replace(k, k[:-3]+",\n"+",\n".join('  '+r for r in sys.argv[1:])+"\n]\n")
open(p,'w').write(s)
