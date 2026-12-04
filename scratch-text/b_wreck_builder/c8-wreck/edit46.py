p='src/arena/wounds/stuff.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
a="""  col = mix( col, ( top * vec3( 0.86, 0.85, 0.83 ) * grain + ( 1.0 - top ) * ( clay * 2.2 + 0.2 ) ) * ( 0.62 + 0.4 * max( 0.0, dot( n, uKey ) ) ) * uDim, uDay.x * ( 1.0 - 0.6 * under ) );
"""
rep(a, a+"""  // (The Builder, 6:45 PM MT: the lips are broken slab edges, scorched dark toward the cut, with rubble on them.) By day whatever of the wreck stands or lies by the finishing blast's cut is scorched:
  // dark at the lip, the floor's pale from `far` px off its line.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vW.xy - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    float nearCut = 1.0 - smoothstep( ${glf(SCORCHED.near)}, ${glf(SCORCHED.far)}, distance( vW.xy, uBlast.xy + bv * bt ) + 18.0 * ( rough - 0.5 ) );
    col *= 1.0 - ${SCORCHED.dark.toFixed(2)} * nearCut * uDay.x;
  }
""")
rep("uniform vec4 uBeamAt;\nuniform vec4 uBeamWay;\nvarying vec3 vW;\nvarying vec3 vN;\nvarying vec3 vOwn;","uniform vec4 uBeamAt;\nuniform vec4 uBeamWay;\nuniform vec4 uBlast;\nvarying vec3 vW;\nvarying vec3 vN;\nvarying vec3 vOwn;")
rep("uBeamAt: now.beamAt, uBeamWay: now.beamWay, uDay: now.day, uKey: { value: key } }","uBeamAt: now.beamAt, uBeamWay: now.beamWay, uBlast: now.blast, uDay: now.day, uKey: { value: key } }")
rep("export const bandAt =","// How the day's scorch takes the wreck by the cut: full within `near` px of the blast's line, none from `far`; `dark`: the share of its light a piece loses at the lip.\nexport const SCORCHED = { near: 45, far: 150, dark: 0.72 } as const\nexport const bandAt =")
open(p,'w').write(s)
