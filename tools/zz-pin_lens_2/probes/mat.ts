import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { STREET } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { sub, unit, len, type V3 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/base/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
const RING: [number, number][] = [[0, 0], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [0.43, i * Math.PI / 4 + 0.2] as [number, number]), ...[0, 1, 2, 3].map((i) => [0.22, i * Math.PI / 2 + 0.6] as [number, number])]
const ev = (eye: V3, b: V3): [number, number] => {
  const u = unit(sub(b, eye))
  const right = unit([u[1], -u[0], 0]), up: V3 = [right[1] * u[2] - right[2] * u[1], right[2] * u[0] - right[0] * u[2], right[0] * u[1] - right[1] * u[0]]
  let w = 0, s0 = 0
  for (const [r, a] of RING) {
    const p: V3 = [b[0] + (right[0] * Math.cos(a) + up[0] * Math.sin(a)) * r, b[1] + (right[1] * Math.cos(a) + up[1] * Math.sin(a)) * r, b[2] + (right[2] * Math.cos(a) + up[2] * Math.sin(a)) * r]
    const dd = sub(p, eye), L = len(dd) - 0.5, d = unit(dd)
    let wire = false, solid = false
    for (let s = 0.2; s < L && !solid; s += 0.07) { const q: V3 = [eye[0] + d[0] * s, eye[1] + d[1] * s, eye[2] + d[2] * s]; for (const t of STREET) if (t.has(q)) { if (t.kind === 'solid') { solid = true; break } wire = true } }
    if (solid) s0++; else if (wire) w++
  }
  return [w, s0]
}
const xs: number[] = [], vs: number[] = [], zs: number[] = []
for (let x = o.x0 ?? 4.5; x <= (o.x1 ?? 13) + 1e-9; x += 1) xs.push(x)
for (let v = 5.5; v <= 12.5 + 1e-9; v += 0.5) vs.push(v)
for (let z = 1; z <= 7 + 1e-9; z += 0.5) zs.push(z)
const from = 466, to = 503
const rows: string[] = []
for (const x of xs) for (const v of vs) for (const z of zs) {
  let a = '', b2 = ''
  for (let n = from; n <= to; n++) { const b = take.ballAt(n); const [w, s] = ev([x, Y2 + v, G2 + z], [b.x, b.y, b.z + 0.5]); a += w.toString(16); b2 += s.toString(16) }
  rows.push(`${x} ${v} ${z} ${a} ${b2}`)
}
writeFileSync(o.out, rows.join('\n') + '\n')
