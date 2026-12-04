// THE TABLE'S LIGHT in the pinball scene (pin_table_lights's file; the one home of the light: the lamp banks, the plate's light, the lamp over HQ's
// door, the firehouse's red, the drain's chase, the blackout, the bursts under the flight, HQ's windows and the jackpot's strobe).
//
// HOW A CELL USES IT. A table cell draws the table (the old table's shapes, every board lit, as src/table/draw.ts gives them) and then calls ONE line:
//
//     all(out, a.n)
//
// and the light of the whole scene is right for that frame, whichever sequence it lies in. Every behaviour can also be called alone by its name
// (the list is `CALLS` at the foot of this file); a behaviour called alone does only its own share and does nothing outside its own stretch.
// The state itself can be read without drawing: lightsAt(n).
//
// THE LAWS IT KEEPS. A plain function of the scene's frame n: no memory, the same frame asked twice gives the same light. No frame is typed here:
// every moment is read from the take by its event's name, and what runs in the slowed stretch runs on the take's slowed clock (timeAt).
// It is built ON the effects kit's two calls (fx.lamps, fx.dark) and copies neither: the lamps and inserts go out and come on through fx.lamps, the
// dark's mark through fx.dark; what they do not give is here: a level for each board's general light (fx gives one for the whole table), the red of
// the firehouse, and the lights that have no lamp on the old table (the plate, the lamp over HQ's door, HQ's gold, the windows floor by floor).
// It edits no old file and puts no new thing on the table at rest: the new lights are true lights of the frame with no body (the part
// `pinball-lights`, made at the foot of this file), so with every one of them out the table is the approved table.
import * as THREE from 'three'
import type { PartMaker } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { anchorId } from '../../../table/draw'
import { APRON_Y, BALL, TIER_Y, floorZ, table } from '../../../table/layout'
import { CORPORATE_GOLD, CORPORATE_WHITE, CORPORATE_WINDOW, STREET_RED, STREET_SODIUM, type RGB } from '../../../table/real/lights/colours'
import { NAMES, at, has } from '../clock'
import * as fx from './fx'
import { ballAt, timeAt } from './path'

// ───────────────────────────── the take, by name ─────────────────────────────
// A name the take does not carry never happens (its frame is after every frame), and is listed in MISSING, so one lost name darkens one behaviour
// and not the whole scene.
export const MISSING: string[] = []
const f = (name: string): number => {
  if (has(name)) return at(name)
  if (!MISSING.includes(name)) MISSING.push(name)
  return Infinity
}
// The frames of a numbered run of names (`steelDrain.1`, `.2`, `.3`), from the take's list of frames.
const many = (stem: string): number[] => NAMES.filter((x) => x.name.startsWith(stem + '.')).map((x) => x.frame)

