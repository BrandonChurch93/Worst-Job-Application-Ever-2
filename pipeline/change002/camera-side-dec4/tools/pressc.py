import sys
way, cut = sys.argv[1], int(sys.argv[2])
lens = sys.argv[3] if len(sys.argv) > 3 else "{ on: 'arena', at: [940, 640], lift: 30, az: -90, el: 34, tall: 254, fov: 40, drop: 0.12 }"
out = sys.argv[4] if len(sys.argv) > 4 else '300'
p='src/boss/film/shots.ts'; s=open(p).read()
k="  row('leap-south', CUE.DOWN + 12, CUE.ARMS, { on: 'arrow', at: [620, 600], lift: 100, az: -78, el: 12, tall: 520, fov: 60, drop: 0 })\n]\n"
assert s.count(k)==1
if way=='cut': add=f"  row('press', {cut}, {out}, PRESS)\n"
elif way=='hold': add=f"  row('press', {cut}, SCENE.last + 1, PRESS)\n"
else: add=f"  row('press', {cut}, 10384, PRESS),\n  row('press-out', 10384, SCENE.last + 1, PRESS, {{ ...PRESS, tall: {out} }})\n"
s=s.replace(k, k[:-3]+",\n"+add+"]\n")
a="const row = (name: string"
assert s.count(a)==1
s=s.replace(a, f"const PRESS: Lens = {lens}\n"+a)
open(p,'w').write(s)
