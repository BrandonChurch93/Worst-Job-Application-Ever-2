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
//                             wing jolted through; a full quarter from turn 1 on, so no four wings stand; 0 again when the door has run down
//   flipperDeg(i, n)          degrees of a flipper, the layout's index (25 hangs, -25 is up): the tip knocked limp, the sag, the three clicks
//   cupSince(id, n), cupsFire(n)   a cup struck; all three cups firing at once (seconds since)
//   houseShut(n), houseSince(n)    the firehouse's door: slammed on him, opening at the kick; seconds since slam, thump 1, thump 2, kick   STAND-IN
//   houseDoors(n)             0 to 1, the firehouse's doors banging open once                                                             STAND-IN
//   loansRock(n)              radians, Student Loans rocking at his blow                                                                  STAND-IN
//   steelAt(k, n)             the place of cold steel ball k (1 to 3) or null: out in one file, off the flipper into the drain            STAND-IN
//   wireEnd(n)                balls, the wire's end sprung up                                                                             STAND-IN
//   coilLipBroken(n), doorTorn(n), hqDoorsIn(n), signBurning(n)   THE FOUR THINGS THAT BREAK OR BURN: seconds since each event, or -1 while the
//                             approved look stands whole. Each is behind its own switch (../switches) and is off alone.                   STAND-IN
//   partsAt(n)                all of the above as one state
//   drawTable(n, out, light)  the old table's shapes with every moving part in that state, pushed on the draw list; `light` is the lights kit's
//   tableShapes(state, light) the same for a state a caller has changed
import * as THREE from 'three'
import type { PartMaker } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { anchorId, fixedShapes, movingShapes } from '../../../table/draw'
import { BALL, FLIP, FLIP_REACH, floorZ, table } from '../../../table/layout'
import type { Machine } from '../../../table/physics'
import { DOOR as OLD_DOOR, buildRevolving, dropRevolving } from '../../../table/real/models/corporate/revolving'
import { zoneOf } from '../../../table/real/zone'
import { at, has } from '../clock'
import * as SWITCH from '../switches'
import { take, timeAt, trackAt } from './path'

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
export const DOOR_SEAT = { lead: 52.2 * DEG, frames: 4 }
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
  sling1: ['corporate.sling.left'], 'bank.1': ['street.sling.left'], 'bank.2': ['street.sling.right'], kickBack: ['street.sling.right'],
  tripleKick: ['office.bumper.1', 'office.bumper.2', 'office.bumper.3'], loansBlow: ['street.bank'], houseSlam: ['street.firehouse'], houseKick: ['street.firehouse']
}
/** Seconds since the last blow on a thing of the layout, by its id; LONG_AGO before any. */
export const struckSince = (id: string, n: number): number => {
  const t = timeAt(n)
  let best = LONG_AGO
  for (const x of take.names) {
    if (x.kind !== 'blow') continue
    if (x.id === undefined ? !STRIKES[x.name]?.includes(id) : x.id !== id) continue
    const s = t - x.t
    if (s >= 0 && s < best) best = s
  }
  return best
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
  if (turned <= 0) return 0
  return turned + DOOR_SEAT.lead * clamp((secondsSince('doorStrike', n) * take.fps) / DOOR_SEAT.frames)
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
// turn 1 on the sweep is a full quarter, so that no four wings stand anywhere and the door is a drum of glass round its post. What carries the turning
// is he, his light and the drum of light (the effects helper's). The smeared door is a part of the scene (pinball-door), built by the old door's own
// builder, so that the door whole and the door smeared by nothing are the same picture; the old door is laid by while it whirls and is back, whole,
// when it has run down. The ribs of the sweep lie at another place in every picture (a drum of even ribs would itself stand still).
export const WHIRL = { part: 'pinball-door', old: 'model-revolving-door', ribs: 8, frames: 3, full: QUARTER, grow: 3, least: 0.5 * DEG }
/** Radians of arc each wing is smeared over on a frame. */
export const doorSmear = (n: number): number => {
  if (!has('doorStrike') || n < at('doorStrike')) return 0
  // On his blow's own frame each wing is drawn with the glass it swept in that frame, from where it stood: the jolt and its way are in one picture.
  const swept = Math.abs(doorTurn(n) - doorTurn(n - 1))
  return Math.min(WHIRL.full, swept * (1 + (WHIRL.frames - 1) * smooth((n - at('doorStrike')) / WHIRL.grow)))
}
const scatter = (n: number): number => { const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x) }
const whirling = new WeakMap<THREE.Object3D, { rotor: THREE.Object3D; ribs: THREE.Mesh[] }>()
const whirl: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? `whirl-1|${s.id}` : ''),
  make(s, ctx) {
    const o = buildRevolving(zoneOf(s), ctx)
    const rotor = o.children[0]!
    const glass = rotor.children.find((c) => c.name.startsWith('revolving.glass')) as THREE.Mesh
    const ribs: THREE.Mesh[] = [glass]
    for (let j = 1; j < WHIRL.ribs; j++) {
      const rib = new THREE.Mesh(glass.geometry, glass.material)
      rib.name = `${WHIRL.part}.rib.${j}`
      rib.renderOrder = glass.renderOrder
      rib.receiveShadow = glass.receiveShadow
      rib.userData = { ...glass.userData }
      rotor.add(rib)
      ribs.push(rib)
    }
    whirling.set(o, { rotor, ribs })
    return o
  },
  pose(o, s) {
    const w = whirling.get(o)
    if (!w) return
    const [turn = 0, smear = 0, u = 0] = s.v ?? []
    w.rotor.rotation.z = OLD_DOOR.rest - turn
    const share = smear / WHIRL.full
    const count = Math.max(1, Math.min(WHIRL.ribs, Math.ceil(share * WHIRL.ribs)))
    // Each rib lies where the wing was a little earlier: behind it, against the turn.
    w.ribs.forEach((rib, j) => { rib.visible = j < count; rib.rotation.z = ((j + u * share) * smear) / count })
  },
  drop: dropRevolving
}
/** The makers of this kit's parts of the scene (found by the scene's page by their place). */
export const parts: Record<string, PartMaker> = { [WHIRL.part]: whirl }