// ───────────────────────────── the measures (frames at 60 a second, levels 0 to 1) ─────────────────────────────
export const LIGHT = {
  // The room's own light on the table (the website's light of the old table's anchors): `dark` while every board is out, so the dark is a place and
  // never black (the cup, the lane and the plate are found), `lit` once the boards are lit; between the two by how lit the table is.
  room: { dark: 0.2, lit: 0.05 },
  // The dark at the cup: a low cool light with no body over the plunger cup while the table is dark, so the cup he sits in is found.
  apron: { dark: 0.07 },
  cup: { power: 1.2, reach: 3.5, lift: 1.6, colour: [0.55, 0.66, 0.9] as RGB },
  // A bank waking: it comes up over `rise` frames and throws a burst that dies over `burst` frames.
  wake: { rise: 5, burst: 14, flash: 0.55 },
  // The Office in the storm: each frame its lamps stand between `low` and 1; one frame in `dip` they fall to `deep`. After the storm they are left at `left`.
  storm: { low: 0.62, deep: 0.18, dip: 7, left: 0.8 },
  // The Office's bank bursts on a blow of a cup (`cupHit.N`) and dies in `fall` frames; brighter while the storm blows. A blow less than `gap` frames
  // after the last burst does not burst (the thunder's own rule), so the rattle is flashes with dark between and he stays the brightest thing.
  cups: { fall: 6, gap: 10, calm: 0.4, storm: 0.75 },
  // The firehouse while it holds him: its red stands at `held` and is thrown full on each thump and on the kick, dying over `fall` frames.
  house: { held: 0.45, fall: 9, power: 2.6, reach: 3.2 },
  // The drain's chase: a step every `step` seconds of the take's own clock, three steps inward (outer lamps, inner lamps, the plate); the lamps that are not lit stand at `rest`.
  chase: { step: 0.1, rest: 0.22 },
  // The plate Unemployment Office: its light, and the flash at each plunk dying over `fall` frames.
  plate: { power: 1.5, reach: 2.6, lift: 0.7, flash: 2.4, fall: 14 },
  // The lamp over HQ's revolving door: its light, the spike on the frame it changes (red at the strike, lit alone, gold at the blow) dying over `fall` frames.
  // It flashes again on the throw's own frame (rulings 4, J). Off until the strike (`white` 0; the director, 2:54 AM): the old table has no lamp there.
  door: { power: 3.2, white: 0, reach: 2.4, lift: 1.7, spike: 0.8, fall: 10, gold: 1.2, thrown: 0.8 },
  // HQ's gold: the light on its front.
  gold: { power: 1.4, reach: 3.4, lift: 2.6, flood: 2.6 },
  // A bank bursting on under the flight: its burst dies over `fall` frames.
  burst: { flash: 1, fall: 20 },
  // HQ's windows: floors, lit one after the other from the street to the roof.
  windows: { floors: 6, power: 1.3, reach: 2.2 },
  // The jackpot: every lamp strobes, one round every `period` frames (3 a second), each board a third of a round after the one above, never under `low`.
  jackpot: { period: 20, low: 0.3, flash: 0.5 },
  // The flipper lit at a click: from `before` frames before the click to `after` frames after it.
  flipper: { before: 12, after: 12, power: 4, reach: 1.8, lift: 0.9, colour: [1, 0.93, 0.8] as RGB },
  // A blow read by what it leaves behind: the thing he struck stays lit for `frames` frames after he has gone (T34, point 3).
  blow: { frames: 12, power: 2, reach: 1.8, lift: 0.6 }
}
// The blows that stay lit behind him, in the order of his line.
export const BLOWS_LIT = ['slingCrack', 'slingHazard', 'loansBlow'] as const

// ───────────────────────────── small tools ─────────────────────────────
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v))
const ease = (u: number): number => { const t = clamp(u); return t * t * (3 - 2 * t) }
/** 1 on the frame of `from`, falling to 0 over `frames`; 0 before it. */
const fall = (n: number, from: number, frames: number): number => (n < from ? 0 : clamp(1 - (n - from) / frames) ** 2)
/** A fixed number from 0 to 1 for a whole number: the same in, the same out. */
const hash = (i: number, salt = 0): number => { const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return s - Math.floor(s) }
const mix = (a: RGB, b: RGB, u: number): RGB => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const px = (v: number): number => v * BALL
type Triple = [number, number, number]
const ONE: Triple = [1, 1, 1]
const NONE: Triple = [0, 0, 0]
// The boards in the effects kit's order: Corporate, the Office, the Street.
const WAKES = ['lampCorporate', 'lampOffice', 'lampStreet'] as const
const BURSTS = ['burstCorporate', 'burstOffice', 'burstStreet'] as const

