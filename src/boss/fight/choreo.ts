// Round two of the film's boss fight as a hand-to-hand fight: what the arrow figure looks like at every film frame from ROUND2 to ARMS.
// Plain numbers: no three.js, no clock, no state. Every function here is a pure function of the film frame (fractions allowed).
// The figure lives in one plane that shows its white face to the south of the page, so every blow is thrown along the page's x axis or up and down.
// Places are page px; `lift` is px above the floor: carried by the hip, hands and feet over the floor, and by `ground` on a thing he stands on.
import { POSES, STAND, floorHigh, mixPose, toPage, type StandPose, type V3 } from '../finish/acting'
import { config } from '../../config'
import { OUTLINE_BOX } from '../../cursor/contract'
import { BLOWS } from '../../cursor/film/blows'
import { LAST } from '../tune'
import { PARRIES } from './parries'
import { SEATS } from './seats'

type V2 = [number, number]
type Ease = 'smooth' | 'out' | 'in' | 'line' | 'hold'
interface Key { f: number; p: StandPose; e: Ease }

export const FIGHT = { from: 8868, until: 9667, scale: 1.5 } as const

const TURN = Math.PI * 2

// The boss's place by frame: STATED by the boss helper 18:06Z (its own measurement); replaced by its bossPlaceAt when that exists.
export function bossAt(f: number): { x: number; y: number } {
  if (f <= 8868) return { x: 960, y: 548 }
  if (f <= 8930) { const t = (f - 8868) / 62; return { x: 960 - 78 * t, y: 548 - 3 * t } }
  if (f <= 9000) { const t = (f - 8930) / 70; return { x: 882 - 53 * t, y: 545 - t } }
  return { x: 829, y: 544 }
}

// Where he starts (the feet of the power-up at ROUND2) and where he must stand when the charge takes over at ARMS.
export const START = { x: 310, y: 481 } as const
// Where round two leaves him: the feet of the stand the finish is built from (`LAST.stand` is the tip of that stand). Read when asked, not when this file loads: the acting file takes this one in.
export const MARK = { get x(): number { return LAST.stand[0] - STAND.tip[0] }, get y(): number { return LAST.stand[1] + STAND.tip[1] } }
// The way there after the boss falls (beat 10): where the first leap touches down, the top of the second leap's bow, and the feet he stands on from the landing on.
const TOUCH = { x: 735, y: 338 } as const
const BOW = { x: 634, y: 532 } as const
const STOOD: [V2, V2] = [[-15, 0], [17, 0]]
export const LANDED = 9644
// His stand before the volley: on the place the first shell lands on (1316, 369), and 40 px or more from the stump of pillar.4 at (1384, 352).
const STAND9 = { x: 1268, y: 410 } as const

type Pick = 'far' | 'high' | 'low' | 'heel'
interface Mark { f: number; kind: 'punch' | 'kick' | 'parry'; dir: 1 | -1; pick: Pick }
export interface Contact { frame: number; kind: 'punch' | 'kick' | 'parry' | 'blast'; x: number; y: number; z: number; from: [number, number] }
const marks: Mark[] = []
// The strips of the hull's back he can stand on, beside the long barrel, and the helm's crown: px above the floor (the boss helper's measure).
// A SEAT is a point of the boss's standing body in its own px (ahead along the nose, to its left, up from the floor as if it stood level). Where that point is
// on the page at a frame (the stance leans 0.13 rad nose-down, and every blow before it has knocked the body about) is the boss helper's to say: a tool asks
// hullPointAt for every seat in `fightAsks()` and writes the answers into seats.ts. This file must not call the boss (the boss turns to where he is).
// The body: deck 121 up, 30 to 49 to a side; coil 186 up; breech 189 up, 50 to 165 behind; helm 84 to 154 ahead, its crown 237 up on the middle line, its face the plate 154 ahead.
// `barrel`: the seat is on the barrel (coil or breech), which droops when the boss is all but dead: the boss's `barrelPointAt` says where it is, not `hullPointAt`.
export interface Ask { key: string; frame: number; fwd: number; left: number; up: number; barrel: boolean }
const asks: Ask[] = []
const BODY = { risen: 55.93, pitch: 0.13 } as const
const nose = (f: number): number => (f < 9000 ? -3.19 : f < 9330 ? 0 : f < 9438 ? 2.9 : -0.45)
function seat(f: number, fwd: number, left: number, up: number, name = 'hit'): V3 {
  const key = `${f} ${name}`
  if (!asks.some((a) => a.key === key)) asks.push({ key, frame: f, fwd, left, up, barrel: name === 'blast' && fwd >= -165 && fwd <= 42 && up >= 131 && up <= 189 })
  const told = SEATS[key]
  if (told) return [told[0], told[1], told[2]]
  // Not told yet (the tool has not run): the body at rest.
  const b = bossAt(f), h = nose(f), z = up - BODY.risen, ahead = fwd * Math.cos(BODY.pitch) + z * Math.sin(BODY.pitch)
  return [b.x + ahead * Math.cos(h) + left * Math.sin(h), b.y + ahead * Math.sin(h) - left * Math.cos(h), z * Math.cos(BODY.pitch) - fwd * Math.sin(BODY.pitch) + BODY.risen]
}
const DECK = 121
// His step on the leg that spears the floor: frame, page x, page y, height of the sole. A test holds it to the hip of the boss's legsAt.
export const LEG_STEPS: readonly (readonly [number, number, number, number])[] = [[8950, 784, 607, 98]]
const CROWN = 237
const FACE = 154

// The frames the nine quick blasts leave his hands, and the last pose's aim: both palms thrown down and forward from the air.
const RAPID = [9518, 9522, 9526, 9529, 9532, 9535, 9537, 9539, 9541] as const
const AIMED: Partial<StandPose> = { lean: -0.62, hands: [[66, 30, 12], [62, 14, 13]] }

