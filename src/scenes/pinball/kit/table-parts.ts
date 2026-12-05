// PINBALL SCENE, the kit: THE TABLE'S MOVING PARTS. Owner: pin_table_parts. One file, every behaviour called by its name, each a plain function of the
// scene's frame n (no memory: any n, in any order, and n may lie between two frames for the open shutter). No frame is typed here: every moment is read
// from the take by an event's name (../clock: at, has; ./path: trackAt, timeAt). The numbers below are lengths and sizes counted from a named event.
//
// It calls the old table's own bodies (src/table/draw.ts) and edits none: a part is moved by the state the old body already answers to (the seconds
// since a blow, the plunger's draw, the door's two quarter turns, a flipper's angle). Nothing at rest changes: before its event every part gives the
// old table's own rest state. Not here: the table's light (kit/table-lights.ts), fire, smoke, sparks, streaks and the ring (kit/fx.ts), the ball and the
// arrow, the lens, sound.
//
// THE CALLS, in the order the scene plays (a call marked STAND-IN answers by name now and gets its look later; none of them changes a picture yet):
//   plungerDraw(n)            0 to 1: the cup's spring dipping under him at cupCatch, the plunger drawing back to launch, the stroke (the take's track)
//   cupDip(n)                 the same dip in balls, for whoever seats a thing on the cup
//   struckSince(id, n)        seconds since the last blow on a thing of the layout, by the layout's id (LONG_AGO before any): slingshots, cups, the door
//   slingKick(id, n)          the same, for a slingshot
//   doorStands(n)             true while the revolving door stands whole and sharp (before he strikes it)
//   doorTurn(n)               radians the door has turned since it stood: the take's track of the door, with its jolt at his blow (DOOR_SEAT below)
//   doorRate(n)               radians a second it turns at (for the effects helper's streaks and the lens)
//   doorSmear(n)              radians of arc each wing is smeared over while the door whirls (T30 b point 1): on the strike's own frame the arc the
//                             wing jolted through; 36 degrees of thin sweep from then on (T30 d); 0 again when the door has run down
//   flipperDeg(i, n)          degrees of a flipper, the layout's index (25 hangs, -25 is up): the tip knocked limp, the sag, the three clicks
//   cupSince(id, n), cupsFire(n)   a cup struck; all three cups firing at once (seconds since)
//   houseDoor(n)              the firehouse's door: { raise, rattle }: shut ON him on houseSlam's own frame, shuddering on each thump, flung up on
//                             houseKick's own frame, flung up once more at houseDoors; it hangs where the old door hangs at every other time
//   houseShut(n), houseSince(n)    true from the slam to the kick; seconds since slam, thump 1, thump 2, kick
//   hqGlassOut(n), hqHole()        HQ's front blown out where he goes through it on panesOut (T80 c): [seconds since]; the hole's place in balls
//   hqColumnOut(n), hqColumn()     his column of HQ's front broken ahead of him, floor by floor (T95): [seconds since each floor went, or -1]; each
//                                  floor's opening in balls (the shards are the pay-out helper's)
//   hqFloorName(k)                 the take's name glass floor k of his column (1 the lowest) goes on, by the switch floorsOnCrown
//   rampSnap(n)                    the share of its kick the Office drain's ramp stands snapped up at on rampThrow and the three frames after
//   leafLands()                    the frame the firehouse's leaf lands on him (T70 b: after his strike on the plate), or -1
//   houseDoors(n)             0 to 1 since the doors banged open (for the steel balls' way out)
//   loansRock(n)              STRUCK (T34 b): Student Loans does not move; its blow is the lights' and the effects'
//   steelAt(k, n)             the place of cold steel ball k (1 to 3) or null: out in one file, off the flipper into the drain            STAND-IN
//   wireEnd(n)                balls, the wire's end sprung up                                                                             STAND-IN
//   coilLipBroken(n), doorTorn(n), hqDoorsIn(n), signBurning(n)   THE FOUR THINGS THAT BREAK OR BURN: seconds since each event, or -1 while the
//                             approved look stands whole. Each is behind its own switch (../switches) and is off alone.                   STAND-IN
//   partsAt(n)                all of the above as one state
//   drawTable(n, out, light)  the old table's shapes with every moving part in that state, pushed on the draw list; `light` is the lights kit's
//   tableShapes(state, light) the same for a state a caller has changed
import * as THREE from 'three'
import type { PartMaker } from '../../../real/types'
import { block } from '../../../shell/metrics'
import { words } from '../../../shell/words'
import type { DrawList, Shape } from '../../../stage/types'
import { DOORS, anchorId, fixedShapes, movingShapes, zoneAt } from '../../../table/draw'
import { BALL, FLIP, FLIP_REACH, MID, TIER_Y, floorZ, holdOf, railOf, table } from '../../../table/layout'
import type { Machine } from '../../../table/physics'
import { parts as HARDWARE } from '../../../table/real/hardware'
import { parts as FRAME } from '../../../table/real/frame'
import { TUBE, line as tubeLine } from '../../../table/real/frame/loader'
import { parts as PLAY } from '../../../table/real/play'
import { parts as CORPORATE } from '../../../table/real/models/corporate'
import { CASE as BEACH_CASE } from '../../../table/real/models/corporate/beach'
import { DOOR as OLD_DOOR, buildRevolving, dropRevolving } from '../../../table/real/models/corporate/revolving'
import { WEDGE } from '../../../table/real/models/corporate/wedges'
import { doorOf as oldHouseDoor, parts as STREET } from '../../../table/real/models/street'
import { DOOR as OLD_LEAF, FIREHOUSE_DECK, MOUTH } from '../../../table/real/models/street/firehouse'
import { CORPORATE_KEY, OFFICE_KEY, STREET_KEY } from '../../../table/real/lights/colours'
import { Geo, type V3 } from '../../../table/real/hardware/geo'
import { rounded } from '../../../table/real/hardware/kit'
import { POST, SLING as OLD_SLING } from '../../../table/real/hardware/tier'
import { FIN, TONE, mesh as meshOf, metalOf, shade } from '../../../table/real/hardware/mats'
import { studio } from '../../../post/studio'
import { local, localBalls, zoneOf } from '../../../table/real/zone'
import { toWorld } from '../../../stage/camera'
import { FPS, at, has } from '../clock'
import * as SWITCH from '../switches'
import { ballAt, take, timeAt, trackAt } from './path'
import * as POSES from './poses-2'

const DEG = Math.PI / 180
// A thing not yet struck answers as struck this many seconds ago (the old bodies are at rest long before this).
export const LONG_AGO = 9
// The full draw of the plunger, in balls (STATED by the pinball builder: the track `plunger` is the share of it).
export const PLUNGER_DRAW = 0.9
// How thick a flipper is drawn, in pixels over its floor (as the old table draws it).
const FLIP_HIGH = 44
// THE DOOR SEATED ON HIM, AND ITS JOLT (ruling T30, point 3). The old door has four wings and he is a ball's width across at 0.75 balls from the post:
// he fits between two wings only when he lies 45 degrees past a wing. On the take (head 763dbe78) he rides 7.2 degrees past one (MEASURED), so a wing
// would cut through his glass on every frame he is in the door. So the struck wing leaps ahead of him: over `frames` frames from his blow the door
// gains `lead` on the take's track (on the blow's own frame it has turned about 39 degrees, the track's 27 and the leap's 12) and keeps it from then
// on, the wings 45 degrees ahead of him and behind him. At rest and before the blow nothing changes; `lead` 0 gives the take's track bare.
// SINCE THE TAKE b1e1e57e THE TRACK SEATS HIM ITSELF (T30 b point 4): the lead is 0 and the door turns by the take's track bare.
// T57 b (HE DOES NOT PASS THROUGH A LEAF ON ANY FRAME). MEASURED on the take 0cc15d5d: from the fifth frame after his blow to the throw he rides in
// ONE bay, the wing behind him touching him; but he comes in ON the standing wing he strikes and the track turns it BEHIND him, through him, on
// the blow's frame, the frame before it and the three after (he lies 44, 32, 20, 11 and 1 pixels deep in it). So THE WING HE STRIKES GOES AHEAD OF
// HIM: he pushes it open. From `before` frames before his blow the struck wing is held just ahead of his glass, reckoned from his place on each
// frame; within `after` frames that is the take's track a quarter turn on, which a door of four wings shows as the track's own picture, and it
// stays so. Nothing moves before he touches the wing.
export const DOOR_SEAT = { lead: 0, frames: 4, before: 2, after: 6 }
/** Radians the door stands ahead of the take's track because he pushes the wing he struck (0 to a quarter turn). */
const pushedOpen = (n: number): number => {
  if (!KIT_SWITCH.doorPushed || !has('doorStrike')) return 0
  const a = at('doorStrike')
  if (n < a - DOOR_SEAT.before) return 0
  if (n > a + DOOR_SEAT.after) return QUARTER
  const hub = holdOf('corporate.revolving').c
  const bearing = (m: number): [number, number] => { const b = ballAt(m); return [Math.atan2(b.y - hub[1], b.x - hub[0]), Math.hypot(b.x - hub[0], b.y - hub[1])] }
  const glass = 0.5 + OLD_DOOR.thick / 2 / BALL
  const [ang, d] = bearing(n)
  if (d >= OLD_DOOR.reach / BALL + glass) return 0
  // The standing wing nearest his bearing as he strikes: the one he pushes.
  const struck = OLD_DOOR.rest + Math.round((bearing(a - 1)[0] - OLD_DOOR.rest) / QUARTER) * QUARTER
  let past = ang - struck - trackAt('door', n)
  past -= Math.round(past / (2 * Math.PI)) * 2 * Math.PI
  return Math.max(0, Math.min(QUARTER, past + Math.asin(Math.min(1, glass / d))))
}
// A dead flipper sags under him by this many degrees (the old flipper hangs at FLIP.rest); a raised flipper holds at FLIP.up.
export const SAG = 5

const clamp = (v: number): number => Math.max(0, Math.min(1, v))
const smooth = (u: number): number => { const c = clamp(u); return c * c * (3 - 2 * c) }

// ---- the take, read by name -------------------------------------------------------------------------------------------------------------------------
/** True seconds from a name of the take to the frame n (negative before it), by the slowed clock: what slows the film slows the parts. */
export const secondsSince = (name: string, n: number): number => timeAt(n) - (take.names.find((x) => x.name === name)?.t ?? timeAt(at(name)))
/** Seconds since a name, or LONG_AGO before it or where the take has no such name yet. */
const ago = (name: string, n: number): number => {
  if (!has(name)) return LONG_AGO
  const s = secondsSince(name, n)
  return s < 0 ? LONG_AGO : s
}
// Where the take's blow has no `id` yet (spans 2 to 5 stand as targets), the thing a name strikes. It falls away name by name as the take says the id.
const STRIKES: Record<string, string[]> = {
  sling1: ['corporate.sling.left'], slingHazard: ['street.sling.right'], 'bank.1': ['street.sling.left'], 'bank.2': ['street.sling.right'], kickBack: ['street.sling.right'], slingCrack: ['street.sling.right'],
  tripleKick: ['office.bumper.1', 'office.bumper.2', 'office.bumper.3'], loansBlow: ['street.bank'], houseSlam: ['street.firehouse'], houseKick: ['street.firehouse']
}
/** Seconds since the last blow on a thing of the layout, by its id; LONG_AGO before any. */
export const struckSince = (id: string, n: number): number => {
  const t = timeAt(n)
  let best = LONG_AGO
  const named = new Set<string>()
  for (const x of take.names) {
    named.add(x.name)
    if (x.kind !== 'blow') continue
    if (x.id === undefined ? !STRIKES[x.name]?.includes(id) : x.id !== id) continue
    const s = t - x.t
    if (s >= 0 && s < best) best = s
  }
  // A blow of a span that still stands as a target: the clock has its frame, the take not yet its true second.
  for (const [name, ids] of Object.entries(STRIKES)) {
    if (named.has(name) || !has(name) || !ids.includes(id)) continue
    const s = t - timeAt(at(name))
    if (s >= 0 && s < best) best = s
  }
  return best
}

// THE BOARDROOM'S PLATES DROP AND STAY (T131 en, T131 fv 10; switch platesDrop). The approved plates are the old machine's own drop plates: the
// old drawing sinks a plate straight into its slot and keeps it there while the machine says it is down. So nothing stands in: from the frame
// of any blow of the take whose thing is a plate of the bank `bank`, the stand-in machine says that plate is down, and the old drawing does
// the rest in its own time. A plate once down stays down to the scene's last frame; no plate of another bank is touched (T34 b). The name may
// be of any kind (a blow, or the plate's fall named by itself): the thing it carries is what says which plate.
export const PLATES = { bank: 'corporate.boardroom.drop.' }
/** The plates that are down on a frame: each one's name in the layout and the seconds since it went (absent: none). */
export const platesDown = (n: number): [string, number][] | undefined => {
  if (!KIT_SWITCH.platesDrop || (has('out') && n >= at('out'))) return undefined
  const out: [string, number][] = []
  for (const x of take.names) {
    if (!x.id?.startsWith(PLATES.bank) || n < at(x.name) || out.some((p) => p[0] === x.id) || !table.targets.some((t) => t.kind === 'drop' && t.id === x.id)) continue
    out.push([x.id, (n - at(x.name)) / take.fps])
  }
  return out.length ? out : undefined
}

// ---- sequence 1 -------------------------------------------------------------------------------------------------------------------------------------
/** The plunger, 0 to 1 drawn: the cup's spring dips under him at cupCatch and swings out, the plunger draws back to launch, the stroke. */
export const plungerDraw = (n: number): number => trackAt('plunger', n)
/** The cup's dip under him, in balls. */
export const cupDip = (n: number): number => plungerDraw(n) * PLUNGER_DRAW
/** A slingshot's kick: seconds since it last kicked him. */
export const slingKick = (id: string, n: number): number => struckSince(id, n)

/** True while the revolving door stands whole and sharp: before he strikes it. */
export const doorStands = (n: number): boolean => n < at('doorStrike')
/** Radians the revolving door has turned since it stood: the take's track, seated on him. 0 until his blow. */
export const doorTurn = (n: number): number => {
  const turned = trackAt('door', n)
  if (turned <= 0) return pushedOpen(n)
  return turned + DOOR_SEAT.lead * clamp((secondsSince('doorStrike', n) * take.fps) / DOOR_SEAT.frames) + pushedOpen(n) - doorAgainst(n) + doorBat(n)
}
// THE DOOR BATS HIM (T127 y, T127 hh 2; switch doorBats, and only on a take that names the sling). He never goes in: from his blow on the door
// (`in`) to the sling (`out`) he rides in one bay about the post, and the wing at his back lies ON HIS GLASS on every one of those frames, reckoned
// from his place on each. The door is SEEN turning that way before he comes: it spins up between the names `from` and `up` and then turns at one
// pace, set so that the wing is at his back on the blow's own frame and so that the door has turned nothing before `from`. From the sling's frame
// it spins on at the pace it carried him at, each frame `run` of the frame before. No wing is torn out under the bat. Within `near` frames of his
// blow the wing ahead of his bay is kept out of his glass (the take brings him into the bay in less than a frame; the door's step is uneven there).
export const SLING = { in: 'hqStrike', out: 'doorSling', from: 's05', up: 'rampThrow', fling: 'doorFling', catch: 'doorCatch', hurl: 'doorHurl', lead: 24, near: 4, run: 0.93 }
// The door's marks on the take from his blow on, in the take's order: each frame he is taken onto a wing (his blow, every catch) and each frame
// a wing lets him go (every fling, every hurl, the sling), whatever their number.
const doorMarks = (): { n: number; on: boolean; sling: boolean }[] => {
  if (!has(SLING.in)) return []
  const stem = (name: string): string => name.replace(/\.\d+$/, '')
  const out: { n: number; on: boolean; sling: boolean }[] = []
  for (const x of take.names) {
    const k = stem(x.name)
    const on = x.name === SLING.in || k === SLING.catch
    if (!on && k !== SLING.fling && k !== SLING.hurl && x.name !== SLING.out) continue
    if (at(x.name) >= at(SLING.in)) out.push({ n: at(x.name), on, sling: x.name === SLING.out })
  }
  return out.sort((a, b) => a.n - b.n || (a.on ? 1 : -1))
}
/** The frame after the last on which a wing lies on him: the sling's own frame, or on a take with no sling the frame after its last release. */
const slingOut = (): number => {
  if (has(SLING.out)) return at(SLING.out)
  const off = doorMarks().filter((m) => !m.on)
  return off.length ? off[off.length - 1]!.n + 1 : -1
}
/** True on a take whose door bats him, with the switch on. */
export const batting = (): boolean => KIT_SWITCH.doorBats && has(SLING.in) && slingOut() > at(SLING.in) + 1 && has('doorStrike') && at(SLING.in) > at('doorStrike') + DOOR_SEAT.after
// The bearing of the wing at his back as it lies on his glass (radians about the post, the way the door's turn is counted).
const wingAtBack = (n: number): number => {
  const hub = holdOf('corporate.revolving').c
  const b = ballAt(n)
  const d = Math.hypot(b.x - hub[0], b.y - hub[1])
  return Math.atan2(b.y - hub[1], b.x - hub[0]) - Math.asin(Math.min(1, (0.5 + OLD_DOOR.thick / 2 / BALL) / Math.max(d, 1e-6)))
}
const wrap = (a: number): number => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI
// As he comes in (T57 b: no wing in his glass on any frame): his bearing about the post and the radians a wing must stand off it to lie clear of
// his glass, its face or its tip (0 while he is out of the wings' reach).
const offHim = (n: number): [number, number] => {
  const hub = holdOf('corporate.revolving').c
  const b = ballAt(n)
  const d = Math.hypot(b.x - hub[0], b.y - hub[1])
  const glass = 0.5 + OLD_DOOR.thick / 2 / BALL
  const reach = OLD_DOOR.reach / BALL
  const ang = Math.atan2(b.y - hub[1], b.x - hub[0])
  if (d >= reach + glass) return [ang, 0]
  const face = Math.asin(Math.min(1, glass / Math.max(d, 1e-6)))
  if (d * Math.cos(face) <= reach) return [ang, face]
  return [ang, Math.acos(Math.max(-1, Math.min(1, (d * d + reach * reach - glass * glass) / (2 * d * reach))))]
}
let batOf: { key: string; first: number; last: number; carried: number[]; before: number; pace: number; start: number; grow: number; back: number } | undefined
const bat = (): NonNullable<typeof batOf> => {
  const first = at(SLING.in)
  const last = at(SLING.out) - 1
  const key = `${first} ${last} ${take.names.length}`
  if (batOf?.key === key) return batOf
  const carried = [0]
  for (let m = first + 1; m <= last; m++) carried.push(carried[carried.length - 1]! + wrap(wingAtBack(m) - wingAtBack(m - 1)))
  // The door before he comes: frames of full pace it has turned by his blow, and the turn that puts a wing at his back there, the quarter
  // nearest the pace he is carried off at.
  const start = has(SLING.from) && at(SLING.from) < first - 2 ? at(SLING.from) : first - SLING.lead
  const grow = Math.max(1, Math.min(first - start, has(SLING.up) && at(SLING.up) > start ? at(SLING.up) - start : SLING.lead / 2))
  const frames = first - start - grow / 2
  const step = carried[1] ?? 0
  const stood = OLD_DOOR.rest + trackAt('door', first) + pushedOpen(first)
  const need = wingAtBack(first) - stood
  const before = need + Math.round((step * frames - need) / QUARTER) * QUARTER
  batOf = { key, first, last, carried, before, pace: before / frames, start, grow, back: wingAtBack(first) }
  return batOf
}
// A TAKE WHOSE OWN TRACK TURNS THE DOOR in the span of the bat: the turning is the take's, and the kit only SEATS it on him: within `near` frames
// of his blow a wing the track lays in his glass has passed him already; from the blow to the frame before the sling the wing nearest his back
// is laid on his glass; after the sling the seat is let go over `near` frames.
const trackTurns = (): boolean => Math.abs(trackAt('door', at(SLING.in)) - trackAt('door', at(SLING.in) - SLING.lead)) > DEG
// The spans he lies on a wing in: from his blow to the frame before the sling; on a take that flings him off the door and catches him again
// (the names `fling` and `catch`, and for each further round the same names with .2, .3 and so on), from the blow to the first fling, from each
// catch to the next fling, and from the last catch to the frame before the sling.
const onWing = (): [number, number][] => {
  const spans: [number, number][] = []
  let on = -1
  let done = -1
  for (const m of doorMarks()) {
    if (m.on) { if (on < 0 && m.n > done + 1) on = m.n; continue }
    if (on < 0) continue
    const end = m.sling ? m.n - 1 : m.n
    if (end >= on) { spans.push([on, end]); done = end }
    on = -1
  }
  if (!spans.length) spans.push([at(SLING.in), slingOut() - 1])
  return spans
}
// THE DOOR'S TURN EVENED OVER A FLIGHT (T130 z 1; switch doorEven). Between the frame a wing lets him go and the frame a wing takes him again the
// door's place on those two frames is given (a wing lies on him on both), and on the frames between no wing may lie in his glass. Off, each frame
// between is cleared alone, so the door may leap in one frame or stand for one. On, the whole flight is reckoned at once: of every way the door
// can turn from the one place to the other, never backward and never more than `most` degrees in a frame, with no wing in his glass on any
// whole frame, the one whose steps differ least from one even step is taken (searched on a grid of `grid` degrees, then settled exactly in
// `passes` passes); of the quarters the door may have gone on by, the one whose greatest and least step lie nearest. No named frame moves.
// On the parts of a frame the shutter asks for, a wing the step would lay in his glass stands off it at his rim.
export const EVEN = { grid: 1, most: 110, passes: 300, quarters: [-1, 0, 1, 2, 3] }
let seatOf: { key: string; from: number; turn: number[]; flights: [number, number][] } | undefined
// The seat frame by frame (radians added to the take's track). On a wing: the wing nearest his back laid on his glass. Coming to a wing, within
// `near` frames of it: a wing the track lays in his glass has passed him already. Flung off a wing and not yet caught: the seat runs evenly from
// the fling's to the catch's, by the quarter that keeps the door turning its own way at the evenest pace, and no wing lies in his glass: one at
// his back as he leaves is held behind him, one ahead of him as he comes back has passed him. After the sling the seat is let go over `near` frames.
const seats = (): NonNullable<typeof seatOf> => {
  const spans = onWing()
  const key = `${spans.join(' ')} ${take.names.length} ${trackAt('door', spans[0]![0])}`
  if (seatOf?.key === key) return seatOf
  const quarter = (a: number): number => a - Math.round(a / QUARTER) * QUARTER
  const lies = (m: number, add: number): number => OLD_DOOR.rest + trackAt('door', m) + pushedOpen(m) + add
  const seat = (m: number): number => quarter(wingAtBack(m) - lies(m, 0))
  const clearOf = (m: number, add: number, ahead: boolean): number => {
    const [ang, off] = offHim(m)
    if (off <= 0) return add
    const in1 = quarter(lies(m, add) - ang)
    return Math.abs(in1) < off ? add + (ahead ? off - in1 : -off - in1) : add
  }
  // One flight evened: the door's places on the frames between `was` and `a` (what is added to the take's track), and what is added on `a`.
  const evened = (was: number, a: number, start: number, end: number, keep?: number): { row: number[]; add: number } | undefined => {
    const g = EVEN.grid * DEG
    const first = lies(was, start)
    const count = a - was - 1
    if (count < 1) return undefined
    const hold = Array.from({ length: count }, (_, j) => { const [ang, off] = offHim(was + 1 + j); return { ang, off: Math.min(off, QUARTER / 2 - g) } })
    const free = (j: number, lie: number): boolean => hold[j]!.off <= 0 || Math.abs(quarter(lie - hold[j]!.ang)) >= hold[j]!.off
    const nearest = Math.round((start - end) / QUARTER)
    let best: { spread: number; row: number[]; add: number } | undefined
    for (const k of keep === undefined ? EVEN.quarters : [keep - nearest]) {
      const add = end + (nearest + k) * QUARTER
      const total = lies(a, add) - first
      if (total <= g) continue
      const mean = total / (count + 1)
      const size = Math.floor(total / g) + 1
      const wide = Math.ceil((EVEN.most * DEG) / g)
      let cost = new Float64Array(size).fill(Infinity)
      cost[0] = 0
      const came: Int32Array[] = []
      for (let j = 0; j < count; j++) {
        const next = new Float64Array(size).fill(Infinity)
        const by = new Int32Array(size).fill(-1)
        for (let x = 0; x < size; x++) {
          if (!free(j, first + x * g)) continue
          for (let w = Math.max(0, x - wide); w <= x; w++) {
            const c = cost[w]!
            if (c === Infinity) continue
            const d = (x - w) * g - mean
            if (c + d * d < next[x]!) { next[x] = c + d * d; by[x] = w }
          }
        }
        cost = next
        came.push(by)
      }
      let at = -1
      let least = Infinity
      for (let w = 0; w < size; w++) {
        const d = total - w * g
        if (cost[w] === Infinity || d < 0 || d > EVEN.most * DEG) continue
        if (cost[w]! + (d - mean) * (d - mean) < least) { least = cost[w]! + (d - mean) * (d - mean); at = w }
      }
      if (at < 0) continue
      const lie: number[] = new Array<number>(count)
      for (let j = count - 1; j >= 0; j--) { lie[j] = first + at * g; at = came[j]![at]! }
      // Settled exactly: each place drawn to the middle of its neighbours, kept in the bay the search laid it in.
      const room = lie.map((v, j) => {
        const h = hold[j]!
        if (h.off <= 0) return [-Infinity, Infinity]
        const bay = Math.floor((v - h.ang) / QUARTER)
        return [h.ang + bay * QUARTER + h.off, h.ang + (bay + 1) * QUARTER - h.off]
      })
      for (let pass = 0; pass < EVEN.passes; pass++) {
        for (let j = 0; j < count; j++) {
          const mid = ((j > 0 ? lie[j - 1]! : first) + (j < count - 1 ? lie[j + 1]! : first + total)) / 2
          lie[j] = Math.max(room[j]![0]!, Math.min(room[j]![1]!, mid))
        }
      }
      let lo = Infinity
      let hi = -Infinity
      let before = first
      for (let j = 0; j <= count; j++) { const now = j < count ? lie[j]! : first + total; lo = Math.min(lo, now - before); hi = Math.max(hi, now - before); before = now }
      if (lo < -1e-9) continue
      if (!best || hi - lo < best.spread - 1e-9) best = { spread: hi - lo, row: lie.map((v, j) => v - lies(was + 1 + j, 0)), add }
    }
    return best
  }
  const from = spans[0]![0] - SLING.near
  const until = spans[spans.length - 1]![1] + SLING.near
  const turn: number[] = []
  const flights: [number, number][] = []
  for (let m = from; m <= until; m++) turn.push(0)
  const put = (m: number, v: number): void => { turn[m - from] = v }
  for (let m = from; m < spans[0]![0]; m++) put(m, clearOf(m, 0, true))
  let carried = 0
  spans.forEach(([a, b], i) => {
    if (i > 0) {
      // Flung and not yet caught: try the quarters about the nearest and keep the one whose least step of the door is greatest.
      const [, was] = spans[i - 1]!
      const start = turn[was - from]!
      const end = seat(a)
      const nearest = Math.round((start - end) / QUARTER)
      let best: { least: number; row: number[]; add: number } | undefined
      // seatOneWing: no quarter of the kit's own is added in a flight: the door goes on by what the take's track turns it, so a wing stays the
      // same wing from catch to catch.
      const keep = KIT_SWITCH.seatOneWing ? Math.round(carried / QUARTER) : undefined
      for (const k of keep === undefined ? [nearest, nearest + 1, nearest - 1, nearest + 2] : [keep]) {
        const add = end + k * QUARTER
        const row: number[] = []
        for (let m = was + 1; m < a; m++) row.push(clearOf(m, start + ((add - start) * (m - was)) / (a - was), m - was > (a - was) / 2))
        let least = Infinity
        let before = lies(was, start)
        for (let m = was + 1; m <= a; m++) {
          const now = lies(m, m < a ? row[m - was - 1]! : add)
          least = Math.min(least, now - before)
          before = now
        }
        if (!best || least > best.least + 1e-9) best = { least, row, add }
      }
      const even = KIT_SWITCH.doorEven ? evened(was, a, start, end, keep) : undefined
      if (even) flights.push([was, a])
      const flight = even ?? best!
      flight.row.forEach((v, j) => put(was + 1 + j, v))
      carried = flight.add - end
    }
    for (let m = a; m <= b; m++) put(m, seat(m) + carried)
  })
  const last = spans[spans.length - 1]![1]
  // Whole quarters the door has gone on by stay (a quarter on is the same door); the rest is let go.
  for (let m = last + 1; m <= until; m++) put(m, carried + (turn[last - from]! - carried) * (1 - smooth((m - last) / SLING.near)))
  seatOf = { key, from, turn, flights }
  return seatOf
}
const doorSeat = (n: number): number => {
  const s = seats()
  const x = n - s.from
  if (x <= 0) return 0
  if (x >= s.turn.length - 1) return s.turn[s.turn.length - 1]!
  const i = Math.floor(x)
  const v = s.turn[i]! + (s.turn[i + 1]! - s.turn[i]!) * (x - i)
  if (x === i || !s.flights.some(([was, a]) => n > was && n < a)) return v
  // On a part of a frame in an evened flight (the shutter's own frames): a wing the even step between two whole frames would lay in his glass
  // stands off it on its nearer side, so a wing coming onto him is at his rim and never in him.
  const [ang, off] = offHim(n)
  if (off <= 0) return v
  const in1 = OLD_DOOR.rest + trackAt('door', n) + pushedOpen(n) + v - ang
  const near = in1 - Math.round(in1 / QUARTER) * QUARTER
  return Math.abs(near) < off ? v + (near >= 0 ? off - near : -off - near) : v
}
/** Radians the door has turned under the bat by a frame (0 with the switch off, on a take with no sling, and before the door starts). */
const doorBat = (n: number): number => {
  if (!batting()) return 0
  if (trackTurns()) return doorSeat(n)
  const b = bat()
  if (n <= b.start) return 0
  if (n <= b.first) {
    // Its pace grows smoothly over `grow` frames from the start and stands from then on.
    const u = clamp((n - b.start) / b.grow)
    const turned = b.pace * (b.grow * (u * u * u - (u * u * u * u) / 2) + Math.max(0, n - b.start - b.grow))
    if (n <= b.first - SLING.near || n >= b.first) return turned
    // The wing that will stand ahead of him in his bay: where its even pace would lay it in his glass as he comes in, it has passed him already.
    const [ang, off] = offHim(n)
    const short = wrap(ang + off - (b.back + QUARTER - (b.before - turned)))
    return off > 0 && short > 0 && short < 2 * off ? turned + short : turned
  }
  if (n <= b.last) {
    const i = Math.floor(n - b.first)
    const f = n - b.first - i
    return b.before + b.carried[i]! + (f > 0 ? f * ((b.carried[i + 1] ?? b.carried[i]!) - b.carried[i]!) : 0)
  }
  const off = b.carried[b.carried.length - 1]! - (b.carried[b.carried.length - 2] ?? 0)
  return b.before + b.carried[b.carried.length - 1]! + (off * SLING.run * (1 - Math.pow(SLING.run, n - b.last))) / (1 - SLING.run)
}
/** THE DOOR AT THE WIN (T29 point 2): it moves on his blow's own frame (hqStrike) and turns AGAINST him, the way it did not turn when it threw him
 *  out, until it is torn off. A stand-in while the take's track of the door has no span 5: degrees it has turned by the blow's own picture, degrees
 *  a frame after it. */
export const AGAINST = { first: 24, each: 38 }
const doorAgainst = (n: number): number => {
  if (!has('hqStrike') || measured('hqStrike') || n < at('hqStrike') - 0.5 || batting()) return 0
  const f = n - at('hqStrike')
  if (f < 0) return AGAINST.first * DEG * (1 + 2 * f)
  const until = has('doorTorn') ? Math.max(1, at('doorTorn') - at('hqStrike')) : 4
  return (AGAINST.first + AGAINST.each * Math.min(f, until + 6)) * DEG
}
/** Radians a second the door turns at. */
export const doorRate = (n: number): number => (doorTurn(n + 0.5) - doorTurn(n - 0.5)) * take.fps

// THE OLD DOOR TURNED BY THE TAKE (taken over from pin_s01's kit/s01-table.ts, c0060cbb; one door now). The old model turns its rotor by two quarter
// turns, each from the seconds since a blow. A door of four wings looks the same after every quarter turn, so the turn, taken within one quarter, is
// handed to the old model as the seconds that give it.
const QUARTER = Math.PI / 2
const quarter = (t: number): number => {
  if (t >= OLD_DOOR.turn) return 1
  const u = t / OLD_DOOR.turn
  return 1 - (1 - u) * (1 - u) * (1 - u) + 0.035 * Math.sin(u * Math.PI * 3) * (1 - u)
}
const secondsFor = (share: number): number => {
  let lo = 0
  let hi = OLD_DOOR.turn
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (quarter(mid) < share) lo = mid; else hi = mid }
  return (lo + hi) / 2
}
/** The old door's own state for a turn in radians: [inside, seconds since in, seconds since out]. A door that has not turned gives the rest state. */
export const doorState = (turn: number, was: number[] | undefined): number[] => {
  if (turn <= 0) return was ?? [0, LONG_AGO, LONG_AGO]
  const share = (((turn / QUARTER) % 1) + 1) % 1
  return [was?.[0] ?? 0, secondsFor(share), 0]
}

// THE DOOR WHIRLING: SMEARED GLASS (T30 b point 1, T30 c point 2). Four wings alike cannot show a turn of 30 to 45 degrees a frame at any rate of
// pictures, and are not asked to: on his blow's own frame they jolt, each drawn with the glass it swept in that frame; from
// then on a thin sweep trails each wing (T30 d struck the full drum of glass: he was lost behind it). What carries the turning
// is he, his light and the drum of light (the effects helper's). The smeared door is a part of the scene (pinball-door), built by the old door's own
// builder, so that the door whole and the door smeared by nothing are the same picture; the old door is laid by while it whirls and is back, whole,
// when it has run down. The ribs of the sweep lie at another place in every picture (a drum of even ribs would itself stand still).
// T30 d (he is never lost in it): the sweep is thin, three ribs of glass over 36 degrees behind each wing and each rib lower than the one before it, so
// that there is no drum, no rim and no flat top: post and arrow are read through it, and the sweep of the wing ahead of him ends short of him.
export const TAKES = { bright: 1.6, dense: 4 }
// THE DOOR AS GLASS WHILE HE IS CARRIED (T130 l; switch doorGlass). From his blow on the door (`from`) through its throw (`to`) the wings away
// from him trail no afterimages, so no fan turns beside him: each is the wing itself, sharp, in glass `dense` times its own density and `tint`
// times its own colour: a cross of clear panes about the post. Through the parts of a frame the shutter asks for, every wing but the one at
// his back stands where it stood on the whole frame (the turn since then rides to the part), so the shutter lays no fan of them either. The
// wing at his back stands as it stood and turns with him. The turning is told by him.
export const GLASSY = { from: 'doorStrike', to: 'doorThrow', tint: 0.75, dense: 0.25 }
/** True on the frames the door is drawn as clear glass: the whole frames from his blow on it through its throw, with the switch on. */
export const doorGlassy = (n: number): boolean => KIT_SWITCH.doorGlass && has(GLASSY.from) && has(GLASSY.to) && n >= at(GLASSY.from) && n < at(GLASSY.to) + 1
// THE WING BETWEEN HIM AND THE LENS IS THIN GLASS (T131 h; switch wingThin). From the name `from` on, while he is within `reach` balls of the
// door's post and the door is whole, a wing of his bay (one that passes within `bay` balls of his middle at a place `along` it: the kit knows
// no lens, and from any lens it is a wing of his bay that lies over his glass) is the wing itself in glass `dense` times its own density, in
// its own colour: the wing is still seen by its edge and its shine, his arrow and his fire read through it. (He rides 0.75 balls from the
// post, so every wing that reaches his side of the door is one of these: measured in pin_s05's lens at 3:40 PM, a wing beyond his bay lay over him.) The solid wing of wingSolid is not
// drawn on a wing that is thinned. The other wings are as they were; while the door stands still they are the old door's own wings, each alone.
export const THIN = { from: 'hqStrike', reach: 1.3, dense: 0.04, tint: 0.25, bay: 0.9, along: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] }
// On a catch's own frame nothing is thinned: the wing that strikes him is the blow's striker and stands as it was (T131 ai 1).
export const wingThin = (n: number): boolean => {
  if (!KIT_SWITCH.wingThin || !has(THIN.from) || n < at(THIN.from) || doorTorn(n) >= 0 || Math.hypot(...fromDoor(n)) >= THIN.reach) return false
  const f = Math.floor(n + 1e-6)
  return !doorMarks().some((m) => m.on && m.n === f && m.n !== at(THIN.from))
}
// THE DOOR'S MARKS (T131 fv, T131 fy 2; switches wingBent, wingHangs, capOff; each alone). The door's laps each leave a mark on the door, all on
// ONE wing, the post and its cap. The wing is not typed: it is the wing that points nearest the table's right on the frame of the take's name
// `gold` (T131 fx), or without that name on the frame of the last of the marks' own names the take holds. On `bent` that wing is knocked out
// of square: `square` round the post from its right angle and `tip` sideways in its clamps, `shares` of both on the blow's frame and the frames
// after. On `hangs` it lets go below: it hangs from its upper clamp, its outer end `droop` lower, and swings sideways about that clamp. The
// swing is driven by blows only (T131 fy 2): the blow itself and each catch after it kicks it, the first by `kick`, each next `more` times
// wider up to `most`; a kick's swing beats at `beat` radians a frame and dies in `die` frames, and no swing starts of itself. On `cap` the
// post's cap flies off: up at `rise` pixels a frame, `side` pixels a frame across and up the table, both dying at `slow` a second, falling at
// `fall`, tumbling `tumble` radians a frame, and lies on the floor. Every mark holds to the scene's last frame and no longer: from the
// hand-back the old door stands whole. At rest and before each blow nothing differs.
// THE HANGING WING LAGS ON A FLING (T131 hj 1, sized by T131 ia 2; switch wingLag, on a wing that hangs). Held by one clamp, it is thrown
// back on its hinge by each fling of the door after it let go: over the `over` frames after the fling it falls behind the door, evenly, to
// `behind` and no further (never more than the door has turned since the fling: it is never thrown backward), then catches up `home` a
// frame. A fling that finds it still behind throws it from where it is. No fling, no lag; it never moves of itself, and the door's own
// turn is not touched.
// THE WING GONE (T131 fv, T131 hi 6; switch wingGone). On `gone` the marked wing leaves its last clamp: it flies off as a wing torn away
// flies (RIPPED), from where it hung, falls and lies, and the door turns on with three wings and a gap where it stood.
// TORN, NOT LIFTED OFF. It does not leave as a pane held upright. For `held` frames, the
// name's own and the next, it is still on the post by its upper clamp alone: the blow swings its outer end round the post the way the door
// was turning (`yaw` a frame) and kicks its foot out the same way (`roll` a frame), so it is seen breaking at the hub, hinge side last.
// Then the clamp lets go: it goes on from where it is, sideways with the speed that swing gave it, dying by `drag` a frame, and `lift`
// upward, falls, and keeps both turns (the second pair of `yaw` and `roll`), so that its face, its edge and its ends show by turns, until it lies
// flat. A stump of it stays on the post: the wing's own glass drawn once more at `stump` of its length, its broken end cut aslant by
// `slant` pixels of length for each pixel of height, turning with the door.
// FOUR TRIALS ON THE MARKED WING, each behind its own switch, each off. wingSlant: from the first catch after the one that let it go,
// the hanging wing does not settle where it hung: its outer end sinks to `askew`'s first angle and its foot stays kicked sideways by the
// second, the way it will tear, and the swing rides on top of that. wingShard: the stump is not the long strip but a short three-cornered
// piece of the wing's own glass under the upper clamp, `shard` high and wide (pixels) and that far below the wing's top, point down, its
// broken side one slant. noStump: nothing of the wing stays on the post. wingLands: the torn wing falls as fast as brings it flat on the
// floor on the frame of the take's name `thud` (without that name: `down` frames after its own), at `lies` (balls from the post, across
// and up the table), and lies there; no corner of it goes under the floor. leanHeld: the upper clamp holds for `lean` frames, not `held`:
// the wing swings round the post as far as in `held`, and its foot is kicked up ahead of him to level by the last of them, so that he
// passes under it.
// wingThrow: as the clamp lets go the wing is thrown upward by `throw` pixels a frame, not `lift`, so that its glass passes over him and
// not through him; with wingLands it still lies flat on the same frame.
// wingOwn: a wing drawn alone (torn away, gone, or the stump) is drawn in its OWN glass. With it off such a wing is drawn in the glass of
// wing 0 moved as if it were its own, which stands a quarter turn or more from where the wing stood; off keeps that, so that nothing
// drawn before changes.
export const WEAR = { bent: 'wingBent', hangs: 'wingHangs', cap: 'capOff', gone: 'wingGone', gold: 'goldStrike', square: 13 * DEG, tip: 7 * DEG, shares: [0.6, 1], droop: 9 * DEG, kick: 10 * DEG, more: 1.5, most: 34 * DEG, beat: 0.6, die: 14, over: 4, behind: 45 * DEG, home: 9 * DEG, rise: 15, side: [-3.2, 1.6] as [number, number], slow: 2.5, fall: 900, tumble: 0.42, held: 2, yaw: [0.4, 0.17] as [number, number], roll: [0.3, 0.38] as [number, number], lift: 4.5, drag: 0.1, stump: 0.3, slant: 0.13, askew: [16 * DEG, 20 * DEG] as [number, number], lean: 4, down: 14, shard: [27, 14, 8] as [number, number, number], lies: [-2.3, -0.2] as [number, number], thud: 'flipperThud', throw: 26 }
/** The marked wing, 0 to 3, or -1 on a take that names no mark. */
const wornWing = (): number => {
  const name = [WEAR.gold, WEAR.gone, WEAR.hangs, WEAR.bent].find((x) => has(x))
  if (!name) return -1
  const turn = doorTurn(Math.floor(at(name) + 1e-6))
  let best = -1
  let most = -2
  for (let k = 0; k < 4; k++) { const c = Math.cos(OLD_DOOR.rest - turn + k * QUARTER); if (c > most) { most = c; best = k } }
  return best
}
/** Radians the hanging wing stands behind the door on a whole frame (over 0: against the way the door turns), by the flings at or before it. */
const wingLag = (f: number): number => {
  const first = Math.floor(at(WEAR.hangs) + 1e-6)
  const flings = doorMarks().filter((m) => !m.on && m.n >= first && m.n <= f).map((m) => Math.floor(m.n + 1e-6))
  if (flings.length === 0) return 0
  let lag = 0
  let way = 1
  for (let g = flings[0]!; g <= f; g++) {
    const from = flings.filter((x) => x <= g).pop()!
    const thrown = g - from <= WEAR.over ? Math.min((WEAR.behind * (g - from)) / WEAR.over, Math.abs(doorTurn(g) - doorTurn(from))) : 0
    lag = Math.max(thrown, lag - WEAR.home, 0)
    if (g === from) way = Math.sign(doorTurn(from + 1) - doorTurn(from)) || way
  }
  return way * lag
}
/** The wing gone on a frame: the wing, seconds since it went, and the door's turn it is counted to have gone on (its own stand then: out of
 *  square and behind the door as it hung). Absent: held. */
