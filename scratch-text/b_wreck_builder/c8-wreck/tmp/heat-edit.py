p='/tmp/stuff.new.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:60], s.count(a))
    s=s.replace(a,b)
# 1. the curve
rep("export const HEAT = { floor: 0.2, fall: 150, narrow: 1.6, fresh: [0.55, 0.9], more: 0.45, flush: [0.4, 0.045, 0.012], first: [0.76, 0.9], firstMore: 0.5, firstFlush: 0.6, firstWide: 0.1 } as const\nexport const heatAt = (f: number, gone: number): number => (f >= gone ? HEAT.floor + (1 - HEAT.floor) * Math.exp(-(f - gone) / HEAT.fall) : 1)",
"""// (The sheet critic on sheet 71b, 12:14 AM MT, December 2: the glow is going out, 1.68, 1.38, 0.69, 0.47 in 100 at 10069, 10106, 10166, 10238. \"The fall later: the heat at 0.85 or more of
// its first value to 10238 and falling after the press.\") So the fall is slow through the walk (`fall` frames to fall by e, a tenth gone 192 frames on) and quicker from the press on
// (`after` frames more, counted from the press's cue, read by name; no time of the walk is touched). Still one curve, falling on every frame, with no step.
// reach: how far from the kept ground the heat comes in whole (px); bed: the dimmer deep red that lies between the bright cells and joins the beds, from `bedFrom` of the patches'
// measure, and how near the kept ground it comes (`bedReach` px); bloom: the soft red light over a bed; wash: that light on the near sides of the slabs and shards that stand in a bed.
export const HEAT = { floor: 0.2, fall: 1438, after: 200, narrow: 1.6, fresh: [0.35, 0.9], more: 0.45, flush: [0.4, 0.045, 0.012], first: [0.62, 0.985], firstMore: 0.5, firstFlush: 0.6, firstWide: 0.1, reach: 48, bed: [0.2, 0.016, 0.005], bedFrom: [0.1, 0.36], bedReach: 30, bloom: [0.1, 0.008, 0.002], wash: [0.5, 0.045, 0.012], washFar: [70, 190] } as const
export const heatAt = (f: number, gone: number, press = Infinity): number => (f >= gone ? HEAT.floor + (1 - HEAT.floor) * Math.exp(-(f - gone) / HEAT.fall - Math.max(0, f - press) / HEAT.after) : 1)""")
# 2. ground: reach
rep("float farKept = mix( 1.0, smoothstep( 0.0, 80.0, wKeptD( vP ) ), step( 0.5, uKept ) );",
    "float farKept = mix( 1.0, smoothstep( 0.0, ${glx(HEAT.reach)}, wKeptD( vP ) ), step( 0.5, uKept ) );")
old_flush = s[s.index("      float flush = fresh * ("):s.index("      glows += vec3( ${glx(HEAT.flush[0])}")]
new_flush = old_flush.replace("float flush = fresh * ( 1.0 + ${glx(HEAT.firstFlush)} * first ) * warm * farKept * smoothstep( 0.3 - ${glx(HEAT.firstWide)} * first, 0.62 - ${glx(HEAT.firstWide)} * first, 0.6 * wNoise( vP * 0.03 + 41.0 ) + 0.4 * wNoise( vP * 0.085 + 5.0 ) )",
 "float beds = 0.6 * wNoise( vP * 0.03 + 41.0 ) + 0.4 * wNoise( vP * 0.085 + 5.0 );\n      float flush = fresh * ( 1.0 + ${glx(HEAT.firstFlush)} * first ) * warm * farKept * smoothstep( 0.3 - ${glx(HEAT.firstWide)} * first, 0.62 - ${glx(HEAT.firstWide)} * first, beds )")
