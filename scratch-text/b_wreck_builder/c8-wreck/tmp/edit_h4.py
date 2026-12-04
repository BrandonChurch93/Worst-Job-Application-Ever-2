p='src/arena/wounds/stuff.ts'; s=open(p).read()
def rep(a,b,count=1):
    global s
    assert s.count(a)==count,(a[:80],s.count(a)); s=s.replace(a,b)
# numbers
rep("leftEdge: [14, 2], leftOff: [26, 44] } as const","leftEdge: [14, 2], leftOff: [26, 44], orange: [1.0, 0.3, 0.05], pale: [1.12, 0.62, 0.26], ring: [0.33, 0.45], heart: [0.22, 0.34], stay: 0.35, washWarm: [0.42, 0.13, 0.03], washLow: 18 } as const")
# the isles' field by name
a="float isle = smoothstep( ${glx(HEAT.isle[0])} + widen, ${glx(HEAT.isle[1])} + widen, 0.65 * wNoise( vP * 0.024 + 17.0 ) + 0.35 * wNoise( vP * 0.07 + 3.0 ) );"
rep(a,"float isleN = 0.65 * wNoise( vP * 0.024 + 17.0 ) + 0.35 * wNoise( vP * 0.07 + 3.0 );\n      float isle = smoothstep( ${glx(HEAT.isle[0])} + widen, ${glx(HEAT.isle[1])} + widen, isleN );")
a="      glows = wCap( glows, mix( 8.0, mix( ${glx(HEAT.cap)}, ${glx(HEAT.coolCap)}, coolK ), uAfter ) );"
b="""      // (The sheet critic, 2:33 AM MT, December 2, on the red plates: "flat signal-red patches with black joints: redder, not hotter. Asked: a paler orange-white heart in each, the
      // red only at its rim, a faint warm light on the stones beside." The Builder, 2:44 AM MT: "the heat needs a pale core that falls off to dull red and dark at its edges".)
      // Between the dark plates of crust each glowing patch has a heart: orange from a little inside its rim, a pale orange-white in its middle, the red left at its rim, where it
      // meets the dark plate. By the button and under it the hearts go out as the ground cools (coolK), and the pale never stands there at all (byCap): the Builder, 1:43 AM MT,
      // "Nothing near the button may be brighter than the button"; the critic on sheet 74a, "yellow only in the far beds". In the far beds it stays, fading slowly with the heat.
      float lit3 = max( glows.r, max( glows.g, glows.b ) );
      float inGlow = smoothstep( 0.06, 0.22, lit3 ) * uAfter;
      float stay = ${glx(HEAT.stay)} + ( 1.0 - ${glx(HEAT.stay)} ) * fresh;
      float ringK = ( 1.0 - smoothstep( ${glx(HEAT.ring[0])} + widen, ${glx(HEAT.ring[1])} + widen, isleN ) ) * inGlow * stay * ( 1.0 - coolK );
      float heartK = ( 1.0 - smoothstep( ${glx(HEAT.heart[0])} + widen, ${glx(HEAT.heart[1])} + widen, isleN ) ) * inGlow * stay * ( 1.0 - byCap );
      glows = mix( glows, vec3( ${glx(HEAT.orange[0])}, ${glx(HEAT.orange[1])}, ${glx(HEAT.orange[2])} ) * max( lit3, 0.75 ), 0.85 * ringK );
      glows = mix( glows, vec3( ${glx(HEAT.pale[0])}, ${glx(HEAT.pale[1])}, ${glx(HEAT.pale[2])} ), 0.9 * heartK );
"""
rep(a,b+a)
# the light on what stands beside: warmer where a heart lies, strongest at the foot of a side, a little on the tops
a="lowK = 1.0 - smoothstep( 0.0, 26.0, vW.z );"
rep(a,"lowK = 1.0 - smoothstep( 0.0, ${glx(HEAT.washLow)}, vW.z );\n    // (the same hearts as the ground's, by place: beside one the light is a warmer orange, beside a rim a dull red)\n    float heartBy = 1.0 - smoothstep( ${glx(HEAT.ring[0])}, ${glx(HEAT.ring[1])} + 0.08, 0.65 * wNoise( vW.xy * 0.024 + 17.0 ) + 0.35 * wNoise( vW.xy * 0.07 + 3.0 ) );")
a="col += vec3( ${glx(HEAT.wash[0])}, ${glx(HEAT.wash[1])}, ${glx(HEAT.wash[2])} ) * smoothstep("
rep(a,"col += mix( 0.55 * vec3( ${glx(HEAT.wash[0])}, ${glx(HEAT.wash[1])}, ${glx(HEAT.wash[2])} ), vec3( ${glx(HEAT.washWarm[0])}, ${glx(HEAT.washWarm[1])}, ${glx(HEAT.washWarm[2])} ), heartBy ) * smoothstep(")
rep("( side * ( 0.35 + 0.65 * rough ) + 0.5 * under + 0.06 * top ) * ( clay * 4.0 + 0.25 );","( side * ( 0.35 + 0.65 * rough ) + 0.5 * under + 0.12 * top ) * ( clay * 4.0 + 0.25 );")
open(p,'w').write(s)
print('h4 ok')
