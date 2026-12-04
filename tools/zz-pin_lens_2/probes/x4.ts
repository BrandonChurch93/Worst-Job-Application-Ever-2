import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as plain } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { poseOf, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { seatAt, glassAt, actAt, aimAt } from '/home/user/workspace/green/src/scenes/pinball/s03/hero'
const ang = (a: number[], b: number[]): number => (Math.acos(Math.max(-1, Math.min(1, a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!))) * 180) / Math.PI
console.log('aim from', aimAt())
let pt: number[] | null = null, pf: number[] | null = null, pfix: number[] | null = null
const fixed = poseOf(plain(take, 440) as View).eye
for (let n = 436; n <= 448; n++) {
  const s = seatAt(n, poseOf(plain(take, n) as View).eye as never)!, f = seatAt(n, fixed as never)!
  console.log(n, actAt(n).act, 'tip', s.tip.map((x) => x.toFixed(2)).join(','), 'tip turned in space', pt ? ang(pt, s.tip).toFixed(0) : '-', 'face turned', pf ? ang(pf, s.face).toFixed(0) : '-', '| one fixed eye: tip turned', pfix ? ang(pfix, f.tip).toFixed(0) : '-')
  pt = s.tip; pf = s.face; pfix = f.tip
}
