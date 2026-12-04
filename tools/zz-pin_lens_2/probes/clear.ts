import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { STREET } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { sub, unit, len, type V3 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const ramps = STREET.filter((t) => t.id === 'highway' || t.id === 'spiral')
const o = JSON.parse(process.argv[2] ?? '{}')
const RING: [number, number][] = [[0, 0], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [0.42, i * Math.PI / 4] as [number, number]), ...[0, 1, 2, 3].map((i) => [0.2, i * Math.PI / 2 + 0.4] as [number, number])]
// how many of 13 places of him a ramp's wire crosses, from an eye
const wires = (eye: V3, b: V3): number => {
  const d = sub(b, eye), far = len(d), u = unit(d)
  const right = unit([u[1], -u[0], 0]), up: V3 = [-u[2] * right[1], u[2] * right[0], u[0] * right[1] - u[1] * right[0]]
  let c = 0
  for (const [r, a] of RING) {
    const p: V3 = [b[0] + right[0] * r * Math.cos(a) + up[0] * r * Math.sin(a), b[1] + right[1] * r * Math.cos(a) + up[1] * r * Math.sin(a), b[2] + up[2] * r * Math.sin(a)]
    const dd = sub(p, eye), L = len(dd), w = unit(dd)
    let hit = false
    for (let s = 0.3; s < L - 0.5 && !hit; s += 0.04) { const q: V3 = [eye[0] + w[0] * s, eye[1] + w[1] * s, eye[2] + w[2] * s]; if (q[1] - Y2 > 6.2 && q[0] < 13) continue; if (ramps.some((t) => t.has(q))) hit = true }
    if (hit) c++
  }
  void far
  return c
}
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const xs: number[] = o.x ?? [6, 7, 8, 9, 10, 11, 12], vs: number[] = o.v ?? [7, 8.5, 10, 11.5, 12.5], zs: number[] = o.z ?? [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7]
const from = o.from ?? 466, to = o.to ?? 503
for (const x of xs) for (const v of vs) {
  console.log(`eye x ${x} v ${v}: rows z, columns frames ${from}..${to} (digit = places of 13 crossed by a ramp wire, . = none)`)
  for (const z of zs) { let s = ''; for (let n = from; n <= to; n++) { const c = wires([x, Y2 + v, G2 + z], B(n)); s += c === 0 ? '.' : c > 9 ? '#' : String(c) } console.log(`  z ${z.toFixed(1).padStart(4)} ${s}`) }
}
