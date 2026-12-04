import * as THREE from 'three'
import { LAND, makeTube, TONGUE, TUBE, type Tube } from '../../../boss/finish/tube'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'

// THE FIGHT SCENE, the kit of the beams layer (the finish helper's file). FIRST PASS, BLOCKING: every new thing stands as the nearest thing that exists.
//   his beam            the old finishing beam's tube (src/boss/finish/tube.ts), called and not changed
//   the machine's beam  a second tube of the same kind, from the bores to the ball: one tube for its three beams, no braid (STAND-IN)
//   the ball            a hot white core with a falling glow, a soft round that faces the lens (STAND-IN)
//   the dome            a wide soft round on the floor that grows and thins, brightest in its middle, with no edge (STAND-IN)
//   the white           a soft round of white that grows from the core (STAND-IN)
//   the light between his hands   a small soft round in his beam's blue-white (STAND-IN). The old orb of his hands (src/cursor/stand/orb.ts) is the
//                                 nearer thing, but the old test of the legs rule (tests/b-finish.test.ts) lets no file outside the finish take that
//                                 folder in, and that test is kept as it is.
// THE GLOW (STAND-IN): the ball, the white and the hand light are each a soft round
// of light that faces the lens, a hot core with a falling glow and no hard edge; there is no flat disc among them.
// THE SMOKE (STAND-IN): when his beam has gone out, small pale lumps of smoke rise over his fists, two of them
// standing in the air at a time, as the old film's first fixed frame (12833) has them.
// THE SPARKS (STAND-IN): where his beam strikes the machine in bars 52 and 53, hot sparks are thrown back
// from the strike and fall. What lights the floor, him and the machine's
// front are the layer's lamps: true lights of the page's own pool (src/post/emitters.ts), the ball's and the white's throwing shadows.
// A cell gives the whole state of a frame as plain numbers (BeamsState); the maker keeps no memory from frame to frame: it sets every value on every pose.
// Places are page px on the 1920 by 1080 page (x right, y down) and px over the floor, as the contract's Spot.

// A beam from x, y, z to toX, toY, toZ. `toZ` left out: it ends at the height it starts at and lies flat over the floor.
export interface Ray { x: number; y: number; z: number; toX: number; toY: number; toZ?: number; power: number; open: number }
export interface Ball { x: number; y: number; z: number; r: number; alpha: number }
export interface Spark { x: number; y: number; z: number; r: number; k: number }
// The smoke of his hands after the beam: where his palms are, the seconds since the beam went out, and how thick it is, 0 to 1.
export interface Smoke { x: number; y: number; z: number; age: number; k: number }
// The sparks thrown from where a beam strikes: the place, the way back along the beam on the page (radians), the seconds since the strike, how many, 0 to 1.
// The glow about a beam (see THE SHEATH below).
export interface Sheath { half: number; k: number; phase: number; core: number }
// `burst`: the sparks of one hit (so that the hit is seen to land): all of them are thrown
// at once and once only, `fast` times as fast and `big` times as large (a far lens needs both), and each lives `life` seconds. Left out: they are
// thrown one after another for as long as the beam strikes. `split`: none of them flies nearer than this many radians to the line it is aimed
// along (two fans, one to each side: what stands on that line stays clear). `heavy`: how many times as fast they fall. Left out: 0 and 1.
// `streak`: each spark is drawn as a short streak along its own path, as long as it flies in this many seconds (a round point shows no way of flight). Left out: 0, a round point as before. `fan`: how wide each of the two fans is, radians
// (left out: what is left of 1.3 radians past `split`, as before). `glow`: how slowly a spark dims over its life, the power of what is left of it
// (left out: 1.2 as before; smaller keeps it bright longer).
export interface Sparks { x: number; y: number; z: number; back: number; age: number; k: number; burst?: { fast: number; big: number; life: number; split?: number; heavy?: number; streak?: number; fan?: number; glow?: number; chips?: readonly [number, number, number] } }
export interface BeamsState {
  // His beam, from his palms to the place it ends on; null: no beam.
  his: Ray | null
  // The machine's beam, from its bores to the place it ends on.
  its: Ray | null
  ball: Ball | null
  dome: Ball | null
  white: Ball | null
  // Whether what stands before the white hides it (the burst of 51.3 once it has run into the hull). Left out: nothing hides it.
  whiteHid?: boolean
  // How many times as tall as wide the white is, as the lens sees it. Left out: a round.
  whiteTall?: number
  // Whether the white throws its light on what stands near (its lamp). false: the round alone is drawn and nothing near it is lit (a strike that lands on him, so that the white does not light his face). Left out: it lights, as ever.
  whiteLamp?: boolean
  // His beam as a hot core in its own light (THE SHEATH): the half width of the light in px, how strong, where its ripples are (radians), and
  // the half width of the core in px. While it is given the old tube of his beam is not drawn. Left out: the old tube alone.
  sheath?: Sheath | null
  // The machine's beam as the same hot core in its own light (on bar 46 his band and the machine's old tube did not match where they met). While it is given the old tube of its beam is not drawn. Left out: the old tube.
  sheathIts?: Sheath | null
  // The colour of the light of the machine's band (red, green, blue, each 0 to 1); its core stays white. Left out: the beams' own blue.
  tintIts?: readonly [number, number, number] | null
  // How strong the layer's lamps are on this frame, as a share of their own power (a near lens needs less). Left out: whole.
  lamps?: number
  // How hot the layer's own white is on this frame, as a share: the band, the ball and the light at his hands. Under a near lens they fill the
  // picture and the picture's glow spreads their white over floor and sky alike (measured on 46.1); a cooler white stays in the beam. Left out: whole.
  cool?: number
  // The light between his hands before he fires.
  spark: Spark | null
  // The smoke that rises from his palms when the beam has gone out. Left out: none.
  smoke?: Smoke | null
  // The sparks of his beam's strike on the machine. Left out: none.
  sparks?: Sparks | null
}

// HIS HAND BLASTS (they had no drawing before this file). A shot in flight, as the fight helper's keys give it (the
// page place, the height, how far it has come, the frame it lands on), and a landing (its frame and place).
export interface Shot { x: number; y: number; z: number; u: number; lands: number }
export interface Landing { frame: number; x: number; y: number; z: number }

