def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; I='src/arena/wounds/index.ts'; S='src/arena/wounds/stuff.ts'
# --- furrow.ts: the channel runs through the button's place, flat there
rep(F,"wedge: [0.16, 0.3],","wedge: [0.24, 0.3],")
rep(F,"  trough: 10, box: 18, close: 24, widen: 900, low: 420,\n","""  trough: 10, box: 18, close: 24, widen: 900, low: 420,
  // (The Builder, 3:46 PM MT: ONE long narrow channel running THROUGH the place of the button and on beyond it.) Inside the button's keep the channel is not cut: it goes on flat, the same dark bed and torn pale lips
  // painted on the floor under the button (furrowUnder), as wide as the trough beside it. The lips do not close toward the button any more; only the depth does.
  // fill: a crater within this many px of the blast's line is laid flat by it (the Builder, 3:21 and 3:46 PM MT: the round disc with a ring above the button goes), `fillAfter` frames after the fire.
  fill: 220, fillAfter: 16,
  // (The Builder, 2:56 and 3:46 PM MT: a bright torn lip that runs ahead of the beam's head; the lip glows white-blue at the head as it travels.) The floor tears open `lead` frames before the head's front is there;
  // the lips glow from the tear back to `long` px behind the head. Not before `from` frames after the fire: in the view from behind the lip stays dark (the Builder, 3:21 PM MT, limit c).
  lipGlow: { lead: 2, long: 240, from: 16 },
""")
rep(F,"let scorched: Rut[] | null = null\n","let scorched: Rut[] | null = null\nlet under: Rut[] = []\n")
rep(F,"  ruts = []\n  scorched = []\n","  ruts = []\n  scorched = []\n  under = []\n")
rep(F,"    if (off <= 0) continue\n","    // Inside the button's keep: flat, not cut.\n    if (off <= 0) { r.k = 0; under.push(r); continue }\n")
rep(F,"      r.open = Math.sqrt(Math.min(1, into / FURROW.rise)) * Math.sqrt(Math.min(1, off / FURROW.close))\n","      r.open = Math.sqrt(Math.min(1, into / FURROW.rise))\n")
rep(F,"      r.open = Math.sqrt(Math.min(1, off / FURROW.close))\n","      r.open = 1\n")
rep(F,"export const furrowScorch = (): readonly Rut[] => { if (!scorched) lay(); return scorched! }\n","export const furrowScorch = (): readonly Rut[] => { if (!scorched) lay(); return scorched! }\n// The steps of the channel inside the button's keep, between the two stretches of the cut: no depth (k 0), drawn flat on the floor under the button.\nexport const furrowUnder = (): readonly Rut[] => { if (!ruts) lay(); return under }\n")
rep(F,"export const lipAt = (n: number, side: number): number => (furrow()[n]?.open ?? 0) * (1 + FURROW.wob * Math.sin(n * 0.83 + side * 1.7) * Math.sin(n * 0.29 + side) + 0.3 * FURROW.wob * Math.sin(n * 1.27 + side * 3))",
"export const lipOf = (s: Rut | undefined, n: number, side: number): number => (s?.open ?? 0) * (1 + FURROW.wob * Math.sin(n * 0.83 + side * 1.7) * Math.sin(n * 0.29 + side) + 0.3 * FURROW.wob * Math.sin(n * 1.27 + side * 3))\nexport const lipAt = (n: number, side: number): number => lipOf(furrow()[n], n, side)")
# --- index.ts
rep(I,"import { FURROW, beamEnd, clearedAt, kneltAt, furrowCrumbs, furrow,","import { FURROW, beamEnd, clearedAt, kneltAt, furrowCrumbs, furrowUnder, lipOf, furrow,")
rep(I,"    const at = (n: number, j: number): number => cross[j]! * lipAt(n, Math.sign(cross[j]!))\n",
"""    // The whole channel in order: the cut's steps with their own numbers, and between its two stretches the flat steps under the button.
    const nearN = furrowNear().length
    const all = [...line.map((s, n) => ({ s, n })), ...furrowUnder().map((s, j) => ({ s, n: nearN + j }))].sort((a, b) => a.s.d - b.s.d)
    const at = (o: { s: Rut; n: number }, j: number): number => cross[j]! * lipOf(o.s, o.n, Math.sign(cross[j]!))
""")
rep(I,"""      line.forEach((s, n) => {
        const wob = 1 + 0.14 * Math.sin(n * 0.7 + side) * Math.sin(n * 0.23 + 1)
        const row = [S * 0.98 * lipAt(n, side), (S + 0.34) * lipAt(n, side) * wob, (S + 0.9) * wob].map(""","""      all.forEach(({ s, n }, m) => {
        const wob = 1 + 0.14 * Math.sin(n * 0.7 + side) * Math.sin(n * 0.23 + 1)
        const row = [S * 0.98 * lipOf(s, n, side), (S + 0.34) * lipOf(s, n, side) * wob, (S + 0.9) * wob].map(""")
