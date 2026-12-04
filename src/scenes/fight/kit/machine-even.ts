import type { Emitter } from '../../../real/types'
import type { At, Draw, Spot, Where } from '../contract'
import { HULL, LEFT, OLD, act, ease, pointOf, type Stance, type Stand } from './machine-acts'
import { machineDraw, type Machine } from './machine-stand'

// THE MACHINE STRUCK AND STRIKING BACK, bars 29 to 41 of the 53-bar cut: one file, one function for the thin cells of those bars.
// It CALLS the figure of the kit (machine-acts.ts) and changes nothing of it. What moves is what the figure has: its place, its lean (the old body's
// own frames of bracing, feet planted), its tip and its sag (the body turned or sunk over planted feet, the legs solved again), a shove of the whole
// posed figure (a skid: the feet scrape with it) and the levels of its eye and lamps. Nothing is added, taken away or coloured.
//
// THE CLOCK IS HANDED IN: this file imports no clock. A place is written as bar.beat of the 53-bar cut and asked of the clock it is given.
// KEYED SO FAR: bars 29 and 30 (the body; what it fires from 30.4+ comes with bar 31). The later bars wait for their rows; outside the keyed bars the function answers with the nearest keyed frame.
//
// THE SWITCH: off, and with it off `machineEven` gives null, so a cell that asks it draws what it drew before.
export const EVEN: { on: boolean } = { on: false }

// The clock a caller hands in: the scene frame of a bar.beat of the 53-bar cut, and the frame of the 55-bar cut on the same place of the music
// (the kit reads what the body has lost, and its idle time, by that frame).
export interface Beats {
  at(name: string): number
  today(frame: number): { frame: number } | null
}
export type V3 = [number, number, number]

// ---- WHERE IT COMES FROM: the bars before leave it braced, leaned back over planted feet, on this stand ----
const ENTRY = { x: 700, y: 535, heading: LEFT, from: '29.1', until: '31.1' } as const

// ---- WHAT EACH OF HIS BLOWS DOES TO IT (no two alike) ----
// 29.1, a blow from below under the chin while it is leaned back: DRIVEN. The whole figure skids one foothold straight back, still leaned, its feet
// scraping. It does not right itself: it REELS, swaying forward a part of the way and back, slowly, over feet that do not move.
// 29.3+, 29.4, 29.4+, three fists on the helm while it reels: each KNOCKS it back toward its deepest lean, most of it on the frame after the fist and
// less far each time. The first rolls it to its right; the second rolls it to its left and the helm's lamps dip; the third throws its nose up, its
// knees give and the eye stutters.
// 30.1 to 30.2, nobody strikes: it COMES DOWN level, staggering a step to its own left as it does, forefeet coming down on the new footing.
// (The step is also what the floor asks: straight back along the line it comes in on, its right forefoot would be dragged through the foot plate of
// the pillar behind its right shoulder; the step takes the foot's line clear of the plate before the body is driven back.)
// 30.2+, a kick into the eye: DRIVEN FAR. The eye flares; it skids three footholds back, sinking on its legs, and the skid dies on 30.3, where its
// feet bite and it stands up out of the sink.
//
// A SKID is a shove of the posed figure, whole footholds long (the feet stand on a grid of FOOTHOLD pixels by the body's place, so the figure shoved a
// whole foothold is the figure standing one foothold on): fastest on the frame after the blow, dead when it ends.
export const FOOTHOLD = 40
// `frames` or `to`: how long it runs, or the beat it dies on. `feet`: where each foot stands when the skid starts, from the body's place (page pixels;
// 0 left fore, 1 right fore, 2 left hind, 3 right hind), read off the posed figure; they go with the shove.
const SKIDS: readonly { at: string; far: number; frames?: number; to?: string; feet: readonly (readonly [number, number])[] }[] = [
  { at: '29.1', far: 1 * FOOTHOLD, frames: 10, feet: [[-158.8, 140.8], [-213.4, -151.8], [161.3, 189.5], [215.9, -200.8]] },
  { at: '30.2+', far: 3 * FOOTHOLD, to: '30.3', feet: [[-159.2, 143.9], [-213.6, -141.1], [161.2, 200.4], [215.6, -197.6]] }
]
// The lean, by its share: 1 is the brace it comes in with, the deepest the body has; 0 is level. Between the beats named it goes smoothly (still on
// each beat); `hit` is a fist: from that beat the share jumps, most of it on the first frame, whole on the second.
const LEAN: readonly (readonly [at: string, share: number, hit?: number])[] = [
  ['29.2', 0.76], ['29.2+', 0.88], ['29.3+', 0.62, 0.9], ['29.4', 0.74, 0.96], ['29.4+', 0.84, 1], ['30.1', 0.94], ['30.2', 0]
]
// The tips laid over it, radians: [nose down, top to its left]. Up in two frames, back level in `down`.
const TIPS = [
  { at: '29.3+', to: [0, -0.07], down: 10 },
  { at: '29.4', to: [0, 0.07], down: 10 },
  { at: '29.4+', to: [-0.03, -0.02], down: 12 }
] as const
// The sinks: the knees give on the third fist and it comes up again as it comes level; it sinks through the long skid and stands up after it.
const SINKS = { gives: '29.4+', by: 14, over: 3, level: ['30.1', '30.2'], low: 20, rises: 12 } as const
// The side step: to the hull's left, while it comes level; a footing on which all four feet rest.
const STEP = { from: '30.1', to: '30.2', aside: 32 } as const
const EYE = { hot: 2, stutters: '29.4+', low: 0.5, flares: '30.2+', high: 3.2, held: 4, back: 8 } as const
const HELM_LAMP = { group: 4, on: '29.4', low: 0.2, held: 3, back: 6 } as const

