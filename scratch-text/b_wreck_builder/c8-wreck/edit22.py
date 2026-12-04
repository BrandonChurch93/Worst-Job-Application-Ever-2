def rep(p,a,b):
    s=open(p).read(); assert s.count(a)==1,(a[:60],s.count(a)); open(p,'w').write(s.replace(a,b))
A='src/arena/wounds/arrow.ts'; F='src/arena/wounds/furrow.ts'; T='tests/c8-wounds-furrow.test.ts'
rep(A,"import { PAGE } from '../layout'\n","import { KEEP } from '../clear'\nimport { PAGE } from '../layout'\n")
rep(A,"// Is a thing of this half size at (px, py) within the finish's reach?","// (The arena helper, 1:42 PM MT: the walk after the blast is level, the feet go from the stand's to those of the kneel spot.) Where the walk's feet end.\nexport const walkEnd = (): { x: number; y: number } => feetFor(KEEP.kneel)\n// Is a thing of this half size at (px, py) within the finish's reach?")
rep(F,"finishSightOver, inFinishSight, lowLensAt, nearArrow }","finishSightOver, inFinishSight, lowLensAt, nearArrow, walkEnd }")
rep(F,"""  const a = finishPlace(), vx = KEEP.button.x - a.x, vy = KEEP.button.y - a.y
  const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy)))
  return Math.hypot(px - a.x - vx * t, py - a.y - vy * t) >= FURROW.rim.gap + half
}""","""  // The flat gap: round the straight line from the feet to the button and round the level line the feet really walk.
  const a = finishPlace()
  for (const b of [KEEP.button, walkEnd()]) {
    const vx = b.x - a.x, vy = b.y - a.y
    const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy)))
    if (Math.hypot(px - a.x - vx * t, py - a.y - vy * t) < FURROW.rim.gap + half) return false
  }
  return true
}""")
rep(T,"import { FINISH, LOW_LENS, finishPlace, finishSights, nearArrow }","import { FINISH, LOW_LENS, finishPlace, finishSights, nearArrow, walkEnd }")
rep(T,"""      const vx = KEEP.button.x - f.x, vy = KEEP.button.y - f.y, t = Math.max(0, Math.min(1, ((m.x - f.x) * vx + (m.y - f.y) * vy) / (vx * vx + vy * vy)))
      expect(Math.hypot(m.x - f.x - vx * t, m.y - f.y - vy * t)).toBeGreaterThanOrEqual(60 + half)""","""      for (const b of [KEEP.button, walkEnd()]) {
        const vx = b.x - f.x, vy = b.y - f.y, t = Math.max(0, Math.min(1, ((m.x - f.x) * vx + (m.y - f.y) * vy) / (vx * vx + vy * vy)))
        expect(Math.hypot(m.x - f.x - vx * t, m.y - f.y - vy * t)).toBeGreaterThanOrEqual(60 + half)
      }""")
