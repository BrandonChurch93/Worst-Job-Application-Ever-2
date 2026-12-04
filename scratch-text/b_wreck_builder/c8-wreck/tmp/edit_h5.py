p='src/arena/wounds/stuff.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
rep("stay: 0.35, washWarm: [0.42, 0.13, 0.03], washLow: 18 } as const","stay: 0.35, washWarm: [0.42, 0.13, 0.03], washLow: 18, core: 0.28, rim: 0.24, spill: [0.2, 0.045, 0.012] } as const")
rep("coolCap: 0.5,","coolCap: 0.45,")
a0=s.index("      float lit3 = max( glows.r, max( glows.g, glows.b ) );")
a1=s.index("      glows = wCap( glows, mix( 8.0, mix( ${glx(HEAT.cap)}, ${glx(HEAT.coolCap)}, coolK ), uAfter ) );")
a1e=a1+len("      glows = wCap( glows, mix( 8.0, mix( ${glx(HEAT.cap)}, ${glx(HEAT.coolCap)}, coolK ), uAfter ) );")
new='''      // (MEASURED on draw h4 at 10250: the lower bed one flat fill, level (189, 66, 42) from edge to edge, with dark blots on it. The cause: every cell reached the lens's cap and
      // was cut off at it, so all stood at one level.) So the cap itself falls off inside each patch: whole in its heart, HEAT.rim of that where it meets the dark plate, with
      // the crust's grain in it. A patch is brightest in its middle and goes dull red and then dark toward its edge, however hot it is.
      float core = 1.0 - smoothstep( ${glx(HEAT.core)} + widen, ${glx(HEAT.isle[0])} + widen, isleN );
      float capHere = mix( ${glx(HEAT.cap)}, ${glx(HEAT.coolCap)}, coolK ) * mix( ${glx(HEAT.rim)}, 1.0, core * core ) * ( 0.8 + 0.2 * wNoise( vP * 0.45 + 13.0 ) );
      glows = wCap( glows, mix( 8.0, capHere, uAfter ) );
      float lit3 = max( glows.r, max( glows.g, glows.b ) );
      float inGlow = smoothstep( 0.06, 0.22, lit3 ) * uAfter;
      float stay = ${glx(HEAT.stay)} + ( 1.0 - ${glx(HEAT.stay)} ) * fresh;
      float ringK = ( 1.0 - smoothstep( ${glx(HEAT.ring[0])} + widen, ${glx(HEAT.ring[1])} + widen, isleN ) ) * inGlow * stay * ( 1.0 - max( coolK, 0.7 * byCap ) );
      float heartK = ( 1.0 - smoothstep( ${glx(HEAT.heart[0])} + widen, ${glx(HEAT.heart[1])} + widen, isleN ) ) * inGlow * stay * ( 1.0 - byCap );
      glows = mix( glows, vec3( ${glx(HEAT.orange[0])}, ${glx(HEAT.orange[1])}, ${glx(HEAT.orange[2])} ) * max( lit3, 0.8 ), 0.85 * ringK );
      glows = mix( glows, vec3( ${glx(HEAT.pale[0])}, ${glx(HEAT.pale[1])}, ${glx(HEAT.pale[2])} ), 0.9 * heartK );
      // (The critic: "a faint warm light on the stones beside"; the Builder: "it should light what lies beside it".) The dark plates' edges toward a glowing patch take its light:
      // a dull warm rim a few px wide on the crust, strongest while the ground is fresh, less by the button as it cools.
      float bedM = smoothstep( 0.3, 0.62, beds ) * warm * farKept * bitten * farEnd * smoothstep( ${glx(HEAT.off[0])}, ${glx(HEAT.off[1])}, dBox ) * uAfter;
      float spill = smoothstep( ${glx(HEAT.isle[0])} + widen, ${glx(HEAT.isle[0])} + widen + 0.05, isleN ) * ( 1.0 - smoothstep( ${glx(HEAT.isle[0])} + widen + 0.05, ${glx(HEAT.isle[1])} + widen + 0.1, isleN ) );
      glows += vec3( ${glx(HEAT.spill[0])}, ${glx(HEAT.spill[1])}, ${glx(HEAT.spill[2])} ) * spill * bedM * ( 0.3 + 0.7 * fresh ) * ( 1.0 - 0.6 * coolK ) * ( 0.6 + 0.4 * wNoise( vP * 0.45 + 13.0 ) );
      glows = wCap( glows, mix( 8.0, ${glx(HEAT.cap)}, uAfter ) );'''
s=s[:a0]+new+s[a1e:]
open(p,'w').write(s); print('h5 ok')
p='src/arena/wounds/smoke.ts'; s=open(p).read()
rep("dense: 0.8, fade: 1.2,","dense: 0.9, fade: 0.7,")
rep("thin: [0.4, 1]","thin: [0.5, 1]")
rep("out: 150, rim: 60, words: 20, walk: 60, cold: 0.55,","out: 150, rim: 60, words: 20, walk: 60, cold: 0.7,")
rep("* ( 1.0 - smoothstep( 0.3, 1.0, dd ) ) * ( 1.0 - ${glf(SMOKE.mottle)} * n2 )","* ( 1.0 - smoothstep( 0.45, 1.0, dd ) ) * ( 1.0 - ${glf(SMOKE.mottle)} * n2 )")
open(p,'w').write(s); print('smoke ok')