export const wingGone = (n: number): [number, number, number] | undefined => {
  if (!KIT_SWITCH.wingGone || !has(WEAR.gone) || n < at(WEAR.gone) || (has('out') && n >= at('out'))) return undefined
  const wing = wornWing()
  if (wing < 0) return undefined
  const f = Math.floor(at(WEAR.gone) + 1e-6)
  const was = wearOf(f - 1, false)
  return [wing, (n - f) / take.fps, doorTurn(f) - (was?.[1] ?? 0)]
}
/** The door's wings as wingsTorn has them, with the marked wing's going laid in. */
const wingsNow = (n: number): number[] => {
  const out = wingsTorn(n)
  const g = wingGone(n)
  if (g && out[g[0]]! < 0) { out[g[0]] = g[1]; out[4 + g[0]] = g[2] }
  return out
}
/** The way a wing's outer end is swung as it tears on a whole frame (1: the way the wings' angle grows): against the door's last turn before it. */
const tornWay = (from: number): number => {
  const back = has(WEAR.hangs) ? Math.floor(at(WEAR.hangs) + 1e-6) : from - take.fps
  for (let g = from; g > back; g--) { const step = doorTurn(g) - doorTurn(g - 1); if (Math.abs(step) > 1e-6) return step > 0 ? -1 : 1 }
  return 1
}
/** The door's marks on a frame: the wing, its turn out of square, its tip, its droop, its swing (radians), seconds since the cap flew (-1: on),
 *  1 once the wing has gone. Absent: none. */
export const doorWear = (n: number): number[] | undefined => wearOf(n, true)
const wearOf = (n: number, losing: boolean): number[] | undefined => {
  if (!KIT_SWITCH.wingBent && !KIT_SWITCH.wingHangs && !KIT_SWITCH.capOff && !(losing && KIT_SWITCH.wingGone)) return undefined
  if (has('out') && n >= at('out')) return undefined
  const f = Math.floor(n + 1e-6)
  const since = (name: string): number => (has(name) ? f - Math.floor(at(name) + 1e-6) : -1)
  const lost = losing && wingGone(n) !== undefined
  const bent = KIT_SWITCH.wingBent ? since(WEAR.bent) : -1
  const hangs = KIT_SWITCH.wingHangs ? since(WEAR.hangs) : -1
  const cap = KIT_SWITCH.capOff ? since(WEAR.cap) : -1
  if (bent < 0 && hangs < 0 && cap < 0 && !lost) return undefined
  const wing = wornWing()
  const capSince = cap >= 0 ? (n - Math.floor(at(WEAR.cap) + 1e-6)) / take.fps : -1
  // The wing gone: no mark is left to stand on it; the cap's own tale goes on.
  // Behind the 1: the way its outer end is swung as it tears (1: the way the wings' angle grows), the way the door last turned before it.
  if (lost) {
    return [wing, 0, 0, 0, 0, capSince, 1, tornWay(Math.floor(at(WEAR.gone) + 1e-6))]
  }
  const share = bent >= 0 ? WEAR.shares[bent] ?? 1 : 0
  let droop = 0
  let swing = 0
  let lag = 0
  if (hangs >= 0) {
    droop = WEAR.droop * (WEAR.shares[hangs] ?? 1)
    if (KIT_SWITCH.wingLag) lag = wingLag(f)
    // The kicks: the blow that lets it go, then every catch after it; the last one at or before this frame is the one that swings it.
    const first = Math.floor(at(WEAR.hangs) + 1e-6)
    const kicks = [first, ...doorMarks().filter((m) => m.on && m.n > first).map((m) => Math.floor(m.n + 1e-6))].filter((k) => k <= f)
    const i = kicks.length - 1
    const t = f - kicks[i]!
    swing = Math.min(WEAR.most, WEAR.kick * WEAR.more ** i) * Math.exp(-t / WEAR.die) * Math.sin(WEAR.beat * t)
    // The slant that stays: from the first catch after the one that let it go, over that catch's frame and the next.
    if (KIT_SWITCH.wingSlant && i >= 1) {
      const s = WEAR.shares[f - kicks[1]!] ?? 1
      droop += (WEAR.askew[0] - droop) * s
      swing += WEAR.askew[1] * s * tornWay(has(WEAR.gone) ? Math.floor(at(WEAR.gone) + 1e-6) : kicks[1]!)
    }
  }
  return [wing, WEAR.square * share + lag, hangs >= 0 ? 0 : WEAR.tip * share, droop, swing, capSince, 0]
}
export const WHIRL = { part: 'pinball-door', old: 'model-revolving-door', ribs: 3, frames: 3, full: 36 * DEG, grow: 3, least: 0.5 * DEG, lower: 0.16, thin: 0.4, dim: 0.3, bold: 1.6, far: [1, 0.8, 0.6, 0.42, 0.34, 0.27], sweep: 4, fade: [1, 0.75, 0.5], pace: [5.2, 7.4], bay: 0.7 }
// (pin_s01, 6:55 AM: the far wings' fans stood as bright on the last turns as before.) The glass's colour barely dims it: its brightness is what it
// mirrors. So a wing away from him and every rib are drawn THINNER GLASS too (the glass's own density, its second coordinate, at the same share as
// its colour), and both fall further with the door's PACE: the first `sweep` levels of `far` by the sweep's share as before, the further ones as the
// pace goes from the first to the second figure of `pace` (turns a second: the whirl as he strikes it, the whirl of the last turns); `fade` is a
// rib's own share over the same pace.
/** This kit's own picture switches, each on by default and each off alone (they lie here until wiring gives them a home in ../switches):
 *  doorSweep: the whirling door's swept glass (off: the old sharp wings turn); houseDoorShuts: the firehouse's door shutting on him (off: it hangs
 *  where it hangs at rest, as approved); sweepClear: the sweep left out where it stands between him and the lens (off: every rib is drawn); clicksStandIn: the right Street flipper's answer to the clicks while the take has no track of it;
 *  slingJolt: a Street slingshot's plate leaping on a blow (off: the old plate's own small lift); plateShudder: the Student Loans plate he
 *  rampSnap: the Office drain's ramp snapping up under him on rampThrow (off: the ramp stands still);
 *  runs into on houseSlam shuddering and standing (off: it stands still); wingsTorn: the revolving door's wings on the lens's side of the post torn
 *  out of their clamps by his blow on hqStrike (off: the door keeps its four wings until it is torn off whole); doorPushed: the revolving door's struck wing going ahead of him;
 *  houseDoorOpens: the firehouse's shut door seen on its way up before it bangs open on houseDoors (off: it is up at once on houseDoors);
 *  leafKeepsFace: the firehouse's leaf heaved out of its slot between its blows, one face as on a blow (off: it turns about its slot, edge on);
 *  doorBats: on a take that names the sling the revolving door turns before he comes, takes him on a wing at his blow and carries him round to
 *  the sling, the wing on his glass on every frame, and spins on; no wing is torn out (off: the door as before);
 *  wingSolid: the revolving door's wing at his back, while it bears on him, drawn as solid glass (off: it is drawn as the other wings of his bay);
 *  houseEject: the firehouse's eject plate, out of the dark of the bay onto his back on the house's kick and shooting out as he goes (off: no
 *    plate is drawn);
 *  flipperSaves: the flipper the take wakes swings and drops by the take's track from its waking on (off: it lies dead through the save);
 *  leafKicks: under the hammer the firehouse's leaf comes down onto him on the kick's frame and its foot swings out after him (off: it is held up);
 *  steelGlint: on the steel ball's own body a small hard white glint on its upper side and a thin rim below in its board's lamp colour (off: neither);
 *  steelRoom: the steel ball's own body shows its room: a broad pale band of its board's lamps across its upper half and a dark belly under a
 *    soft horizon (off: its body as before);
 *  wedgeKick: a Corporate slingshot's slab shooting out at him on the take's blow on it and coming back (off: the slab stands still);
 *  doorEven: under doorBats, while he is flung off the revolving door and not yet caught, the door's turn is reckoned over the whole flight so
 *    that its steps are as even as no wing in his glass allows (off: each frame is cleared alone, and the door may leap or stand for a frame);
 *  doorGlass: while he is carried round in the revolving door (his blow on it to its throw) the wings away from him are clear pale glass, a
 *    cross, with none of the sweep's afterimages (off: they trail their fans, as before);
 *  slamLeaf: under the hammer, the firehouse's leaf comes down onto his crown on the frame he strikes the plate in the bay and is lifted from
 *    there for the first thump (off: the hammer as before, the leaf thrown up by the strike);
 *  leafRiseEven: under the hammer on a take with sill bounces, the firehouse leaf lifts off the sill by equal steps a frame while he flies
 *    back to the next thump (off: eased, which puts most of the lift on one frame).
 *  wingThin: from his blow on the headquarters on, while he is in the revolving door, a wing that stands between him and the lens is drawn in
 *    thin glass, so that his arrow and his fire read through it, but not on a catch's own frame, where the wing that strikes him is as before
 *    (off: every wing as before);
 *  bulgeOneWall: while the drain pipe's wall swells, the old pipe's own tube is not drawn under it, so that one wall is seen (off: both);
 *  pipeBulge: the drain pipe's wall swelling the way he was going where he strikes it in its bend, out in one frame and back with one small
 *  swing (off: the pipe stands still);
 *  houseHammer: the firehouse's leaf as a hammer on a take that names a third thump: down from the slam, a blow on each thump, lifted and
 *  swung back between them, he shoving nothing (off: the leaf of the hold, as before);
 *  floorsOnCrown: each glass floor of his column in HQ's front breaks as his crown comes through its foot, thrown outward and down (off: one name
 *  ahead of him and along the front, as before);
 *  flipperThud: the dead flipper he lands on after the save gives under him and stays down (off: it hangs as the take's track says);
 *  signLetter: from his blow on the firehouse's wall under its sign the sign's last letter leaves the board as type of its own and falls, the
 *  board standing one letter short from then on (off: the sign stands whole on every frame, as approved);
 *  wingBent: from the take's blow on, one wing of the revolving door stands out of square and tipped in its clamps (off: square, as approved);
 *  wingHangs: from the take's blow on, that wing has let go below and hangs from its upper clamp, swung wider by each catch (off: held);
 *  capOff: on the take's blow the cap of the revolving door's post flies off and lies on the floor (off: the post whole, as approved);
 *  seatOneWing: under the bat, on a take whose own track turns the door, the kit adds no quarter turn of its own while he is in the air
 *  between a fling and a catch, so each wing stays the same wing through the whole bout (off: it adds the quarters that even the door's step);
 *  wingLag: the hanging wing is thrown back on its hinge by each fling of the door, falls behind the door and catches up (off: it keeps
 *  its place on the door);
 *  wingGone: on the take's blow the marked wing of the revolving door leaves its last clamp, flies off and lies; the door turns on with three
 *  wings (off: four wings);
 *  wingSlant: from the first catch after the one that let it go, the hanging wing stays askew, sunk and kicked sideways (off: it hangs as before);
 *  wingShard: the gone wing leaves a short three-cornered shard under its upper clamp (off: the long strip);
 *  noStump: the gone wing leaves nothing on the post (off: the strip or the shard);
 *  wingLands: the gone wing lies flat on the floor, at a set place, on the frame of the take's next thud (off: it falls at the kit's own rate);
 *  leanHeld: the gone wing stays on its upper clamp for four frames and is kicked up level before it flies (off: two frames, leaning);
 *  wingOwn: a wing drawn alone is drawn in its own glass (off: in the first wing's glass, as until now);
 *  wingThrow: the gone wing is thrown upward harder as it tears, so that it passes over him (off: the kit's own lift);
 *  platesDrop: a plate of the boardroom's bank that a blow of the take strikes sinks into its slot and stays down (off: every plate stands);
 *  goldDoors: the golden doors' two leaves give inward under his blow and kick outward as the striker that throws him back, then swing shut
 *  (off: the leaves stand shut);
 *  paneBurst: the pane of the beach's case that he goes through bursts into shards that fly, fall and lie (off: the case whole);
 *  palmFelled: the palm in the beach's case tips over along his way and lies (off: the palm stands);
 *  sagStandIn: the same flipper's sag under his landing while the take has not measured the landing (off: it hangs as the take's track says). */
