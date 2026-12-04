// PINBALL SCENE, HE PLAYS, the hero layer: which act of the arrow on which frame. pin_s04's file. A plain function of the frame; frames by name.
// The acts are the pose sheet's (pose2.txt) by number; drawn on a stand-in (kit/standin-s04.ts: the approved outline turned, never scaled) until the
// pose builders' kit/poses-1.ts and kit/poses-2.ts are there.
import type { Cursor } from '../contract'
import { ballAt, frameOf } from '../kit/standin-s04-take'
import { arrowInBall, firedSign, hqDoor, type Act } from '../kit/standin-s04'
import { N } from './table'

// The named numbers of his acting, in frames.
export const H = {
  // Act 7 (struck) runs this long after a steel ball's glancing blow.
  struck: 10,
  // Act 5 at the flipper: the last frames before the click in which he is held still (the pose sheet: 20).
  still: 20,
  // Act 8 after the click: the frames in which the drawn arrow is loosed.
  loose: 4
}
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const ease = (u: number): number => u * u * (3 - 2 * u)

// The act of a frame.
export const actAt = (n: number): Act => {
  const f = frameOf, b = ballAt(n)
  const heading = Math.atan2(b.vy, b.vx)
  const to = (p: readonly number[]): number => Math.atan2(p[1]! - b.y, p[0]! - b.x)
  const sign = firedSign().c
  // 4.1 and the coil: point first (act 6). He never tumbles again unless struck.
  if (n < f(N.coilOut)) return { act: 6, point: heading, u: 0 }
  // 4.2 from the coil's mouth: HE CALLS HIS SHOT. His point is held on the sign You're Fired through both banks (act 1 with the sign as the point).
  if (n < f(N.signHit)) return { act: 1, point: to(sign), u: clamp((n - f(N.coilOut)) / 6) }
  // 4.3: thrown back flat off the sign onto the right slingshot, his point still on it.
  if (n < f(N.kickBack)) return { act: 'flat', point: to(sign), u: clamp((n - f(N.signHit)) / (f(N.kickBack) - f(N.signHit))) }
  // Kicked back up at the sign: point first (act 6), and struck (act 7) at each glancing blow.
  if (n < f(N.steelHit[2])) {
    for (const name of [N.steelHit[1], N.steelHit[0]]) { const d = n - f(name); if (d >= 0 && d < H.struck) return { act: 7, point: to(sign), u: d / H.struck } }
    return n < f(N.steelHit[0]) ? { act: 6, point: heading, u: 0 } : { act: 6, point: to(sign), u: 0 }
  }
  // Stopped dead by the third: flat and still.
  if (n < f(N.heRolls)) return { act: 'flat', point: to(sign), u: 1 }
  // 4.4: a coal, rolling straight down onto the dead flipper.
  if (n < f(N.flipperOn)) return { act: 'coal', point: Math.PI / 2, u: clamp((n - f(N.heRolls)) / (f(N.flipperOn) - f(N.heRolls))) }
  // Act 5 at the flipper: plants, points at it, is held still the last frames, and clicks at click.2.
  if (n < f(N.cutShoulder)) return { act: 5, point: Math.PI * 0.62, u: n < f(N.click2) ? Math.min(clamp((n - f(N.flipperOn)) / Math.max(1, f(N.click2) - H.still - f(N.flipperOn))), 0.8) : 1 }
  // 4.5: THE DECISION. He points up the table at HQ's door (act 1); the door lights; he is drawn back like an arrow on a string (act 8); click.3 looses him.
  if (n < f(N.doorLit)) return { act: 1, point: to(hqDoor), u: clamp((n - f(N.cutShoulder)) / 6) }
  if (n < f(N.click3)) return { act: 8, point: to(hqDoor), u: ease(clamp((n - f(N.doorLit)) / (f(N.click3) - f(N.doorLit)))), back: ease(clamp((n - f(N.doorLit)) / (f(N.click3) - f(N.doorLit)))) }
  if (n < f(N.click3) + H.loose) return { act: 8, point: heading, u: 1, back: 1 - (n - f(N.click3)) / H.loose }
  return { act: 6, point: heading, u: 0 }
}
export const cursor: Cursor = (at) => arrowInBall(ballAt(at.n), actAt(at.n))
