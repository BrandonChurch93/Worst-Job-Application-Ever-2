// The slam's cracks open along their length as the blow's wall passes, from the feet outward; none stands whole on the frame after the blow.
// (The sheet critic, 4:04 AM MT, December 2, on the slam's low lens: "the orange channel stands whole on 8230. It must run from the feet to him along its length over 8230 to 8240,
// not switch on"; the Builder, 2:13 AM MT: "your wounds are seen to open at the blow, from the contact outward, later with distance; none stands there before the blow".)
import { describe, it, expect } from 'vitest'
import { SLAM_AT, slamCracks, waveAt, wallAt, slamHalt } from '../src/arena/wounds/plan'

describe('the slam\'s cracks in the film, opening from the feet outward', () => {
  const far = (p: { x: number; y: number }): number => Math.hypot(p.x - SLAM_AT.x, p.y - SLAM_AT.y)
  const rays = slamCracks().filter((c) => c.wave && c.lip)

  it('has the long glowing cracks from the feet among those that open along their length, and nothing of any slam crack before the blow', () => {
    expect(rays.length).toBeGreaterThanOrEqual(6)
    for (const c of slamCracks()) for (const p of c.pts) expect(waveAt(c, p.x, p.y)).toBeGreaterThanOrEqual(SLAM_AT.frame)
    for (const c of rays) for (const p of c.pts) expect(waveAt(c, p.x, p.y)).toBeGreaterThan(SLAM_AT.frame)
  })

  it('opens each of them later the farther from the feet, by the blow\'s own wall, and not all at once', () => {
    for (const c of rays) {
      const at = c.pts.map((p) => ({ d: far(p), f: waveAt(c, p.x, p.y) }))
      for (const a of at) for (const b of at) if (b.d > a.d + 1) expect(b.f).toBeGreaterThanOrEqual(a.f)
      for (const a of at) expect(a.f).toBe(Math.max(c.born, wallAt(a.d)))
      // (a stretch of crack that runs 300 px or more away from the feet takes three frames or more to open from its near end to its far end)
      const run = Math.max(...at.map((a) => a.d)) - Math.min(...at.map((a) => a.d))
      if (run >= 300) expect(Math.max(...at.map((a) => a.f)) - Math.min(...at.map((a) => a.f))).toBeGreaterThanOrEqual(3)
    }
    expect(rays.some((c) => Math.max(...c.pts.map(far)) - Math.min(...c.pts.map(far)) >= 300)).toBe(true)
  })

  it('reaches the place the arrow lies no sooner than six frames after the blow and no later than the frame he is lifted', () => {
    const him = slamHalt()
    expect(him).not.toBeNull()
    const at = wallAt(Math.hypot(him!.x - SLAM_AT.x, him!.y - SLAM_AT.y))
    expect(at).toBeGreaterThanOrEqual(SLAM_AT.frame + 6)
    expect(at).toBeLessThanOrEqual(SLAM_AT.frame + 14)
  })
})
