p='src/arena/wounds/stuff.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
rep("lip: 62, more: 166, ragged: 13,","lip: 62, more: 150, ragged: 13,")
rep("float jointD = wCrack( vec2( along / 46.0, acr / 21.0 ) + 9.0 );","float jointD = wCrack( vec2( along / 38.0, acr / 17.0 ) + 9.0 + 0.35 * vec2( wNoise( vP * 0.05 + 3.0 ), wNoise( vP * 0.05 + 19.0 ) ) );\n      // (Only stretches of a joint glow: short broken lines in clusters, not a net.)\n      float piece = smoothstep( 0.5, 0.64, 0.6 * wNoise( vec2( along * 0.045, acr * 0.085 ) + 3.0 ) + 0.4 * wNoise( vec2( along * 0.11, acr * 0.2 ) + 41.0 ) );")
rep("streak = max( streak, 0.45 * smoothstep( 0.62, 0.8,","streak = piece * max( streak, 0.3 * smoothstep( 0.66, 0.82,")
rep("      c *= 1.0 - 0.55 * uDay.x * ( 1.0 - smoothstep( 0.02, 0.09, jointD ) ) * ( 1.0 - streak );","      c *= 1.0 - 0.4 * uDay.x * ( 1.0 - smoothstep( 0.02, 0.08, jointD ) ) * ( 1.0 - streak ) * smoothstep( 0.35, 0.6, wNoise( vP * 0.02 + 77.0 ) );")
rep("c += ( vec3( 0.5, 0.15, 0.022 ) * ( 1.0 - smoothstep( 0.035, 0.085, jointD ) ) + vec3( 0.2, 0.03, 0.006 ) * ( 1.0 - smoothstep( 0.06, 0.24, jointD ) ) )","c += ( vec3( 0.44, 0.125, 0.02 ) * ( 1.0 - smoothstep( 0.03, 0.075, jointD ) ) + vec3( 0.12, 0.018, 0.004 ) * ( 1.0 - smoothstep( 0.05, 0.2, jointD ) ) )")
rep("c += vec3( 0.8, 0.24, 0.04 ) * fleck * uDay.x","c += vec3( 0.5, 0.15, 0.025 ) * fleck * uDay.x")
open(p,'w').write(s)
