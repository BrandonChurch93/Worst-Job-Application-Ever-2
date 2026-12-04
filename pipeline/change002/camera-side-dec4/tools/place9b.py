import sys, subprocess
laz,lel,naz,nel,baz,be1,be2=sys.argv[1:8]
x,y=200,458
r=subprocess.run(['git','apply','/tmp/k1/lying-place-draft2.patch']); assert r.returncode==0
p='src/boss/film/shots.ts'; s=open(p).read()
AT=f"at: [{x}, {y}], "
def sub(old,new):
    global s
    assert s.count(old)==1, old; s=s.replace(old,new)
sub("row('hit2', SLAMMED + 23, CUE.CRAWL, { on: 'arrow', lift: 10, az: -60, el: 55, tall: 260, fov: 38, drop: 0 }, { on: 'arrow', lift: 10, az: -60, el: 55, tall: 230, fov: 38, drop: 0 })", f"row('hit2', SLAMMED + 23, CUE.CRAWL, {{ on: 'arrow', {AT}lift: 10, az: -60, el: 55, tall: 260, fov: 38, drop: 0 }}, {{ on: 'arrow', {AT}lift: 10, az: -60, el: 55, tall: 230, fov: 38, drop: 0 }})")
sub("row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 270, fov: 55, drop: 0.05 })", f"row('lies', CUE.CRAWL, 8357, {{ on: 'arrow', {AT}lift: 30, az: {laz}, el: {lel}, tall: 300, fov: 55, drop: 0.05 }}, {{ on: 'arrow', {AT}lift: 30, az: {laz}, el: {lel}, tall: 270, fov: 55, drop: 0.05 }})")
sub("row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 170, fov: 45, drop: 0.05, open: 0.15 }, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 150, fov: 45, drop: 0.05, open: 0.15 })", f"row('lies-near', 8357, CUE.HOLD, {{ on: 'arrow', {AT}lift: 14, az: {naz}, el: {nel}, tall: 170, fov: 45, drop: 0.05, open: 0.15 }}, {{ on: 'arrow', {AT}lift: 14, az: {naz}, el: {nel}, tall: 150, fov: 45, drop: 0.05, open: 0.15 }})")
sub("row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT)", f"row('beaten', CUE.HOLD, CUE.TURN, {{ ...BEATEN, {AT}az: {baz}, el: {be1} }}, {{ ...TIGHT, {AT}az: {baz}, el: {be2} }})")
sub("row('turn', CUE.TURN, STANDS, TIGHT, MED)", f"row('turn', CUE.TURN, STANDS, {{ ...TIGHT, {AT}az: {baz}, el: {be2} }}, MED)")
k="export const ROWS: readonly Row[] = [\n"
s=s.replace(k, k+f"  row('zz-top', 8401, 8402, {{ on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 }}),\n  row('zz-top2', 8621, 8622, {{ on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 }}),\n")
open(p,'w').write(s)