export const PART = 'fight-beams'
// His size for the tube: the old figure's own size is 1 here; the hero's kit may say otherwise later (PICKED for the first pass).
export const BIG = 1
const COLD: [number, number, number] = [0.72, 0.86, 1]
const WHITE: [number, number, number] = [1, 1, 1]
// The blue of the light about his beam: the old tube's edge, deeper than the lamps' cold white (PICKED by eye from the old tube's wall).
const BLUE: [number, number, number] = [0.3, 0.55, 1]

const ray = (r: Ray | null): number[] => (r ? [1, r.x, r.y, r.z, r.toX, r.toY, r.power, r.open, r.toZ ?? r.z] : [0, 0, 0, 0, 0, 0, 0, 0, 0])
const ball = (b: Ball | null): number[] => (b ? [1, b.x, b.y, b.z, b.r, b.alpha] : [0, 0, 0, 0, 0, 0])
const RAY = 9, BALL = 6
const HIS = 0, ITS = HIS + RAY, MID = ITS + RAY, DOME = MID + BALL, WHITE_AT = DOME + BALL, SPARK = WHITE_AT + BALL, SMOKE = SPARK + 6, SPARKS = SMOKE + 6, HID = SPARKS + 7, TALL = HID + 1, SHEATH = TALL + 1, LAMPS = SHEATH + 5, HITS = LAMPS + 1, COOL = HITS + 9, SHEATH_ITS = COOL + 1, LENGTH = SHEATH_ITS + 5

/** The one shape of the beams layer for a frame: an anchor that carries the state as numbers. A cell pushes it on the draw list. */
export function shapeOf(state: BeamsState): Shape {
  const s = state.spark, k = state.smoke, f = state.sparks
  const v = [...ray(state.his), ...ray(state.its), ...ball(state.ball), ...ball(state.dome), ...ball(state.white), ...(s ? [1, s.x, s.y, s.z, s.r, s.k] : [0, 0, 0, 0, 0, 0]), ...(k ? [1, k.x, k.y, k.z, k.age, k.k] : [0, 0, 0, 0, 0, 0]), ...(f ? [1, f.x, f.y, f.z, f.age, f.k, f.back] : [0, 0, 0, 0, 0, 0, 0]), state.whiteHid ? 1 : 0, state.whiteTall ?? 1, ...(state.sheath ? [1, state.sheath.half, state.sheath.k, state.sheath.phase, state.sheath.core] : [0, 0, 0, 0, 0]), state.lamps ?? 1, ...(f?.burst ? [1, f.burst.fast, f.burst.big, f.burst.life, f.burst.split ?? 0, f.burst.heavy ?? 1, f.burst.streak ?? 0, f.burst.fan ?? -1, f.burst.glow ?? 1.2] : [0, 1, 1, 0, 0, 1, 0, -1, 1.2]), state.cool ?? 1, ...(state.sheathIts ? [1, state.sheathIts.half, state.sheathIts.k, state.sheathIts.phase, state.sheathIts.core] : [0, 0, 0, 0, 0]),
    // One number more, past the list's own length, only where the white's lamp is put out: every other frame's list is as it was.
    // And three more past that, only where the machine's band has a colour of its own.
    // And three more past those, only where the sparks of a hit are chips: their colour. The three before them then hold the band's colour, its own blue where none is named.
    ...(state.whiteLamp === false || state.tintIts || f?.burst?.chips ? [state.whiteLamp === false ? 1 : 0] : []), ...(state.tintIts || f?.burst?.chips ? [...(state.tintIts ?? BLUE)] : []), ...(f?.burst?.chips ? [...f.burst.chips] : [])]
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v }
}

// A shot is the ball, small: a hot core with a falling glow, r px. Where it lands: a burst of white that opens from `burst.r[0]` to `burst.r[1]` px
// and is gone in `burst.frames` frames, and sparks thrown back toward him for `sparks` seconds (PICKED; no new look, no ring).
const SHOT = { r: 15, alpha: 0.8, burst: { frames: 9, r: [18, 60] }, sparks: 0.45 } as const
/**
 * The shape of his hand blasts for a frame, or null when there is none: the shot in flight, and the burst and sparks of the last one that landed.
 * `struck`: the true place of what it lands on at a frame, where the machine's cell gives it (else the landing's own place); `he`: where he is (the sparks fly back to him).
 */
export function shotsOf(n: number, fps: number, shots: readonly Shot[], landings: readonly Landing[], struck: ((n: number) => { x: number; y: number; z: number } | null) | null, he: { x: number; y: number } | null): Shape | null {
  let flying: Shot | null = null
  for (const s of shots) if (s.u < 1 && (!flying || s.u < flying.u)) flying = s
  let last: Landing | null = null
  for (const l of landings) if (l.frame <= n && (!last || l.frame > last.frame)) last = l
  const age = last ? n - last.frame : Infinity
  // The burst stands where the shot landed: the true place on the landing's own frame, not where the struck part has gone since.
  const true0 = last ? struck?.(last.frame) ?? null : null
  const hit = last && age <= SHOT.sparks * fps ? { x: true0?.x ?? last.x, y: true0?.y ?? last.y, z: true0?.z ?? last.z } : null
  if (!flying && !hit) return null
  const k = Math.min(1, age / SHOT.burst.frames)
  return shapeOf({
    his: null, its: null, dome: null, spark: null,
    ball: flying ? { x: flying.x, y: flying.y, z: flying.z, r: SHOT.r, alpha: SHOT.alpha } : null,
    white: hit && k < 1 ? { ...hit, r: SHOT.burst.r[0] + (SHOT.burst.r[1] - SHOT.burst.r[0]) * (1 - (1 - k) ** 2), alpha: (1 - k) ** 1.5 } : null,
    sparks: hit ? { ...hit, back: he ? Math.atan2(he.y - hit.y, he.x - hit.x) : Math.PI, age: age / fps, k: 1 } : null
  })
}

