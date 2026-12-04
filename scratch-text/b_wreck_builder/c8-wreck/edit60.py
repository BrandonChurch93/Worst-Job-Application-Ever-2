import re
def patch(path, pairs):
    s=open(path).read()
    for old,new,cnt in pairs:
        assert s.count(old)==cnt,(path,old[:80],s.count(old))
        s=s.replace(old,new)
    open(path,'w').write(s)
F='../wreck-wt/src/arena/wounds/furrow.ts'
patch(F,[
 ("barrel: { x: 1260, y: 400, yaw: -0.35, long: 220, half: 30 } },",
  "barrel: { x: 1260, y: 400, yaw: -0.35, long: 220, half: 30 },\n    // (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.) `each`: pieces round one slab; `size`: px, three sizes; `ends`: the share lying at the slab's two ends, the others under its raised edge;\n    // `out`: px a piece lies inward of the raised edge's foot; `beside`: px beyond an end.\n    rubble: { each: [5, 9], size: [9, 34], ends: 0.35, out: [-10, 26], beside: [4, 22] } },",1),
 ("  const B = L.barrel, first: { side: number; d: number; wide: number; reach: number }[] = []\n  // (Page px, y down: the barrel lies from about (1053, 475) to (1467, 325), as the film shows it at 10250.)\n  const offBarrel = (px: number, py: number): number => {\n    const vx = Math.cos(B.yaw), vy = Math.sin(B.yaw), t = Math.max(-B.long, Math.min(B.long, (px - B.x) * vx + (py - B.y) * vy))\n    return Math.hypot(px - B.x - vx * t, py - B.y - vy * t) - B.half\n  }\n",
  "  const first: { side: number; d: number; wide: number; reach: number }[] = []\n",1),
 ("export const LIP_MARK = 0.5\n",
  "export const LIP_MARK = 0.5\n// How far a place of the page lies from the box the boss's barrel lies in at the end (page px, y down: the barrel lies from about (1053, 475) to (1467, 325), as the film shows it at 10250).\nexport function offBarrel(px: number, py: number): number {\n  const B = FURROW.lift.barrel, vx = Math.cos(B.yaw), vy = Math.sin(B.yaw), t = Math.max(-B.long, Math.min(B.long, (px - B.x) * vx + (py - B.y) * vy))\n  return Math.hypot(px - B.x - vx * t, py - B.y - vy * t) - B.half\n}\n",1),
 ("// (The Builder, 2:56 and 3:08 PM MT: small debris strewn along the channel.) Crumbs of the floor at rest on the lips and the bed",
  """// (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.) Broken pieces of the floor at rest round each torn-up slab: most under its raised edge, where it broke off the floor,
// the others at its two ends. Three sizes, the large ones few. Each falls as its slab tips and goes when its slab goes. None on the width of the cut, none nearer the button, the walk, the words
// or the barrel than a slab may stand, none where the arrow halts or stands at the end, none between the low lens and the arrow.
export function furrowLiftRubble(): Lump[] {
  const L = FURROW.lift, R = L.rubble, out: Lump[] = []
  for (const w of furrowLifts()) {
    const ox = Math.cos(w.out), oy = Math.sin(w.out), tx = -oy, ty = ox, flat = w.long * Math.cos(w.tip), seed = w.seed ?? 0, from = w.from ?? CUE.FIRE
    const count = Math.round(span(R.each, h(seed, 90)))
    for (let j = 0; j < count; j++) {
      const id = seed * 16 + j
      const end = h(id, 91) < R.ends
      // u: from the hinge (0) to the raised edge's foot (1) and a little past it toward the cut; v: along the slab's width, 0.5 its end.
      const u = end ? 0.15 + 0.8 * h(id, 92) : 1 + span(R.out, h(id, 92)) / Math.max(flat, 1)
      const v = end ? (h(id, 93) < 0.5 ? -1 : 1) * (0.5 + span(R.beside, h(id, 94)) / w.wide) : (h(id, 93) - 0.5) * 1.1
      const x = w.x - ox * flat * u + tx * w.wide * v, y = w.y - oy * flat * u + ty * w.wide * v
      const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
      const size = span(R.size, h(id, 95) ** 1.7), half = size / 2, born = from + 1 + Math.round(5 * h(id, 96)), air = 0.18 + 0.22 * h(id, 97), lie = 0.45 + 0.4 * h(id, 98)
      if (px < half + 6 || px > PAGE.w - half - 6 || py < half + 6 || py > PAGE.h - half - 6 || slabOf(px, py) < 0) continue
      if (onCut(x, y, half) || offButton(px, py) < L.button + half || offWalk(px, py) < LIP.walk / 2 + half || offWords(px, py) < L.words + half || offBarrel(px, py) < half) continue
      if (nearArrow(px, py, born, half) || byFinish(px, py, half)) continue
      const x0 = w.x - ox * flat * 0.8, y0 = w.y - oy * flat * 0.8
      if (sighted(x0, y0, x, y, born, air, size, lie)) continue
      const gone = w.gone ?? (behindWalk(px, py, half) ? BREAKS[BREAKS.length - 1]! + Math.round(6 * h(id, 99)) : undefined)
      if (gone !== undefined && born > gone - 8) continue
      out.push({ hole: -1, born, x0, y0, x, y, size, flat: lie, air, high: 8 + 20 * h(id, 100), spin: 3, turn: 6.283 * h(id, 101), pale: 0.3 + 0.6 * h(id, 102), slab: slabOf(px, py), ...(gone !== undefined ? { gone } : {}) })
    }
  }
  return out
}
// (The Builder, 2:56 and 3:08 PM MT: small debris strewn along the channel.) Crumbs of the floor at rest on the lips and the bed""",1),
])
I='../wreck-wt/src/arena/wounds/index.ts'
patch(I,[
 ("...furrowSlag(), ...furrowCrumbs()]) rafts[l.slab]!.lumps.push(l)","...furrowSlag(), ...furrowCrumbs(), ...furrowLiftRubble()]) rafts[l.slab]!.lumps.push(l)",1),
 ("furrowLifts, ","furrowLifts, furrowLiftRubble, ",1),
])
T='../wreck-wt/tests/c8-wounds-furrow.test.ts'
s=open(T).read()
assert s.count("furrowLifts, furrowNear,")==1 and s.endswith("  })\n})\n")
s=s.replace("furrowLifts, furrowNear,","furrowLiftRubble, furrowLifts, furrowNear, offBarrel, onCut,")
s=s[:-len("})\n")]+"""
  it('lays rubble at the feet of the torn-up slabs: three sizes, the large few, under the raised edge and at the ends, off the cut, the button, the walk, the words, the barrel and the arrow', () => {
    // (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.)
    const lifts = furrowLifts(), rubble = furrowLiftRubble(), R = FURROW.lift.rubble, L = FURROW.lift
    expect(rubble.length).toBeGreaterThanOrEqual(lifts.length * 3)
    expect(rubble.length).toBeLessThanOrEqual(lifts.length * R.each[1])
    const sizes = rubble.map((l) => l.size)
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(R.size[0])
    expect(Math.max(...sizes)).toBeLessThanOrEqual(R.size[1])
    // Three sizes, not a cloud of splinters: small, middle and large all there, the large the fewest.
    const third = (R.size[1] - R.size[0]) / 3
    const small = sizes.filter((v) => v < R.size[0] + third).length, large = sizes.filter((v) => v >= R.size[1] - third).length, middle = sizes.length - small - large
    expect(large).toBeGreaterThanOrEqual(3)
    expect(middle).toBeGreaterThanOrEqual(large)
    expect(small).toBeGreaterThanOrEqual(middle)
    let fed = 0
    for (const w of lifts) {
      const flat = w.long * Math.cos(w.tip), near = rubble.filter((l) => Math.hypot(l.x - (w.x - Math.cos(w.out) * flat / 2), l.y - (w.y - Math.sin(w.out) * flat / 2)) < Math.hypot(flat, w.wide) / 2 + R.out[1] + R.beside[1] + R.size[1])
      if (near.length >= 2) fed++
    }
    // Nearly every slab has its own (a few stand where nothing else may lie).
    expect(fed).toBeGreaterThanOrEqual(Math.ceil(lifts.length * 0.75))
    for (const l of rubble) {
      const px = l.x + PAGE.w / 2, py = PAGE.h / 2 - l.y, half = l.size / 2, tag = `rubble at ${Math.round(px)}, ${Math.round(py)}`
      // Each belongs to a slab: it falls after that slab starts to tip and lies beside it.
      const own = lifts.filter((w) => Math.hypot(l.x0 - w.x, l.y0 - w.y) < w.long && l.born > (w.from ?? 0))
      expect(own.length, tag).toBeGreaterThan(0)
      expect(onCut(l.x, l.y, half), tag).toBe(false)
      expect(offButton(px, py), tag).toBeGreaterThanOrEqual(L.button + half)
      expect(offWalk(px, py), tag).toBeGreaterThanOrEqual(LIP.walk / 2 + half)
      expect(offWords(px, py), tag).toBeGreaterThanOrEqual(L.words + half)
      expect(offBarrel(px, py), tag).toBeGreaterThanOrEqual(half)
      expect(nearArrow(px, py, l.born, half), tag).toBe(false)
      expect(byFinish(px, py, half), tag).toBe(false)
      // (The Builder, 5:41 PM MT: nothing lies across the walking arrow.)
      if (behindWalk(px, py, half)) expect(l.gone ?? Infinity, tag).toBeLessThanOrEqual(BREAKS[BREAKS.length - 1]! + 6)
      // It goes when its slab goes.
      for (const w of own) if (w.gone !== undefined && own.length === 1) expect(l.gone, tag).toBe(w.gone)
    }
  })
})
"""
open(T,'w').write(s)
print('ok')