// ───────────────────────────── the state of the light on a frame ─────────────────────────────
export interface Lamp1 { level: number; colour: RGB }
export interface Lights {
  /** How lit each board's lamps and general light are, [Corporate, the Office, the Street], 0 to 1. */
  banks: Triple
  /** The burst of light on each board, same order, 0 to 1. */
  flash: Triple
  /** The dark's level for the effects kit's mark, 0 (all lit) to 1 (all out). */
  dark: number
  /** The room's own light on the table, 0 to 1: the level the dark is set by. */
  room: number
  /** The plate Unemployment Office's light: 1 lit, over 1 at a flash. */
  plate: number
  /** The lamp over HQ's revolving door. */
  doorLamp: Lamp1
  /** HQ's gold on its front: 1 lit, over 1 at the flood. */
  hqGold: number
  /** The firehouse's red, 0 to 1. */
  houseRed: number
  /** The drain's chase: which step is lit (0 the outer lamps, 1 the inner, 2 the plate), or -1 when it does not run. */
  chase: number
  /** How much of HQ's windows is lit, from the street up, 0 to 1. */
  windows: number
  /** The right Street flipper lit at a click, 0 to 1. */
  flipper: number
}

// The parts of the state, each the whole of one behaviour.
const wakeAt = (n: number): { banks: Triple; flash: Triple } => {
  const b = WAKES.map((w) => ease((n - f(w) + 1) / LIGHT.wake.rise)) as Triple
  const fl = WAKES.map((w) => LIGHT.wake.flash * fall(n, f(w), LIGHT.wake.burst)) as Triple
  return { banks: b, flash: fl }
}
const stormAt = (n: number): number => {
  const a = f('stormStart'), b = f('edge2')
  if (n < a) return 1
  if (n >= b) return LIGHT.storm.left
  const i = Math.floor(n)
  const dip = hash(i, 1) < 1 / LIGHT.storm.dip
  return dip ? LIGHT.storm.deep : LIGHT.storm.low + (1 - LIGHT.storm.low) * hash(i, 2)
}
// Out from `lampsOut` (12 frames after the third steel blow, by the take's name) until the board's own burst under the flight.
const outAt = (n: number): Triple => BURSTS.map((b) => (n >= f('lampsOut') && n < f(b) ? 0 : 1)) as Triple
const burstAt = (n: number): Triple => BURSTS.map((b) => LIGHT.burst.flash * fall(n, f(b), LIGHT.burst.fall)) as Triple
const jackpotAt = (n: number): { banks: Triple; flash: Triple; on: boolean } => {
  if (n < f('windowFirst')) return { banks: ONE, flash: NONE, on: false }
  const u = (n - f('windowFirst')) / LIGHT.jackpot.period
  const wave = (k: number): number => 0.5 + 0.5 * Math.cos(2 * Math.PI * (u - k / 3))
  const b = [0, 1, 2].map((k) => LIGHT.jackpot.low + (1 - LIGHT.jackpot.low) * wave(k)) as Triple
  const fl = [0, 1, 2].map((k) => LIGHT.jackpot.flash * wave(k) ** 4) as Triple
  return { banks: b, flash: fl, on: true }
}
const plateAt = (n: number): number => {
  if (n < f('lampPlate')) return 0
  let v = ease((n - f('lampPlate') + 1) / LIGHT.wake.rise) + 0.6 * fall(n, f('lampPlate'), LIGHT.wake.burst)
  for (const d of many('steelDrain')) v += LIGHT.plate.flash * fall(n, d, LIGHT.plate.fall)
  return v
}
const doorLampAt = (n: number): Lamp1 => {
  const spike = (from: number): number => 1 + LIGHT.door.spike * fall(n, from, LIGHT.door.fall)
  if (n >= f('hqStrike')) return { level: LIGHT.door.gold * spike(f('hqStrike')), colour: CORPORATE_GOLD }
  if (n >= f('doorLit')) return { level: spike(f('doorLit')), colour: STREET_RED }
  if (n >= f('lampsOut')) return { level: 0, colour: STREET_RED }
  // Red on the strike's own frame (T30, point 3).
  if (n >= f('doorStrike')) return { level: spike(f('doorStrike')) + LIGHT.door.thrown * fall(n, f('doorThrow'), LIGHT.door.fall), colour: STREET_RED }
  return { level: LIGHT.door.white * ease((n - f('lampCorporate') + 1) / LIGHT.wake.rise), colour: CORPORATE_WHITE }
}
const hqGoldAt = (n: number): number => {
  if (n >= f('hqStrike')) return 1 + LIGHT.gold.flood * ease((n - f('hqStrike')) / 12)
  if (n >= f('lampsOut')) return n >= f('burstCorporate') ? 1 : 0
  return ease((n - f('lampCorporate') + 1) / LIGHT.wake.rise)
}
const houseRedAt = (n: number): number => {
  let v = n >= f('houseSlam') && n < f('houseKick') ? LIGHT.house.held : 0
  // Red on the slam's own frame (T33, point 4), on each thump and on the kick.
  for (const t of [f('houseSlam'), ...many('houseThump'), f('houseKick')]) v = Math.max(v, fall(n, t, LIGHT.house.fall))
  return v
}
// The chase runs from the Student Loans blow to the first click, on the take's own clock: where the film slows, it slows; at a tenth it all but stands.
const chaseAt = (n: number): number => {
  if (n < f('loansBlow') || n >= f('click1')) return -1
  return Math.floor((timeAt(n) - timeAt(f('loansBlow'))) / LIGHT.chase.step) % 3
}
const windowsAt = (n: number): number => {
  const a = f('windowFirst'), b = f('windowsRoof')
  if (n < a) return 0
  const floors = LIGHT.windows.floors
  return b > a ? clamp((1 + Math.floor(((n - a) / (b - a)) * (floors - 1))) / floors) : 1
}
const flipperAt = (n: number): number => {
  let v = 0
  for (const c of ['click1', 'click2', 'click3']) {
    const t = f(c)
    if (n >= t - LIGHT.flipper.before && n < t + LIGHT.flipper.after) v = Math.max(v, n < t ? 0.35 * ease((n - (t - LIGHT.flipper.before)) / 6) : 0.35 + 0.65 * fall(n, t, LIGHT.flipper.after))
  }
  return v
}