export const KIT_SWITCH = { columnRooms: true, doorSweep: true, houseDoorShuts: true, clicksStandIn: true, sweepClear: true, sagStandIn: true, slingJolt: true, doorPushed: true, plateShudder: true, wingsTorn: true, rampSnap: true, leafLeansOut: true, breakHqColumn: true, steelDark: true, houseDoorOpens: true, leafGives: true, leafClears: true, leafEndsOnCrown: true, leafKeepsFace: false, houseHammer: false, doorBats: false, pipeBulge: false, wingSolid: false, wedgeKick: false, houseEject: false, flipperSaves: false, leafKicks: false, steelGlint: false, steelRoom: false, doorEven: false, doorGlass: false, wingThin: false, bulgeOneWall: false, slamLeaf: false, leafRiseEven: false, floorsOnCrown: false, shaftFloorTorn: false, steelOwnBody: false, slingRubber: false, steelMirror: false, signLetter: false, flipperThud: false, wingBent: false, wingHangs: false, capOff: false, platesDrop: false, goldDoors: false, paneBurst: false, palmFelled: false, wingGone: false, wingLag: false, seatOneWing: false, wingSlant: false, wingShard: false, noStump: false, wingLands: false, leanHeld: false, wingOwn: false, wingThrow: false }
/** Radians of arc each wing is smeared over on a frame. */
export const doorSmear = (n: number): number => {
  if (!KIT_SWITCH.doorSweep || !has('doorStrike') || n < at('doorStrike')) return 0
  // On his blow's own frame each wing is drawn with the glass it swept in that frame, from where it stood: the jolt and its way are in one picture.
  const swept = Math.abs(doorTurn(n) - doorTurn(n - 1))
  return Math.min(WHIRL.full, swept * (1 + (WHIRL.frames - 1) * smooth((n - at('doorStrike')) / WHIRL.grow)))
}
const scatter = (n: number): number => { const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x) }
// THE SWEEP IS NOT DRAWN BETWEEN HIM AND THE LENS (T30 d point 1). Every view of the door looks up the table from the player's end (the door view,
// the choreography's shot 1.3): a rib of the sweep that stands before him as seen from there is left out. The four sharp wings are the old door's own
// and always stand. `before` and `beside` are balls: how far a rib may stand toward the lens of his middle, and beside it, and still be drawn.
export const CLEAR = { from: [0, 1] as [number, number], before: -0.3, beside: 0.75, at: [0.3, 0.62], front: 'shot5.4', along: [0.2, 0.32, 0.44, 0.56, 0.66], over: 0.64 }
// T65 a (4:22 AM): the door view of shot 1.3 is FROM ABOVE (T30 g, T53 f): nothing of the door stands between him and that lens, so before the
// front view of the win (the name `front`) a rib is left out only where it would lie over his own glass (within `over` balls of his middle at one
// of the places `along` it): the sweep then fans evenly behind all four wings, the wing he pushes ahead of him and the wing at his back both seen.
/** True from the frame the door is looked at from the front (the win's door view). */
const doorFromFront = (n: number): boolean => has(CLEAR.front) && n >= at(CLEAR.front)
// THE WINGS TORN AWAY AT THE WIN (T53 b made exact, 4:15 AM; switch wingsTorn). On `name` his blow tears out of its clamps every wing that stands on
// the lens's side of the post (the door view of the win looks up the table from the player's end), and each wing that the door, turning against him,
// swings round to that side before it is torn off whole: so from two frames after the blow no wing stands between him and the lens. A torn wing
// flies off sideways (to the side of the post it stood on) and inward, up the table, never past HQ's sill; it rises, tumbles, falls and lies flat.
// Pixels a frame it flies sideways, inward and up at first, how fast these die (a second), its fall, radians a frame it tumbles about its own
// length and spins, the share of its length's sine toward the lens from which a wing counts as on the lens's side.
export const RIPPED = { name: 'hqStrike', side: 36, inward: 10, rise: 9, die: 9, fall: 900, tumble: 0.5, spin: 0.12, front: 0.05 }
/** For each of the door's four wings: seconds since it was torn away (-1 while it is held), then the door's turn on the frame it went. */
export const wingsTorn = (n: number): number[] => {
  const out = [-1, -1, -1, -1, 0, 0, 0, 0]
  if (!KIT_SWITCH.wingsTorn || !has(RIPPED.name) || n < at(RIPPED.name) || batting()) return out
  const first = at(RIPPED.name)
  const last = Math.min(Math.floor(n + 1e-6), has('doorTorn') && SWITCH.breakDoor ? at('doorTorn') - 1 : first + 12)
  for (let k = 0; k < 4; k++) {
    for (let f = first; f <= last; f++) {
      const turn = doorTurn(f)
      if (-Math.sin(OLD_DOOR.rest - turn + k * QUARTER) > RIPPED.front) { out[k] = (n - f) / take.fps; out[4 + k] = turn; break }
    }
  }
  return out
}
// THE DOOR TORN OFF (switch breakDoor): from doorTorn it leaves its place whole, up the table into HQ's doorway with him, rising and tumbling.
// Pixels a frame it flies and rises at first, how fast both die (a second), radians a frame it tumbles.
// With HQ's doors left shut (breakHqDoors off): frames it takes to fall over at their sill; how far it rocks as it lands (a share of a quarter turn), the
// frames the rocking dies in and its beat.
export const TORN = { fly: 96, rise: 16, die: 2.2, tumble: 0.55, fall: 900, drop: 9, rock: 0.05, rest: 3, beat: 1.1 }
/** Pixels the torn door's middle can fly before a wing's edge meets HQ's shut doors (the old layout's own numbers). */
const doorToSill = (): number => (DOOR_AT[1] - (TIER_Y[0]! + DOORS.y + 0.09)) * BALL - OLD_DOOR.reach
const DOOR_AT = holdOf('corporate.revolving').c
const wingOf = (glass: THREE.BufferGeometry, k: number): THREE.BufferGeometry => {
  // The old glass is one piece of four wings: the triangles of wing k, by where each lies round the post.
  const g = new THREE.BufferGeometry()
  const pos = glass.getAttribute('position')
  const keep: number[] = []
  for (let i = 0; i + 2 < pos.count; i += 3) {
    const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3
    if ((((Math.round(Math.atan2(y, x) / QUARTER) % 4) + 4) % 4) === k) keep.push(i, i + 1, i + 2)
  }
  for (const name of Object.keys(glass.attributes)) {
    const from = glass.getAttribute(name)
    const to = new Float32Array(keep.length * from.itemSize)
    keep.forEach((i, j) => { for (let c = 0; c < from.itemSize; c++) to[j * from.itemSize + c] = from.getComponent(i, c) })
    g.setAttribute(name, new THREE.BufferAttribute(to, from.itemSize))
  }
  g.boundingSphere = glass.boundingSphere
  g.boundingBox = glass.boundingBox
  return g
}
interface Whirling { rotor: THREE.Object3D; home: THREE.Vector3; ribs: { wing: number; j: number; mesh: THREE.Mesh; tones?: THREE.BufferGeometry[]; solid?: THREE.BufferGeometry; clear?: THREE.BufferGeometry; thin?: THREE.BufferGeometry; own?: THREE.BufferGeometry }[]; made: THREE.BufferGeometry[]; glass: THREE.Mesh; loose: THREE.Group[]; stump?: THREE.Mesh; shards: THREE.BufferGeometry[]; alone: THREE.BufferGeometry[]; cap?: { solid: THREE.Mesh; whole: THREE.BufferGeometry; less: THREE.BufferGeometry; off: THREE.Group } }
const WING_MID = [(OLD_DOOR.post + 4 + OLD_DOOR.reach) / 2, OLD_DOOR.foot + OLD_DOOR.tall / 2]
const rip = { q: new THREE.Quaternion(), z: new THREE.Vector3(0, 0, 1), axis: new THREE.Vector3(), mid: new THREE.Vector3() }
const tear = { d: new THREE.Vector3(), at: new THREE.Vector3(), was: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), m: new THREE.Matrix4(), s: new THREE.Matrix4(), one: new THREE.Vector3(1, 1, 1) }
const wear = { d: new THREE.Vector3(), t: new THREE.Vector3(), p: new THREE.Vector3(), at: new THREE.Vector3(), q: new THREE.Quaternion(), r: new THREE.Quaternion() }
const whirling = new WeakMap<THREE.Object3D, Whirling>()
const whirl: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? `whirl-${KIT_SWITCH.doorGlass ? 6 : 5}${KIT_SWITCH.wingThin ? 't' : ''}${KIT_SWITCH.capOff ? 'c' : ''}|${s.id}` : ''),
  make(s, ctx) {
    const o = buildRevolving(zoneOf(s), ctx)
    const rotor = o.children[0]!
    const glass = rotor.children.find((c) => c.name.startsWith('revolving.glass')) as THREE.Mesh
    const ribs: Whirling['ribs'] = []
    const made: THREE.BufferGeometry[] = []
    for (let k = 0; k < 4; k++) {
      const wing = wingOf(glass.geometry, k)
      made.push(wing)
      // A rib is no brighter than the sharp wing it trails (pin_s01, 5:12 AM: the fans stood brighter than his arrow): the wing's own glass, its
      // colour at `dim` of the wing's.
      const pale = wing.clone()
      const tint = pale.getAttribute('color') as THREE.BufferAttribute | undefined
      if (tint) for (let i = 0; i < tint.array.length; i++) (tint.array as Float32Array)[i] = tint.array[i]! * WHIRL.dim
      made.push(pale)
      // Rib 0 is the wing itself once more, at its own place and in its own colour, a little thicker across its glass while the door whirls
      // (`bold`; pin_s01, 5:34 AM: the lone sharp wing ahead of him was not found between him and the next fan). None at rest.
      for (let j = 0; j < WHIRL.ribs; j++) {
        const rib = new THREE.Mesh(j === 0 ? wing : pale, glass.material)
        // (5:46 AM, seen: the brightest things of the whirling door were the two sharp wings AWAY from him, the page's glass with its bright edge.
        // While it whirls the wings of his bay keep their colour and stand bolder; a wing away from him is drawn in its own glass at a share
        // `far` of its colour, the lower the faster the door turns, and at its own thickness. At rest the old glass of four, untouched.)
        const tones = (j !== 0 ? WHIRL.fade : WHIRL.far).map((level) => {
          const whole = j !== 0 ? pale : wing
          if (level >= 1) return whole
          const g = whole.clone()
          const c = g.getAttribute('color') as THREE.BufferAttribute | undefined
          if (c) for (let i = 0; i < c.array.length; i++) (c.array as Float32Array)[i] = c.array[i]! * level
          const d = g.getAttribute('uv') as THREE.BufferAttribute | undefined
          if (d) for (let i = 0; i < d.count; i++) d.setY(i, d.getY(i) * level)
          made.push(g)
          return g
        })
        rib.name = `${WHIRL.part}.rib.${k}.${j}`
        rib.renderOrder = glass.renderOrder
        rib.receiveShadow = glass.receiveShadow
        rib.userData = { ...glass.userData }
        rotor.add(rib)
        // THE WING THAT TAKES HIM IS SOLID (T129 d, T128 p 2; switch wingSolid): the wing itself once more in glass `dense` times its own
        // density and `bright` times its own colour, for the one wing at his back while it bears on him. Never drawn with the switch off.
        let solid: THREE.BufferGeometry | undefined
        if (j === 0) {
          solid = wing.clone()
          const c = solid.getAttribute('color') as THREE.BufferAttribute | undefined
          if (c) for (let i = 0; i < c.array.length; i++) (c.array as Float32Array)[i] = c.array[i]! * TAKES.bright
          const d = solid.getAttribute('uv') as THREE.BufferAttribute | undefined
          if (d) for (let i = 0; i < d.count; i++) d.setY(i, d.getY(i) * TAKES.dense)
          made.push(solid)
        }
        // The wing as a clear pane (switch doorGlass): made only with the switch on, drawn only while he is carried.
        let clear: THREE.BufferGeometry | undefined
        if (j === 0 && KIT_SWITCH.doorGlass) {
          clear = wing.clone()
          const c = clear.getAttribute('color') as THREE.BufferAttribute | undefined
          if (c) for (let i = 0; i < c.array.length; i++) (c.array as Float32Array)[i] = c.array[i]! * GLASSY.tint
          const d = clear.getAttribute('uv') as THREE.BufferAttribute | undefined
          if (d) for (let i = 0; i < d.count; i++) d.setY(i, d.getY(i) * GLASSY.dense)
          made.push(clear)
        }
        // The wing in thin glass (switch wingThin): made only with the switch on, drawn only on a wing that stands between him and the lens.
        let thin: THREE.BufferGeometry | undefined
        if (j === 0 && KIT_SWITCH.wingThin) {
          thin = wing.clone()
          const c = thin.getAttribute('color') as THREE.BufferAttribute | undefined
          if (c) for (let i = 0; i < c.array.length; i++) (c.array as Float32Array)[i] = c.array[i]! * THIN.tint
          const d = thin.getAttribute('uv') as THREE.BufferAttribute | undefined
          if (d) for (let i = 0; i < d.count; i++) d.setY(i, d.getY(i) * THIN.dense)
          made.push(thin)
        }
        ribs.push({ wing: k, j, mesh: rib, tones, solid, clear, thin, own: wing })
      }
    }
    // Each wing's own glass, and (wingOwn off) the glass a wing drawn alone has had until now.
    const own = [0, 1, 2, 3].map((k) => ribs.find((r) => r.wing === k && r.j === 0)?.own ?? made[k]!)
    const alone = KIT_SWITCH.wingOwn ? own : made.slice(0, 4)
    // Each wing once more, alone (hidden until a wing is torn away: then the old glass of four is not drawn and each wing is drawn by itself).
    const loose: THREE.Group[] = []
    for (let k = 0; k < 4; k++) {
      const holder = new THREE.Group()
      holder.name = `${WHIRL.part}.wing.${k}`
      const wing = new THREE.Mesh(alone[k]!, glass.material)
      wing.renderOrder = glass.renderOrder
      wing.receiveShadow = glass.receiveShadow
      wing.userData = { ...glass.userData }
      wing.position.set(-WING_MID[0]! * Math.cos(k * QUARTER), -WING_MID[0]! * Math.sin(k * QUARTER), -WING_MID[1]!)
      holder.add(wing)
      holder.visible = false
      o.add(holder)
      loose.push(holder)
    }
    // The stump the gone wing leaves on the post (switch wingGone; made only with the switch on, drawn only once the wing has gone).
    let stump: THREE.Mesh | undefined
    if (KIT_SWITCH.wingGone) {
      stump = new THREE.Mesh(made[0]!, glass.material)
      stump.name = `${WHIRL.part}.stump`
      stump.renderOrder = glass.renderOrder
      stump.receiveShadow = glass.receiveShadow
      stump.userData = { ...glass.userData }
      stump.matrixAutoUpdate = false
      stump.visible = false
      o.add(stump)
    }
    // The short shard (switch wingShard; made only with it and wingGone on): each wing's own glass drawn down to a three-cornered piece
    // under its upper clamp, its top side along the wing's top, its point down at the post's side.
    const shards: THREE.BufferGeometry[] = []
    if (KIT_SWITCH.wingGone && KIT_SWITCH.wingShard) {
      const inner = OLD_DOOR.post + 4
      const top = OLD_DOOR.foot + OLD_DOOR.tall - WEAR.shard[2]
      for (let k = 0; k < 4; k++) {
        const g = own[k]!.clone()
        const at3 = g.getAttribute('position') as THREE.BufferAttribute
        const c = Math.cos(k * QUARTER)
        const d = Math.sin(k * QUARTER)
        for (let i = 0; i < at3.count; i++) {
          const x = at3.getX(i)
          const y = at3.getY(i)
          const across = -x * d + y * c
          const u = Math.min(1, Math.max(0, (x * c + y * d - inner) / (OLD_DOOR.reach - inner)))
          const v = Math.min(1, Math.max(0, (at3.getZ(i) - OLD_DOOR.foot) / OLD_DOOR.tall))
          const r = inner + u * WEAR.shard[1] * v
          at3.setXYZ(i, r * c - across * d, r * d + across * c, top - WEAR.shard[0] * (1 - v))
        }
        at3.needsUpdate = true
        g.computeBoundingBox()
        g.computeBoundingSphere()
        shards.push(g)
        made.push(g)
      }
    }
    // The post's cap as a thing of its own (switch capOff; made only with the switch on, drawn only once it has flown): the old post's own
    // triangles over the cap's foot, cut from a copy; the post without them is closed by the cap's own flat top, laid down on the post's end, darker.
    let cap: Whirling['cap']
    const solid = rotor.children.find((c) => c.name.startsWith('revolving.rotor')) as THREE.Mesh | undefined
    if (KIT_SWITCH.capOff && solid && !solid.geometry.index) {
      const from = solid.geometry
      const pos = from.getAttribute('position')
      const foot = OLD_DOOR.foot + OLD_DOOR.tall - 2.9
      const flat = OLD_DOOR.foot + OLD_DOOR.tall + 5.5
      const keep: number[] = []
      const cut: number[] = []
      const lid: number[] = []
      for (let i = 0; i + 2 < pos.count; i += 3) {
        const z = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3
        const r = Math.hypot((pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3)
        if (z > foot && r < OLD_DOOR.post + 3) { cut.push(i, i + 1, i + 2); if (Math.min(pos.getZ(i), pos.getZ(i + 1), pos.getZ(i + 2)) > flat) lid.push(i, i + 1, i + 2) } else keep.push(i, i + 1, i + 2)
      }
      const part = (list: number[], extra: number[]): THREE.BufferGeometry => {
        const g = new THREE.BufferGeometry()
        for (const name of Object.keys(from.attributes)) {
          const a = from.getAttribute(name)
          const to = new Float32Array((list.length + extra.length) * a.itemSize)
          list.forEach((i, j) => { for (let c = 0; c < a.itemSize; c++) to[j * a.itemSize + c] = a.getComponent(i, c) })
          extra.forEach((i, j) => {
            for (let c = 0; c < a.itemSize; c++) {
              let v = a.getComponent(i, c)
              // The lid: the flat top spread to the post's own radius, at the cut, at a third of its colour.
              if (name === 'position') v = c === 2 ? foot : v * (OLD_DOOR.post / (OLD_DOOR.post - 6.5))
              if (name === 'color') v *= 0.3
              to[(list.length + j) * a.itemSize + c] = v
            }
          })
          g.setAttribute(name, new THREE.BufferAttribute(to, a.itemSize))
        }
        g.boundingSphere = from.boundingSphere
        g.boundingBox = from.boundingBox
        made.push(g)
        return g
      }
      if (cut.length > 0 && lid.length > 0) {
        const off = new THREE.Group()
        off.name = `${WHIRL.part}.cap`
        const piece = new THREE.Mesh(part(cut, []), solid.material)
        piece.castShadow = solid.castShadow
        piece.receiveShadow = solid.receiveShadow
        piece.userData = { ...solid.userData }
        piece.position.set(0, 0, -(OLD_DOOR.foot + OLD_DOOR.tall + 1.3))
        off.add(piece)
        off.visible = false
        o.add(off)
        cap = { solid, whole: from, less: part(keep, lid), off }
      }
    }
    whirling.set(o, { rotor, home: rotor.position.clone(), ribs, made, glass, loose, stump, shards, alone, cap })
    return o
  },
  pose(o, s) {
    const w = whirling.get(o)
    if (!w) return
    const [turn = 0, smear = 0, u = 0, bx = 99, by = 99, torn = -1, through = 1, lie = 0, front = 1, ...wings] = s.v ?? []
    w.rotor.rotation.set(0, 0, OLD_DOOR.rest - turn)
    w.rotor.position.copy(w.home)
    if (torn >= 0 && through > 0.5) {
      const f = torn * take.fps
      const gone = (1 - Math.exp(-TORN.die * torn)) / TORN.die * take.fps
      w.rotor.position.y += TORN.fly * gone
      w.rotor.position.z += Math.max(0, TORN.rise * gone - (TORN.fall * torn * torn) / 2)
      w.rotor.rotation.x = -TORN.tumble * f
    } else if (torn >= 0) {
      // HQ's doors stand shut and whole (their switch is off): nothing passes through a solid (the director, 3:27 AM). The torn door flies until a
      // wing's edge meets the shut leaves, stops turning there, falls over on its back at their sill, and lies on two wings' edges.
      const f = torn * take.fps
      const sill = doorToSill()
      const hit = sill / TORN.fly
      w.rotor.position.y += Math.min(sill, TORN.fly * f)
      const down = clamp((f - hit) / TORN.drop)
      const after = Math.max(0, f - hit - TORN.drop)
      const tip = (Math.PI / 2) * (down * down - TORN.rock * Math.exp(-after / TORN.rest) * Math.abs(Math.sin(after * TORN.beat)) * (down >= 1 ? 1 : 0))
      if (f > hit) {
        const struck = OLD_DOOR.rest - lie
        const flat = Math.round((struck - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4
        w.rotor.rotation.z = struck + (flat - struck) * down
      }
      const z = w.rotor.rotation.z
      w.rotor.rotation.x = tip
      w.rotor.position.z += OLD_DOOR.reach * Math.sin(tip) * Math.max(Math.abs(Math.sin(z)), Math.abs(Math.cos(z)))
    }
    const share = smear / WHIRL.full
    // How far the door's pace has come from the whirl as he struck it to the whirl of the last turns, 0 to 1 (the pace rides behind the wings' eight).
    const fast = smooth(((wings[8] ?? 0) - WHIRL.pace[0]!) / (WHIRL.pace[1]! - WHIRL.pace[0]!))
    const count = Math.max(1, Math.min(WHIRL.ribs, Math.ceil(share * WHIRL.ribs)))
    // While he is carried (the number after the pace): the wings away from him are clear panes and no afterimage is drawn.
    const glassy = (wings[9] ?? 0) > 0.5 && torn < 0
    // The wings of his bay: a wing that passes within `bay` balls of his middle (the part's own frame: x as the page's, y against the page's).
    const nearWing = [0, 1, 2, 3].map((k) => { const a = w.rotor.rotation.z + k * QUARTER; return CLEAR.along.some((r) => Math.hypot(r * Math.cos(a) - bx, -r * Math.sin(a) - by) < WHIRL.bay) })
    // The wing at his back, the one that bears on him: of the wings of his bay the first behind him the way the door turns.
    let takes = -1
    if ((KIT_SWITCH.wingSolid || glassy) && torn < 0) {
      const he = Math.atan2(-by, bx)
      let least = Infinity
      for (let k = 0; k < 4; k++) {
        if (!nearWing[k]) continue
        const behind = (((w.rotor.rotation.z + k * QUARTER - he) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
        if (behind < least) { least = behind; takes = k }
      }
    }
    // The wings of his bay drawn thin (the number after the turn since the whole frame; switch wingThin).
    const thinned = (wings[11] ?? 0) > 0.5 && torn < 0
    const covers = [0, 1, 2, 3].map((k) => { const a = w.rotor.rotation.z + k * QUARTER; return thinned && THIN.along.some((r) => Math.hypot(r * Math.cos(a) - bx, -r * Math.sin(a) - by) < THIN.bay) })
    const still = !(smear > WHIRL.least)
    // The door's marks (the six numbers behind the thin wing's): a wing out of square, tipped, hanging, swung; the cap flown.
    const [marked = -1, square = 0, tip = 0, droop = 0, swing = 0, capOff = -1, lost = 0, way = 1] = wings.slice(12)
    const worn = marked >= 0 && torn < 0 && (square !== 0 || tip !== 0 || droop !== 0 || swing !== 0)
    if (worn) {
      // The marked wing's own move in the door's frame: a turn about the post, then about a point of the wing (its low clamp while both
      // hold it, tipping it sideways; its upper clamp once it hangs, its outer end sunk and the whole swung sideways).
      const a = marked * QUARTER
      const hangs = droop !== 0 || swing !== 0
      wear.d.set(Math.cos(a), Math.sin(a), 0)
      wear.t.set(-Math.sin(a), Math.cos(a), 0)
      if (hangs) wear.p.copy(wear.d).multiplyScalar(OLD_DOOR.post + 2).setZ(OLD_DOOR.foot + OLD_DOOR.tall - 12)
      else wear.p.set(0, 0, OLD_DOOR.foot + 16)
      wear.q.setFromAxisAngle(wear.d, hangs ? swing : tip)
      if (hangs) wear.q.multiply(wear.r.setFromAxisAngle(wear.t, droop))
      wear.r.setFromAxisAngle(rip.z, square)
      wear.at.copy(wear.p).applyQuaternion(wear.q).negate().add(wear.p).applyQuaternion(wear.r)
      wear.q.premultiply(wear.r)
    }
    const ribSeen = [false, false, false, false]
    for (const rib of w.ribs) {
      rib.mesh.position.set(0, 0, 0)
      rib.mesh.rotation.x = 0
      rib.mesh.rotation.y = 0
      if (rib.j === 0) {
        const near = nearWing[rib.wing]!
        const across = near ? 1 + (WHIRL.bold - 1) * Math.min(1, share) : 1
        const tones = rib.tones ?? []
        rib.mesh.geometry = (near ? tones[0] : tones[Math.round(Math.min(1, share) * (WHIRL.sweep - 1)) + Math.round(fast * (tones.length - WHIRL.sweep))]) ?? rib.mesh.geometry
        rib.mesh.scale.set(rib.wing % 2 === 0 ? 1 : across, rib.wing % 2 === 0 ? across : 1, 1)
        if (rib.wing === takes && rib.solid && KIT_SWITCH.wingSolid) rib.mesh.geometry = rib.solid
        if (glassy && rib.wing !== takes && rib.clear) { rib.mesh.geometry = rib.clear; rib.mesh.scale.set(1, 1, 1) }
        rib.mesh.rotation.z = glassy && rib.wing !== takes ? wings[10] ?? 0 : 0
        rib.mesh.visible = smear > WHIRL.least && torn < 0 && (wings[rib.wing] ?? -1) < 0
        if (thinned) {
          // The door standing still: each wing is the old door's own, alone; turning: as above. A wing of his bay is the thin one either way.
          if (still) { rib.mesh.geometry = rib.own ?? rib.mesh.geometry; rib.mesh.scale.set(1, 1, 1); rib.mesh.rotation.z = 0; rib.mesh.visible = (wings[rib.wing] ?? -1) < 0 }
          if (covers[rib.wing] && rib.thin) rib.mesh.geometry = rib.thin
        }
        ribSeen[rib.wing] = rib.mesh.visible
        if (worn && rib.wing === marked) {
          // The marked wing where its mark puts it, whatever glass it is drawn in.
          wear.r.setFromAxisAngle(rip.z, rib.mesh.rotation.z)
          rib.mesh.position.copy(wear.at).applyQuaternion(wear.r)
          rib.mesh.quaternion.copy(wear.r).multiply(wear.q)
        }
        continue
      }
      // Each rib lies where the wing was a little earlier: behind it, against the turn; the faster the door, the thinner its glass.
      rib.mesh.geometry = rib.tones?.[Math.round(fast * (WHIRL.fade.length - 1))] ?? rib.mesh.geometry
      const back = ((rib.j + u * share) * smear) / count
      rib.mesh.rotation.z = back
      rib.mesh.scale.z = 1 - WHIRL.lower * rib.j
      // A rib is the wing's afterimage, not a wing: it is thinner than the wing across its glass, so the sharp wings read as the door's leaves (T65 a).
      if (rib.wing % 2 === 0) rib.mesh.scale.y = WHIRL.thin
      else rib.mesh.scale.x = WHIRL.thin
      let seen = rib.j < count && !glassy
      // A wing of his bay is ONE BAR (pin_s01: a bunch of ribs stood where one bar was looked for, and ribs crossed the edge of his glass): its
      // afterimages are not drawn, the bold wing alone stands beside him. The wings away from him keep their sweep: they carry the turning.
      if (seen && torn < 0 && nearWing[rib.wing]) seen = false
      // A thinned wing trails no afterimage either: its fan would lie over him as the wing did.
      if (seen && covers[rib.wing]) seen = false
      if (seen && torn < 0 && KIT_SWITCH.sweepClear) {
        // The part's own frame: x as the page's, y against the page's.
        const a = w.rotor.rotation.z + rib.wing * QUARTER + back
        for (const r of front > 0.5 ? CLEAR.at : CLEAR.along) {
          const dx = r * Math.cos(a) - bx
          const dy = -r * Math.sin(a) - by
          if (front > 0.5 ? dx * CLEAR.from[0] + dy * CLEAR.from[1] > CLEAR.before && Math.abs(dx * CLEAR.from[1] - dy * CLEAR.from[0]) < CLEAR.beside : Math.hypot(dx, dy) < CLEAR.over) seen = false
        }
      }
      if ((wings[rib.wing] ?? -1) >= 0) seen = false
      // A wing out of square or hanging trails no afterimage: its fan would stand where the wing no longer is.
      if (worn && rib.wing === marked) seen = false
      rib.mesh.visible = seen
    }
    // The wings torn away: the old glass of four gives way to each wing alone, a held one on the post as it stood, a torn one in flight.
    const any = wings.slice(0, 4).some((t) => t >= 0)
    w.glass.visible = !any && !(smear > WHIRL.least && torn < 0) && !thinned && !worn
    w.loose.forEach((holder, k) => {
      // With a mark on the door and no wing torn away, a wing is drawn alone only where no wing of the turning door is drawn for it.
      // With the marked wing gone the door still turns: a held wing is drawn alone only where the turning door draws none for it.
      holder.visible = lost > 0 ? (wings[k] ?? -1) >= 0 || !ribSeen[k] : any || (worn && !ribSeen[k])
      if (!holder.visible) return
      const t = wings[k] ?? -1
      rip.mid.set(WING_MID[0]! * Math.cos(k * QUARTER), WING_MID[0]! * Math.sin(k * QUARTER), WING_MID[1]!)
      if (t < 0) {
        holder.quaternion.copy(w.rotor.quaternion)
        if (worn && k === marked) {
          rip.mid.applyQuaternion(wear.q).add(wear.at)
          holder.quaternion.multiply(wear.q)
        }
        holder.position.copy(rip.mid).applyQuaternion(w.rotor.quaternion).add(w.rotor.position)
        return
      }
      const stood = OLD_DOOR.rest - (wings[4 + k] ?? 0)
      const a = stood + k * QUARTER
      if (lost > 0 && k === marked) {
        // The marked wing gone: torn at the hub, hinge side last, then free and tumbling (see WEAR).
        const hold = OLD_DOOR.foot + OLD_DOOR.tall - 12
        const low = OLD_DOOR.thick / 2 + 0.5
        // Its middle and its two turns on a frame since the name (not whole: between frames), while the clamp holds.
        const held = KIT_SWITCH.leanHeld ? WEAR.lean : WEAR.held
        const pace = WEAR.held / held
        const hung = (x: number, to: THREE.Vector3): [number, number] => {
          const yaw = way * WEAR.yaw[0] * pace * (x + 1)
          const roll = way * (KIT_SWITCH.leanHeld ? Math.PI / 2 / held : WEAR.roll[0]) * (x + 1)
          tear.d.set(Math.cos(a), Math.sin(a), 0)
          tear.q.setFromAxisAngle(rip.z, yaw).multiply(rip.q.setFromAxisAngle(tear.d, roll))
          to.copy(tear.d).multiplyScalar(WING_MID[0]! - OLD_DOOR.post - 2).setZ(WING_MID[1]! - hold).applyQuaternion(tear.q)
          to.addScaledVector(tear.d, OLD_DOOR.post + 2).setZ(to.z + hold).add(w.home)
          return [yaw, roll]
        }
        const x = t * take.fps
        let [yaw, roll] = hung(Math.min(x, held), tear.at)
        if (x > held) {
          hung(held - 1, tear.was)
          tear.v.copy(tear.at).sub(tear.was).divideScalar(pace)
          const up = KIT_SWITCH.wingThrow ? WEAR.throw : WEAR.lift
          const high = tear.at.z - w.home.z
          // The fall: the kit's own, or (wingLands) the one that lays it flat on the frame of the take's name `thud` (a take without that
          // name after the wing's: `down` frames after the wing's name).
          const went = Math.floor(at(WEAR.gone) + 1e-6)
          const air = Math.max(1, (has(WEAR.thud) && at(WEAR.thud) > went + held ? Math.floor(at(WEAR.thud) + 1e-6) - went : WEAR.down) - held)
          const g = KIT_SWITCH.wingLands ? (2 * (up * air + Math.max(0, high - low))) / (air * air) : WEAR.fall / (take.fps * take.fps)
          // The frames it is in the air, and the roll that brings it down flat.
          const land = (up + Math.sqrt(up * up + 2 * g * Math.max(0, high - low))) / g
          const flat = (Math.round((Math.abs(roll) + WEAR.roll[1] * land) / Math.PI - 0.5) + 0.5) * Math.PI
          const free = Math.min(x - held, land)
          const gone = (1 - Math.exp(-WEAR.drag * free)) / WEAR.drag
          if (KIT_SWITCH.wingLands) {
            // To its place on the floor (`lies`: balls from the post, across and up the table), fast at first, there as it lands.
            const share = (1 - Math.exp(-WEAR.drag * free)) / (1 - Math.exp(-WEAR.drag * air))
            tear.at.x += (w.home.x + WEAR.lies[0] * BALL - tear.at.x) * share
            tear.at.y += (w.home.y + WEAR.lies[1] * BALL - tear.at.y) * share
          } else {
            tear.at.x += tear.v.x * gone
            tear.at.y += tear.v.y * gone
          }
          yaw += way * WEAR.yaw[1] * free
          roll = way * (Math.abs(roll) + ((flat - Math.abs(roll)) * free) / land)
          // (wingLands) No corner under the floor on its way down: its middle no lower than its tipped height asks.
          const tipped = KIT_SWITCH.wingLands ? (OLD_DOOR.tall / 2) * Math.abs(Math.cos(roll)) : 0
          tear.at.z = w.home.z + Math.max(low + tipped, high + up * free - (g * free * free) / 2)
        }
        holder.position.copy(tear.at)
        tear.d.set(Math.cos(a), Math.sin(a), 0)
        holder.quaternion.setFromAxisAngle(rip.z, yaw).multiply(rip.q.setFromAxisAngle(tear.d, roll)).multiply(rip.q.setFromAxisAngle(rip.z, stood))
        return
      }
      const side = Math.cos(a) >= 0 ? 1 : -1
      // The frames it flies before it lies on the floor, and the tumble that brings it down flat there.
      const height = (x: number): number => RIPPED.rise * ((1 - Math.exp(-RIPPED.die * x)) / RIPPED.die) * take.fps - (RIPPED.fall * x * x) / 2
      const low = -(WING_MID[1]! - OLD_DOOR.thick / 2 - 0.5)
      let land = 0.2
      while (land < 3 && height(land) > low) land += 1 / take.fps
      const turns = Math.max(0, Math.round((RIPPED.tumble * land * take.fps - Math.PI / 2) / Math.PI)) * Math.PI + Math.PI / 2
      const x = Math.min(t, land)
      const gone = ((1 - Math.exp(-RIPPED.die * x)) / RIPPED.die) * take.fps
      holder.position.copy(rip.mid).applyAxisAngle(rip.z, stood).add(w.home)
      holder.position.x += side * RIPPED.side * gone
      holder.position.y += Math.min(RIPPED.inward * gone, Math.max(0, doorToSill()))
      holder.position.z += Math.max(low, height(x))
      holder.quaternion.setFromAxisAngle(rip.z, stood + side * RIPPED.spin * x * take.fps)
      holder.quaternion.multiply(rip.q.setFromAxisAngle(rip.axis.set(Math.cos(k * QUARTER), Math.sin(k * QUARTER), 0), (turns * x) / land))
    })
    // The stump: the gone wing's own glass, short, its outer end aslant, on the post where the wing stood, turning with the door.
    if (w.stump) {
      w.stump.visible = lost > 0 && marked >= 0 && torn < 0 && !KIT_SWITCH.noStump
      if (w.stump.visible) {
        const shard = w.shards[marked]
        w.stump.geometry = shard ?? w.alone[marked] ?? w.stump.geometry
        if (shard) tear.s.identity()
        else tear.s.set(WEAR.stump, 0, WEAR.slant, -WEAR.slant * WING_MID[1]!, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)
        w.stump.matrix.compose(w.rotor.position, w.rotor.quaternion, tear.one).multiply(tear.m.makeRotationZ(marked * QUARTER)).multiply(tear.s).multiply(tear.m.makeRotationZ(-marked * QUARTER))
        w.stump.matrixWorldNeedsUpdate = true
      }
    }
    // The post's cap: on the post until it has flown; then the post stands closed without it and the cap flies, tumbles, falls and lies.
    if (w.cap) {
      const flown = capOff >= 0 && torn < 0
      w.cap.solid.geometry = flown ? w.cap.less : w.cap.whole
      w.cap.off.visible = flown
      if (flown) {
        const top = OLD_DOOR.foot + OLD_DOOR.tall + 1.3
        const height = (x: number): number => WEAR.rise * ((1 - Math.exp(-WEAR.slow * x)) / WEAR.slow) * take.fps - (WEAR.fall * x * x) / 2
        const low = -(top - 3.6)
        let land = 0.1
        while (land < 3 && height(land) > low) land += 1 / take.fps
        const turns = Math.max(1, Math.round((WEAR.tumble * land * take.fps) / Math.PI)) * Math.PI
        const x = Math.min(capOff, land)
        const gone = ((1 - Math.exp(-WEAR.slow * x)) / WEAR.slow) * take.fps
        w.cap.off.position.copy(w.home)
        w.cap.off.position.x += WEAR.side[0] * gone
        w.cap.off.position.y += WEAR.side[1] * gone
        w.cap.off.position.z += top + Math.max(low, height(x))
        w.cap.off.quaternion.setFromAxisAngle(rip.z, w.rotor.rotation.z)
        w.cap.off.quaternion.multiply(rip.q.setFromAxisAngle(rip.axis.set(0.6, 0.8, 0), (turns * x) / land))
      }
    }
  },
  drop(o) {
    for (const g of whirling.get(o)?.made ?? []) g.dispose()
    dropRevolving(o)
  }
}
// HQ'S DOORS BLOWN IN (switch breakHqDoors). The scene's HQ stands with its doors shut, as the old page has them after they slam. From hqDoorsIn the
// two leaves are thrown inward on the event's own frame, past square, and shudder to rest standing open. A part of the scene (pinball-hq), made by the
// old HQ's own maker, standing in for it only from the event on.
export const BLOWN = { part: 'pinball-hq', old: 'model-hq', open: 1.53, first: 0.7, frames: 2, over: 0.22, die: 9, beat: 40 }
/** Radians HQ's leaves stand open, 0 shut. */
export const hqLeaves = (n: number): number => {
  const s = hqDoorsIn(n)
  if (s < 0) return 0
  const f = s * take.fps
  const swung = clamp(BLOWN.first + ((1 - BLOWN.first) * f) / (BLOWN.frames - 1))
  return BLOWN.open * swung + (swung >= 1 ? BLOWN.over * Math.exp(-BLOWN.die * s) * Math.cos(BLOWN.beat * (s - (BLOWN.frames - 1) / take.fps)) : 0)
}
// THE GOLDEN DOORS STRUCK AND KICKING (T131 fv 10, T131 gj a; switch goldDoors). He never goes in: the two leaves are the striker. On the take's
// name `strike` they give inward `give` radians under him (`shares` of it on the blow's own frame and the frame after) and are held so while he
// stands on them; on the name `kick` they are thrown OUTWARD to `out` radians (`first` of it on the kick's own frame, all of it one frame
// after), which is what throws him, and from there they swing back through shut, each swing smaller (`die`, `beat`), and stand shut again (under `still`).
// Outward they reach 0.68 of a ball from the doorway; the revolving door's wings come no nearer than 0.9. The leaves are the old HQ's own, in
// the scene's part that already stands in for it; nothing is added. Shut again they stand as the approved doors stand, and the scene's last
// frame ends it.
export const GOLD = { strike: WEAR.gold, kick: 'goldKick', give: 0.46, shares: [0.85, 1], out: 0.8, first: 0.75, die: 8, beat: 24, still: 0.004 }
/** Radians the golden doors' leaves stand from shut on a frame: over 0 inward, under 0 outward. */
export const goldLeaves = (n: number): number => {
  if (!KIT_SWITCH.goldDoors || (has('out') && n >= at('out'))) return 0
  if (has(GOLD.kick) && n >= at(GOLD.kick)) {
    const f = n - at(GOLD.kick)
    if (f < 1) return -GOLD.out * GOLD.first
    const s = (f - 1) / take.fps
    const most = GOLD.out * Math.exp(-GOLD.die * s)
    return most < GOLD.still ? 0 : -most * Math.cos(GOLD.beat * s)
  }
  if (!has(GOLD.strike) || n < at(GOLD.strike)) return 0
  return GOLD.give * GOLD.shares[Math.min(GOLD.shares.length - 1, Math.floor(n - at(GOLD.strike)))]!
}
// HQ'S FRONT BLOWN OUT WHERE HE GOES THROUGH IT (T80 c, T85 d; pin_take_5's measure, 4:58 AM). The roof's burst throws him out through the MIDDLE
// of HQ's front, over the three lowest of its four glass floors; he is a ball across and a bay is a third of a ball, so he does not fit between
// the mullions. From the take's name `name` (wiring's panesOut, on the roof's burst) behind the scene's switch breakHqPanes (ONE switch, the
// director's word: the effects' shards read the same one) there GO, and are seen to go: the panes of the `bays` bays about the middle on the
// lowest `floors` glass floors, the three mullions between the two that stand, the two floor rails and the slim transoms between them there, and
// the lit sills of those panes. Nothing else of the front; the top floor's panes stand. The steel that goes is FLUNG OUTWARD AHEAD OF HIM, each
// length alone (`flung`: balls a second across, outward and up, and turns; `lead` frames of flight on the name's own frame; `drag` and `fall`
// slow and drop it; it lies where it lands). The shards, the burst's light and the dust are the effects'. The old HQ is not touched: the hole is
// cut in this part's own copies of its meshes, by the old model's own numbers (`bay`, `inset`, `under`, `of`: src/table/real/models/corporate/hq.ts).
// A cell whose ball is a stand-in of its own hands the moment in: drawTable's last word { glass: [seconds since the name] }.
export const GLASS_OUT = {
  name: 'panesOut', else: 'windowsRoof', bays: 4, floors: 3, of: 4, bay: 31, inset: 6, under: 6, glass: 2, rail: 3.2, lead: 1, drag: 8, fall: 60,
  // The three mullions (left, middle, right), then the lower and the upper rail.
  flung: [[-9, 30, 5, 1.5], [7, 34, 9, 2.5], [11, 28, 3, 1.5], [-12, 25, 1, 1], [13, 31, 7, 2]] as [number, number, number, number][]
}
/** HQ's front blown out: [seconds since the name]; absent before it and with the switch off. */
// The name it goes on: the take's `name`; a take that has no such name yet gives the roof's own burst (`else`), the frame ruling T75 h sets it on.
const glassOutOn = (): string | null => (has(GLASS_OUT.name) ? GLASS_OUT.name : has(GLASS_OUT.else) ? GLASS_OUT.else : null)
export const hqGlassOut = (n: number): number[] | undefined => {
  const name = SWITCH.breakHqPanes ? glassOutOn() : null
  return name === null || n < at(name) ? undefined : [secondsSince(name, n)]
}
/** The hole in HQ's front, in balls as the layout gives places: its middle across, the front it lies in, its width, and its foot and top over Corporate's floor. */
export const hqHole = (): { x: number; y: number; wide: number; foot: number; top: number } => {
  const m = table.models.find((x) => x.id === 'corporate.hq')!
  const cols = Math.round((m.box[2] * BALL - 2 * GLASS_OUT.inset) / GLASS_OUT.bay)
  const foot = DOORS.plate + DOORS.plateH
  const floor = (m.h - GLASS_OUT.under / BALL - foot) / GLASS_OUT.of
  return { x: m.box[0] + m.box[2] / 2, y: m.box[1] + m.box[3], wide: (GLASS_OUT.bays * (m.box[2] - (2 * GLASS_OUT.inset) / BALL)) / cols, foot, top: foot + GLASS_OUT.floors * floor }
}
const oldHq = CORPORATE[BLOWN.old]!
const UP_Z = new THREE.Vector3(0, 0, 1)
// HIS COLUMN BREAKS AHEAD OF HIM, FLOOR BY FLOOR (T95 a, h to j). He climbs inside HQ on the front's middle, 0.6 ball behind its glass, and the
// front's own panes all but hid him. So the shock runs one floor ahead of him: the panes of the hole's own `bays` middle bays on glass floor k go
// on the take's name `names[k - 1]` (MEASURED on the take 14ea23ef: his crown reaches each floor one to three frames after that name), and with
// them the three inner mullions over that floor. THE BAYS' OWN RAILS GO WITH THEIR FLOOR (T95 q, 6:54 AM: they lay across his glass on every
// picture): in the column's bays the rail at a floor's foot (not the lowest floor's: that is the band's own edge, which stands), the slim
// transom across its middle and its lit sills go on that floor's name, each rail and transom flung as two lengths with the room's pieces
// (`bars`, `slim`). The two mullions at the column's edges, the band, the roof's rail and all outside the bays stand. ONE switch of its own (the scene's breakHqColumn, read as on where the scene has none yet, and this kit's own); off, HQ
// stands whole to the hole's name and the three inner mullions are flung there as before. The shards are the pay-out helper's (T95 m).
export const COLUMN = {
  names: ['window.1', 'window.2', 'window.3', 'window.4'],
  // THE ROOM BEHIND EACH FLOOR'S PANES BREAKS AWAY WITH THEM (T95 o). The old model's rooms stand `deep` pixels behind the glass with a lit wall
  // at their back, and he rides 0.6 ball behind the front: only the front tenth of his glass stood out of that wall. So on a floor's own name
  // its room in the column's bays (desks, lamps, carpet, ceiling, cross walls and the lit back wall) goes with the panes: it flies outward to
  // both sides in one length for each bay (`flung`: balls a second across, outward and up), crumbling to nothing in `life` frames, none across
  // his glass (he reaches a floor three frames after its name) and none coming to rest anywhere (T95 q iii). EVERY floor throws pieces, the
  // upper floors more than the lower (T95 q ii): a bay's length is broken into `layers[floor]` lengths one over the other, each a little
  // faster to the side and outward and less upward than the one under it (`more`). Behind it a plain lit shaft is seen: the room's own plain wall `back` balls
  // behind the front and two side walls of the same tone; no new thing in it. The rooms beside the column stand. Kit switch `columnRooms`.
  deep: 34, back: 1.3, slab: 4, life: 12, layers: [1, 2, 3, 4], more: [0.15, 0.1, -1] as [number, number, number],
  // The shaft's light: the share of the room's own wall tone its back, its sides and its lid keep (bare of the glass, the full tone is a white glare
  // his arrow is lost on).
  tone: [0.3, 0.2, 0.12] as [number, number, number],
  // ACROSS, NOT AT THE LENS (seen 7:03 AM: flung outward, the pieces and the bars drifted over his glass in a lens that stands to one side and
  // above): every piece flies along the front, away from the column's middle, a little outward and up, so that it is beside him in any lens
  // that looks at the front, and it crumbles about the height it left from.
  flung: [[-19, 5, 6], [-15, 7, 6], [15, 7, 6], [19, 5, 6]] as [number, number, number][],
  // A floor's rail and its slim transom in the column's bays, each flung as a left and a right length (balls a second across, outward and up).
  bars: [[-17, 6, 5], [17, 6, 5]] as [number, number, number][],
  slim: [[-14, 8, 6.5], [14, 8, 6.5]] as [number, number, number][]
}
// THE FLOORS BREAK ON HIS CROWN (T125 i, j), behind this kit's switch `floorsOnCrown`; off, all above stands as it was. The column broke a whole
// name ahead of him and threw its pieces along the front, so he climbed an open channel and struck nothing. With the switch on, glass floor k
// goes on the take's name `names[k - 1]`, the frame his crown is through that floor's foot: the frame before, the rail there lies on his crown.
// What is struck is what the kit has: the rail's length in the column's bays, the lit sill on it, the lid across the shaft under it (the lowest
// floor has the band's edge at its foot, which stands: there its panes and its room's own carpet break), and with them the floor's panes,
// mullions, transom and room. All of it is thrown OUTWARD AND DOWN, parting to both sides of his middle, and is gone in the column's `life`.
// No blow is like another: each floor is cut at its own places (`cuts`: shares of the column's width), thrown its own way (`across`, `out`,
// `down`: balls a second) and turned at its own pace (`spin`: the tumble and the turn of a length over its flight).
// THE LENGTHS PART ABOUT HIS ARROW AS THE LENS SEES IT, not about the column's middle: he rides behind the front and the sequence's lens stands
// to one side, so his arrow is seen off the column's middle, and a length thrown outward drifts across the picture toward the lesser share.
// The kit reads no lens: `part` is a number, set between the two places measured on the four names (0.65 to 0.69 of the column's width through
// the lens of the base, 0.53 to 0.55 through the higher lens tried after it; T125 u), and the lengths next to it are thrown hard enough
// across to be off his arrow's width in either on the frame after the blow. So every floor is cut at `part`; the lengths on its lesser side
// go that way with `left` of `across` and the whole of `out`, those on the other side with `right` of `across` and only `lee` of `out`, so that
// they leave his arrow too. `near`, `far`: the share of `across` a length at `part` and one at the column's edge get; `slow`: how much less outward
// the edge's lengths go; `odd`, `even`: every second length's share of `out` and of `down`, and the others' share of `down`, so that
// neighbours part at once. `rows`: the lid is cut front and back at this share of its depth; the back row lies behind his arrow and is thrown
// `back` of `out`, so that it stays behind it.
export const STRUCK = {
  names: ['window.2', 'window.3', 'window.4', 'window.5'],
  part: 0.6,
  cuts: [[0.3, 0.6, 0.86], [0.14, 0.33, 0.47, 0.6, 0.8], [0.38, 0.6], [0.12, 0.26, 0.4, 0.5, 0.6, 0.72, 0.9]],
  across: [11, 14, 10, 13], out: [15, 12, 17, 13], down: [6, 8, 5, 9],
  spin: [[2.4, 1.6], [3.4, 2.6], [1.8, 1.1], [4, 3.2]] as [number, number][],
  left: 0.7, right: 1.3, lee: 0.3, near: 1, far: 1.3, slow: 0.3, odd: [0.8, 1.3] as [number, number], even: 0.7, rows: 0.45, back: 0
}
// THE SHAFT'S FLOOR IS TORN OPEN ROUND HIM (T125 mm, nn), behind this kit's switch `shaftFloorTorn`; off, the shaft's floor is as it was. The
// shaft has ONE floor: the lowest room's own carpet drawn out to the shaft's back, at the band's upper edge. He comes up from behind the band
// through it, and a lens that looks down on it lost all of his glass under it. With the switch on, from the frame of the take's name on which
// his crown is through it (the lowest struck floor's name) the floor is torn open round the place he comes up: a hole of `wide` to
// `wide + more` balls about his middle (wider than his glass), ragged, never nearer a wall of the shaft than `rim` balls, so that what is left
// is a ragged rim along the walls and in the corners; it stays open. The torn slab is `thick` pixels thick and its torn edge is a face of
// the shaft's own wall at `edge` of its tone, so that the edge is seen from above and edge on. Before that frame the floor is whole, as it
// was. `steps`: how many places round him the edge is cut at; `least`: the least share of the way to the wall the hole reaches.
// `pit`: how far over the band's foot the dark well under the hole has its bed, pixels; `dark`: the share of the wall's tone the well keeps.
export const TORN_FLOOR = { wide: 0.62, more: 0.22, rim: [0.03, 0.11] as [number, number], thick: 4, edge: 0.2, steps: 44, least: 0.5, pit: 3, dark: 0.07 }
/** The torn edge of the shaft's floor round his place (`hx`, `hy`), the shaft's walls at `xa`, `xb`, `y0`, `y1`, all in one frame, pixels: for each
 *  way round him the place of the hole's edge and the place of the wall behind it. */
export const shaftFloorRing = (hx: number, hy: number, xa: number, xb: number, y0: number, y1: number): { hole: [number, number]; wall: [number, number] }[] => {
  const T = TORN_FLOOR
  // How far it is from him to the shaft's wall along a way, and the ways round him: even steps and the four corners.
  const reach = (a: number): number => { const dx = Math.cos(a), dy = Math.sin(a); return Math.min(dx > 1e-9 ? (xb - hx) / dx : dx < -1e-9 ? (xa - hx) / dx : Infinity, dy > 1e-9 ? (y1 - hy) / dy : dy < -1e-9 ? (y0 - hy) / dy : Infinity) }
  const ways = [...Array.from({ length: T.steps }, (_, k) => (k / T.steps) * 2 * Math.PI - Math.PI), ...([[xa, y0], [xb, y0], [xb, y1], [xa, y1]] as [number, number][]).map(([x, y]) => Math.atan2(y - hy, x - hx))].sort((p, q) => p - q)
  const rag = (k: number, e: number): number => { const v = Math.sin(k * 12.9898 + e * 78.233) * 43758.5453; return v - Math.floor(v) }
  return ways.map((a, k) => {
    const d = reach(a)
    const r = Math.max(T.least * d, Math.min((T.wide + T.more * rag(k, 1)) * BALL, d - (T.rim[0] + (T.rim[1] - T.rim[0]) * rag(k, 2)) * BALL))
    return { hole: [hx + r * Math.cos(a), hy + r * Math.sin(a)], wall: [hx + d * Math.cos(a), hy + d * Math.sin(a)] }
  })
}
const floorsOn = (): boolean => (KIT_SWITCH as { floorsOnCrown?: boolean }).floorsOnCrown === true
const columnNames = (): string[] => (floorsOn() ? STRUCK.names : COLUMN.names)
/** The take's name glass floor k of his column (1 the lowest, 4 the top) goes on: by the switch `floorsOnCrown`. */
export const hqFloorName = (k: number): string => columnNames()[k - 1]!
const columnOn = (): boolean => KIT_SWITCH.breakHqColumn && (SWITCH as { breakHqColumn?: boolean }).breakHqColumn !== false
/** Seconds since each glass floor of his column went (lowest first; -1: it stands), or nothing while all stand or with the switch off. */
export const hqColumnOut = (n: number): number[] | undefined => {
  if (!columnOn()) return undefined
  const since = columnNames().map((name) => (has(name) && n >= at(name) ? secondsSince(name, n) : -1))
  return since.some((v) => v >= 0) ? since : undefined
}
/** Seconds since each floor's room behind his column broke away (as hqColumnOut), or nothing with the kit's switch `columnRooms` off. */
export const hqRoomsOut = (n: number): number[] | undefined => (KIT_SWITCH.columnRooms ? hqColumnOut(n) : undefined)
/** The opening of each glass floor of his column (lowest first), in balls: middle x, front y, how wide, foot and top over HQ's floor. */
export const hqColumn = (): { x: number; y: number; wide: number; foot: number; top: number }[] => {
  const h = hqHole()
  const floor = (h.top - h.foot) / GLASS_OUT.floors
  return COLUMN.names.map((_, k) => ({ x: h.x, y: h.y, wide: h.wide, foot: h.foot + k * floor, top: h.foot + (k + 1) * floor }))
}
// `floors`: the triangles that are nothing when a floor of his column is out; `lift`: the triangles (the inner mullions) cut off under the column's top.
// `bars`: floor by floor, the rails and transoms of the column's bays, cut at its two edges when the floor is out (the triangle and its second
// laying, as `cross`); `sills`: floor by floor, the lit sills of the column's bays, nothing when the floor is out.
// `rooms`: floor by floor, the triangles of the room behind the column that are nothing when it is out (`inside`), and those that reach past
// the column and are cut at its two edges (`cross`: the triangle, and its second laying for the length right of the column).
interface Room { inside: number[]; cross: [number, number][] }
interface Holed { mesh: THREE.Mesh; whole: Float32Array; holed: Float32Array; floors?: number[][]; lift?: number[]; rooms?: Room[]; bars?: [number, number][][]; sills?: number[][] }
// A bay's length of a room, flung; a floor's length of the shaft seen behind it; the lid over the highest open floor.
interface Crumb { o: THREE.Object3D; c: THREE.Vector3; floor: number; v: [number, number, number]; steel?: boolean; spin?: [number, number] }
interface Flung { o: THREE.Object3D; c: THREE.Vector3; v: [number, number, number, number]; upright: boolean; inner: boolean; floor?: number }
const blownOut = new WeakMap<THREE.Object3D, { floors?: { whole: THREE.Object3D; torn: THREE.Object3D; from: number }; cut: Holed[]; flung: Flung[]; crumbs: Crumb[]; shaft: THREE.Object3D[]; lids: THREE.Object3D[]; out: boolean; column: number; rooms: boolean; xa: number; xb: number; floor: number; foot: number; rise: number; made: THREE.BufferGeometry[] }>()
const blown: PartMaker = {
  key: (s, ctx) => { const k = oldHq.key(s, ctx); return k ? `blown-5|${k}` : k },
  make(s, ctx) {
    const o = oldHq.make(s, ctx)
    const z = zoneOf(s)
    const m = table.models.find((x) => x.id === 'corporate.hq')!
    const p0 = localBalls(z, m.box[0], m.box[1])
    const p1 = localBalls(z, m.box[0] + m.box[2], m.box[1] + m.box[3])
    const cx = (p0[0] + p1[0]) / 2
    const half = Math.abs(p1[0] - p0[0]) / 2 - GLASS_OUT.inset
    const cols = Math.round((2 * half) / GLASS_OUT.bay)
    const bay = (2 * half) / cols
    // The front glass stands `glass` pixels inside the model's front; the outside is toward the lesser y of the part's frame.
    const yG = p1[1] + GLASS_OUT.glass
    const zA = p0[2] + (DOORS.plate + DOORS.plateH) * BALL
    const zR = p0[2] + m.h * BALL - GLASS_OUT.under
    const fh = (zR - zA) / GLASS_OUT.of
    const zB = zA + GLASS_OUT.floors * fh
    const xa = cx - (GLASS_OUT.bays / 2) * bay
    const xb = cx + (GLASS_OUT.bays / 2) * bay
    const xL = cx - half
    const xR = cx + half
    const made: THREE.BufferGeometry[] = []
    const cut: Holed[] = []
    const flung: Flung[] = []
    const meshOfName = (name: string): THREE.Mesh | undefined => o.children.find((c) => c.name.startsWith(name)) as THREE.Mesh | undefined
    type Box = [number, number, number, number, number, number]
    // This part's own copy of a mesh's metal, one triangle after another, with room for `more` triangles laid after it.
    const own = (mesh: THREE.Mesh, more: number): { pos: Float32Array; count: number } => {
      const from = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      const g = new THREE.BufferGeometry()
      const count = from.getAttribute('position').count
      for (const name of Object.keys(from.attributes)) {
        const a = from.getAttribute(name) as THREE.BufferAttribute
        const arr = new Float32Array((count + more * 3) * a.itemSize)
        arr.set(a.array as Float32Array)
        g.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize))
      }
      g.boundingSphere = from.boundingSphere?.clone() ?? null
      g.boundingBox = from.boundingBox?.clone() ?? null
      mesh.geometry = g
      made.push(g)
      return { pos: g.getAttribute('position').array as Float32Array, count }
    }
    const trisIn = (pos: Float32Array, count: number, b: Box): number[] => {
      const hit: number[] = []
      for (let t = 0; t + 2 < count; t += 3) {
        let all = true
        for (let i = t; i < t + 3 && all; i++) all = pos[i * 3]! >= b[0] && pos[i * 3]! <= b[1] && pos[i * 3 + 1]! >= b[2] && pos[i * 3 + 1]! <= b[3] && pos[i * 3 + 2]! >= b[4] && pos[i * 3 + 2]! <= b[5]
        if (all) hit.push(t)
      }
      return hit
    }
    const collapse = (pos: Float32Array, t: number): void => { for (let i = t + 1; i < t + 3; i++) for (let a = 0; a < 3; a++) pos[i * 3 + a] = pos[t * 3 + a]! }
    // A length of steel that goes, as a thing of its own: the triangles `tris` of a mesh, each place bent by `bend`, about their middle `c`.
    const piece = (mesh: THREE.Mesh, tris: number[], bend: (x: number, y: number, z: number) => [number, number, number], c: [number, number, number], upright: boolean): void => {
      const g = new THREE.BufferGeometry()
      for (const name of Object.keys(mesh.geometry.attributes)) {
        const a = mesh.geometry.getAttribute(name) as THREE.BufferAttribute
        const arr = new Float32Array(tris.length * 3 * a.itemSize)
        tris.forEach((t, k) => arr.set((a.array as Float32Array).subarray(t * a.itemSize, (t + 3) * a.itemSize), k * 3 * a.itemSize))
        g.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize))
      }
      const pos = g.getAttribute('position').array as Float32Array
      for (let i = 0; i < pos.length; i += 3) { const q = bend(pos[i]!, pos[i + 1]!, pos[i + 2]!); pos[i] = q[0] - c[0]; pos[i + 1] = q[1] - c[1]; pos[i + 2] = q[2] - c[2] }
      g.computeBoundingSphere()
      made.push(g)
      const bar = new THREE.Mesh(g, mesh.material)
      bar.name = `hq.flung.${flung.length}`
      bar.castShadow = true
      bar.receiveShadow = true
      bar.userData = { ...mesh.userData }
      bar.visible = false
      o.add(bar)
      flung.push({ o: bar, c: new THREE.Vector3(...c), v: GLASS_OUT.flung[flung.length] ?? [0, 20, 0, 1], upright, inner: upright })
    }
    // A long bar across the whole front (a rail, a transom): the triangles `tris` stay as its left length, and are laid once more as its right.
    // `pairs` takes each triangle with its second laying; `hole` false: the bar stands whole with the hole out (the column alone cuts it).
    const split = (mesh: THREE.Mesh, whole: Float32Array, holed: Float32Array, count: number, tris: number[], used: number, pairs?: [number, number][], hole = true): number => {
      for (const t of tris) {
        const t2 = count + used * 3
        for (const name of Object.keys(mesh.geometry.attributes)) {
          const a = mesh.geometry.getAttribute(name) as THREE.BufferAttribute
          const arr = name === 'position' ? holed : (a.array as Float32Array)
          arr.copyWithin(t2 * a.itemSize, t * a.itemSize, (t + 3) * a.itemSize)
        }
        for (let i = 0; i < 3; i++) {
          if (hole) {
            holed[(t + i) * 3] = Math.min(holed[(t + i) * 3]!, xa)
            holed[(t2 + i) * 3] = Math.max(holed[(t2 + i) * 3]!, xb)
          } else for (let a = 0; a < 3; a++) holed[(t2 + i) * 3 + a] = holed[t * 3 + a]!
          // Whole, the second laying is nothing: its three corners in one place.
          for (let a = 0; a < 3; a++) whole[(t2 + i) * 3 + a] = whole[t * 3 + a]!
        }
        pairs?.push([t, t2])
        used++
      }
      return used
    }
    // THE ROOMS BEHIND THE COLUMN (T95 o). A floor's room: every triangle of the glowing mesh between the glass and the room's lit back wall, over
    // that floor's carpet and under its ceiling, that reaches into the column's bays.
    const crumbs: Crumb[] = []
    const shaft: THREE.Object3D[] = []
    const lids: THREE.Object3D[] = []
    let floors: { whole: THREE.Object3D; torn: THREE.Object3D; from: number } | undefined
    const yW = yG + COLUMN.deep
    const yS = p1[1] + COLUMN.back * BALL
    const roomsOf = (mesh: THREE.Mesh): { inside: number[]; cross: number[] }[] => {
      const from = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      const pos = from.getAttribute('position').array as Float32Array
      const count = from.getAttribute('position').count
      return COLUMN.names.map((_, j) => {
        const inside: number[] = []
        const cross: number[] = []
        for (const t of trisIn(pos, count, [xL - 40, xR + 40, yG - 0.1, yW + 0.6, zA + j * fh + 0.2, zA + (j + 1) * fh - 2.5])) {
          const xs = [pos[t * 3]!, pos[(t + 1) * 3]!, pos[(t + 2) * 3]!]
          const lo = Math.min(...xs)
          const hi = Math.max(...xs)
          if (lo >= xb - 0.01 || hi <= xa + 0.01) continue
          if (lo >= xa - 0.01 && hi <= xb + 0.01) inside.push(t)
          else cross.push(t)
        }
        return { inside, cross }
      })
    }
    // Triangles of a mesh laid as a thing of its own, each corner bent by `bend` (nothing: the triangle is left out), about the middle `c`.
    const laid = (mesh: THREE.Mesh, name: string, lays: [number[], (x: number, y: number, z: number) => [number, number, number], boolean, number?][], c: [number, number, number]): THREE.Mesh => {
      const src = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      const n = lays.reduce((a, l) => a + l[0].length, 0)
      const g = new THREE.BufferGeometry()
      for (const an of Object.keys(src.attributes)) {
        const a = src.getAttribute(an) as THREE.BufferAttribute
        const arr = new Float32Array(n * 3 * a.itemSize)
        let k = 0
        for (const [tris, bend, turned, tone = 1] of lays) for (const t of tris) {
          for (let i = 0; i < 3; i++) {
            // Turned: the triangle's other face is the one seen.
            const from = t + (turned ? [0, 2, 1][i]! : i)
            for (let e = 0; e < a.itemSize; e++) arr[(k * 3 + i) * a.itemSize + e] = (a.array as Float32Array)[from * a.itemSize + e]! * (an === 'color' ? tone : 1)
            if (an === 'position') { const q = bend(arr[(k * 3 + i) * 3]!, arr[(k * 3 + i) * 3 + 1]!, arr[(k * 3 + i) * 3 + 2]!); for (let e = 0; e < 3; e++) arr[(k * 3 + i) * 3 + e] = q[e]! - c[e]! }
          }
          k++
        }
        g.setAttribute(an, new THREE.BufferAttribute(arr, a.itemSize))
      }
      g.computeBoundingSphere()
      made.push(g)
      const out = new THREE.Mesh(g, mesh.material)
      out.name = name
      out.receiveShadow = true
      out.userData = { ...mesh.userData }
      out.renderOrder = mesh.renderOrder
      out.position.set(...c)
      out.visible = false
      o.add(out)
      return out
    }
    const within = (x: number): number => Math.max(xa, Math.min(xb, x))
    // THE FLOORS BREAK ON HIS CROWN (the switch floorsOnCrown): a floor's own lengths across the column, and the way one of them is thrown.
    const struck = floorsOn()
    const cellsOf = (j: number): [number, number][] => {
      const at = [0, ...(STRUCK.cuts[j] ?? [STRUCK.part]), 1]
      return at.slice(1).map((b, i) => [xa + at[i]! * (xb - xa), xa + b * (xb - xa)] as [number, number])
    }
    // `m`: the length's middle as a share of the column's width; `i`: its count along the floor (every second one is thrown a little otherwise).
    const struckWay = (j: number, m: number, i: number): [number, number, number] => {
      const lesser = m < STRUCK.part
      const d = lesser ? (STRUCK.part - m) / STRUCK.part : (m - STRUCK.part) / (1 - STRUCK.part)
      const odd = i % 2 === 1
      const across = (STRUCK.across[j] ?? 10) * (STRUCK.near + (STRUCK.far - STRUCK.near) * d)
      const out = (STRUCK.out[j] ?? 14) * (odd ? STRUCK.odd[0] : 1)
      return [lesser ? -across * STRUCK.left : across * STRUCK.right, lesser ? out * (1 - STRUCK.slow * d) : out * STRUCK.lee, -(STRUCK.down[j] ?? 6) * (odd ? STRUCK.odd[1] : STRUCK.even)]
    }
    // Triangles of a floor's own thing (a rail, a transom, a sill, the lid) as that floor's lengths, each thrown its own way with its own turn.
    const lengthsOf = (mesh: THREE.Mesh, name: string, j: number, c: (x: number) => [number, number, number], lays: (x0: number, x1: number) => [number[], (x: number, y: number, z: number) => [number, number, number], boolean, number?][], first: number, steel: boolean, share = 1): void => {
      cellsOf(j).forEach(([x0, x1], i) => {
        const at = c((x0 + x1) / 2)
        const o = laid(mesh, `${name}.${j}.${i}`, lays(x0, x1), at)
        o.castShadow = steel
        const v = struckWay(j, ((x0 + x1) / 2 - xa) / (xb - xa), first + i)
        crumbs.push({ o, c: new THREE.Vector3(...at), floor: j, v: [v[0], v[1] * share, v[2]], steel: true, spin: STRUCK.spin[j] })
      })
    }
    // A bay's length of a floor's room, flung.
    const crumbOf = (mesh: THREE.Mesh, tris: number[], j: number, b: number, v: [number, number, number], span?: [number, number], spin?: [number, number]): void => {
      const x0 = span ? span[0] : xa + b * bay
      const x1 = span ? span[1] : x0 + bay
      const src = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      const pos = src.getAttribute('position').array as Float32Array
      const layers = COLUMN.layers[j] ?? 1
      for (let l = 0; l < layers; l++) {
        // The bay's length is broken into lengths one over the other: each holds what of the room reaches into its own height.
        const z0 = zA + (j + l / layers) * fh
        const z1 = zA + (j + (l + 1) / layers) * fh
        const mine = tris.filter((t) => Math.min(pos[t * 3]!, pos[(t + 1) * 3]!, pos[(t + 2) * 3]!) < x1 - 0.01 && Math.max(pos[t * 3]!, pos[(t + 1) * 3]!, pos[(t + 2) * 3]!) > x0 + 0.01 && Math.min(pos[t * 3 + 2]!, pos[(t + 1) * 3 + 2]!, pos[(t + 2) * 3 + 2]!) < z1 - 0.01 && Math.max(pos[t * 3 + 2]!, pos[(t + 1) * 3 + 2]!, pos[(t + 2) * 3 + 2]!) > z0 + 0.01)
        const c: [number, number, number] = [(x0 + x1) / 2, (yG + yW) / 2, (z0 + z1) / 2]
        const [mx, my, mz] = COLUMN.more
        const flies: [number, number, number] = [v[0] * (1 + mx * l), v[1] * (1 + my * l), v[2] + mz * l]
        crumbs.push({ o: laid(mesh, `hq.room.${j}.${b}.${l}`, [[mine, (x, y, zz) => [Math.max(x0, Math.min(x1, x)), y, Math.max(z0, Math.min(z1, zz))], false]], c), c: new THREE.Vector3(...c), floor: j, v: span ? (struckWay(j, ((x0 + x1) / 2 - xa) / (xb - xa), b + l + 1).map((f, e) => (e === 2 ? f + mz * l : f * (1 + (e === 0 ? mx : my) * l))) as [number, number, number]) : flies, spin })
      }
    }
    // A floor's rail or transom in the column's bays, as a left and a right length that fly with the room's pieces (the steel's own metal).
    const barOf = (mesh: THREE.Mesh, tris: number[], j: number, zc: number, yc: number, vs: [number, number, number][]): void => {
      // On his crown: the bar in the floor's own lengths (a transom is cut as the floor two over it, so that it is not the rail once more).
      if (struck) { const slim = vs === COLUMN.slim; lengthsOf(mesh, slim ? 'hq.slim' : 'hq.bar', j, (x) => [x, yc, zc], (x0, x1) => [[tris, (x, y, zz) => [Math.max(x0, Math.min(x1, x)), y, zz], false]], slim ? 1 : 0, true); return }
      vs.forEach((v, h) => {
        const x0 = h === 0 ? xa : cx
        const x1 = h === 0 ? cx : xb
        const c: [number, number, number] = [(x0 + x1) / 2, yc, zc]
        const bar = laid(mesh, `hq.bar.${j}.${crumbs.length}`, [[tris, (x, y, zz) => [Math.max(x0, Math.min(x1, x)), y, zz], false]], c)
        bar.castShadow = true
        crumbs.push({ o: bar, c: new THREE.Vector3(...c), floor: j, v, steel: true })
      })
    }
    // A floor's length of the shaft: the room's own plain lit wall set back behind him, the same wall turned as the two sides, and the lid over
    // it (the room's own ceiling drawn out to the back); under the lowest floor its own carpet drawn out the same way.
    const shaftOf = (mesh: THREE.Mesh, tris: number[], j: number): void => {
      const src = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      const pos = src.getAttribute('position').array as Float32Array
      const zs = (t: number): number[] => [pos[t * 3 + 2]!, pos[(t + 1) * 3 + 2]!, pos[(t + 2) * 3 + 2]!]
      const ys = (t: number): number[] => [pos[t * 3 + 1]!, pos[(t + 1) * 3 + 1]!, pos[(t + 2) * 3 + 1]!]
      const xs = (t: number): number[] => [pos[t * 3]!, pos[(t + 1) * 3]!, pos[(t + 2) * 3]!]
      const z0 = zA + j * fh
      // The plain wall: the faces that lie in the wall's own plane (the timber, the lit strips and the doors stand a hair before it).
      const wall = tris.filter((t) => ys(t).every((y) => Math.abs(y - yW) < 0.01))
      const level = (z: number): number[] => tris.filter((t) => zs(t).every((v) => Math.abs(v - z) < 0.01) && Math.max(...xs(t)) - Math.min(...xs(t)) > COLUMN.names.length * bay)
      const tall = (zz: number): number => z0 + ((zz - z0 - 0.5) * fh) / (fh - COLUMN.slab)
      const far = (y: number): number => yG + ((y - yG) * (yS - yG)) / (yW - yG)
      const c: [number, number, number] = [cx, yS, z0]
      const back = (x: number, _y: number, zz: number): [number, number, number] => [within(x), yS, tall(zz)]
      const side = (at: number) => (x: number, _y: number, zz: number): [number, number, number] => [at, yG + ((within(x) - xa) * (yS - yG)) / (xb - xa), tall(zz)]
      const flat = (z: number) => (x: number, y: number): [number, number, number] => [within(x), far(y), z]
      const [tb, ts, tl] = COLUMN.tone
      const lays: [number[], (x: number, y: number, z: number) => [number, number, number], boolean, number?][] = [[wall, back, false, tb], [wall, side(xa), false, ts], [wall, side(xa), true, ts], [wall, side(xb), false, ts], [wall, side(xb), true, ts]]
      const carpet = j === 0 ? level(z0 + 0.5) : []
      // The shaft's floor torn open round him (the switch shaftFloorTorn): where he comes up through it, in this part's frame.
      const name = STRUCK.names[0]!
      const he = j === 0 && KIT_SWITCH.shaftFloorTorn && has(name) && carpet.length > 0 && wall.length > 0 ? localBalls(z, ballAt(at(name)).x, ballAt(at(name)).y) : undefined
      const torn = he !== undefined && he[0] > xa && he[0] < xb && he[1] > yG && he[1] < yS
      if (j === 0 && !torn) lays.push([carpet, flat(z0 + 0.5), false], [carpet, flat(z0 + 0.5), true])
      shaft.push(laid(mesh, `hq.shaft.${j}`, lays, c))
      if (torn) {
        const T = TORN_FLOOR
        const [hx, hy] = he
        const zt = z0 + 0.5
        const ring = shaftFloorRing(hx, hy, xa, xb, yG, yS)
        // One triangle of the torn slab, both of its faces: a triangle of the source laid with its corners on three given places.
        const open: [number[], (x: number, y: number, z: number) => [number, number, number], boolean, number?][] = []
        const tri = (from: number, a: [number, number, number], b: [number, number, number], d: [number, number, number], tone?: number): void => {
          for (const P of [[a, b, d], [a, d, b]]) { let i = 0; open.push([[from], () => P[i++ % 3]!, false, tone]) }
        }
        ring.forEach((p, k) => {
          const q = ring[(k + 1) % ring.length]!
          for (const zz of [zt, zt - T.thick]) {
            tri(carpet[0]!, [...p.hole, zz], [...p.wall, zz], [...q.wall, zz])
            tri(carpet[0]!, [...p.hole, zz], [...q.wall, zz], [...q.hole, zz])
          }
          tri(wall[0]!, [...p.hole, zt], [...q.hole, zt], [...q.hole, zt - T.thick], T.edge)
          tri(wall[0]!, [...p.hole, zt], [...q.hole, zt - T.thick], [...p.hole, zt - T.thick], T.edge)
        })
        // Under the hole a dark well through the band: a bed a little over the band's foot and the back and the two sides down to it, so that
        // the eye falls into shade and not out through the band onto the old house's inner walls.
        const zp = zA - DOORS.plateH * BALL + T.pit
        const corners: [number, number][] = [[xa, yG], [xa, yS], [xb, yS], [xb, yG]]
        tri(wall[0]!, [xa, yG, zp], [xb, yG, zp], [xb, yS, zp], T.dark)
        tri(wall[0]!, [xa, yG, zp], [xb, yS, zp], [xa, yS, zp], T.dark)
        corners.slice(1).forEach((b, k) => {
          const a = corners[k]!
          tri(wall[0]!, [...a, zt], [...b, zt], [...b, zp], T.dark)
          tri(wall[0]!, [...a, zt], [...b, zp], [...a, zp], T.dark)
        })
        floors = { whole: laid(mesh, 'hq.shaft.floor', [[carpet, flat(zt), false], [carpet, flat(zt), true]], c), torn: laid(mesh, 'hq.shaft.torn', open, c), from: columnNames().filter((nm) => has(nm) && at(nm) <= at(name)).length }
      }
      const ceiling = level(z0 + fh - 3.5)
      lids.push(laid(mesh, `hq.shaft.lid.${j}`, [[ceiling, flat(z0 + fh - 0.3), false, tl], [ceiling, flat(z0 + fh - 0.3), true, tl]], c))
      // On his crown: the lid under the next floor's foot breaks with that floor, in its lengths, a front row and a back row.
      if (struck && j + 1 < COLUMN.names.length) {
        const yM = yG + STRUCK.rows * (yS - yG)
        for (const [r, y0, y1] of [[0, yG, yM], [1, yM, yS]] as [number, number, number][]) {
          const cell = (x0: number, x1: number) => (x: number, y: number): [number, number, number] => { const q = flat(z0 + fh - 0.3)(x, y); return [Math.max(x0, Math.min(x1, q[0])), Math.max(y0, Math.min(y1, q[1])), q[2]] }
          lengthsOf(mesh, `hq.lid.${r}`, j + 1, (x) => [x, (y0 + y1) / 2, z0 + fh - 0.3], (x0, x1) => [[ceiling, cell(x0, x1), false, tl], [ceiling, cell(x0, x1), true, tl]], r, true, r === 0 ? 1 : STRUCK.back)
        }
      }
    }
    const across: Box = [xL - 0.3, xR + 0.3, 0, 0, 0, 0]
    // The glass and the lit sills: each pane and each sill of the hole is nothing.
    for (const [name, box] of [['hq.glass.', [xa - 0.5, xb + 0.5, yG - 0.5, yG + 0.5, zA - 0.5, zB + 0.5]], ['hq.glow.', [xa - 0.5, xb + 0.5, yG - 3, yG + 0.2, zA + 3, zB - 1]]] as [string, Box][]) {
      const mesh = meshOfName(name)
      if (!mesh) continue
      // The rooms behind the column, floor by floor (the glowing mesh alone), found before the mesh is made this part's own.
      const found = name === 'hq.glow.' ? roomsOf(mesh) : undefined
      const { pos, count } = own(mesh, found ? found.reduce((a, r) => a + r.cross.length, 0) : 0)
      let rooms: Room[] | undefined
      if (found) {
        let used = 0
        rooms = found.map((r, j) => {
          const all = [...r.inside, ...r.cross]
          shaftOf(mesh, all, j)
          if (struck) cellsOf(j).forEach((span, b) => crumbOf(mesh, all, j, b, [0, 0, 0], span, STRUCK.spin[j]))
          else COLUMN.flung.forEach((v, b) => crumbOf(mesh, all, j, b, v))
          return { inside: r.inside, cross: r.cross.map((t): [number, number] => {
            const t2 = count + used++ * 3
            for (const an of Object.keys(mesh.geometry.attributes)) {
              if (an === 'position') continue
              const a = mesh.geometry.getAttribute(an) as THREE.BufferAttribute
              ;(a.array as Float32Array).copyWithin(t2 * a.itemSize, t * a.itemSize, (t + 3) * a.itemSize)
            }
            return [t, t2]
          }) }
        })
      }
      const whole = pos.slice()
      // The panes of his column, floor by floor (the glass alone: the sills stand until the hole).
      const floors = name === 'hq.glass.' ? COLUMN.names.map((_, j) => trisIn(pos, count, [xa - 0.5, xb + 0.5, yG - 0.5, yG + 0.5, zA + j * fh - 0.5, zA + (j + 1) * fh + 0.5])) : undefined
      // The lit sills of his column, floor by floor: the sill at the floor's foot rail (not the lowest floor's, on the band's edge) and the one at its transom.
      const sills = name === 'hq.glow.' ? COLUMN.names.map((_, j) => trisIn(pos, count, [xa - 0.5, xb + 0.5, yG - 3, yG + 0.2, j === 0 ? zA + 3 : zA + j * fh - 0.5, zA + (j + 1) * fh - 0.5])) : undefined
      // On his crown: the lit sill on a floor's foot rail flies with the rail's lengths, the one on its transom with the transom's.
      if (struck && sills) sills.forEach((tris, j) => {
        const zM = zA + (j + 0.25) * fh
        const zOf = (t: number): number => (pos[t * 3 + 2]! + pos[(t + 1) * 3 + 2]! + pos[(t + 2) * 3 + 2]!) / 3
        for (const [k, part, zc] of [[0, tris.filter((t) => zOf(t) < zM), zA + j * fh], [1, tris.filter((t) => zOf(t) >= zM), zA + (j + 0.5) * fh]] as [number, number[], number][]) {
          if (part.length) lengthsOf(mesh, `hq.sill.${k}`, j, (x) => [x, yG - 1.5, zc], (x0, x1) => [[part, (x, y, zz) => [Math.max(x0, Math.min(x1, x)), y, zz], false]], k, true)
        }
      })
      for (const t of trisIn(pos, count, box)) collapse(pos, t)
      cut.push({ mesh, whole, holed: pos.slice(), floors, rooms, sills })
      pos.set(whole)
    }
    // The steel: three mullions cut off under the rail of the highest floor that stands, two rails cut to the two mullions that stand.
    const solid = meshOfName('hq.solid.')
    if (solid) {
      const before = solid.geometry.index ? solid.geometry.toNonIndexed() : solid.geometry
      const first = before.getAttribute('position').array as Float32Array
      const n0 = before.getAttribute('position').count
      // The rails at the foot of the second, third and fourth glass floor (the lowest floor's foot is the band's edge, the roof's rail stands).
      const rails = [1, 2, 3].map((j) => trisIn(first, n0, [across[0], across[1], yG - 3.9, yG + 0.8, zA + j * fh - GLASS_OUT.rail - 0.2, zA + j * fh + GLASS_OUT.rail + 0.2]))
      const { pos, count } = own(solid, rails.reduce((a, r) => a + r.length, 0))
      const whole = pos.slice()
      const stub = zB - GLASS_OUT.rail
      const lift: number[] = []
      for (const k of [-1, 0, 1]) {
        const tris = trisIn(pos, count, [cx + k * bay - 2.4, cx + k * bay + 2.4, yG - 6.3, yG + 0.8, zA - 0.3, zR + 0.3])
        lift.push(...tris)
        piece(solid, tris, (x, y, zz) => [x, y, Math.min(zz, stub)], [cx + k * bay, yG - 2.7, (zA + stub) / 2], true)
        for (const t of tris) for (let i = t; i < t + 3; i++) pos[i * 3 + 2] = Math.max(pos[i * 3 + 2]!, stub)
      }
      let used = 0
      const bars: [number, number][][] = COLUMN.names.map(() => [])
      rails.forEach((tris, k) => {
        // The rail at the foot of glass floor j: it goes with that floor of the column; the hole's own name takes the two under its top.
        const j = k + 1
        const holed = j < GLASS_OUT.floors
        if (holed) {
          piece(solid, tris, (x, y, zz) => [Math.max(xa, Math.min(xb, x)), y, zz], [cx, yG - 1.5, zA + j * fh], false)
          flung[flung.length - 1]!.floor = j
        }
        barOf(solid, tris, j, zA + j * fh, yG - 1.5, COLUMN.bars)
        used = split(solid, whole, pos, count, tris, used, bars[j], holed)
      })
      cut.push({ mesh: solid, whole, holed: pos.slice(), lift, bars })
      pos.set(whole)
    }
    // The slim transoms between the rails, cut the same way; they are too slight to be seen flying and go with the glass.
    const frame = meshOfName('hq.frame.')
    if (frame) {
      const before = frame.geometry.index ? frame.geometry.toNonIndexed() : frame.geometry
      const first = before.getAttribute('position').array as Float32Array
      const tris = COLUMN.names.map((_, j) => trisIn(first, before.getAttribute('position').count, [across[0], across[1], yG - 1.7, yG + 0.7, zA + (j + 0.5) * fh - 0.9, zA + (j + 0.5) * fh + 0.9]))
      const { pos, count } = own(frame, tris.reduce((a, r) => a + r.length, 0))
      const whole = pos.slice()
      const bars: [number, number][][] = COLUMN.names.map(() => [])
      let used = 0
      tris.forEach((floor, j) => {
        // With his column each floor's transom flies as two lengths on that floor's own name; with the hole alone it goes with the glass.
        barOf(frame, floor, j, zA + (j + 0.5) * fh, yG - 0.5, COLUMN.slim)
        used = split(frame, whole, pos, count, floor, used, bars[j], j < GLASS_OUT.floors)
      })
      cut.push({ mesh: frame, whole, holed: pos.slice(), bars })
      pos.set(whole)
    }
    blownOut.set(o, { floors, cut, flung, crumbs, shaft, lids, out: false, column: 0, rooms: false, xa, xb, floor: p0[2], foot: zA, rise: fh, made })
    return o
  },
  pose(o, s, ctx) {
    oldHq.pose?.(o, s, ctx)
    const [open = 0, since = -1, column = 0, roomsOut = 0, ...gone] = s.v ?? []
    const rooms = roomsOut > 0
    const w = blownOut.get(o)
    if (w) {
      const out = since >= 0
      if (w.out !== out || w.column !== column || w.rooms !== rooms) {
        // The column's top: the foot of the lowest glass floor that still stands whole over the floors that went.
        const top = w.foot + column * w.rise
        for (const c of w.cut) {
          const a = c.mesh.geometry.getAttribute('position') as THREE.BufferAttribute
          const arr = a.array as Float32Array
          arr.set(out ? c.holed : c.whole)
          if (column > 0) {
            c.floors?.slice(0, column).forEach((tris) => { for (const t of tris) for (let i = t + 1; i < t + 3; i++) for (let k = 0; k < 3; k++) arr[i * 3 + k] = arr[t * 3 + k]! })
            if (c.lift) for (const t of c.lift) for (let i = t; i < t + 3; i++) arr[i * 3 + 2] = Math.max(arr[i * 3 + 2]!, top)
            // The rails, the transoms and the lit sills of the floors that went: nothing inside the column, a bar cut at its two edges.
            c.sills?.slice(0, column).forEach((tris) => { for (const t of tris) for (let i = t + 1; i < t + 3; i++) for (let k = 0; k < 3; k++) arr[i * 3 + k] = arr[t * 3 + k]! })
            c.bars?.slice(0, column).forEach((pairs) => {
              for (const [t, t2] of pairs) for (let i = 0; i < 3; i++) {
                const x = c.whole[(t + i) * 3]!
                arr[(t + i) * 3] = Math.min(x, w.xa)
                arr[(t2 + i) * 3] = Math.max(x, w.xb)
                arr[(t2 + i) * 3 + 1] = c.whole[(t + i) * 3 + 1]!
                arr[(t2 + i) * 3 + 2] = c.whole[(t + i) * 3 + 2]!
              }
            })
            // The rooms of the floors that went: nothing inside the column, cut at its two edges.
            if (rooms) c.rooms?.slice(0, column).forEach((r) => {
              for (const t of r.inside) for (let i = t + 1; i < t + 3; i++) for (let k = 0; k < 3; k++) arr[i * 3 + k] = arr[t * 3 + k]!
              for (const [t, t2] of r.cross) for (let i = 0; i < 3; i++) {
                const x = c.whole[(t + i) * 3]!
                arr[(t + i) * 3] = Math.min(x, w.xa)
                arr[(t2 + i) * 3] = Math.max(x, w.xb)
                arr[(t2 + i) * 3 + 1] = c.whole[(t + i) * 3 + 1]!
                arr[(t2 + i) * 3 + 2] = c.whole[(t + i) * 3 + 2]!
              }
            })
          }
          a.needsUpdate = true
        }
        w.out = out
        w.column = column
        w.rooms = rooms
      }
      // The shaft behind each floor that went, the lid over the highest of them, and each room's lengths in flight.
      w.shaft.forEach((m, j) => { m.visible = rooms && column > j })
      w.lids.forEach((m, j) => { m.visible = rooms && column === j + 1 })
      // The shaft's floor (the switch shaftFloorTorn): whole until his crown is through it, torn open round him from then on.
      if (w.floors) { const open = column >= w.floors.from; w.floors.whole.visible = rooms && column > 0 && !open; w.floors.torn.visible = rooms && column > 0 && open }
      for (const f of w.crumbs) {
        const t = (gone[f.floor] ?? -1) < 0 ? -1 : gone[f.floor]! + GLASS_OUT.lead / take.fps
        const u = t < 0 ? 1 : t / (COLUMN.life / take.fps)
        // The steel flies with the column alone; the room's pieces with the rooms' own switch.
        f.o.visible = (f.steel || rooms) && u < 1
        if (!f.o.visible) continue
        const way = (1 - Math.exp(-GLASS_OUT.drag * t)) / GLASS_OUT.drag
        f.o.position.set(f.c.x + f.v[0] * BALL * way, f.c.y - f.v[1] * BALL * way, f.c.z + f.v[2] * BALL * t - 0.5 * GLASS_OUT.fall * BALL * t * t)
        // Whole for the first half of its flight, then crumbling to nothing: it never comes to rest (T95 q iii).
        f.o.scale.setScalar(1 - smooth(Math.max(0, 2 * u - 1)))
        f.o.rotation.set(-(f.spin ? f.spin[0] : 2.4) * u, 0, (f.spin ? f.spin[1] : 1.6) * Math.sign(f.v[0]) * u)
      }
      for (const f of w.flung) {
        // An inner mullion his column has already broken is not flung once more, nor a rail that went with its floor.
        f.o.visible = out && !(f.inner && column > 0) && !(f.floor !== undefined && column > f.floor)
        if (!f.o.visible) continue
        // Flung outward (toward the lesser y of the part's frame) ahead of him, slowed by the air, dropped by its weight; it lies where it lands.
        const [vx, vy, vz, turns] = f.v
        const g = GLASS_OUT.fall * BALL
        const up = vz * BALL
        const drop = f.c.z - (w.floor + 3)
        const lands = (up + Math.sqrt(up * up + 2 * g * drop)) / g
        const t = Math.min(since + GLASS_OUT.lead / take.fps, lands)
        const gone = (1 - Math.exp(-GLASS_OUT.drag * t)) / GLASS_OUT.drag
        f.o.position.set(f.c.x + vx * BALL * gone, f.c.y - vy * BALL * gone, f.c.z + up * t - 0.5 * g * t * t)
        const u = t / lands
        // An upright length tumbles forward and lies along its flight; a level one rolls and lies as it flew.
        f.o.rotation.set(f.upright ? -(Math.PI / 2) * (1 + 2 * Math.floor(turns)) * u : Math.PI * 2 * Math.floor(turns) * u, 0, (f.upright ? 0.5 : 0.9) * Math.sign(vx) * u * turns)
      }
    }
    const M = new THREE.Matrix4()
    const P = new THREE.Vector3()
    const Q = new THREE.Quaternion()
    const S = new THREE.Vector3()
    for (const c of o.children) {
      if (!c.name.startsWith('hq.doors')) continue
      const leaves = c as THREE.InstancedMesh
      for (let i = 0; i < 2; i++) {
        // The old pose has just laid the leaf shut on its hinge: it is turned from there about the hinge.
        leaves.getMatrixAt(i, M)
        M.decompose(P, Q, S)
        Q.setFromAxisAngle(UP_Z, i === 0 ? open : Math.PI - open)
        leaves.setMatrixAt(i, M.compose(P, Q, S))
      }
      leaves.instanceMatrix.needsUpdate = true
    }
  },
  drop(o) {
    for (const g of blownOut.get(o)?.made ?? []) g.dispose()
    oldHq.drop?.(o)
  }
}
// THE BEACH'S PANE BURST AND ITS PALM FELLED (T131 fv 10, T131 gj a; switches paneBurst and palmFelled; each alone). A lap of the door throws
// him through the beach: a pane of its case bursts where he goes through it and the palm goes down before him. Stand-ins, in a part of the
// scene (pinball-beach) made by the old beach's own maker and standing in for it only from the first of the two names on.
// THE PANE: on a name of the take whose thing is a wall of the case (`id` and one of `walls`: the one down the table, the far one, the left,
// the right), or on the take's name `pane` (and `pane`.2, .3 and so on), where the kit picks the wall nearest him on that frame, that wall
// goes, a wall once: its glass is cut from this part's own copy of the case and stands in pieces broken about the place he passes (`shards` wedges, each across in `rings`),
// each bright as the case's polished edges (`edge`), thrown along his way with `share` of his pace (no more than `fast` pixels a second)
// and apart at `spread` pixels a second, slowed at `slow` a second, falling at `fall`, tumbling, and lying where it lands: on the sand inside
// (`sand`) when he bursts in, on the floor outside (`floor`) when he bursts out. The lid, the corner posts and the other walls stand.
// THE PALM: on the take's name `palm`, or on the name whose thing is the case's palm (`id` and `tree`), the palm, trunk, nuts and crown, cut from this part's own copy of the scene inside the case by the old
// model's own numbers (`lean`, `sway`, `back`, `short`: src/table/real/models/corporate/beach.ts), tips over at its foot along his way: `first`
// radians on the blow's own frame, then faster (`push`, `pull`), down to `most` or to where its head meets the case's glass (`clear`), one
// small bounce there (`bounce`, `die`, `beat`), and lies. Both end with the scene's last frame; the old beach is not touched.
export const SHORE = {
  part: 'pinball-beach', old: 'model-beach', id: 'corporate.beach', pane: 'paneBurst', palm: 'palmFelled', walls: ['wall.near', 'wall.far', 'wall.left', 'wall.right'], tree: 'palm',
  shards: 14, rings: [0, 0.22, 0.45, 0.7, 1], edge: 0.22, share: [0.6, 0.25], fast: 700, spread: [150, 40], slow: 2.5, fall: 900, tumble: [3, 9], lead: 1, sand: 13.5, floor: 1,
  lean: 22, sway: 5, back: 3, short: 30, at: [0.56, 0.05], trunk: 6.5, crown: 66, under: 58,
  first: 22 * DEG, push: 2.2, pull: 9, most: 80 * DEG, clear: 8, bounce: 6 * DEG, die: 9, beat: 26
}
/** The beach broken on a frame (absent: whole): seconds since the palm was felled or -1 and his way then across and down the table; then for
 *  each pane that has gone its wall (0 the one down the table, 1 the far one, 2 the left, 3 the right), seconds since, where he passed it along
 *  the wall from its middle (balls), his way across and down the table and his pace (balls a second, as the take has it under a blow's stand). */
