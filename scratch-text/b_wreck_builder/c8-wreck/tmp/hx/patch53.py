import io
p = 'src/arena/wounds/stuff.ts'
s = open(p).read()


def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:70])
    return s.replace(a, b)


i = s.index("        float veinH = pow( 0.5,")
j = s.index("        vec3 veinLit = max( vec3( 0.52, 0.15, 0.025 ) * mix( veins, veinsP, nearV )")
print('REPLACED LINES:')
print(s[i:j])
s = s[:i] + "        float veinCool = wVeinCool( vP, uFrame );\n" + s[j:]
a = "export const heatAt = "
i = s.index(a)
j = s.index("\n", i) + 1
helper = '''// The veins' cooling as glsl, for the new ground here and the kept ground (old.ts): 1 inside the cap's ring, the one curve's share from HEAT.light.veinRing[1] px off the
// button's box, eased between (the numbers agreed with the arena helper, 11:49 AM MT, December 2). frame: the file's frame.
export const veinCoolGlsl = (): string => /* glsl */ `
float wVeinCool( vec2 p, float frame ) {
  float d = length( max( abs( p - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) );
  float h = pow( 0.5, max( 0.0, clamp( ( frame - ${glf(CUE.WALK)} ) / ${glf(CUE.PRESS - CUE.WALK)}, 0.0, 1.0 ) - ${glx(HEAT.light.veinFade.from)} ) / ${glx(HEAT.light.veinFade.half)} );
  return mix( 1.0, h, smoothstep( ${glx(HEAT.light.veinRing[0])}, ${glx(HEAT.light.veinRing[1])}, d ) );
}
`
'''
s = s[:j] + helper + s[j:]
k = s.index("float taper = pow(")
m = s.rfind("${keptGlsl()}\n", 0, k)
s = s[:m] + "${keptGlsl()}\n${veinCoolGlsl()}\n" + s[m + len("${keptGlsl()}\n"):]
open(p, 'w').write(s)

p = 'src/arena/wounds/old.ts'
s = open(p).read()
s = rep(s, "import { now, slabMapNow } from './stuff'", "import { now, slabMapNow, veinCoolGlsl } from './stuff'")
a = "      c += vec3( 0.52, 0.15, 0.025 ) * veins * max( uDay.x, smoothstep( 92.0, 114.0, off ) * hotK * ( 1.0 - uDay.x ) ) * breathe;\n"
note = ("      // (ADDED, the one line of this file that is not the join's. The Builder, 11:44 AM MT, December 2: outside the ring the veins cool on the one curve of the heat, eased in\n"
        "      // over the first 20 px. Inside the cap's box and its 10 px ring wVeinCool is 1 and the line is the join's.)\n")
s = rep(s, a, note + a.replace("* breathe;", "* breathe * wVeinCool( vP, uFrame );"))
k = s.index("float veins = 0.0;")
m = s.rfind("${keptGlsl()}\n", 0, k)
s = s[:m] + "${keptGlsl()}\n${veinCoolGlsl()}\n" + s[m + len("${keptGlsl()}\n"):]
open(p, 'w').write(s)
print('OK')
