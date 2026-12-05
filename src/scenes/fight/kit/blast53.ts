// FIGHT SCENE, THE BLAST: the beams layer of bars 46 to 49 of the plan of 53 bars (the plan's rows), as ONE function of the
// finish helper's for the thin cell that wiring writes in the new sequence's folder. The cell calls beamsOfBlast and nothing else.
// SCRATCH, UNREAD: behind its switch, off. Tested, not drawn. Every look is one the film already has (the band of bars 46 and 52, the ball, the
// dome, the white, the sparks); only the places, the sizes and the times are new. No braid: the machine's one band goes twice as thick.
// A plain function of the frame: nothing is kept from frame to frame. No frame is typed: every place in the music is asked of the clock the
// cell stands under, by its name ('46.4+'). Bars 50 to 53 are the carried cells' and this function draws nothing there.
import type { Shape } from '../../../stage/types'
import { seenBy, shapeOf, STRIKE, type Ball, type BeamsState, type Ray, type Sheath, type Sparks } from './beams'

export interface Place { x: number; y: number; z: number }
export interface Clock { at: (place: string) => number; fps: number }
/**
 * Where the two of them are on this frame, as the owners' cells say it (the thin cell hands them over); what is left out is stood in for from
 * the plan's rows (PICKED, below). `palms`: the place between his hands. `heels`: his heels on the floor. `bores`: the mouth of the machine's
 * beam. `hull`: the place on the hull beside the button where the ball is pressed and his beam strikes. `it`: the machine's middle. `pose`:
 * the camera of the frame (the flashes and the sparks keep their size in the picture).
 */
export interface Who { palms?: Place | null; heels?: Place | null; bores?: Place | null; hull?: Place | null; it?: Place | null; pose?: { eye: readonly number[]; target: readonly number[]; fov: number } | null }

export const BLAST = { on: false }
// THE WHITE OF THE HIT (49.2). `late`: contact is seen this many frames before any white (the plan's row). As it stands the white is the
// small flash of the film's hit that wins (three pictures at the place of contact). `giant` (off; a trial, since at wide 2 the white hides the button's cap and word while it stands): the white is `wide` times the picture's half height on its fullest picture and stands `pictures`
// frames. The two ways of the trial are WAYS, below.
// THE TRIAL'S BOUNDS, kept here: never more than MOST pictures, whatever number is set; at the hit of 49.2
// only; nothing of this file is drawn from 50.1 on, so the carried bars, the button left on the ground and the walk are the same lists
// with the switch on and off.
export const WHITE = { giant: false, wide: 2, pictures: 14, late: 4 }
export const MOST = 14
// THE TWO WAYS, for one strip side by side: the giant white, and the smaller white of about a tenth of the picture. The smaller's width is
// PICKED from two measures of the white's share of the picture (about a fifth at wide 1, about a half at wide 2): the share goes with the
// square of the width. Both stand the same pictures, so only the size differs between them.
export const WAYS = { giant: { giant: true, wide: 2, pictures: 14, late: 4 }, smaller: { giant: true, wide: 0.7, pictures: 14, late: 4 } } as const
// HIS BEAM FROM THE HIT ON: `times` the band of the carried bars (half width of its light 110, of its core 26). Stills are asked at 4 and at 5; 4 until they are judged (PICKED).
export const THICK = { times: 4 }

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))
// A row of keys drawn out over `count` pictures: picture `i` of them, straight between the keys (the giant white's rise and fall).
const drawnOut = (keys: readonly number[], i: number, count: number): number => {
  if (count <= 1) return keys[1]!
  const t = (i * (keys.length - 1)) / (count - 1), lo = Math.min(keys.length - 2, Math.floor(t))
  return mix(keys[lo]!, keys[lo + 1]!, t - lo)
}
const between = (a: Place, b: Place, k: number): Place => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) })
const apart = (a: Place, b: Place): number => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)

