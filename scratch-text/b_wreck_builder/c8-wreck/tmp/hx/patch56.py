def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:90])
    return s.replace(a, b)
p = 'src/arena/wounds/stuff.ts'
s = open(p).read()
a = "        float outK = 1.0;\n${HEAT.light.out.map((o) => `        { vec2 po = ( vP - vec2( ${glx(o[0])}, ${glx(o[1])} ) ) / vec2( ${glx(o[2])}, ${glx(o[3])} ); outK *= 1.0 - smoothstep( 0.2, 0.6, exp( -dot( po, po ) ) ); }`).join('\\n')}\n        lightM *= footK * outK;\n"
s = rep(s, a, "        lightM *= footK * wLightOut( vP );\n")
a = "float wVeinCool( vec2 p, float frame ) {"
s = rep(s, a, "// Where no light of the walk may lie (HEAT.light.out: the flat tops of unbroken ground): 0 there, 1 away from it.\nfloat wLightOut( vec2 p ) {\n  float k = 1.0;\n${HEAT.light.out.map((o) => `  { vec2 po = ( p - vec2( ${glx(o[0])}, ${glx(o[1])} ) ) / vec2( ${glx(o[2])}, ${glx(o[3])} ); k *= 1.0 - smoothstep( 0.2, 0.6, exp( -dot( po, po ) ) ); }`).join('\\n')}\n  return k;\n}\n" + a)
a = "        c += veinLit;\n"
s = rep(s, a, "        // (The sheet critic, 12:33 PM MT, December 2: a red soft stain with a pale crack on the flat grey band in the east, paint on a top.) No vein is lit on those tops either.\n        veinLit *= mix( 1.0, wLightOut( vP ), uAfter );\n" + a)
s = rep(s, 'December 2: \\\\"the bed must crust over in pieces (dark islands that grow), not cross-fade\\\\".)', 'December 2: \\"the bed must crust over in pieces (dark islands that grow), not cross-fade\\".)')
open(p, 'w').write(s)
print('OK')