const cupsAt = (n: number): number => {
  let v = 0
  let last = -Infinity
  for (const t of many('cupHit')) {
    if (t - last < LIGHT.cups.gap) continue
    last = t
    if (n >= t && n < t + LIGHT.cups.fall) v = Math.max(v, fall(n, t, LIGHT.cups.fall))
  }
  return v * (n >= f('stormStart') && n < f('edge2') ? LIGHT.cups.storm : LIGHT.cups.calm)
}

/** THE LIGHT OF THE SCENE ON A FRAME: every behaviour together. */
export function lightsAt(n: number): Lights {
  const w = wakeAt(n), o = outAt(n), b = burstAt(n), j = jackpotAt(n)
  const storm: Triple = [1, stormAt(n), 1]
  const banks = [0, 1, 2].map((k) => clamp(w.banks[k]! * storm[k]! * o[k]! * j.banks[k]!)) as Triple
  const cups: Triple = [0, cupsAt(n), 0]
  const flash = [0, 1, 2].map((k) => clamp(Math.max(w.flash[k]!, b[k]!, j.flash[k]!, cups[k]!) * o[k]!)) as Triple
  const door = doorLampAt(n)
  const dark = j.on ? 0 : clamp(1 - Math.max(...banks))
  // In the jackpot the lights with no lamp of the old table strobe with Corporate's bank.
  const strobe = j.on ? j.banks[0] : 1
  return {
    banks,
    flash,
    // The strobe of the jackpot is not the dark: the dark's own things (the room's level, the cup's light, the apron's shade) stay out of it.
    dark,
    room: LIGHT.room.lit + (LIGHT.room.dark - LIGHT.room.lit) * dark,
    plate: plateAt(n) * (j.on ? j.banks[2] : 1),
    doorLamp: { level: door.level * strobe, colour: door.colour },
    hqGold: hqGoldAt(n) * strobe,
    houseRed: houseRedAt(n),
    chase: chaseAt(n),
    windows: windowsAt(n),
    flipper: flipperAt(n)
  }
}

/** What a table cell may hand the old table's drawing (movingShapes' `glow` and `website`): the three boards' levels and the room's own light on the frame. `all` sets both itself and does not need them. */
export const tableLevels = (n: number): Triple => lightsAt(n).banks
export const roomLevel = (n: number): number => lightsAt(n).room