// THE LIGHT OF A BLOW (the light's share of a strike; one small cell reads the owners' cells and calls this). Where a limb, a blast or a body strikes: the kit's white, small, on the strike's own frame and the next,
// and the kit's sparks of one hit, short streaks thrown all at once, away from the striker in two fans to the sides of the blow's line, so the
// place of contact itself stays clear. No new look: the white of a shot's landing and the sparks of the hit that wins, at a blow's size.
// A strike as its owners name it: its frame (from the clock, never typed), the place of contact, and where the striker's blow comes from on
// the page (the sparks fly on from the contact, away from there).
// `him`: the blow lands on him, so the white is drawn with no lamp (his face is never brighter); left out, it lands on the machine and the lamp
// lights it. `frames`: how long its sparks live; left out, STRIKE.sparks.frames. `sweep`: the blow is swept across what it strikes, so its
// sparks fly ON along its way in one fan, STRIKE.sparks.sweep radians to each side; left out, they leave square to its way, to both sides.
// `flash`: the white's radius on the strike's frame and on the next, in place of STRIKE.flash.seen (SEEN_SMALL where the striker's limb must be seen).
// `chips`: what the blow throws up is bits of the floor, not sparks: the same lumps on the same ways, laid over the picture in this colour, with no light in them.
export interface Strike { frame: number; x: number; y: number; z: number; from: { x: number; y: number }; him?: boolean; frames?: number; sweep?: boolean; flash?: readonly [number, number]; chips?: readonly [number, number, number] }
// THE CHIPS: the grey of broken floor in the room's light (the room's kit has the same grey for its rocks), how nearly a chip hides what is under it, and how
// slowly it falls off from its middle (a chip is a body with an edge, not a glow). PICKED; to be set on a strip in motion.
export const CHIPS = { grey: [0.5, 0.52, 0.56], thick: 0.9, fall: 0.7 } as const
// `flash`: the white's radius and strength on the strike's frame and on the next, in px of the 1080 high picture as the lens sees it; never
// wider on the page than `most` (a near lens) nor narrower than `least`. `sparks`: as the hit that wins throws them (the finish cell's HIT),
// alive for `frames` frames. All PICKED; to be set on a strip in motion.
export const STRIKE = { flash: { seen: [48, 36], alpha: [1, 0.55], least: 10, most: 120 }, sparks: { frames: 16, r: 15, speed: 900, fast: [1, 12], big: [0.6, 6], split: Math.PI / 2, fan: 0.5, glow: 0.8, heavy: 3, streak: 2, sweep: 0.5 } } as const
// THE WHITE OF A BLOW WHERE A LIMB STRIKES (the longer fight's bars 29 to 41): on the frame of contact the striker's limb and the struck
// place must be seen, so the white is half its size there and whole on the frame after (PICKED; to be set on a strip in motion).
export const SEEN_SMALL = [STRIKE.flash.seen[0] / 2, STRIKE.flash.seen[0]] as const
/** How many px of the 1080 high picture one page px is at a place, under a lens (eye, target, fov as the contract's camera gives them); 1 where there is no lens. */
export function seenBy(pose: { eye: readonly number[]; target: readonly number[]; fov: number } | null | undefined, p: { x: number; y: number; z: number }): number {
  if (!pose) return 1
  const f = [pose.target[0]! - pose.eye[0]!, pose.target[1]! - pose.eye[1]!, pose.target[2]! - pose.eye[2]!]
  const long = Math.hypot(f[0]!, f[1]!, f[2]!)
  if (long < 1e-6) return 1
  const deep = ((p.x - 960 - pose.eye[0]!) * f[0]! + (540 - p.y - pose.eye[1]!) * f[1]! + (p.z - pose.eye[2]!) * f[2]!) / long
  return deep > 1 ? 1080 / (2 * deep * Math.tan((pose.fov * Math.PI) / 360)) : 1
}
// The light of ONE blow on frame `n`, or null when none of it is left: the flash on its frame and the next, the sparks for their life.
function lightOf(n: number, fps: number, blow: Strike, seen: ((p: { x: number; y: number; z: number }) => number) | undefined, id: string): Shape | null {
  // The acted frame is not always a whole number: the picture of the flash is the whole frame it lies in.
  const lit = Math.floor(n - blow.frame + 1e-6)
  const life = blow.frames ?? STRIKE.sparks.frames
  if (lit < 0 || lit >= life) return null
  const at = { x: blow.x, y: blow.y, z: blow.z }
  const scale = seen?.(at) ?? 1
  const clamp = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))
  const F = STRIKE.flash, S = STRIKE.sparks
  const shape = shapeOf({
    his: null, its: null, ball: null, dome: null, spark: null, ...(blow.him ? { whiteLamp: false } : {}),
    white: lit < F.seen.length ? { ...at, r: clamp((blow.flash ?? F.seen)[lit]! / scale, F.least, F.most), alpha: F.alpha[lit]! } : null,
    sparks: { ...at, back: Math.atan2(at.y - blow.from.y, at.x - blow.from.x), age: (n - blow.frame) / fps, k: 1, burst: { streak: S.streak / fps, split: blow.sweep ? 0.001 : S.split, fan: blow.sweep ? S.sweep : S.fan, glow: S.glow, heavy: S.heavy, fast: clamp(S.speed / (200 * scale), S.fast[0], S.fast[1]), big: clamp(S.r / (6 * scale), S.big[0], S.big[1]), life: life / fps, ...(blow.chips ? { chips: blow.chips } : {}) } }
  })
  return id === PART ? shape : { ...shape, id }
}
/**
 * The shape of the light of the last blow that has landed by frame `n`, or null when there is none to show. `seen`: how many picture px a page
 * px is at a place on this frame (seenBy with the cell's lens); left out, 1. A plain function of the frame: nothing is kept.
 */
export function strikesOf(n: number, fps: number, strikes: readonly Strike[], seen?: (p: { x: number; y: number; z: number }) => number): Shape | null {
  let last: Strike | null = null
  for (const s of strikes) if (s.frame <= n + 1e-6 && (!last || s.frame > last.frame)) last = s
  return last ? lightOf(n, fps, last, seen, PART) : null
}
// THE SECOND PAIR (two contacts on one frame, as the seesaw of 17.1 and the pair of 40.4 need). The beams part draws one flash and one set of sparks to a shape, so each blow that is alight gets a shape of its OWN, with a
// name of its own, drawn by the same part: the same look, twice. At most PAIRS of them a frame, the last landed first; where more are alight
// the oldest are left out. The names are not the beams cells' own name, so a blow's light never takes the place of a cell's beams.
export const PAIRS = 2
export const BLOW_ID = 'fight-blow-'
/** The shapes of the light of every blow alight on frame `n`: none, one or two (PAIRS). Plain: nothing is kept. */
export function lightsOf(n: number, fps: number, strikes: readonly Strike[], seen?: (p: { x: number; y: number; z: number }) => number): Shape[] {
  const out: Shape[] = []
  const order = strikes.map((s, i) => ({ s, i })).filter((o) => o.s.frame <= n + 1e-6).sort((a, b) => b.s.frame - a.s.frame || a.i - b.i)
  for (const o of order) {
    if (out.length >= PAIRS) break
    const shape = lightOf(n, fps, o.s, seen, BLOW_ID + out.length)
    if (shape) out.push(shape)
  }
  return out
}