export const beachBroken = (n: number): number[] | undefined => {
  if ((!KIT_SWITCH.paneBurst && !KIT_SWITCH.palmFelled) || (has('out') && n >= at('out'))) return undefined
  const box = table.models.find((x) => x.id === SHORE.id)?.box
  if (!box) return undefined
  const way = (f: number): [number, number, number] => { const b = ballAt(f); const d = Math.hypot(b.vx, b.vy); return d > 1e-6 ? [b.vx / d, b.vy / d, d] : [0, 0, 0] }
  const out: number[] = [-1, 0, 0]
  let any = false
  const felled = has(SHORE.palm) ? SHORE.palm : take.names.find((x) => x.id === `${SHORE.id}.${SHORE.tree}`)?.name
  if (KIT_SWITCH.palmFelled && felled !== undefined && n >= at(felled)) {
    const f = Math.floor(at(felled) + 1e-6)
    const w = way(f)
    out.splice(0, 3, (n - f) / take.fps, w[0], w[1])
    any = true
  }
  if (KIT_SWITCH.paneBurst) for (const x of take.names) {
    const said = x.id?.startsWith(SHORE.id + '.') ? SHORE.walls.indexOf(x.id.slice(SHORE.id.length + 1)) : -1
    if ((said < 0 && x.name !== SHORE.pane && !x.name.startsWith(SHORE.pane + '.')) || n < at(x.name)) continue
    const f = Math.floor(at(x.name) + 1e-6)
    const b = ballAt(f)
    const d = [box[1] + box[3] - b.y, b.y - box[1], b.x - box[0], box[0] + box[2] - b.x]
    const wall = said >= 0 ? said : d.reduce((best, v, i) => (Math.abs(v) < Math.abs(d[best]!) ? i : best), 0)
    // A wall bursts once: a later name on a wall that has gone finds the hole.
    let was = false
    for (let i = 3; i + 5 < out.length; i += 6) if (out[i] === wall) was = true
    if (was) continue
    let w = way(f)
    // Standing on the blow's frame, he goes the way the wall faces him: in from outside, out from inside.
    if (w[2] === 0) { const s = d[wall]! < 0 ? 1 : -1; w = wall === 0 ? [0, -s, 1] : wall === 1 ? [0, s, 1] : wall === 2 ? [s, 0, 1] : [-s, 0, 1] }
    out.push(wall, (n - f) / take.fps, wall < 2 ? b.x - (box[0] + box[2] / 2) : b.y - (box[1] + box[3] / 2), w[0], w[1], w[2])
    any = true
  }
  return any ? out : undefined
}
const oldBeach = CORPORATE[SHORE.old]!
interface Shard { o: THREE.Mesh; c: THREE.Vector3; out: THREE.Vector3; near: number; axis: THREE.Vector3; spin: number; yaw: number }
interface Shore {
  glass?: THREE.Mesh; whole?: Float32Array; walls: number[][]; gone: string; bursts: Map<string, Shard[]>; made: THREE.BufferGeometry[]
  c: [number, number]; hw: number; hd: number; lid: number; ex: [number, number]; ey: [number, number]; like: number
  palm?: { scene: THREE.Mesh; whole: THREE.BufferGeometry; less: THREE.BufferGeometry; off: THREE.Group; foot: THREE.Vector3; tall: number }
}
const shores = new WeakMap<THREE.Object3D, Shore>()
const shoreQ = { a: new THREE.Quaternion(), b: new THREE.Quaternion(), v: new THREE.Vector3(), flat: new THREE.Vector3(0, 0, 1) }
const shore: PartMaker = {
  key: (s, ctx) => { const k = oldBeach.key(s, ctx); return k ? `shore-1${KIT_SWITCH.palmFelled ? 'p' : ''}|${k}` : k },
  make(s, ctx) {
    const o = oldBeach.make(s, ctx)
    const m = table.models.find((x) => x.id === SHORE.id)
    if (s.kind !== 'anchor' || !m) return o
    const z = zoneOf(s)
    const a = localBalls(z, m.box[0], m.box[1] + m.box[3])
    const b = localBalls(z, m.box[0] + m.box[2], m.box[1])
    const c: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    const hw = (b[0] - a[0]) / 2
    const hd = (b[1] - a[1]) / 2
    const lid = m.h * BALL - BEACH_CASE.lid
    const p0 = localBalls(z, m.box[0], m.box[1])
    const px = localBalls(z, m.box[0] + 1, m.box[1])
    const py = localBalls(z, m.box[0], m.box[1] + 1)
    const w: Shore = { walls: [], gone: '', bursts: new Map(), made: [], c, hw, hd, lid, ex: [(px[0] - p0[0]) / BALL, (px[1] - p0[1]) / BALL], ey: [(py[0] - p0[0]) / BALL, (py[1] - p0[1]) / BALL], like: -1 }
    let glass: THREE.Mesh | undefined
    let scene: THREE.Mesh | undefined
    o.traverse((x) => { if (x instanceof THREE.Mesh && !x.geometry.index) { if (x.name.startsWith('beach.case')) glass = x; else if (x.name.startsWith('beach.scene')) scene = x } })
    if (glass) {
      // The case is this part's own copy: the hole never reaches the old case's points.
      glass.geometry = glass.geometry.clone()
      w.made.push(glass.geometry)
      w.glass = glass
      const pos = (glass.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
      const uv = glass.geometry.getAttribute('uv')
      w.whole = pos.slice()
      const t = BEACH_CASE.wall
      const e = 0.05
      // The four walls' glass, by the old model's own boxes: down the table, the far one, the left, the right.
      const boxes: [number, number, number, number][] = [[-hw + 1, hw - 1, -hd + 1, -hd + 1 + t], [-hw + 1, hw - 1, hd - 1 - t, hd - 1], [-hw + 1, -hw + 1 + t, -hd + 1 + t, hd - 1 - t], [hw - 1 - t, hw - 1, -hd + 1 + t, hd - 1 - t]]
      w.walls = boxes.map((q) => {
        const list: number[] = []
        for (let i = 0; i + 2 < pos.length / 3; i += 3) {
          let inside = true
          for (let k = i; k < i + 3; k++) {
            const x = pos[k * 3]! - c[0]
            const y = pos[k * 3 + 1]! - c[1]
            const zz = pos[k * 3 + 2]!
            if (x < q[0] - e || x > q[1] + e || y < q[2] - e || y > q[3] + e || zz < BEACH_CASE.base - e || zz > lid + e) inside = false
          }
          if (inside) list.push(i)
        }
        return list
      })
      // A piece of the case's polished edge: the shards take its colour and finish.
      for (let i = 0; i < uv.count && w.like < 0; i += 3) if (uv.getY(i) > 0.5) w.like = i
    }
    const sc = scene as THREE.Mesh | undefined
    if (KIT_SWITCH.palmFelled && sc) {
      const from = sc.geometry
      const pos = from.getAttribute('position')
      const iw = hw - BEACH_CASE.wall - 1.5
      const id = hd - BEACH_CASE.wall - 1.5
      const fx = c[0] - iw * SHORE.at[0]
      const fy = c[1] - id * SHORE.at[1]
      const tri = (i: number): [number, number, number][] => [0, 1, 2].map((k) => [pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k)] as [number, number, number])
      const steep = (p: [number, number, number][]): boolean => {
        const ux = p[1]![0] - p[0]![0], uy = p[1]![1] - p[0]![1], uz = p[1]![2] - p[0]![2]
        const vx = p[2]![0] - p[0]![0], vy = p[2]![1] - p[0]![1], vz = p[2]![2] - p[0]![2]
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
        return Math.abs(nz) < 0.7 * Math.hypot(nx, ny, nz)
      }
      // The trunk's foot: the lowest point of what stands upright about the palm's place.
      let foot = Infinity
      for (let i = 0; i + 2 < pos.count; i += 3) {
        const p = tri(i)
        if (steep(p) && p.every((q) => Math.hypot(q[0] - fx, q[1] - fy) < SHORE.trunk && q[2] < BEACH_CASE.base + 40)) foot = Math.min(foot, ...p.map((q) => q[2]))
      }
      if (Number.isFinite(foot)) {
        const top = lid - SHORE.short
        const tall = top - foot
        const spine = (zz: number): [number, number] => { const u = clamp((zz - foot) / tall); return [fx + SHORE.lean * u * u + SHORE.sway * Math.sin(u * 3), fy - SHORE.back * u] }
        const head = spine(top)
        const keep: number[] = []
        const cut: number[] = []
        for (let i = 0; i + 2 < pos.count; i += 3) {
          const p = tri(i)
          const low = Math.min(...p.map((q) => q[2]))
          const high = Math.max(...p.map((q) => q[2]))
          const crown = low >= SHORE.under && high < lid - 2.5 && p.every((q) => Math.hypot(q[0] - head[0], q[1] - head[1]) < SHORE.crown && q[1] - c[1] < id - 2)
          const trunk = low >= foot - 0.01 && high < top + 6 && (low > foot + 3 || steep(p)) && p.every((q) => { const at = spine(q[2]); return Math.hypot(q[0] - at[0], q[1] - at[1]) < SHORE.trunk })
          ;(crown || trunk ? cut : keep).push(i, i + 1, i + 2)
        }
        const part = (list: number[], dx: number, dy: number, dz: number): THREE.BufferGeometry => {
          const g = new THREE.BufferGeometry()
          for (const name of Object.keys(from.attributes)) {
            const at = from.getAttribute(name)
            const to = new Float32Array(list.length * at.itemSize)
            list.forEach((i, j) => { for (let k = 0; k < at.itemSize; k++) to[j * at.itemSize + k] = at.getComponent(i, k) - (name === 'position' ? [dx, dy, dz][k]! : 0) })
            g.setAttribute(name, new THREE.BufferAttribute(to, at.itemSize))
          }
          g.computeBoundingSphere()
          g.computeBoundingBox()
          w.made.push(g)
          return g
        }
        if (cut.length > 0) {
          const off = new THREE.Group()
          off.name = `${SHORE.part}.palm`
          const piece = new THREE.Mesh(part(cut, fx, fy, foot), sc.material)
          piece.castShadow = sc.castShadow
          piece.receiveShadow = sc.receiveShadow
          piece.renderOrder = sc.renderOrder
          piece.userData = { ...sc.userData }
          off.add(piece)
          off.position.set(fx, fy, foot)
          off.visible = false
          ;(sc.parent ?? o).add(off)
          w.palm = { scene: sc, whole: from, less: part(keep, 0, 0, 0), off, foot: new THREE.Vector3(fx, fy, foot), tall }
        }
      }
    }
    shores.set(o, w)
    return o
  },
  pose(o, s, ctx) {
    oldBeach.pose?.(o, s, ctx)
    const w = shores.get(o)
    if (!w) return
    const [felled = -1, fx = 0, fy = 0, ...panes] = s.v ?? []
    const toLocal = (x: number, y: number): [number, number] => [x * w.ex[0] + y * w.ey[0], x * w.ex[1] + y * w.ey[1]]
    // The palm: standing in the scene until it is felled; then the scene stands without it and it tips at its foot along his way and lies.
    if (w.palm) {
      const down = felled >= 0
      w.palm.scene.geometry = down ? w.palm.less : w.palm.whole
      w.palm.off.visible = down
      if (down) {
        let d = toLocal(fx, fy)
        const len = Math.hypot(d[0], d[1])
        d = len > 1e-6 ? [d[0] / len, d[1] / len] : [1, 0]
        // How far along his way the case's glass stands from the foot: the head comes to rest against it, or the palm lies down.
        const iw = Math.abs(w.hw) - BEACH_CASE.wall - 1.5
        const id = Math.abs(w.hd) - BEACH_CASE.wall - 1.5
        const rx = w.palm.foot.x - w.c[0]
        const ry = w.palm.foot.y - w.c[1]
        const reach = Math.min(d[0] > 1e-6 ? (iw - rx) / d[0] : d[0] < -1e-6 ? (-iw - rx) / d[0] : Infinity, d[1] > 1e-6 ? (id - ry) / d[1] : d[1] < -1e-6 ? (-id - ry) / d[1] : Infinity)
        const most = Math.min(SHORE.most, Math.asin(clamp((reach - SHORE.clear) / w.palm.tall)))
        const free = SHORE.first + SHORE.push * felled + 0.5 * SHORE.pull * felled * felled
        let a = Math.min(most, free)
        if (free >= most) {
          const lands = (-SHORE.push + Math.sqrt(SHORE.push * SHORE.push + 2 * SHORE.pull * Math.max(0, most - SHORE.first))) / SHORE.pull
          const t = felled - lands
          a = most - SHORE.bounce * Math.exp(-SHORE.die * t) * Math.abs(Math.sin(SHORE.beat * t))
        }
        w.palm.off.quaternion.setFromAxisAngle(shoreQ.v.set(-d[1], d[0], 0), a)
      }
    }
    if (!w.glass || !w.whole) return
    // The walls that have gone: cut from the case's glass, each standing as its shards.
    const gone = [0, 1, 2, 3].map((k) => { for (let i = 0; i + 5 < panes.length; i += 6) if (panes[i] === k) return '1'; return '0' }).join('')
    if (gone !== w.gone) {
      const at = w.glass.geometry.getAttribute('position') as THREE.BufferAttribute
      const pos = at.array as Float32Array
      pos.set(w.whole)
      w.walls.forEach((list, k) => { if (gone[k] === '1') for (const t of list) for (let i = t + 1; i < t + 3; i++) for (let q = 0; q < 3; q++) pos[i * 3 + q] = pos[t * 3 + q]! })
      at.needsUpdate = true
      w.gone = gone
    }
    const seen = new Set<string>()
    for (let i = 0; i + 5 < panes.length; i += 6) {
      const [wall = 0, since = 0, along = 0, wx = 0, wy = 0, pace = 0] = panes.slice(i, i + 6)
      const key = `${wall}|${along.toFixed(3)}`
      seen.add(key)
      const t = BEACH_CASE.wall
      const hw = Math.abs(w.hw)
      const hd = Math.abs(w.hd)
      // The wall's own frame: `u` along it, `n` through it toward the inside of the case.
      const mid = wall === 0 ? -hd + 1 + t / 2 : wall === 1 ? hd - 1 - t / 2 : wall === 2 ? -hw + 1 + t / 2 : hw - 1 - t / 2
      const half = wall < 2 ? hw - 1 : hd - 1 - t
      const u: [number, number] = wall < 2 ? [1, 0] : [0, 1]
      const inward: [number, number] = wall === 0 ? [0, 1] : wall === 1 ? [0, -1] : wall === 2 ? [1, 0] : [-1, 0]
      const spot = (q: number, zz: number): THREE.Vector3 => new THREE.Vector3(w.c[0] + (wall < 2 ? q : mid), w.c[1] + (wall < 2 ? mid : q), zz)
      let shards = w.bursts.get(key)
      if (!shards) {
        shards = []
        const z0 = BEACH_CASE.base
        const z1 = w.lid
        const a = toLocal(wall < 2 ? along : 0, wall < 2 ? 0 : along)
        const hit: [number, number] = [Math.max(-half + 12, Math.min(half - 12, (wall < 2 ? a[0] : a[1]) * BALL)), Math.max(z0 + 12, Math.min(z1 - 12, BALL / 2))]
        // The wall's rim, its four corners and points between them, none placed by chance: a rule of the wall and the point's number.
        const round = 2 * (2 * half + z1 - z0)
        const rim: number[] = [0, 2 * half, 2 * half + z1 - z0, 4 * half + z1 - z0]
        const extra = Math.max(0, SHORE.shards - 4)
        for (let k = 0; k < extra; k++) rim.push(((k + 0.5 + 0.35 * Math.sin((k + 1) * 12.9898 + wall * 4.1)) / extra) * round)
        rim.sort((p, q) => p - q)
        const on = (p: number): [number, number] => p < 2 * half ? [-half + p, z0] : p < 2 * half + z1 - z0 ? [half, z0 + p - 2 * half] : p < 4 * half + z1 - z0 ? [half - (p - 2 * half - (z1 - z0)), z1] : [-half, z1 - (p - 4 * half - (z1 - z0))]
        const from = w.glass.geometry
        const far = Math.hypot(2 * half, z1 - z0)
        let k = 0
        const shard = (P: [number, number], Q: [number, number], R: [number, number]): void => {
          if (Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])) < 1) return
          k++
          const pts = [spot(P[0], P[1]), spot(Q[0], Q[1]), spot(R[0], R[1])]
          const c = pts[0]!.clone().add(pts[1]!).add(pts[2]!).multiplyScalar(1 / 3)
          const g = new THREE.BufferGeometry()
          for (const name of Object.keys(from.attributes)) {
            const at = from.getAttribute(name)
            const to = new Float32Array(6 * at.itemSize)
            for (let j = 0; j < 6; j++) {
              const face = j < 3 ? 1 : -1
              const q = pts[j < 3 ? j : 5 - j]!
              const v = name === 'position' ? [q.x - c.x, q.y - c.y, q.z - c.z] : name === 'normal' ? [-inward[0] * face, -inward[1] * face, 0] : name === 'uv' ? [at.getX(Math.max(0, w.like)), SHORE.edge] : [0, 1, 2, 3].map((x) => at.getComponent(Math.max(0, w.like), x))
              for (let x = 0; x < at.itemSize; x++) to[j * at.itemSize + x] = v[x] ?? 0
            }
            g.setAttribute(name, new THREE.BufferAttribute(to, at.itemSize))
          }
          g.computeBoundingSphere()
          w.made.push(g)
          const piece = new THREE.Mesh(g, w.glass!.material)
          piece.name = `${SHORE.part}.shard`
          piece.renderOrder = w.glass!.renderOrder
          piece.userData = { ...w.glass!.userData }
          ;(w.glass!.parent ?? o).add(piece)
          const side = (c.x - w.c[0]) * u[0] + (c.y - w.c[1]) * u[1] - hit[0]
          const up = c.z - hit[1]
          const d = Math.hypot(side, up)
          const rule = Math.sin((k + 1) * 78.233 + wall * 1.7)
          shards!.push({ o: piece, c, out: new THREE.Vector3((u[0] * side) / d, (u[1] * side) / d, up / d), near: 1 - clamp(d / far), axis: new THREE.Vector3(Math.cos(k * 2.4), Math.sin(k * 2.4), 0.4 * rule).normalize(), spin: SHORE.tumble[0]! + (SHORE.tumble[1]! - SHORE.tumble[0]!) * (0.5 + 0.5 * rule), yaw: k * 1.9 })
        }
        // Each wedge between two points of the rim is broken across in rings (`rings`: shares of the way out from where he passes).
        rim.forEach((p, j) => {
          const A = on(p)
          const B = on(rim[(j + 1) % rim.length]!)
          const ring = (q: [number, number], r: number): [number, number] => { const f = Math.min(1, SHORE.rings[r]! * (r > 0 && r < SHORE.rings.length - 1 ? 1 + 0.2 * Math.sin((j + 1) * 5.3 + r * 2.1 + q[0] * 0.01) : 1)); return [hit[0] + (q[0] - hit[0]) * f, hit[1] + (q[1] - hit[1]) * f] }
          for (let r = 0; r + 1 < SHORE.rings.length; r++) {
            if (r === 0) { shard(hit, ring(A, 1), ring(B, 1)); continue }
            shard(ring(A, r), ring(A, r + 1), ring(B, r + 1))
            shard(ring(A, r), ring(B, r + 1), ring(B, r))
          }
        })
        w.bursts.set(key, shards)
      }
      let d = toLocal(wx, wy)
      const len = Math.hypot(d[0], d[1])
      d = len > 1e-6 ? [d[0] / len, d[1] / len] : inward
      const into = d[0] * inward[0] + d[1] * inward[1] >= 0
      const level = into ? SHORE.sand : SHORE.floor
      const fast = Math.min(SHORE.fast, pace * BALL)
      const tt = since + SHORE.lead / take.fps
      const ix = hw - 1 - t - 3
      const iy = hd - 1 - t - 3
      for (const h of shards) {
        const share = SHORE.share[1]! + (SHORE.share[0]! - SHORE.share[1]!) * h.near
        const apart = SHORE.spread[1]! + (SHORE.spread[0]! - SHORE.spread[1]!) * h.near
        const vx = d[0] * fast * share + h.out.x * apart
        const vy = d[1] * fast * share + h.out.y * apart
        const vz = h.out.z * apart
        const lands = (vz + Math.sqrt(vz * vz + 2 * SHORE.fall * Math.max(0, h.c.z - level))) / SHORE.fall
        const x = Math.min(tt, lands)
        const run = (1 - Math.exp(-SHORE.slow * x)) / SHORE.slow
        let px = h.c.x + vx * run
        let py = h.c.y + vy * run
        // Burst inward, a shard stays inside the case: it stops at the glass it meets.
        if (into) { px = w.c[0] + Math.max(-ix, Math.min(ix, px - w.c[0])); py = w.c[1] + Math.max(-iy, Math.min(iy, py - w.c[1])) }
        h.o.visible = true
        h.o.position.set(px, py, Math.max(level, h.c.z + vz * x - 0.5 * SHORE.fall * x * x))
        // Lying, its face is up; in the air it is turned from there about its own axis, less and less to the landing.
        shoreQ.a.setFromUnitVectors(shoreQ.v.set(-inward[0], -inward[1], 0), shoreQ.flat)
        shoreQ.b.setFromAxisAngle(shoreQ.flat, h.yaw)
        h.o.quaternion.copy(shoreQ.b).multiply(shoreQ.a)
        if (x < lands) h.o.quaternion.multiply(shoreQ.b.setFromAxisAngle(h.axis, h.spin * (lands - x)))
      }
    }
    for (const [key, list] of w.bursts) if (!seen.has(key)) for (const h of list) h.o.visible = false
  },
  drop(o) {
    for (const g of shores.get(o)?.made ?? []) g.dispose()
    oldBeach.drop?.(o)
  }
}
/** The makers of this kit's parts of the scene (found by the scene's page by their place). */
const PARTS: Record<string, PartMaker> = { [WHIRL.part]: whirl, [BLOWN.part]: blown, [SHORE.part]: shore }