assert new_flush != old_flush
rep(old_flush, new_flush)
rep("      glows += vec3( ${glx(HEAT.flush[0])}, ${glx(HEAT.flush[1])}, ${glx(HEAT.flush[2])} ) * flush;\n",
"""      glows += vec3( ${glx(HEAT.flush[0])}, ${glx(HEAT.flush[1])}, ${glx(HEAT.flush[2])} ) * flush;
      // (The sheet critic on sheet 71b: two patches with dark ground between; the embers light nothing.) Between the bright cells the crust glows a dimmer deep red, in wider patches that
      // run into one another and round the two ends of the kept ground, nearer to it than the bright cells come; dark at the cracks' lips and in its grain, never a flat fill. And over a
      // bed lies its own soft red light, with no grain: a bloom. Both fall with the heat.
      float nearKept = mix( 1.0, smoothstep( 0.0, ${glx(HEAT.bedReach)}, wKeptD( vP ) ), step( 0.5, uKept ) );
      float bed = fresh * warm * nearKept * smoothstep( ${glx(HEAT.bedFrom[0])}, ${glx(HEAT.bedFrom[1])}, beds );
      glows += vec3( ${glx(HEAT.bed[0])}, ${glx(HEAT.bed[1])}, ${glx(HEAT.bed[2])} ) * bed * ( 0.45 + 0.55 * wNoise( vP * 0.45 + 13.0 ) ) * ( 1.0 - 0.8 * bigDay ) * ( 1.0 - 0.6 * abs( litDay ) );
      glows += vec3( ${glx(HEAT.bloom[0])}, ${glx(HEAT.bloom[1])}, ${glx(HEAT.bloom[2])} ) * fresh * warm * farKept * smoothstep( 0.3, 0.7, beds );
""")
# 3. pieces: wash
rep("varying float vKept;\n${keptGlsl()}\nvoid main() {\n  // (kept.ts: a piece that lies where the join's ground is kept is the join's piece, in shape and in tone.)\n  vKept = step( 0.5, uKept ) * step( wKeptD( instanceMatrix[3].xy ), 12.0 );",
    "varying float vKept;\nvarying float vFar;\n${keptGlsl()}\nvoid main() {\n  // (kept.ts: a piece that lies where the join's ground is kept is the join's piece, in shape and in tone.)\n  vKept = step( 0.5, uKept ) * step( wKeptD( instanceMatrix[3].xy ), 12.0 );\n  // (how far it lies from the kept ground, 0 at it to 1 from HEAT.reach px: none of the beds' red light falls on a piece at the kept ground)\n  vFar = mix( 1.0, smoothstep( 12.0, 12.0 + ${glx(HEAT.reach)}, wKeptD( instanceMatrix[3].xy ) ), step( 0.5, uKept ) );")
rep("varying float vKept;\n${LAVA}\nvoid main() {\n  #include <clipping_planes_fragment>\n  float age = ( uFrame - vLife.x ) / 60.0;",
    "varying float vKept;\nvarying float vFar;\nuniform float uAfter;\n${LAVA}\nvoid main() {\n  #include <clipping_planes_fragment>\n  float age = ( uFrame - vLife.x ) / 60.0;")
rep("  // The hole's light: on the underside and low on the broken faces that look into it; none on the top.\n",
"""  // (The sheet critic on sheet 71b: \"the embers light nothing\": a red wash on the near sides of slabs and shards by a bed, falling with the heat.) Where the ground glows after the
  // finishing blast (the same beds as the ground's, by place) its red light lies on what stands in it: on the broken sides, strongest low on them, a little on the undersides, next to
  // none on the tops; within HEAT.washFar px of the blast's cut, none at the kept ground, none before the beam is gone.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vW.xy - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    float inBed = ( 1.0 - smoothstep( ${glx(HEAT.washFar[0])}, ${glx(HEAT.washFar[1])}, distance( vW.xy, uBlast.xy + bv * bt ) ) ) * smoothstep( 0.2, 0.55, 0.6 * wNoise( vW.xy * 0.03 + 41.0 ) + 0.4 * wNoise( vW.xy * 0.085 + 5.0 ) );
    float lowK = 1.0 - smoothstep( 0.0, 26.0, vW.z );
    col += vec3( ${glx(HEAT.wash[0])}, ${glx(HEAT.wash[1])}, ${glx(HEAT.wash[2])} ) * smoothstep( ${glx(HEAT.fresh[0])}, ${glx(HEAT.fresh[1])}, uHeat ) * uAfter * inBed * vFar * ( 1.0 - vKept ) * lowK * ( side * ( 0.35 + 0.65 * rough ) + 0.5 * under + 0.06 * top ) * ( clay * 4.0 + 0.25 );
  }
  // The hole's light: on the underside and low on the broken faces that look into it; none on the top.
""")
rep("uKey: { value: key }, uKept: keptNow, uDbg: now.dbg", "uKey: { value: key }, uKept: keptNow, uHeat: now.heat, uAfter: now.after, uDbg: now.dbg")
open(p,'w').write(s); print('ok')
