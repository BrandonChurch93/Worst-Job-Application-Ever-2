import { describe, expect, it } from 'vitest'
import { SPANS } from '../src/scenes/pinball/contract'
import { scene } from '../src/scenes/pinball/index'
import { ROOM } from '../src/scenes/pinball/kit/seat'

// RULING T28, POINT 4: HE IS NEVER EDGE ON TO THE LENS THAT DRAWS THE FRAME. Read off what the scene itself hands the view on every frame of every sequence that is
// laid in this tree: the arrow's face, the ball's place and the eye of the lens the frame is drawn with. A sequence with no hero cell, and a frame where no arrow is
// given (a thing has swallowed him) or his pose carries no face (an old act of his body, a tumble), is passed over: this test speaks of the seats of the pose kit.
// It fails where a hero cell hands the acts another eye than the drawing lens's. (pin_pose_2)
const shownAt = (n: number): number | null => {
  const r = scene.frameAt(n)
  const c = r.frame.cursors?.[0]
  if (!c || c.onPage === false || !c.face) return null
  const at = [c.x - 960, 540 - c.y, (c.z ?? 0) + ROOM.ball / 2 + 1]
  const e = [r.pose.eye[0] - at[0]!, r.pose.eye[1] - at[1]!, r.pose.eye[2] - at[2]!]
  const far = Math.hypot(e[0]!, e[1]!, e[2]!) || 1
  const f = Math.hypot(c.face.x, c.face.y, c.face.z) || 1
  return Math.abs(c.face.x * e[0]! + c.face.y * e[1]! + c.face.z * e[2]!) / far / f
}

describe('the pinball scene: he is never edge on to the lens that draws (T28, point 4)', () => {
  for (const s of SPANS) {
    it(`${s.id}: on every frame where the pose kit seats him, the drawing lens sees at least half of his flat side`, () => {
      const under: number[] = []
      for (let n = s.first; n < s.until; n++) {
        const k = shownAt(n)
        if (k !== null && k < 0.5) under.push(n)
      }
      expect(under).toEqual([])
    })
  }
})
