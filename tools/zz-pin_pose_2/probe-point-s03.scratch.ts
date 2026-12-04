// @ts-nocheck
// SCRATCH, UNREAD (order 715, December 4): pin_pose_2's probe, run by nothing (its name is no test's). Copied to tests/zz-scratch.test.ts in a scratch tree and
// run alone (never beside a draw), it prints where his point stands in the picture on each frame of the firehouse's hold (sequence 3): degrees with the clock
// from right (right 0, down 90, left 180, up 270), his glass's place in the picture and the jolt of his glass.
import { it } from 'vitest'
import { seatAt, glassAt, joltAt } from '../src/scenes/pinball/s03/hero'
import { seatAt as seatBefore } from '../src/scenes/pinball/s02/hero'
import { lens } from '../src/scenes/pinball/s03/lens'
import { at, leafLandAt } from '../src/scenes/pinball/kit/s03-names'
import { project } from '../src/stage/camera'
it('probe', () => {
  const names = ['cutIn', 'slam', 'thump1', 'thump2', 'squeeze', 'kick'] as const
  console.log(names.map((k) => `${k} ${at(k)}`).join(', '), 'leafLand', leafLandAt())
  const out: string[] = []
  for (let n = at('slam') - 4; n <= at('kick') + 1; n++) {
    const c = { n } as never
    const pose = lens(c)!
    const slam = at('slam')
    const before = n < slam + 5 ? seatBefore({ n: Math.min(n, at('cutIn') - 1) } as never, pose.eye) : undefined
    const s = seatAt(n, pose.eye, before as never)
    if (!s) { out.push(`${n} none`); continue }
    const g = glassAt(n)
    const a = project(pose, g.at, 960, 540), b = project(pose, [g.at[0] + s.tip[0] * 20, g.at[1] + s.tip[1] * 20, g.at[2] + s.tip[2] * 20], 960, 540)
    const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    out.push(`${n} tip ${((deg + 360) % 360).toFixed(0)} glass ${a.x.toFixed(0)},${a.y.toFixed(0)} jolt ${joltAt(n).map((v) => v.toFixed(1)).join(',')}`)
  }
  console.log(out.join('\n'))
})