let made: Key[] | null = null
// The keys are laid out on the first call, not when the file is read: the finish's acting and this file read each other.
function make(): Key[] {
  const keys: Key[] = []
  // A pose facing page-right (the enemy is to the right). `dir` -1 mirrors it.
  const S = (hip: V2, lean: number, hands: [V3, V3], grip: V2, feet: [V2, V2], o: Partial<StandPose> = {}): StandPose => ({
    ...POSES.ready, hip, lean, hands, grip, feet, toes: [1, 1], knees: [1, 1], pitch: [0, 0], stretch: 1, puff: 0, tremble: 0, strain: 0, taut: 0, ...o
  })

  function mirror(p: StandPose): StandPose {
    const h = (v: V3): V3 => [-v[0], v[1], v[2]]
    const g = (v: V2): V2 => [-v[0], v[1]]
    return {
      ...p, hip: g(p.hip), lean: -p.lean,
      hands: [h(p.hands[1]), h(p.hands[0])], grip: [p.grip[1], p.grip[0]],
      feet: [g(p.feet[1]), g(p.feet[0])], toes: [-p.toes[1], -p.toes[0]], knees: [-p.knees[1], -p.knees[0]], pitch: [p.pitch[1], p.pitch[0]],
      ...(p.bend ? { bend: [g(p.bend[1] as V2), g(p.bend[0] as V2)] as [V2, V2] } : {})
    }
  }

  // The poses the fight is cut from, all facing page-right.
  const MOVES = {
    // On guard: both fists up before the chest, weight low.
    guard: S([0, 26], -0.14, [[16, 46, 8], [32, 52, 10]], [1, 1], [[-22, 0], [18, 0]]),
    // Coiled: knees deep, fists at the hips.
    crouch: S([-2, 16], -0.3, [[-22, 22, 6], [-6, 24, 8]], [1, 1], [[-26, 0], [22, 0]], { stretch: 0.9 }),
    // Flying flat, one fist ahead.
    fly: S([0, 30], -1.3, [[-26, 26, 4], [70, 36, 10]], [1, 1], [[-50, 26], [-42, 38]], { pitch: [1.2, 1.2], stretch: 1.08, taut: 1 }),
    // Flying flat, the fist drawn back for the blow.
    flyCocked: S([0, 30], -1.15, [[40, 40, 8], [-30, 46, 6]], [1, 1], [[-48, 24], [-36, 40]], { pitch: [1.2, 1.2], stretch: 1.04 }),
    // The wind-up of a right: the fist behind the ear, the left out as a sight.
    windR: S([-5, 26], 0.28, [[36, 46, 10], [-30, 50, 6]], [0.6, 1], [[-26, 0], [16, 0]], { strain: 0.5 }),
    windL: S([-5, 26], 0.2, [[-28, 46, 6], [30, 44, 10]], [1, 0.6], [[-26, 0], [16, 0]], { strain: 0.5 }),
    // A right at contact: the arm straight, the body thrown after it, the back leg stretched.
    punchR: S([9, 25], -0.48, [[-20, 30, 4], [76, 41, 12]], [1, 1], [[-38, 0], [20, 0]], { strain: 1, stretch: 1.07, taut: 1 }),
    punchL: S([8, 26], -0.36, [[74, 45, 12], [-16, 32, 4]], [1, 1], [[-36, 0], [20, 0]], { strain: 1, stretch: 1.05, taut: 1 }),
    // The same thrown in the air: the legs trail.
    airR: S([6, 28], -0.6, [[-22, 28, 4], [76, 42, 12]], [1, 1], [[-40, 12], [-18, 4]], { pitch: [0.9, 0.5], strain: 1, stretch: 1.07, taut: 1 }),
    airL: S([5, 28], -0.45, [[74, 46, 12], [-18, 30, 4]], [1, 1], [[-38, 8], [-14, 2]], { pitch: [0.8, 0.4], strain: 1, stretch: 1.05, taut: 1 }),
    // A hook: the arm bent, the fist at the level of the shoulder.
    hookL: S([6, 27], -0.3, [[58, 58, 14], [-12, 36, 4]], [1, 1], [[-34, 6], [-10, 0]], { pitch: [0.7, 0.3], strain: 1 }),
    hookR: S([8, 27], -0.5, [[-14, 34, 4], [60, 54, 14]], [1, 1], [[-36, 8], [-12, 2]], { pitch: [0.7, 0.3], strain: 1 }),
    // The backhand: wound across the chest, then flung out.
    backWind: S([-3, 25], 0.3, [[-30, 28, 5], [-16, 54, 12]], [1, 1], [[-24, 0], [18, 0]], { strain: 0.5 }),
    backhand: S([5, 26], -0.34, [[-28, 30, 4], [62, 50, 10]], [1, 1], [[-30, 0], [22, 0]], { strain: 1, taut: 1 }),
    // The wind-up of an uppercut: the fist at the knee.
    upWind: S([-2, 15], 0.1, [[14, 36, 8], [8, 6, 8]], [1, 1], [[-24, 0], [22, 0]], { stretch: 0.9, strain: 0.6 }),
    // The uppercut at contact: the fist over the head, the body stretched after it, the feet off the floor.
    upper: S([5, 34], -0.22, [[-24, 24, 4], [30, 78, 10]], [1, 1], [[-16, 2], [8, 12]], { pitch: [0.8, 0.5], stretch: 1.12, strain: 1, taut: 1 }),
    // A side kick: the wind-up (knee up) and the contact (the leg straight, the body leant away).
    kickWind: S([-4, 30], 0.3, [[-26, 44, 6], [10, 50, 8]], [1, 1], [[-10, 0], [12, 30]], { pitch: [0, 0.4], knees: [1, 1] }),
    kick: S([-6, 31], 0.72, [[-36, 36, 6], [-14, 56, 8]], [1, 1], [[-12, 0], [31, 45]], { pitch: [0, -0.5], strain: 0.8, stretch: 1.04 }),
    // The same in the air, for a spin kick: the other leg tucked.
    spinKick: S([-6, 32], 0.9, [[-40, 30, 6], [-22, 60, 8]], [1, 1], [[-16, 18], [31, 48]], { pitch: [0.6, -0.5], strain: 1, stretch: 1.05 }),
    // The heel raised over the head, and brought down.
    heelUp: S([0, 30], 0.42, [[-30, 40, 6], [26, 30, 6]], [1, 1], [[-10, 0], [12, 67]], { pitch: [0.8, -1.2], strain: 0.6 }),
    heelDown: S([4, 32], -0.3, [[-28, 54, 6], [22, 60, 6]], [1, 1], [[-18, 14], [43, 21]], { pitch: [0.8, -0.7], strain: 1, stretch: 1.05 }),
    // Coiled under a thing, both hands on the floor.
    floorCoil: S([-4, 14], -0.9, [[8, 0, 4], [24, 0, 6]], [0, 0], [[-24, 0], [-8, 0]], { stretch: 0.9 }),
    // Upside down on the hands, both feet driven up.
    feetUp: S([8, 40], -2.6, [[-8, 0, 4], [10, 0, 6]], [0, 0], [[20, 78], [32, 74]], { pitch: [-1.4, -1.4], stretch: 1.1, strain: 1 }),
    // A handstand on a thing, the body straight over it.
    handstand: S([0, 44], Math.PI, [[-9, 0, 4], [9, 0, 6]], [0, 0], [[-6, 84], [8, 82]], { pitch: [-1.5, -1.5], stretch: 1.05 }),
    // Both heels driven down on a thing.
    stomp: S([0, 17], -0.1, [[-34, 46, 6], [36, 48, 6]], [1, 1], [[-8, 0], [9, 0]], { stretch: 0.92, strain: 1 }),
    // Running: two poses, one for each foot.
    runA: S([6, 25], -0.5, [[34, 40, 8], [-26, 30, 4]], [1, 1], [[-34, 12], [20, 0]], { pitch: [1.0, 0] }),
    runB: S([6, 27], -0.5, [[-26, 30, 4], [34, 42, 8]], [1, 1], [[14, 2], [-28, 16]], { pitch: [0, 1.0] }),
    // Rolled into a ball.
    ball: S([0, 15], -0.6, [[10, 14, 6], [16, 20, 6]], [1, 1], [[-8, 4], [8, 2]], { stretch: 0.86 }),
    // Thrown: limbs loose.
    rag: S([0, 28], 0.5, [[-38, 52, 4], [34, 20, 4]], [0, 0], [[-26, 16], [22, 6]], { pitch: [0.6, 0.2] }),
    // Flat against a pillar.
    splat: S([0, 30], 0, [[-44, 58, 2], [44, 56, 2]], [0, 0], [[-24, 8], [26, 6]], { stretch: 0.9, pitch: [0.4, 0.4] }),
    // Forearms crossed before the face, the back foot dug in.
    brace: S([-3, 22], -0.34, [[20, 60, 12], [8, 56, 14]], [1, 1], [[-32, 0], [14, 0]], { strain: 1, stretch: 0.96 }),
    // On the knees, leant flat back: the slide under a beam.
    slide: S([-6, 12], 0.95, [[-36, 16, 4], [-30, 30, 4]], [0, 0], [[4, 0], [18, 0]], { toes: [1, 1], pitch: [1.2, 1.2], knees: [-1, -1], stretch: 0.96 }),
    // Tucked, turning over in the air.
    tuck: S([0, 22], -0.8, [[10, 22, 6], [16, 28, 6]], [1, 1], [[-10, 10], [6, 8]], { stretch: 0.9 }),
    // Both fists locked over the head, and brought down.
    // A hammer blow of one fist, thrown inside a flurry: he leans back with the fist up before his head against the sky, the elbow out before him and the
    // forearm upright; then it comes down on the crown,
    // the forearm upright over it (the elbow up) and the other fist drawn back.
    hamUp: S([-4, 28], 0.42, [[-20, 42, 6], [12, 82, 2]], [1, 1], [[-26, 8], [-6, 14]], { pitch: [0.8, 0.6], strain: 0.7, bend: [[0, -1], [0.9, -0.4]] }),
    hamDown: S([8, 28], -0.62, [[-12, 46, 4], [54, 30, 0]], [1, 1], [[-34, 14], [-14, 6]], { pitch: [0.9, 0.5], strain: 1, stretch: 1.04, bend: [[0, -1], [-0.2, 0.95]] }),
    hammerUp: S([0, 30], 0.3, [[2, 96, 8], [8, 98, 10]], [1, 1], [[-22, 10], [-6, 18]], { pitch: [0.8, 0.6], stretch: 1.1, strain: 0.7 }),
    hammer: S([8, 28], -0.62, [[44, 32, 10], [48, 28, 12]], [1, 1], [[-34, 14], [-14, 6]], { pitch: [0.9, 0.5], strain: 1, stretch: 1.04 }),
    // A blast from one open hand: the other is cocked at the hip.
    palmR: S([4, 26], -0.24, [[-10, 30, 6], [74, 44, 12]], [0.6, 0], [[-30, 0], [20, 0]], { strain: 0.8, taut: 1 }),
    palmL: S([4, 26], -0.16, [[72, 47, 12], [-8, 30, 6]], [0, 0.6], [[-30, 0], [20, 0]], { strain: 0.8, taut: 1 }),
    // A shot struck away with the back of an open hand.
    batL: S([0, 26], 0.2, [[30, 70, 12], [-6, 30, 6]], [0, 0.6], [[-26, 0], [20, 0]], { strain: 0.6 }),
    batR: S([2, 26], -0.1, [[-8, 30, 6], [46, 24, 14]], [0.6, 0], [[-26, 0], [22, 0]], { strain: 0.6 }),
    // An elbow thrown up.
    elbow: S([2, 27], -0.2, [[-12, 30, 6], [22, 62, 14]], [1, 1], [[-24, 0], [20, 0]], { strain: 0.8, tuck: 0.6 }),
    // Both arms swung back and high, then both palms thrown forward side by side.
    bothWind: S([-6, 24], 0.36, [[-36, 68, 4], [-22, 80, 6]], [0.3, 0.3], [[-30, 0], [18, 0]], { strain: 0.7, stretch: 1.04, puff: 0.3 }),
    both: S([9, 24], -0.3, [[70, 52, 12], [72, 36, 13]], [0, 0], [[-38, 0], [24, 0]], { strain: 1, stretch: 1.04, taut: 1, puff: 0.2 }),
    // Knees at the chest in the air, both soles turned at the enemy; then both legs shot out, the body flat behind them.
    dropWind: S([0, 30], 0.8, [[10, 44, 8], [20, 52, 8]], [1, 1], [[10, 22], [16, 30]], { pitch: [-0.3, -0.3], stretch: 0.92, strain: 0.6 }),
    dropKick: S([-8, 30], 1.32, [[-44, 40, 6], [-36, 58, 8]], [1, 1], [[44, 31], [47, 40]], { pitch: [-0.9, -0.9], strain: 1, stretch: 1.12, taut: 1 }),
    // After it: arms hanging.
    spent: S([2, 27], -0.16, [[-34, 24, 5], [40, 23, 5]], [0, 0], [[-14, 0], [16, 0]], { stretch: 0.97 })
  } satisfies Record<string, StandPose>

  type Move = keyof typeof MOVES

  // `lift` is px above the floor. Over the floor it is carried by the hip, the hands and the feet, so that the shadow stays on the floor; on a thing he stands on (`deck`, px) it is carried by `ground`, and the shadow lies on that thing.
  let deck = 0
  const put = (f: number, move: Move | StandPose, x: number, y: number, lift = 0, dir: 1 | -1 = 1, e: Ease = 'smooth', o: Partial<StandPose> = {}, turns = 0): void => {
    const base = typeof move === 'string' ? MOVES[move] : move
    // What is changed in a move is said in the move's own sense (facing page-right), before the mirror.
    const faced = dir === 1 ? { ...base, ...o } : mirror({ ...base, ...o })
    const up = (lift - deck) / FIGHT.scale
    keys.push({
      f, e,
      p: {
        ...faced, lean: faced.lean + turns * TURN, x, y, ground: deck, scale: FIGHT.scale,
        hip: [faced.hip[0], faced.hip[1] + up],
        hands: [[faced.hands[0][0], faced.hands[0][1] + up, faced.hands[0][2]], [faced.hands[1][0], faced.hands[1][1] + up, faced.hands[1][2]]],
        feet: [[faced.feet[0][0], faced.feet[0][1] + up], [faced.feet[1][0], faced.feet[1][1] + up]]
      }
    })
  }
  // How far the limb that lands is from his feet in a move (page x, page y, px up), and where the feet must be for it to land on a seat.
  const reach = (move: Move | StandPose, dir: 1 | -1, kind: Mark['kind'], pick: Pick = 'far', o: Partial<StandPose> = {}): V3 => {
    const d = deck
    deck = 0
    put(0, move, 0, 0, 0, dir, 'hold', o)
    deck = d
    return limbAt(keys.pop()!.p, kind, dir, pick)
  }
  const feetOn = (s: V3, r: V3): [number, number, number] => [s[0] - r[0], s[1] - r[1], s[2] - r[2]]
  // The same key again `n` frames on: the pose is HELD.
  const held = (n: number): void => { const k = keys[keys.length - 1]!; keys.push({ f: k.f + n, p: k.p, e: 'hold' }) }
  // A whole number of turns is taken off (or put on) at a frame without the figure moving: the key before it is said again with the new count.
  const unwind = (turns: number): void => { const k = keys[keys.length - 1]!; keys.push({ f: k.f, p: { ...k.p, lean: k.p.lean + turns * TURN }, e: 'hold' }) }
  // A run from one place to another: a step every `every` frames.
  const run = (f0: number, f1: number, a: V2, b: V2, dir: 1 | -1, every = 4, lift: (t: number) => number = () => 0): void => {
    for (let f = f0, n = 0; f <= f1; f += every, n++) {
      const t = (f - f0) / (f1 - f0)
      put(f, n % 2 ? 'runB' : 'runA', a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, lift(t), dir, 'line')
    }
  }
  // The strike of a heavy blow: the key before it is the wind-up; one frame before the contact the limb is most of the way out and the body is stretched (the smear); the contact is HELD.
  const strike = (c: number, move: Move | StandPose, x: number, y: number, lift: number, dir: 1 | -1, hold = 2, o: Partial<StandPose> = {}, turns = 0): void => {
    const w = keys[keys.length - 1]!
    put(c, move, x, y, lift, dir, 'line', o, turns)
    const h = keys.pop()!
    if (c - w.f >= 2) keys.push({ f: c - 1, e: 'in', p: { ...mixPose(w.p, h.p, 0.6), stretch: h.p.stretch * 1.16, scale: FIGHT.scale } })
    keys.push(h)
    held(hold)
  }
  // What lands at a frame: which limb, and which way it travels on the page.
  const lands = (f: number, kind: Mark['kind'], dir: 1 | -1, pick: Pick = 'far'): void => { marks.push({ f, kind, dir, pick }) }
  // A point of the body's outline (outline units: the tip is (0, 0), the shoulders (1.6, 10.6) and (7.0, 10.6)) in the figure's plane, for a pose not yet mirrored.
  // The body turns about its pivot, which the pose carries at `hip`; an outline unit is as long as on the lying arrow.
  const bodyPt = (p: StandPose, ox: number, oy: number, z: number): V3 => {
    const u = config.cursor.heightPxAt1080 / OUTLINE_BOX.h
    const dx = (ox - STAND.pivot[0]) * u, dy = (STAND.pivot[1] - oy) * u * p.stretch
    const c = Math.cos(p.lean), n = Math.sin(p.lean)
    return [p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c, z]
  }
  // A flurry is thrown by the body. On the hit frame the arm is straight, the tip is thrown at the target and the body is forward. On every frame between two
  // hits the body is back and more upright (`back` px, `up` radians), the arm that has struck is bent again before him (`guard`: 8 outline units before its
  // shoulder), and the arm that strikes next is cocked: its fist black on the white of the body (`cock`), 23 to 27 px from its
  // shoulder, so that the hose of 43 px bends about a right angle at an elbow (`elbow`). On the frame before the hit it is wound a little deeper (`deep`).
  // `cock`: where the cocked fist lies on the body, in the outline's OWN units (the mirror turns the pose and not the outline: the straight edge is always
  // on the page's left), for the arm of each shoulder: [facing right: left shoulder, right shoulder], [facing left: left, right]. The arm of the shoulder
  // nearer the target is drawn back across the body to its far edge; the arm of the far shoulder is drawn up before the chest, clear of the dark cap of the tip.
  const WOUND = { back: 7, up: 0.24, deep: 0.1, guard: [8, -1.8], cock: [[[7.4, 8.4], [0.6, 8.0]], [[8.4, 9.0], [1.2, 8.4]]], z: 9, elbow: { guard: [0.2, -1], across: [0, -1], far: [-0.6, -0.8] } } as const
  const fore = (m: StandPose): 0 | 1 => (m.hands[0][0] > m.hands[1][0] ? 0 : 1)
  const between = (m: StandPose, struck: 0 | 1, deep: number, flat: boolean, dir: 1 | -1): StandPose => {
    const base: StandPose = { ...m, hip: [m.hip[0] - WOUND.back - 4 * deep, m.hip[1]], lean: m.lean + WOUND.up + WOUND.deep * deep, stretch: 1, taut: 0, strain: 0.6, grip: [1, 1] }
    const z = flat ? 1 : WOUND.z
    const s = STAND.shoulders[struck]
    const hands = [base.hands[0], base.hands[1]] as [V3, V3]
    hands[struck] = bodyPt(base, s[0] + WOUND.guard[0], s[1] + WOUND.guard[1], flat ? 1 : 8)
    // The pose is still facing right here: the hand that is cocked hangs, once mirrored, on the other shoulder, and the outline is met mirrored about the pivot.
    const k = dir === 1 ? 1 - struck : struck
    const c = WOUND.cock[dir === 1 ? 0 : 1][k]!
    hands[1 - struck] = bodyPt(base, dir === 1 ? c[0] : 2 * STAND.pivot[0] - c[0], c[1], z)
    // The elbows (`bend`, the way each goes, facing right): never over the head or the tip. The arm that struck: down. The cocked arm of the shoulder nearer
    // the target lies across the body: down. The cocked arm of the far shoulder: back and down, the upper arm behind him.
    const near = dir === 1 ? k === 1 : k === 0
    const bend: [V2, V2] = [[0, 0], [0, 0]]
    bend[struck] = [...WOUND.elbow.guard] as V2
    bend[1 - struck] = [...(near ? WOUND.elbow.across : WOUND.elbow.far)] as V2
    return { ...base, hands, bend }
  }
  type Thrown = { c: number; m: StandPose; x: number; y: number; lift: number }
  // `hammers`: which of the blows (by their place in the list) come DOWN on the crown instead: the fist is over his head for the frame before (two where there
  // is room), he hangs `HAMMER.high` px higher on those, and the contact is the underside of the fist.
  const HAMMER = { high: 0 } as const
  const flurry = (contacts: readonly number[], at: (n: number, f: number, r: V3, down: boolean) => [number, number, number], dir: 1 | -1, moves: readonly Move[], flat = false, first: Thrown | null = null, heavy = false, hammers: readonly number[] = []): void => {
    let was: Thrown | null = first
    contacts.forEach((c, n) => {
      if (hammers.includes(n)) {
        const [x, y, lift] = at(n, c, reach('hamDown', dir, 'punch', 'low'), true)
        if (was && c - was.c >= 4) put(was.c + 1, between(was.m, fore(was.m), 0, flat, dir), was.x, was.y, was.lift, dir, 'hold')
        put(Math.max(was ? was.c + 1 + (c - was.c >= 4 ? 1 : 0) : c - 1, c - 2), 'hamUp', x, y, lift + HAMMER.high, dir, 'hold')
        put(c, 'hamDown', x, y, lift, dir, 'hold')
        lands(c, 'punch', dir, 'low')
        if (contacts[n + 1] === undefined) held(1)
        was = { c, m: MOVES.hamDown, x, y, lift }
        return
      }
      const m0 = MOVES[moves[n % moves.length]!]
      // `flat`: the fists stay in his own plane (on the back's narrow strip the helm is straight ahead, not nearer the lens).
      const m: StandPose = flat ? { ...m0, hands: [[m0.hands[0][0], m0.hands[0][1], 1], [m0.hands[1][0], m0.hands[1][1], 1]] } : m0
      const [x, y, lift] = at(n, c, reach(m, dir, 'punch'), false)
      const arm = fore(m)
      // `heavy`: every hit is held a frame more where there is room (three frames to the next), and the arm is bent again after that.
      // Every key of a flurry is cut to, not moved to (`hold`): the film's shutter is open half a frame, and a pose that changes whole from frame to frame
      // was two pale figures in each. Each frame is one figure, black and white.
      // After a hammer blow he is above the crown and the next punch is before the lamp, some 90 px lower: the frame between is half-way down, not up there.
      const half = was && was.m === MOVES.hamDown ? 0.5 : 0
      if (was && c - was.c >= 3 && !heavy) put(was.c + 1, between(was.m, fore(was.m), 0, flat, dir), was.x + (x - was.x) * half, was.y + (y - was.y) * half, was.lift + (lift - was.lift) * half, dir, 'hold')
      if (was && c - was.c >= 2) put(c - 1, between(m, (1 - arm) as 0 | 1, 1, flat, dir), x, y, lift, dir, 'hold')
      put(c, m, x, y, lift, dir, was ? 'hold' : 'in')
      lands(c, 'punch', dir)
      const next = contacts[n + 1]
      if (next === undefined || (heavy && next - c >= 3)) held(1)
      was = { c, m, x, y, lift }
    })
  }

  // ---- Beat 1, 8868 to 8928: the split, the launch, the first blow on the shield.
  put(8868, POSES.power, START.x, START.y, 0, 1, 'hold')
  // The boss's first shot comes while the flame is still up. He steps into its line (the wind-up, three frames) and the back of his fist meets it
  // at the split (392, 451): one half goes on north-west to the gun in the corner, the other south-west down the floor, each about 65 px from his feet.
  const SPLIT = { x: 291, y: 436 }
  put(8870, 'backWind', 300, 456, 6)
  strike(8873, 'backhand', SPLIT.x, SPLIT.y, 0, 1, 2); lands(8873, 'parry', 1)
  // Down for the launch (the wind-up of the whole beat), then off the floor in a line at the shield.
  put(8880, 'crouch', SPLIT.x - 4, SPLIT.y + 4, 0, 1, 'out')
  put(8883, 'crouch', SPLIT.x - 6, SPLIT.y + 4, 0, 1, 'hold', { hip: [-6, 20], lean: 0.3 })
  put(8887, 'fly', 420, 488, 66, 1, 'in')
  put(8891, 'flyCocked', 556, 532, 64, 1, 'line')
  put(8894, 'windR', 622, 548, 58, 1, 'line', { feet: [[-40, 10], [-20, 4]], pitch: [0.9, 0.5] })
  strike(8897, 'airR', 632, 548, 56, 1, 2); lands(8897, 'punch', 1)
  put(8906, 'tuck', 596, 554, 120, 1, 'out', {}, 1); unwind(-1)
  put(8912, 'crouch', 560, 560, 0, 1, 'in')
  put(8920, 'crouch', 520, 560, 0, 1, 'out', { hands: [[-30, 4, 6], [-6, 24, 8]] })
  put(8927, 'guard', 520, 560, 0, 1, 'smooth', { lean: 0.22, hip: [-4, 24] })
  // ---- Beat 2, 8928 to 8988: the spear, the leap onto the hull's back, the first flurry on the back of the helm.
  put(8938, 'crouch', 520, 560)
  // The point comes down on (600, 558) at 8944, where he was three frames before; he is 70 px east and 38 px south of it as it lands, 65 px south of the shin's line
  // (the knee is to the north; the shin is thick, and 25 px from its line its south face stood before his upper half), and so whole in front of the leg from a south lens.
  put(8941, 'ball', 596, 558, 6, 1, 'line', {}, -0.5)
  put(8944, 'ball', 670, 596, 0, 1, 'line', {}, -1); unwind(1)
  // He gathers beside the planted leg for two frames and springs: one foot on the leg's hip (the boss helper's legsAt: hip (784, 607, 98) at 8950; the hip
  // does not move while the point is dragged, the shin and the knee do, so he does not tread on them), then over the helm's shoulder, head down at the top.
  put(8946, 'crouch', 676, 596, 0, 1, 'out')
  for (const [n, s] of LEG_STEPS.entries()) put(s[0], n % 2 ? 'runB' : 'runA', s[1], s[2], s[3], 1, 'line')
  put(8953, 'tuck', 812, 576, 268, 1, 'line', {}, -0.5)
  // He stands on the strip of the back south of the long barrel, behind the helm, and faces west.
  // His feet ride the deck and his fists the back plate of the helm, wherever the blows before have knocked them.
  const stood = (f: number): number => { deck = seat(f, -18, 38, DECK, 'deck')[2]; return deck }
  const behind = (f: number, r: V3, up = 212): [number, number, number] => { const s = seat(f, 84, 38, up); return [s[0] - r[0], s[1] - r[1], stood(f)] }
  const flat = (m: StandPose): StandPose => ({ ...m, hands: [[m.hands[0][0], m.hands[0][1], 1], [m.hands[1][0], m.hands[1][1], 1]] })
  { const [x, y, z] = behind(8956, reach(flat(MOVES.punchL), -1, 'punch')); put(8956, 'windL', x + 4, y, z, -1, 'out', {}, 1); unwind(-1) }
  flurry([8958, 8962, 8966, 8969, 8972, 8975], (n, f, r) => { const [x, y, z] = behind(f, r); return [x, y, z + (n % 2 ? 5 : 0)] }, -1, ['punchL', 'punchR'], true)
  { const [x, y, z] = behind(8978, reach('spinKick', -1, 'kick'), 219); put(8978, 'kickWind', x - 21, y, z + 8, -1, 'out', {}, 1); unwind(-1) }
  held(1)
  { const [x, y, z] = behind(8982, reach('spinKick', -1, 'kick'), 219); strike(8982, 'spinKick', x, y, z + 4, -1, 2); lands(8982, 'kick', -1) }
  { const [x, y, z] = behind(8988, reach('spinKick', -1, 'kick'), 219); put(8988, 'crouch', x + 41, y, z, -1) }
  deck = 0
  // ---- Beat 3, 8988 to 9078: the rockets.
  put(8995, 'tuck', 720, 480, 210, -1, 'out')
  put(9000, 'crouch', 640, 440, 0, -1, 'in')
  run(9001, 9021, [636, 442], [560, 470], -1)
  // The second rocket (558, 477) lands on 9023 where he ran two frames before: he is 70 px off it by then.
  run(9023, 9035, [541, 409], [521, 222], -1)
  put(9037, 'crouch', 521, 214, 0, 1)
  put(9041, 'fly', 610, 214, 70, 1, 'out')
  put(9056, 'fly', 1040, 228, 62, 1, 'line')
  put(9058, 'kickWind', 1090, 230, 66, 1, 'line')
  put(9060, 'kick', 1110, 230, 70, 1, 'in'); held(2); lands(9060, 'parry', 1)
  put(9066, 'crouch', 1180, 290, 0, -1, 'in')
  run(9068, 9076, [1182, 300], [1165, 455], -1)
  put(9077, 'windR', 1165, 455, 0, -1, 'line')
  // ---- Beat 4, 9078 to 9108: the one hit he takes.
  put(9078, 'rag', 1168, 453, 4, -1, 'hold')
  put(9096, 'splat', 1352, 374, 62, 1, 'line', {}, 2); unwind(-2); held(2)
  put(9106, 'spent', 1340, 400, 0, -1, 'in', { hip: [0, 12], feet: [[-16, 0], [22, 0]], hands: [[-30, 8, 5], [30, 6, 5]] })
  put(9107, POSES.knees, 1337, 403, 0, 1)
  // ---- Beat 5, 9108 to 9162: the roar.
  put(9118, 'guard', 1330, 425, 0, -1)
  put(9121, 'guard', 1330, 425, 0, -1)
  put(9125, 'brace', 1330, 425, 0, -1, 'out')
  put(9126, 'brace', 1334, 424, 0, -1, 'hold', { lean: -0.5 }); held(2)
  // The film lens is on the boss until 9146 and on him from then: he is still being ploughed back, arms crossed, for seven frames of that row, and only then
  // does the push die and the guard come down.
  put(9146, 'brace', 1444, 398, 0, -1, 'line', { lean: -0.52, hip: [-4, 19] })
  put(9153, 'brace', 1476, 390, 0, -1, 'out', { lean: -0.46, hip: [-4, 19] })
  put(9158, 'guard', 1476, 390, 0, -1, 'smooth', { hands: [[12, 34, 10], [30, 30, 8]] })
  put(9161, 'crouch', 1478, 390, 0, -1)
  // ---- Beat 6, 9162 to 9258: THE BIG FLURRY, 16 blows, all on the helm's face from the east and from above (the boss's nose is east, its face plane at x = 980).
  // The long barrel lies on the boss's middle line, its muzzle at (1104, 544), 158 px up: he fights 12 px south of that line, above the barrel, so that it is behind him.
  const LINE = 556
  // The dash: 370 px in three frames, the right fist cocked all the way.
  put(9163, 'flyCocked', 1300, 468, 96, -1, 'in')
  put(9164, 'flyCocked', 1180, 520, 118, -1, 'line')
  // Every blow is seated on the face plate where it is on that frame: the flurry drives the boss back about 40 px, and he goes with it.
  const face = (f: number, up: number, left = -30): V3 => seat(f, FACE, left, up)
  const lead = feetOn(face(9165, 207), reach('airR', -1, 'punch'))
  strike(9165, 'airR', ...lead, -1, 2); lands(9165, 'punch', -1)
  // Two of the eight come down on the crown at its front, 8 px south of the helm's middle line: clear of the blade that stands on the ridge, and not hanging over the face plate: the third, and the
  // last and biggest. The raised fist of the frame before stands whole against the sky; on the hit frame the film lens looks down on the top of the helm, so the
  // fist lies over the top plate there, not over sky. Their rows in blows.ts say `down: 0.95`, not 1: the boss dips under them all the same, and the boss
  // helper's test takes the first row after STAGE2 with `down` of exactly 1 for the heel of 9219, where the boss stands unknocked.
  flurry([9169, 9173, 9177, 9180, 9183, 9186, 9188, 9190], (n, f, r, down) => feetOn(down ? seat(f, 140, -8, CROWN) : face(f, 207 + [0, 10, -6][n % 3]!), r), -1, ['airL', 'airR'], false, { c: 9167, m: MOVES.airR, x: lead[0], y: lead[1], lift: lead[2] }, false, [2, 7])
  held(1)
  // The blade sweeps where he hung: he has dropped under it, and the drop is the wind-up of the uppercut.
  // The uppercut lands at the lamp's height (205 up on the hull, where the flurry lands), 27 px to the lens's side of it: the fist is black before the lamp's light.
  // 45 px lower it was a black fist on the black cheek and could not be seen.
  // He stands 18 px farther south for it (page y 574): on the flurry's line his flat body stood inside the muzzle brake (south face y 559, 109 to 139 px up) and
  // the long barrel lay over him from the waist down from every south lens. The contact stays 27 px south of the lamp (a blow 45 px off the boss's middle line
  // knocks its hull so that the boss helper's own count of its back and the drawn back part, its test at 9221): the fist is 2 px behind his own plane instead of 10 before it.
  // The fist lay on the edge of his own body then, 2 px behind his plane, and his own tip hid it from the film lens; thrown up beside the tip it was lost
  // against the tip's dark cap. Now his body arches BACK from the blow (the tip away from the boss) and the arm goes up and forward out of it, stretched, so
  // that arm and fist stand clear of his outline and the fist is black before the lamp's light: on the lamp, 8 px south of its middle, the knuckles 7 px
  // under it. He still stands on page y 574, before the barrel; the arm reaches 24 px north of his plane to the face.
  const NEAR = { lean: 0.2, hands: [[-24, 24, 4], [40, 98, -16]] as [V3, V3], taut: 1 }
  const cut = feetOn(seat(9200, FACE, -8, 198), reach('upper', -1, 'punch', 'high', NEAR))
  put(9194, 'upWind', cut[0] + 36, (LINE + cut[1]) / 2, 0, -1, 'in')
  put(9197, 'upWind', cut[0] + 24, cut[1], 0, -1, 'smooth', { hip: [-4, 12], hands: [[14, 34, 8], [6, 2, 8]] })
  strike(9200, 'upper', cut[0], cut[1], Math.max(0, cut[2]), -1, 2, NEAR); lands(9200, 'punch', -1, 'high')
  // The blow carries him straight up before the face, turning; the leg goes straight up at the top, and the heel comes down on the brow,
  // the front edge of the helm's top, clear of the tall blades behind it.
  const heel = feetOn(seat(9219, 150, -12, 234), reach('heelDown', -1, 'kick', 'heel'))
  put(9206, 'upper', cut[0] + 8, cut[1], 150, -1, 'out')
  put(9212, 'tuck', heel[0] + 4, LINE, heel[2] + 113, -1, 'out', {}, 1); unwind(-1)
  put(9216, 'heelUp', heel[0] + 4, LINE, heel[2] + 93, -1)
  strike(9219, 'heelDown', heel[0], LINE, heel[2], -1, 2); lands(9219, 'kick', -1, 'heel')
  // Off the brow, down before the face.
  // The hooks and the backhand land at the lamp's height, as the flurry does (30 px lower the glove was black on the black cheek), and he stands 18 px south of
  // the flurry's line for them, before the long barrel (see the uppercut).
  const hook = feetOn(face(9228, 200, -51), reach('hookL', -1, 'punch'))
  put(9225, 'windL', hook[0] + 12, hook[1], hook[2] + 7, -1, 'smooth')
  flurry([9228, 9231], (n, f, r) => feetOn(face(f, 200 + 8 * n, -51), r), -1, ['hookL', 'hookR'])
  const spin = feetOn(face(9234, 212, -12), reach('spinKick', -1, 'kick'))
  put(9233, 'kickWind', spin[0] + 20, LINE, spin[2] - 10, -1, 'line')
  put(9234, 'spinKick', spin[0], LINE, spin[2], -1, 'in'); held(1); lands(9234, 'kick', -1)
  const bh = feetOn(face(9238, 204, -45), reach('backhand', -1, 'punch'))
  put(9236, 'backWind', bh[0] + 4, bh[1], bh[2] + 2, -1, 'line')
  put(9238, 'backhand', bh[0], bh[1], bh[2], -1, 'in'); held(1); lands(9238, 'punch', -1)
  // The long barrel fires along the line he hung on: he is over it, turning backward, knees at his chest. Then both feet, down the line of the shot.
  const drop = feetOn(face(9249, 205, -12), reach('dropKick', -1, 'kick'))
  put(9242, 'tuck', drop[0] + 88, LINE, 330, -1, 'out', {}, -0.5)
  put(9245, 'dropWind', drop[0] + 130, LINE, 336, -1, 'smooth', {}, -1); unwind(1)
  strike(9249, 'dropKick', drop[0], LINE, drop[2], -1, 3); lands(9249, 'kick', -1)
  put(9254, 'tuck', 1150, 520, 190, -1, 'out', {}, -0.5)
  put(9257, 'crouch', 1240, 500, 0, -1, 'in', {}, -1); unwind(1)
  // ---- Beat 7, 9258 to 9330: he runs at it, hands on the crown, both heels down on it, and off again the way he came.
  put(9262, 'guard', 1240, 500, 0, -1)
  // The long barrel fires again as he comes (glow 9268, the bolt leaves 9272 along y 544, 122 px up at the muzzle and falling east): he is in its way, drops on his
  // back and slides under it feet first, one leg out ahead, a hand on the floor behind and the other arm up under the bolt, and is up and running again when it is
  // gone. The limbs are thrown wide of the body, so that they are seen from the side while he lies flat.
  const UNDER = { lean: 1.38, hip: [-4, 9] as V2, hands: [[-30, 0, 26], [14, 36, -16]] as [V3, V3], grip: [0, 1] as V2, feet: [[18, 0], [46, 7]] as [V2, V2], knees: [1, 1] as V2, pitch: [0, -0.5] as V2 }
  run(9263, 9267, [1236, 502], [1202, 510], -1)
  put(9270, 'slide', 1176, 517, 0, -1, 'in', UNDER)
  // The bolt's tail is east of him from 9274 on. He comes up in four frames, over a hand on the floor, not in two: a quarter turn of the body in two frames was a double image in the film.
  put(9274, 'slide', 1141, 525, 0, -1, 'line', UNDER)
  // Each of the four frames is one pose that is cut to (the pose half way is its own key): moved to, the film's open shutter held two or three figures in 9275 and 9276.
  const cutTo = (f: number, move: Move, x: number, y: number, o: Partial<StandPose> = {}): void => {
    const a = keys[keys.length - 1]!.p
    put(f, move, x, y, 0, -1, 'hold', o)
    const b = keys.pop()!
    keys.push({ f: f - 1, e: 'hold', p: { ...mixPose(a, b.p, 0.5), scale: FIGHT.scale } }, b)
  }
  cutTo(9276, 'slide', 1127, 528, { lean: 0.78, hip: [-4, 15] as V2, hands: [[-28, 0, 24], [18, 30, -12]] as [V3, V3], grip: [0, 1] as V2, feet: [[12, 0], [34, 0]] as [V2, V2], knees: [1, 1] as V2, pitch: [0, 0] as V2 })
  cutTo(9278, 'crouch', 1110, 532)
  run(9280, 9283, [1094, 537], [1066, 544], -1, 3)
  put(9285, 'crouch', 1054, 544, 0, -1, 'line')
  const top = seat(9292, 120, 0, CROWN)
  const heels = feetOn(top, reach('stomp', -1, 'kick', 'low'))
  deck = heels[2]
  put(9288, 'handstand', heels[0] + 24, 544, deck, -1, 'out')
  put(9291, 'tuck', heels[0] + 8, 544, deck + 25, -1, 'line', {}, -0.5)
  put(9292, 'stomp', heels[0], 544, deck, -1, 'in', {}, -1); held(1); unwind(1); lands(9292, 'kick', -1, 'low')
  deck = 0
  put(9298, 'tuck', 1030, 536, 300, -1, 'out', {}, -1); unwind(1)
  put(9306, 'crouch', 1180, 500, 0, -1, 'in')
  put(9318, 'crouch', 1320, 455, 0, -1, 'out', { hands: [[6, 24, 8], [30, 4, 6]] })
  put(9330, 'guard', 1320, 455, 0, -1)
  // ---- Beat 8, 9330 to 9438: three beams, three escapes, the face. The boss wheels after him through south: its nose (and the long barrel) is on
  // -0.18 at 9342, +0.41 at 9364 and +2.90 at 9386, and each beam leaves the muzzle along the nose. He is on each line three frames before its cut and gone at the cut.
  const round = (a: number, r: number): [number, number] => [829 + r * Math.cos(a), 544 + r * Math.sin(a)]
  put(9338, 'guard', 1320, 455, 0, -1)
  put(9339, 'crouch', 1320, 458, 0, -1, 'line')
  // The first beam is lit 9342 to 9348 and its nose starts after him at 9345: he is 75 px off its line at the cut and it comes after him to 9348, when it dies behind his back.
  put(9342, 'slide', 1300, 536, 0, -1, 'out')
  run(9344, 9353, [1292, 552], round(0.41, 350), -1, 3)
  put(9360, 'crouch', ...round(0.41, 350), 0, -1, 'line')
  // The dash round the south side, 38 px a frame, low over the floor, the nose 0.4 rad behind him all the way.
  for (let f = 9362; f <= 9382; f += 2) put(f, 'fly', ...round(0.41 + (2.49 * (f - 9361)) / 22, 340), 14, -1, 'line')
  put(9383, 'crouch', ...round(2.9, 340), 0, 1, 'line')
  // Up over the muzzle as the third beam leaves it under him; he comes down on the brow with both fists.
  put(9386, 'tuck', 585, 600, 205, 1, 'out')
  const ham = feetOn(seat(9396, 150, 0, CROWN), reach('hammer', 1, 'punch'))
  put(9390, 'hammerUp', ham[0] + 3, ham[1] + 3, ham[2] + 88, 1, 'out')
  put(9393, 'hammerUp', ham[0] + 1, ham[1], ham[2] + 78, 1, 'smooth', { lean: 0.42 })
  strike(9396, 'hammer', ...ham, 1, 2); lands(9396, 'punch', 1)
  const first = feetOn(seat(9401, FACE, 0, 205), reach('airL', 1, 'punch'))
  put(9399, 'windL', first[0] + 6, first[1], first[2] + 8, 1, 'out')
  flurry([9401, 9404, 9407, 9410], (n, f, r) => feetOn(seat(f, FACE, 0, 205 + (n % 2) * 8), r), 1, ['airL', 'airR'], false, null, true)
  const boot = feetOn(seat(9417, FACE, 0, 228), reach('kick', 1, 'kick'))
  put(9414, 'kickWind', boot[0] - 13, boot[1], boot[2] + 12, 1)
  strike(9417, 'kick', ...boot, 1, 2); lands(9417, 'kick', 1)
  put(9427, 'tuck', 1000, 480, 330, -1, 'out', {}, -1); unwind(1)
  put(9434, 'crouch', STAND9.x, STAND9.y, 0, -1, 'in')
  put(9437, 'guard', STAND9.x, STAND9.y, 0, -1, 'smooth', { grip: [0, 0] })
  // ---- Beat 9, 9438 to 9558: the volley struck back, the hand blasts.
  put(9454, 'guard', STAND9.x, STAND9.y, 0, -1, 'smooth', { grip: [0, 0] })
  // He springs west-north-west out of the place the first shell lands on (9458), so that from the south its crater and the stump of pillar.4 are beside him, not in front of him.
  // From here to the fall both his feet stand on the one slab that lies flat (the slabs east and north of it are lifted 30 to 40 px).
  put(9457, 'guard', 1204, 366, 14, -1, 'out', { lean: 0.5, grip: [0, 0] })
  put(9459, 'batR', 1204, 366, 0, -1)
  put(9461, 'palmR', 1204, 366, 0, -1, 'in'); held(2)
  put(9465, 'batL', 1204, 366, 0, -1, 'in'); held(1); lands(9465, 'parry', -1, 'high')
  put(9470, 'palmR', 1202, 367, 0, -1, 'in'); held(2)
  put(9476, 'batR', 1200, 368, 0, -1, 'in'); held(1); lands(9476, 'parry', -1, 'low')
  put(9481, 'palmL', 1198, 369, 0, -1, 'in'); held(2)
  put(9487, 'kickWind', 1196, 370, 0, -1)
  put(9489, 'kick', 1196, 370, 0, -1, 'in'); held(1); lands(9489, 'parry', -1, 'far')
  put(9494, 'palmR', 1194, 371, 0, -1, 'in'); held(2)
  put(9500, 'windR', 1192, 372, 0, -1)
  put(9502, 'elbow', 1192, 372, 0, -1, 'in'); held(1); lands(9502, 'parry', -1, 'high')
  put(9506, 'palmL', 1190, 373, 0, -1, 'in'); held(2)
  put(9511, 'bothWind', 1188, 374, 0, -1)
  put(9513, 'both', 1188, 374, 0, -1, 'in', { hands: [[58, 60, 12], [60, 30, 13]] }); held(1); lands(9513, 'parry', -1, 'high')
  // Rapid fire, the hands in turn, walking at it.
  RAPID.forEach((f, n) => put(f, n % 2 ? 'palmL' : 'palmR', 1186 - n * 3.5, 374, 0, -1, 'in'))
  // The last one is thrown from the air with both hands, down at the helm; it throws him back to his mark.
  put(9544, 'crouch', 1158, 373, 0, -1, 'out')
  put(9547, 'bothWind', 1150, 374, 150, -1, 'out')
  put(9548, 'bothWind', 1148, 374, 172, -1, 'line')
  strike(9550, 'both', 1152, 374, 170, -1, 2, AIMED)
  put(9557, 'both', 1198, 372, 150, -1, 'out', AIMED)
  // ---- Beat 10, 9558 to 9667: he lands WEST of the first shell's crater, skids, and stands spent while it topples. As its barrel shears off and comes down
  // 98 px from him (9604) and the body hits the floor (DOWN, 9607) he is already in the air: one flat leap west along the north side, a touch, and a second
  // leap south round its legs to the place the finish is built from. He comes down on his feet, his knees give, he skids 37 px on one hand and both feet,
  // and from 9644 his feet do not move again: he pushes himself up and is ready.
  const REST = { x: 1226, y: 374 } as const
  // He lands 37 px short of the place and skids onto it.
  const END = { x: MARK.x, y: MARK.y }, LAND = { x: END.x + 15, y: END.y - 34 }
  put(9565, 'crouch', REST.x - 12, REST.y, 0, -1, 'in')
  put(9573, 'crouch', REST.x, REST.y, 0, -1, 'out', { hands: [[6, 24, 8], [30, 4, 6]] })
  put(9582, 'spent', REST.x, REST.y, 0, -1, 'smooth', { puff: 0.7, hip: [2, 28.5], hands: [[-33, 27, 5], [39, 26, 5]] })
  put(9590, 'spent', REST.x, REST.y, 0, -1, 'smooth', { puff: 0, hip: [2, 25.5] })
  put(9595, 'spent', REST.x, REST.y, 0, -1, 'smooth', { puff: 0.5, hip: [2, 27.5] })
  // The wind-up of the first leap (four frames), then off: flat and fast, the body laid out.
  put(9599, 'crouch', REST.x + 4, REST.y, 0, -1, 'in', { stretch: 0.84 })
  put(9601, 'fly', REST.x - 38, REST.y - 16, 40, -1, 'line', { stretch: 1.16 })
  put(9613, 'fly', TOUCH.x + 70, TOUCH.y, 52, -1, 'line')
  put(9616, 'crouch', TOUCH.x, TOUCH.y, 0, -1, 'out', { stretch: 0.86 }); held(2)
  // The second leap: up and over on a bow to the west of its legs, one turn in the air, so that he comes down facing it.
  put(9620, 'tuck', TOUCH.x - 22, TOUCH.y + 40, 70, -1, 'line', { stretch: 1.1 })
  put(9627, 'tuck', BOW.x, BOW.y, 150, -1, 'line', {}, -1); unwind(1)
  put(9633, 'crouch', LAND.x + 6, LAND.y - 40, 46, 1, 'line', { stretch: 1.12, hands: [[-30, 40, 6], [34, 42, 6]] })
  put(9635, 'crouch', LAND.x, LAND.y, 0, 1, 'line', { stretch: 0.84, feet: STOOD })
  // The knees give: down to a hand on the floor, still sliding.
  put(9638, 'spent', (LAND.x + END.x) / 2 - 3, (LAND.y + END.y) / 2 + 6, 0, 1, 'line', { hip: [3, 11], feet: STOOD, hands: [[-30, 6, 5], [26, 1, 6]], lean: -0.34, stretch: 0.9 })
  put(9644, 'spent', END.x, END.y, 0, 1, 'out', { hip: [2, 12], feet: STOOD, hands: [[-30, 8, 5], [24, 1, 6]], lean: -0.3, stretch: 0.92 })
  put(9650, 'spent', END.x, END.y, 0, 1, 'smooth', { hip: [2, 16], feet: STOOD, hands: [[-32, 14, 5], [30, 8, 6]], lean: -0.24, puff: 0.6 })
  put(9658, 'spent', END.x, END.y, 0, 1, 'smooth', { hip: [1, 27], feet: STOOD, puff: 0.3 })
  put(9663, POSES.ready, END.x, END.y)
  put(9666, POSES.ready, END.x, END.y)

  keys.sort((a, b) => a.f - b.f)
  return keys
}
const all = (): Key[] => (made ??= make())