// THE BLOWS OF THE LONGER FIGHT, for the thin cell that wiring writes in a new sequence's folder: it calls lightOfBlows and nothing else.
// A blow as its two owners name it together (the striker's and the struck one's): its place in the music as the plan53 clock writes it
// ('10.2+'), the place of contact on the page and over the floor, where the blow comes from on the page, and whether it lands on him.
// The switch stays off until a strip in motion is asked for.
export interface Blow { on: string; x: number; y: number; z: number; from: { x: number; y: number }; him?: boolean; frames?: number; sweep?: boolean; chips?: readonly [number, number, number] }
// THE BEATING (round one, bars 9 to 21), every one but the second slam on him, so those carry no lamp. The places are his own, as acting's keys print them
// (his tip where he stands, his middle where he lies); the foot's are the boss's measure of its limbs. How far off each `from` lies is of
// no weight (only the way counts): 100, PICKED.
// The fling: the button's glass lid swings shut on him; the contact is the end of the lid's free edge at the end of his outline (the
// lid's edge is the machine's owner's measure; where his outline ends on it is acting's, RECKONED); the lid travels down the page.
// The slam: the foot comes from STRAIGHT ABOVE on to him where he lies flat under it; the place is the middle of the sole's print as
// the machine's owner measured it (how high the contact lies over the floor is PICKED, 10: he is flat); on the page straight above lies up the page, so the sparks leave to the left and the right of
// him.
// The three rockets, each along the line the machine's owner measured: one on his tip at the top of his hop, from the machine's side;
// two on him where one left him, 20 over the floor, from the lower right, its sparks flying on that way; three on his tail end where two left him, on his middle, 12 over the floor, coming in low on a slant
// from the foot of the page (the plan's row; the machine's owner may swing that line a little). The way each comes in is PICKED until
// the machine's print of the rockets' noses stands.
// The beam: its head takes him at his tip a sixteenth after it fires, from the gun's side; an eighth after the shot he strikes pillar 1,
// 116 over the floor, and on 14.4 goes through it, the sparks flying on.
// The knockdown: struck at the foot's middle, 162 over the floor, by the left foreleg swept along the machine's front; `from` is where
// that foot was the frame before, so the sparks fly on along the sweep, up the page and to the left.
// The second slam (17.1): the sole comes down on the slab, the middle of its print as the machine's owner measured it; it is the one blow
// here that does not land on him, so its white keeps the lamp. Where he is thrown from nothing strikes, so nothing is lit there.
export const BLOWS: readonly Blow[] = [
  { on: '9.3', x: 1206, y: 590, z: 158, from: { x: 1192, y: 491 }, him: true },
  { on: '10.2+', x: 993, y: 615, z: 10, from: { x: 993, y: 515 }, him: true },
  { on: '11.2', x: 920, y: 585, z: 150, from: { x: 1318, y: 620 }, him: true, chips: CHIPS.grey },
  { on: '11.3', x: 914, y: 584.5, z: 20, from: { x: 1260, y: 784.5 }, him: true, sweep: true, chips: CHIPS.grey },
  { on: '11.4', x: 788, y: 510, z: 12, from: { x: 948, y: 788 }, him: true, chips: CHIPS.grey },
  { on: '13.1e', x: 692, y: 391, z: 116, from: { x: 787, y: 423 }, him: true },
  { on: '13.1+', x: 603, y: 376, z: 116, from: { x: 698, y: 408 }, him: true },
  { on: '14.4', x: 603, y: 376, z: 116, from: { x: 698, y: 408 }, him: true, sweep: true },
  { on: '17.1', x: 780, y: 457, z: 2, from: { x: 780, y: 357 } },
  { on: '20.2+', x: 1024, y: 880, z: 162, from: { x: 1044, y: 893 }, him: true, sweep: true }
]
export const LIGHT = { on: false }
/**
 * The light of the blows for a frame of the scene, or null. `clock`: the functions of the clock the cell stands under (its `at` gives a
 * place's frame; frames are never typed) and its frames a second. `pose`: the camera of the frame where the cell has it (the flash and the
 * sparks keep their size in the picture); left out: page px.
 */
export function lightOfBlows(n: number, clock: { at: (place: string) => number; fps: number }, pose?: { eye: readonly number[]; target: readonly number[]; fov: number } | null, blows: readonly Blow[] = BLOWS, on: boolean = LIGHT.on): Shape | null {
  if (!on || !blows.length) return null
  return strikesOf(n, clock.fps, blows.map((b) => ({ frame: clock.at(b.on), x: b.x, y: b.y, z: b.z, from: b.from, him: b.him, frames: b.frames, sweep: b.sweep, chips: b.chips })), (p) => seenBy(pose, p))
}
/** As lightOfBlows, with every blow alight on the frame: none, one or two shapes for the thin cell to push, each under its own name. */
export function lightsOfBlows(n: number, clock: { at: (place: string) => number; fps: number }, pose?: { eye: readonly number[]; target: readonly number[]; fov: number } | null, blows: readonly Blow[] = BLOWS, on: boolean = LIGHT.on): Shape[] {
  if (!on || !blows.length) return []
  return lightsOf(n, clock.fps, blows.map((b) => ({ frame: clock.at(b.on), x: b.x, y: b.y, z: b.z, from: b.from, him: b.him, frames: b.frames, sweep: b.sweep, chips: b.chips })), (p) => seenBy(pose, p))
}

// The age of a tube whose head's front lies `far` px from the hands with nothing to meet: the old headAt, turned round.
function ageOf(far: number): number {
  const [first, share, gather] = TUBE.travel
  const out = LAND * first
  if (far <= 0) return 0
  if (far < TUBE.reach * share) return out * (1 - Math.sqrt(1 - far / (TUBE.reach * share)))
  if (far < TUBE.reach) return out + (LAND - out) * ((far / TUBE.reach - share) / (1 - share)) ** (1 / gather)
  return LAND + (far - TUBE.reach) / TUBE.speed
}

interface Made { his: Tube; its: Tube; glows: THREE.Mesh[]; puffs: THREE.Mesh[]; sheath: THREE.Mesh; sheathIts: THREE.Mesh; flat: THREE.PlaneGeometry; bare: Bare[] }

