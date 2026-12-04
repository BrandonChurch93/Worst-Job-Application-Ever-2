import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { TIER_Y, floorZ, table } from '/home/user/workspace/wjae/src/table/layout'
const [A, B] = process.argv.slice(2).map(Number)
const hit: Record<string, number[]> = {}
for (const m of (table as any).models) if (A === 0) console.log(m.id, m.tier, m.box.map((q: number) => q.toFixed(2)).join(','), 'h', m.h, 'base', m.base ?? 0, 'top z', (floorZ(m.tier) + (m.base ?? 0) + m.h).toFixed(2), m.sign ? 'sign' : '')
for (let n = A!; n <= B!; n++) {
  const v = viewAt(take, n); if (!v) continue
  const b = take.ballAt(n); const c = [b.x, b.y, b.z + 0.5]
  for (const m of (table as any).models) {
    const x0 = m.box[0], y0 = m.box[1], x1 = x0 + m.box[2], y1 = y0 + m.box[3], z0 = floorZ(m.tier) + (m.base ?? 0), z1 = z0 + m.h
    let inside = false
    for (let i = 1; i < 60; i++) { const t = i / 60; const p = [0, 1, 2].map((k) => v.eye[k]! + (c[k]! - v.eye[k]!) * t)
      // his glass is half a ball: a margin that shrinks toward the lens
      const r = 0.45 * t
      if (p[0]! > x0 - r && p[0]! < x1 + r && p[1]! > y0 - r && p[1]! < y1 + r && p[2]! > z0 - r && p[2]! < z1 + r) inside = true }
    if (inside) (hit[m.id] ??= []).push(n)
  }
}
console.log(JSON.stringify(hit))