// THE THREE CLICKS (T31 point 1; the director, 2:52 AM): the right Street flipper ANSWERS in the click's own picture. It wakes under his point, lifting
// a hair as a button does; at click 1 it snaps up and falls back; at click 2 it rises and HOLDS him; at click 3 it winds down under him and swings. A STAND-IN until
// the take's track of that flipper carries a click: a click the take has measured (it is among the take's names) is the track's alone.
export const CLICK = {
  flipper: 5,
  // Degrees it lifts as it wakes, and the frames before a click it wakes over.
  hair: 2.5, wake: 20,
  // The share of the snap that is in the click's own picture; the frames it stays up after click 1 and click 3; the frames it takes to fall back.
  first: 0.6, stay: 8, fall: 12,
  // Click 3 (T46; T31 b: the swing is in the click's frame and the next, two pictures): from the take's `windFrom` (else `wake` frames before) it
  // WINDS DOWN `wind` degrees under him, slowly, to the eve of the click; then it swings up over `swing` frames, the click's own first, with the
  // share `back` of the wind still in it on the click's own picture (the swing half done there, done on the next).
  wind: 18, windFrom: 'doorLit', back: 0.5, swing: 2
}
const keyed = (keys: [number, number][], f: number): number => {
  if (f <= keys[0]![0]) return keys[0]![1]
  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1]!
    const c = keys[k]!
    if (f <= c[0]) return a[1] + ((c[1] - a[1]) * (f - a[0])) / (c[0] - a[0])
  }
  return keys[keys.length - 1]![1]
}
const measured = (name: string): boolean => take.names.some((x) => x.name === name)
const standsIn = (name: string): boolean => has(name) && !measured(name)
/** The right Street flipper's degrees with the clicks' stand-in laid over where it hangs by the take. */
const clicked = (hangs: number, n: number): number => {
  const up = FLIP.up
  const C = CLICK
  let deg = hangs
  if (standsIn('click1')) {
    const f = n - at('click1')
    if (f >= -C.wake && f < C.stay + C.fall) deg = keyed([[-C.wake, hangs], [-0.5, hangs - C.hair], [0, hangs + (up - hangs) * C.first], [0.5, up], [C.stay, up], [C.stay + C.fall, hangs]], f)
  }
  if (standsIn('click2')) {
    const f = n - at('click2')
    if (f >= -C.wake) deg = keyed([[-C.wake, hangs], [-0.5, hangs - C.hair], [0, hangs + (up - hangs) * C.first], [0.5, up]], f)
  }
  if (standsIn('click3')) {
    const f = n - at('click3')
    const held = standsIn('click2') ? up : deg
    const from = has(C.windFrom) && at(C.windFrom) < at('click3') ? at(C.windFrom) - at('click3') : -C.wake
    const low = held + C.wind
    const top = C.swing - 1
    if (f >= from) deg = keyed([[from, held], [-1, low], [0, held + C.wind * C.back], [top, held], [top + C.stay, held], [top + C.stay + C.fall, hangs]], f)
  }
  return deg
}

// THE TURN FLIPPER'S SAG (T40): he lands on the dead right Street flipper and it gives under him: no sag seen, no slowing allowed. A STAND-IN on the
// take's name until the take has measured the landing (then the take's track of that flipper carries the sag alone). It dips past its rest under
// the blow, springs, and lies `SAG` degrees low while he lies on it; the first click lifts him off it.
export const LAND = {
  flipper: 5, name: 'try3Land', until: 'click1',
  // Frame since the landing, share of SAG: the dip in the landing's own picture, the deepest, the spring back, the rest.
  keys: [[-0.5, 0], [0, 1.1], [1, 1.9], [3, 0.7], [5, 1.12], [8, 1]] as [number, number][]
}
/** Degrees the turn flipper lies low under him by the stand-in. */
const sag = (n: number): number => {
  if (!KIT_SWITCH.sagStandIn || !standsIn(LAND.name)) return 0
  const f = n - at(LAND.name)
  if (f < -0.5 || (has(LAND.until) && n >= at(LAND.until))) return 0
  return SAG * keyed(LAND.keys, f)
}

/** The dead flipper knocked: the layout's index, the name of the take, the degrees it rocks, the frames it settles in. */
export const KNOCK = { flipper: 2, name: 'try2Pass', deg: 5, frames: 3 }
/** Degrees of a flipper, the layout's index: 25 hangs, -25 is up. The take's track: the tip knocked and hanging limp, the sag, the clicks. */
// THE SAVE'S FLIPPER (T129 n; switch flipperSaves). The flipper named by the take's `wake` lies dead as it does at rest; from `wake` it swings by
// the take's own track and from `dead` it drops by that track. With the switch off it lies dead through both: the track is not read from `wake` on.
export const SAVE = { wake: 'flipperWake', dead: 'flipperDead' }
const asleep = (i: number, n: number): boolean => {
  if (KIT_SWITCH.flipperSaves || !has(SAVE.wake) || n < at(SAVE.wake)) return false
  const id = take.names.find((x) => x.name === SAVE.wake)?.id
  return table.flippers.some((f) => f.index === i && f.id === id)
}
// THE DEAD FLIPPER GIVES UNDER HIM (T131 co a; switch flipperThud). On the take's blow `name` the flipper that blow is laid on, dead by then,
// gives `deg` degrees under his weight: `shares` of it on the blow's own frame (none: he is on it) and the frames after, then all of it, and it STAYS down to the
// scene's end: a dead bat has no spring. Before the blow it hangs as the take's track says.
export const THUD = { name: 'flipperThud', deg: 16, shares: [0, 0.55, 0.85, 1] }
const thud = (i: number, n: number): number => {
  if (!KIT_SWITCH.flipperThud || !has(THUD.name)) return 0
  const id = take.names.find((x) => x.name === THUD.name)?.id
  if (!table.flippers.some((f) => f.index === i && f.id === id)) return 0
  const f = Math.floor(n + 1e-6) - at(THUD.name)
  return f < 0 ? 0 : THUD.deg * (THUD.shares[f] ?? 1)
}
export const flipperDeg = (i: number, n: number): number => {
  const name = `flipper.${i}`
  const hangs = (name in take.tracks && !asleep(i, n) ? trackAt(name, n) : FLIP.rest) + thud(i, n)
  if (i === LAND.flipper) {
    const lies = hangs + sag(n)
    return i === CLICK.flipper && KIT_SWITCH.clicksStandIn ? clicked(lies, n) : lies
  }
  if (i === CLICK.flipper && KIT_SWITCH.clicksStandIn) return clicked(hangs, n)
  // The dead left Office flipper, its tip knocked as he passes (a stand-in until the take's track has it): it rocks and settles, dead, no flip.
  if (i === KNOCK.flipper && !(name in take.tracks) && has(KNOCK.name)) {
    const f = n - at(KNOCK.name)
    if (f >= 0 && f < KNOCK.frames) return hangs + KNOCK.deg * Math.cos((f / KNOCK.frames) * Math.PI * 1.5) * (1 - f / KNOCK.frames)
  }
  return hangs
}

// ---- sequence 2 -------------------------------------------------------------------------------------------------------------------------------------
/** A cup struck: seconds since its last blow. */
export const cupSince = (id: string, n: number): number => struckSince(id, n)
/** All three cups firing at once: seconds since. */
export const cupsFire = (n: number): number => ago('tripleKick', n)

// ---- sequence 3 (STAND-INS: the calls answer; the looks follow) --------------------------------------------------------------------------------------
/** The firehouse: seconds since its door slammed on him, since each thump, since it kicked him out. */
export const houseSince = (n: number): { slam: number; thump1: number; thump2: number; kick: number } => ({ slam: ago('houseSlam', n), thump1: ago('houseThump.1', n), thump2: ago('houseThump.2', n), kick: ago('houseKick', n) })
/** True while the firehouse's door is shut on him: from the slam to the kick. */
export const houseShut = (n: number): boolean => has('houseSlam') && has('houseKick') && n >= at('houseSlam') && n < at('houseKick')
// THE FIREHOUSE'S DOOR SHUTS ON HIM (T33 point 4; T31 point 4; rulings 4, N). The old firehouse has a door that hangs raised in the head of its mouth,
// its foot showing, and only ever runs farther up; its leaf is a stub one section high. Here the leaf comes down and is SHUT on houseSlam's own frame
// (the door is what stops him), shudders on each thump, flies up on houseKick's own frame and hangs again where it hung. The house's body does not move.
// The shut leaf is the old stub's own section laid again above it, as a door of sections is; a section still up in the head is not drawn. A part of
// the scene (pinball-firehouse), made by the old firehouse's own maker and standing in for it only while the door is away from where it hangs: the
// firehouse at rest is the old one, untouched.
export const HOUSE = {
  part: 'pinball-firehouse', old: 'model-firehouse', sections: 5,
  // Frames the leaf takes to come down, and the share of the way it has flown up in the kick's own picture; frames to fly up.
  // (Four frames down: the film shows every second frame, so the fall is in two of its pictures whichever it shows: planner B, 3:37 AM.)
  down: 4, first: 0.6, up: 2,
  // The leaf's bounce on the sill and its shudder on a thump, as shares of its travel, and how fast they die and beat (a second). While shut it is
  // STILL within `still` frames of a blow, so that each thump stands out of a leaf at rest; the thumps rise (`rise`, each thump's share).
  // T48, points 6 to 8: a thump is in the picture on its own frame and the next (the leaf thrown off the sill at once, the bay's red light a line
  // under its foot; `jump` and `bulge` are the shares of the jump and of the bow on each frame since the thump); between blows the leaf trembles
  // (`tremble`, a share of the bow), so every thump stands out of it many times over.
  bounce: 0.1, thump: 0.1, die: 12, beat: 44, rise: [0.7, 1], jump: [1, 0.6, 0.12, 0.3, 0.06], bulge: [1, 0.75, 0.3, 0.14, 0.05], tremble: 0.14,
  // T41 d: the name the leaf lands on, and the name of its last blow that brings him out from under it (the frame before the kick); the pixels it lifts before a thump and its shares on the three frames
  // before the thump; the last blow's strength (the thumps' are `rise`); the share of its travel it springs back off his glass; the radians it lies
  // skewed on him and how much more on a blow's own frame.
  // T70 b (4:38 AM): STRUCK, THEN PINNED. On `lands` he strikes the plate and nothing else lands; the leaf lands `after` frames later (seen falling
  // half way two frames after the strike, on his crown three after), or on the take's own name `leaf` once the take has one.
  lands: 'houseSlam', leaf: 'leafLand', cue: 'houseLeaf', after: 3, out: 'houseOut', falls: 1.3, lift: 12, lifts: [0.35, 0.8, 1], last: 1.35, spring: 0.035, skew: 0.15, jolt: 1.3, deeper: 0.12, sway: 0.2, quiver: 2.6,
  // (T72 e, 4:42 AM: ASKEW ON HIM FROM ITS LANDING, one corner down on his crown: a level leaf read as a lintel above his glass. The skew it had
  // only on its last blow is its skew from the landing, a little deeper after each blow.)
  // Seconds it stands flung up after the kick before it comes down to where it hangs, and the seconds that takes (the old door's own).
  flung: 1.4, back: 1.2,
  // T111 b (7:07 AM): THE DOOR IS SEEN OPENING. Shut on the sill it stood shut up to the frame before houseDoors and was at its top on that frame:
  // one picture shut, the next open. Now it is on its way up before the bang: `opens` is the share of its travel it stands raised on houseDoors'
  // own frame, on the frame before it, and on the one before that; never before the name `alarm` (his blow on the sign over its mouth: what sets it
  // off). From the frame after houseDoors it is flung to its top and rattles as before. Switch houseDoorOpens (off: up at once on houseDoors).
  alarm: 'signHit', opens: [0.8, 0.45, 0.12],
  // THE LEAF GIVES (T112 a and h, T117 C; switch leafGives): the pixels his last shove lifts him at its top, handed to the pose kit's own reckoning
  // (the same figure the cell hands his pose; the pose kit never lets it pass its own most). T112 o (2): it IS the pose kit's own most
  // (`SHOVE_MOST`), read here once so that the cell (which reads this word) and the leaf can never differ; 16 only for a pose kit without the word.
  gives: (POSES as { SHOVE_MOST?: number }).SHOVE_MOST ?? 16,
  // Pixels the leaf's middle sections buckle into the bay at a blow (the sheet critic, 3:11 AM: a rattle of a pixel or two read as a torn scan
  // line, not as a leaf that bows or jumps), and each section's share of the bow, from the sill up.
  bow: 13, shares: [0.35, 0.8, 1, 0.8, 0.35]
}
const HANGS = oldHouseDoor([]).raise
// THE DOOR ON HIS SHOULDER (T41 d, T41 e). The leaf's front face stands `slot` pixels inside the front wall's line (the old model's own numbers). He
// stops in front of it; the leaf falls and its foot lands ON HIM, wherever the take has him: reckoned from his place on each frame, so the take's
// stop alone decides the picture. Where he stands too far out for a fall worth seeing, the foot swings forward on its seal, inside the wall's own
// thickness and never past the front wall's own face (`reach`: the wall's face stands the old door's `depth` in front of the leaf, the site's line
// `slot`), until it stands `seat` pixels behind his middle.
const HOUSE_AT = table.models.find((m) => m.id === 'street.firehouse')!
const LEAF = {
  slot: FIREHOUSE_DECK.wall + OLD_LEAF.depth, reach: OLD_LEAF.depth - 0.5, grace: 4, thick: 2.2, seat: 0.45 * BALL,
  // T88 D 1, T91 E (5:33 AM): THE LEAF LIES ON HIM, IN FRONT OF HIS GLASS. Held `seat` behind his middle and inside the wall's face, its foot stood
  // behind his glass from every lens in front. Below the stone head the mouth is open air: the leaf LEANS OUT of it, its head in its slot under the
  // head (`under` pixels below the head's own line), its foot on his crown `ahead` pixels in front of his middle, as far out as `far`. No rail, no
  // new part: what the lens sees along its foot is the leaf's own underside.
  ahead: 0.28 * BALL, far: 1.3 * BALL, under: 0.5,
  // T112 l (8:12 AM): THE LEAF STANDS AT HIS RIM, NOT INSIDE IT. A straight leaf from the slot under the stone head (7 pixels over his crown) to a foot
  // set ON his glass in front of his crown passed through the cap of his glass, and its own thickness with it: his rim was drawn over the leaf. So
  // the foot is set as high as it must be for NO point of the leaf (its face, its back `back` pixels behind the face, its seal `seal` pixels past
  // the foot, the panels `proud` of the face) to come nearer than `clear` balls to his middle: the leaf lies along his crown and its foot stands
  // before it. Kit switch `leafClears` (off: the foot on his glass as before).
  clear: 0.505, back: 2.5, seal: 1.6, proud: 0.55,
  // T112 o (8:31 AM): THE LEAF ENDS ON HIS CROWN. With its foot `ahead` in front of his middle the leaf stood out before his crown and, as he
  // shoved, was levered up about its slot: a wide slab over him (the sheet critic: an awning). Now its foot ends `crown` pixels from his middle
  // (less than nothing: BEHIND it), on the slope of his crown toward the slot: the leaf is then one section of the door long from its slot to
  // his glass, nothing of it stands before or over his crown, its foot is what touches him, and so it rises as he rises, no more.
  // Kit switch `leafEndsOnCrown` (off: the foot `ahead` of his middle, levered, as before); it asks for `leafClears`.
  crown: -0.29 * BALL,
  // T112 s and t (9:10 AM): ONE AND THE SAME FACE. Turning about its slot as he shoved, the leaf came edge on to the lens between its blows: a thin
  // line, not a door on him. Now, while he heaves, HE HEAVES IT OUT OF ITS TRACK: one section of it, `long` pixels, stands on the same foot on his
  // crown, steeper, its head out of the slot and its upper edge against the face of the stone head's keystone (which stands `key` pixels before the
  // wall's face, the bead round the mouth `bead`; the old model's own numbers), `hair` pixels clear of it, sliding up it as he rises; on each blow's
  // own frame it is back in its slot and down on him. Nothing of it is in the stone; its upper edge never stands more than `over` pixels over the
  // mouth's top. Kit switch `leafKeepsFace` (off: it turns about its slot); it asks for `leafEndsOnCrown`.
  // (`frame`: the stone frame's own face before the wall's; `ring`: how high over the mouth's top the bead stands.)
  face: { long: 15.7, key: 5.6, bead: 4.6, frame: 3.4, ring: 2.6, hair: 0.3, over: 21, play: 1, clear: 0.517, weight: 2 },
  // T112 gg: IT FALLS AS A THING WITH WEIGHT. Its foot swung out and down onto him in even steps and did not read as falling (the sheet critic's read, 11:03 AM). With
  // `leafKeepsFace` and `leafEndsOnCrown`, from the frame of his strike on the plate (the name `lands`) the share of its way it has gone is the
  // share of the fall's time to the power `weight` (2: from rest, as a dropped thing goes), for its foot's way forward and its way down alike:
  // every step is longer than the one before. It lands on the same frame in the same place; before his strike it is as it was.
  // T112 u (10:05 AM): ITS FOOT RIDES HIS CROWN ON EVERY FRAME. Under the leaf's blows his glass is not on the take's place: the cell drives it down the
  // table on a blow and holds it there two frames (the pose kit's `pinnedJolt`), and a leaf reckoned from the take's place hung off his crown. With
  // `leafKeepsFace` the leaf reads HIS OWN PLACE on the frame (`leafHim`: the pose kit's same reckoning, handed what the cell hands it: the leaf's
  // foot `down` balls down the Street and the rock's `push`, the cell's own figures), in its slot and out of it; out of its slot it is one stiff
  // board, the same length and lean on every frame, set on him; it no longer springs off him after a blow, and it quivers `play` pixels at most.
  // (`clear`: with the switch no point of it stands nearer his middle than this, balls: its lower edge at his glass's top line in the picture.)
  him: { down: 3.74, push: 4 },

  y: HOUSE_AT.box[1] + HOUSE_AT.box[3] - (FIREHOUSE_DECK.wall + OLD_LEAF.depth) / BALL,
  x0: HOUSE_AT.bay?.[0] ?? HOUSE_AT.box[0] + HOUSE_AT.box[2] * 0.46, x1: HOUSE_AT.bay?.[1] ?? HOUSE_AT.box[0] + HOUSE_AT.box[2]
}
/** A number from 0 to 1 that is another on every frame (`k`: which of several). */
const noise = (n: number, k: number): number => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
/** Where the leaf's foot is held by him on a frame: the share of its travel it stands raised (0: he is not under it), the pixels its foot leans forward. */
/** T112 u (switch leafKeepsFace): HIS OWN PLACE under the leaf on a frame: the pixels his glass is drawn off the take's place, across the table, down
 *  it (forward of the door's slot) and up, as the pose kit reckons them for the cell (`pinnedJolt`: the blows' jolt, the landing's give, the plate's
 *  spring, his shove), handed what the cell hands it. A pose kit without the word, or the switch off: nothing but his shove's rise. */