// THE OLD HEAD, LEFT OUT. The old tube draws its head as a flat white round that faces the lens and is drawn before whatever stands in the beam
// (the first of the bodies of its tongues mesh, seed 300). In the fight a beam always ends IN something, the ball or the machine's hull, and that
// round stood there as a flat white disc with a hard edge (seen on bars 47, 51, 52 and 53). Here the tongues are drawn from a
// second geometry of this file's own that shares the old one's corners and carries every seed but the first; the old body is not changed, and its
// tube then ends as its own wall does, softly.
interface Bare { mesh: THREE.Mesh; full: THREE.InstancedBufferGeometry; lean: THREE.InstancedBufferGeometry }
function bareOf(tube: Tube): Bare {
  const mesh = tube.meshes[tube.meshes.length - 1]!
  const full = mesh.geometry as THREE.InstancedBufferGeometry
  const lean = new THREE.InstancedBufferGeometry()
  lean.setAttribute('position', full.getAttribute('position'))
  lean.setAttribute('aT', full.getAttribute('aT'))
  lean.setIndex(full.getIndex())
  lean.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from(full.getAttribute('aSeed').array).slice(1), 1))
  mesh.geometry = lean
  return { mesh, full, lean }
}

// The soft rounds: how many radii of its body each is wide, how strong at its middle, and how fast it falls off (PICKED, first pass).
const GLOW = { ball: [1.9, 2.1, 3.6], white: [1.7, 4, 2], spark: [2.6, 2, 2.8], core: [0.5, 2.2, 2], dome: [1, 1, 1.3] } as const
// The smoke: how many lumps go round, the life of one in seconds, its grey, which way it drifts on the page (the lens of the last frames looks
// straight down, so a rise over the floor is not seen: the old film let its smoke drift up the page too), how far from the fist it is born and how
// far it drifts, px, its radius from birth to its end, px, and where in its round the first lump is when the beam goes out (PICKED by measure
// against the old film's frame 12833: two small pale lumps, 32 and 43 px up the page from his right fist, 4 px in radius as seen; a soft round is seen at about half its radius).
// SOFT AND GREY (the old film's frame 12833 has them soft and grey, not flat and white): a lump is `grey`, at most
// `thick` of the way to hiding what is under it, and falls off from its middle to nothing (`fall`), so it has no rim.
const WISP = { puffs: 4, life: 1.8, grey: 0.6, thick: 0.62, fall: 1.7, way: [-0.55, -0.83], from: 8, drift: 44, r: [6.5, 9], phase: 0.95 } as const
// The sparks of a strike: how many, the life of one in seconds, its speed along the floor, least and most, px a second, how fast it leaves the
// floor, px a second, the fall, px a second a second, and its radius, px (PICKED).
const FLECK = { most: 16, life: 0.5, speed: [200, 560], up: [150, 430], fall: 1100, r: 6 } as const
const HOT: [number, number, number] = [1, 0.62, 0.22]
const LAMP = { out: 110, low: 24, most: 1.2, wide: 40 } as const
// THE LIGHT BEHIND HIS HANDS (on bar 45 a glow drawn before him hid his face and its marks). The wide glow of the gathering is drawn BEHIND px further from the lens
// than the ball stands, so his body hides it and stands before it; only the small hot core (GLOW.core) is drawn where the ball is, between his hands (PICKED).
const BEHIND = 60
// SEEN ROUND HIS FISTS (drawn behind them the ball is hidden by his fists): the
// small hot core is drawn FRONT px nearer the lens than the ball stands, so it lies over his fists and not behind them; it is small (GLOW.core)
// so it does not reach his face. The lamp of the gathering is sized by no more than LAMP.wide of the ball's radius (PICKED).
const FRONT = 30
const hash01 = (a: number, b: number): number => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x) }
// `depth`: whether what stands before it hides it. The ball's and the hand light's do (no light through a slab in front); the white's does not: it is
// the flash that eats the picture.
const soft = (order: number, depth: boolean): THREE.Mesh => {
  const m = new THREE.Mesh(undefined, new THREE.ShaderMaterial({
    uniforms: { uSize: { value: 1 }, uTall: { value: 1 }, uBack: { value: 0 }, uWay: { value: new THREE.Vector3(0, 0, 0) }, uColour: { value: new THREE.Color(1, 1, 1) }, uK: { value: 0 }, uFall: { value: 2 }, uBody: { value: 0 } },
    vertexShader: `
      uniform float uSize;
      uniform float uTall;
      uniform float uBack;
      uniform vec3 uWay;
      varying vec2 vAt;
      void main() {
        vAt = position.xy * 2.0;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.z -= uBack;
        // A streak (uWay, half the way it flies while it is drawn): the round is drawn out along that way as the lens sees it. None: the round.
        vec2 way = (modelViewMatrix * vec4(uWay, 0.0)).xy;
        float far = length(way);
        if (far > 0.0001) mv.xy += (way / far) * position.x * 2.0 * (uSize + far) + vec2(-way.y, way.x) / far * position.y * 2.0 * uSize;
        else mv.xy += position.xy * 2.0 * uSize * vec2(1.0, uTall);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColour;
      uniform float uK;
      uniform float uFall;
      uniform float uBody;
      varying vec2 vAt;
      void main() {
        float a = pow(max(0.0, 1.0 - length(vAt)), uFall) * uK;
        // A light is white only at its hot middle; its falling glow is in its own colour. Smoke is its grey all through.
        vec3 c = mix(uColour, mix(vec3(1.0), uColour, uBody), smoothstep(0.35, 1.0, a));
        // Light adds itself to the picture (uBody 0); smoke lies over it (uBody 1).
        gl_FragColor = vec4(c * a, min(1.0, a) * uBody);
      }`,
    transparent: true, depthWrite: false, depthTest: depth, toneMapped: false, fog: false, premultipliedAlpha: true
  }))
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  m.renderOrder = order
  m.userData.order = order
  m.visible = false
  return m
}
// THE SHEATH (bars 52 and 53: in place of a flat band, a hot core and its light on what it passes). In those bars his beam is a body of this file's own and the old tube is not drawn: a band from the
// beam's root to its end that always faces the lens, white-hot on the beam's line, falling through the beam's blue to nothing at its sides,
// a little wider toward the strike, with ripples that run down it. It adds light and has no edge.
const band = (order: number): THREE.Mesh => {
  const m = new THREE.Mesh(undefined, new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uHalf: { value: 1 }, uK: { value: 0 }, uPhase: { value: 0 }, uCore: { value: 0.25 }, uCool: { value: 1 }, uColour: { value: new THREE.Color(BLUE[0], BLUE[1], BLUE[2]) } },
    vertexShader: `
      uniform vec3 uA;
      uniform vec3 uB;
      uniform float uHalf;
      varying vec2 vAt;
      void main() {
        vAt = vec2(position.x + 0.5, position.y * 2.0);
        vec3 p = (modelViewMatrix * vec4(mix(uA, uB, vAt.x), 1.0)).xyz;
        vec3 along = normalize((modelViewMatrix * vec4(uB - uA, 0.0)).xyz);
        p += normalize(cross(along, p)) * vAt.y * uHalf;
        gl_Position = projectionMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColour;
      uniform float uK;
      uniform float uPhase;
      uniform float uCore;
      uniform float uCool;
      varying vec2 vAt;
      void main() {
        float wide = 0.7 + 0.22 * vAt.x + 0.08 * sin(vAt.x * 26.0 - uPhase);
        float ends = smoothstep(0.0, 0.05, vAt.x) * smoothstep(1.0, 0.94, vAt.x);
        float d = abs(vAt.y) / wide;
        float glow = pow(max(0.0, 1.0 - d), 4.5) * uK;
        float core = pow(max(0.0, 1.0 - d / uCore), 1.5) * 2.6;
        float a = (glow + core) * ends;
        gl_FragColor = vec4(mix(uColour, vec3(1.0), smoothstep(0.6, 1.5, a)) * min(a, 1.6) * uCool, 0.0);
      }`,
    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, premultipliedAlpha: true, side: THREE.DoubleSide
  }))
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  m.renderOrder = order
  m.userData.order = order
  m.visible = false
  return m
}
function poseSheath(m: THREE.Mesh, v: readonly number[], of = HIS, as = SHEATH): void {
  m.visible = !!v[of] && !!v[as] && v[as + 2]! > 0.004
  if (!m.visible) return
  const u = (m.material as THREE.ShaderMaterial).uniforms
  ;(u.uA!.value as THREE.Vector3).set(v[of + 1]! - 960, 540 - v[of + 2]!, v[of + 3]!)
  ;(u.uB!.value as THREE.Vector3).set(v[of + 4]! - 960, 540 - v[of + 5]!, v[of + 8]!)
  u.uHalf!.value = v[as + 1]!
  u.uK!.value = v[as + 2]!
  u.uPhase!.value = v[as + 3]!
  u.uCore!.value = Math.max(0.02, v[as + 4]! / Math.max(1, v[as + 1]!))
  u.uCool!.value = v[COOL] ?? 1
}
function poseGlow(m: THREE.Mesh, v: readonly number[], i: number, look: readonly [number, number, number], tint: readonly [number, number, number], back = 0, cool = 1): void {
  m.visible = !!v[i] && v[i + 4]! > 0.5 && v[i + 5]! > 0.004
  if (!m.visible) return
  m.position.set(v[i + 1]! - 960, 540 - v[i + 2]!, v[i + 3]!)
  const u = (m.material as THREE.ShaderMaterial).uniforms
  u.uSize!.value = v[i + 4]! * look[0]
  u.uTall!.value = 1
  u.uBack!.value = back
  u.uK!.value = look[1] * Math.min(1, v[i + 5]!) * cool
  u.uFall!.value = look[2]
  u.uBody!.value = 0
  ;(u.uColour!.value as THREE.Color).setRGB(tint[0], tint[1], tint[2])
}
// The smoke over his fist: lumps leave it one after another, drift up the page, widen, stand pale for the middle of their way and thin out: two
// stand at a time. Every lump is a plain function of the seconds since the beam went out; nothing is kept from frame to frame.
function poseSmoke(puffs: THREE.Mesh[], v: readonly number[], i: number): boolean {
  const on = !!v[i] && v[i + 5]! > 0.004
  const age = v[i + 4]!
  puffs.forEach((m, j) => {
    m.visible = on && j < WISP.puffs
    if (!m.visible) return
    const turn = age / WISP.life + WISP.phase - j / WISP.puffs
    const u = turn - Math.floor(turn)
    const seed = hash01(j, 7 + Math.floor(turn))
    const rise = Math.min(1, Math.max(0, (u - 0.3) / 0.2)), fade = Math.min(1, Math.max(0, (1 - u) / 0.14))
    const alpha = Math.min(1, v[i + 5]! * rise * rise * (3 - 2 * rise) * fade)
    m.visible = alpha > 0.004
    if (!m.visible) return
    const far = WISP.from + WISP.drift * u, sway = Math.sin(u * 4 + seed * 6) * 1.5 * u
    m.position.set(v[i + 1]! + WISP.way[0] * far - WISP.way[1] * sway - 960, 540 - (v[i + 2]! + WISP.way[1] * far + WISP.way[0] * sway), v[i + 3]!)
    const un = (m.material as THREE.ShaderMaterial).uniforms
    un.uSize!.value = WISP.r[0] + (WISP.r[1] - WISP.r[0]) * u
    un.uK!.value = alpha * WISP.thick
    un.uFall!.value = WISP.fall
    un.uBody!.value = 1
    ;(un.uWay!.value as THREE.Vector3).set(0, 0, 0)
    ;(un.uColour!.value as THREE.Color).setRGB(WISP.grey, WISP.grey, WISP.grey)
  })
  return on
}
// The sparks of a strike: each is thrown back from the strike, to one side or the other of the beam, leaves the floor and falls, and the next one
// of its place is thrown as it dies. A plain function of the seconds since the strike.
function poseSparks(puffs: THREE.Mesh[], v: readonly number[], i: number): void {
  const on = !!v[i] && v[i + 5]! > 0.004
  const age = v[i + 4]!
  const count = Math.round(FLECK.most * Math.min(1, v[i + 5]!))
  // The sparks of one hit: all at once, once, faster and larger, each with the hit's own life.
  const hit = !!v[HITS] && v[HITS + 3]! > 0
  const fast = hit ? v[HITS + 1]! : 1, big = hit ? v[HITS + 2]! : 1, life = hit ? v[HITS + 3]! : FLECK.life
  const chips = hit && v.length >= LENGTH + 7
  puffs.forEach((m, j) => {
    const late = hit ? 0 : (j / FLECK.most) * FLECK.life
    m.visible = on && j < count && age >= late && (!hit || age < life)
    if (!m.visible) return
    const t = (age - late) % life
    const round = hit ? 97 : Math.floor((age - late) / life)
    const u = t / life
    const a = hash01(j, round), b = hash01(j + 31, round), c = hash01(j + 67, round)
    const split = hit ? v[HITS + 4]! : 0
    const aim = v[i + 6]! + (split > 0 ? (a < 0.5 ? -1 : 1) * (split + Math.abs(a - 0.5) * 2 * (hit && v[HITS + 7]! >= 0 ? v[HITS + 7]! : Math.max(0, 1.3 - split))) : (a - 0.5) * 2.6)
    const far = (FLECK.speed[0] + (FLECK.speed[1] - FLECK.speed[0]) * b) * t * (1 - 0.45 * u) * fast
    const z = Math.max(1, v[i + 3]! + ((FLECK.up[0] + (FLECK.up[1] - FLECK.up[0]) * c) * t - 0.5 * FLECK.fall * (hit ? v[HITS + 5]! : 1) * t * t) * fast)
    m.position.set(v[i + 1]! + Math.cos(aim) * far - 960, 540 - (v[i + 2]! + Math.sin(aim) * far), z)
    const un = (m.material as THREE.ShaderMaterial).uniforms
    // The streak of a hit's spark: half the way it flies in `streak` seconds, by its own speed on this frame (none once it lies on the floor).
    const half = hit ? v[HITS + 6]! / 2 : 0
    const run = (FLECK.speed[0] + (FLECK.speed[1] - FLECK.speed[0]) * b) * (1 - 0.9 * u) * fast * half
    const rise = z > 1 ? ((FLECK.up[0] + (FLECK.up[1] - FLECK.up[0]) * c) - FLECK.fall * (hit ? v[HITS + 5]! : 1) * t) * fast * half : 0
    ;(un.uWay!.value as THREE.Vector3).set(Math.cos(aim) * run, -Math.sin(aim) * run, rise)
    un.uSize!.value = FLECK.r * (0.7 + 0.6 * c) * big
    const strong = (hit ? 2.8 : 1.8) * (1 - u) ** (hit ? v[HITS + 8]! : 1.2)
    // Chips of the floor: laid over the picture in their own colour, never brighter than it. Else sparks: light, added.
    un.uK!.value = chips ? Math.min(CHIPS.thick, strong) : strong
    un.uFall!.value = chips ? CHIPS.fall : hit ? 2.2 : 1.4
    un.uBody!.value = chips ? 1 : 0
    ;(un.uColour!.value as THREE.Color).setRGB(chips ? v[LENGTH + 4]! : HOT[0], chips ? v[LENGTH + 5]! : HOT[1], chips ? v[LENGTH + 6]! : HOT[2])
  })
}

