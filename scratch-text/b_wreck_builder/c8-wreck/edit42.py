import re
p='src/arena/wounds/stuff.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("    thick += vec3( 0.12, 0.11, 0.1 ) * grit * isChar * smoothstep( 0.6, 0.9, a );\n    thick *= 1.0 - 0.6 * smoothstep( 0.7, 0.9, wNoise( vP * 0.5 + 31.0 ) );\n",
    "    // (By day the band is the approved picture's charred ground: one dark charcoal, not salt and pepper; the grit and the pits are calmed as the day comes back.)\n    float calm = 1.0 - 0.7 * uDay.x;\n    thick += vec3( 0.12, 0.11, 0.1 ) * grit * isChar * smoothstep( 0.6, 0.9, a ) * calm;\n    thick *= 1.0 - 0.6 * calm * smoothstep( 0.7, 0.9, wNoise( vP * 0.5 + 31.0 ) );\n")
rep("    thick *= 0.62 + 0.76 * wNoise( vP * 0.34 + 41.0 );\n","    thick *= mix( 0.92, 0.62 + 0.76 * wNoise( vP * 0.34 + 41.0 ), calm );\n")
rep("smoothstep( 0.015, 0.06, abs( plates - 0.5 ) )","smoothstep( 0.005, 0.024, abs( plates - 0.5 ) )")
rep("* 0.6 * uDay.x * ( 1.0 - smoothstep( 6.0, 64.0,","* 0.42 * uDay.x * ( 1.0 - smoothstep( 4.0, 40.0,")
open(p,'w').write(s)