const eased = (t: number, e: Ease): number => (e === 'hold' ? 0 : e === 'line' ? t : e === 'out' ? 1 - (1 - t) ** 3 : e === 'in' ? t * t : t * t * (3 - 2 * t))

// The aura he keeps through round two: low while he moves, a column for a few frames on the heaviest blows and through the two-handed blast.
const COLUMNS: readonly [number, number, number][] = [[8897, 10, 1], [8982, 10, 1], [9165, 8, 1], [9200, 10, 1.2], [9219, 10, 1.2], [9249, 12, 1.5], [9396, 10, 1.2], [9546, 16, 1.5]]
function flameAt(f: number): NonNullable<StandPose['flame']> {
  let column = 0
  for (const [from, long, high] of COLUMNS) if (f >= from && f < from + long) column = Math.max(column, high * (1 - (f - from) / long) ** 0.5)
  const calm = f > 9572 ? Math.max(0.12, 0.3 - (f - 9572) / 300) : 0.3
  return { k: calm + 0.25 * Math.min(1, column), burst: 0, grown: 1, ...(column > 0 ? { column } : {}) }
}

// Other files ask for his place while this one is still being read in (the floor's file does, by way of the acting file): before round two is laid out there is no pose.
// eslint-disable-next-line no-var
var LAID = false
function drawnAt(film: number): StandPose | null {
  if (!LAID) return null
  if (!(film >= FIGHT.from) || film >= FIGHT.until) return null
  const keys = all()
  let i = 0
  while (i + 1 < keys.length && keys[i + 1]!.f <= film) i++
  const a = keys[i]!
  const b = keys[i + 1]
  if (!b || b.f <= a.f) return a.p
  const t = eased((film - a.f) / (b.f - a.f), b.e)
  return t <= 0 ? a.p : { ...mixPose(a.p, b.p, t), scale: FIGHT.scale }
}

