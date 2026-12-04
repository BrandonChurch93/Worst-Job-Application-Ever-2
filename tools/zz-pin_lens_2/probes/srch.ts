import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { K, eyeAt } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { cover } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { sub, len, unit, type V3 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/base/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
let seed = o.seed ?? 1
const rnd = (): number => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const pick = (r: number[][]): V3 => r.map(([a, b]) => Math.round((a! + rnd() * (b! - a!)) * 20) / 20) as V3
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const SIGN: V3 = [4.5, Y2 + 3.6, G2 + 2.2], NRM: V3 = [0, Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)]
const R = o.r ?? { e1: [[8.99, 8.99], [11.73, 11.73], [1.58, 1.58]], e2: [[6, 10.5], [9, 12.5], [1, 2.2]], e3: [[4.5, 7], [6, 9.5], [3.5, 7]], e4: [[4.5, 10], [6, 11], [2, 7]] }
const evalWay = (way: { on: string; eye: V3 }[], all: boolean) => {
  ;(K.go as { way: unknown }).way = way
  let fast = 0
  const eyes: Record<number, V3> = {}
  for (let n = 456; n <= 503; n++) eyes[n] = eyeAt(take, n)
  for (let n = 457; n <= 503; n++) fast = Math.max(fast, len(sub(eyes[n]!, eyes[n - 1]!)))
  const e = eyes[488]!
  const face = (() => { const d = unit(sub(e, SIGN)); return d[0] * NRM[0] + d[1] * NRM[1] + d[2] * NRM[2] })()
  const a = unit(sub(SIGN, e)), b = unit(sub(B(488), e))
  const apart = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180 / Math.PI
  const far = len(sub(B(488), e))
  let bars = '', even = 0, odd = 0, sol = 0, hard = 0
  for (let n = 458; n <= 503; n += all ? 1 : 2) {
    const c = cover(eyes[n]!, B(n))
    if (c.wire > 0) { bars += ` ${n}:${Math.round(c.wire * 17)}`; if (n % 2 === 0) even++; else odd++; if (n === 486 || n === 488) hard++ }
    if (c.solid > 0.2) { sol++; bars += ` ${n}:s${Math.round(c.solid * 17)}` }
  }
  return { fast, face, apart, far, bars, even, odd, sol, hard }
}
if (o.one) { console.log(JSON.stringify(evalWay(o.one, true))); process.exit(0) }
const out: string[] = []
const sp = (n: number): number => len(sub(eyeAt(take, n), eyeAt(take, n - 1)))
for (let i = 0; i < (o.count ?? 100); i++) {
  const e2 = pick(R.e2), e3 = pick(R.e3), D = pick(R.d), sh = [0.5, 0.6, 0.7][Math.floor(rnd() * 3)]!
  const way = [{ on: 'bank', eye: pick(R.e1) }, { on: 'lip', eye: e2 }, { on: 'lip', to: 'sign', share: sh, eye: e3 }, { on: 'sign', eye: [e3[0] + D[0] * 0.2, e3[1] + D[1] * 0.2, e3[2] + D[2] * 0.2] as V3 }, { on: 'end', eye: [e3[0] + D[0], e3[1] + D[1], e3[2] + D[2]] as V3 }]
  const r = evalWay(way, false)
  const brake = Math.max(0, sp(487) - sp(489))
  const score = r.even * 10 + r.hard * 100 + r.sol * 8 + Math.max(0, r.fast - (o.cap ?? 0.5)) * 40 + Math.max(0, 0.75 - r.face) * 100 + brake * 60
  out.push(`${score.toFixed(1)} even ${r.even} sol ${r.sol} fast ${r.fast.toFixed(2)} brake ${brake.toFixed(2)} face ${r.face.toFixed(2)} apart ${r.apart.toFixed(0)} far ${r.far.toFixed(1)} |${r.bars} | ${JSON.stringify(way)}`)
}
out.sort((p, q) => parseFloat(p) - parseFloat(q))
writeFileSync(o.out, out.join('\n') + '\n')
