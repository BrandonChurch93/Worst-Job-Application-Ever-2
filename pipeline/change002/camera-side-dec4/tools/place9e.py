import sys, subprocess
r=subprocess.run(['git','apply','/tmp/k1/lying-place-draft2.patch']); assert r.returncode==0
p='src/pages/step4/script.ts'; s=open(p).read()
a="[at(8250), 256, 384, 'line'], [at(8689), 256, 384]"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"[at(8250), 200, 458, 'line'], [at(8689), 200, 458]"))
p='src/boss/film/shots.ts'; s=open(p).read()
def sub(old,new):
    global s
    assert s.count(old)==1, old; s=s.replace(old,new)
sub("row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 270, fov: 55, drop: 0.05 })", "row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -180, el: 14, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -180, el: 14, tall: 270, fov: 55, drop: 0.05 })")
sub("row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 170, fov: 45, drop: 0.05, open: 0.15 }, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 150, fov: 45, drop: 0.05, open: 0.15 })", "row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -55, el: 34, tall: 170, fov: 45, drop: 0.05, open: 0.15 }, { on: 'arrow', lift: 14, az: -55, el: 34, tall: 150, fov: 45, drop: 0.05, open: 0.15 })")
sub("row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT)", "row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: -180 }, { ...TIGHT, az: -180 })")
sub("row('turn', CUE.TURN, STANDS, TIGHT, MED)", "row('turn', CUE.TURN, STANDS, { on: 'arrow', lift: 20, az: -120, el: 44, tall: 200, fov: 46, drop: 0.08 }, MED)")
open(p,'w').write(s)
