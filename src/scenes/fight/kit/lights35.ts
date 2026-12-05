// FIGHT SCENE, THE LATER LIGHT: the light of bars 35 to 41 of the plan of 53 bars, as ONE function of the finish helper's for the thin
// cell that wiring writes in the new sequence's folder. The cell calls lightsOfLate and nothing else.
// SCRATCH, UNREAD: behind its switch, off. Tested, not drawn. No new look: the machine's whole fire here is ONE FAMILY, the kit's band
// (a white core in its own light) as the machine's beam has it: the bolt and each heavy shot with the round head at its front, the two
// side shots without; a heavy shot lands as his hand blast lands; the light on the pillar's foot is the kit's
// white (no light is laid on the deck under him); the blast of 40.4 is his hand blast's own landing. Only the places, the sizes and the times are set here.
// A plain function of the frame: nothing is kept from frame to frame. No frame is typed: every place in the music is asked of the clock the
// cell stands under, by its name ('39.2+'); a frame that is an owner's (a shot's landing, the pillar's giving) is handed in by its cell.
// THE PLACES ARE THE OWNERS': each thing is drawn where the cell hands its place in, and not at all where it hands none. One stand-in
// only: pillar 3's foot, the plan's own figure, and that only once the cell says where the beam comes from.
import type { Shape } from '../../../stage/types'
import { SEEN_SMALL, STRIKE, lightsOf, seenBy, shapeOf, shotsOf, type Ray, type Sheath, type Strike } from './beams'

export interface Place { x: number; y: number; z: number }
export interface Clock { at: (place: string) => number; fps: number }
/** A contact as its owners hand it in: the place where striker and struck meet, and where the blow comes from on the page (left out: the row's own way). */
export interface Touch extends Place { from?: { x: number; y: number } }
/**
 * A heavy shot in flight, as its owner lays it on this frame: its place, how far it has come (1: it has landed and is drawn no more), the
 * way it flies on the page (`heading`, radians, as Math.atan2(dy, dx) gives it) and how steeply it rises (`climb`: the rise for each
 * pixel flown on the page; falling is below nought; left out: level; without end: straight up or straight down). A shot with no heading,
 * or with a climb that is no number, is not drawn: its line is not guessed. `speed`: how many pixels it flies through the room on this
 * frame; read only while STREAK is on.
 */
export interface Flying extends Place { u: number; heading?: number; climb?: number; speed?: number }
/** A heavy shot's landing: its frame (the owner's, from the clock), its place, where it came from on the page, and whether it lands on him. */
export interface Landed extends Place { frame: number; from?: { x: number; y: number } | null; him?: boolean }
/** A bar as its owner lays it on this frame: from the mouth to where its head or its end is. */
export interface Bar extends Place { toX: number; toY: number; toZ: number }
/**
 * What the owners' cells say of this frame (the thin cell hands it over). `at`: the place of each contact of ROWS, under its name in
 * the music ('37.3'), from the two bodies' owners. `heavy`: the six heavy shots of the volley in flight. `landed`:
 * their landings. `bolt`: the bolt of 39.2+, from the middle mouth to its head. `back`: his back, where the bolt lands (left out: the
 * bolt's own end). `sides`: the two side shots of the strafing run, each from its mouth to the floor where it strikes on this frame.
 * `deck`: the deck under his feet on 36.1, where the machine's second form breaks out (taken, and nothing is drawn there while DECK.lit is false). `palms`: the place between his cupped hands, and `glow`: how strong the light there is, nought to 1 (both
 * his body's owner's, by frame; before the blast of 40.4). `plate`: the place on the helm his blast of 40.4 goes into; `he`: his middle (its sparks fly back to him).
 * `foot`: pillar 3's foot; `beam`: where the beam that lights it comes from on the page; `gives`: the frame the pillar gives. `pose`: the
 * camera of the frame (the flashes keep their size in the picture).
 */