// The points of the hull his blows land on: ahead of the middle, to its left, over the floor, at rest.
export const EVEN_POINTS = { chin: [125, 0, 150], eye: [HULL.eye.fore, 0, HULL.eye.z], face: [HULL.eye.fore, 0, 200] } as const
export const EVEN_STRUCK: readonly { at: string; point: keyof typeof EVEN_POINTS; answer: string }[] = [
  { at: '29.1', point: 'chin', answer: 'driven one foothold, leaned; it reels' },
  { at: '29.3+', point: 'face', answer: 'knocked back on planted feet, rolled to its right' },
  { at: '29.4', point: 'face', answer: 'knocked back less, rolled to its left, helm lamps dip' },
  { at: '29.4+', point: 'face', answer: 'knocked back least, nose thrown up, knees give, eye stutters' },
  { at: '30.2+', point: 'eye', answer: 'eye flares; driven three footholds, sinking; the skid dies on the next beat' }
]

const unit = (u: number): number => Math.min(1, Math.max(0, u))
// How much of a skid is done `k` frames after its blow: most on the first frame.
const slid = (k: number, frames: number): number => 1 - (1 - unit(k / frames)) ** 3
// A knock: most of it on the first frame, whole on the second, then gone smoothly over `down`.
const knock = (k: number, down: number): number => (k <= 0 ? 0 : k < 1 ? 0.7 * k : k < 2 ? 0.7 + 0.3 * (k - 1) : 1 - ease((k - 2) / down))
// A level struck low: there on the first frame, held, then back.
const dipped = (k: number, held: number, back: number): number => (k <= 0 ? 0 : k < 1 ? k : k <= held ? 1 : 1 - ease((k - held) / back))