rep(I,"        if (last && joined(line[n - 1]!, s)) for (let k = 0; k < 2; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)","        if (last && joined(all[m - 1]!.s, s)) for (let k = 0; k < 2; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)")
rep(I,"""    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i]!, b = line[i + 1]!
      if (!joined(a, b)) continue
      for (let k = 0; k < 6; k++) {
        const u = (at(i, k) + at(i, k + 1)) / 2
""","""    for (let i = 0; i + 1 < all.length; i++) {
      const A = all[i]!, B = all[i + 1]!, a = A.s, b = B.s
      if (!joined(a, b)) continue
      for (let k = 0; k < 6; k++) {
        const u = (at(A, k) + at(A, k + 1)) / 2
""")
rep(I,"const corner = (s: Rut, j: number): number => raft.plough.add(s.x + s.nx * s.half * at(s === a ? i : i + 1, j), s.y + s.ny * s.half * at(s === a ? i : i + 1, j), -s.deep * s.k * drop[j]!, { aC: [s.x, s.y, s.half * S * 2, s.born], aD: [s.nx, s.ny, F.cool, F.kept], aAmp: [end, F.cool, F.first, s.k], aPh: [s.half * S * lipAt(s === a ? i : i + 1, -1), s.half * S * lipAt(s === a ? i : i + 1, 1), 0, 0],",
"const corner = (s: Rut, j: number): number => raft.plough.add(s.x + s.nx * s.half * at(s === a ? A : B, j), s.y + s.ny * s.half * at(s === a ? A : B, j), -s.deep * s.k * drop[j]!, { aC: [s.x, s.y, s.half * S * 2, s.born - F.lipGlow.lead], aD: [s.nx, s.ny, F.cool, F.kept], aAmp: [end, F.cool, F.first, s.k], aPh: [s.half * S * lipOf(s, (s === a ? A : B).n, -1), s.half * S * lipOf(s, (s === a ? A : B).n, 1), 0, 0],")
rep(I,"""    now.cool.value = lake.cool
    now.lava.value = (0.12 * lake.glow + 0.6 * lake.lava) * (1 - 0.9 * lake.cool)
""","""    // (The Builder, 3:46 PM MT: the wounds add no orange from the frame the video stands on, 10069.) What is left of their heat: the arena's cooling number, and nothing from the frame before the walk.
    const dark = Math.min(1, Math.max(0, (f - beamEnd()) / Math.max(1, CUE.WALK - 1 - beamEnd())))
    now.cool.value = 1 - (1 - 0.9 * lake.cool) * (1 - dark)
    now.lava.value = (0.12 * lake.glow + 0.6 * lake.lava) * (1 - now.cool.value)
    now.fill.value = FURROW.fill
    now.lipFrom.value = CUE.FIRE + FURROW.lipGlow.from
""")
rep(I,"now.flat.value.set(KEEP.kneel.x - PAGE.w / 2, PAGE.h / 2 - KEEP.kneel.y, KEEP.clear, CUE.FIRE)","now.flat.value.set(KEEP.kneel.x - PAGE.w / 2, PAGE.h / 2 - KEEP.kneel.y, KEEP.clear, CUE.FIRE)")
# --- stuff.ts
rep(S,"export const now = { cool: { value: 0 },","export const now = { cool: { value: 0 }, fill: { value: 0 }, lipFrom: { value: 1e9 },")
rep(S,"1.0 - 0.9 * uCool","1.0 - uCool",3)
rep(S,"varying float vFlat;\nuniform vec4 uFlat;\nvoid main() {","varying float vFlat;\nuniform vec4 uFlat;\nuniform vec4 uBlast;\nuniform vec2 uFill;\nvoid main() {")
rep(S,"  at.z *= 1.0 - vFlat;\n#endif","""  // (The Builder, 3:21 and 3:46 PM MT: the round disc with a ring above the button goes.) A crater within uFill.x px of the blast's line is laid flat by it too, uFill.y frames after the fire.
  vec2 way = uBlast.zw - uBlast.xy;
  float on = clamp( dot( aC.xy - uBlast.xy, way ) / max( 1.0, dot( way, way ) ), 0.0, 1.0 );
  vFlat = max( vFlat, step( distance( aC.xy, uBlast.xy + way * on ), uFill.x ) * smoothstep( 0.0, 14.0, uFrame - uFlat.w - uFill.y ) );
  at.z *= 1.0 - vFlat;
#endif""")
rep(S,"uBlastK: now.blastK, uBeam: now.beam, uFlat: now.flat, uCool: now.cool },","uBlastK: now.blastK, uBeam: now.beam, uFlat: now.flat, uCool: now.cool, uFill: now.fill, uLipFrom: now.lipFrom, uBeamAt: now.beamAt, uBeamWay: now.beamWay, uLipLong: { value: FURROW_LIP_LONG } },")
rep(S,"uniform float uBeam;\nuniform vec4 uBlast;\nuniform vec3 uBlastK;\nfloat wQuench","uniform float uBeam;\nuniform vec4 uBlast;\nuniform vec3 uBlastK;\nuniform vec4 uBeamAt;\nuniform vec4 uBeamWay;\nuniform float uLipFrom;\nuniform float uLipLong;\nfloat wQuench")
rep(S,"  vec3 col = mix( wall, floorCol, bed );\n","""  vec3 col = mix( wall, floorCol, bed );
#ifdef FURROW
  // (The Builder, 2:56 and 3:46 PM MT: the lip glows white-blue at the head of the beam as it travels, and runs ahead of it.) From the tear in front of the head back to uLipLong px behind it, on the torn lip only,
  // in pieces as the lip is torn; never one flat white (no white-outs).
  float behind = uBeamAt.w - dot( vX - uBeamAt.xy, uBeamWay.xy );
  float headK = uBeam * step( uLipFrom, uFrame ) * ( 1.0 - smoothstep( 0.0, uLipLong, behind ) );
  col += vec3( 0.5, 0.78, 1.3 ) * headK * ( 1.0 - smoothstep( lipTo, lipTo * 2.2 + 0.12, vS.x ) ) * ( 0.45 + 0.9 * tear );
#endif
""")
