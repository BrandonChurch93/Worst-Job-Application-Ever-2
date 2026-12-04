// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the hero layer, by pin_s03: which act of the arrow is called on which frame. The acts are the pose builders' kit and
// the pinball's own tumble; this file only says which, from when, and what it is handed. A plain function of n; no memory.
import { table, FLIP } from '../../../table/layout'
import { BALL, floorZ } from '../../../table/layout'
import { restPose } from '../../../cursor/body'
import type { Cursor } from '../contract'
import { at, since, within, ballAt, timeAt, trackAt } from '../kit/s03-names'

// MY OWN BEATS, each a length in frames counted from a named event. His act 5 runs on n, the film's own frames (ruling R8): in the slowed picture
// he alone moves at his own pace.
export const HERO = {
  flat: 6, // frames he lies thrown flat against the glass after a blow, before he tumbles
  plant: 8, // frames after his landing in which he stops tumbling and plants himself
  hold: 20, // frames before the click on which his point is held still (lens notes)
  dip: 5, // frames of the click's dip before he rides point first (the pose builder's own length wins once the kit gives it)
  wake: 6 // frames before the hold over which the flipper wakes under his tip: the ring is whole through the 20 frames held still
}

// The flipper he points at: the right Street flipper, and the place on it under his glass (across, down the page, in balls).
export const FLIPPER_ID = 'street.flipper.right'
export const FLIPPER_INDEX = table.flippers.find((f) => f.id === FLIPPER_ID)!.index
export const flipperUnder = (n: number): { x: number; y: number } => {
  const f = table.flippers[FLIPPER_INDEX]!, b = ballAt(n), a = (trackAt(`flipper.${FLIPPER_INDEX}`, n) * Math.PI) / 180
  const side = f.side === 'right' ? -1 : 1, dx = side * Math.cos(a), dy = Math.sin(a)
  const k = Math.max(0, Math.min(FLIP.length, (b.x - f.pivot[0]) * dx + (b.y - f.pivot[1]) * dy))
  return { x: f.pivot[0] + dx * k, y: f.pivot[1] + dy * k }
}

export type Act =
  | { act: 'unseen' } // inside the firehouse
  | { act: 'flat'; from: number[]; k: number } // thrown flat, away from what struck him; k 0 to 1 through HERO.flat
  | { act: 'tumble'; turns: number } // tumbling, on the slowed clock: the true seconds since the blow that set him tumbling
  | { act: 'pointClick'; phase: 'plant' | 'turn' | 'hold' | 'dip'; k: number; to: { x: number; y: number }; land: number; click: number } // act 5
  | { act: 'pointFirst'; heading: number } // act 6: tip along his heading, radians on the table

const BLOWS = ['kick', 'sling', 'loans'] as const
/** The act the arrow is in on frame n of the scene, and what the act is handed. */
export function actAt(n: number): Act {
  if (within(n, 'slam', 'kick')) return { act: 'unseen' }
  const land = at('land'), click = at('click')
  if (n < land) {
    let blow: (typeof BLOWS)[number] = 'kick'
    for (const b of BLOWS) if (n >= at(b)) blow = b
    const k = since(n, blow) / HERO.flat
    const b0 = ballAt(at(blow))
    if (k < 1) return { act: 'flat', from: [b0.x, b0.y], k }
    return { act: 'tumble', turns: timeAt(n) - timeAt(at(blow) + HERO.flat) }
  }
  if (n < click) {
    const to = flipperUnder(n), holdFrom = click - HERO.hold, planted = Math.min(land + HERO.plant, holdFrom)
    if (n < planted) return { act: 'pointClick', phase: 'plant', k: (n - land) / Math.max(1, planted - land), to, land, click }
    if (n < holdFrom) return { act: 'pointClick', phase: 'turn', k: (n - planted) / Math.max(1, holdFrom - planted), to, land, click }
    return { act: 'pointClick', phase: 'hold', k: (n - holdFrom) / HERO.hold, to, land, click }
  }
  if (n < click + HERO.dip) return { act: 'pointClick', phase: 'dip', k: (n - click) / HERO.dip, to: flipperUnder(click), land, click }
  const b = ballAt(n)
  return { act: 'pointFirst', heading: Math.atan2(b.vy, b.vx) }
}
/** 0 to 1: the flipper waking under his tip, over the last frames of his turn; 1 through the 20 frames held still, up to the click. 0 from the click. */
export const wakeAt = (n: number): number => {
  const click = at('click')
  if (n < at('land') || n >= click) return 0
  return Math.min(1, Math.max(0, (n - (click - HERO.hold - HERO.wake)) / HERO.wake))
}

// THE ROUGH ARROW, until the pose builders' kit gives the acts: the plain arrow seated in the middle of his glass, turned as the act says and no
// more (no size, no squash, no stretch: his approved look is as it is). Unseen while the firehouse holds him.
const TUMBLE = 3.5 // turns a true second while he tumbles
const headingOf = (n: number): number => {
  const a = actAt(n), b = ballAt(n)
  if (a.act === 'flat') return Math.atan2(b.y - a.from[1]!, b.x - a.from[0]!) + Math.PI
  if (a.act === 'tumble') return a.turns * 2 * Math.PI * TUMBLE
  if (a.act === 'pointClick') {
    const aim = Math.atan2(a.to.y - b.y, a.to.x - b.x)
    if (a.phase === 'hold' || a.phase === 'dip') return aim
    const was = (timeAt(a.land) - timeAt(at('loans') + HERO.flat)) * 2 * Math.PI * TUMBLE
    return a.phase === 'plant' ? was : was + (aim - was) * a.k
  }
  return a.act === 'pointFirst' ? a.heading : 0
}
export const cursor: Cursor = (c) => {
  if (actAt(c.n).act === 'unseen') return null
  const b = ballAt(c.n), px = (v: number): number => v * BALL
  // The arrow at rest points up the page and to the left; `spin` turns it so its tip lies along the heading.
  return restPose(px(b.x), px(b.y), { z: px(b.z), inBall: true, taken: true, centred: true, spin: headingOf(c.n) + (3 * Math.PI) / 4 })
}