// The old tube lies flat over the floor at the height of its root. A beam that ends higher or lower than it starts (he in the air from 51.1, the
// beam slanting down into the bores) is the same tube, as long as the whole way, tipped about its root: each of its meshes is turned after the old
// body has posed it; the old body is not changed.
// THE OLD DIVE: on a film frame the old body lets its beam sink from the hands to a third of its width over the floor within its first radii
// (its `uRise`: the old figure fired from the floor). Here the palms and the bores stand high and the beam must run straight between them, so
// after the old body has posed the tube its rise is set to nothing (or to what keeps a low beam clear of the floor).
const tipAxis = new THREE.Vector3()
const tip = new THREE.Matrix4()
const shift = new THREE.Matrix4()
function poseTube(tube: Tube, v: readonly number[], i: number, time: number, hide = false): void {
  if (!v[i] || hide) { tube.pose(null, time, BIG, null); return }
  const x = v[i + 1]!, y = v[i + 2]!, z = v[i + 3]!, dx = v[i + 4]! - x, dy = v[i + 5]! - y, dz = v[i + 8]! - z
  const power = v[i + 6]!, open = v[i + 7]!
  const r = TUBE.radius * BIG * (0.35 + 0.65 * power) * (0.25 + 0.75 * open)
  const flat = Math.hypot(dx, dy)
  // The tube's head is drawn a little past its front (TUBE.lead radii): the front is set back by that much, so the head ends on the place.
  const far = Math.max(1, Math.hypot(flat, dz) - r * TUBE.lead)
  const aim = Math.atan2(dy, dx)
  tube.pose({ x, y, z, aim, open, power, age: ageOf(far), keep: null }, time, BIG, null)
  for (const m of tube.meshes) {
    const rise = (m.material as THREE.ShaderMaterial).uniforms.uRise
    if (rise) rise.value = Math.max(0, r - Math.min(z, v[i + 8]!))
  }
  if (Math.abs(dz) < 0.5 || flat < 1) return
  // About the level line across the beam through its root, by the angle of the slant.
  tipAxis.set(-Math.sin(aim), -Math.cos(aim), 0)
  tip.makeRotationAxis(tipAxis, Math.atan2(dz, flat))
  tip.premultiply(shift.makeTranslation(x - 960, 540 - y, z)).multiply(shift.makeTranslation(960 - x, y - 540, -z))
  for (const m of tube.meshes) m.matrix.premultiply(tip)
}