export interface Who {
  at?: Readonly<Record<string, Touch | null | undefined>>
  heavy?: readonly (Flying | null | undefined)[]
  landed?: readonly (Landed | null | undefined)[]
  bolt?: Bar | null
  back?: Place | null
  sides?: readonly (Bar | null | undefined)[]
  deck?: Place | null
  palms?: Place | null
  glow?: number
  plate?: Place | null
  he?: { x: number; y: number } | null
  foot?: Place | null
  beam?: { x: number; y: number } | null
  gives?: number
  pose?: { eye: readonly number[]; target: readonly number[]; fov: number } | null
}

export const LATE = { on: false }
// The names of the shapes: their own, so none takes the place of a beams cell's shape or of a blow's light on the same frame.
export const LATE_ID = { shot: 'fight-late-shot-', land: 'fight-late-land-', bolt: 'fight-late-bolt', struck: 'fight-late-struck-', side: 'fight-late-side-', blow: 'fight-late-blow-', deck: 'fight-late-deck', glow: 'fight-late-glow', blast: 'fight-late-blast', foot: 'fight-late-foot' } as const

// THE CONTACTS of a limb in these bars, as the plan's rows name them: each the kit's light of a blow, small on the frame of contact and
// whole on the next, drawn only where its owners hand its place in (no place is kept here). `him`: it lands on him, so its white carries
// no lamp; the other lands on the machine and keeps it. `way`: the way the blow travels on the page where no `from` is handed in (PICKED
// from the rows). `sweep`: it is swept across what it strikes, so its sparks fly on along its way.
//   37.3  his straight left on the helm beside the eye, along the page's width.
//   41.4  the foot swept across him, up the page and to the left.
interface Row { on: string; him: boolean; way: readonly [number, number]; sweep?: boolean }
export const ROWS: readonly Row[] = [
  { on: '37.3', him: false, way: [1, 0] },
  { on: '41.4', him: true, way: [-0.9, -0.44], sweep: true }
]
// How far off a blow's `from` is laid along its way: of no weight (only the way counts).
const OFF = 100
// THE HEAVY SHOTS (36.3 on): each a SHORT STREAK of the bolt's own make, lying along its line of flight as it arcs: the band, `long` px
// from its tail to its front (shorter at the start: it grows from `least` of that over the first `grow` of the flight, so no tail stands
// behind the mouth), a white core `core` px in half width in a light `light` cores wide, `k` strong, ripples running `run` radians a
// frame, the round head `head` px in radius at its front (nought: no head, a bare band; the bolt's `head` the same). Its lamp is out: six fly at once and the layer's lamps are five at most. `tint`:
// the colour of its light; none: the beams' own. Where one lands: his hand blast's own landing, sparks thrown back the way it came; on
// him, with no lamp (his face is never brighter). At most `most` are drawn. All PICKED; to be set on a strip in motion.
export const HEAVY = { long: 64, least: 0.25, grow: 0.12, core: 9, light: 2.2, k: 0.5, run: 0.5, head: 13 as number, most: 6, tint: null as readonly [number, number, number] | null }
// THE BAND BY SPEED, A TRIAL, off: on, a heavy shot's band is as long as the shot flies in `frames` frames (its `speed` times that), and
// never longer than HEAVY's own length on that frame, so a slow shot is a short stroke behind its head and not a rod. Under `least` px
// there is no band and the head flies alone. A shot with no speed handed in keeps HEAVY's length. Off, no speed is read at all.
export const STREAK = { on: false, frames: 2.5, least: 1 }
// THE BOLT (39.2+, the blow that puts him in the floor): the kit's band as the machine's beam has it, a white core `core` px in half
// width in a light `light` cores wide, `k` strong, its ripples running `run` radians a frame, with the beam's round head `head` px in
// radius at its front. On the landing it is `wide` wider and stronger within `up` frames and falls back over `down`, and the kit's light
// of a blow stands at his back, with no lamp, small on the frame of contact and whole on the next (the kit's SEEN_SMALL). The band's own lamp is out for the whole of it: it strikes him. `tint`: the colour of its
// light; none: the beams' own, as pass 8 shows the machine's band. All PICKED; to be set on a strip in motion.
export const BOLT = { on: '39.2+', core: 16, light: 2.4, k: 0.5, run: 0.5, head: 22, up: 2, down: 16, wide: 0.5, tint: null as readonly [number, number, number] | null }
// THE TWO SIDE SHOTS (38.4, the strafing run): each the same band, thin (`core`, `light`, `k`), from its mouth to the floor, with the
// sparks of a beam's strike where it meets the floor, thrown back toward the mouth (PICKED). `tint`: the colour of its light; none: the
// beams' own.
export const SIDE = { on: '38.4', core: 7, light: 2.2, k: 0.45, run: 0.5, most: 2, tint: null as readonly [number, number, number] | null }
// THE DECK UNDER HIS FEET ON 36.1 (the machine's second form breaking out under him; the burst itself is the machine's look): NO LIGHT
// IS LAID THERE. The deck under him is the plate of the machine's cap with its word on it, and a white there would lie on the letters.
// `lit` false: whatever the cell hands in as the deck, nothing is drawn. True lays the kit's white as a blow has it, on the beat's
// frame and the next, with no lamp and no sparks.
export const DECK = { on: '36.1', lit: false }
// THE LIGHT BETWEEN HIS CUPPED HANDS before the blast of 40.4: the kit's hand light, as before the blast of 33.4, `r` px in radius and
// `k` strong from the faintest to the whole of the strength his body's owner hands in; nothing where that strength is nought.
export const GLOW = { r: [8, 40], k: [0.35, 1] } as const
// HIS BLAST OF 40.4 (point blank, on the helm's left side): his hand blast's own landing at the plate. `lamp`: its white lights what
// stands near, as it always has (it lands on the machine); false puts that lamp out, should his face brighten beside it. The clock stops
// four frames there: the acted frame stands still, so this function says the same four times; nothing is done for it here.
export const BLAST = { on: '40.4', lamp: true }
// PILLAR 3'S FOOT (38.2): from `before` frames before the pillar gives, the beam's light is seen on its foot: the kit's white, `z` px
// over the floor, first `off` px out on the side the beam comes from, then on the foot's middle, growing from `r[0]` to `r[1]` px and
// from `alpha[0]` to `alpha[1]`; what stands before it hides it, so round the foot it shows on every side; its lamp lights the foot and
// the plate under it. From the frame the pillar gives it is gone within `gone` frames (the breaking is the room's). `after`: the pillar
// gives this many frames after 37.4+ where its owner hands in no frame (STATED to me). `stand`: the foot, the plan's own figure.
export const FOOT = { from: '37.4+', after: 36, before: 10, z: 8, off: 20, r: [12, 46], alpha: [0.35, 1], gone: 2, stand: { x: 563, y: 925, z: 0 } } as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))
const none = { his: null, its: null, ball: null, dome: null, white: null, spark: null } as const
const dark = (shape: Shape): number[] => [...(shape.v ?? []), 1]

