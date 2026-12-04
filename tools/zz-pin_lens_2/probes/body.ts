import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click'
import { between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, add, mul, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const [a, b] = [Number(process.argv[2] ?? 478), Number(process.argv[3] ?? 486)]; const DIST = Number(process.argv[4] ?? 2)
for (let n = a; n <= b; n += 2) {
  const v = kickToClick2(take, n) as View
  const f = unit(sub(v.at, v.eye)); let r = unit(cross(f, [0, 0, 1])); let u = cross(r, f)
  const t = Math.tan((v.fov * Math.PI) / 360)
  const ray = (sx: number, sy: number): V3 => unit(add(add(f, mul(r, (2 * sx - 1) * t * 16 / 9)), mul(u, (1 - 2 * sy) * t)))
  let q = seen(v, add(v.eye, mul(ray(0.8, 0.3), 3)))
  if (q.x < 0.5) { r = mul(r, -1); q = seen(v, add(v.eye, mul(ray(0.8, 0.3), 3))) }
  if (q.y > 0.5) { u = mul(u, -1); q = seen(v, add(v.eye, mul(ray(0.8, 0.3), 3))) }
  const ids: Record<string, number> = {}; let hit = 0; const cols: number[] = []
  for (let i = 0; i < 16; i++) { let c = 0; for (let j = 0; j < 9; j++) { const p = add(v.eye, mul(ray((i + 0.5) / 16, (j + 0.5) / 9), DIST)); const th = between(v.eye, p, 0); if (th.length) { hit++; c++; ids[th[0]!.id] = (ids[th[0]!.id] ?? 0) + 1 } } cols.push(c) }
  console.log(n, 'check', q.x.toFixed(2), q.y.toFixed(2), 'eye', v.eye.map((x) => x.toFixed(2)).join(','), 'share within 2 balls', (hit / 144).toFixed(2), 'by column', cols.join(''), JSON.stringify(ids))
}
