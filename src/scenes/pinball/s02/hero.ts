// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the hero layer. Which act on which frame. His place is the path's; his look is never stretched or
// scaled: every act below is a Seat of the pose kits (kit/seat.ts, kit/poses-1.ts, kit/poses-2.ts), which says where his tip points, where his face
// looks and where his middle lies in the glass, and never a size.
import { homePose } from '../../../stage/camera'
import { FLIP_REACH, floorZ, table } from '../../../table/layout'
import { at, has } from '../clock'
import type { At, Cell, Cursor } from '../contract'
import { planted } from '../kit/poses-1'
import * as poses2 from '../kit/poses-2'
import { glassOf, knocked, ride, strain, swingBack, trembling, type Blow } from '../kit/poses-2'
import { mixSeat, seatPose, smooth, type Seat, type V3 } from '../kit/seat'
import * as switches from '../switches'
import * as lensCell from './lens'
import { ballAt, cupBlows, cups, flipperDeg, flipperOf, frame } from './table'

const OFFICE = 1
// A place of the table in balls made the stage's world, as the pose kit counts it.
const world = (x: number, y: number, z: number): V3 => glassOf({ x, y, z, vx: 0, vy: 0, vz: 0 }).at
// MY NUMBERS, in frames unless said.
// thrown: how long one blow rings in him (shot 2.1), and how far it swings his tip, in radians.
// pinned: the same in the storm, where he is held to the glass and shakes (shot 2.3).
// gap: how fast he turns to the gap he tries and how long the bat takes him off it.
// back: how hard the flipper's dead knock is against a cup's blow (0 to 1), and how long it rings in him.
// across: over how many frames from the slingshot's crack his point leaves the flipper above him and comes round to his way: his quarter turn.
const ACT = {
  thrown: { ring: 14, swing: 0.95 },
  pinned: { ring: 9, swing: 1.25, shake: 1 },
  gap: { turn: 3, off: 4 },
  back: { knock: 0.5, ring: 8 },
  across: { turn: 6, ring: 10 }
}
// STRUCK ON THE STREET, POINT FIRST. A blow on the Street that turns him right about would turn his point in one frame. With this the look
// back ends on the blow named `since`, where the take carries it after the knock and before my border out; from there the pose kit's word for
// a row of blows seats him: point first along the way each blow gives him, his point coming round slow at both ends, and the blow that last
// struck him, and it alone, throwing him. `blows`: the names it is handed. `on` is not set here: it is the scene's word struckFromCrack, read
// softly from the scene's switches, so the film and the pose kit's test of it go on and off together. Absent or false there, or a pose kit
// without that word: he looks back to the crack, and the knock and the crack alone throw him.
// The scene's word, read softly: absent, false, or a stand-in for the switch file that does not carry it, all count as off.
const struckWord = (): boolean => { try { return (switches as Record<string, unknown>).struckFromCrack === true } catch { return false } }
// `turn`: the frames over which his point comes round after a blow (fewer: he is on his way out of it sooner; the pose kit's own is 6).
const AHEAD = { on: struckWord(), since: 'slingCrack', blows: ['streetLand', 'landPost', 'wallTop.1', 'slingCrack', 'wallTop'], turn: 6 }
// The pose kit's word for a row of blows, where the kit laid carries it.
type Struck = (n: number, glass: ReturnType<typeof glassOf>, eye: V3, blows: readonly number[], path: (n: number) => V3, opts?: { before?: Seat; turn?: number }) => Seat
const struck = (poses2 as { struckRide?: Struck }).struckRide
// The acts of this span, by the pose brief's numbers: thrown flat at each blow (2.1), pinned to the glass (2.3), act 2 the swing back to a thing: his
// point comes onto the LEFT dead Office flipper, the one he knocks, and stays back on it as he falls (2.4 and 2.5; T33, point 5: it hangs on the
// flipper, never on the ring, so it plays the same with ringBefore off), and the quarter turn the slingshot's crack gives him, across to the firehouse.
export type Act = 'thrown' | 'pinned' | 'back' | 'across'
// The blows of AHEAD the take carries from `since` on, after the knock and before my border out, in the take's order; none while AHEAD is off.
const ahead = (): number[] => {
  if (!AHEAD.on || !struck || !has(AHEAD.since)) return []
  return AHEAD.blows.filter((name) => has(name)).map((name) => at(name)).filter((m) => m >= at(AHEAD.since) && m > frame('knock') && m < frame('slam')).sort((a, b) => a - b)
}
// The frame his look back ends on: the first of them; without one, the crack.
const turnAt = (): number => ahead()[0] ?? frame('crack')
export const actAt = (n: number): Act => (n >= turnAt() ? 'across' : n >= frame('tripleKick') ? 'back' : n >= frame('stormStart') ? 'pinned' : 'thrown')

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
// The thing his point comes onto and stays back on: the tip of the dead LEFT Office flipper, where it hangs on the frame.
const flipper = flipperOf('left')
const tipOf = (n: number): V3 => {
  const a = (flipperDeg('left', n) * Math.PI) / 180
  return world(flipper.pivot[0] + FLIP_REACH * Math.cos(a), flipper.pivot[1] + FLIP_REACH * Math.sin(a), floorZ(OFFICE))
}
// The blows after the kick: the flipper's dead knock, away from its tip; the slingshot's crack, away from its face.
const sling = table.slings.find((g) => g.id === 'street.sling.right')!
const late = (): Blow[] => {
  const k = ballAt(frame('knock')), a = (flipperDeg('left', frame('knock') - 1) * Math.PI) / 180
  const tip = [flipper.pivot[0] + FLIP_REACH * Math.cos(a), flipper.pivot[1] + FLIP_REACH * Math.sin(a)]
  return [
    { n: frame('knock'), way: [k.x - tip[0]!, -(k.y - tip[1]!), 0], hard: ACT.back.knock },
    { n: frame('crack'), way: [-(sling.c[1] - sling.a[1]), -(sling.c[0] - sling.a[0]), 0] }
  ]
}
const clamp = (t: number): number => Math.min(1, Math.max(0, t))