export const leafHim = (n: number): [number, number, number] => {
  type G = { at: V3; v: V3 }
  const jolt = (POSES as unknown as { pinnedJolt?: (n: number, glass: G, at: V3, thumps: readonly number[], opts: { from: number; struck?: number; until?: number; into?: V3; push?: number; shove?: number }) => V3 }).pinnedJolt
  if (!KIT_SWITCH.leafKeepsFace || !jolt || !has(HOUSE.lands) || !has(HOUSE.out) || !has('houseThump.1') || !has('houseThump.2')) return [0, 0, leafGive(n)]
  const slam = at(HOUSE.lands)
  const out = at(HOUSE.out)
  if (n < slam || n >= out) return [0, 0, 0]
  const land = leafLands() >= 0 ? leafLands() : slam
  const glass = (m: number): G => { const b = ballAt(m), k = (BALL * b.rate) / FPS; return { at: toWorld(b.x * BALL, b.y * BALL, b.z * BALL + BALL / 2), v: [b.vx * k, -b.vy * k, b.vz * k] } }
  const whole = has('houseKick') && n >= land && n < at('houseKick') ? Math.floor(n + 1e-6) : n
  const seen = KIT_SWITCH.leafLeansOut && n >= land
  const foot = toWorld(ballAt(n).x * BALL, (TIER_Y[2]! + LEAF.him.down) * BALL, floorZ(2) * BALL + BALL)
  const a = glass(slam).at, b = glass(slam - 2).at
  const j = jolt(whole, glass(n), foot, [at('houseThump.1'), at('houseThump.2'), out], { from: land, struck: slam, until: out, into: [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ...(seen ? { push: LEAF.him.push, ...(KIT_SWITCH.leafGives ? { shove: HOUSE.gives } : {}) } : {}) })
  return [j[0], -j[1], j[2]]
}
/** The least distance kept between any point of the leaf and his middle, pixels. */
const leafRoom = (): number => (KIT_SWITCH.leafKeepsFace ? LEAF.face.clear : LEAF.clear) * BALL
/** Where his middle is for the leaf on a frame: pixels forward of the slot's line and over the floor (`lift`: his shove's rise, for a kit that does
 *  not read his own place). */
const leafUnder = (n: number, lift: number): { d: number; high: number } => {
  const d = (ballAt(n).y - LEAF.y) * BALL
  if (!KIT_SWITCH.leafKeepsFace) return { d, high: BALL / 2 + lift }
  const j = leafHim(n)
  return { d: d + j[1], high: BALL / 2 + j[2] }
}
// The least distance from his middle (`d` pixels in front of the slot's line, `high` over the floor) to the leaf leaning out with its foot `foot`
// pixels over the sill and `lean` pixels forward, in pixels: the leaf's own section from the slot to the foot, with its thickness and its seal.
const leafNear = (d: number, high: number, foot: number, lean: number, out?: { tilt: number; long: number }): number => {
  const drop = MOUTH.h - LEAF.under - foot
  const long = out ? out.long : Math.hypot(lean, drop)
  const along = out ? [-Math.sin(out.tilt), Math.cos(out.tilt)] : [-lean / long, drop / long]
  // (T112 s: its back is its UNDERSIDE where it leans, toward him; before, the check held its thickness on its upper side.)
  const back = [-along[1]!, KIT_SWITCH.leafKeepsFace ? along[0]! : -along[0]!]
  const at = (a: number, t: number): [number, number] => [lean + along[0]! * a + back[0]! * t, foot + along[1]! * a + back[1]! * t]
  const q = [at(-LEAF.seal, -LEAF.proud), at(long, -LEAF.proud), at(long, LEAF.back), at(-LEAF.seal, LEAF.back)]
  return Math.min(...q.map((a, i) => {
    const b = q[(i + 1) % 4]!
    const vx = b[0] - a[0], vz = b[1] - a[1]
    const t = clamp(((d - a[0]) * vx + (high - a[1]) * vz) / (vx * vx + vz * vz || 1))
    return Math.hypot(d - a[0] - t * vx, high - a[1] - t * vz)
  }))
}
/** T112 s and t (switch leafKeepsFace): the leaf heaved OUT OF ITS SLOT on a frame he shoves it up `give` pixels, its foot `lean` pixels forward: the
 *  share of its travel its foot stands raised (his blow's foot raised by his rise, and no nearer his glass than `LEAF.clear`), the pixels of it that
 *  stand, the radians it leans back from upright (its upper back edge `hair` before the keystone's face), the most it may lie skewed (its high
 *  corner no more than `over` above the mouth's top, its far corner clear of the bead and of the frame's face) and the most its foot may stand
 *  raised for its upper edge to stay under `over`. */
export const leafOut = (n: number, lean: number, give: number): { raise: number; long: number; tilt: number; skew: number; most: number } => {
  const F = LEAF.face
  const { d, high } = leafUnder(n, give)
  const long = F.long
  // (One stiff board: its lean is the lean that sets its upper edge at the keystone with him on the take's place; where the cell has him further
  // down the table the board goes with him and its upper edge stands that much before the stone.)
  const run = lean - (d - (ballAt(n).y - LEAF.y) * BALL) - (OLD_LEAF.depth + F.key + F.hair)
  const tilt = Math.asin(Math.max(-1, Math.min(1, run / Math.hypot(long, LEAF.back)))) - Math.atan2(LEAF.back, long)
  const out = { tilt, long }
  // Its foot as low as it may stand: no point of the board nearer his middle than `LEAF.clear`.
  let lo = high, hi = high + BALL
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (leafNear(d, high, mid, lean, out) >= leafRoom()) hi = mid; else lo = mid }
  lo = hi
  const half = ((LEAF.x1 - LEAF.x0) * BALL) / 2
  const most = Math.max(lo, MOUTH.h + F.over - long * Math.cos(tilt) - LEAF.proud * Math.sin(tilt))
  const room = Math.max(0, most - Math.min(most, lo + HOUSE.quiver))
  const behind = lo + long * Math.cos(tilt) - LEAF.back * Math.sin(tilt) > MOUTH.h + F.ring ? F.frame : F.bead
  const skew = Math.min(Math.asin(clamp(room / (half * Math.cos(tilt)))), Math.asin(clamp((F.key - behind) / (half * Math.max(1e-6, Math.sin(tilt))))))
  return { raise: lo / OLD_LEAF.travel, long, tilt, skew, most: most / OLD_LEAF.travel }
}
/** The least raise of the leaning leaf on a frame that keeps every point of it `LEAF.clear` balls from his middle (T112 l); `lift`: pixels his
 *  glass stands over the take's place (his shove). Never under the height its foot would sit on his glass at. */
export const leafClear = (n: number, lean: number, lift = 0): number => {
  const { d, high } = leafUnder(n, lift)
  let lo = high, hi = high + 2 * BALL
  if (leafNear(d, high, lo, lean) >= leafRoom()) return lo / OLD_LEAF.travel
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (leafNear(d, high, mid, lean) >= leafRoom()) hi = mid; else lo = mid }
  return hi / OLD_LEAF.travel
}
export const leafOnHim = (n: number, lift = 0): { raise: number; lean: number } => {
  const b = ballAt(n)
  const r = BALL / 2
  if (b.x < LEAF.x0 - 0.5 || b.x > LEAF.x1 + 0.5) return { raise: 0, lean: 0 }
  const d = leafUnder(n, lift).d
  const lean = KIT_SWITCH.leafLeansOut ? Math.max(0, Math.min(LEAF.far, d + (KIT_SWITCH.leafEndsOnCrown && KIT_SWITCH.leafClears ? LEAF.crown : LEAF.ahead))) : Math.max(0, Math.min(LEAF.reach, d - LEAF.seat))
  const near = d >= 0 ? d - lean : Math.max(0, -d - LEAF.thick)
  // (`grace` pixels: brought forward to the mouth he stands a hair's breadth clear of the leaned foot, and the leaf is still on his back there, not past him.)
  if (near >= r + LEAF.grace) return { raise: 0, lean: 0 }
  const sits = (r + Math.sqrt(Math.max(0, r * r - near * near))) / OLD_LEAF.travel
  if (!KIT_SWITCH.leafClears || lean <= LEAF.reach) return { raise: Math.min(HANGS, sits), lean }
  return { raise: leafClear(n, lean, lift), lean }
}
/** The firehouse's door on a frame: how far it is raised (0 shut on the sill, 1 its whole travel up; it hangs at the old door's rest), its rattle
 *  0 to 1, radians it lies skewed, pixels its foot leans forward. */
// THE HAMMER (T127 y 4, T127 hh 1; kit switch `houseHammer`, and only on a take that names every thump of `thumps`). The hold is gone: the leaf
// comes down from his strike on the plate (the name `lands`) in `fall` frames ending on its first blow, and strikes him on each thump's own
// frame, the last the hardest. After a blow it is LIFTED for the next: it rises all the way between two blows, slow off him and at its highest
// on the frame before the blow, so the blow itself is one picture's fall; the lift is `ups` of the way from his crown to `top` (a share of its
// travel; each lift higher than the one before), and its foot swings `back` of its lean toward its slot as it rises, so each blow comes down
// AND forward onto his crown. He shoves nothing: the leaf's own give is left out. After the last blow it is lifted once more and is up while he
// is kicked out from under it, and shuts on the sill behind him. Where the take leaves frames between his strike on the plate and the fall,
// the strike throws it up to `top` first, so it is never seen hanging as at rest.
export const LEAF_KICK = { throw: 34, swing: [1, 0.55] }
export const HAMMER = { thumps: ['houseThump.1', 'houseThump.2', 'houseThump.3'], sills: ['sillBounce.1', 'sillBounce.2', 'sillBounce.3'], air: 1.5, fall: 3, top: 1.04, ups: [0.7, 1], back: 0.85 }
/** True where the leaf is the hammer: the switch on and the take naming every thump. */
export const hammering = (): boolean => KIT_SWITCH.houseHammer && has(HOUSE.lands) && has('houseKick') && HAMMER.thumps.every((name) => has(name))
/** The frame the firehouse's leaf lands on him (for the light that comes up with it and the flash where its foot meets his crown), or -1. */
export const leafLands = (): number => (has(HOUSE.leaf) ? at(HOUSE.leaf) : has(HOUSE.cue) ? at(HOUSE.cue) : has(HOUSE.lands) ? at(HOUSE.lands) + HOUSE.after : -1)
/** THE LEAF GIVES (T112 a and h, T117 C; switch leafGives): the pixels the leaf's foot is raised by his shove on a frame, so that it stays on his crown
 *  while he heaves it up between its blows and is down on him on each blow's own frame. The rise is the pose kit's own (`shoveRise`, with its switch
 *  holdShove), read by the take's names: from the leaf's landing to the last blow. A pose kit that does not know the word gives nothing. */
export const leafGive = (n: number): number => {
  const rise = (POSES as { shoveRise?: (n: number, thumps: readonly number[], opts: { from: number; until?: number; shove?: number }) => number }).shoveRise
  if (!KIT_SWITCH.leafGives || !rise || !has(HOUSE.out) || !has('houseThump.1') || !has('houseThump.2') || hammering()) return 0
  const land = leafLands()
  if (land < 0) return 0
  return rise(Math.floor(n + 1e-6), [at('houseThump.1'), at('houseThump.2'), at(HOUSE.out)], { from: land, until: at(HOUSE.out), shove: HOUSE.gives })
}
export const houseDoor = (n: number): { raise: number; rattle: number; skew: number; lean: number; long: number; tilt: number } => {
  const H = HOUSE
  let raise = HANGS
  let rattle = 0
  let skew = 0
  let lean = 0
  // Out of its slot (leafKeepsFace): the pixels of it that stand (0: it is in its slot) and the radians it leans back from upright.
  let long = 0
  let tilt = 0
  const shudder = (s: number): number => (s >= 0 && s < LONG_AGO ? Math.exp(-H.die * s) : 0)
  if (KIT_SWITCH.houseDoorShuts && has(H.lands) && has('houseKick')) {
    const land = leafLands()
    const kick = at('houseKick')
    const hammer = hammering()
    const down = hammer ? HAMMER.fall : H.down
    // The hammer raised by his strike on the plate, where the take leaves frames between that strike and the fall: up from where it hangs to
    // `top`, there on the frame its fall starts from.
    const wound = hammer && land - down > at(H.lands)
    if (wound && n >= at(H.lands) && n < land - down) raise = HANGS + (HAMMER.top - HANGS) * smooth((n - at(H.lands) + 1) / (land - down - at(H.lands) + 1))
    if (n >= land - down && n < land) {
      // Down in four frames (T48, point 6): off the head a little slower than at the end (`falls`; the film's even frame two before the landing
      // shows it plainly on its way), onto him (or onto the sill where he is not under it).
      const u = clamp((n - land + down) / down)
      const on = leafOnHim(land)
      // With weight (T112 gg), from his strike on: its way down and its foot's way forward both go by the fall's own share.
      const heavy = KIT_SWITCH.leafKeepsFace && KIT_SWITCH.leafEndsOnCrown && n >= at(H.lands)
      const high = wound ? HAMMER.top : HANGS
      raise = Math.max(leafOnHim(n).raise, high + (on.raise - high) * Math.pow(u, heavy ? LEAF.face.weight : H.falls))
      lean = on.lean * (heavy ? Math.pow(u, LEAF.face.weight) : u)
      // On its way out over him it clears his glass as it does lying on him (T112 l).
      if (KIT_SWITCH.leafClears && lean > LEAF.reach && on.raise > 0) raise = Math.max(raise, leafClear(n, lean))
    } else if (n >= land) {
      // From its landing the leaf is taken on the whole frame: each picture shows the leaf whole in one place (a leaf caught at two places inside
      // one picture read as doubled lines along its planks: the sheet critic, 3:11 AM).
      n = Math.floor(n + 1e-6)
      const give = hammer ? 0 : leafOnHim(n).raise > 0 ? (KIT_SWITCH.leafKeepsFace ? leafHim(n)[2] : leafGive(n)) : 0
      // At his rim (leafClears) the leaf lies along his crown wherever his shove has it; else its foot is raised by his rise after all else.
      const rides = KIT_SWITCH.leafClears && give > 0
      let on = leafOnHim(n, rides ? give : 0)
      const held = on.raise > 0
      // Heaved out of its slot while he shoves (T112 s and t); on a blow's own frame he gives nothing and it is in its slot.
      const out = rides && held && KIT_SWITCH.leafKeepsFace && KIT_SWITCH.leafEndsOnCrown && on.lean > LEAF.reach ? leafOut(n, on.lean, give) : null
      if (out) { on = { raise: out.raise, lean: on.lean }; long = out.long; tilt = out.tilt }
      raise = on.raise
      lean = on.lean
      rattle = H.tremble * (0.4 + 0.6 * scatter(n))
      // The blows: the landing, each thump (the leaf lifts and hammers down on him, harder each time), the last and hardest (the take's name
      // `out`, the frame before the kick; the kick itself where the take has no such name), and the sill behind him on the kick.
      // The hammer's blows are the thumps themselves, none lifted by the old small lift: its own lift is laid after them.
      const thumps = hammer ? HAMMER.thumps.map((name) => at(name)) : []
      const last = hammer ? thumps[thumps.length - 1]! : has(H.out) ? at(H.out) : kick
      const blows: [number, number, boolean][] = hammer && thumps[0]! <= land ? [] : [[land, 1, false]]
      if (hammer) thumps.forEach((frame, i) => blows.push([frame, i === thumps.length - 1 ? H.last : H.rise[i] ?? 1, false]))
      else {
        ;['houseThump.1', 'houseThump.2'].forEach((name, i) => { if (has(name) && at(name) < last) blows.push([at(name), H.rise[i] ?? 1, true]) })
        blows.push([last, H.last, true])
      }
      if (last < kick) blows.push([kick, 1, false])
      // While he shoves the leaf up (leafGives) the lift is HIS: the leaf's own lift before a blow is left out, and its foot rides his crown.
      for (const [frame, strong, lifted] of blows) {
        const t = Math.round(n - frame)
        // The lift before a blow, only while it lies on him.
        if (lifted && t < 0 && t >= -H.lifts.length && held && give === 0) raise += ((H.lift * strong) / OLD_LEAF.travel) * H.lifts[H.lifts.length + t]!
        if (t < 0) continue
        // The blow, in its own picture and the next: on him the leaf springs back off his glass; on the sill it bounces. The latest blow alone.
        raise = on.raise + (t > 0 && t < H.jump.length ? (held ? H.spring : H.thump) * strong * H.jump[t]! : 0)
        if (t < H.bulge.length) rattle = Math.max(H.tremble * 0.4, Math.min(1, strong) * H.bulge[t]!)
      }
      // On him it lies skewed, the SAME way after every blow and deeper with each (`deeper`), and more on a blow's own frame: a blow drives its
      // low side down past where it stood, in that one picture (T59 a: each thump is a small thump 2). It NEVER RESTS between blows and no two
      // pictures of the hold are alike (T59 b): it quivers on him, `quiver` pixels up and down and a share `sway` of its skew, another amount
      // on every frame.
      if (held) {
        const done = blows.filter(([frame]) => n >= frame).length
        const hit = blows.some(([frame]) => Math.round(n - frame) === 0)
        const lies = -H.skew * (1 + H.deeper * (done - 1))
        skew = lies * (hit ? H.jolt : 1 + H.sway * (2 * noise(n, 1) - 1))
        if (!hit && n < kick) raise += (H.quiver / OLD_LEAF.travel) * (0.35 + 0.65 * noise(n, 2))
        if (out) { skew = Math.sign(skew) * Math.min(Math.abs(skew), out.skew); raise = Math.min(raise, out.most) }
        // Its foot rides his crown up to the last blow (T112 u): no spring off him, a quiver of `play` at most.
        if (KIT_SWITCH.leafKeepsFace && KIT_SWITCH.leafEndsOnCrown && n < last) raise = Math.min(raise, on.raise + LEAF.face.play / OLD_LEAF.travel)
      }
      if (!rides) raise += give / OLD_LEAF.travel
      // The hammer lifted between two of its blows.
      const next = thumps.findIndex((frame) => frame > n)
      if (hammer && held && next > 0 && n > thumps[next - 1]!) {
        const gap = thumps[next]! - thumps[next - 1]!
        const up = smooth(gap > 1 ? (n - thumps[next - 1]!) / (gap - 1) : 1)
        const most = on.raise + (HAMMER.top - on.raise) * (HAMMER.ups[next - 1] ?? 1)
        raise = on.raise + (most - on.raise) * up
        lean = on.lean * (1 - HAMMER.back * up)
        skew *= 1 - up
      }
      // After its last blow it is lifted once more, as between two blows: at its highest on the frame before the kick and held there while he
      // is under it, so the kick throws him out from under a raised hammer; behind him it comes down on the sill as before.
      if (hammer && held && n > last) {
        const up = smooth((n - last) / Math.max(1, kick - last - 1))
        raise = on.raise + (HAMMER.top - on.raise) * up
        lean = on.lean * (1 - HAMMER.back * up)
        skew *= 1 - up
      }
      if (n >= kick && !has('houseDoors')) {
        // Shut behind him; with no later banging open in the take it goes back to where it hangs.
        const s = secondsSince('houseKick', n)
        if (s >= H.flung) { raise = Math.max(raise, HANGS * smooth((s - H.flung) / H.back)); rattle = 0 }
      }
    }
  }
  const shut = raise
  if (has('houseDoors') && n >= at('houseDoors')) {
    // The doors bang open once: the leaf is flung right up, rattles, and comes back to where it hangs.
    const s = secondsSince('houseDoors', n)
    skew = 0
    lean = 0
    long = 0
    if (s < H.flung) { raise = 1 + H.bounce * Math.exp(-H.die * s) * Math.cos(H.beat * s); rattle = shudder(s) }
    else { raise = 1 + (HANGS - 1) * smooth((s - H.flung) / H.back); rattle = 0 }
  }
  if (KIT_SWITCH.houseDoorOpens && has('houseDoors')) {
    // On its way up: the frames up to the bang's own, counted back from it, no earlier than the alarm.
    const back = Math.round(at('houseDoors') - n)
    const first = has(H.alarm) ? Math.min(at(H.alarm), at('houseDoors')) : at('houseDoors')
    if (back >= 0 && back < H.opens.length && n >= first) {
      raise = Math.max(Math.min(shut, HANGS), H.opens[back]!)
      skew = 0
      lean = 0
      long = 0
      rattle = Math.max(rattle, H.tremble)
    }
  }
  // THE HAMMER ON A TAKE WHOSE THUMPS DRIVE HIM ONTO THE SILL (T129 k, T129 s; under houseHammer): where the take names a bounce on the sill
  // after each thump (`sills`), the leaf stays upright in its slot and FOLLOWS HIM DOWN: from his crown on the thump's frame it comes down onto
  // the sill by the bounce's frame, and lifts as he springs, up to `top` on the frame before the next thump (before the kick after the last),
  // never lower than his glass stands in the slot's plane.
  if (hammering() && HAMMER.sills.every((name) => has(name))) {
    const f = Math.floor(n + 1e-6)
    const thumps = HAMMER.thumps.map((name) => at(name))
    const kick = at('houseKick')
    for (let k = 0; k < thumps.length; k++) {
      const t = thumps[k]!
      const b = at(HAMMER.sills[k]!)
      const next = k + 1 < thumps.length ? thumps[k + 1]! : kick
      if (f <= t || f >= next || b <= t || b >= next) continue
      const on = houseDoor(t).raise
      const down = f <= b ? on * (1 - smooth((f - t) / (b - t))) : HAMMER.top * (KIT_SWITCH.leafRiseEven ? Math.min(1, (f - b) / Math.max(1, next - 1 - b)) : smooth((f - b) / Math.max(1, next - 1 - b)))
      // His glass in the slot's plane: how high it stands there (nothing where he is clear of the leaf's thickness).
      const off = Math.max(0, Math.abs((ballAt(f).y - (HOUSE_AT.box[1] + HOUSE_AT.box[3])) * BALL + LEAF.slot) - LEAF.back - LEAF.thick)
      const his = off < BALL / 2 ? (BALL / 2 + Math.sqrt((BALL / 2) ** 2 - off * off) + HAMMER.air) / OLD_LEAF.travel : 0
      raise = Math.max(down, his)
      skew = 0
      lean = 0
      long = 0
      tilt = 0
    }
  }
  // THE SLAM HAS ITS STRIKER (T131 ai 7; switch slamLeaf, under the hammer): on the frame he strikes the plate in the bay (the name `lands`)
  // the leaf comes down onto his crown in that one picture, from where it hangs, and rattles; from the frame after it is lifted, slow off him,
  // to `top` on the frame before the first thump, its foot swinging `back` of its lean toward its slot, never lower than his glass stands
  // under it. So the first thump is one picture's fall, as the others are.
  if (KIT_SWITCH.slamLeaf && hammering()) {
    const f = Math.floor(n + 1e-6)
    const slam = at(HOUSE.lands)
    const first = at(HAMMER.thumps[0]!)
    if (f >= slam && f < first) {
      const on = leafOnHim(slam)
      if (on.raise > 0) {
        const u = first - 1 > slam ? smooth((f - slam) / (first - 1 - slam)) : 0
        lean = on.lean * (1 - HAMMER.back * u)
        raise = on.raise + (HAMMER.top - on.raise) * u
        if (KIT_SWITCH.leafClears && leafOnHim(f).raise > 0) raise = Math.max(raise, leafClear(f, lean))
        skew = 0
        long = 0
        tilt = 0
        rattle = f < slam + 1 ? 1 : Math.max(0, 1 - (f - slam) / 3)
      }
    }
  }
  // THE LEAF ALONE KICKS HIM OUT (T130 e, the trial's second way; switch leafKicks, under the hammer): no new part. From its full height on the
  // frame before the kick the leaf comes down onto his crown on the kick's own frame and lies there while he stands; on the first frames he
  // moves its foot swings out after him (`throw` pixels by the shares `swing`), then it is the hammer's again.
  if (KIT_SWITCH.leafKicks && hammering()) {
    const f = Math.floor(n + 1e-6)
    const kick = at('houseKick')
    let goes = kick + 1
    while (goes < kick + 12 && Math.hypot(ballAt(goes).x - ballAt(kick).x, ballAt(goes).y - ballAt(kick).y) < 1e-4) goes++
    if (f >= kick && f < goes + LEAF_KICK.swing.length) {
      const on = leafOnHim(kick)
      if (on.raise > 0) {
        lean = on.lean + (f < goes ? 0 : LEAF_KICK.throw * LEAF_KICK.swing[f - goes]!)
        raise = on.raise
        if (KIT_SWITCH.leafClears && leafOnHim(f).raise > 0) raise = Math.max(raise, leafClear(f, lean))
        skew = 0
        long = 0
        tilt = 0
        if (f < goes) rattle = Math.max(rattle, 1)
      }
    }
  }
  return { raise, rattle, skew, lean, long, tilt }
}
// THE FIREHOUSE'S EJECT PLATE (T128 t 1, made again to T130 az 1; switch houseEject). A steel plate on a ram out of the bay's back wall, as a
// kick-out has: a dark face in a bright steel frame, a slab with an edge, low in the mouth so that the leaf passes over it. It is no part of
// the house at rest and lies back in the dark: it is not drawn before `lead` frames before the kick (`out`). On the kick's own frame it stands
// out at his back with its face on his glass, and so through his stand; on the first frame he moves it shoots `throw` pixels further and holds
// there `hold` frames, then goes back over `back` frames and is not drawn again. On no frame does its face stand in his glass.
// Where the leaf's foot is down over the plate's top, the plate is back behind the leaf's slot (`room` pixels behind it).
export const EJECT = { out: 'houseKick', lead: 1, throw: 40, hold: 2, back: 2, deep: 0.55, half: 51, low: 3, high: 99, thick: 14, frame: 7, ram: 7, room: 4, name: 'eject' }
/** Pixels the eject plate's face stands inside the firehouse's wall line on a frame (less than 0: out of the mouth); nothing while it is not drawn. */
export const houseEject = (n: number): number | undefined => {
  if (!KIT_SWITCH.houseEject || !has(EJECT.out)) return undefined
  const f = Math.floor(n + 1e-6)
  const kick = at(EJECT.out)
  if (f < kick - EJECT.lead) return undefined
  const front = HOUSE_AT.box[1] + HOUSE_AT.box[3]
  const wall = (HOUSE_AT.bay?.[2] ?? EJECT.deep) * BALL - EJECT.thick
  const mid = (LEAF.x0 + LEAF.x1) / 2
  // His far rim, pixels inside the wall line, and whether he stands before the plate.
  const rim = (m: number): number => (front - (ballAt(m).y - 0.5)) * BALL
  const before = (m: number): boolean => Math.abs(ballAt(m).x - mid) < EJECT.half / BALL + 0.5
  const clear = (v: number): number => (before(f) ? Math.max(v, rim(f)) : v)
  // Where the leaf's foot is down over the plate's top the plate is back behind the leaf's slot: the leaf never comes down through it.
  const under = (v: number): number => (houseDoor(f).raise * OLD_LEAF.travel < EJECT.high + EJECT.room ? Math.max(v, Math.min(wall, LEAF.slot + EJECT.room)) : v)
  const struck = Math.min(wall, rim(kick))
  // Coming: from the wall to his rim over the frames before the kick.
  if (f < kick) return under(clear(wall + (struck - wall) * ((f - kick + EJECT.lead + 1) / (EJECT.lead + 1))))
  // The first frame he moves after the kick.
  let goes = kick + 1
  while (goes < kick + 12 && Math.hypot(ballAt(goes).x - ballAt(kick).x, ballAt(goes).y - ballAt(kick).y) < 1e-4) goes++
  if (f < goes) return under(struck)
  const shot = struck - EJECT.throw
  if (f < goes + EJECT.hold) return under(clear(shot))
  const u = (f - goes - EJECT.hold + 1) / EJECT.back
  return u >= 1 ? undefined : under(clear(shot + (wall - shot) * smooth(u)))
}
const leaves = new WeakMap<THREE.Object3D, { leaf: THREE.Object3D; y: number; z: number; more: THREE.Object3D[]; eject?: THREE.Object3D; ram?: THREE.Object3D }>()
const oldHouse = STREET[HOUSE.old]!
const house: PartMaker = {
  key: (s, ctx) => { const k = oldHouse.key(s, ctx); return k ? `leaf-1|${k}` : k },
  make(s, ctx) {
    const o = oldHouse.make(s, ctx)
    const leaf = o.children.find((c) => c.name.startsWith('street.firehouse.door')) as THREE.Mesh
    const more: THREE.Object3D[] = []
    for (let j = 1; j < HOUSE.sections; j++) {
      const section = new THREE.Mesh(leaf.geometry, leaf.material)
      section.name = `${HOUSE.part}.section.${j}`
      section.position.z = j * OLD_LEAF.h
      section.castShadow = leaf.castShadow
      section.receiveShadow = leaf.receiveShadow
      leaf.add(section)
      more.push(section)
    }
    // The eject plate and its ram: made with the part, never seen unless its switch is on and its frames are.
    const plate = new THREE.Group()
    plate.name = `${HOUSE.part}.${EJECT.name}`
    const steel = metalOf(zoneOf(s))
    const P = new Geo()
    // The slab, its face a dark panel, and round the face a raised frame of bright steel: four bars, so the plate reads by its edge.
    const E = EJECT
    // (The hardware's dark finish is part metal and mirrors the lit board: the face is of the matt finish, so that it stays dark in the mouth.)
    P.f(FIN.dark).box(-E.half, E.half, 0, E.thick, E.low, E.high, shade(TONE.steel, 0.3), { bevel: 1.2 })
    P.f(FIN.rubber).box(-E.half + E.frame, E.half - E.frame, -0.4, 0, E.low + E.frame, E.high - E.frame, TONE.pocket)
    for (const [x0, x1, z0, z1] of [[-E.half, E.half, E.low, E.low + E.frame], [-E.half, E.half, E.high - E.frame, E.high], [-E.half, -E.half + E.frame, E.low + E.frame, E.high - E.frame], [E.half - E.frame, E.half, E.low + E.frame, E.high - E.frame]] as [number, number, number, number][]) {
      P.f(FIN.chrome).box(x0, x1, -2, 0, z0, z1, TONE.chrome, { bevel: 0.8 })
    }
    plate.add(meshOf(P, steel, `${HOUSE.part}.${EJECT.name}.plate`, { cast: true }))
    const R = new Geo()
    R.f(FIN.zinc).box(-EJECT.ram, EJECT.ram, 0, 1, (EJECT.low + EJECT.high) / 2 - EJECT.ram, (EJECT.low + EJECT.high) / 2 + EJECT.ram, shade(TONE.steel, 0.45))
    const ram = meshOf(R, steel, `${HOUSE.part}.${EJECT.name}.ram`, { cast: true })
    ram.position.y = EJECT.thick
    plate.add(ram)
    plate.position.set(leaf.position.x, leaf.position.y, leaf.position.z)
    plate.visible = false
    o.add(plate)
    leaves.set(o, { leaf, y: leaf.position.y, z: leaf.position.z, more, eject: plate, ram })
    return o
  },
  pose(o, s, ctx) {
    oldHouse.pose?.(o, s, ctx)
    const w = leaves.get(o)
    if (!w) return
    const [raise = HANGS, bow = 0, skew = 0, lean = 0, off = 0, tilt = 0, eject] = s.v ?? []
    if (w.eject && w.ram) {
      w.eject.visible = eject !== undefined
      if (eject !== undefined) {
        // The leaf's slot lies `LEAF.slot` pixels inside the wall line; the plate's face `eject` pixels inside it; the ram ends in the back wall.
        w.eject.position.y = w.y - LEAF.slot + eject
        w.ram.scale.y = Math.max(1, (HOUSE_AT.bay?.[2] ?? EJECT.deep) * BALL - eject - EJECT.thick)
      }
    }
    w.leaf.position.z = w.z + raise * OLD_LEAF.travel
    w.leaf.rotation.y = skew
    // The leaf buckles INWARD, into the bay, as it hammers: its middle sections most. Its foot leans forward on its seal, its head staying in the
    // slot. NOTHING PASSES THROUGH A SOLID: no section ever stands forward of the front wall's own face (`LEAF.reach` pixels in front of the leaf).
    w.leaf.rotation.x = 0
    w.leaf.scale.z = 1
    w.more.forEach((section) => { section.scale.z = 1 })
    if (lean > LEAF.reach) {
      // LEANING OUT OF THE MOUTH (T91 E): one straight leaf from its slot under the stone head to its foot on him. Its sections lie along that
      // line from the foot up; the one that meets the slot is cut to end there, and none stands past it: nothing of it is inside the stone.
      const foot = raise * OLD_LEAF.travel
      // (At his rim the foot may stand higher than the slot: the leaf then rises toward its foot; before, it lay level at the most.)
      const drop = KIT_SWITCH.leafClears ? MOUTH.h - LEAF.under - foot : Math.max(0, MOUTH.h - LEAF.under - foot)
      // (Out of its slot, T112 s and t: `off` pixels of it stand on the same foot, leaning back `tilt` from upright against the stone head's face.)
      const long = off > 0 ? off : Math.hypot(lean, drop)
      w.leaf.position.y = w.y - lean
      w.leaf.rotation.x = off > 0 ? -tilt : -Math.atan2(lean, drop)
      w.leaf.scale.z = Math.min(1, long / OLD_LEAF.h)
      w.more.forEach((section, j) => {
        const from = (j + 1) * OLD_LEAF.h
        section.position.y = bow * ((HOUSE.shares[j + 1] ?? 0) - (HOUSE.shares[0] ?? 0)) * 0.3
        section.visible = from < long - 0.5
        section.scale.z = Math.min(1, Math.max(0.02, (long - from) / OLD_LEAF.h))
      })
      return
    }
    const out = (j: number): number => Math.min(LEAF.reach, lean * (1 - j / (HOUSE.sections - 1)) - bow * (HOUSE.shares[j] ?? 0))
    w.leaf.position.y = w.y - out(0)
    w.more.forEach((section, j) => { section.position.y = out(0) - out(j + 1) })
    // A section is drawn only while it stands in the mouth, under the stone head.
    w.more.forEach((section, j) => { section.visible = w.leaf.position.z - w.z + (j + 1) * OLD_LEAF.h < MOUTH.h })
  },
  drop: (o) => oldHouse.drop?.(o)
}

/** Student Loans rocking at his blow, radians (a dying swing). */
export const LOANS = { lean: 4 * DEG, fade: 9, swing: 38 }
/** STRUCK by T34 b (3:09 AM): Student Loans does not move; nothing reads this to move it. Kept as a number for whoever asked by name. */
export const loansRock = (n: number): number => {
  const s = ago('loansBlow', n)
  return s >= LONG_AGO ? 0 : LOANS.lean * Math.exp(-LOANS.fade * s) * Math.cos(LOANS.swing * s)
}

// ---- sequence 4 (STAND-INS) -------------------------------------------------------------------------------------------------------------------------
/** The firehouse's doors banging open, once: 0 shut to 1 open. */
export const HOUSE_DOORS = { seconds: 0.1 }
export const houseDoors = (n: number): number => (has('houseDoors') ? smooth(Math.max(0, secondsSince('houseDoors', n)) / HOUSE_DOORS.seconds) : 0)
/** The place of cold steel ball k (1 to 3), in balls, or null where it is not on the table. The take's tracks steel.1 to steel.3 when span 4 stands. */
export const steelAt = (k: number, n: number): { x: number; y: number; z: number } | null => {
  const name = `steel.${k}`
  if (!(`${name}.x` in take.tracks) || !has(`steelOut.${k}`) || !has(`steelDrain.${k}`)) return null
  if (n < at(`steelOut.${k}`) || n >= at(`steelDrain.${k}`)) return null
  return { x: trackAt(`${name}.x`, n), y: trackAt(`${name}.y`, n), z: `${name}.z` in take.tracks ? trackAt(`${name}.z`, n) : floorZ(2) + 0.5 }
}

// ---- sequence 5 (STAND-INS) and THE FOUR THINGS THAT BREAK OR BURN -----------------------------------------------------------------------------------
/** The wire's end sprung up at the smash, balls (a dying swing). */
export const WIRE_END = { up: 0.6, fade: 6, swing: 44 }
export const wireEnd = (n: number): number => {
  const s = ago('coilSmash', n)
  return s >= LONG_AGO ? 0 : WIRE_END.up * (1 - Math.exp(-WIRE_END.fade * s) * Math.cos(WIRE_END.swing * s))
}
// Each is an event behind its own switch: seconds since it, or -1 while the approved look stands whole (before the event, or with its switch off).
const broken = (on: boolean, name: string, n: number): number => (on && has(name) && n >= at(name) ? secondsSince(name, n) : -1)
/** The coil's glass lip breaking (switch breakCoilLip). */
export const coilLipBroken = (n: number): number => broken(SWITCH.breakCoilLip, 'coilSmash', n)
/** The revolving door torn off its post (switch breakDoor). */
export const doorTorn = (n: number): number => broken(SWITCH.breakDoor, 'doorTorn', n)
/** HQ's doors blown in (switch breakHqDoors). */
export const hqDoorsIn = (n: number): number => broken(SWITCH.breakHqDoors, 'hqDoorsIn', n)
/** The sign You're Fired on fire (switch burnSign; its flames are the effects helper's). */
export const signBurning = (n: number): number => broken(SWITCH.burnSign, 'signHit', n)

// ---- the state and the drawing ----------------------------------------------------------------------------------------------------------------------
export interface PartsAt {
  // The plunger, 0 to 1 drawn.
  pull: number
  // Degrees of each flipper, index as table.flippers.
  flippers: number[]
  // The revolving door: radians turned since it stood; radians of arc each wing is smeared over; where the smear's ribs lie, 0 to 1.
  door: number
  smear: number
  scatter: number
  // Turns a second the door turns at, before the win's front view of it (absent or 0: none; the win's door is drawn as it was).
  pace?: number
  // While he is carried round in the door and it is drawn as clear glass: radians it has turned since the whole frame (absent: the sweep, as before).
  carried?: number
  // A wing of the revolving door that stands between him and the lens is drawn in thin glass on this frame (absent: every wing as before).
  thin?: boolean
  // The firehouse's door: how far it is raised (0 shut, 1 its whole travel), the pixels its middle buckles into the bay, the radians it lies skewed, the
  // pixels its foot leans forward (the last two absent: none).
  // Out of its slot: the pixels of it that stand and the radians it leans back from upright (absent or 0: it is in its slot).
  house: { raise: number; bow: number; skew?: number; lean?: number; long?: number; tilt?: number; eject?: number }
  // Where he is from the revolving door's middle, balls; seconds since the door was torn off, or -1; radians HQ's leaves stand open.
  ball: [number, number]
  torn: number
  // The revolving door's four wings torn away: seconds since each went (-1: held), then the door's turn as each went; the door seen from the front.
  wings?: number[]
  // The door's marks (absent: none): the marked wing, its turn out of square, tip, droop and swing (radians), seconds since the cap flew or -1,
  // 1 once the wing has gone.
  wear?: number[]
  // The drop plates that are down, by their names in the layout (absent: none).
  down?: string[]
  // The beach broken (absent: whole): see beachBroken.
  beach?: number[]
  front?: boolean
  hq: number
  // HQ's panes blown out (absent: whole): seconds since, then his middle on each half frame of his way out (x, y, height, balls).
  glass?: number[]
  // How many glass floors of his column of HQ's front are broken out, from the lowest (absent or 0: none).
  column?: number
  // Seconds since each floor's room behind the column broke away (-1: it stands; absent: the rooms stand).
  rooms?: number[]
  // Seconds since each floor of the column went (-1: it stands; absent: none): its rails and transoms fly from then.
  bars?: number[]
  // Radians the door had turned when it met HQ's shut doors (only with the doors left shut; absent: as `door`).
  lie?: number
  // The drop plate he runs into, shuddering: the layout's index of the target and the share of its lean (absent: none).
  plate?: [number, number]
  // Whole frames since the blow that knocks the last letter off the firehouse's sign (absent: before it, or no such blow: the sign stands whole).
  letter?: number
  // The share of its kick the Office drain's ramp stands snapped up at (absent or 0: as it stands).
  ramp?: number
  // The drain pipe's wall swollen where he strikes it: the share of its swell, his place there and the way he was going (page pixels).
  pipe?: number[]
  // A Corporate slingshot's slab kicking him: the slingshot's place in the layout's list, the share of its kick, the way it kicks (page, a unit).
  wedge?: number[]
  // A Street slingshot's rubber out at him: the slingshot's place in the layout's list, the share it stands out, his middle (table balls) and his
  // height over the floor (balls).
  rubber?: number[]
  // Seconds since a thing of the layout was last struck, by the old table's own key; absent: long ago.
  since: Record<string, number>
  // The cold steel balls on the table.
  steel: { x: number; y: number; z: number }[]
}
/** What the lights kit hands in: general lighting of Corporate, the Office and the Street, 0 to 1; the website's own light, 0 to 1. */
export interface TableLight { levels: [number, number, number]; website: number; /** The flash of the table's lamps on the frame, 0 at rest (the light kit's own number, handed in by the caller): the steel ball's glint flares by it. */ flash?: number }
export const DAY: TableLight = { levels: [1, 1, 1], website: 1 }