/**
 * The shapes of the light of bars 35 to 41 for a frame of the scene: none, or as many as are alight, each under its own name. `n`: the
 * acted frame. `clock`: the clock's own `at` and frames a second. `who`: the places of the frame (Who). `tint`: the colour of the bolt's
 * light. `lamp`: whether the white of the blast of 40.4 lights what stands near. `fire`: the colours of the heavy shots' and the side
 * shots' light. `bySpeed`: whether a heavy shot's band is as long as its speed says (STREAK).
 */
export function lightsOfLate(n: number, clock: Clock, who: Who = {}, on: boolean = LATE.on, tint: readonly [number, number, number] | null = BOLT.tint, lamp: boolean = BLAST.lamp, fire: { heavy?: readonly [number, number, number] | null; sides?: readonly [number, number, number] | null } = { heavy: HEAVY.tint, sides: SIDE.tint }, bySpeed: boolean = STREAK.on): Shape[] {
  if (!on) return []
  const f = clock.at, fps = clock.fps
  const seen = (p: Place): number => seenBy(who.pose, p)
  const out: Shape[] = []

  // THE CONTACTS: each where its owners say it is, and not at all where they say nothing.
  const touches: Strike[] = []
  for (const row of ROWS) {
    const at = who.at?.[row.on]
    if (at) touches.push({ frame: f(row.on), x: at.x, y: at.y, z: at.z, from: at.from ?? { x: at.x - row.way[0] * OFF, y: at.y - row.way[1] * OFF }, him: row.him, sweep: row.sweep, flash: SEEN_SMALL })
  }
  lightsOf(n, fps, touches, seen).forEach((s, i) => out.push({ ...s, id: LATE_ID.blow + i }))

  // THE HEAVY SHOTS in flight, each a short streak along its own line of flight, and their landings.
  ;(who.heavy ?? []).slice(0, HEAVY.most).forEach((s, i) => {
    if (!s || s.u >= 1 || s.heading === undefined || !Number.isFinite(s.heading)) return
    const climb = s.climb ?? 0
    // A climb that is no number says nothing of the line. One without end is a line straight up or straight down: no way over the floor.
    if (Number.isNaN(climb)) return
    const sheer = !Number.isFinite(climb), flat = sheer ? 0 : 1 / Math.hypot(1, climb)
    const whole = HEAVY.long * mix(HEAVY.least, 1, clamp(s.u / HEAVY.grow, 0, 1))
    const long = bySpeed && s.speed !== undefined && Number.isFinite(s.speed) ? Math.min(whole, STREAK.frames * Math.max(0, s.speed)) : whole
    const dx = Math.cos(s.heading) * flat, dy = Math.sin(s.heading) * flat, dz = sheer ? Math.sign(climb) : climb * flat
    const its: Ray | null = !bySpeed || long >= STREAK.least ? { x: s.x - dx * long, y: s.y - dy * long, z: s.z - dz * long, toX: s.x, toY: s.y, toZ: s.z, power: 1, open: 1 / 3 } : null
    const sheathIts: Sheath | null = its ? { core: HEAVY.core, half: HEAVY.core * HEAVY.light, k: HEAVY.k, phase: -n * HEAVY.run } : null
    const head = HEAVY.head > 0 ? { x: s.x, y: s.y, z: s.z, r: HEAVY.head, alpha: 1 } : null
    if (!its && !head) return
    out.push({ ...shapeOf({ ...none, its, sheathIts, tintIts: fire.heavy ?? null, lamps: 0, ball: head }), id: LATE_ID.shot + i })
  })
  ;(who.landed ?? []).slice(0, HEAVY.most).forEach((l, i) => {
    if (!l || l.frame > n) return
    const shape = shotsOf(n, fps, [], [{ frame: l.frame, x: l.x, y: l.y, z: l.z }], null, l.from ?? null)
    if (shape) out.push({ ...shape, id: LATE_ID.land + i, v: l.him ? dark(shape) : shape.v })
  })

  // THE BOLT: the band from the mouth to its head, the head, and on the landing the light of a blow at his back.
  const lands = f(BOLT.on)
  if (who.bolt) {
    const b = who.bolt, t = n - lands
    const fire = t < 0 ? 0 : t < BOLT.up ? 0.5 + 0.5 * (t / BOLT.up) : Math.max(0, 1 - (t - BOLT.up) / BOLT.down) ** 2
    const core = BOLT.core * (1 + BOLT.wide * fire)
    const its: Ray = { x: b.x, y: b.y, z: b.z, toX: b.toX, toY: b.toY, toZ: b.toZ, power: 1, open: 1 / 3 }
    const sheathIts: Sheath = { core, half: core * BOLT.light, k: BOLT.k * (1 + BOLT.wide * fire), phase: -n * BOLT.run }
    out.push({ ...shapeOf({ ...none, its, sheathIts, tintIts: tint, lamps: 0, ball: BOLT.head > 0 ? { x: b.toX, y: b.toY, z: b.toZ, r: BOLT.head * (1 + BOLT.wide * fire), alpha: 1 } : null }), id: LATE_ID.bolt })
  }
  const struck = who.back ?? (who.bolt ? { x: who.bolt.toX, y: who.bolt.toY, z: who.bolt.toZ } : null)
  if (struck && who.bolt) lightsOf(n, fps, [{ frame: lands, x: struck.x, y: struck.y, z: struck.z, from: { x: who.bolt.x, y: who.bolt.y }, him: true, flash: SEEN_SMALL }], seen).forEach((s, i) => out.push({ ...s, id: LATE_ID.struck + i }))

  // THE TWO SIDE SHOTS: a thin band each, and the sparks where it meets the floor.
  const strafes = n - f(SIDE.on)
  ;(who.sides ?? []).slice(0, SIDE.most).forEach((b, i) => {
    if (!b || strafes < 0) return
    const its: Ray = { x: b.x, y: b.y, z: b.z, toX: b.toX, toY: b.toY, toZ: b.toZ, power: 1, open: 1 / 3 }
    const sheathIts: Sheath = { core: SIDE.core, half: SIDE.core * SIDE.light, k: SIDE.k, phase: -n * SIDE.run }
    out.push({ ...shapeOf({ ...none, its, sheathIts, tintIts: fire.sides ?? null, sparks: { x: b.toX, y: b.toY, z: b.toZ, back: Math.atan2(b.y - b.toY, b.x - b.toX), age: strafes / fps, k: 1 } }), id: LATE_ID.side + i })
  })

  // THE DECK UNDER HIS FEET: nothing, unless its figure is on.
  const lit = Math.floor(n - f(DECK.on) + 1e-6)
  if (DECK.lit && who.deck && lit >= 0 && lit < STRIKE.flash.seen.length) {
    const F = STRIKE.flash
    out.push({ ...shapeOf({ ...none, white: { ...who.deck, r: clamp(F.seen[lit]! / seen(who.deck), F.least, F.most), alpha: F.alpha[lit]! }, whiteLamp: false }), id: LATE_ID.deck })
  }

  // THE LIGHT BETWEEN HIS CUPPED HANDS, as strong as his body's owner says on this frame.
  const glow = clamp(who.glow ?? 0, 0, 1)
  if (who.palms && glow > 0) out.push({ ...shapeOf({ ...none, spark: { ...who.palms, r: mix(GLOW.r[0], GLOW.r[1], glow), k: mix(GLOW.k[0], GLOW.k[1], glow) } }), id: LATE_ID.glow })

  // HIS BLAST OF 40.4: his hand blast's own landing, at the plate.
  const fires = f(BLAST.on)
  if (who.plate && n >= fires) {
    const landed = shotsOf(n, fps, [], [{ frame: fires, x: who.plate.x, y: who.plate.y, z: who.plate.z }], null, who.he ?? null)
    if (landed) out.push({ ...landed, id: LATE_ID.blast, v: lamp ? landed.v : dark(landed) })
  }

  // PILLAR 3'S FOOT: only where the cell says where the beam comes from (no beam, no light of a beam).
  const gives = who.gives ?? f(FOOT.from) + FOOT.after, begins = gives - FOOT.before
  if (who.beam && n >= begins && n < gives + FOOT.gone) {
    const foot = who.foot ?? FOOT.stand
    const grown = clamp((n - begins) / FOOT.before, 0, 1), left = n < gives ? 1 : 1 - (n - gives + 1) / (FOOT.gone + 1)
    const far = Math.hypot(who.beam.x - foot.x, who.beam.y - foot.y) || 1, off = FOOT.off * (1 - grown)
    const at = { x: foot.x + ((who.beam.x - foot.x) / far) * off, y: foot.y + ((who.beam.y - foot.y) / far) * off, z: foot.z + FOOT.z }
    out.push({ ...shapeOf({ ...none, white: { ...at, r: mix(FOOT.r[0], FOOT.r[1], grown) * left, alpha: mix(FOOT.alpha[0], FOOT.alpha[1], grown) * left }, whiteHid: true }), id: LATE_ID.foot })
  }
  return out
}
