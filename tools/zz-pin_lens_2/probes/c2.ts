import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { cover } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import type { V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
for (const n of [478, 480, 488, 491, 492, 494, 496, 498]) { const b = B(n); console.log(n, 'he at', b[0].toFixed(2), (b[1] - Y2).toFixed(2), (b[2] - G2).toFixed(2)) }
const res: { e: number[]; c: number[]; by: string }[] = []
for (let x = 3.75; x <= 16.3; x += 0.5) for (let y = 1.5; y <= 12.6; y += 0.5) for (let z = 1; z <= 9; z += 0.5) {
  const e: V3 = [x, Y2 + y, G2 + z]; const c: number[] = []; const by = new Set<string>()
  for (let n = 491; n <= 496; n++) { const r = cover(e, B(n)); c.push(Math.round((r.wire + r.solid) * 17)); for (const t of r.by) by.add(t) }
  res.push({ e: [x, y, z], c, by: [...by].join(',') })
}
const tot = (r: { c: number[] }): number => r.c.reduce((a, b) => a + b, 0)
const clear = res.filter((r) => tot(r) === 0)
console.log('places tried', res.length, '| clear on all of 491 to 496:', clear.length)
const d = (r: { e: number[] }): number => Math.hypot(r.e[0]! - 4.8, r.e[1]! - 8.2, r.e[2]! - 6.0)
clear.sort((a, b) => d(a) - d(b))
for (const r of clear.slice(0, 16)) console.log('clear', r.e.join(','), 'from W2', d(r).toFixed(1))
const zc: Record<string, number> = {}; for (const r of clear) zc[r.e[2]!] = (zc[r.e[2]!] ?? 0) + 1
console.log('clear places by height', JSON.stringify(zc))
res.sort((a, b) => tot(a) - tot(b) || d(a) - d(b))
for (const r of res.filter((r) => r.e[2]! >= 3 && tot(r) > 0).slice(0, 6)) console.log('least from 3 up and over', r.e.join(','), r.c.join(' '), r.by)