// The film's floor is slabs that heave, lift and tilt, and the poses are drawn on a flat one. A sole that is on the floor as drawn stands on the floor as it is under
// that foot (the two feet may stand on two slabs); the body rides the mean of the two. A foot in the air goes from the floor it left to the floor it comes down on, and
// is carried less the higher it is and not at all from `free` px (or twice that floor, if that is more; `deck` at most, where the boss's back begins), so he is free in
// the air and on the boss, and it stays `clear` px over any slab it passes. Everything read from the pose (fists, shoes, palms, the lens's place) is carried with it.
export const RIDE = { on: 2, free: 24, deck: 160, clear: 2 } as const
const foot = (p: StandPose, i: number): V3 => page(p, p.feet[i]![0], p.feet[i]![1])
// For each whole frame and each foot: where the sole is as drawn, and the floor under it.
type Sole = { z: number, h: number }
let SOLES: [Sole, Sole][] | null = null
function soles(): [Sole, Sole][] {
  if (SOLES) return SOLES
  const out: [Sole, Sole][] = []
  for (let f = FIGHT.from; f < FIGHT.until; f++) {
    const p = drawnAt(f)!
    const one = (i: number): Sole => { const at = foot(p, i); return { z: at[2], h: floorHigh(at[0], at[1], f) } }
    out.push([one(0), one(1)])
  }
  return (SOLES = out)
}
// How far each foot is lifted at a film frame, px: for the pose, for the tests and for whoever asks what the floor did to him.
export function fightLiftAt(film: number): [number, number] {
  if (!LAID) return [0, 0]
  const f = Math.floor(film) - FIGHT.from, all = soles()
  if (!(f >= 0) || f >= all.length) return [0, 0]
  const up = (i: number): number => {
    const s = all[f]![i]!
    if (s.z <= RIDE.on) return s.h
    let a = f, b = f
    while (a >= 0 && all[a]![i]!.z > RIDE.on) a--
    while (b < all.length && all[b]![i]!.z > RIDE.on) b++
    const from = a >= 0 ? all[a]![i]!.h : b < all.length ? all[b]![i]!.h : 0, to = b < all.length ? all[b]![i]!.h : from
    const t = (f - a) / (b - a), h = from + (to - from) * t * t * (3 - 2 * t)
    const lift = h * Math.max(0, 1 - (s.z - RIDE.on) / Math.min(RIDE.deck - RIDE.on, Math.max(RIDE.free, 2 * Math.abs(h))))
    return s.z < RIDE.deck ? Math.max(lift, s.h + RIDE.clear - s.z) : lift
  }
  return [up(0), up(1)]
}
function poseOnly(film: number): StandPose | null {
  const p = drawnAt(film)
  if (!p) return null
  const [a, b] = fightLiftAt(film)
  if (a === 0 && b === 0) return p
  // One unit of a foot's height in the figure's own plane is this many px up.
  const m = (a + b) / 2, k = page(p, 0, 1)[2] - page(p, 0, 0)[2]
  return { ...p, ground: p.ground + m, floor: floorHigh(p.x, p.y, Math.floor(film)), feet: [[p.feet[0][0], p.feet[0][1] + (a - m) / k], [p.feet[1][0], p.feet[1][1] + (b - m) / k]] }
}

