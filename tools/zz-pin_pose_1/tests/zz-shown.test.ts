import { test } from 'vitest'
import { scene } from '../src/scenes/pinball/index'
import { ROOM } from '../src/scenes/pinball/kit/seat'
test('shown', () => {
  for (let n = 436; n <= 460; n++) {
    const r = scene.frameAt(n) as any
    const c = r.frame.cursors?.[0]
    if (!c || !c.face) { console.log('zs', n, 'none'); continue }
    const at = [c.x - 960, 540 - c.y, (c.z ?? 0) + ROOM.ball / 2 + 1]
    const e = [r.pose.eye[0] - at[0], r.pose.eye[1] - at[1], r.pose.eye[2] - at[2]]
    const far = Math.hypot(e[0], e[1], e[2])
    const d = (c.face.x * e[0] + c.face.y * e[1] + c.face.z * e[2]) / far / Math.hypot(c.face.x, c.face.y, c.face.z)
    console.log('zs', n, 'face.eye', d.toFixed(3), 'keys', Object.keys(c).join(','))
  }
})