const fromDoor = (n: number): [number, number] => { const b = ballAt(n); return [b.x - DOOR_AT[0], b.y - DOOR_AT[1]] }
const houseLeaf = (n: number): PartsAt['house'] => {
  const d = houseDoor(n)
  return { raise: d.raise, bow: HOUSE.bow * d.rattle, skew: d.skew, lean: d.lean, long: d.long, tilt: d.tilt, eject: houseEject(n) }
}
// THE STREET'S SLINGSHOTS JOLT (T48, point 1: the crack has its cause seen; switch slingJolt). The old slingshot's plate lifts 2.4 pixels on a blow,
// which no view of the scene shows. Struck in the scene, the plate leaps and is shoved the way it kicks, on the blow's own frame and the next
// (T48, point 6), and settles. The plate at rest is the old plate, untouched; the lamp under it is the lights kit's and the flash the effects'.
export const JOLT = { part: 'pinball-road-signs', old: 'model-road-signs', up: 18, out: 12, die: 14, beat: 40, seconds: 0.5 }
/** The share of its leap a struck plate stands at, the seconds since its blow. */
const leap = (t: number): number => (t >= 0 && t < JOLT.seconds ? Math.exp(-JOLT.die * t) * Math.abs(Math.cos(JOLT.beat * t)) : 0)
/** Pixels a slingshot's plate stands lifted over its rest on a frame (0 for any but the Street's, and with the switch off): for a light laid on it. */
export const slingLift = (id: string, n: number): number => (KIT_SWITCH.slingJolt && id.startsWith('street.sling.') ? JOLT.up * leap(struckSince(id, n)) : 0)
const oldSigns = STREET[JOLT.old]!
const jolted: PartMaker = {
  key: (s, ctx) => { const k = oldSigns.key(s, ctx); return k ? `jolt-1|${k}` : k },
  make: (s, ctx) => oldSigns.make(s, ctx),
  pose(o, s, ctx) {
    oldSigns.pose?.(o, s, ctx)
    const [left = LONG_AGO, right = LONG_AGO] = s.v ?? []
    for (const plate of o.children) {
      const side = plate.userData.side as string
      const t = side === 'left' ? left : right
      const live = leap(t)
      plate.position.z += JOLT.up * live
      plate.position.x = JOLT.out * live * (side === 'left' ? 1 : -1)
    }
  },
  drop: (o) => oldSigns.drop?.(o)
}
// THE STUDENT LOANS PLATE SHUDDERS AND STANDS (T59 f, 4:13 AM; switch plateShudder). On the take's name `name` he runs into a drop plate of the
// Street (the one his glass touches there, found from his place: no plate is named here); it is what stops him. The plate rocks back under the
// blow on the name's frame and the three after (`shares` of `lean`, dying, T48 point 6) and STANDS: it does not fall, and it is not moved at rest.
export const SHUDDER = { part: 'pinball-targets', old: 'targets', name: 'houseSlam', lean: 9 * DEG, shares: [1, 0.55, -0.3, 0.12], reach: 0.08 }
/** The drop plate he strikes on `name` (the layout's index of the target, -1: none) and the share of its lean on a frame. */
export const plateShudder = (n: number): [number, number] | undefined => {
  if (!KIT_SWITCH.plateShudder || !has(SHUDDER.name)) return undefined
  const f = Math.floor(n - at(SHUDDER.name) + 1e-6)
  if (f < 0 || f >= SHUDDER.shares.length) return undefined
  const b = ballAt(at(SHUDDER.name))
  let best = -1
  let near = 0.5 + SHUDDER.reach
  for (const t of table.targets) {
    if (t.kind !== 'drop' || t.tier !== 2) continue
    const dx = Math.max(t.box[0] - b.x, 0, b.x - t.box[0] - t.box[2])
    const dy = Math.max(t.box[1] - b.y, 0, b.y - t.box[1] - t.box[3])
    const d = Math.hypot(dx, dy)
    if (d < near) { near = d; best = t.index }
  }
  return best < 0 ? undefined : [best, SHUDDER.shares[f]!]
}
const oldTargets = PLAY[SHUDDER.old]!
const rock = { at: new THREE.Matrix4(), turn: new THREE.Matrix4() }
const shuddering: PartMaker = {
  key: (s, ctx) => { const k = oldTargets.key(s, ctx); return k ? `shudder-1|${k}` : k },
  make: (s, ctx) => oldTargets.make(s, ctx),
  pose(o, s, ctx) {
    oldTargets.pose?.(o, s, ctx)
    const [index = -1, share = 0] = s.v ?? []
    const built = o.userData.built as { plates: { mesh: THREE.InstancedMesh; bank: { list: { index: number; n: [number, number] }[] }; at: [number, number][] }[] } | undefined
    for (const p of built?.plates ?? []) {
      p.bank.list.forEach((t, i) => {
        if (t.index !== index) return
        // The plate rocks about its foot, its top going back, away from the face he struck.
        p.mesh.setMatrixAt(i, rock.at.makeTranslation(p.at[i]![0], p.at[i]![1], 0).multiply(rock.turn.makeRotationY(-SHUDDER.lean * share * t.n[0])))
        p.mesh.instanceMatrix.needsUpdate = true
      })
    }
  },
  drop: (o) => oldTargets.drop?.(o)
}
// THE RAMP'S SNAP (T60 E, T69 h, T73 a; switch rampSnap). On the take's name `name` the Office drain's ramp (the channel `rail` in the Street's top
// wall, which he runs up) SNAPS UP UNDER HIM AND THROWS HIM: its whole face, hinged at its foot, kicks its lip up off the Office's floor on the
// name's frame and stands there, dying, on the three after (`shares` of `lift`, T48 point 6). On those frames only, a part of the scene
// (pinball-ramp) stands in for the old hardware, made by the old hardware's own maker: in it the channel is laid again as the old model lays it
// (its dark floor, its two runners, its side walls: the old model's numbers) on a hinge, and the old channel's faces are left out of its own copy
// of the metal, so no bed stands under the kicked one. The old hardware is not touched: the ramp at rest is the old one. With no such name in the take nothing is laid. (The scene's
// switch is wiring's rampSnap; the kit's own stands beside it.)
export const RAMP = { part: 'pinball-ramp', old: 'table-hardware', zone: 'street', rail: 'chute.office', name: 'rampThrow', lift: 26 * DEG, shares: [1, 0.72, 0.38, 0.14], wide: 0.56, wall: 15, thick: 5 }
/** The share of its kick the ramp's bed stands at on a frame (0: the ramp as it stands). */
export const rampSnap = (n: number): number => {
  if (!KIT_SWITCH.rampSnap || !SWITCH.rampSnap || !has(RAMP.name)) return 0
  const f = Math.floor(n - at(RAMP.name) + 1e-6)
  return f < 0 || f >= RAMP.shares.length ? 0 : RAMP.shares[f]!
}
// THE DRAIN PIPE'S WALL SWELLS WHERE HE STRIKES IT (T127 oo 2; switch pipeBulge). On the take's name `name` he runs into the wall of the pipe's
// bend: between the two collars that hold that stretch the wall swells `out` pixels THE WAY HE WAS GOING (his way `back` frames before the name),
// most on the side he strikes and nothing at the collars; it is out in the name's one frame and comes back with one small swing past its rest
// (`shares`), and is at rest before the scene's last frame. The part stands in for the old loader on those frames only, built by the old loader's
// own maker; the swell is laid in the pose on a copy of the clear tube's own points, so the old tube is never touched.
export const BULGE = { part: 'pinball-pipe', old: 'loader', name: 'pipeTurn2', zone: 'last', tube: 'loader.drain.last', metal: 'loader.metal.last', out: 24, shares: [1, 0.45, -0.2, -0.06], back: 3, collar: 1.5, clear: 6, least: 30, wide: 1.4 }
/** The pipe's swell on a frame: its share, his place on the name's frame and his way before it (page pixels, a unit); nothing while it rests. */
export const pipeBulge = (n: number): number[] | undefined => {
  if (!KIT_SWITCH.pipeBulge || !has(BULGE.name)) return undefined
  const t = Math.floor(n + 1e-6) - at(BULGE.name)
  const share = t >= 0 && (!has('out') || n < at('out')) ? BULGE.shares[t] ?? 0 : 0
  if (!share) return undefined
  const here = ballAt(at(BULGE.name))
  const a = ballAt(at(BULGE.name) - BULGE.back - 1)
  const b = ballAt(at(BULGE.name) - BULGE.back)
  const far = Math.hypot(b.x - a.x, b.y - a.y) || 1
  return [share, here.x * BALL, here.y * BALL, (b.x - a.x) / far, (b.y - a.y) / far]
}
const oldLoader = FRAME[BULGE.old]!
interface Swell { key: string; mesh: THREE.Mesh | null; index: number[]; weight: number[]; rest: number[]; way: [number, number]; at: number }
const swollen = (o: THREE.Object3D, s: Shape): void => {
  const z = zoneOf(s)
  if (s.kind !== 'anchor' || z.id !== BULGE.zone) return
  const [share = 0, px = 0, py = 0, dx = 0, dy = 0] = s.v ?? []
  const key = [px, py, dx, dy].map((v) => v.toFixed(3)).join(' ')
  let k = o.userData.swell as Swell | undefined
  if (!k || k.key !== key) {
    const found = o.getObjectByName(BULGE.tube)
    k = { key, mesh: found instanceof THREE.Mesh ? found : null, index: [], weight: [], rest: [], way: [dx, -dy], at: 0 }
    o.userData.swell = k
    if (k.mesh) {
      // The pipe's middle line in the zone's frame, and a point's place by it: how far along, how far off, and the way off it.
      const way = tubeLine(true).map((p) => local(z, p[0], p[1], p[2]) as V3)
      const run: number[] = [0]
      for (let i = 1; i < way.length; i++) run.push(run[i - 1]! + Math.hypot(way[i]![0] - way[i - 1]![0], way[i]![1] - way[i - 1]![1], way[i]![2] - way[i - 1]![2]))
      const by = (x: number, y: number, h: number, flat = false): { along: number; off: number; out: V3 } => {
        let best = { along: 0, off: 1e9, out: [0, 0, 0] as V3 }
        for (let i = 1; i < way.length; i++) {
          const a = way[i - 1]!
          const b = way[i]!
          const d: V3 = [b[0] - a[0], b[1] - a[1], flat ? 0 : b[2] - a[2]]
          const l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1
          const t = clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (flat ? 0 : (h - a[2]) * d[2])) / l2)
          const q: V3 = [x - a[0] - d[0] * t, y - a[1] - d[1] * t, flat ? 0 : h - a[2] - (b[2] - a[2]) * t]
          const off = Math.hypot(q[0], q[1], q[2])
          if (off < best.off) best = { along: run[i - 1]! + (run[i]! - run[i - 1]!) * t, off, out: off > 0 ? [q[0] / off, q[1] / off, q[2] / off] : [0, 0, 0] }
        }
        return best
      }
      const him = local(z, px, py)
      let mid = by(him[0], him[1], 0, true).along
      // The collars that hold this stretch: the metal that stands outside the tube's own wall, nearest before and after him.
      let before = mid - BULGE.wide * BALL
      let after = mid + BULGE.wide * BALL
      const metal = o.getObjectByName(BULGE.metal)
      if (metal instanceof THREE.Mesh) {
        const m = (metal.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
        for (let i = 0; i < m.length; i += 3) {
          const c = by(m[i]!, m[i + 1]!, m[i + 2]!)
          if (c.off < TUBE.outer + BULGE.collar || c.off > TUBE.collarOut + BULGE.collar) continue
          if (c.along <= mid) before = Math.max(before, c.along)
          else after = Math.min(after, c.along)
        }
      }
      before += BULGE.clear
      after -= BULGE.clear
      mid = Math.max(before + BULGE.least, Math.min(after - BULGE.least, mid))
      const a = (k.mesh.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
      for (let i = 0; i < a.length; i += 3) {
        const c = by(a[i]!, a[i + 1]!, a[i + 2]!)
        if (c.off > TUBE.outer + 1 || c.off < TUBE.outer - TUBE.wall - 1 || c.along <= before || c.along >= after) continue
        const side = Math.max(0, c.out[0] * k.way[0] + c.out[1] * k.way[1])
        const w = side * smooth(c.along < mid ? (c.along - before) / (mid - before) : (after - c.along) / (after - mid))
        if (w <= 0) continue
        k.index.push(i)
        k.weight.push(w)
        k.rest.push(a[i]!, a[i + 1]!)
      }
    }
  }
  if (!k.mesh || share === k.at) return
  k.at = share
  const pos = k.mesh.geometry.getAttribute('position') as THREE.BufferAttribute
  const a = pos.array as Float32Array
  for (let j = 0; j < k.index.length; j++) {
    a[k.index[j]!] = k.rest[j * 2]! + k.way[0] * BULGE.out * share * k.weight[j]!
    a[k.index[j]! + 1] = k.rest[j * 2 + 1]! + k.way[1] * BULGE.out * share * k.weight[j]!
  }
  pos.needsUpdate = true
}
const bulging: PartMaker = {
  key: (s, ctx) => { const key = oldLoader.key(s, ctx); return key ? `pipe-1|${key}` : key },
  make(s, ctx) {
    const o = oldLoader.make(s, ctx)
    // This part's tube is its own copy: the swell never reaches the old loader's points.
    const tube = s.kind === 'anchor' && zoneOf(s).id === BULGE.zone ? o.getObjectByName(BULGE.tube) : undefined
    if (tube instanceof THREE.Mesh) tube.geometry = tube.geometry.clone()
    return o
  },
  pose(o, s, ctx) { oldLoader.pose?.(o, s, ctx); swollen(o, s) },
  drop: (o) => oldLoader.drop?.(o)
}
// A CORPORATE SLINGSHOT KICKS AS A BODY (T128 e; switch wedgeKick). On the take's blow `name` (and `name`.2, .3 and so on) on a Corporate
// slingshot, its marble slab with its corner caps shoots out at him and comes back: on the blow's own frame it stands out as far as his glass and
// no further, on the next frame `out` pixels the way it kicks him and `up` pixels up, then back with one small swing (`shares`). The part stands
// in for the old slabs on those frames only, built by the old slabs' own maker; the kick is laid in the pose on a copy of their points.
export const KICK = { part: 'pinball-wedges', old: 'model-wedges', name: 'slingBack', out: 30, up: 6, shares: [1, 0.4, -0.15, 0.05], grow: 9, low: 3.5 }
/** A Corporate slingshot's kick on a frame: its place in the layout's list, its share, its way (page, a unit); nothing while none kicks. */
export const wedgeKick = (n: number): number[] | undefined => {
  if (!KIT_SWITCH.wedgeKick) return undefined
  const f = Math.floor(n + 1e-6)
  for (let k = 1; ; k++) {
    const name = KICK.name + (k > 1 ? `.${k}` : '')
    if (!has(name)) return undefined
    const t = f - at(name)
    if (t < 0 || t > KICK.shares.length) continue
    const id = take.names.find((x) => x.name === name)?.id
    const which = table.slings.findIndex((g) => g.id === id)
    if (which < 0) continue
    const g = table.slings[which]!
    const he = ballAt(at(name))
    // The slab's nearest point to him on the blow's frame: the way it kicks, and how far its edge stands from his glass.
    let far = Infinity
    let way: [number, number] = [0, 0]
    const corners = [g.a, g.b, g.c]
    for (let i = 0; i < 3; i++) {
      const a = corners[i]!
      const b = corners[(i + 1) % 3]!
      const u = clamp(((he.x - a[0]) * (b[0] - a[0]) + (he.y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1))
      const dx = he.x - a[0] - (b[0] - a[0]) * u
      const dy = he.y - a[1] - (b[1] - a[1]) * u
      const d = Math.hypot(dx, dy)
      if (d < far) { far = d; way = d > 0 ? [dx / d, dy / d] : [0, 0] }
    }
    const share = t === 0 ? clamp(((far - 0.5) * BALL - WEDGE.out) / KICK.out) : KICK.shares[t - 1]!
    if (!share) continue
    return [which, share, way[0], way[1]]
  }
}
const oldWedges = CORPORATE[KICK.old]!
interface Kicked { which: number; mesh: THREE.Mesh | null; index: number[]; rest: number[]; at: string }
const kicked = (o: THREE.Object3D, s: Shape): void => {
  if (s.kind !== 'anchor') return
  const z = zoneOf(s)
  const [which = -1, share = 0, dx = 0, dy = 0] = s.v ?? []
  const g = table.slings[which]
  if (!g || g.tier !== z.tier) return
  let k = o.userData.kick as Kicked | undefined
  if (!k || k.which !== which) {
    // Another slab's kick stood on this copy: its points go back to their rest first.
    if (k?.mesh) {
      const a = (k.mesh.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
      k.index.forEach((i, j) => { a[i] = k!.rest[j * 3]!; a[i + 1] = k!.rest[j * 3 + 1]!; a[i + 2] = k!.rest[j * 3 + 2]! })
      ;(k.mesh.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true
    }
    let found: THREE.Mesh | null = null
    o.traverse((c) => { if (!found && c instanceof THREE.Mesh && c.name.startsWith('wedges.')) found = c })
    k = { which, mesh: found, index: [], rest: [], at: '' }
    o.userData.kick = k
    const mesh = k.mesh
    if (mesh) {
      const t = [g.a, g.b, g.c].map((p) => localBalls(z, p[0], p[1]))
      const near = (x: number, y: number): boolean => {
        let sign = 0
        let inside = true
        for (let i = 0; i < 3; i++) {
          const a = t[i]!
          const b = t[(i + 1) % 3]!
          const c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
          if (c !== 0) { if (sign === 0) sign = Math.sign(c); else if (Math.sign(c) !== sign) inside = false }
          const u = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1))
          if (Math.hypot(x - a[0] - (b[0] - a[0]) * u, y - a[1] - (b[1] - a[1]) * u) <= WEDGE.out + KICK.grow) return true
        }
        return inside
      }
      const a = (mesh.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
      for (let i = 0; i < a.length; i += 3) {
        if (a[i + 2]! < WEDGE.under - KICK.low || !near(a[i]!, a[i + 1]!)) continue
        k.index.push(i)
        k.rest.push(a[i]!, a[i + 1]!, a[i + 2]!)
      }
    }
  }
  const key = `${share} ${dx} ${dy}`
  if (!k.mesh || key === k.at) return
  k.at = key
  const pos = k.mesh.geometry.getAttribute('position') as THREE.BufferAttribute
  const a = pos.array as Float32Array
  for (let j = 0; j < k.index.length; j++) {
    const i = k.index[j]!
    a[i] = k.rest[j * 3]! + dx * KICK.out * share
    a[i + 1] = k.rest[j * 3 + 1]! - dy * KICK.out * share
    a[i + 2] = k.rest[j * 3 + 2]! + KICK.up * Math.abs(share)
  }
  pos.needsUpdate = true
}
const kickingSlab: PartMaker = {
  key: (s, ctx) => { const key = oldWedges.key(s, ctx); return key ? `kick-1|${key}` : key },
  make(s, ctx) {
    const o = oldWedges.make(s, ctx)
    // This part's slabs are its own copy: the kick never reaches the old slabs' points.
    o.traverse((c) => { if (c instanceof THREE.Mesh && c.name.startsWith('wedges.')) c.geometry = c.geometry.clone() })
    return o
  },
  pose(o, s, ctx) { oldWedges.pose?.(o, s, ctx); kicked(o, s) },
  drop: (o) => oldWedges.drop?.(o)
}
const oldHardware = HARDWARE[RAMP.old]!
// THE COLD STEEL BALL IS SOLID STEEL, DARK AND HARD (T68 e, T85 f; the director's word of 6:01 AM, December 4). The old table draws a steel ball as
// a chrome mirror of its room: before the firehouse's lit doors it stood pale and brighter than he. While a steel ball is on the table this part
// stands in for the old hardware: the old chrome ball is left out, and a ball of this part's own is laid on the same place, in the zone's own
// metal (lit and darkened with the zone like every rail), a dark steel of finish `finish` and `tone` of the steel's colour. `of`: how many at
// most. The old shape of the ball stays on the list, so his glass, the floor's shade and the lamps still know it is there. Off (steelDark):
// the old chrome ball. The finish is the hardware's zinc (a dull metal): as a mirror (the steel finish) the ball showed the room as a ring of
// spokes and a peak at its foot (the sheet critic, 6:23 AM); dulled, it is a dark round body with small soft highlights.
export const STEEL = { part: 'pinball-steel', finish: FIN.zinc, tone: 0.26, of: 3 }
// THE STEEL BALL'S OWN BODY (T123 ii), behind this kit's switch `steelOwnBody` (under steelDark); off, the ball is in the zone's metal as it
// was. In the zone's metal the ball took the zone's light and its room: pale before the firehouse's lit mouth, darker a zone on, so that it
// was not one ball from end to end. With the switch on every steel ball (as many as are on the table, `STEEL.of` at most, each the same)
// wears one body of its own that the room's light does not reach: a dark shade `shade`, the same wherever it stands; toward its outline it
// darkens to `rim` of that shade (full shade where its face is turned `edge` or more toward the lens); ONE soft highlight of strength `glint`
// and tightness `tight` on the side of the lit things near it; and of the table's light only the lamps that are laid as lamps (the light
// kit's), as a soft light of `lamps` on the side they stand. The side of the lit things: every lamp of the table and the lit front of every
// model (a front counts as `house` lamps) draws the highlight toward itself, the nearer the stronger (by the square of the way, never nearer
// than `soft` balls), so the nearest leads and the highlight does not jump when another comes nearer; `up`: how far the side is lifted off
// the floor (1 = as high as far).
export const STEEL_BODY = { shade: [0.02, 0.021, 0.024] as [number, number, number], rim: 0.35, edge: 0.8, glint: 0.62, tight: 70, halo: 0.02, wide: 10, off: 0.5, lamps: 0.35, house: 4, soft: 0.5, up: 0.8, red: [1, 0.16, 0.08] as [number, number, number], reds: ['street.firehouse'], blush: 0.03, dye: 0.7, tells: [0.05, 0.3] }
// The highlight is always on the face the lens sees (a ball of steel shows one from every side): it sits `off` of the radius from the middle of
// the ball as the lens sees it, toward the side of the lit things; small and hard (`glint`, `tight`) in a faint wide halo (`halo`, `wide`), which
// is what tells steel from a matt ball. The lamps' light is bounded: however many lamps stand near, they add at most `lamps` of the shade, so
// the ball is as dark under the street's lamps as in the open. Where the lit things near it are red (`reds`: the firehouse's mouth) it takes a
// touch of their red (`red`): the share of red among the lit things dyes the highlight by `dye` and lays a soft blush of `blush` on that side;
// `tells`: the share of red from which it begins to tell and the share at which it tells in full.
const STEEL_GLSL = /* glsl */ `
{
	vec3 sbN = normalize( geometryNormal );
	vec3 sbV = normalize( geometryViewDir );
	float sbF = clamp( dot( sbN, sbV ), 0.0, 1.0 );
	vec3 sbBody = sbShade * mix( sbLook.x, 1.0, smoothstep( 0.0, sbLook.y, sbF ) );
	vec3 sbS = normalize( sbTo );
	vec3 sbT = sbS - sbV * dot( sbS, sbV );
	sbT = length( sbT ) > 0.001 ? normalize( sbT ) : vec3( 0.0, 1.0, 0.0 );
	float sbA = dot( sbN, normalize( sbV * sbSpot.x + sbT * sbSpot.y ) );
	float sbH = sbLook.z * pow( max( sbA, 0.0 ), sbLook.w ) + sbSpot.z * pow( max( sbA, 0.0 ), sbSpot.w );
	vec3 sbLamp = vec3( 0.0 );
	#if NUM_POINT_LIGHTS > 0
	IncidentLight sbI;
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		getPointLightInfo( pointLights[ i ], geometryPosition, sbI );
		sbLamp += sbI.color * max( dot( sbN, sbI.direction ), 0.0 );
	}
	#endif
	float sbM = max( sbLamp.r, max( sbLamp.g, sbLamp.b ) );
	sbLamp *= ( 1.0 - exp( - sbM ) ) / max( sbM, 0.0001 );
	vec3 sbDye = mix( vec3( 1.0, 0.97, 0.92 ), sbRed.rgb, sbRed.a * sbBlush.y );
	outgoingLight = sbBody + sbH * sbDye + sbShade * sbLamps * sbLamp + sbRed.rgb * sbRed.a * sbBlush.x * pow( max( dot( sbN, normalize( sbV + sbT ) ), 0.0 ), 4.0 );
}
`
// WHAT MAKES IT STEEL IN THE PICTURE (T129 j 2, T128 y 1 b; switch steelGlint, beside steelOwnBody): a small hard white GLINT that rides the
// ball, still on its upper side as the lens sees it (`at`, the lens's own frame: x to the right, y up, z toward the lens; `white` its strength,
// `cos` the cosine of its half width, `edge` how hard its edge is), and a thin bright RIM on its under side (`thin`: from which share of the
// way to its outline it begins and is full; `under`: how far below its middle) in the lamp colour of the board it lies on, as bright as that
// board's lamps stand on the frame (never under `least` of them, so the ball is steel in a dark board too). On a blow the glint FLARES: its
// strength grows by `flare` times the flash of the table's lamps a caller hands in with the light (none handed in: no flare).
export const STEEL_GLINT = { at: [-0.42, 0.62, 0.66] as [number, number, number], white: 3, cos: 0.9982, edge: 0.0006, rim: 1.5, thin: [0.6, 0.95] as [number, number], under: [0.05, 0.6] as [number, number], least: 0.5, flare: 2 }
const GLINT_GLSL = /* glsl */ `
{
	vec3 sgN = normalize( geometryNormal );
	float sgF = clamp( dot( sgN, normalize( geometryViewDir ) ), 0.0, 1.0 );
	float sgSpot = smoothstep( sbGlint.y, sbGlint.y + sbGlint.z, dot( sgN, sbGlintAt ) );
	float sgRim = smoothstep( sbRimLook.x, sbRimLook.y, 1.0 - sgF ) * smoothstep( sbRimLook.z, sbRimLook.w, - sgN.y );
	outgoingLight += vec3( sbGlint.x * sgSpot ) + sbRim * sgRim;
}
`
// THE STEEL SHOWS ITS ROOM (T130 ak 1; switch steelRoom, beside steelOwnBody). Polished steel is a picture of what stands about it: across its
// upper half as the lens sees it a broad pale BAND of its board's lamps (`band`: where it begins and is full, and where it starts to fall and is
// gone, as the height of the body's face from its under side -1 to its top 1; `power` its strength; `pale` the share of white in the lamp's
// colour), and under a soft horizon a dark BELLY (`belly`: the share of the body's own light left at its under side). No line is drawn round it.
// The band never falls under `floor` of itself, so the belly holds a little of the room too and no level line parts the ball in two halves.
export const STEEL_ROOM = { band: [-0.85, 0.45, 0.5, 1.3] as [number, number, number, number], power: 0.42, pale: 0.55, belly: 0.85, floor: 0.3, least: 0.6 }
const ROOM_GLSL = /* glsl */ `
{
	float srY = normalize( geometryNormal ).y;
	float srBand = max( ${STEEL_ROOM.floor.toFixed(3)}, smoothstep( sbRoomLook.x, sbRoomLook.y, srY ) * ( 1.0 - smoothstep( sbRoomLook.z, sbRoomLook.w, srY ) ) );
	outgoingLight = outgoingLight * mix( sbRoom.a, 1.0, smoothstep( -1.0, sbRoomLook.x, srY ) ) + sbRoom.rgb * srBand;
}
`
// THE STEEL IS A HARD MIRROR OF ITS ROOM (T131 bb, T131 cd; switch steelMirror, beside steelOwnBody, over steelRoom). Seen as a pale matt body the
// steel ball read as stone and paler than he. With this word its face is what polished steel shows on a table: under a hard level line the
// board's floor (`floor`, held near the one grey of the metal, going to `warm` by the share of red among the lit things near it, so that it agrees with what
// stands under it; falling to `deep` of itself at its foot, `fall` how fast), over it the room: its far walls' grey at the line (`far`)
// going to the dark overhead (`sky`) by `rise` of the way up, on the line a thin band of the board's lamp
// colour (`line`, to `band` of the way up), and in it the room's lights as hard small points: the board's `of` nearest lamps, each where a
// mirror would show it (`lamp` its strength, `cos` and `edge` its size and hardness), and one hard white highlight of the light overhead
// (`key`, from `keyAt`, `keyCos`). `rim`: the brightening toward its outline. Nothing else of the ball changes: its place, size and shade stay.
export const STEEL_MIRROR = { floor: [0.1, 0.125, 0.135] as [number, number, number], warm: [0.3, 0.085, 0.05] as [number, number, number], deep: 0.12, fall: 2.5, sky: [0.025, 0.03, 0.04] as [number, number, number], far: [0.19, 0.2, 0.23] as [number, number, number], rise: 0.55, hard: 0.02, line: 0.45, band: 0.1, of: 4, lamp: 2.6, cos: 0.992, edge: 0.003, near: 1.5, key: 2.4, keyAt: [-0.3, 0.25, 0.92] as [number, number, number], keyCos: 0.972, rim: 0.3, high: 6, least: 0.6, pale: 0.6 }
const MIRROR_GLSL = /* glsl */ `
{
	vec3 smN = normalize( geometryNormal );
	vec3 smV = normalize( geometryViewDir );
	vec3 smR = inverseTransformDirection( reflect( - smV, smN ), viewMatrix );
	float smF = clamp( dot( smN, smV ), 0.0, 1.0 );
	vec3 smFloor = mix( sbMirFloor, vec3( ${STEEL_MIRROR.warm.map((c) => c.toFixed(3)).join(', ')} ), sbRed.a ) * sbMirLamp.a * mix( ${STEEL_MIRROR.deep.toFixed(3)}, 1.0, pow( clamp( 1.0 + smR.z, 0.0, 1.0 ), ${STEEL_MIRROR.fall.toFixed(3)} ) );
	vec3 smSky = mix( sbMirFar * sbMirLamp.a, sbMirSky, smoothstep( 0.0, ${STEEL_MIRROR.rise.toFixed(3)}, smR.z ) );
	vec3 smBody = mix( smFloor, smSky, smoothstep( -${STEEL_MIRROR.hard.toFixed(3)}, ${STEEL_MIRROR.hard.toFixed(3)}, smR.z ) );
	vec3 smLamp = mix( sbMirLamp.rgb, sbRed.rgb, sbRed.a * sbBlush.y );
	smBody += smLamp * ${STEEL_MIRROR.line.toFixed(3)} * smoothstep( 0.0, ${STEEL_MIRROR.hard.toFixed(3)}, smR.z ) * ( 1.0 - smoothstep( ${STEEL_MIRROR.hard.toFixed(3)}, ${STEEL_MIRROR.band.toFixed(3)}, smR.z ) );
	for ( int i = 0; i < ${STEEL_MIRROR.of}; i ++ ) smBody += smLamp * sbMirOn[ i ] * smoothstep( ${STEEL_MIRROR.cos.toFixed(4)}, ${(STEEL_MIRROR.cos + STEEL_MIRROR.edge).toFixed(4)}, dot( smR, sbMirAt[ i ] ) );
	smBody += vec3( ${STEEL_MIRROR.key.toFixed(3)} ) * smoothstep( ${STEEL_MIRROR.keyCos.toFixed(4)}, ${(STEEL_MIRROR.keyCos + STEEL_MIRROR.edge).toFixed(4)}, dot( smR, sbMirKey ) );
	smBody += smLamp * ${STEEL_MIRROR.rim.toFixed(3)} * pow( 1.0 - smF, 3.0 );
	outgoingLight = smBody;
}
`
const BOARD_LAMP: Record<string, [number, number, number]> = { corporate: CORPORATE_KEY, office: OFFICE_KEY, street: STREET_KEY }
const BOARDS = ['corporate', 'office', 'street']
const steelOwn: { m: THREE.MeshStandardMaterial; red: THREE.Vector4; rim: THREE.Vector3; glint: THREE.Vector3; room: THREE.Vector4; mirror: { at: THREE.Vector3[]; on: THREE.Vector4; lamp: THREE.Vector4 } }[] = []
// Each ball has a body of its own (the same look, one program), since each takes its own share of red.
const steelBody = (i: number): { m: THREE.MeshStandardMaterial; red: THREE.Vector4; rim: THREE.Vector3; glint: THREE.Vector3; room: THREE.Vector4; mirror: { at: THREE.Vector3[]; on: THREE.Vector4; lamp: THREE.Vector4 } } => {
  if (steelOwn[i]) return steelOwn[i]!
  const B = STEEL_BODY
  const m = studio(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 }))
  const red = new THREE.Vector4(B.red[0], B.red[1], B.red[2], 0)
  const rim = new THREE.Vector3(0, 0, 0)
  const spot = new THREE.Vector3(STEEL_GLINT.white, STEEL_GLINT.cos, STEEL_GLINT.edge)
  const glint = KIT_SWITCH.steelGlint
  const shows = KIT_SWITCH.steelRoom
  const about = new THREE.Vector4(0, 0, 0, STEEL_ROOM.belly)
  const mirrors = KIT_SWITCH.steelMirror
  const mirror = { at: Array.from({ length: STEEL_MIRROR.of }, () => new THREE.Vector3(0, 0, -1)), on: new THREE.Vector4(0, 0, 0, 0), lamp: new THREE.Vector4(1, 1, 1, 1) }
  const room = m.onBeforeCompile
  m.onBeforeCompile = (shader, renderer) => {
    room.call(m, shader, renderer)
    const lean = 2 * Math.asin(Math.min(1, Math.max(0, B.off)))
    shader.uniforms.sbShade = { value: new THREE.Vector3(...B.shade) }
    shader.uniforms.sbLook = { value: new THREE.Vector4(B.rim, B.edge, B.glint, B.tight) }
    shader.uniforms.sbSpot = { value: new THREE.Vector4(Math.cos(lean / 2), Math.sin(lean / 2), B.halo, B.wide) }
    shader.uniforms.sbLamps = { value: B.lamps }
    shader.uniforms.sbRed = { value: red }
    shader.uniforms.sbBlush = { value: new THREE.Vector2(B.blush, B.dye) }
    // The side of the lit things is the ball's own first axis: each ball is turned toward them where it is posed.
    shader.vertexShader = 'varying vec3 sbTo;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nsbTo = normalize( ( modelViewMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz );')
    shader.fragmentShader = 'uniform vec3 sbShade;\nuniform vec4 sbLook;\nuniform vec4 sbSpot;\nuniform float sbLamps;\nuniform vec4 sbRed;\nuniform vec2 sbBlush;\nvarying vec3 sbTo;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', STEEL_GLSL + '#include <opaque_fragment>')
    if (glint) {
      const G = STEEL_GLINT
      shader.uniforms.sbGlint = { value: spot }
      shader.uniforms.sbGlintAt = { value: new THREE.Vector3(...G.at).normalize() }
      shader.uniforms.sbRimLook = { value: new THREE.Vector4(G.thin[0], G.thin[1], G.under[0], G.under[1]) }
      shader.uniforms.sbRim = { value: rim }
      shader.fragmentShader = 'uniform vec3 sbGlint;\nuniform vec3 sbGlintAt;\nuniform vec4 sbRimLook;\nuniform vec3 sbRim;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', GLINT_GLSL + '#include <opaque_fragment>')
    }
    if (shows) {
      // The room is laid under the glint: the band and the belly first, the spark and the rim over them.
      shader.uniforms.sbRoomLook = { value: new THREE.Vector4(...STEEL_ROOM.band) }
      shader.uniforms.sbRoom = { value: about }
      shader.fragmentShader = 'uniform vec4 sbRoomLook;\nuniform vec4 sbRoom;\n' + shader.fragmentShader.replace(glint ? GLINT_GLSL : '#include <opaque_fragment>', ROOM_GLSL + (glint ? GLINT_GLSL : '#include <opaque_fragment>'))
    }
    if (mirrors) {
      // The mirror is laid last: it is the whole face of the ball, over the body, the room's band and the glint.
      shader.uniforms.sbMirFloor = { value: new THREE.Vector3(...STEEL_MIRROR.floor) }
      shader.uniforms.sbMirSky = { value: new THREE.Vector3(...STEEL_MIRROR.sky) }
      shader.uniforms.sbMirFar = { value: new THREE.Vector3(...STEEL_MIRROR.far) }
      shader.uniforms.sbMirKey = { value: new THREE.Vector3(...STEEL_MIRROR.keyAt).normalize() }
      shader.uniforms.sbMirAt = { value: mirror.at }
      shader.uniforms.sbMirOn = { value: mirror.on }
      shader.uniforms.sbMirLamp = { value: mirror.lamp }
      shader.fragmentShader = `uniform vec3 sbMirFloor;\nuniform vec3 sbMirSky;\nuniform vec3 sbMirFar;\nuniform vec3 sbMirKey;\nuniform vec3 sbMirAt[ ${STEEL_MIRROR.of} ];\nuniform vec4 sbMirOn;\nuniform vec4 sbMirLamp;\n` + shader.fragmentShader.replace('#include <opaque_fragment>', MIRROR_GLSL + '#include <opaque_fragment>')
    }
  }
  m.customProgramCacheKey = () => `wja-studio-pinball-steel-body-2${glint ? '-glint' : ''}${shows ? '-room' : ''}${mirrors ? '-mirror' : ''}`
  m.name = 'pinball.steel.body'
  steelOwn[i] = { m, red, rim, glint: spot, room: about, mirror }
  return steelOwn[i]!
}
const FIRST_AXIS = new THREE.Vector3(1, 0, 0)
let litThings: { x: number; y: number; w: number; red: boolean }[] | undefined
const litAll = (): { x: number; y: number; w: number; red: boolean }[] => (litThings ??= [...table.lamps.map((l) => ({ x: l.c[0]!, y: l.c[1]!, w: 1, red: false })), ...table.models.map((m) => ({ x: m.box[0] + m.box[2] / 2, y: m.box[1] + m.box[3], w: STEEL_BODY.house, red: STEEL_BODY.reds.includes(m.id) }))])
/** The side of the lit things near a place on the page (pixels), in a zone's frame: a unit way. */
export const steelLitSide = (px: number, py: number): THREE.Vector3 => {
  const B = STEEL_BODY
  const v = new THREE.Vector3()
  for (const t of litAll()) {
    const dx = t.x - px / BALL
    const dy = t.y - py / BALL
    const d = Math.hypot(dx, dy)
    if (d < 1e-6) continue
    const w = t.w / (Math.max(d, B.soft) ** 2 * d)
    v.x += w * dx
    v.y -= w * dy
  }
  if (v.lengthSq() < 1e-12) v.set(0, 1, 0)
  v.normalize()
  v.z = B.up
  return v.normalize()
}
/** The share of red among the lit things near a place on the page (pixels), 0 to 1, each thing weighed as for the side, eased between `tells`. */
export const steelRedShare = (px: number, py: number): number => {
  const B = STEEL_BODY
  let all = 0
  let red = 0
  for (const t of litAll()) {
    const w = t.w / Math.max(Math.hypot(t.x - px / BALL, t.y - py / BALL), B.soft) ** 2
    all += w
    if (t.red) red += w
  }
  const t = all > 0 ? Math.min(1, Math.max(0, (red / all - B.tells[0]!) / (B.tells[1]! - B.tells[0]!))) : 0
  return t * t * (3 - 2 * t)
}
const steelMade = (o: THREE.Object3D, s: Shape): void => {
  if (s.kind !== 'anchor' || !KIT_SWITCH.steelDark) return
  for (let i = 1; i <= STEEL.of; i++) {
    const ball = meshOf(new Geo().f(STEEL.finish).ball(0, 0, 0, BALL / 2, 48, shade(TONE.steel, STEEL.tone)), KIT_SWITCH.steelOwnBody ? steelBody(i).m : metalOf(zoneOf(s)), `steel.own.${i}`, { cast: true })
    ball.visible = false
    o.add(ball)
  }
}
const steelPosed = (o: THREE.Object3D, s: Shape, ctx: Parameters<NonNullable<PartMaker['pose']>>[2]): void => {
  if (s.kind !== 'anchor' || !KIT_SWITCH.steelDark) return
  const here = zoneOf(s)
  const old = o.children.find((c) => c.name === 'hardware.balls')
  if (old) old.visible = false
  for (let i = 1; i <= STEEL.of; i++) {
    const ball = o.children.find((c) => c.name === `steel.own.${i}`)
    if (!ball) continue
    const b = ctx.byId.get(`ball.steel.${i}`)
    ball.visible = !!b && zoneAt(b.y + b.h / 2) === here.id
    if (b && ball.visible) ball.position.set(...local(here, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.h / 2))
    if (b && ball.visible && KIT_SWITCH.steelOwnBody) ball.quaternion.setFromUnitVectors(FIRST_AXIS, steelLitSide(b.x + b.w / 2, b.y + b.h / 2))
    if (b && ball.visible && KIT_SWITCH.steelOwnBody) steelBody(i).red.w = steelRedShare(b.x + b.w / 2, b.y + b.h / 2)
    if (b && ball.visible && KIT_SWITCH.steelOwnBody && KIT_SWITCH.steelMirror) {
      const M = STEEL_MIRROR
      const v = s.v ?? []
      const level = Math.max(M.least, Math.min(1, v.length >= 4 ? v[v.length - 4 + Math.max(0, BOARDS.indexOf(here.id))] ?? 1 : 1))
      const lamp = BOARD_LAMP[here.id] ?? STREET_KEY
      const body = steelBody(i).mirror
      body.lamp.set(lamp[0] + (1 - lamp[0]) * M.pale, lamp[1] + (1 - lamp[1]) * M.pale, lamp[2] + (1 - lamp[2]) * M.pale, level)
      // The board's nearest lamps, each as a way from the ball's middle (the page's x, up the page, up from the floor).
      const bx = (b.x + b.w / 2) / BALL
      const by = (b.y + b.h / 2) / BALL
      const near = table.lamps.filter((l) => l.tier === here.tier).map((l) => ({ dx: l.c[0] - bx, dy: l.c[1] - by })).sort((p, q) => Math.hypot(p.dx, p.dy) - Math.hypot(q.dx, q.dy))
      for (let k = 0; k < M.of; k++) {
        const l = near[k]
        if (!l) { body.on.setComponent(k, 0); continue }
        body.at[k]!.set(l.dx * BALL, -l.dy * BALL, M.high - BALL / 2).normalize()
        body.on.setComponent(k, M.lamp * level * Math.min(1, M.near / Math.max(Math.hypot(l.dx, l.dy), 1e-3)))
      }
    }
    if (b && ball.visible && KIT_SWITCH.steelOwnBody && (KIT_SWITCH.steelGlint || KIT_SWITCH.steelRoom)) {
      // The board's lamps as they stand on this frame and their flash: the last four numbers the stand carries (corporate, office, street, flash).
      const v = s.v ?? []
      const level = v.length >= 4 ? v[v.length - 4 + Math.max(0, BOARDS.indexOf(here.id))] ?? 1 : 1
      const flash = v.length >= 4 ? Math.max(0, v[v.length - 1] ?? 0) : 0
      steelBody(i).glint.x = STEEL_GLINT.white * (1 + STEEL_GLINT.flare * flash)
      const lamp = BOARD_LAMP[here.id] ?? STREET_KEY
      const k = STEEL_GLINT.rim * Math.max(STEEL_GLINT.least, Math.min(1, level))
      steelBody(i).rim.set(lamp[0] * k, lamp[1] * k, lamp[2] * k)
      const R = STEEL_ROOM
      const r = R.power * Math.max(R.least, Math.min(1, level))
      steelBody(i).room.set(r * (lamp[0] + (1 - lamp[0]) * R.pale), r * (lamp[1] + (1 - lamp[1]) * R.pale), r * (lamp[2] + (1 - lamp[2]) * R.pale), R.belly)
    }
  }
}
// The old hardware with the steel ball this part's own, and nothing else of it changed (the ramp at rest is the old one).
const steely: PartMaker = {
  key: (s, ctx) => { const k = oldHardware.key(s, ctx); return k ? `steel-${KIT_SWITCH.steelOwnBody ? 3 : 1}|${k}` : k },
  make(s, ctx) { const o = oldHardware.make(s, ctx); steelMade(o, s); return o },
  pose(o, s, ctx) { oldHardware.pose?.(o, s, ctx); steelPosed(o, s, ctx) },
  drop: (o) => oldHardware.drop?.(o)
}
const kicking: PartMaker = {
  key: (s, ctx) => { const k = oldHardware.key(s, ctx); return k ? `ramp-3|${k}` : k },
  make(s, ctx) {
    const o = oldHardware.make(s, ctx)
    const z = zoneOf(s)
    steelMade(o, s)
    if (s.kind !== 'anchor' || z.id !== RAMP.zone) return o
    const path = rounded(railOf(RAMP.rail).points.map((p) => localBalls(z, p[0], p[1], p[2]) as V3), 46, 6)
    const x = path[0]![0]
    const w = RAMP.wide * BALL
    const t = 2.4
    const hw = RAMP.wall
    // THE OLD BED IS NOT LEFT STANDING UNDER THE KICKED ONE (the sheet critic, 4:55 AM: "a second plate"). This part stands in for the old hardware
    // only on the kick's frames; in its own copy of the old metal the channel's faces are taken out, and the bed laid here is the channel itself.
    const metal = o.children.find((c) => c.name === 'hardware.static') as THREE.Mesh | undefined
    if (metal) {
      metal.geometry = metal.geometry.clone()
      const pos = metal.geometry.getAttribute('position') as THREE.BufferAttribute
      const index = metal.geometry.getIndex()
      const count = index ? index.count : pos.count
      const bedAt = (y: number): number | null => {
        for (let i = 0; i < path.length - 1; i++) {
          const p = path[i]!
          const q = path[i + 1]!
          if ((y - p[1]) * (y - q[1]) <= 0 && p[1] !== q[1]) return p[2] + ((q[2] - p[2]) * (y - p[1])) / (q[1] - p[1])
        }
        return null
      }
      const inside = (i: number): boolean => {
        if (Math.abs(pos.getX(i) - x) > w + t + 0.3) return false
        const y = Math.max(Math.min(pos.getY(i), Math.max(path[0]![1], path[path.length - 1]![1])), Math.min(path[0]![1], path[path.length - 1]![1]))
        if (Math.abs(y - pos.getY(i)) > 0.3) return false
        const bed = bedAt(y)
        return bed !== null && pos.getZ(i) > bed - 1 && pos.getZ(i) < bed + hw + 4
      }
      for (let k = 0; k + 2 < count; k += 3) {
        const v = [0, 1, 2].map((j) => (index ? index.getX(k + j) : k + j))
        if (!v.every(inside)) continue
        if (index) { index.setX(k + 1, v[0]!); index.setX(k + 2, v[0]!) } else for (const i of v) pos.setXYZ(i, pos.getX(v[0]!), pos.getY(v[0]!), pos.getZ(v[0]!))
      }
      if (index) index.needsUpdate = true
      pos.needsUpdate = true
    }
    const G = new Geo()
    const up = (p: V3, q: V3): V3 => {
      const l = Math.hypot(q[1] - p[1], q[2] - p[2]) || 1
      const n: V3 = [0, -(q[2] - p[2]) / l, (q[1] - p[1]) / l]
      return n[2] < 0 ? [0, -n[1], -n[2]] : n
    }
    for (let i = 0; i < path.length - 1; i++) {
      const p = path[i]!
      const q = path[i + 1]!
      const n = up(p, q)
      const along: V3 = [0, q[1] - p[1], q[2] - p[2]]
      // The channel as the old model lays it: a dark pressed floor with two polished runners, and its two side walls.
      G.f(FIN.dark).face([[x - w, p[1], p[2] + 0.8], [x + w, p[1], p[2] + 0.8], [x + w, q[1], q[2] + 0.8], [x - w, q[1], q[2] + 0.8]], n, along, shade(TONE.zinc, i % 2 === 0 ? 0.2 : 0.15))
      for (const side of [-1, 1]) {
        const xr = x + side * w * 0.42
        const lift = (e: V3, d: number): V3 => [e[0], e[1] + n[1] * d, e[2] + 0.8 + n[2] * d]
        G.f(FIN.steel).face([lift([xr - 1.5, p[1], p[2]], 2.2), lift([xr + 1.5, p[1], p[2]], 2.2), lift([xr + 1.5, q[1], q[2]], 2.2), lift([xr - 1.5, q[1], q[2]], 2.2)], n, along, TONE.chrome)
        for (const e of [-1, 1]) G.f(FIN.zinc).face([lift([xr + e * 2.6, p[1], p[2]], 0), lift([xr + e * 1.5, p[1], p[2]], 2.2), lift([xr + e * 1.5, q[1], q[2]], 2.2), lift([xr + e * 2.6, q[1], q[2]], 0)], [e * 0.9, n[1] * 0.44, n[2] * 0.44], along, shade(TONE.zinc, 0.45))
      }
      for (const side of [-1, 1]) {
        const xi = x + side * w
        const xo = x + side * (w + t)
        G.f(FIN.zinc).face([[xi, p[1], p[2]], [xi, q[1], q[2]], [xi, q[1], q[2] + hw], [xi, p[1], p[2] + hw]], [-side, 0, 0], along, shade(TONE.zinc, 0.34))
        G.face([[xo, p[1], p[2]], [xo, q[1], q[2]], [xo, q[1], q[2] + hw], [xo, p[1], p[2] + hw]], [side, 0, 0], along, shade(TONE.zinc, 0.4))
        G.f(FIN.steel).face([[xi, p[1], p[2] + hw], [xo, p[1], p[2] + hw], [xo, q[1], q[2] + hw], [xi, q[1], q[2] + hw]], n, along, TONE.chrome)
      }
      // Its underside, which the old ramp never shows: the kicked bed is a pressed plate, dark beneath.
      G.f(FIN.dark).face([[x - w - t, p[1], p[2]], [x - w - t, q[1], q[2]], [x + w + t, q[1], q[2]], [x + w + t, p[1], p[2]]], [-n[0], -n[1], -n[2]], along, shade(TONE.zinc, 0.12))
    }
    // HINGED AT ITS FOOT (T79 e): the whole face from foot to lip rises as one, the lip going up off the Office's floor.
    const foot = path[path.length - 1]!
    const o2 = new THREE.Group()
    o2.name = 'ramp.hinge'
    o2.position.set(...foot)
    const bed = meshOf(G, metalOf(z), 'ramp.bed', { cast: true })
    bed.position.set(-foot[0], -foot[1], -foot[2])
    o2.add(bed)
    o.add(o2)
    return o
  },
  pose(o, s, ctx) {
    oldHardware.pose?.(o, s, ctx)
    const [share = 0] = s.v ?? []
    steelPosed(o, s, ctx)
    const hinge = o.children.find((c) => c.name === 'ramp.hinge')
    if (!hinge) return
    const a = RAMP.lift * share
    hinge.rotation.x = a
    // ITS SIDES ARE CLOSED (T79 e): a skirt under the lifted face, from the face's two edges and its lip down to where the bed lay, laid again
    // for the angle of each frame, so that nothing is open under it.
    const was = o.children.find((c) => c.name === 'ramp.skirt') as THREE.Mesh | undefined
    if (was) { o.remove(was); was.geometry.dispose() }
    if (a === 0) return
    const z = zoneOf(s)
    const path = rounded(railOf(RAMP.rail).points.map((p) => localBalls(z, p[0], p[1], p[2]) as V3), 46, 6)
    const foot = path[path.length - 1]!
    const up = (p: V3): V3 => { const y = p[1] - foot[1], h = p[2] - foot[2]; return [p[0], foot[1] + y * Math.cos(a) - h * Math.sin(a), foot[2] + y * Math.sin(a) + h * Math.cos(a)] }
    const x = path[0]![0]
    const out = RAMP.wide * BALL + 2.4
    const G = new Geo()
    const dark = shade(TONE.zinc, 0.14)
    for (let i = 0; i < path.length - 1; i++) {
      const p = path[i]!
      const q = path[i + 1]!
      for (const side of [-1, 1]) {
        const e = x + side * out
        G.f(FIN.dark).face([[e, p[1], p[2]], [e, q[1], q[2]], up([e, q[1], q[2]]), up([e, p[1], p[2]])], [side, 0, 0], [0, q[1] - p[1], q[2] - p[2]], dark)
      }
    }
    const lip = path[0]!
    const away = Math.sign(lip[1] - foot[1]) || 1
    G.f(FIN.dark).face([[x - out, lip[1], lip[2]], [x + out, lip[1], lip[2]], up([x + out, lip[1], lip[2]]), up([x - out, lip[1], lip[2]])], [0, away, 0], [1, 0, 0], dark)
    o.add(meshOf(G, metalOf(z), 'ramp.skirt', { cast: true }))
  },
  drop: (o) => oldHardware.drop?.(o)
}
/** The makers of this kit's parts of the scene (the scene's page finds them by their place). */
// THE OLD HARDWARE'S OWN TUBE GIVES WAY TO THE SWELL (T128 t 2; under the switch pipeBulge). The old hardware lays a clear tube of its own over
// the drain pipe, and it does not swell: on the frames the pipe's wall is out, the old hardware is stood in for by itself with that one tube
// not drawn (`tube`, in the pipe's zone), whichever of this kit's parts stands in for it on the frame (the kicked ramp, the steel ball's own
// body, or none). Each is an object of its own, so the old hardware and the other stand-ins are never touched; at rest nothing changes.
export const TUBELESS = { tube: 'hardware.tube', plain: 'pinball-hardware-tubeless', ramp: 'pinball-ramp-tubeless', steel: 'pinball-steel-tubeless' }
const tubeGone = (o: THREE.Object3D, s: Shape): void => {
  if (s.kind !== 'anchor' || zoneOf(s).id !== BULGE.zone) return
  const tube = o.children.find((c) => c.name === TUBELESS.tube)
  if (tube) tube.visible = false
}
const tubeless = (base: PartMaker): PartMaker => ({
  key: (s, ctx) => { const k = base.key(s, ctx); return k ? `tubeless|${k}` : k },
  make(s, ctx) { const o = base.make(s, ctx); tubeGone(o, s); return o },
  pose(o, s, ctx) { base.pose?.(o, s, ctx); tubeGone(o, s) },
  drop: (o) => base.drop?.(o)
})
// A STREET SLINGSHOT'S RUBBER COMES OUT AT HIM (T131 bb, T131 co; switch slingRubber). The old slingshot's rubber ring bows a fifth of a ball
// under its road sign's plate, where no view shows it, so the slingshot read as a bank and the kick had no cause seen. On a take's blow of
// `names` (and each name's .2, .3 and so on) on a Street slingshot, its kicking side's rubber stands `out` pixels beyond its rest from the blow's
// own frame, laid round his rim wherever his glass is nearer (never through him: `gap` pixels off his glass), with the steel kicker arm that
// throws it out seen behind it at the side's middle; on the frames after it follows `shares` (out once more, then in past its rest and back).
// The old hardware is stood in for by itself on those frames only, its ring's points moved on a copy; at rest nothing changes.
export const RUBBER = { names: ['slingCrack', 'kickBack', 'kickUp'], out: 30, shares: [1, 1, -0.3, 0.12], gap: 0.5, arm: { wide: 10, thick: 5, back: 16, tip: 3 }, plain: 'pinball-hardware-rubber', suffix: '-rubber', bands: 'hardware.bands' }
/** A Street slingshot's rubber on a frame: its place in the layout's list, its share, his middle (table balls) and height over the floor (balls). */
export const slingRubber = (n: number): number[] | undefined => {
  if (!KIT_SWITCH.slingRubber) return undefined
  const f = Math.floor(n + 1e-6)
  for (const base of RUBBER.names) {
    for (let k = 1; ; k++) {
      const name = base + (k > 1 ? `.${k}` : '')
      if (!has(name)) break
      const t = f - at(name)
      if (t < 0 || t >= RUBBER.shares.length) continue
      const id = take.names.find((x) => x.name === name)?.id ?? ''
      const which = table.slings.findIndex((g) => g.id === id)
      if (which < 0 || !id.startsWith('street.sling.')) continue
      const he = ballAt(n)
      return [which, RUBBER.shares[t]!, he.x, he.y, he.z - floorZ(table.slings[which]!.tier)]
    }
  }
  return undefined
}
interface Rubbered { index: number[]; rest: number[] }
const rubberMade = (o: THREE.Object3D, s: Shape): void => {
  if (s.kind !== 'anchor') return
  const band = o.children.find((c) => c.name === RUBBER.bands) as THREE.Mesh | undefined
  if (!band) return
  // This part's ring is its own copy: the kick never reaches the old ring's points.
  band.geometry = band.geometry.clone()
  const z = zoneOf(s)
  const ids = (band.userData.slings as string[] | undefined) ?? []
  ids.forEach((_, i) => {
    const arm = meshOf(new Geo().f(FIN.zinc).box(0, 1, -RUBBER.arm.wide / 2, RUBBER.arm.wide / 2, -RUBBER.arm.thick / 2, RUBBER.arm.thick / 2, shade(TONE.zinc, 0.6), { bevel: 0.6 }), metalOf(z), `rubber.arm.${i}`, { cast: true })
    arm.visible = false
    o.add(arm)
  })
}
const rubberPosed = (o: THREE.Object3D, s: Shape, ctx: Parameters<NonNullable<PartMaker['pose']>>[2]): void => {
  if (s.kind !== 'anchor') return
  const band = o.children.find((c) => c.name === RUBBER.bands) as THREE.Mesh | undefined
  if (!band?.morphTargetInfluences) return
  const z = zoneOf(s)
  const pos = band.geometry.getAttribute('position') as THREE.BufferAttribute
  const a = pos.array as Float32Array
  const was = o.userData.rubber as Rubbered | undefined
  if (was) {
    was.index.forEach((i, j) => { a[i * 3] = was.rest[j * 2]!; a[i * 3 + 1] = was.rest[j * 2 + 1]! })
    pos.needsUpdate = true
    o.userData.rubber = undefined
  }
  const ids = (band.userData.slings as string[] | undefined) ?? []
  for (let i = 0; i < ids.length; i++) {
    const arm = o.children.find((c) => c.name === `rubber.arm.${i}`)
    if (arm) arm.visible = false
    const v = ctx.byId.get(`sling.${ids[i]}.3`)?.v
    const morph = band.geometry.morphAttributes.position?.[i] as THREE.BufferAttribute | undefined
    if (!v || v.length < 6 || !morph) continue
    const g = table.slings[v[1]!]
    if (!g || g.id !== ids[i]) continue
    const share = v[2]!
    const he = localBalls(z, v[3]!, v[4]!)
    const corner = localBalls(z, g.a[0], g.a[1])
    const far = localBalls(z, g.c[0], g.c[1])
    // The old ring's own bow is left out on these frames: the ring stands where this part lays it.
    band.morphTargetInfluences[i] = 0
    const up = v[5]! * BALL + BALL / 2 - POST.band
    const round = (BALL / 2) ** 2 - up * up
    const face = POST.waist + 2 * POST.bandThick
    let way: [number, number] | null = null
    let reach = 0
    // How far out a point of the ring may stand where his glass is: `side` pixels along the side from his middle.
    const room = (side: number): number => (round > side * side && way ? (he[0] - corner[0]) * way[0] + (he[1] - corner[1]) * way[1] - Math.sqrt(round - side * side) - face - RUBBER.gap : Infinity)
    const kept: Rubbered = { index: [], rest: [] }
    for (let j = 0; j < morph.count; j++) {
      const mx = morph.getX(j)
      const my = morph.getY(j)
      const m = Math.hypot(mx, my)
      if (m < 1e-6) continue
      if (!way) way = [mx / m, my / m]
      const x = a[j * 3]!
      const y = a[j * 3 + 1]!
      const side = (x - he[0]) * -way[1] + (y - he[1]) * way[0]
      const off = Math.min(RUBBER.out * share * (m / OLD_SLING.bow), room(side))
      kept.index.push(j)
      kept.rest.push(x, y)
      a[j * 3] = x + way[0] * off
      a[j * 3 + 1] = y + way[1] * off
    }
    pos.needsUpdate = true
    o.userData.rubber = kept
    if (!arm || !way || share <= 0) continue
    // The kicker arm: from under the plate at the side's middle out to the back of the ring where it stands there.
    const mid: [number, number] = [(corner[0] + far[0]) / 2, (corner[1] + far[1]) / 2]
    const side = (mid[0] - he[0]) * -way[1] + (mid[1] - he[1]) * way[0]
    reach = Math.min(RUBBER.out * share, room(side)) + POST.waist + RUBBER.arm.tip
    if (reach + RUBBER.arm.back < 1) continue
    arm.visible = true
    arm.position.set(mid[0] - way[0] * RUBBER.arm.back, mid[1] - way[1] * RUBBER.arm.back, POST.band)
    arm.rotation.z = Math.atan2(way[1], way[0])
    arm.scale.x = reach + RUBBER.arm.back
  }
}
const rubbered = (base: PartMaker): PartMaker => ({
  key: (s, ctx) => { const k = base.key(s, ctx); return k ? `rubber-1|${k}` : k },
  make(s, ctx) { const o = base.make(s, ctx); rubberMade(o, s); return o },
  pose(o, s, ctx) { base.pose?.(o, s, ctx); rubberPosed(o, s, ctx) },
  drop: (o) => base.drop?.(o)
})
export const parts: Record<string, PartMaker> = { ...PARTS, [TUBELESS.plain]: tubeless(oldHardware), [TUBELESS.ramp]: tubeless(kicking), [TUBELESS.steel]: tubeless(steely), [HOUSE.part]: house, [JOLT.part]: jolted, [SHUDDER.part]: shuddering, [RAMP.part]: kicking, [STEEL.part]: steely, [BULGE.part]: bulging, [KICK.part]: kickingSlab }
parts[RUBBER.plain] = rubbered(oldHardware)
for (const name of [TUBELESS.plain, TUBELESS.ramp, TUBELESS.steel, RAMP.part, STEEL.part]) parts[name + RUBBER.suffix] = rubbered(parts[name]!)

