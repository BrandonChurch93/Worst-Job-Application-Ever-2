p='src/arena/afterblast.ts'
s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a))
    s=s.replace(a,b)
rep("""    { along: 200, across: -35, tall: 420, wide: 100, wind: [200, -30] },
    { along: 150, across: 92, tall: 340, wide: 85, wind: [165, -24] },
    { along: 310, across: -40, tall: 380, wide: 95, wind: [185, -28] },
    { along: 380, across: 60, tall: 300, wide: 75, wind: [150, -20] }
""","""    { along: 200, across: -35, tall: 420, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 340, wide: 110, wind: [150, -22] },
    { along: 310, across: -40, tall: 380, wide: 125, wind: [185, -28] },
    { along: 380, across: 60, tall: 300, wide: 100, wind: [130, -18] }
""")
rep("bend: 1.7, sway: 0.16,","bend: 2.1, sway: 0.3,")
rep("haze: { from: 95, beyond: 430, half: 150, high: 3, thick: 0.1 }","haze: { from: 95, beyond: 430, half: 150, high: 3, thick: 0.05 }")
rep("vec3 core = mix( vec3( 0.2, 0.2, 0.205 ), vec3( 0.085, 0.085, 0.09 ), uRoom );","vec3 core = mix( vec3( 0.12, 0.12, 0.125 ), vec3( 0.06, 0.06, 0.065 ), uRoom );")
rep("vec3 pale = mix( vec3( 0.6, 0.605, 0.61 ), vec3( 0.27, 0.275, 0.285 ), uRoom );","vec3 pale = mix( vec3( 0.47, 0.475, 0.48 ), vec3( 0.25, 0.255, 0.265 ), uRoom );")
rep("foot * foot * ( 0.35 + 0.65 * uRoom )","foot * foot * ( 0.65 + 0.35 * uRoom )")
rep("gl_FragColor = vec4( mix( vec3( 0.40, 0.41, 0.42 ), vec3( 0.2, 0.2, 0.21 ), uRoom ), a );","gl_FragColor = vec4( mix( vec3( 0.3, 0.305, 0.31 ), vec3( 0.17, 0.17, 0.18 ), uRoom ), a );")
open(p,'w').write(s)