// What the body does on a frame, as plain numbers.
export interface EvenBody {
  x: number
  y: number
  heading: number
  shove: { x: number; y: number }
  lean: number
  tip: readonly [number, number]
  sag: number
  eye: number
  lamps: readonly number[]
}
const whole = (v: number): number => Math.round(v * 1e6) / 1e6 + 0
export function evenBody(c: Beats, asked: number): EvenBody {
  const n = Math.min(Math.max(asked, c.at(ENTRY.from)), c.at(ENTRY.until))
  const heading = ENTRY.heading, bx = -Math.cos(heading), by = -Math.sin(heading)
  let far = 0, slide = 0, sunk = 0
  for (const s of SKIDS) {
    const frames = s.frames ?? c.at(s.to!) - c.at(s.at), k = n - c.at(s.at)
    if (k >= frames) far += s.far; else if (k > 0) slide += s.far * slid(k, frames)
    if (s.to) sunk = SINKS.low * unit(k / frames) * (1 - ease((k - frames) / SINKS.rises))
  }
  // the lean: held through the first skid, then from beat to beat
  let lean = 1, from = c.at(SKIDS[0]!.at) + SKIDS[0]!.frames!
  for (const [beat, share, hit] of LEAN) {
    const to = c.at(beat)
    if (n <= from) break
    lean += (share - lean) * ease((n - from) / (to - from))
    if (n <= to) break
    lean = share
    from = to
    if (hit !== undefined) { const k = n - to; lean += (hit - share) * (k < 1 ? 0.7 * k : k < 2 ? 0.7 + 0.3 * (k - 1) : 1); if (k < 2) break; lean = hit; from = to + 2 }
  }
  let fore = 0, left = 0
  for (const t of TIPS) { const u = knock(n - c.at(t.at), t.down); fore += t.to[0] * u; left += t.to[1] * u }
  const sag = SINKS.by * ease((n - c.at(SINKS.gives)) / SINKS.over) * (1 - ease((n - c.at(SINKS.level[0])) / (c.at(SINKS.level[1]) - c.at(SINKS.level[0])))) + sunk
  const eye = EYE.hot + (EYE.low - EYE.hot) * dipped(n - c.at(EYE.stutters), 2, 3) + (EYE.high - EYE.hot) * dipped(n - c.at(EYE.flares), EYE.held, EYE.back)
  const lamps = [1, 1, 1, 1, 1]
  lamps[HELM_LAMP.group] = 1 + (HELM_LAMP.low - 1) * dipped(n - c.at(HELM_LAMP.on), HELM_LAMP.held, HELM_LAMP.back)
  // the hull's left on the page, and how far the side step has gone
  const lx = Math.sin(heading), ly = -Math.cos(heading), aside = STEP.aside * ease((n - c.at(STEP.from)) / (c.at(STEP.to) - c.at(STEP.from)))
  return { x: whole(ENTRY.x + bx * far + lx * aside), y: whole(ENTRY.y + by * far + ly * aside), heading, shove: { x: whole(bx * slide), y: whole(by * slide) }, lean: whole(lean), tip: [whole(fore), whole(left)], sag: whole(sag), eye, lamps }
}

// ---- WHERE A POINT OF THE HULL IS under the tip, the lean and the sink (each law read off the posed figure; the test holds them to it) ----
// The tip turns the body about a point of its own middle line; its own long axis runs down toward the nose by the deck's slope.
const TIP = { pivot: 55.9, slope: 0.13 } as const
// The lean, by its share: the middle goes back and sinks, the nose comes up, and the body lies a little over to one side.
const LEANT = { back: [1, 107.66], side: [1, -0.22], high: [60.33, -17, -1.16], pitch: [0.0167, 0.4168], roll: [-0.0161, -0.0017] } as const
function tipped(p: V3, tip: readonly [number, number], sag: number): V3 {
  const t = Math.hypot(tip[0], tip[1])
  if (t === 0) return [p[0], p[1], p[2] - sag]
  const a: V3 = [(-tip[1] / t) * Math.cos(TIP.slope), tip[0] / t, (tip[1] / t) * Math.sin(TIP.slope)]
  const q: V3 = [p[0], p[1], p[2] - TIP.pivot], c = Math.cos(t), s = Math.sin(t), d = (a[0] * q[0] + a[1] * q[1] + a[2] * q[2]) * (1 - c)
  const x: V3 = [a[1] * q[2] - a[2] * q[1], a[2] * q[0] - a[0] * q[2], a[0] * q[1] - a[1] * q[0]]
  return [q[0] * c + x[0] * s + a[0] * d, q[1] * c + x[1] * s + a[1] * d, q[2] * c + x[2] * s + a[2] * d + TIP.pivot - sag]
}
function leant(p: V3, v: number): V3 {
  const th = LEANT.pitch[0] + LEANT.pitch[1] * v, ro = LEANT.roll[0] + LEANT.roll[1] * v
  const c = Math.cos(th), s = Math.sin(th), cr = Math.cos(ro), sr = Math.sin(ro), up = p[2] - HULL.z
  return [
    -(LEANT.back[0] + LEANT.back[1] * v) + p[0] * c - up * s * cr,
    LEANT.side[0] + LEANT.side[1] * v - p[0] * s * sr * cr + p[1] * cr - up * c * sr,
    LEANT.high[0] + LEANT.high[1] * v + LEANT.high[2] * v * v + p[0] * s * cr * cr + p[1] * sr + up * c * cr
  ]
}
// A point of the hull, given by its place at rest (ahead of the middle, to its left, over the floor), on the page and over the floor on a frame.
// It reads nobody: whoever strikes it may ask it while his own keys are laid. It answers whatever the switch says: it draws nothing.
export function evenHull(c: Beats, n: number, fore: number, left: number, up: number): V3 {
  const b = evenBody(c, n)
  // the tip turns the body in its own measures; the lean carries that; the sink is a plain drop
  const t = tipped([fore, left, up], b.tip, 0), p = b.lean > 0 ? leant(t, b.lean) : t
  const on = pointOf({ x: b.x + b.shove.x, y: b.y + b.shove.y, heading: b.heading }, p[0], p[1], p[2] - b.sag)
  return [on.x, on.y, on.z]
}