// THE EYE HIS ACTS ARE GIVEN: the eye of the lens that draws the frame (T28, point 4 b). The scene draws with the standing lens (homePose(0)) on a
// frame where this span's lens cell gives nothing, so that is the eye then, and no other is made up; such a frame is a fault of the lens that shows,
// and `lensGives` lets a count name it.
export const lensGives = (at: At): boolean => (lensCell as Cell).lens?.(at) != null
const eyeAt = (at: At): V3 => (lensCell as Cell).lens?.(at)?.eye ?? homePose(0).eye

// His seat on a frame: where his tip points, where his face looks, where his middle lies in the glass.
export const seatAt = (at: At): Seat => {
  const { n } = at
  const glass = glassOf(ballAt(n))
  const eye = eyeAt(at)
  const act = actAt(n)
  const hit = blows()
  if (act === 'thrown') {
    // 2.1: he stands as the pointer he is and every blow throws him flat, away from the cup; as the blows quicken he never comes back to standing.
    return knocked(planted(glass, eye), n, hit, ACT.thrown)
  }
  if (act === 'pinned') {
    // 2.3: pinned and shaking. From gapTry his tip goes for the gap and strains at it; the cup that bats him back is a blow like the others.
    const tried = frame('gapTry'), batted = frame('gapBatted')
    const pinned = trembling(planted(glass, eye), n, ACT.pinned.shake)
    const k = n < batted ? clamp((n - tried + 1) / ACT.gap.turn) : 1 - clamp((n - batted + 1) / ACT.gap.off)
    const base = k > 0 ? mixSeat(pinned, strain(n, glass, eye, gap(), k), smooth(k)) : pinned
    return knocked(base, n, hit, ACT.pinned)
  }
  // 2.4 and 2.5: shot down the middle point first; his point comes onto the dead flipper he is shot at; the flipper's knock rings in him; his tip
  // comes round BACK to it and stays on it as he falls.
  const kick = frame('tripleKick'), crack = frame('crack')
  const way = (m: number): V3 => glassOf(ballAt(m)).at
  // The pose kit's swing back (act 2 again): from the kick his point comes round onto the flipper, is on it on the knock's own frame and stays back
  // on it, behind him, as he is carried on and falls.
  const back = swingBack(n, glass, eye, tipOf, way, { from: kick, on: frame('knock'), rest: knocked(planted(glass, eye), n, hit, ACT.pinned) })
  if (act === 'back') return knocked(back, n, late(), { ring: ACT.back.ring })
  // With AHEAD, from its first blow on: the pose kit's word, handed the look back's seat of this frame as the seat he is taken from.
  const list = ahead()
  if (struck && list.length > 0 && n >= list[0]!) return struck(n, glass, eye, list, way, { before: back, turn: AHEAD.turn })
  // 3.1's crossing, in the same view: the crack gives him his quarter turn; he goes across to the firehouse's front point first along his way.
  const over = ride(n, glass, eye, { path: way, ease: 3 })
  return knocked(mixSeat(back, over, smooth(clamp((n - crack + 1) / ACT.across.turn))), n, late(), { ring: ACT.across.ring })
}
export const cursor: Cursor = (at) => seatPose(seatAt(at), glassOf(ballAt(at.n)))
