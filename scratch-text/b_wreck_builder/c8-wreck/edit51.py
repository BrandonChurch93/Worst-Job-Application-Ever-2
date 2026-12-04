def rep(path, old, new, count=1):
    s = open(path).read()
    assert s.count(old) == count, (path, old[:50], s.count(old))
    open(path, 'w').write(s.replace(old, new))
F = 'src/arena/wounds/furrow.ts'
s = open(F).read()
a = s.index("  const L = FURROW.lift, out: Wedge[] = [], far = furrowFar()")
b = s.index("// Does a piece thrown from one place to another")
new = """  const L = FURROW.lift, out: Wedge[] = []
  lifts = out
  // Every step of the channel from a little before the button to the far wall, in order.
  const underAll = furrowUnder()
  if (!underAll.length || !furrowFar().length) return out
  const buttonD = (underAll[0]!.d + underAll[underAll.length - 1]!.d) / 2
  const all = [...furrow(), ...underAll].filter((s) => s.d >= buttonD - L.before).sort((p, q) => p.d - q.d)
  if (!all.length) return out
  const d0 = all[0]!.d, d1 = all[all.length - 1]!.d
  const at = (d: number): Rut => all.reduce((best, s) => (Math.abs(s.d - d) < Math.abs(best.d - d) ? s : best), all[0]!)
  const B = L.barrel
  const offBarrel = (px: number, py: number): number => Math.min(...[1, -1].map((sg) => {
    const vx = Math.cos(B.yaw), vy = sg * Math.sin(B.yaw), t = Math.max(-B.long, Math.min(B.long, (px - B.x) * vx + (py - B.y) * vy))
    return Math.hypot(px - B.x - vx * t, py - B.y - vy * t) - B.half
  }))
  for (const row of [0, 1]) for (const side of [-1, 1]) {
    let d = d0 + 40 * h(side + 3, 70 + row), n = 0
    const end = row ? buttonD + L.outer.reach : d1
    while (d < end) {
      const id = 5000 + row * 2000 + (side > 0 ? 1000 : 0) + n++
      const wide = span(L.wide, h(id, 71)), long = span(L.long, h(id, 72))
      const s = at(d + wide / 2)
      d += wide * 0.92 + span(L.gap, h(id, 73) ** 2)
      if (h(id, 74) < L.miss) continue
      const edge = span(row ? L.outer.edge : L.edge, h(id, 76))
      // (Where the cut itself is as wide as this, its own peeled plates stand: none of these.)
      if (s.half * FURROW.shoulder * 1.2 + 10 > edge) continue
      const ox = side * s.nx, oy = side * s.ny, slip = 14 * (h(id, 77) - 0.5)
      const from = row ? BREAKS[2 + Math.max(0, Math.min(2, Math.floor((3 * (s.d - buttonD + L.before)) / (L.outer.reach + L.before))))]! + Math.round(L.outer.late * h(id, 78)) : s.born + Math.round(L.late * h(id, 78))
      // (Tried at its own tilt first, then lower: on the lip toward the finish's low lens, and under any line of sight to the arrow, it stands no higher than may be.)
      for (const part of [1, 0.7, 0.45]) {
        let tip = span(L.tip, h(id, 75)) * part
        // (side * ny > 0: the lip north of the beam, where the finish's low lens stands.)
        if (side * s.ny > 0) tip = Math.min(tip, Math.asin(Math.min(1, L.nearHigh / long)))
        const flat = long * Math.cos(tip), high = long * Math.sin(tip)
        const x = s.x + ox * (edge + flat) + s.tx * slip, y = s.y + oy * (edge + flat) + s.ty * slip
        const mx = x - ox * flat / 2 + PAGE.w / 2, my = PAGE.h / 2 - (y - oy * flat / 2), half = Math.hypot(flat, wide) / 2
        if (high < L.least) break
        // Its whole footprint: nine places from the hinge to the raised edge.
        let free = true
        for (const u of [0, 0.5, 1]) for (const v of [-0.5, 0, 0.5]) {
          const px = x - ox * flat * u + s.tx * wide * v + PAGE.w / 2, py = PAGE.h / 2 - (y - oy * flat * u + s.ty * wide * v)
          if (offButton(px, py) < L.button + L.spare || offWalk(px, py) < LIP.walk / 2 + L.spare || offWords(px, py) < L.words + L.spare || offBarrel(px, py) < L.spare || byFinish(px, py, L.spare)) free = false
        }
        if (!free) break
        if (high > finishSightOver(mx, my, half, from) - FURROW.rim.under) continue
        out.push({ hole: -1, x, y, out: Math.atan2(oy, ox), long, wide, thick: span(L.thick, h(id, 79)), tip, turn: 0.2 * (h(id, 80) - 0.5), shade: 0.72 + 0.28 * h(id, 81), slab: slabOf(mx, my), from, life: [from, 2, 0, 0], seed: id })
        break
      }
    }
  }
  return out
}

"""
s = s[:a] + new + s[b:]
open(F, 'w').write(s)
rep(F, "miss: 0.12, late: 3, nearHigh: 50, button: 91, words: 20, outer: { edge: [182, 228], reach: 620, late: 5 },", "miss: 0.12, late: 3, nearHigh: 50, least: 16, before: 150, button: 91, words: 20, spare: 12, outer: { edge: [182, 228], reach: 620, late: 5 },")
rep(F, "  // outer: a further stretch,", "  // before: they begin this many px before the button's middle (where the arrow's walk allows). least: none lower than this, px. spare: px added to every limit for the slab's own turn.\n  // outer: a further stretch,")
