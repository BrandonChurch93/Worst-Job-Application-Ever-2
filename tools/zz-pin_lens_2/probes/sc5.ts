// sc5.ts: for each frame, over a grid of standpoints on the Street, where he is clear of every thing (29 places on his glass and rim): the lowest
// clear height at each ground place, and the clear places a lens could reach from the frame before at a given travel
import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { cover, between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { sub, unit, add, mul, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}'), Y = 37.75, Z = -3
const crossed = (eye: V3, m: V3): number => {
  const c = cover(eye, m), fw = unit(sub(m, eye)), r = unit([fw[1], -fw[0], 0]), up: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]]
  let rim = 0; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; if (between(eye, add(m, add(mul(r, 0.5 * Math.cos(a)), mul(up, 0.5 * Math.sin(a)))), 0.5).length) rim++ }
  return Math.round((c.solid + c.wire) * 17) + rim
}
const xs: number[] = [], ys: number[] = [], us: number[] = []
for (let x = o.x0 ?? 5; x <= (o.x1 ?? 12.5); x += 0.5) xs.push(x)
for (let y = o.y0 ?? 5; y <= (o.y1 ?? 11); y += 0.5) ys.push(y)
for (let u = o.u0 ?? 1; u <= (o.u1 ?? 7); u += 0.5) us.push(u)
// reach: clear places reachable frame by frame from a start, at most `step` balls a frame
let reach: V3[] = [(o.start ?? [7.66, 8.1, 2.16]) as V3]
for (let n = o.from; n <= o.to; n++) {
  const b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5]; const clear: V3[] = []
  for (const x of xs) for (const y of ys) for (const u of us) { const d = len(sub([x, y + Y, u + Z], m)); if (d < (o.near ?? 3.5) || d > (o.far ?? 9)) continue; if (crossed([x, y + Y, u + Z], m) === 0) clear.push([x, y, u]) }
  const low = clear.filter((p) => p[2] <= 3), lowest = clear.reduce((a, p) => Math.min(a, p[2]), 99)
  const next = clear.filter((p) => reach.some((q) => len(sub(p, q)) <= (o.step ?? 0.5) + 1e-9))
  console.log(`${n} he ${b.x.toFixed(2)},${(b.y - Y).toFixed(2)} | clear places ${clear.length}, at or under 3 up: ${low.length}, lowest ${lowest} | reachable clear ${next.length}${next.length ? ': up ' + Math.min(...next.map((p) => p[2])) + ' to ' + Math.max(...next.map((p) => p[2])) + ', x ' + Math.min(...next.map((p) => p[0])) + ' to ' + Math.max(...next.map((p) => p[0])) + ', y ' + Math.min(...next.map((p) => p[1])) + ' to ' + Math.max(...next.map((p) => p[1])) : ''}`)
  if (n >= (o.hold ?? o.from) ) reach = next.length ? next : reach
}
throw new Error('DONE')