// What the figure looks like at a film frame of round two; null outside it.
export function fightPoseAt(film: number): StandPose | null {
  const p = poseOnly(film)
  return p ? { ...p, flame: flameAt(film) } : null
}

// The figure's middle: page px and the px above the floor. For the lens and for the boss's helm and guns.
export function fightPlaceAt(film: number): [number, number, number] | null {
  const p = poseOnly(film)
  if (!p) return null
  const c = toPage({ ...p, rise: 1, tip: Math.PI / 2 - 0.698 }, p.hip[0], p.hip[1] + 12, 0)
  return [c.x, p.y, c.z]
}

// The figure stands upright in the film: a point of its plane on the page.
const UP = Math.PI / 2 - 0.698
const page = (p: StandPose, fx: number, fy: number, fz = 0): V3 => { const c = toPage({ ...p, rise: 1, tip: UP }, fx, fy, fz); return [c.x, c.y, c.z] }

// The limb that lands: the fist or the shoe furthest along the blow, the highest, or the lowest.
function limbAt(p: StandPose, kind: Mark['kind'], dir: 1 | -1, pick: Pick): V3 {
  const feet = kind === 'kick' || (kind === 'parry' && pick === 'far' && p.feet[0][1] + p.feet[1][1] > 20)
  const pts: V3[] = feet ? p.feet.map((f) => [f[0], f[1], 0] as V3) : p.hands.map((h) => [h[0], h[1], h[2]] as V3)
  const score = (v: V3): number => (pick === 'far' || pick === 'heel' ? dir * v[0] : pick === 'high' ? v[1] : -v[1])
  const best = score(pts[0]!) >= score(pts[1]!) ? pts[0]! : pts[1]!
  const at = page(p, best[0], best[1], best[2])
  const reach = feet ? 14 : 8
  return pick === 'far' ? [at[0] + dir * reach, at[1], at[2]] : [at[0] + dir * 4, at[1], at[2] + (pick === 'high' ? 8 : -6)]
}

