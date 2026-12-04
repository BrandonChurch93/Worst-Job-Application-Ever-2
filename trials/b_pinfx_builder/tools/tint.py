# scratch only: tint the crests of the travelling swells (never committed). tint.py on|off
import sys
p='d15/src/table/real/lights/pinfx.ts'; s=open(p).read()
a="    rgb = ramp(uClear, h) * a;\n    // Heat on the glass by the root"
b="    rgb = ramp(uClear, h) * a;\n    { float sk = step(0.0, vw); float cr = mix(step(0.97, sA * sA), step(0.97, sB * sB), sk); float par = mod(floor(ph + 0.5 * sk), 2.0); rgb = mix(rgb, mix(vec3(0.0, 1.0, 1.0), vec3(1.0, 0.0, 1.0), par) * a, cr * step(0.02, a)); } // TINT\n    // Heat on the glass by the root"
if sys.argv[1]=='on':
    assert s.count(a)==1 and 'TINT' not in s; s=s.replace(a,b)
else:
    assert s.count(b)==1; s=s.replace(b,a)
open(p,'w').write(s); print('tint',sys.argv[1])
