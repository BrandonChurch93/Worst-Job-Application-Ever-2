// Scratch probe (never wired): the golden doors' two leaves in the late lens's picture on the frames after a name, shut and turned inward by a
// given angle, with his glass on the same frame.
import { at } from '../clock'
import { lateViewAt } from '../kit/lens/late'
import { take as standing } from '../kit/lens/take'
import { seen } from '../kit/lens/math'
import { ballAt } from '../kit/path'
import { TIER_Y, floorZ } from '../../../table/layout'
import { DOORS } from '../../../table/draw'
const [name, from, to, give] = [process.argv[2]!, Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5])]
const y = TIER_Y[0]! + DOORS.y, z0 = floorZ(0), z1 = floorZ(0) + DOORS.h, half = DOORS.w / 2
const px = (v: any, p: [number, number, number]): [number, number] => { const q = seen(v, p); return [q.x * 960, q.y * 540] }
for (let k = from; k <= to; k++) {
  const n = at(name) + k
  const v = lateViewAt(standing, n)!
  const b = ballAt(n) as any
  const he = seen(v, [b.x, b.y, (b.z ?? 0) + 0.5])
  console.log(name, '+', k, '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), 'half width', (he.ball * 540 / 2).toFixed(0), '| on the table', b.x.toFixed(2), b.y.toFixed(2), 'doors at', y.toFixed(2), 'from', DOORS.x, 'to', DOORS.x + DOORS.w)
  for (const [side, hinge, dir] of [['left', DOORS.x, 1], ['right', DOORS.x + DOORS.w, -1]] as [string, number, number][]) {
    const shut: [number, number] = [hinge + dir * half, y]
    const in_: [number, number] = [hinge + dir * half * Math.cos(give), y - half * Math.sin(give)]
    const h0 = px(v, [hinge, y, z0]), h1 = px(v, [hinge, y, z1])
    const s0 = px(v, [shut[0], shut[1], z0]), s1 = px(v, [shut[0], shut[1], z1])
    const g0 = px(v, [in_[0], in_[1], z0]), g1 = px(v, [in_[0], in_[1], z1])
    const f = (p: [number, number]): string => `${p[0].toFixed(0)}, ${p[1].toFixed(0)}`
    console.log('   ', side, 'leaf | hinge foot', f(h0), 'head', f(h1), '| free edge shut: foot', f(s0), 'head', f(s1), '| given: foot', f(g0), 'head', f(g1), '| moved across', (g0[0] - s0[0]).toFixed(1), 'down', (g0[1] - s0[1]).toFixed(1), 'at the foot;', (g1[0] - s1[0]).toFixed(1), (g1[1] - s1[1]).toFixed(1), 'at the head')
  }
}