/** Degrees of a flipper, the layout's index: 25 hangs, -25 is up. The take's track: the tip knocked and hanging limp, the sag, the clicks. */
export const flipperDeg = (i: number, n: number): number => {
  const name = `flipper.${i}`
  return name in take.tracks ? trackAt(name, n) : FLIP.rest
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
/** Student Loans rocking at his blow, radians (a dying swing). */
export const LOANS = { lean: 4 * DEG, fade: 9, swing: 38 }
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
  // Seconds since a thing of the layout was last struck, by the old table's own key; absent: long ago.
  since: Record<string, number>
  // The cold steel balls on the table.
  steel: { x: number; y: number; z: number }[]
}
/** What the lights kit hands in: general lighting of Corporate, the Office and the Street, 0 to 1; the website's own light, 0 to 1. */
export interface TableLight { levels: [number, number, number]; website: number }
export const DAY: TableLight = { levels: [1, 1, 1], website: 1 }

/** The state of every moving part on a frame. */
export const partsAt = (n: number): PartsAt => {
  const since: Record<string, number> = { plunger: ago('launch', n) }
  for (const s of table.slings) since[s.id] = struckSince(s.id, n)
  for (const b of table.bumpers) since[b.id] = struckSince(b.id, n)
  const steel: PartsAt['steel'] = []
  for (const k of [1, 2, 3]) { const p = steelAt(k, n); if (p) steel.push(p) }
  return { pull: plungerDraw(n), flippers: table.flippers.map((f) => flipperDeg(f.index, n)), door: doorTurn(n), smear: doorSmear(n), scatter: scatter(n), since, steel }
}

/** The old table's shapes with every moving part in a state. */
export const tableShapes = (s: PartsAt, light: TableLight = DAY): Shape[] => {
  const fake = {
    live: false, taken: 0, mom: false, frenzy: 0, on: {} as Record<string, boolean>, gate: [false, false, false], down: [] as boolean[],
    since: (key: string): number => s.since[key] ?? LONG_AGO,
    flipperAngle: (): number => FLIP.rest,
    balls: [{ mode: 'none' }, ...s.steel.map((p) => ({ mode: 'free', x: p.x, y: p.y, z: p.z, tier: 2 }))]
  } as unknown as Machine
  const whirls = s.smear > WHIRL.least
  const out: Shape[] = []
  for (const shape of [...fixedShapes(), ...movingShapes(fake, [], false, light.levels, s.pull, true, light.website)]) {
    if (whirls && shape.part === WHIRL.old) {
      // The door whirling: the scene's own part stands where the old door's anchor stood; the old door's other shapes stay on the list under it.
      if (shape.kind === 'anchor') out.push({ ...shape, id: anchorId(WHIRL.part, shape.id.slice(shape.id.lastIndexOf('.') + 1)), part: WHIRL.part, v: [s.door, s.smear, s.scatter] })
      else out.push({ ...shape, part: WHIRL.part })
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
  return out
}

/** The table on a frame, every moving part by the take, pushed on the draw list. */
export const drawTable = (n: number, out: DrawList, light: TableLight = DAY): void => { for (const shape of tableShapes(partsAt(n), light)) out.push(shape) }