// ───────────────────────────── putting it on the draw list ─────────────────────────────
const TIERS = ['corporate', 'office', 'street'] as const
const ANCHORS = ['marquee', ...TIERS].map((z) => anchorId('table-lights', z))
const BEACON_IDLE = 0.35
const PART = 'pinball-lights'
const put = (out: DrawList, s: Shape): void => {
  const i = out.findIndex((o) => o.id === s.id)
  if (i >= 0) out[i] = s
  else out.push(s)
}
// A true light of the frame with no body: where it stands (balls across, balls down the page, pixels up), its power, colour and reach in balls.
const light = (out: DrawList, id: string, x: number, y: number, z: number, power: number, colour: RGB, reach: number): void => {
  if (!(power > 0.003)) return
  put(out, { id: `${PART}.${id}`, part: PART, kind: 'box', x: px(x), y: px(y), w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [power, colour[0], colour[1], colour[2], px(reach)] })
}
const top = (out: DrawList, id: string, otherwise: number): number => out.find((s) => s.id === id)?.z1 ?? otherwise

// Where the lights with no lamp of the old table stand, read from the old table's own layout.
const model = (id: string) => { const m = table.models.find((x) => x.id === id); if (!m) throw new Error(`table-lights: the table has no model "${id}"`); return m }
const HQ = model('corporate.hq')
const HOUSE = model('street.firehouse')
const REVOLVING = table.holds.find((h) => h.id === 'corporate.revolving')
const FLIPPER = table.flippers.find((x) => x.id === 'street.flipper.right')
const PLATE = { x: 10, y: APRON_Y + 0.5 }
const DOOR = { x: REVOLVING ? REVOLVING.c[0] : HQ.box[0] + HQ.box[2] / 2, y: (REVOLVING ? REVOLVING.c[1] : HQ.box[1] + HQ.box[3] + 1.6) - 0.35 }
const lampId = (id: string): string => `lamp.${id}`
const CHASE_LAMPS: string[][] = [
  ['street.lane.lamp.left.1', 'street.lane.lamp.right.1'].map(lampId),
  ['street.lane.lamp.left.2', 'street.lane.lamp.right.2'].map(lampId)
]

// The boards' general light, each board its own: the anchors of the old table's lights carry it ([general, website, flash, red, blue]).
// The second number is the room's own light: the level the dark is set by.
function general(out: DrawList, banks: Triple, flash: Triple, red: number, room: number): void {
  for (const s of out) {
    if (s.part !== 'table-lights' || s.kind !== 'anchor' || !s.v) continue
    const k = (TIERS as readonly string[]).indexOf(s.id.slice(s.id.lastIndexOf('.') + 1))
    const g = k < 0 ? Math.max(...banks) : banks[k]!
    const idle = k === 2 ? g * BEACON_IDLE : 0
    s.v = [g, room, k < 0 ? 0 : flash[k]!, k === 2 ? Math.max(idle, red) : 0, idle]
  }
}
// The lamps and inserts through the effects kit; the anchors are kept from it, for `general` sets them board by board.
function bank(out: DrawList, banks: Triple, flash: Triple): void {
  fx.lamps(out, { banks, flash, keep: ANCHORS })
}
function scale(out: DrawList, by: Triple, flash: Triple = NONE, red = 0): void {
  bank(out, by, flash)
  for (const s of out) {
    if (s.part !== 'table-lights' || s.kind !== 'anchor' || !s.v) continue
    const k = (TIERS as readonly string[]).indexOf(s.id.slice(s.id.lastIndexOf('.') + 1))
    const g = k < 0 ? Math.max(...by) : by[k]!
    s.v = s.v.map((v, i) => (i === 1 ? v : i === 2 ? Math.max(v * g, k < 0 ? 0 : flash[k]!) : i === 3 && k === 2 ? Math.max(v * g, red) : v * g))
  }
}

