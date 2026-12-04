import sys
p=sys.argv[1]+'/src/boss/film/shots.ts'; s=open(p).read()
a="tall: 520, fov: 60, drop: 0 })\n]\n"
assert s.count(a)==1
s=s.replace(a,"tall: 520, fov: 60, drop: 0 }),\n  row('press-near', 10300, 10400, { on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 })\n]\n")
open(p,'w').write(s); print('nearlens applied')
