import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:70])
    s=s.replace(a,b)
# The spout orange, not pale yellow: its middle a hot orange, its rim a deeper one, its root no paler than its middle.
rep("        // Liquid that glows: seen through its middle it is white-yellow, toward its rim orange and then a deep red.",
    "        // Liquid that glows: seen through its middle it is a hot orange (never pale yellow, never white: a pale blade behind the arrow read\n        // as a banana, the Builder, Dec 1, film frame 9560), toward its rim a deeper orange and then a deep red.")
rep("vec3 c = mix( vec3( 0.75, 0.085, 0.008 ), vec3( 2.1, 0.6, 0.045 ), smoothstep( 0.0, 0.42, face ) );",
    "vec3 c = mix( vec3( 0.55, 0.05, 0.005 ), vec3( 1.25, 0.17, 0.014 ), smoothstep( 0.0, 0.42, face ) );")
rep("c = mix( c, vec3( 2.6, 1.9, 0.72 ), smoothstep( 0.36, 0.9, face ) * ( 1.0 - 0.55 * smoothstep( 0.45, 1.0, v ) ) );",
    "c = mix( c, vec3( 1.6, 0.34, 0.03 ), smoothstep( 0.36, 0.9, face ) * ( 1.0 - 0.55 * smoothstep( 0.45, 1.0, v ) ) );")
rep("c += vec3( 1.3, 0.95, 0.4 ) * exp( -v * 7.0 ) * vFace;", "c += vec3( 0.7, 0.2, 0.02 ) * exp( -v * 7.0 ) * vFace;")
# A thicker foot: the column wells out of its pool about twice as wide as it stood, and narrows over its lowest sixth.
rep("( 0.3 - 0.1 * v + 0.7 * pow( 1.0 - v, 5.0 ) + 1.5 * head * head )", "( 0.3 - 0.1 * v + 1.6 * pow( 1.0 - v, 9.0 ) + 1.5 * head * head )")
# The light on the floor round its foot: wider and stronger.
rep("floor: { reach: 1.15, least: 150, day: 0.34, dusk: 0.6 }", "floor: { reach: 1.6, least: 220, day: 0.34, dusk: 1.0 }")
open(p,'w').write(s)
