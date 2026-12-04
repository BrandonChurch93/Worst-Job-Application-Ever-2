def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; I='src/arena/wounds/index.ts'; S='src/arena/wounds/stuff.ts'
# --- the wave of plates along both lips
rep(F,"wake: { size: [16, 48], out: [50, 250], high: [90, 250], air: [0.5, 1.0], late: 3, skip: 0.2 },","""// (The Builder, 3:46 PM MT: plates of the floor thrown up and outward along BOTH lips in a wave that follows the head of the beam: many pieces of many sizes, not one slab.) `each` from each lip at each step,
  // most of them small and a few large; they stay low enough to be lit by the beam.
  wake: { each: 2, size: [9, 66], out: [50, 250], high: [45, 190], air: [0.45, 0.95], late: 3, skip: 0.12 },""")
rep(F,"""      const id = 5000 + i * 2 + (side > 0 ? 1 : 0)
      if (h(id, 90) < W.skip || s.open < 0.6) continue
      const lip = s.half * FURROW.shoulder * lipAt(i, side)
      const l = thrown(id, { x: s.x + side * s.nx * lip, y: s.y + side * s.ny * lip }, s, side, s.born + Math.round(W.late * h(id, 91)), span(W.size, h(id, 92)), s.half * (FURROW.shoulder - 1) + span(W.out, h(id, 93) ** 1.5), span(W.high, h(id, 94)), span(W.air, h(id, 95)), 0.2 + 0.18 * h(id, 96), 0.45 + 0.55 * h(id, 97), false)
      if (l) out.push({ ...l, streak: 1.6 })
""","""      for (let e = 0; e < W.each; e++) {
        const id = 5000 + i * 2 + (side > 0 ? 1 : 0) + e * 4000
        if (h(id, 90) < W.skip || s.open < 0.6) continue
        const lip = s.half * FURROW.shoulder * lipAt(i, side)
        const l = thrown(id, { x: s.x + side * s.nx * lip, y: s.y + side * s.ny * lip }, s, side, s.born + Math.round(W.late * h(id, 91)), span(W.size, h(id, 92) ** 1.9), s.half * (FURROW.shoulder - 1) + span(W.out, h(id, 93) ** 1.5), span(W.high, h(id, 94)), span(W.air, h(id, 95)), 0.14 + 0.16 * h(id, 96), 0.45 + 0.55 * h(id, 97), false)
        if (l) out.push({ ...l, streak: 1.6 })
      }
""")
rep(F,"bow: { frames: 12, reach: 280, near: 30, forward: 260, count: 72, streak: 2, size: [10, 36],","bow: { frames: 12, reach: 280, near: 30, forward: 260, count: 72, streak: 2, size: [10, 54],")
rep(F,"span(B.size, h(j, 40)), span(B.out, h(j, 41))","span(B.size, h(j, 40) ** 1.7), span(B.out, h(j, 41))")
rep(F,"span(B.size, h(j, 48)) * 0.8,","span(B.size, h(j, 48) ** 1.7) * 0.8,")
rep(F,"chunk: { every: [3, 5], group: 7, size: [10, 38],","chunk: { every: [3, 5], group: 7, size: [10, 56],")
# the beam's own half width at the floor, for the lip at its skin
rep(F,"born: number; k: number; open: number }","born: number; k: number; open: number; beam: number }")
rep(F,"deep: deep * FURROW.dig, born, k: 1, open: 1 }","deep: deep * FURROW.dig, born, k: 1, open: 1, beam: half + (hi - lo) / 2 }")
rep(F,"lipGlow: { lead: 2, long: 240, from: 16 },","lipGlow: { lead: 2, long: 240, from: 16, cool: 0.14, kept: 0.4, miss: 0.2, wide: [5, 16], off: [0.92, 1.1] },")
rep(F,"the lips glow from the tear back to `long` px behind the head.","the lips glow from the tear back to `long` px behind the head.\n  // The lip the lenses see is the one at the beam's skin, where the tube meets the floor (the trough's own lips lie under the beam's body): short torn pieces of white-blue light on the floor on both sides,\n  // each lit `lead` frames before the head is there, down to `kept` of its light in `cool` seconds, and out with the beam. miss: the share of places with none; wide: px; off: where, as shares of the beam's half width.")
# --- index.ts: plates in the air, the lip's light
rep(I,"q.setFromUnitVectors(ALONG, way.divideScalar(go)), sc.set(l.size + go * l.streak, l.size * 0.6, l.size * Math.max(l.flat, 0.4) * 0.8)","q.setFromUnitVectors(ALONG, way.divideScalar(go)).multiply(roll.setFromAxisAngle(ALONG, at.turn)), sc.set(l.size + go * l.streak, l.size * 0.8, l.size * Math.max(l.flat, 0.16))")
rep(I,"    for (const w of furrowPlates()) rafts[w.slab]!.wedges.push(w)\n","""    // The torn lip at the beam's skin, white-blue, running with the head (FURROW.lipGlow). None under the button.
    {
      const G = F.lipGlow
      line.forEach((s, n) => {
        for (const side of [-1, 1]) {
          const id = n * 2 + (side > 0 ? 1 : 0)
          if (h(id, 1, 540) < G.miss) continue
          const off = s.beam * (G.off[0] + (G.off[1] - G.off[0]) * h(id, 2, 540)), long = F.step * (0.8 + 1.3 * h(id, 3, 540)), w = G.wide[0] + (G.wide[1] - G.wide[0]) * h(id, 4, 540) ** 2
          const cx = s.x + side * s.nx * off, cy = s.y + side * s.ny * off, skew = 7 * (h(id, 5, 540) - 0.5)
          band(glow, [-0.5, -0.15, 0.2, 0.5].map((t, k) => ({ x: cx + s.tx * long * t + side * s.nx * skew * t * 2, y: cy + s.ty * long * t + side * s.ny * skew * t * 2, w: w * [0.3, 1, 0.8, 0.25][k]! })), 0.5, 1, [0.5, 0.78, 2, 0.95], [s.born - G.lead, G.cool, 2, G.kept], true)
        }
      })
    }
    for (const w of furrowPlates()) rafts[w.slab]!.wedges.push(w)
""")
# --- stuff.ts
rep(S,"  gl_FragColor = vec4( wLava( 0.3 + 0.5 * heat ) * heat * vCol.a * onSlab","  // (A glow whose blue is over 1.5 is the finishing beam's own light on the torn lip: white-blue, while the beam burns, not before uLipFrom.)\n  vec3 light = vCol.b > 1.5 ? vec3( 0.5, 0.78, 1.3 ) * uBeam * step( uLipFrom, uFrame ) : wLava( 0.3 + 0.5 * heat );\n  gl_FragColor = vec4( light * heat * vCol.a * onSlab")
rep(S,"uniform float uBurntAt;\nuniform float uCool;\nvarying vec4 vCol;","uniform float uBurntAt;\nuniform float uCool;\nuniform float uBeam;\nuniform float uLipFrom;\nvarying vec4 vCol;")
rep(S,"uBlast: now.blast, uBlastK: now.blastK, uCool: now.cool }, vertexShader: MARK_VERTEX","uBlast: now.blast, uBlastK: now.blastK, uCool: now.cool, uBeam: now.beam, uLipFrom: now.lipFrom }, vertexShader: MARK_VERTEX")
rep(S,"col += ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.1 + 2.6 * facing )","col += ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.55 + 2.4 * facing )")