// ───────────────────────────── the lights with no lamp of the old table ─────────────────────────────
// The pale apron at the player's end keeps its white when the room's light falls (the old table's own rule); in the dark it falls with the lamps,
// by the old table's own option `show.apron` (src/table/real/frame/index.ts).
function apronShade(out: DrawList, dark: number): void {
  if (dark <= 0) return
  const was = out.find((s) => s.id === 'show.apron')?.v?.[0] ?? 1
  put(out, { id: 'show.apron', part: 'table-lights', kind: 'box', x: 0, y: 0, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [was * (1 - dark * (1 - LIGHT.apron.dark))] })
}
// The plunger cup is where the path has him on `lampPlate`: he sits in it then.
function cupLight(out: DrawList, n: number, dark: number): void {
  if (dark <= 0 || n >= f('lampCorporate') + LIGHT.wake.rise) return
  const c = ballAt(f('cupCatch'))
  light(out, 'cup', c.x - 0.4, c.y - 0.5, px(c.z + LIGHT.cup.lift), LIGHT.cup.power * dark, LIGHT.cup.colour, LIGHT.cup.reach)
}
function plateLight(out: DrawList, level: number): void {
  light(out, 'plate', PLATE.x, PLATE.y, top(out, 'drain.plate', px(floorZ(2)) + 24) + px(LIGHT.plate.lift), LIGHT.plate.power * level, STREET_SODIUM, LIGHT.plate.reach)
}
function doorLight(out: DrawList, l: Lamp1): void {
  light(out, 'door', DOOR.x, DOOR.y, px(floorZ(0) + LIGHT.door.lift), LIGHT.door.power * l.level, l.colour, LIGHT.door.reach)
}
function goldLight(out: DrawList, level: number): void {
  light(out, 'gold', HQ.box[0] + HQ.box[2] / 2, HQ.box[1] + HQ.box[3] + 0.9, px(floorZ(0) + LIGHT.gold.lift), LIGHT.gold.power * level, CORPORATE_GOLD, LIGHT.gold.reach)
}
function houseLight(out: DrawList, level: number): void {
  light(out, 'house', HOUSE.box[0] + HOUSE.box[2] / 2, HOUSE.box[1] + HOUSE.box[3] + 0.7, px(floorZ(2) + 1.1), LIGHT.house.power * level, STREET_RED, LIGHT.house.reach)
}
// STAND-IN: three lights rising up HQ's front, lit as the floors are reached. The windows themselves lit floor by floor need an option in the
// old table's lights (asked of its owner); `lightsAt(n).windows` is the number that option will read.
function windowLights(out: DrawList, share: number, strobe: number): void {
  for (let i = 0; i < 3; i++) {
    const lit = clamp(share * 3 - i)
    light(out, `window.${i + 1}`, HQ.box[0] + HQ.box[2] / 2, HQ.box[1] + HQ.box[3] + 0.6, px(floorZ(0) + (HQ.h * (i + 0.6)) / 3), LIGHT.windows.power * lit * strobe, mix(CORPORATE_WINDOW, CORPORATE_GOLD, 0.5), LIGHT.windows.reach)
  }
}
function flipperLight(out: DrawList, level: number): void {
  if (!FLIPPER) return
  light(out, 'flipper', FLIPPER.pivot[0] - 0.9, FLIPPER.pivot[1] + 0.35, px(floorZ(2) + LIGHT.flipper.lift), LIGHT.flipper.power * level, LIGHT.flipper.colour, LIGHT.flipper.reach)
}
// A blow left lit: a light where he was on the blow's own frame (the path's place, so it is on the thing he struck), dying over the frames after.
function blowLights(out: DrawList, n: number): void {
  BLOWS_LIT.forEach((name, i) => {
    const t = f(name)
    if (n < t || n >= t + LIGHT.blow.frames) return
    const b = ballAt(t)
    // The path does not reach this blow yet: no place to light.
    if (b.st === 'end') return
    light(out, `blow.${i + 1}`, b.x, b.y, px(b.z + LIGHT.blow.lift), LIGHT.blow.power * (0.4 + 0.6 * fall(n, t, LIGHT.blow.frames)), STREET_SODIUM, LIGHT.blow.reach)
  })
}
// The chase's lamps: the lit step at the board's level, the others at rest. Call after the lamps have their board's level.
function chaseLamps(out: DrawList, step: number): void {
  if (step < 0) return
  CHASE_LAMPS.forEach((ids, i) => {
    for (const s of out) if (ids.includes(s.id) && s.v) s.v = [s.v[0]! * (i === step ? 1 : LIGHT.chase.rest), ...s.v.slice(1)]
  })
}