// THE STAND-INS (every figure MEASURED on acting's keys or the plan's row; SINK is PICKED): where each is ON a place of the music, straight
// between. He fires from his stance, is held a step back from 46.3, is slammed back by the ball on 46.4 and rests by 46.4+, is shoved back
// in bar 47 in two lurches, on 47.1 to a hold and on 47.3+ into the pit behind him, where a heel jams (each lurch is three frames in
// acting's keys and comes through `who`; here each is straight to the next half beat), leaps
// from there on 49.1 up and forward at the machine, is highest on the hit of 49.2, settles back and down, and hangs from 49.4 where the
// carried bars begin with him. The machine stands on the middle slab, goes down through it on 48.4+ and is driven up the room from 49.2+
// to the upper right crater on 49.3. His hands lie `palm` before and over his feet, his heels `heel` behind them (MEASURED on acting's
// keys), the bores `bore` before and over the machine's middle (PICKED).
type Key = readonly [string, number, number, number]
const SINK = 60
const HE: readonly Key[] = [['46.1', 368, 517, 0], ['46.3', 346, 520, 0], ['46.4', 346, 520, 0], ['46.4+', 305, 527, 0], ['47.1', 305, 527, 0], ['47.1+', 282, 541, 0], ['47.3+', 282, 541, 0], ['47.4', 252, 560, 0], ['49.1', 252, 560, 0], ['49.1+', 360, 570, 200], ['49.2', 500, 640, 380], ['49.2+', 495, 644, 300], ['49.3', 485, 648, 230], ['49.4', 478, 650, 176], ['50.1', 478, 650, 176]]
const IT: readonly Key[] = [['46.1', 829, 544, 0], ['48.4+', 829, 544, 0], ['49.1', 829, 544, -SINK], ['49.2+', 829, 544, -SINK], ['49.3', 1316, 369, 0], ['50.1', 1316, 369, 0]]
const OFF = { palm: { out: 70, up: 110 }, heel: 39, bore: { out: 90, up: 110 } } as const
function along(keys: readonly Key[], n: number, at: (place: string) => number): Place {
  let a = keys[0]!
  for (const b of keys) {
    const A = at(a[0]), B = at(b[0])
    if (n < B) { const k = B > A ? clamp((n - A) / (B - A), 0, 1) : 1; return { x: mix(a[1], b[1], k), y: mix(a[2], b[2], k), z: mix(a[3], b[3], k) } }
    a = b
  }
  return { x: a[1], y: a[2], z: a[3] }
}

// THE BAND. Before the hit both beams are the band of bar 46: a white core `core` px in half width in a light `light` cores wide, `k` strong.
// On each hit of bar 46 (the clock's map of the track: 46.1, 46.1+, 46.3+, 46.4, 46.4+) within `up` frames and gone again over `down`:
// the ball `more` larger, jolted `kick` of the way toward him, the bands `wide` wider and stronger. The machine's band is TWICE as thick from
// 46.3+ (one band, no braid); his is doubled on 49.1+ (the plan's row); each within JOLT frames.
export const BAND = { core: 14, light: 2.2, k: 0.4, run: 0.5, hits: ['46.1', '46.1+', '46.3+', '46.4', '46.4+'], up: 2, down: 16, more: 0.5, kick: 0.05, wide: 0.35, twice: 2 } as const
// The band of the carried bars (the finish cell's SHEATH), which bar 50 begins with, flared by its first break: the join.
const CARRIED = { half: 110, core: 26, k: 0.55, flare: { wider: 0.35, stronger: 0.6 }, open: 0.55, head: 22, deep: 0.4 } as const
const JOLT = 3
// THE BALL: its radius is `share` of the way between his hands and the hull, at least `least` and at most `most` px. It is born halfway on
// 46.1 and gains on him evenly until on 46.3+ it stands `lunge` px off his hands; the thick band then drives it that last stretch on to
// his fists, which it slams on 46.4; it stays on them to 48.1, leaves them on that beat
// eating the machine's beam (`eats`: so much larger by the time it lands) and strikes the hull beside the button on 48.3; it is pressed there
// until the hit of 49.2 drives it through the hull, gone within `gone` frames. ON his fists and ON the hull: its own radius from them.
const BALL = { share: 0.104, least: 19, most: 46, eats: 0.5, gone: 4, lunge: 70 } as const
// THE LAMPS NEAR HIM (the ban on a brighter face): with the ball on his fists the layer's lamps are no more than `near` of their power, and
// whole once the ball stands `clear` of its own radii off his hands (PICKED). Through bar 46 they are held down as the finish cell holds
// them under a near lens. THE LIGHT AT HIS HANDS in bar 46, as in the film: what gathered in bar 45, carried on as the root of his beam,
// `r` px in radius, `more` larger on a hit, gone by 47.1.
const LAMPS = { near: 0.25, clear: 2, fire: [0.3, 0.08], cool: 0.45, lens: [3.6, 5.5] } as const
const ROOT = { r: 10, more: 0.3 } as const
// THE DOME of 46.1, as in the film: out from the ball over two beats, thinning as it goes.
const DOME = { k: 0.1, r: [60, 580] } as const
// THE TWO LURCHES OF BAR 47 (`on`, the bar's two hits): he is shoved back in two, with a strained hold between, not in an even creep. On
// each the ball swells on his fists as on a hit of bar 46, and the kit's sparks of a strike are thrown from his heels toward the machine,
// `z` px over the floor, alive `frames` frames and thinning over the last `out` of them (PICKED).
const HEELS = { on: ['47.1', '47.3+'], z: 4, frames: 14, out: 6 } as const
// THE SMALL WHITE OF THE HIT, as the film's hit that wins has it: three pictures at the place of contact, sized as the lens sees them.
const FLASH = { seen: [170, 190, 160], alpha: [0.45, 1, 0.4], least: 30, most: 150, back: 40 } as const
// THE SPARKS OF THE HIT, as the film's: thrown at once from the place of contact, square to the beam's way and falling.
const HIT = { lead: 3, r: 15, speed: 900, fast: [1, 12], big: [0.6, 6], split: Math.PI / 2, fan: 0.5, glow: 0.8, heavy: 3, streak: 2 } as const