// The hand blasts: the frame the ball leaves the palm, the frame it lands, where on the boss (page px, px above the floor), how big.
// Up to 9509 the boss is still turning to him, so those land on the coil's top at its middle; from 9521 its nose is held at -0.45 and they walk over crown, coil and breech.
const shot = (leave: number, land: number, fwd: number, left: number, up: number, r: number, both = false): { leave: number; land: number; to: V3; r: number; both?: boolean } => ({ leave, land, to: seat(land, fwd, left, up, 'blast'), r, ...(both ? { both } : {}) })
export const BLASTS: readonly { leave: number; land: number; to: V3; r: number; both?: boolean }[] = [
  shot(9461, 9464, 8, 0, 186, 15),
  shot(9470, 9473, -14, 0, 186, 15),
  shot(9481, 9484, 14, 4, 185, 16),
  shot(9494, 9497, -14, -4, 185, 16),
  shot(9506, 9509, 2, 0, 186, 17),
  shot(9518, 9521, 120, 0, CROWN, 17),
  shot(9522, 9525, 0, 0, 186, 17),
  shot(9526, 9529, 100, 0, CROWN, 18),
  shot(9529, 9532, -76, 0, 189, 18),
  shot(9532, 9535, 140, 0, CROWN, 19),
  shot(9535, 9538, -19, 0, 186, 19),
  shot(9537, 9540, 110, 0, CROWN, 20),
  shot(9539, 9542, -60, 0, 189, 20),
  shot(9541, 9544, 128, 0, CROWN, 21),
  shot(9550, 9552, 146, 0, CROWN, 36, true)
]
// Where a blast leaves him: the palm furthest toward the boss; for the last one the middle of both palms.
function palmAt(leave: number, both = false, flat = false): V3 {
  const p = (flat ? drawnAt(leave) : poseOnly(leave))!
  if (!both) return limbAt(p, 'punch', -1, 'far')
  const a = page(p, p.hands[0][0], p.hands[0][1], p.hands[0][2])
  const b = page(p, p.hands[1][0], p.hands[1][1], p.hands[1][2])
  return [(a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
}

// Every contact of the fight as the poses give it ON A FLAT FLOOR: the fists and shoes on the boss, the things struck away, the blasts where they land. The lists BLOWS
// and PARRIES say the same places; a test holds them to these. They do not change with the floor; what the floor lifts a limb by on its frame is `fightCarryAt`, and
// the flashes are drawn with it (fightFxAt), so no blow leaves its mark.
// Every seat the fight stands or strikes on, for the tool that asks the boss where each is.
export function fightAsks(): Ask[] {
  all()
  return asks.slice()
}

export function fightContacts(): Contact[] {
  all()
  const out: Contact[] = marks.map((m) => {
    const at = limbAt(drawnAt(m.f)!, m.kind, m.dir, m.pick)
    return { frame: m.f, kind: m.kind, x: at[0], y: at[1], z: at[2], from: [m.dir, 0] as [number, number] }
  })
  for (const b of BLASTS) {
    const from = palmAt(b.leave, b.both, true)
    const d = Math.hypot(b.to[0] - from[0], b.to[1] - from[1])
    out.push({ frame: b.land, kind: 'blast', x: b.to[0], y: b.to[1], z: b.to[2], from: [(b.to[0] - from[0]) / d, (b.to[1] - from[1]) / d] })
  }
  return out.sort((a, b) => a.frame - b.frame)
}

// How far the floor has lifted the limb that lands on a contact frame, px: 0 on the boss and high in the air.
export function fightCarryAt(frame: number): number {
  all()
  const m = marks.find((k) => k.f === frame), flat = m && drawnAt(frame), up = m && poseOnly(frame)
  return m && flat && up ? limbAt(up, m.kind, m.dir, m.pick)[2] - limbAt(flat, m.kind, m.dir, m.pick)[2] : 0
}

export interface FightFx {
  ghosts: { pose: StandPose; a: number }[]
  blasts: { from: V3; to: V3; r: number; age: number; hit?: boolean }[]
  // `limb`: a fist or a shoe landed: a flash `r` px in radius on the contact frame only, behind the limb, and no ring. Without it (a blast): a flash and a swell that live `life` frames.
  hits: { x: number; y: number; z: number; r: number; age: number; life: number; limb?: true }[]
}

// How far the fastest point of him went between two frames, page px.
function went(a: StandPose, b: StandPose): number {
  let most = 0
  const pair = (u: V3, v: V3): void => { most = Math.max(most, Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])) }
  pair(page(a, a.hip[0], a.hip[1]), page(b, b.hip[0], b.hip[1]))
  for (const i of [0, 1] as const) {
    pair(page(a, a.hands[i][0], a.hands[i][1], a.hands[i][2]), page(b, b.hands[i][0], b.hands[i][1], b.hands[i][2]))
    pair(page(a, a.feet[i][0], a.feet[i][1]), page(b, b.feet[i][0], b.feet[i][1]))
  }
  return most
}
const GHOST = { from: 26, full: 90, a: [0.44, 0.3, 0.18, 0.09], most: 4, gap: 0.8 } as const
// No after-image while he comes up from the slide: the body turns a quarter in four frames, and a second tip beside the first read as a doubled frame.
// None in a flurry either: a pale second fist beside the black one hides which frame is the hit.
const PLAIN: readonly [number, number][] = [[8956, 8980], [9166, 9194], [9225, 9240], [9274, 9280]]
// A punch, a kick or a parry flashes for ONE frame, behind the fist or the shoe, and no wider than one and a half of it: the fist (about 12 px) and the shoe
// (34 px long, 15 tall) stay dark and whole on it, and the frames after it hold the boss's sparks only. A blast bursts wide and lives `long` frames: it is far from him.
const HIT = { long: 8, fist: 9, shoe: 13, blast: 24, blastMore: 70 } as const
const BALL = { tail: 0.42, stays: 2 } as const

