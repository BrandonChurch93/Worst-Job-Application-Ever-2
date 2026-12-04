// @ts-nocheck
// SCRATCH, UNREAD (order 715, December 4): pin_pose_2's probe, run by nothing (its name is no test's). Copied to tests/zz-scratch.test.ts in a scratch tree and
// run alone (never beside a draw), it prints where his point stands in the picture on each frame of sequence 4: degrees with the clock from right (right 0,
// down 90, left 180, up 270) and the step from the frame before.
import { it } from 'vitest'
import { seatAt, eyeAt } from '../src/scenes/pinball/s04/hero'
import { lens } from '../src/scenes/pinball/s04/lens'
import { project, homePose } from '../src/stage/camera'
it('probe', () => {
  const out: string[] = []
  let prev: number | null = null
  for (let n = 484; n <= 540; n++) {
    const c = { n } as never
    const pose = (lens(c) ?? homePose(0)) as never
    const { seat: s, glass: g } = seatAt(n, eyeAt(c))
    const a = project(pose, g.at as never, 960, 540), b = project(pose, [g.at[0] + s.tip[0] * 20, g.at[1] + s.tip[1] * 20, g.at[2] + s.tip[2] * 20] as never, 960, 540)
    const deg = ((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 360) % 360
    out.push(`${n}: ${deg.toFixed(0)}${prev === null ? '' : ` (${(((deg - prev + 540) % 360) - 180).toFixed(0)})`}`)
    prev = deg
  }
  console.log(out.join(', '))
})