/**
 * The one shape of the beams layer for a frame of bars 46 to 49 under the clock of 53 bars, or null (switched off, or outside those bars).
 * `n`: the acted frame. `clock`: the clock's own `at` and frames a second. `who`: the places of the frame (Who).
 */
export function beamsOfBlast(n: number, clock: Clock, who: Who = {}, on: boolean = BLAST.on, white: { giant: boolean; wide: number; pictures: number; late: number } = WHITE, times: number = THICK.times): Shape | null {
  if (!on) return null
  const f = clock.at, fps = clock.fps
  if (n < f('46.1') || n >= f('50.1')) return null
  const ramp = (a: string, b: string): number => { const A = f(a), B = f(b); return B <= A ? (n >= A ? 1 : 0) : clamp((n - A) / (B - A), 0, 1) }
  const since = (a: string): number => n - f(a)
  // Within JOLT frames of a place: 0 before it, 1 after.
  const jolt = (a: string): number => clamp(since(a) / JOLT, 0, 1)
  const seen = (p: Place): number => seenBy(who.pose, p)

  // WHERE THEY ARE.
  const feet = along(HE, n, f)
  const it: Place = who.it ?? along(IT, n, f)
  const far = Math.hypot(it.x - feet.x, it.y - feet.y) || 1
  const ux = (it.x - feet.x) / far, uy = (it.y - feet.y) / far
  const palms: Place = who.palms ?? { x: feet.x + ux * OFF.palm.out, y: feet.y + uy * OFF.palm.out, z: feet.z + OFF.palm.up }
  const bores: Place = who.bores ?? { x: it.x - ux * OFF.bore.out, y: it.y - uy * OFF.bore.out, z: it.z + OFF.bore.up }
  const hull: Place = who.hull ?? bores
  const room = apart(palms, hull) || 1

  // THE HITS OF BAR 46, and after them the lurches of bar 47.
  let fire = 0
  for (const hit of n < f('47.1') ? BAND.hits : n < f('48.1') ? HEELS.on : []) {
    const t = since(hit)
    if (t >= 0) fire = Math.max(fire, t < BAND.up ? 0.5 + 0.5 * (t / BAND.up) : Math.max(0, 1 - (t - BAND.up) / BAND.down) ** 2)
  }

  // THE BALL.
  const struck = n >= f('49.2')
  const r0 = clamp(BALL.share * room, BALL.least, BALL.most)
  const fly = ramp('48.1', '48.3') ** 2
  const r = r0 * (1 + BALL.eats * fly) * (1 + BAND.more * fire)
  // Its share of the way from his hands (0) to the hull (1): halfway on 46.1, gaining on him evenly to the lunge's length off his hands on
  // 46.3+, jolted toward him on the hits; slammed down on to his fists over the eighth before 46.4, faster and faster; across to the hull
  // from 48.1 to 48.3, faster and faster.
  const down = ramp('46.3+', '46.4') ** 2
  const gain = mix(0.5, Math.min(0.5, BALL.lunge / room), ramp('46.1', '46.3+'))
  const share = mix(mix(gain - BAND.kick * fire * (1 - down), 0, down), 1, fly)
  const rest = Math.min(0.5, r / room)
  const mid = between(palms, hull, clamp(share, rest, 1 - rest))
  const gone = clamp(since('49.2') / BALL.gone, 0, 1)

  // HIS BEAM. Before the hit it ends in the ball; from the hit it ends IN the machine, behind the hull, and follows it.
  const end: Place = struck ? { ...between(hull, it, CARRIED.deep), z: hull.z } : mid
  const his: Ray = { x: palms.x, y: palms.y, z: palms.z, toX: end.x, toY: end.y, toZ: end.z, power: 1, open: struck ? CARRIED.open : 1 / 3 }
  // The machine's beam: from its bores into the ball until the ball has eaten it and lies on the hull (48.3).
  const its: Ray | null = n < f('48.3') ? { x: bores.x, y: bores.y, z: bores.z, toX: mid.x, toY: mid.y, toZ: mid.z, power: 1, open: 1 / 3 } : null
  // The bands. His: the band of bar 46, doubled on 49.1+; on the hit it swells within JOLT frames to `times` the band of the carried bars,
  // and over the last beat it comes down to the band that bar 50 begins with, so that the bar line shows no jump.
  const flare = 1 + BAND.wide * fire
  const pour = jolt('49.2'), join = ramp('49.4', '50.1')
  const before = BAND.core * flare * mix(1, BAND.twice, jolt('49.1+'))
  const after = mix(times, 1 + CARRIED.flare.wider, join)
  const sheath: Sheath = {
    core: mix(before, CARRIED.core * after, pour),
    half: mix(before * BAND.light, CARRIED.half * after, pour),
    k: mix(BAND.k * flare, CARRIED.k * mix(1, 1 + CARRIED.flare.stronger, join), pour),
    phase: n * BAND.run
  }
  const thick = BAND.core * flare * mix(1, BAND.twice, jolt('46.3+'))
  const sheathIts: Sheath | null = its ? { core: thick, half: thick * BAND.light, k: BAND.k * flare, phase: -n * BAND.run } : null

  // THE BALL AS DRAWN: the ball until the hit; then, as in the carried bars, the same round, small, is the head of his beam on the machine.
  const ball: Ball = struck
    ? gone < 1 ? { ...mid, r: r * (1 - gone), alpha: 1 - gone } : { ...end, r: CARRIED.head * after, alpha: ramp('49.2+', '49.3') }
    : { ...mid, r, alpha: 1 }
  const d = ramp('46.1', '46.3')
  const dome: Ball | null = d < 1 ? { ...mid, z: 0, r: DOME.r[0] + (DOME.r[1] - DOME.r[0]) * (1 - (1 - d) ** 2), alpha: DOME.k * (1 - d) } : null

  // THE LIGHT OF A CONTACT: a flash on its frame and the next and sparks at the place, as the kit's light of a blow (STRIKE). The ball on his
  // fists (46.4, and bursting again on 46.4+): on HIM, so no lamp, and sparks of 12 frames so that a gap shows before the next. The ball on
  // the hull (48.3): the lamp stays. The LAST that has landed is the one shown.
  const S = STRIKE.sparks, F = STRIKE.flash
  const touches: readonly { on: string; at: Place; from: Place; him: boolean; frames: number }[] = [
    { on: '46.4', at: palms, from: bores, him: true, frames: 12 },
    { on: '46.4+', at: palms, from: bores, him: true, frames: 12 },
    { on: '48.3', at: hull, from: palms, him: false, frames: S.frames }
  ]
  let touch: (typeof touches)[number] | null = null
  for (const t of touches) if (since(t.on) >= 0) touch = t
  const lit = touch ? Math.floor(since(touch.on) + 1e-6) : -1
  const live = touch !== null && lit < touch.frames
  let flash: Ball | null = null, sparks: Sparks | null = null, lampOff = false
  if (touch && live) {
    const scale = seen(touch.at)
    if (lit < F.seen.length) { flash = { ...touch.at, r: clamp(F.seen[lit]! / scale, F.least, F.most), alpha: F.alpha[lit]! }; lampOff = touch.him }
    sparks = { ...touch.at, back: Math.atan2(touch.at.y - touch.from.y, touch.at.x - touch.from.x), age: since(touch.on) / fps, k: 1, burst: { streak: S.streak / fps, split: S.split, fan: S.fan, glow: S.glow, heavy: S.heavy, fast: clamp(S.speed / (200 * scale), S.fast[0], S.fast[1]), big: clamp(S.r / (6 * scale), S.big[0], S.big[1]), life: touch.frames / fps } }
  }
  // The sparks at his heels on each lurch of bar 47: only where his heels are on the floor, and only while no contact's sparks are alive.
  // The LAST lurch that has landed is the one shown.
  const heels: Place = who.heels ?? { x: feet.x - ux * OFF.heel, y: feet.y - uy * OFF.heel, z: feet.z }
  let shove = -1
  for (const on of HEELS.on) if (since(on) >= 0) shove = since(on)
  if (!sparks && shove >= 0 && shove < HEELS.frames && heels.z < 1) {
    sparks = { x: heels.x, y: heels.y, z: HEELS.z, back: Math.atan2(hull.y - heels.y, hull.x - heels.x), age: shove / fps, k: Math.min(1, (HEELS.frames - shove) / HEELS.out) }
  }

  // THE HIT, 49.2. Contact is seen `late` frames: the beam in the hull and the sparks of the hit, thrown at once. Then the white: the small
  // flash, or behind its own switch the giant one. From 49.2+ the sparks of the strike fly back from where the beam ends, as in the carried bars.
  if (struck) {
    const way = Math.atan2(hull.y - palms.y, hull.x - palms.x)
    const strike = between(palms, hull, Math.max(0, 1 - FLASH.back / room))
    const scale = seen(strike)
    const picture = Math.floor(since('49.2') - white.late + 1e-6)
    const pictures = white.giant ? Math.min(MOST, white.pictures) : FLASH.seen.length
    if (picture >= 0 && picture < pictures) {
      // The giant white keeps the small flash's own rise and fall, drawn out over its pictures, and no upper bound but its own number.
      const full = Math.max(...FLASH.seen)
      flash = white.giant
        ? { ...strike, r: Math.max(FLASH.least, (drawnOut(FLASH.seen, picture, pictures) / full) * white.wide * 540 / scale), alpha: drawnOut(FLASH.alpha, picture, pictures) }
        : { ...strike, r: clamp(FLASH.seen[picture]! / scale, FLASH.least, FLASH.most), alpha: FLASH.alpha[picture]! }
      lampOff = false
    }
    sparks = n < f('49.2+')
      ? { ...hull, back: way, age: (since('49.2') + HIT.lead) / fps, k: 1, burst: { streak: HIT.streak / fps, split: HIT.split, fan: HIT.fan, glow: HIT.glow, heavy: HIT.heavy, fast: clamp(HIT.speed / (200 * scale), HIT.fast[0], HIT.fast[1]), big: clamp(HIT.r / (6 * scale), HIT.big[0], HIT.big[1]), life: (f('49.2+') - f('49.2') + HIT.lead) / fps } }
      : { ...end, back: way + Math.PI, age: since('49.2+') / fps, k: ramp('49.2+', '49.3') }
  }

  // THE LAMPS: held down through bar 46 as the lens stands near the ball, and wherever the ball lies near his hands.
  const close = n < f('47.1') ? clamp((seen(mid) - LAMPS.lens[0]) / (LAMPS.lens[1] - LAMPS.lens[0]), 0, 1) : 0
  const nearHim = struck ? 1 : mix(LAMPS.near, 1, clamp((apart(palms, mid) - r) / (LAMPS.clear * r), 0, 1))
  const lamps = Math.min(n < f('47.1') ? mix(LAMPS.fire[0], LAMPS.fire[1], close) : 1, nearHim)
  const rooted = n < f('47.1') ? 1 - ramp('46.4+', '47.1') : 0
  const spark = rooted > 0 ? { ...palms, r: ROOT.r * (1 + ROOT.more * fire), k: rooted } : null

  const state: BeamsState = { his, its, ball, dome, white: flash, sheath, sheathIts, spark, sparks, lamps, cool: mix(1, LAMPS.cool, close), ...(lampOff ? { whiteLamp: false } : {}) }
  return shapeOf(state)
}