// ───────────────────────────── THE CALLS ─────────────────────────────
/** THE WHOLE LIGHT OF THE FRAME. One line in a table cell, after the table has drawn. It is right whatever levels the cell drew the table with: the lamps, each board's general light and the room's own light are set here. */
export function all(out: DrawList, n: number): void {
  const l = lightsAt(n)
  // Every lamp back to full, so the answer does not hang on what the cell handed the old table.
  for (const s of out) if (s.part === 'table-lights' && s.id.startsWith('lamp.') && s.v && s.v.length > 0) s.v = [1, ...s.v.slice(1)]
  const most = Math.max(...l.banks)
  const share = (most > 0 ? l.banks.map((b) => b / most) : NONE) as Triple
  bank(out, l.dark > 0 ? share : l.banks, l.flash)
  if (l.dark > 0) fx.dark(out, { level: l.dark, keep: ANCHORS })
  general(out, l.banks, l.flash, l.houseRed * (most > 0 ? 1 : 0), l.room)
  chaseLamps(out, l.chase)
  cupLight(out, n, l.dark)
  apronShade(out, l.dark)
  plateLight(out, l.plate * (l.chase < 0 ? 1 : l.chase === 2 ? 1.5 : 0.7))
  doorLight(out, l.doorLamp)
  goldLight(out, l.hqGold)
  houseLight(out, l.houseRed)
  windowLights(out, l.windows, n >= f('windowFirst') ? jackpotAt(n).banks[0] : 1)
  flipperLight(out, l.flipper)
  blowLights(out, n)
}

