import sys, subprocess
laz,lel,naz,nel,baz,be1,be2=sys.argv[1:8]
r=subprocess.run(['git','apply','/tmp/k1/lying-place-draft2.patch']); assert r.returncode==0
p='src/pages/step4/script.ts'; s=open(p).read()
a="[at(8250), 256, 384, 'line'], [at(8689), 256, 384]"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"[at(8250), 200, 458, 'line'], [at(8689), 200, 458]"))
p='src/boss/film/shots.ts'; s=open(p).read()
def sub(old,new):
    global s
    assert s.count(old)==1, old; s=s.replace(old,new)
sub("row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 270, fov: 55, drop: 0.05 })", f"row('lies', CUE.CRAWL, 8357, {{ on: 'arrow', lift: 30, az: {laz}, el: {lel}, tall: 300, fov: 55, drop: 0.05 }}, {{ on: 'arrow', lift: 30, az: {laz}, el: {lel}, tall: 270, fov: 55, drop: 0.05 }})")
sub("row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 170, fov: 45, drop: 0.05, open: 0.15 }, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 150, fov: 45, drop: 0.05, open: 0.15 })", f"row('lies-near', 8357, CUE.HOLD, {{ on: 'arrow', lift: 14, az: {naz}, el: {nel}, tall: 170, fov: 45, drop: 0.05, open: 0.15 }}, {{ on: 'arrow', lift: 14, az: {naz}, el: {nel}, tall: 150, fov: 45, drop: 0.05, open: 0.15 }})")
sub("row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT)", f"row('beaten', CUE.HOLD, CUE.TURN, {{ ...BEATEN, az: {baz}, el: {be1} }}, {{ ...TIGHT, az: {baz}, el: {be2} }})")
sub("row('turn', CUE.TURN, STANDS, TIGHT, MED)", f"row('turn', CUE.TURN, STANDS, {{ ...TIGHT, az: {baz}, el: {be2} }}, MED)")
open(p,'w').write(s)
