import re
p='src/arena/lava/fire.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70])
    s=s.replace(a,b)
# numbers
rep("torn: [0.5, 0.95] as readonly [number, number], near: [0.3, 0.36] as readonly [number, number] }",
    "torn: [0.3, 0.62] as readonly [number, number], near: [0.8, 0.9] as readonly [number, number] }")
rep("""    // a puff's rim (low, high).
""","""    // a puff's rim (low, high): it pushes the outline about and never reaches the square the puff is drawn on, whose edge would stand in
    // the picture as a ruled line (the sheet critic, sheet 63: "a block of orange and cream RECTANGLES"; they were the puffs' own squares).
    // `near`: a flame whose root stands nearer the lens than this share of the way to the ring's middle is not drawn, whole from the
    // second on (the sheet critic, sheet 63: "No flame or puff nearer the lens than about the boss's front leg").
""")
# vertex: size a fifth larger (the shape is drawn a fifth smaller inside its square), near rule by depth
rep("float size = wide * 0.5 * ( 0.1 + 0.9 * prof + 0.45 * smoke )","float size = wide * 0.6 * ( 0.1 + 0.9 * prof + 0.45 * smoke )")
old=s[s.index("        // A flame that stands close before the lens would fill the picture as a blurred sheet"):s.index("        vPuff = vec4( h, r1, smoke, id );")]
new="""        // A flame close before the lens fills the picture as a sheet: one whose root stands nearer than a share of the way to the
        // ring's middle is not drawn at all (under a lens that looks from above every root is as far as the middle, and all stand).
        float rootFar = - ( own * vec4( 0.0, 0.0, 0.0, 1.0 ) ).z, midFar = - ( modelViewMatrix * vec4( ${wx(FIRE.ring.x).toFixed(1)}, ${wy(FIRE.ring.y).toFixed(1)}, 0.0, 1.0 ) ).z;
        vOwn.r = projectionMatrix[ 3 ][ 3 ] == 0.0 ? smoothstep( ${P.near[0].toFixed(2)}, ${P.near[1].toFixed(2)}, rootFar / max( midFar, 1.0 ) ) : 1.0;
"""
s=s.replace(old,new)
# fragment
old=s[s.index("        float fine = lavaFbm( vec2( x * 2.6 + seed, y * 1.9 - uTime * 3.4 + seed * 1.3 ) );"):s.index("        if ( a < 0.01 ) discard;")]
new="""        float fine = lavaFbm( vec2( x * 2.6 + seed, y * 1.9 - uTime * 3.4 + seed * 1.3 ) );
        float thin = lavaFbm( vec2( x * 7.0 + seed * 2.1, y * 4.0 - uTime * 5.2 ) );
        float push = lavaFbm( vec2( x * 2.2 - seed * 1.7, y * 2.4 - uTime * 2.9 + 31.0 ) );
        // The noise pushes the outline about (the middle stays whole: a body), and only near the top it also eats holes: loose licks.
        float torn = mix( ${P.torn[0].toFixed(2)}, ${P.torn[1].toFixed(2)}, h );
        vec2 at = vec2( x, y ) + ( vec2( fine, push ) - 0.5 ) * torn;
        float belly = 0.8 * ( 1.0 - 0.55 * smoothstep( -0.7, 1.0, at.y ) );
        float d = length( vec2( at.x / belly, at.y * 0.96 + 0.08 ) ) + ( thin - 0.5 ) * ( 0.16 + 0.5 * smoothstep( 0.4, 0.9, h ) );
        // Nothing is drawn at the square's own edge: the shape ends inside a circle in it.
        float inSquare = 1.0 - smoothstep( 0.8, 0.98, length( vec2( x, y ) ) );
        float a = ( 1.0 - smoothstep( mix( 0.6, 0.42, h ), mix( 0.74, 0.7, h ), d ) ) * inSquare * vOwn.r * ( 1.0 - smoothstep( 0.9, 1.0, h ) );
"""
s=s.replace(old,new)
rep("mix( 1.0, 0.45 + 1.0 * smoothstep( 0.3, 0.65, strand ), smoothstep( 0.1, 0.4, h ) )","mix( 1.0, 0.3 + 1.2 * smoothstep( 0.34, 0.62, strand ), smoothstep( 0.1, 0.4, h ) )")
rep("( 1.0 - 0.8 * clamp( d, 0.0, 1.0 ) * clamp( d, 0.0, 1.0 ) )","( 1.0 - 1.6 * clamp( d, 0.0, 0.75 ) * clamp( d, 0.0, 0.75 ) )")
rep("( 1.0 - smoothstep( 0.2, 0.6, d ) ) );","( 1.0 - smoothstep( 0.15, 0.45, d ) ) );")
# pose: a puff flame is whole or not there; burn makes it short, not thin
rep("flames.setColorAt(g.id, tint.setRGB(Math.min(1, 0.35 + burn), hash(seed, g.id, 43), 0))","flames.setColorAt(g.id, tint.setRGB(puffs ? 1 : Math.min(1, 0.35 + burn), hash(seed, g.id, 43), 0))")
open(p,'w').write(s)
