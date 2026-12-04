// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the hero layer. Which act on which frame. His place is the path's; his look is never stretched or
// scaled: every act below is a Seat of the pose kits (kit/seat.ts, kit/poses-1.ts, kit/poses-2.ts), which says where his tip points, where his face
// looks and where his middle lies in the glass, and never a size.
import { FLIP_REACH, floorZ, table } from '../../../table/layout'
import type { Cell, Cursor } from '../contract'
import { planted } from '../kit/poses-1'
import { glassOf, knocked, passing, ride, strain, trembling, type Blow } from '../kit/poses-2'
import { mixSeat, seatPose, smooth, swung, type Seat, type V3 } from '../kit/seat'
import * as lensCell from './lens'
import { ballAt, cupBlows, cups, frame, trackAt } from './table'

const OFFICE = 1
// A place of the table in balls made the stage's world, as the pose kit counts it.
const world = (x: number, y: number, z: number): V3 => glassOf({ x, y, z, vx: 0, vy: 0, vz: 0 }).at
// The lens far above the ball, for a frame the lens does not speak on.
const ABOVE = 1000
// MY NUMBERS, in frames unless said.
// thrown: how long one blow rings in him (shot 2.1), and how far it swings his tip, in radians.
// pinned: the same in the storm, where he is held to the glass and shakes (shot 2.3).
// gap: how fast he turns to the gap he tries and how long the bat takes him off it.
// swing: how far behind he looks from as the dead flipper passes (the kit's lag), how near it must be to draw his tip, in pixels, and over how many
//        frames from the triple kick he comes point first.
// tumble: turns a second in the chute, over how many frames from the edge he goes over into it, and how far his face rocks, in radians.
const ACT = {
  thrown: { ring: 14, swing: 0.95 },
  pinned: { ring: 9, swing: 1.25, shake: 1 },
  gap: { turn: 3, off: 4 },
  swing: { lag: 9, reach: 900, first: 5 },
  tumble: { turns: 2.4, over: 6, rock: 0.5 }
}
// The acts of this span, by the pose brief's numbers: thrown flat at each blow (2.1), pinned to the glass (2.3), act 2 the swing back to a passed thing
// (the right Office flipper: rulings 2, T19; it hangs on the pass, never on the ring), the tumble of the fall (2.5). Act 4, the held point, is called nowhere.
export type Act = 'thrown' | 'pinned' | 'swing' | 'tumble'
export const actAt = (n: number): Act => (n >= frame('edge') ? 'tumble' : n >= frame('tripleKick') ? 'swing' : n >= frame('stormStart') ? 'pinned' : 'thrown')

// EVERY BLOW OF THE SPAN: each cup's, away from the cup that struck; the triple kick, straight down the table; the bat at the gap, back from the gap.
const blows = (): Blow[] =>
  cupBlows().map((b) => {
    const at = ballAt(b.n)
    const cup = cups.find((c) => c.id === b.id)
    return { n: b.n, way: b.all || !cup ? [0, -1, 0] : [at.x - cup.c[0], -(at.y - cup.c[1]), 0] }
  })
// The gap he tries: of the three gaps between two cups, the one nearest him as he turns to it.
const gap = (): V3 => {
  const b = ballAt(frame('gapTry'))
  const mids = cups.map((c, i) => { const d = cups[(i + 1) % cups.length]!; return [(c.c[0] + d.c[0]) / 2, (c.c[1] + d.c[1]) / 2] as const })
  const m = mids.reduce((best, p) => (Math.hypot(p[0] - b.x, p[1] - b.y) < Math.hypot(best[0] - b.x, best[1] - b.y) ? p : best))
  return world(m[0], m[1], floorZ(OFFICE))
}
// The thing he swings back to: the tip of the dead right Office flipper.
const flipper = table.flippers.find((f) => f.tier === OFFICE && f.side === 'right')!
const tipOf = (n: number): V3 => {
  const a = (trackAt(`flipper.${flipper.index}`, n) * Math.PI) / 180
  return world(flipper.pivot[0] - FLIP_REACH * Math.cos(a), flipper.pivot[1] + FLIP_REACH * Math.sin(a), floorZ(OFFICE))
}
const clamp = (t: number): number => Math.min(1, Math.max(0, t))

export const cursor: Cursor = (at) => {
  const { n } = at
  const glass = glassOf(ballAt(n))
  const eye: V3 = (lensCell as Cell).lens?.(at)?.eye ?? [glass.at[0], glass.at[1], glass.at[2] + ABOVE]
  const act = actAt(n)
  const hit = blows()
  let seat: Seat
  if (act === 'thrown') {
    // 2.1: he stands as the pointer he is and every blow throws him flat, away from the cup; as the blows quicken he never comes back to standing.
    seat = knocked(planted(glass, eye), n, hit, ACT.thrown)
  } else if (act === 'pinned') {
    // 2.3: pinned and shaking. From gapTry his tip goes for the gap and strains at it; the cup that bats him back is a blow like the others.
    const tried = frame('gapTry'), batted = frame('gapBatted')
    const pinned = trembling(planted(glass, eye), n, ACT.pinned.shake)
    const k = n < batted ? clamp((n - tried + 1) / ACT.gap.turn) : 1 - clamp((n - batted + 1) / ACT.gap.off)
    const base = k > 0 ? mixSeat(pinned, strain(n, glass, eye, gap(), k), smooth(k)) : pinned
    seat = knocked(base, n, hit, ACT.pinned)
  } else {
    // 2.4: shot down the middle point first; as the dead flipper passes, his tip swings back to it and trails it (the kit's act 2).
    const kick = frame('tripleKick')
    const point = ride(n, glass, eye, { since: kick, from: knocked(planted(glass, eye), n, hit, ACT.pinned), over: ACT.swing.first })
    seat = passing(n, glass, eye, tipOf(n), (m) => glassOf(ballAt(m)).at, { lag: ACT.swing.lag, reach: ACT.swing.reach, else: point })
    if (act === 'tumble') {
      // 2.5: over the edge he tumbles, turning over and over about the lens's line with his face rocking, down the chute to the firehouse.
      const t = (n - frame('edge')) / 60
      const turn = t * ACT.tumble.turns * 2 * Math.PI
      const base = ride(n, glass, eye)
      const over = swung(swung(base, base.face, turn), base.tip, ACT.tumble.rock * Math.sin(turn * 0.37 + 1))
      seat = mixSeat(seat, over, smooth(clamp((n - frame('edge') + 1) / ACT.tumble.over)))
    }
  }
  return seatPose(seat, glass)
}