/** THE DARK TABLE at the start: every board out until its bank wakes, and the effects kit's dark for what burns. Nothing after `lampCorporate`. */
export function darkTable(out: DrawList, n: number): void {
  if (n >= f('lampCorporate') + LIGHT.wake.rise) return
  const w = wakeAt(n)
  fx.dark(out, { level: 1 - Math.max(...w.banks), keep: [...ANCHORS, ...out.filter((s) => s.id.startsWith('lamp.') || s.id.startsWith('insert.')).map((s) => s.id)] })
  cupLight(out, n, 1 - Math.max(...w.banks))
  apronShade(out, 1 - Math.max(...w.banks))
}
/** THE FOUR BANKS WAKING from the bottom up: the plate (`lampPlate`), the Street (`lampStreet`), the Office (`lampOffice`), Corporate with HQ's gold and the lamp over its door (`lampCorporate`). */
export function wake(out: DrawList, n: number): void {
  const w = wakeAt(n)
  scale(out, w.banks, w.flash)
  if (n < f('lampsOut')) {
    plateLight(out, Math.min(plateAt(n), 1.6))
    if (n < f('doorStrike')) doorLight(out, doorLampAt(n))
    goldLight(out, hqGoldAt(n))
  }
}
/** THE PLATE UNEMPLOYMENT OFFICE'S LIGHT: lit at `lampPlate`, left on in the blackout, flashing at each plunk (`steelDrain.1` to `.3`). */
export function plate(out: DrawList, n: number): void { plateLight(out, plateAt(n)) }
/** THE LAMP OVER HQ'S REVOLVING DOOR: lit with Corporate, red on `doorStrike`'s own frame, out at `lampsOut`, lit alone at `doorLit`, gold at `hqStrike`. */
export function doorLamp(out: DrawList, n: number): void { doorLight(out, doorLampAt(n)) }
/** HQ'S GOLD on its front: lit with Corporate (`lampCorporate`), out in the blackout, back with Corporate's burst, flooding from `hqStrike`. */
export function hqGold(out: DrawList, n: number): void { goldLight(out, hqGoldAt(n)) }
/** THE OFFICE'S LAMPS FLICKERING IN THE STORM, from `stormStart` to `edge2`, and left low after it. */
export function storm(out: DrawList, n: number): void { scale(out, [1, stormAt(n), 1]) }
/** THE FIREHOUSE FLASHING RED: held red while it holds him (`houseSlam` to `houseKick`), full on each thump (`houseThump.1`, `.2`) and on the kick. */
export function houseFlash(out: DrawList, n: number): void {
  const r = houseRedAt(n)
  if (r <= 0) return
  scale(out, ONE, NONE, r)
  houseLight(out, r)
}
/** THE DRAIN'S LAMPS CHASING INWARD, from `loansBlow` to `click1`, on the take's slowed clock. */
export function drainChase(out: DrawList, n: number): void {
  const step = chaseAt(n)
  if (step < 0) return
  chaseLamps(out, step)
  plateLight(out, plateAt(n) * (step === 2 ? 1.5 : 0.7))
}
/** EVERY LAMP SNAPPING OUT at `lampsOut` (12 frames after the third steel blow), the plate left on and flashing at each plunk; each board stays out until its own burst. */
export function lampsOut(out: DrawList, n: number): void {
  const o = outAt(n)
  if (Math.min(...o) >= 1) return
  scale(out, o)
  if (Math.max(...o) <= 0) fx.dark(out, { level: 1, keep: ANCHORS })
  plateLight(out, plateAt(n))
}
/** THE BANKS BURSTING ON under the flight, board by board: the Street (`burstStreet`), the Office (`burstOffice`), Corporate (`burstCorporate`). */
export function bursts(out: DrawList, n: number): void {
  const b = burstAt(n)
  if (Math.max(...b) > 0) scale(out, ONE, b)
}
/** HQ'S WINDOWS LIGHTING FLOOR BY FLOOR, from the street (`windowFirst`) to the roof (`windowsRoof`). A stand-in today: lights rising up HQ's front. */
export function hqWindows(out: DrawList, n: number): void { windowLights(out, windowsAt(n), 1) }
/** EVERY LAMP STROBING IN THE JACKPOT, from `windowFirst`: three rounds a second, board after board. */
export function jackpot(out: DrawList, n: number): void {
  const j = jackpotAt(n)
  if (j.on) scale(out, j.banks, j.flash)
}
/** THE RIGHT STREET FLIPPER LIT AT A CLICK (`click1`, `click2`, `click3`): found in the dark before the click, bright on it (T31, point 1). */
export function flipperLit(out: DrawList, n: number): void { flipperLight(out, flipperAt(n)) }

/** THE BLOWS LEFT LIT BEHIND HIM: the hazard slingshot (`slingHazard`) and Student Loans (`loansBlow`) stay lit 12 frames after he has gone (T34, point 3). */
export function blowsLit(out: DrawList, n: number): void { blowLights(out, n) }

/** Every call by its name, for a cell or a sheet that asks by name. */
export const CALLS = { all, darkTable, wake, plate, doorLamp, hqGold, storm, houseFlash, drainChase, lampsOut, bursts, hqWindows, jackpot, flipperLit, blowsLit } as const
export type CallName = keyof typeof CALLS

// ───────────────────────────── the maker of the lights with no body ─────────────────────────────
// A shape of the part `pinball-lights` is a true light of the frame and nothing else: nothing is built that could be seen at rest.
export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: () => 'light',
    make: () => new THREE.Object3D(),
    pose: (_o, s, ctx) => {
      const v = s.v
      if (!v || v.length < 5 || !(v[0]! > 0)) return
      ctx.light({ x: s.x, y: s.y, z: s.z0, colour: [v[1]!, v[2]!, v[3]!], power: v[0]!, reach: v[4]!, shadow: false })
    }
  }
}
