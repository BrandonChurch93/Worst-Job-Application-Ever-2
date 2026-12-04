import { test } from 'vitest'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { NAMES } from '../src/scenes/pinball/kit/lens/take'
import { tubeRide } from '../src/scenes/pinball/kit/lens/late'
import { seen, sub, unit, add, mul } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  const take: any = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } }
  const a = take.frameOf(NAMES.tube), b = take.frameOf(NAMES.out)
  for (let n = a; n < b; n++) {
    const v = tubeRide(take, n); const p = take.ballAt(n); const z = p.z + 0.5
    // where the frame's four corners and its middle fall on the level plane through his middle: search by seen()
    const find = (sx: number, sy: number) => { let q: [number, number, number] = [p.x, p.y, z]; for (let i = 0; i < 40; i++) { const s = seen(v, q); const ex = seen(v, [q[0] + 0.01, q[1], z]), ey = seen(v, [q[0], q[1] + 0.01, z]); const a11 = (ex.x - s.x) / 0.01, a12 = (ey.x - s.x) / 0.01, a21 = (ex.y - s.y) / 0.01, a22 = (ey.y - s.y) / 0.01; const det = a11 * a22 - a12 * a21; const dx = sx - s.x, dy = sy - s.y; q = [q[0] + (a22 * dx - a12 * dy) / det, q[1] + (-a21 * dx + a11 * dy) / det, z] } return q }
    const c = [find(0, 0), find(1, 0), find(1, 1), find(0, 1)]
    const ys = c.map((q) => q[1]), xs = c.map((q) => q[0])
    console.log(`pp n ${n} (out ${n - b}) he ${p.x.toFixed(2)},${p.y.toFixed(2)},${z.toFixed(2)} frame covers x ${Math.min(...xs).toFixed(1)}..${Math.max(...xs).toFixed(1)} y ${Math.min(...ys).toFixed(1)}..${Math.max(...ys).toFixed(1)} at his level`)
  }
})