// After-images, hand blasts and flashes at the points of impact, as a pure function of the film frame.
// ghosts: where he was a moment ago, newest first, drawn under him; only while a fist, a shoe or the whole of him moves fast.
// blasts: a short fat ball from `from` (its tail) to `to` (its head); `hit` on the frames its head is on the boss.
// hits: a flash and a ring at each contact, `age` frames old.
export function fightFxAt(film: number): FightFx {
  const now = poseOnly(film)
  if (!now) return { ghosts: [], blasts: [], hits: [] }
  const ghosts: FightFx['ghosts'] = []
  const before = poseOnly(film - 1)
  const speed = before ? went(before, now) : 0
  if (speed > GHOST.from && !PLAIN.some(([a, b]) => film >= a && film < b)) {
    const many = Math.min(GHOST.most, 2 + Math.floor((2 * (speed - GHOST.from)) / (GHOST.full - GHOST.from)))
    for (let k = 1; k <= many; k++) {
      const pose = poseOnly(film - k * GHOST.gap)
      if (pose) ghosts.push({ pose, a: GHOST.a[k - 1]! })
    }
  }
  const blasts: FightFx['blasts'] = []
  for (const b of BLASTS) {
    if (film < b.leave || film >= b.land + BALL.stays) continue
    const from = palmAt(b.leave, b.both)
    const t = Math.min(1, (film - b.leave) / (b.land - b.leave))
    const s = Math.max(0, t - BALL.tail)
    const along = (k: number): V3 => [from[0] + (b.to[0] - from[0]) * k, from[1] + (b.to[1] - from[1]) * k, from[2] + (b.to[2] - from[2]) * k]
    blasts.push({ from: along(s), to: along(t), r: b.r, age: film - b.leave, ...(film >= b.land ? { hit: true } : {}) })
  }
  const hits: FightFx['hits'] = []
  for (const b of BLOWS) {
    if (b.kind === 'blast') { if (film >= b.frame && film < b.frame + HIT.long) hits.push({ x: b.x, y: b.y, z: b.z, r: HIT.blast + HIT.blastMore * b.force, age: film - b.frame, life: HIT.long }) }
    else if (film >= b.frame && film < b.frame + 1) hits.push({ x: b.x, y: b.y, z: b.z + fightCarryAt(b.frame), r: b.kind === 'kick' ? HIT.shoe : HIT.fist, age: film - b.frame, life: 1, limb: true })
  }
  for (const b of PARRIES) if (film >= b.frame && film < b.frame + 1) hits.push({ x: b.x, y: b.y, z: b.z + fightCarryAt(b.frame), r: HIT.fist, age: film - b.frame, life: 1, limb: true })
  return { ghosts, blasts, hits }
}

export const fightKeys = (): readonly { f: number }[] => all()

LAID = true
