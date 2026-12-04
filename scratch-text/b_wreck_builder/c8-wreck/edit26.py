def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; I='src/arena/wounds/index.ts'; S='src/arena/wounds/stuff.ts'
# 1. a streaked piece that comes to rest has no `gone`: its scale was NaN in the air, so the spray of bow, chunks and wake was not drawn.
rep(I,".multiplyScalar(Math.min(1, (l.gone! - f) / FURROW.stream.fade)))\n          }",".multiplyScalar(l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1))\n          }")
# 2. narrower: one channel
rep(F,"wedge: [0.24, 0.42]","wedge: [0.16, 0.3]")
rep(F,"trough: 10, box: 18, close: 24, widen: 320,","trough: 10, box: 18, close: 24, widen: 900, low: 420,")
# 3. pale torn lips all along
rep(S,"float lipTo = mix( 0.07, 0.3 + 0.5 * tear, trough );","float lipTo = mix( 0.09 + 0.16 * tear, 0.3 + 0.5 * tear, trough );")
# 4. low small rim along the stretch the home view sees past the button
rep(F,"      const close = s.d < line[line.length - 1]!.d && i < furrowNear().length\n","      const close = s.d < line[line.length - 1]!.d && (i < furrowNear().length || s.d < furrowFar()[0]!.d + FURROW.low)\n")
# 5. smaller slabs in the stream
rep(F,"stream: { every: 2, group: 3, size: [34, 86],","stream: { every: 2, group: 3, size: [20, 50],")
rep(F,"grit: { each: 6,","grit: { each: 9,")
# 6. crumbs
rep(F,"export function furrowGlass(): Lump[] {","""// (The Builder, 2:56 and 3:08 PM MT: small debris strewn along the channel.) Crumbs of the floor at rest on the lips and the bed, a few at every step, none over `crumb.size[1]` px,
// none within `crumb.button` px of the button's outline, none where the arrow halts or at the finish place.
export function furrowCrumbs(): Lump[] {
  const C = FURROW.crumb, out: Lump[] = []
  furrow().forEach((s, i) => {
    if (s.open < 0.5) return
    for (let j = 0; j < C.each; j++) {
      const id = 7000 + i * 8 + j
      const across = (h(id, 1) * 2 - 1) * s.half * C.out, along = (h(id, 2) - 0.5) * FURROW.step
      const x = s.x + s.nx * across + s.tx * along, y = s.y + s.ny * across + s.ty * along
      const px = x + PAGE.w / 2, py = PAGE.h / 2 - y, size = span(C.size, h(id, 3) ** 1.7)
      if (slabOf(px, py) < 0 || offButton(px, py) < C.button + size / 2 || nearArrow(px, py, s.born, size / 2) || byFinish(px, py, size / 2)) continue
      out.push({ hole: -1, born: s.born + 2 + Math.round(6 * h(id, 4)), x0: s.x, y0: s.y, x, y, size, flat: 0.4 + 0.4 * h(id, 5), air: 0.25 + 0.3 * h(id, 6), high: 14 + 30 * h(id, 7), spin: 4, turn: 6.283 * h(id, 8), pale: 0.35 + 0.65 * h(id, 9), slab: slabOf(px, py) })
    }
  })
  return out
}
export function furrowGlass(): Lump[] {""")
rep(F,"  shoulder: 1.3, wob: 0.13, nose: 90,","  shoulder: 1.3, wob: 0.13, nose: 90,\n  crumb: { each: 5, size: [3, 11], out: 1.9, button: 30 },")
rep(I,"...furrowBurstLumps(), ...furrowSlag()]) rafts[l.slab]!.lumps.push(l)","...furrowBurstLumps(), ...furrowSlag(), ...furrowCrumbs()]) rafts[l.slab]!.lumps.push(l)")
rep(I,"import { FURROW, beamEnd, clearedAt, kneltAt, furrow,","import { FURROW, beamEnd, clearedAt, kneltAt, furrowCrumbs, furrow,")