// The stance the kit's figure is posed with on a frame.
export function evenStance(c: Beats, n: number, him?: { x: number; y: number } | null): Stance {
  const b = evenBody(c, n), tips = b.tip[0] !== 0 || b.tip[1] !== 0
  return {
    x: b.x, y: b.y, heading: b.heading,
    ...(b.lean > 0 ? { old: OLD.recoil(1 - b.lean / 2) } : {}),
    ...(b.shove.x !== 0 || b.shove.y !== 0 ? { shove: b.shove } : {}),
    ...(him ? { him: { x: him.x, y: him.y } } : {}),
    states: { glass: 1, eye: b.eye, lamps: b.lamps, sag: b.sag, ...(tips ? { tip: b.tip } : {}) }
  }
}

// THE SKIDS, for whoever lays dust: the frames a skid runs over, and where each foot stands when it starts and when it has stopped (page pixels;
// 0 left fore, 1 right fore, 2 left hind, 3 right hind). The test holds them to the posed figure.
export interface Skid { at: string; from: number; until: number; by: { x: number; y: number }; feet: readonly { from: { x: number; y: number }; to: { x: number; y: number } }[] }
export function evenSkids(c: Beats): Skid[] {
  return SKIDS.map((s) => {
    const from = c.at(s.at), until = s.to ? c.at(s.to) : from + s.frames!, a = evenBody(c, from), z = evenBody(c, until), by = { x: z.x - a.x, y: z.y - a.y }
    return { at: s.at, from, until, by, feet: s.feet.map(([dx, dy]) => ({ from: { x: a.x + dx, y: a.y + dy }, to: { x: z.x + dx, y: z.y + dy } })) }
  })
}

// ---- FOR THE THIN CELLS ----
export interface EvenMachine {
  // The frames it is keyed on: from `from` to before `until`.
  from: number
  until: number
  stand(n: number): Stand
  pose(n: number, m: Machine, light?: (e: Emitter) => void): void
  draw: Draw
  spot: Where
  hull(n: number, fore: number, left: number, up: number): V3
  skids: readonly Skid[]
}
// The machine of these bars for a cell: null while the switch is off. `gaze` is where its eye and turret look (the caller's; unset, straight ahead).
export function machineEven(c: Beats, gaze?: (n: number) => { x: number; y: number } | null): EvenMachine | null {
  if (!EVEN.on) return null
  const stand = (n: number): Stand => { const b = evenBody(c, n); return { x: b.x + b.shove.x, y: b.y + b.shove.y, heading: b.heading } }
  // The kit reads the body's time and what it has lost by a frame of the 55-bar cut: the frame there on the same place of the music.
  const kit = (n: number): number => c.today(n)?.frame ?? n
  return {
    from: c.at(ENTRY.from),
    until: c.at(ENTRY.until),
    stand,
    pose: (n, m, light) => act(kit(n), m, evenStance(c, n, gaze?.(n)), light),
    draw: (a: At, out) => machineDraw(a, out),
    spot: (a): Spot => { const s = stand(a.n); return { x: s.x, y: s.y, z: HULL.z } },
    hull: (n, fore, left, up) => evenHull(c, n, fore, left, up),
    skids: evenSkids(c)
  }
}