/** The state of every moving part on a frame. */
export const partsAt = (n: number): PartsAt => {
  const since: Record<string, number> = { plunger: ago('launch', n) }
  for (const s of table.slings) since[s.id] = struckSince(s.id, n)
  for (const b of table.bumpers) since[b.id] = struckSince(b.id, n)
  const steel: PartsAt['steel'] = []
  for (const k of [1, 2, 3]) { const p = steelAt(k, n); if (p) steel.push(p) }
  const fallen = platesDown(n)
  for (const [id, s] of fallen ?? []) since[id] = s
  const down = fallen?.map((p) => p[0])
  return { pull: plungerDraw(n), flippers: table.flippers.map((f) => flipperDeg(f.index, n)), door: doorTurn(n), smear: doorSmear(n), pace: doorFromFront(n) ? 0 : Math.abs(doorRate(n)) / (2 * Math.PI), ...(doorGlassy(n) ? { carried: doorTurn(n) - doorTurn(Math.floor(n + 1e-6)) } : {}), ...(wingThin(n) ? { thin: true } : {}), scatter: scatter(n), house: houseLeaf(n), ball: fromDoor(n), torn: doorTorn(n), hq: hqLeaves(n) + goldLeaves(n), lie: has('doorTorn') ? doorTurn(at('doorTorn') + doorToSill() / TORN.fly) : undefined, plate: plateShudder(n), ramp: rampSnap(n), pipe: pipeBulge(n), wedge: wedgeKick(n), rubber: slingRubber(n), letter: signLetter(n), glass: hqGlassOut(n), column: (hqColumnOut(n) ?? []).filter((v) => v >= 0).length || undefined, rooms: hqRoomsOut(n), bars: hqColumnOut(n), wings: wingsNow(n), wear: doorWear(n), down, beach: beachBroken(n), front: doorFromFront(n), since, steel }
}

// THE PAGE'S OWN SIGNS ON THE MODELS (T78 d). The page lays each model's sign as a shape of words on its roof (sign.<the model>), and the old model
// builds its board under those words from that shape; the old table's list (fixedShapes) does not hold it, so a cell that draws this kit's table
// showed the firehouse's roof with no board. The shape is laid here by the page's own reckoning (src/pages/step3/index.ts: the same words, type,
// place, lift and turn; the numbers of its SIGN are the page's, which does not hand them out), for the models named in `of`: EVERY model the
// page signs (T84 b: the firehouse, the bank, the police, Mom's, the coffee machine, HQ, the beach). It is the look at rest: behind no switch,
// the same on every frame. A sign may lie between a lens and him: the view moves, never the sign (T84 c).
export const SIGNS = { of: table.models.filter((m) => m.sign).map((m) => m.id), turn: 0.5235987755982988, cos: 0.8660254037844387, sin: 0.5, inset: 8, lift: 6, back: ['corporate.beach'], px: 32, plate: 'copy:step3.table.buildings.hq', platePx: 30 }
let signsMade: Shape[] | null = null
/** The page's sign shapes of the models this kit lists (every signed model of the table), as the page stands them. */
export const signShapes = (): Shape[] => {
  if (signsMade) return signsMade
  signsMade = []
  for (const id of SIGNS.of) {
    const m = table.models.find((x) => x.id === id)
    if (!m || !m.sign) continue
    const type = { font: 'inter-600', px: m.signPx ?? SIGNS.px, align: 'centre' as const, wrap: (m.signAt ? m.signAt[1] : m.box[2]) * BALL - 6 }
    // Where the type's measures are not loaded (a probe outside the picture), no sign is laid and none is remembered.
    let b: ReturnType<typeof block>
    try { b = block(type.font, words(m.sign, ''), type.px, type.wrap) } catch { signsMade = null; return [] }
    const foot = SIGNS.back.includes(m.id) ? m.box[1] * BALL + SIGNS.inset + b.height * SIGNS.cos : (m.box[1] + m.box[3]) * BALL - SIGNS.inset
    const z = (floorZ(m.tier) + (m.base ?? 0) + m.h) * BALL + SIGNS.lift + (b.height / 2) * SIGNS.sin
    signsMade.push({ id: `sign.${m.id}`, part: m.part, kind: 'text', x: (m.box[0] + (m.signAt ? m.signAt[0] : m.box[2] / 2)) * BALL - b.width / 2, y: foot - (b.height / 2) * SIGNS.cos - b.height / 2, w: b.width, h: b.height, z0: z, z1: z, tone: 'ink', words: m.sign, type, turnX: SIGNS.turn })
  }
  // HQ's name once more on the plate over its doors, as the page lays it there on every frame (T85 d): upright, the page's own type.
  try {
    const type = { font: 'inter-600', px: SIGNS.platePx, align: 'centre' as const }
    const b = block(type.font, words(SIGNS.plate, ''), type.px)
    const z = (floorZ(0) + DOORS.plate + DOORS.plateH / 2) * BALL
    signsMade.push({ id: 'sign.corporate.hq.plate', part: 'model-hq', kind: 'text', x: MID * BALL - b.width / 2, y: (TIER_Y[0]! + DOORS.y + 0.1) * BALL + 1 - b.height / 2, w: b.width, h: b.height, z0: z, z1: z, tone: 'ink', words: SIGNS.plate, type, turnX: Math.PI / 2 })
  } catch { signsMade = null; return [] }
  return signsMade
}

// THE SIGN'S LAST LETTER FALLS (T131 dm 1, T131 ee 1; switch signLetter). Before the take's blow `name` the sign of the model `on` is the one
// piece it is at rest. From the blow's own frame its words stand one letter short on the same board, each letter where it stood (the run is set
// from its left end in the box of the whole run, so the board under it keeps its size and place), and the last letter is type of its own, the
// same face and size: it leaves the board on the blow's frame and falls toward where he stood at the blow, thrown `hop` pixels up, tumbling
// (`spin` radians in the board's plane, `tumble` over its foot, `roll` about its stem, by the end), and is on the floor and not drawn again
// `frames` frames after the blow. The board stays one letter short to the scene's end. No word is typed here: both runs are cut from the page's own.
export const LETTER = { name: 'signHit', on: 'street.firehouse', frames: 12, hop: 80, spin: 5.2, tumble: 4.1, roll: 2.3, short: 'runtime:sign.short', one: 'runtime:sign.letter' }
/** Whole frames since the blow that knocks the last letter off the sign; nothing before it or where the take has no such blow. */
export const signLetter = (n: number): number | undefined => {
  if (!KIT_SWITCH.signLetter || !has(LETTER.name)) return undefined
  const f = Math.floor(n + 1e-6) - at(LETTER.name)
  return f >= 0 ? f : undefined
}
/** The sign's shapes from the blow on: the board's run one letter short, and the letter itself while it falls. */
const signShort = (sign: Shape, since: number): Shape[] => {
  const whole = [...words(sign.words!, '')]
  const type = sign.type!
  let ws: number
  try { ws = block(type.font, whole.slice(0, -1).join(''), type.px, type.wrap).width } catch { return [sign] }
  const board: Shape = { ...sign, words: LETTER.short, text: whole.slice(0, -1).join(''), type: { ...type, align: 'left' } }
  if (since >= LETTER.frames - 1) return [board]
  const u = (since + 1) / LETTER.frames
  const w = sign.w - ws
  const b = ballAt(at(LETTER.name))
  const m = table.models.find((x) => x.id === LETTER.on)!
  const from = [sign.x + ws + w / 2, sign.y + sign.h / 2, sign.z0]
  const to = [b.x * BALL, b.y * BALL, floorZ(m.tier) * BALL + w / 2]
  const across = 1 - (1 - u) * (1 - u)
  const z = from[2]! + LETTER.hop * u - (from[2]! - to[2]! + LETTER.hop) * u * u
  const cx = from[0]! + (to[0]! - from[0]!) * across, cy = from[1]! + (to[1]! - from[1]!) * across
  return [board, { ...sign, id: `${sign.id}.letter`, words: LETTER.one, text: whole[whole.length - 1]!, type: { font: type.font, px: type.px, align: 'left' }, x: cx - w / 2, y: cy - sign.h / 2, w, z0: z, z1: z, rot: LETTER.spin * u, turnX: (sign.turnX ?? 0) + LETTER.tumble * u, turnY: LETTER.roll * u }]
}
/** The old table's shapes with every moving part in a state. */
export const tableShapes = (s: PartsAt, light: TableLight = DAY): Shape[] => {
  const fake = {
    live: false, taken: 0, mom: false, frenzy: 0, on: {} as Record<string, boolean>, gate: [false, false, false], down: (s.down ? table.targets.map((t) => s.down!.includes(t.id)) : []) as boolean[],
    since: (key: string): number => s.since[key] ?? LONG_AGO,
    flipperAngle: (): number => FLIP.rest,
    // A steel ball's place is its MIDDLE (as steelAt gives it and as a cell hands it in); the old table lays a ball by its foot.
    balls: [{ mode: 'none' }, ...s.steel.map((p) => ({ mode: 'free', x: p.x, y: p.y, z: p.z - (KIT_SWITCH.steelDark ? 0.5 : 0), tier: 2 }))]
  } as unknown as Machine
  // A part of the scene stands in for an old part only while its thing is away from its look at rest: the scene's own part stands where the old
  // part's anchor stood, and the old part's other shapes stay on the list under it.
  const stands: Record<string, { part: string; v: number[] }> = {}
  const wings = s.wings ?? [-1, -1, -1, -1, 0, 0, 0, 0]
  // With a mark on the door the numbers behind the pace stand at fixed places (carried or not, its turn, thin or not), the marks' six after them.
  if (s.smear > WHIRL.least || s.torn >= 0 || s.thin || s.wear || wings.slice(0, 4).some((t) => t >= 0)) stands[WHIRL.old] = { part: WHIRL.part, v: [s.door, s.smear, s.scatter, s.ball[0], s.ball[1], s.torn, SWITCH.breakHqDoors ? 1 : 0, s.lie ?? s.door, s.front === false ? 0 : 1, ...wings.slice(0, 8), s.pace ?? 0, ...(s.wear ? [s.carried !== undefined ? 1 : 0, s.carried ?? 0, s.thin ? 1 : 0, ...s.wear] : [...(s.carried !== undefined ? [1, s.carried] : s.thin ? [0, 0] : []), ...(s.thin ? [1] : [])])] }
  if (s.hq !== 0 || s.glass || s.column) stands[BLOWN.old] = { part: BLOWN.part, v: [s.hq, s.glass?.[0] ?? -1, s.column ?? 0, s.column && s.rooms ? 1 : 0, ...(s.column ? s.bars ?? s.rooms ?? [] : [])] }
  const slings = [s.since['street.sling.left'] ?? LONG_AGO, s.since['street.sling.right'] ?? LONG_AGO]
  if (KIT_SWITCH.slingJolt && Math.min(...slings) < JOLT.seconds) stands[JOLT.old] = { part: JOLT.part, v: slings }
  const lamps = KIT_SWITCH.steelGlint || KIT_SWITCH.steelRoom ? [...light.levels, light.flash ?? 0] : []
  if (s.ramp) stands[RAMP.old] = { part: s.pipe && KIT_SWITCH.bulgeOneWall ? TUBELESS.ramp : RAMP.part, v: [s.ramp, ...lamps] }
  else if (KIT_SWITCH.steelDark && s.steel.length > 0) stands[RAMP.old] = { part: s.pipe && KIT_SWITCH.bulgeOneWall ? TUBELESS.steel : STEEL.part, v: lamps }
  else if (s.pipe && KIT_SWITCH.bulgeOneWall) stands[RAMP.old] = { part: TUBELESS.plain, v: [] }
  if (s.rubber) { const now = stands[RAMP.old]; stands[RAMP.old] = now ? { part: now.part + RUBBER.suffix, v: now.v } : { part: RUBBER.plain, v: [] } }
  const rubberOn = s.rubber ? `sling.${table.slings[s.rubber[0]!]?.id}.3` : ''
  if (s.plate) stands[SHUDDER.old] = { part: SHUDDER.part, v: s.plate }
  if (s.pipe) stands[BULGE.old] = { part: BULGE.part, v: s.pipe }
  if (s.wedge) stands[KICK.old] = { part: KICK.part, v: s.wedge }
  if (s.beach) stands[SHORE.old] = { part: SHORE.part, v: s.beach }
  if (Math.abs(s.house.raise - HANGS) > 1e-4 || s.house.bow > 1e-3 || s.house.eject !== undefined) stands[HOUSE.old] = { part: HOUSE.part, v: s.house.eject === undefined ? [s.house.raise, s.house.bow, s.house.skew ?? 0, s.house.lean ?? 0, s.house.long ?? 0, s.house.tilt ?? 0] : [s.house.raise, s.house.bow, s.house.skew ?? 0, s.house.lean ?? 0, s.house.long ?? 0, s.house.tilt ?? 0, s.house.eject] }
  const out: Shape[] = []
  for (const laid of [...fixedShapes(), ...movingShapes(fake, [], false, light.levels, s.pull, true, light.website)]) {
    const shape = s.rubber && laid.id === rubberOn ? { ...laid, v: [laid.v?.[0] ?? LONG_AGO, ...s.rubber] } : laid
    const mine = stands[shape.part]
    if (mine) {
      if (shape.kind === 'anchor') out.push({ ...shape, id: anchorId(mine.part, shape.id.slice(shape.id.lastIndexOf('.') + 1)), part: mine.part, v: mine.v })
      else out.push({ ...shape, part: mine.part })
      continue
    }
    if (shape.id.startsWith('flipper.')) {
      // The old table draws all left flippers at one angle and all right ones at another: each flipper's own bar is laid here at its own angle.
      const f = table.flippers.find((x) => `flipper.${x.id}` === shape.id)!
      const a = (s.flippers[f.index] ?? FLIP.rest) * DEG
      const dir = f.side === 'left' ? 1 : -1
      const tip = [f.pivot[0] + dir * FLIP_REACH * Math.cos(a), f.pivot[1] + FLIP_REACH * Math.sin(a)]
      const len = Math.hypot(tip[0]! - f.pivot[0], tip[1]! - f.pivot[1])
      const z = floorZ(f.tier) * BALL
      out.push({ ...shape, x: ((f.pivot[0] + tip[0]!) / 2 - len / 2) * BALL, y: ((f.pivot[1] + tip[1]!) / 2 - (FLIP.radius + FLIP.tip) / 2) * BALL, w: len * BALL, z0: z, z1: z + FLIP_HIGH, rot: Math.atan2(tip[1]! - f.pivot[1], tip[0]! - f.pivot[0]), v: [a] })
      continue
    }
    if (shape.id === 'hold.corporate.revolving') { out.push({ ...shape, v: doorState(s.door, shape.v) }); continue }
    out.push(shape)
  }
  // The page's signs stand as the page lays them, whichever part stands in for their model.
  for (const sign of signShapes()) {
    if (s.letter !== undefined && sign.id === `sign.${LETTER.on}`) out.push(...signShort(sign, s.letter))
    else out.push(sign)
  }
  return out
}

/** The table on a frame, every moving part by the take, pushed on the draw list. */
export const drawTable = (n: number, out: DrawList, light: TableLight = DAY, over: Partial<PartsAt> = {}): void => { for (const shape of tableShapes({ ...partsAt(n), ...over }, light)) out.push(shape) }
