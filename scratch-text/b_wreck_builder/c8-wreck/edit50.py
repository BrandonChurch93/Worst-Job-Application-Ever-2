import re
def rep(path, old, new, count=1):
    s = open(path).read()
    assert s.count(old) == count, (path, old[:50], s.count(old))
    open(path, 'w').write(s.replace(old, new))
F = 'src/arena/wounds/furrow.ts'
rep(F, "import { KEEP, lipMayStand, nearKeep, offButton, offWalk, walkLine } from '../clear'", "import { KEEP, LIP, lipMayStand, nearKeep, offButton, offWalk, walkLine } from '../clear'")
rep(F, "import { FINISH, byFinish, finishPlace, finishSightOver, inFinishSight, lowLensAt, nearArrow } from './arrow'", "import { FINISH, byFinish, finishPlace, finishSightOver, inFinishSight, lowLensAt, nearArrow, offWords } from './arrow'")
rep(F, "  wakeDust: { every: 3, low: 10, size: [70, 120], far: [110, 190] },\n", """  wakeDust: { every: 3, low: 10, size: [70, 120], far: [110, 190] },
  // (The Builder, 8:09 PM MT: yes to lip slabs outside the light of the beam. MEASURED: the beam's light lies 88 px to each side of its line, the cut past the button 23 to 35 px: what tears at the cut's own lips is under the light.)
  // Large slabs of the floor on both sides past the button, each hinged on its outer edge, its inner edge `edge` px from the beam's line (outside the light), tipped up and outward the frame the head passes it
  // (up to `late` frames after), and staying. Sizes mixed (`wide` along the beam, `long` across), uneven gaps and tilts, no even row; `miss`: the share of places left flat.
  // nearHigh: on the lip toward the finish's low lens none stands higher (the lower third of the beam, whose light is 176 px high). button, words: px kept from the button's outline and from the words.
  // outer: a further stretch, a second row farther out over the first `reach` px, torn up in three parts at the last three of the boss's breaks, the part next to the button first.
  // barrel: where the boss's barrel lies (the Builder: about 220 px each way along yaw -0.35 from (1260, 400), 30 px each side); none stands under it.
  lift: { edge: [106, 140], long: [84, 150], wide: [90, 180], tip: [0.24, 0.62], gap: [4, 64], thick: [12, 20], miss: 0.12, late: 3, nearHigh: 50, button: 91, words: 20, outer: { edge: [182, 228], reach: 620, late: 5 }, barrel: { x: 1260, y: 400, yaw: -0.35, long: 220, half: 30 } },
""")
rep(F, """    }
  })
  return out
}

// Does a piece thrown from one place to another""", """    }
  })
  return [...out, ...furrowLifts()]
}

// The large lip slabs outside the beam's light (FURROW.lift).
let lifts: Wedge[] | null = null
export function furrowLifts(): readonly Wedge[] {
  if (lifts) return lifts
  const L = FURROW.lift, out: Wedge[] = [], far = furrowFar()
  lifts = out
  if (!far.length) return out
  const d0 = far[0]!.d, d1 = far[far.length - 1]!.d
  const at = (d: number): Rut => far[Math.max(0, Math.min(far.length - 1, Math.round((d - d0) / FURROW.step)))]!
  const B = L.barrel
  const offBarrel = (px: number, py: number): number => Math.min(...[1, -1].map((sg) => {
    const vx = Math.cos(B.yaw), vy = sg * Math.sin(B.yaw), t = Math.max(-B.long, Math.min(B.long, (px - B.x) * vx + (py - B.y) * vy))
    return Math.hypot(px - B.x - vx * t, py - B.y - vy * t) - B.half
  }))
  for (const row of [0, 1]) for (const side of [-1, 1]) {
    let d = d0 + 40 * h(side + 3, 70 + row), n = 0
    const end = row ? d0 + L.outer.reach : d1
    while (d < end) {
      const id = 5000 + row * 2000 + (side > 0 ? 1000 : 0) + n++
      const wide = span(L.wide, h(id, 71)), long = span(L.long, h(id, 72))
      const s = at(d + wide / 2)
      d += wide * 0.92 + span(L.gap, h(id, 73) ** 2)
      if (h(id, 74) < L.miss) continue
      const edge = span(row ? L.outer.edge : L.edge, h(id, 76))
      // (Where the cut itself is as wide as this, its own peeled plates stand: none of these.)
      if (s.half * FURROW.shoulder * 1.2 + 10 > edge) continue
      let tip = span(L.tip, h(id, 75))
      // (side * ny > 0: the lip north of the beam, where the finish's low lens stands.)
      if (side * s.ny > 0) tip = Math.min(tip, Math.asin(Math.min(1, L.nearHigh / long)))
      const ox = side * s.nx, oy = side * s.ny, flat = long * Math.cos(tip), slip = 14 * (h(id, 77) - 0.5)
      const x = s.x + ox * (edge + flat) + s.tx * slip, y = s.y + oy * (edge + flat) + s.ty * slip
      const mx = x - ox * flat / 2 + PAGE.w / 2, my = PAGE.h / 2 - (y - oy * flat / 2), half = Math.hypot(flat, wide) / 2
      if (offButton(mx, my) - half < L.button || offWalk(mx, my) - half < LIP.walk / 2 || offWords(mx, my) - half < L.words || offBarrel(mx, my) < half) continue
      if (byFinish(mx, my, half) || inFinishSight(mx, my, half, s.born)) continue
      const from = row ? BREAKS[2 + Math.min(2, Math.floor((3 * (s.d - d0)) / L.outer.reach))]! + Math.round(L.outer.late * h(id, 78)) : s.born + Math.round(L.late * h(id, 78))
      out.push({ hole: -1, x, y, out: Math.atan2(oy, ox), long, wide, thick: span(L.thick, h(id, 79)), tip, turn: 0.5 * (h(id, 80) - 0.5), shade: 0.72 + 0.28 * h(id, 81), slab: slabOf(mx, my), from, life: [from, 2, 0, 0], seed: id })
    }
  }
  return out
}

// Does a piece thrown from one place to another""")
I = 'src/arena/wounds/index.ts'
rep(I, "furrowPlates, furr", "furrowPlates, furrowLifts, furr")
rep(I, "    for (const w of furrowPlates()) rafts[w.slab]!.wedges.push(w)\n", """    for (const w of furrowPlates()) rafts[w.slab]!.wedges.push(w)
    // Under each large lip slab and on toward the beam the ground it left is dark: charred rock from the frame it tips.
    for (const w of furrowLifts()) {
      const c = Math.cos(w.out), s = Math.sin(w.out), flat = w.long * Math.cos(w.tip), hw = w.wide / 2
      const at = (u: number, v: number, a: number): number => marks.add(w.x - c * u - s * v, w.y - s * u + c * v, 0.32, { aCol: [...SOOT, a], aLife: [w.from!, -1, 0, 0] })
      const rows = [-6, flat * 0.5, flat + 22].map((u, k) => [at(u, -hw * 1.04, 0), at(u, -hw * 0.7, [0.9, 0.96, 0.9][k]!), at(u, hw * 0.7, [0.9, 0.96, 0.9][k]!), at(u, hw * 1.04, 0)])
      for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) marks.quad(rows[k]![j]!, rows[k]![j + 1]!, rows[k + 1]![j]!, rows[k + 1]![j + 1]!)
    }
""")
