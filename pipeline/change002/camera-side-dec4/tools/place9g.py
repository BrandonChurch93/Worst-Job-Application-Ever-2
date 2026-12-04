import sys, subprocess
X,Y=sys.argv[1],sys.argv[2]
r=subprocess.run(['git','apply','/tmp/k1/lying-place-draft2.patch']); assert r.returncode==0
p='src/cursor/act/pain.ts'; s=open(p).read(); a="stop: [200, 458] as const, stood"; assert s.count(a)==1; open(p,'w').write(s.replace(a,f"stop: [{X}, {Y}] as const, stood"))
p='src/pages/step4/script.ts'; s=open(p).read()
a="[at(8250), 256, 384, 'line'], [at(8689), 256, 384]"; assert s.count(a)==1
open(p,'w').write(s.replace(a,f"[at(8250), {X}, {Y}, 'line'], [at(8689), {X}, {Y}]"))
p='src/boss/film/shots.ts'; s=open(p).read()
def sub(old,new):
    global s
    assert s.count(old)==1, old; s=s.replace(old,new)
sub("row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 270, fov: 55, drop: 0.05 })", "row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -55, el: 10, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -55, el: 10, tall: 270, fov: 55, drop: 0.05 })")
sub("row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 170, fov: 45, drop: 0.05, open: 0.15 }, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 150, fov: 45, drop: 0.05, open: 0.15 })", "row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -50, el: 34, tall: 170, fov: 45, drop: 0.05, open: 0.15 }, { on: 'arrow', lift: 14, az: -50, el: 34, tall: 150, fov: 45, drop: 0.05, open: 0.15 })")
sub("row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT)", "row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: -180, open: 0.35 }, { ...BEATEN, az: -180, el: 18, tall: 104, open: 0.35 })")
sub("row('turn', CUE.TURN, STANDS, TIGHT, MED)", "row('turn', CUE.TURN, STANDS, { on: 'arrow', lift: 20, az: -120, el: 44, tall: 200, fov: 46, drop: 0.08 }, { on: 'arrow', lift: 40, az: -140, el: 32, tall: 260, fov: 46, drop: 0.08 })")
sub("row('rise', STANDS, 8733, MED, POW)", "row('rise', STANDS, 8733, { on: 'arrow', lift: 40, az: -140, el: 32, tall: 260, fov: 46, drop: 0.08 }, POW)")
open(p,'w').write(s)