export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: (s: Shape): string | null => (s.kind === 'anchor' ? PART : ''),
    make(): THREE.Object3D {
      const object = new THREE.Group()
      const flat = new THREE.PlaneGeometry(1, 1)
      const made: Made = { his: makeTube(), its: makeTube(), glows: [soft(TONGUE.over + 8, true), soft(TONGUE.over + 9, false), soft(TONGUE.over + 8.5, true), soft(TONGUE.over + 5, true), soft(TONGUE.over + 8.6, true)], puffs: Array.from({ length: Math.max(WISP.puffs, FLECK.most) }, () => soft(TONGUE.over + 4, true)), sheath: band(TONGUE.over + 2), sheathIts: band(TONGUE.over + 2), flat, bare: [] }
      made.bare.push(bareOf(made.his), bareOf(made.its))
      for (const m of [...made.glows, ...made.puffs, made.sheath, made.sheathIts]) { m.geometry = flat; object.add(m) }
      ;[made.its, made.his].forEach((tube, t) => tube.meshes.forEach((m, i) => {
        m.frustumCulled = false
        m.castShadow = false
        m.receiveShadow = false
        m.renderOrder = TONGUE.over + t * 2.5 + i * 0.5
        m.userData.order = m.renderOrder
        m.visible = false
        object.add(m)
      }))
      object.userData.made = made
      return object
    },
    pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
      const made = o.userData.made as Made
      const v = s.v ?? []
      if (v.length < LENGTH) { o.visible = false; return }
      o.visible = true
      poseTube(made.his, v, HIS, ctx.time, !!v[SHEATH])
      poseTube(made.its, v, ITS, ctx.time, !!v[SHEATH_ITS])
      // The old body has just said how many of its tongues are drawn: the same, less its head.
      for (const b of made.bare) b.lean.instanceCount = Math.max(0, b.full.instanceCount - 1)
      poseGlow(made.glows[3]!, v, DOME, GLOW.dome, COLD)
      const cool = v[COOL] ?? 1
      poseGlow(made.glows[0]!, v, MID, GLOW.ball, COLD, 0, cool)
      ;(made.glows[1]!.material as THREE.ShaderMaterial).depthTest = !!v[HID]
      poseGlow(made.glows[1]!, v, WHITE_AT, GLOW.white, WHITE)
      ;(made.glows[1]!.material as THREE.ShaderMaterial).uniforms.uTall!.value = v[TALL]! || 1
      poseSheath(made.sheath, v)
      poseSheath(made.sheathIts, v, ITS, SHEATH_ITS)
      ;((made.sheathIts.material as THREE.ShaderMaterial).uniforms.uColour!.value as THREE.Color).setRGB(v[LENGTH + 1] ?? BLUE[0], v[LENGTH + 2] ?? BLUE[1], v[LENGTH + 3] ?? BLUE[2])
      poseGlow(made.glows[2]!, v, SPARK, GLOW.spark, COLD, BEHIND, cool)
      poseGlow(made.glows[4]!, v, SPARK, GLOW.core, COLD, -FRONT, cool)
      // The lumps are the smoke's when there is smoke; else they are the sparks of the strike.
      if (!poseSmoke(made.puffs, v, SMOKE)) poseSparks(made.puffs, v, SPARKS)
      // The light of the layer: the beams and the ball are the light of the finish. Five lamps at most. A beam drawn narrow (low power) lights
      // no less than six tenths of a whole one.
      const dim = v[LAMPS] ?? 1
      if (v[MID] && v[MID + 5]! > 0.004) ctx.light({ x: v[MID + 1]!, y: v[MID + 2]!, z: v[MID + 3]! + 6, colour: WHITE, power: 3 * dim * Math.min(1, v[MID + 5]!), reach: 1100, shadow: true })
      if (v[HIS]) ctx.light({ x: v[HIS + 1]! + (v[HIS + 4]! - v[HIS + 1]!) * 0.12, y: v[HIS + 2]! + (v[HIS + 5]! - v[HIS + 2]!) * 0.12, z: v[HIS + 3]! + (v[HIS + 8]! - v[HIS + 3]!) * 0.12 + 6, colour: COLD, power: 1.1 * dim * Math.max(0.6, v[HIS + 6]!), reach: 620 })
      // Alone (the machine's beam swallowed), his beam lights what it strikes: a lamp a little before its end, over the floor it runs along.
      if (v[HIS] && !v[ITS]) {
        const dx = v[HIS + 4]! - v[HIS + 1]!, dy = v[HIS + 5]! - v[HIS + 2]!, dz = v[HIS + 8]! - v[HIS + 3]!
        const k = Math.max(0.5, 1 - 200 / Math.max(1, Math.hypot(dx, dy, dz)))
        ctx.light({ x: v[HIS + 1]! + dx * k, y: v[HIS + 2]! + dy * k, z: v[HIS + 3]! + dz * k + 30, colour: COLD, power: 2.4, reach: 900 })
        // A long beam (bars 52 and 53) also lights what it passes: a lamp at its middle, low over the floor it runs along.
        if (Math.hypot(dx, dy, dz) > 600) ctx.light({ x: v[HIS + 1]! + dx * 0.5, y: v[HIS + 2]! + dy * 0.5, z: v[HIS + 3]! + dz * 0.5 + 20, colour: COLD, power: 2, reach: 800 })
      }
      if (v[ITS]) ctx.light({ x: v[ITS + 1]! + (v[ITS + 4]! - v[ITS + 1]!) * 0.12, y: v[ITS + 2]! + (v[ITS + 5]! - v[ITS + 2]!) * 0.12, z: v[ITS + 3]! + (v[ITS + 8]! - v[ITS + 3]!) * 0.12 + 6, colour: WHITE, power: 1.1 * dim * Math.max(0.6, v[ITS + 6]!), reach: 620 })
      if (v[WHITE_AT] && v[WHITE_AT + 5]! > 0.004 && !v[LENGTH]) ctx.light({ x: v[WHITE_AT + 1]!, y: v[WHITE_AT + 2]!, z: v[WHITE_AT + 3]! + 6, colour: WHITE, power: 3 * Math.min(1, v[WHITE_AT + 5]!), reach: 2200, shadow: true })
      // The light between his hands lights the floor the more the wider it has grown, and him only a little (so that his face keeps its marks). So its lamp does not stand between his hands, a hand's breadth from his face: it stands LAMP.out
      // px before them, toward the machine at the right, low over the floor, and is no stronger than LAMP.most (PICKED).
      if (v[SPARK] && !v[HIS]) ctx.light({ x: v[SPARK + 1]! + LAMP.out, y: v[SPARK + 2]!, z: Math.max(LAMP.low, v[SPARK + 3]! * 0.3), colour: COLD, power: Math.min(LAMP.most, 0.03 * Math.min(LAMP.wide, v[SPARK + 4]!) * v[SPARK + 5]!), reach: 240 + 9 * Math.min(LAMP.wide, v[SPARK + 4]!) })
    },
    drop(o: THREE.Object3D): void {
      const made = o.userData.made as Made | undefined
      if (!made) return
      made.his.dispose()
      made.its.dispose()
      made.flat.dispose()
      // The old body disposes the geometry it made; the mesh is given it back first.
      for (const b of made.bare) { b.mesh.geometry = b.full; b.lean.dispose() }
      for (const m of [...made.glows, ...made.puffs, made.sheath, made.sheathIts]) (m.material as THREE.Material).dispose()
    }
  }
}
