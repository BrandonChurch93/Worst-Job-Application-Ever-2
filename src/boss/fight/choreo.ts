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

// 'sole': a kick with the toe turned up: the shoe is seen `SOLE` px above its ankle point, and it is the middle of the sole that lands.
type Pick = 'far' | 'high' | 'low' | 'heel' | 'sole'
const SOLE = 16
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
    // The shoe of the leg that lands is 40 px or more from its hip (the leg's own length), so that the leg is drawn straight and not as a bow.
    kickWind: S([-4, 30], 0.3, [[-26, 44, 6], [10, 50, 8]], [1, 1], [[-10, 0], [12, 30]], { pitch: [0, 0.4], knees: [1, 1] }),
    kick: S([-6, 31], 0.72, [[-36, 36, 6], [-14, 56, 8]], [1, 1], [[-12, 0], [43, 50]], { pitch: [0, -0.5], strain: 0.8, stretch: 1.04 }),
    // The same in the air, for a spin kick: the other leg tucked.
    spinKick: S([-6, 32], 0.9, [[-40, 30, 6], [-22, 60, 8]], [1, 1], [[-16, 18], [38, 50]], { pitch: [0.6, -0.5], strain: 1, stretch: 1.05 }),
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
  const flurry = (contacts: readonly number[], at: (n: number, f: number, r: V3, down: boolean) => [number, number, number], dir: 1 | -1, moves: readonly Move[], flat = false, first: Thrown | null = null, heavy = false, hammers: readonly number[] = [], open = false): Thrown | null => {
    let was: Thrown | null = first
    contacts.forEach((c, n) => {
      if (hammers.includes(n)) {
        const [x, y, lift] = at(n, c, reach('hamDown', dir, 'punch', 'low'), true)
        if (was && c - was.c >= 4) put(was.c + 1, between(was.m, fore(was.m), 0, flat, dir), was.x, was.y, was.lift, dir, 'hold')
        put(Math.max(was ? was.c + 1 + (c - was.c >= 4 ? 1 : 0) : c - 1, c - 2), 'hamUp', x, y, lift + HAMMER.high, dir, 'hold')
        put(c, 'hamDown', x, y, lift, dir, 'hold')
        lands(c, 'punch', dir, 'low')
        if (contacts[n + 1] === undefined && !open) held(1)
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
      if ((next === undefined && !open) || (heavy && next !== undefined && next - c >= 3)) held(1)
      was = { c, m, x, y, lift }
    })
    return was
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
  // The first two blows land on the lamp's own glass, `GLASS.out` px before the face plate, at the lamp's middle height: with the knuckles AT the plate the
  // glove was inside the lamp from the film lens (the glass stands about 12 px proud of the plate), the arm ended in the orange and the star stood alone on
  // the helm's flank (seen at real size, 9165).
  const GLASS = { out: 12, left: -36, up: 212 } as const
  const glass = (f: number): V3 => seat(f, FACE + GLASS.out, GLASS.left, GLASS.up)
  // The sheet critic's ruling on sheet C30b: the feet hung as black drops close under the card. The rear fist hung among the shoes; it is thrown straight
  // back at the height of its shoulder (`FIRST.hands`), and the legs are parted: the rear one trails level behind him, the front one hangs back and down.
  // The sheet critic's ruling on sheet C33d and the Builder's on C36b (no two limbs in one straight line through the card, the bow of the elbow seen): the
  // striking arm keeps a slight bow (its fist 6 px nearer the shoulder, the slack under it), the rear fist is drawn up beside the wing's corner, and the
  // lower shoe is 8 px higher, clear of the cannon's muzzle.
  // The sheet critic's ruling on sheets C43a and C43b (the seven blows side by side: "9165 and 9173 are one picture: tip up to the left, striking arm left to
  // the lamp, far fist raised at the right, both legs trailing right"; asked: "he arrives: legs tucked under the card or one knee forward, not trailing; the
  // far fist low at the hip behind the card's lower corner, not raised; the tilt 30 degrees or more off 9173 and off 9183"): the card stands upright, a hair
  // back (lean 0.47: the arrow's own axis is 24 degrees before its straight edge, so it reads 3 degrees back; 9173 reads 41 forward, 9183 50); the fist comes
  // DOWN to the lamp from a shoulder 33 px over it, so that the card's foot is over the barrel and not on it; the far fist is cocked low behind the stem,
  // elbow back; both knees are drawn up under the card, the boss-side one forward.
  const FIRST0: Partial<StandPose> = { lean: 0.21, taut: 0.2, knees: [-1, 1], pitch: [0.6, 0.3], bend: [[-1, 0], [0.3, 1]] }
  const FIRST1 = bodyPt({ ...MOVES.airR, ...FIRST0 } as StandPose, 2 * STAND.pivot[0] - 1.6, 10.6, 12)
  const FIRST: Partial<StandPose> = { ...FIRST0, hands: [[FIRST1[0] - 53.3, FIRST1[1] - 18, 6], [FIRST1[0] + 28.6, FIRST1[1] - 23.9, 12]], feet: [[-36.6, 5.3], [6.8, 9.5]] }
  const lead = feetOn(glass(9165), reach('airR', -1, 'punch', 'far', FIRST))
  strike(9165, 'airR', ...lead, -1, 2, FIRST); lands(9165, 'punch', -1)
  // The seven blows after it are unlike each other: a left and a right straight on the lamp (9169, 9173); a drop of two frames (the wind-up of what comes:
  // down before up, and under whatever the boss throws at where his chest was) and a hammer of one fist from above onto the lamp's top (9177); a kick on the
  // lamp, the body thrown flat back from it (9180); a hook round onto the lamp's outer end (9183); a kick from above, the card thrown back (9186); three
  // frames of wind-up with both fists raised over and behind his tip (9187 to 9189, no blow: the sheet critic's ruling on sheet C24d); and the last and
  // biggest, both fists driven down together onto the lamp (9190). On every struck frame the body is thrown its own way, and on the frame after it is thrown
  // back. Every key is cut to (see `flurry`). The rows of the two hammers in blows.ts say `down: 0.95`, not 1: the boss dips under them all the same, and the
  // boss helper's test takes the first row after STAGE2 with `down` of exactly 1 for the heel of 9219, where the boss stands unknocked.
  const AIR = { feet: [[-40, 12], [-18, 4]] as [V2, V2], pitch: [0.9, 0.5] as V2 }
  // The legs are thrown with the blow: under a straight the back leg is stretched out behind and the front knee is driven up.
  const DRIVE = { feet: [[-48, 16], [2, 8]] as [V2, V2], pitch: [1.1, -0.2] as V2, knees: [1, 1] as V2 }
  const on = (f: number, m: Move | StandPose, kind: 'punch' | 'kick', up: number, pick: Pick = 'far', o: Partial<StandPose> = {}, left = -30, out = 0): [number, number, number] => feetOn(seat(f, FACE + out, left, up), reach(m, -1, kind, pick, o))
  const swap = (m: StandPose): StandPose => ({ ...m, hands: [m.hands[1], m.hands[0]], grip: [m.grip[1], m.grip[0]], ...(m.bend ? { bend: [m.bend[1], m.bend[0]] as [V2, V2] } : {}) })
  const cut1 = (f: number, m: Move | StandPose, at: readonly [number, number, number], o: Partial<StandPose> = {}, dx = 0, dz = 0): void => put(f, m, at[0] + dx, at[1], at[2] + dz, -1, 'hold', o)
  // 9169 the left straight, 9173 the right: thrown harder than the left before it, the legs driven.
  // The card stands nearly upright behind the arm (lean -0.3): leant further its tip was the nearest thing to the lamp and the blow read as a ram with his nose.
  // The fist is put at an outline point straight out from the boss-side shoulder (43 px of arm), so the arm is whole and level whatever the lean. The right fist hangs on the boss-side
  // shoulder (1.6, 10.6), the left on the far one (7.0, 10.6): the left arm crosses before the card.
  const fistAt = (m: Move | StandPose, o: Partial<StandPose>, i: 0 | 1, ox: number, oy: number, z = 12): Partial<StandPose> => {
    const base = typeof m === 'string' ? MOVES[m] : m
    const hands = [base.hands[0], base.hands[1]] as [V3, V3]
    hands[i] = bodyPt({ ...base, ...o } as StandPose, 2 * STAND.pivot[0] - ox, oy, z)
    return { ...o, hands }
  }
  // A fist `fwd` px toward the boss and `up` px above a shoulder, whatever the lean (figure px; the arm is 43 long). Hand 1 hangs on the boss-side shoulder
  // (outline (1.6, 10.6)), hand 0 on the far one (7.0, 10.6). An arm from the far shoulder to a fist before the card passes BEHIND the card's rim and came out
  // of it with a pale sawn end (the sheet critic's ruling on sheet C24c), so every blow of the flurry is thrown from the boss-side shoulder.
  const off = (m: Move | StandPose, o: Partial<StandPose>, i: 0 | 1, fwd: number, up: number, z = 12): V3 => {
    const base = typeof m === 'string' ? MOVES[m] : m
    const s = bodyPt({ ...base, ...o } as StandPose, 2 * STAND.pivot[0] - (i === 1 ? 1.6 : 7.0), 10.6, z)
    return [s[0] + fwd, s[1] + up, z]
  }
  const armed = (m: Move | StandPose, o: Partial<StandPose>, fwd: number, up: number, z = 12): Partial<StandPose> => {
    const base = typeof m === 'string' ? MOVES[m] : m
    return { ...o, hands: [base.hands[0], off(m, o, 1, fwd, up, z)] }
  }
  // Both hands at outline points: `far` hangs on the far shoulder (7.0, 10.6), `near` on the boss-side one (1.6, 10.6). Between blows the card's point is
  // toward the boss's head and no fist sits on the card (the sheet critic's ruling on sheets C24a2 and C24b: upright and facing the lens he did not look at
  // the boss, and two fists on the card's edges made it a sliver).
  const handsAt = (m: Move, o: Partial<StandPose>, far: V2, near: V2): Partial<StandPose> => {
    const p = { ...MOVES[m], ...o } as StandPose
    return { ...o, hands: [bodyPt(p, 2 * STAND.pivot[0] - far[0], far[1], 6), bodyPt(p, 2 * STAND.pivot[0] - near[0], near[1], 10)] }
  }
  // The sheet critic's ruling on sheet C33a (9173 at whole-frame size: "the two arms make one line through the card, like a spit"; the back fist lay on the
  // trailing shoe and the hooked shoe on the boss's black barrel): the striking arm has a slight round bow (its chord 57 of 64 px, the slack under it), the
  // back fist is drawn up beside the wing's corner at shoulder height, and both legs trail behind him over the barrel, the boss-side one bent and higher.
  const HARD0: Partial<StandPose> = { ...DRIVE, feet: [[-35.1, 26.7], [10, 12]], pitch: [0.5, 0.4], lean: -0.3, stretch: 1.16, taut: 0, bend: [[0, -1], [0.2, -1]] }
  const HARD1 = fistAt('airR', HARD0, 1, -7.6, 9.8)
  const HARD: Partial<StandPose> = { ...HARD1, hands: [bodyPt({ ...MOVES.airR, ...HARD0 } as StandPose, 2 * STAND.pivot[0] - 14.6, 8.8, 6), HARD1.hands![1]] }
  const k0 = feetOn(glass(9169), reach('airL', -1, 'punch', 'far')), two = on(9173, 'airR', 'punch', 217, 'far', HARD, GLASS.left, GLASS.out)
  cut1(9168, between(MOVES.airL, 1, 1, false, -1), k0)
  cut1(9169, 'airL', k0); lands(9169, 'punch', -1)
  cut1(9170, between(MOVES.airL, 0, 0, false, -1), k0)
  cut1(9172, { ...between({ ...MOVES.airR, ...DRIVE }, 0, 1, false, -1), stretch: 0.9 }, two)
  cut1(9173, 'airR', two, HARD); lands(9173, 'punch', -1)
  // 9174, 9175: he drops out of the place he hung in, knees up, bowed under it; 9176: up over the crown, the left fist as high as it goes.
  // Squashed, the arms flung up and apart behind him and the legs apart, so that each limb can be counted (they were a black knot before the card).
  const DUCK: Partial<StandPose> = { hip: [-2, 22], lean: -0.95, hands: [[-34, 46, 6], [40, 38, 10]], feet: [[-30, 12], [24, 2]], pitch: [0.7, 0.1], stretch: 0.8 }
  // He goes back as well as down (52 and 60 px east of where he hung): straight down he was inside the muzzle brake and behind the long barrel from the film lens.
  cut1(9174, 'tuck', two, { ...DUCK, lean: -0.7 }, 52, -44)
  cut1(9175, 'tuck', two, DUCK, 60, -78)
  // The first hammer comes down on the lamp's own top edge, before the helm's face (the sheet critic's ruling on sheet C24c: on the crown the helm's blade hid
  // the fist from the film lens and the flash stood on a block with the lamp elsewhere). "The lamp" of these notes is the south half of the boss's eye: on the
  // face plate, 3 to 46 px south of its middle line, thickest (207 to 223 px up) 24 px south.
  // He is ABOVE it (the sheet critic's ruling on sheet C24d: level with the lamp the arm came up from the lower right and the blow read as the straight of
  // 9173 again): the card dives at it, tip first and legs up behind, the fist 28 px under its own shoulder and 22 before it, the arm bowed up and back so
  // that the elbow is over the fist; the other fist is thrown back over the wing's corner. The underside of the glove lands on the lamp's top.
  const BROW = { out: 10, left: -26, up: 224 } as const
  const brow = (f: number, m: StandPose, out = 0, up = 0, left: number = BROW.left): [number, number, number] => feetOn(seat(f, FACE + BROW.out + out, left, BROW.up + up), reach(m, -1, 'punch', 'low'))
  // The sheet critic's ruling on sheet C33a (9177 at whole-frame size: a black lump at the card's lower corner where arm, hip and leg crossed; two shoes
  // alike; the fist beside the lamp, the lamp whole): the back fist is thrown UP behind the card's tip side, away from the legs; one leg trails straight and
  // the other is bent under him; the fist comes down on the lamp's lens side (36 px south, 10 px lower), so that it covers the lamp's upper half.
  const HAM0: Partial<StandPose> = { lean: -1.75, stretch: 1.12, hip: [4, 30], feet: [[-37, 34], [-18, 20]] as [V2, V2], pitch: [1.2, 0.6] as V2, bend: [[0, -1], [1, 0.3]] }
  const ham1: StandPose = { ...MOVES.hamDown, ...HAM0, hands: [bodyPt({ ...MOVES.hamDown, ...HAM0 } as StandPose, 2 * STAND.pivot[0] - 8.2, 21.6, 6), off('hamDown', HAM0, 1, 9, -26, 12)] }
  const h1 = brow(9177, ham1, 0, 4, GLASS.left)
  // The wind-up is a twist: the card thrown far back (the tip away from the boss), stretched, the legs trailing toward the boss, the fist behind and over it.
  cut1(9176, 'hamUp', h1, handsAt('hamUp', { lean: 0.95, stretch: 1.14, feet: [[-34, 10], [-12, 22]], pitch: [0.9, 0.5] }, [15, 9], [3.5, -1]), 30, -42)
  cut1(9177, ham1, h1); lands(9177, 'punch', -1, 'low')
  // The kick: 9178 he falls back off the crown with the knee coming up, 9179 the knee is at his chest, 9180 the leg is straight on the lamp and the body flat behind it.
  // Both fists are flung clear of the card (outline points 4 units off its straight edge and under its wing): at the shoulder the near fist was a black ball on the white face.
  const KICK0: Partial<StandPose> = { lean: 0.85, feet: [[-32, 3], [34.8, 37]] as [V2, V2], pitch: [0.8, -0.5] as V2, stretch: 1.14 }
  const kickHand = (ox: number, oy: number, z: number): [number, number, number] => bodyPt({ ...MOVES.spinKick, ...KICK0 } as StandPose, 2 * STAND.pivot[0] - ox, oy, z)
  const KICKED: Partial<StandPose> = { ...KICK0, hands: [kickHand(15.5, 8.0, 6), kickHand(-5.5, 7.5, 10)] }
  const k1 = on(9180, 'spinKick', 'kick', 205, 'sole', KICKED, -12)
  cut1(9178, 'kickWind', [(h1[0] + k1[0]) / 2 + 8, k1[1], (h1[2] + k1[2]) / 2], handsAt('kickWind', { lean: -0.3, feet: [[-34, 8], [30, 18]], pitch: [0.6, 0.4], stretch: 0.94 }, [16.6, 12.0], [-3.5, 9.0]))
  // 9179 coiled LOW: squashed (the card a fifth shorter), 6 px under the line of the kick (lower his shoes were in the gun's muzzle), the kicking knee at the chest, the other leg hanging under him and one arm flung back behind (with both knees and both fists at the chest the four were one black lump).
  // The sheet critic on sheet C37 ("9179: tangled in the barrel"): he is coiled 22 px OVER the line of the kick and the hanging leg is tucked behind him, so that card, fist and shoe are above the boss's barrel.
  cut1(9179, 'kickWind', k1, { lean: 0.62, stretch: 0.82, feet: [[-30, 31], [18, 38]], pitch: [0.6, 0.3], hands: [[-40, 40, 6], [10, 52, 8]] }, 14, 22)
  cut1(9180, 'spinKick', k1, KICKED); lands(9180, 'kick', -1, 'sole')
  // The left hook: 9181 the leg is folded again and he swings round, 9182 the fist is drawn back at the shoulder, 9183 it comes round onto the lamp with the arm bent.
  // The elbow is bent near a right angle and held high (the fist 30 px from its shoulder, the arm bowed up over it), the card turned with the swing: its tip
  // thrown back from the boss, one knee coming through.
  const HOOKED = swap(MOVES.hookL)
  const HOOK0: Partial<StandPose> = { lean: -0.45, stretch: 1.1, hip: [10, 27], feet: [[-40, 45], [2, 20]] as [V2, V2], pitch: [0.9, -0.2] as V2, bend: [[0, -1], [0.3, 0.95]] }
  // The other fist is thrown back over the wing's corner (outline (13, 8.8)): low behind the stem its arm left the card at the notch with a pale sawn end.
  const HOOK: Partial<StandPose> = { ...HOOK0, hands: [bodyPt({ ...HOOKED, ...HOOK0 } as StandPose, 2 * STAND.pivot[0] - 10.5, 21.5, -12), off(HOOKED, HOOK0, 1, 31, -16, 14)] }
  // It lands on the lamp's outer end (36 px south of the boss's middle line, 213 up), so that from the film lens the glove stands black before the orange.
  const k2 = on(9183, HOOKED, 'punch', 213, 'far', HOOK, -36, GLASS.out)
  // 9181 STRETCHED: he swings round off the kick long and upright, the left fist already going back over the shoulder. Both legs trail straight out BEHIND
  // him at the stem's height (and on 9182 bent there, on 9180 the trailing leg too): hanging under him they lay across the boss's black cannon barrel.
  cut1(9181, 'windL', [(k1[0] + k2[0]) / 2 + 6, k2[1], (k1[2] + k2[2]) / 2 + 12], handsAt('windL', { lean: 0.2, stretch: 1.18, feet: [[-52, 37], [-30, 31]], pitch: [0.3, 0.3] }, [12.5, 6.0], [-4, 9.5]))
  cut1(9182, 'windL', k2, handsAt('windL', { lean: 0.7, feet: [[-36, 22], [0, 16]], pitch: [0.6, 0.4], stretch: 0.9 }, [-2.8, 13.3], [7.7, 14.0]), 28, 6)
  cut1(9183, HOOKED, k2, HOOK); lands(9183, 'punch', -1)
  // A second kick, from above (the sheet critic's ruling on sheet C24c and the Builder's word on it: hook, backhand and straight were one picture, an arm to
  // the lamp; four unlike blows are wanted): 9184 he rises off the hook with the knee coming up, 9185 he is over the lamp with the knee at his chest, 9186
  // the leg is driven straight down and forward onto the lamp's top, the card thrown back from it and both arms flung up behind.
  const STOMP: Partial<StandPose> = handsAt('heelDown', { lean: 0.0, stretch: 1.08, hip: [0, 52], feet: [[-30, 28], [48, 45]] as [V2, V2], pitch: [0.9, 0] as V2 }, [14.5, 13], [-6.5, 2.5])
  const k3 = on(9186, 'heelDown', 'kick', 213, 'far', STOMP, -14)
  cut1(9184, 'kickWind', [(k2[0] + k3[0]) / 2 + 22, k3[1], (k2[2] + k3[2]) / 2], handsAt('kickWind', { lean: 0.1, feet: [[-30, 14], [20, 26]], pitch: [0.8, 0.3] }, [13.5, 15.0], [-3.5, 8.0]))
  cut1(9185, 'kickWind', k3, handsAt('kickWind', { lean: 0.55, stretch: 0.86, hip: [-2, 44], feet: [[-30, 12], [15, 39]], pitch: [0.9, 0.2] }, [15.5, 12.5], [-5.5, 5.0]), 10, 8)
  cut1(9186, 'heelDown', k3, STOMP); lands(9186, 'kick', -1)
  // 9187 to 9189 are the wind-up of the last blow and no blow of their own (the sheet critic's ruling on sheet C24d and the Builder's word on it: the left
  // straight that stood here was the picture of 9173 again; the flurry reads straight, hammer, kick, hook, kick from above, wind-up, two-fist hammer):
  // 9187 he comes up off the kick with both fists rising before and behind the card, 9188 both fists are over and behind his tip, a fist's width apart, whole
  // and black against the sky, the card arched back, 9189 he is at the top of it, bent like a bow, the legs thrown forward under him.
  // The sheet critic's ruling on sheet C33c: on 9188 he hung in open sky 480 film px from the lamp and the legs were a knot. 9188 and 9189 stand over the
  // lamp now (the tip about 100 px from it), the legs apart and drawn up, each bent once, above the cannon's barrel.
  // The last blow: he hangs high, the body stretched and leant far back, and comes down with all of it, both fists together on the lamp's top.
  // Unlike the first hammer (the card diving, one fist): the card is over the lamp, leant a little into it, and both arms come down and forward out of it side
  // by side. Upright with the arms level it read as a shove (seen on the whole frame at half size), and with the fists 24 px apart they were one lump on the
  // helm's upper corner. Now the fists are a hand's width apart (41 px), each with its own outline: the boss-side one lands on the lamp (30 px before its
  // shoulder, 36 under it), the far one beside it to the east (22 before its own shoulder, 38 under it). `BIG`: 8 px further out from the face and 10 lower
  // than the first hammer, so that the leading fist is on the lamp and not on the helm's corner over it. The legs trail up behind, above the cannon's muzzle.
  const BIG = { out: 8, up: -10 } as const
  const BIG0: Partial<StandPose> = { lean: -0.85, stretch: 1.1, hip: [4, 40], feet: [[-30, 66], [-20, 34]], pitch: [1.2, 0.6], bend: [[-0.94, -0.33], [0.94, 0.33]] }
  // The sheet critic's ruling on sheet C32: with the far fist 41 px east of the leading one it was "one punch and a fist that waits". The two fists touch:
  // the far one sits on the leading one, 9 px over it and 10 px behind (against the sky, not the helm), a third of a glove overlapped, so that each keeps its own outline.
  const BIG1 = off('hamDown', BIG0, 1, 14, -40, 10)
  const big: StandPose = { ...MOVES.hamDown, ...BIG0, hands: [[BIG1[0] - 10, BIG1[1] + 9, 4], BIG1] }
  const h2 = brow(9190, big, BIG.out, BIG.up)
  const RAISED = { dx: 8, dz: 30 } as const
  cut1(9187, 'hamUp', [(k3[0] + h2[0] + RAISED.dx) / 2, h2[1], (k3[2] + h2[2] + RAISED.dz) / 2], handsAt('hamUp', { lean: 0.1, stretch: 0.94, feet: [[-34, -6], [20, 6]], pitch: [0.6, 0.3] }, [11.4, 3.6], [4.6, 0.4]))
  // The sheet critic's ruling on sheet C35 and the Builder's on C36: an upright wind-up, the near leg bent once with its foot flat on the helm's brow, the
  // fists clasped over the tip (not on the side away from the boss) and WHOLE inside the film frame (higher, the frame's top edge cut through both).
  cut1(9188, 'hamUp', h2, handsAt('hamUp', { lean: 0.2, stretch: 0.9, feet: [[-44, 20], [21, 20.9]], pitch: [0.6, 0] }, [0.6, -1.4], [-2.4, -0.6]), RAISED.dx - 74, RAISED.dz - 24)
  cut1(9189, 'hamUp', h2, handsAt('hamUp', { lean: 0.32, stretch: 0.96, feet: [[-46, 30], [21, 21.7]], pitch: [0.8, 0] }, [-0.4, -0.4], [-3.0, 0.6]), RAISED.dx - 74, RAISED.dz - 25)
  cut1(9190, big, h2); lands(9190, 'punch', -1, 'low')
  // The Builder's ruling of December 1 (22:52Z) on the butt: over in four frames it could not be read. Now it is long, on frames agreed with the boss
  // helper, and the uppercut of 9200 has gone out to pay for it (the Builder's word, 23:00Z): a GATHER of six frames (9191 to 9196) in which the helm sinks
  // under the hammer and the hull loads, and he rides the same seat down with both fists on the lamp (the boss says how far it sinks, no number of mine),
  // pressed shorter on every frame, the legs coming over him; a CONTACT held two frames (9197, 9198): the helm snaps up 162 px in one frame and its upper
  // front edge takes him in the belly, the card pressed (a squash, the card has no bend), its tip thrown over the helm, fists and shoes left behind; a
  // THROW of thirteen frames (9199 to 9211): the card springs back long and he goes up off the helm, turning over backward once, fast at first and
  // hanging at the top, the limbs flung wide and then drawn in to the tuck of 9212, from which the heel comes down as before. Every frame is cut to.
  // He is drawn `BUTT.y` (before the helm's near face, page y 577): on the flurry's line the helm's top and blades covered his upper half from the film lens.
  // Seen as first drawn (he rode the seat down all six frames): pressed down with the helm he sank to the cannon's height, behind its muzzle, with his
  // legs across his own card. So he rides it down one frame (9191, the hammer's hold), and as the helm sinks on from under his fists he comes up off it,
  // upright, and winds up a second hammer over his head, the belly open to the boss: the helm comes up into it.
  cut1(9191, big, brow(9191, big, BIG.out, BIG.up), { lean: big.lean - 0.14, stretch: 1.04 })
  // A pose said about the card itself: the outline point `hold` (units, the tip at 0, 0, the straight edge toward the boss) is put on a page point (x, y,
  // px up); each fist is said from its own shoulder and each shoe from its own hip (figure px toward the boss, px up; the far side first), so that a limb
  // is never longer than it is, whatever the turn.
  const CARD = { mid: [4.6, 9.2], belly: [0, 10.8], lap: [0, 8.6], sh: [[7.0, 10.6], [1.6, 10.6]], hip: [[7.9, 17.3], [1.3, 14.4]] } as const
  const cardPt = (p: StandPose, q: readonly number[]): V3 => bodyPt(p, 2 * STAND.pivot[0] - q[0]!, q[1]!, 0)
  const flung = (f: number, hold: readonly number[], to: readonly [number, number, number], lean: number, stretch: number, arms: readonly number[], legs: readonly number[], long: readonly number[] = [38, 37], o: Partial<StandPose> = {}): void => {
    const base = { ...MOVES.tuck, hip: [0, 30], lean, stretch, taut: 0, pitch: [0.8, 0.4], ...o } as StandPose
    const sh = CARD.sh.map((q) => cardPt(base, q)), hp = CARD.hip.map((q) => cardPt(base, q)), m = cardPt(base, hold)
    // A limb is said by where it points on the page, in degrees (0 away from the boss, 90 up, 180 toward the boss), the boss-side one first, and how long
    // it is drawn out (the arm is 43 long, the leg 40 to the ankle, which is `ANKLE` px over the sole).
    const out = (a: number, l: number): V2 => [-Math.cos(a * Math.PI / 180) * l, Math.sin(a * Math.PI / 180) * l]
    // With no length for the arms, the fists are said as two outline points instead (the boss-side one first).
    const hand = (i: 0 | 1, z: number): V3 => {
      if (long[0] === 0) { const q = cardPt(base, [arms[2 - 2 * i]!, arms[3 - 2 * i]!]); return [q[0], q[1], z] }
      const d = out(arms[1 - i]!, (i === 0 ? long[3] ?? long[0] : long[0])!)
      return [sh[i]![0] + d[0], sh[i]![1] + d[1], z]
    }
    const foot = (i: 0 | 1): V2 => { const d = out(legs[1 - i]!, (i === 0 ? long[2] ?? long[1] : long[1])!); return [hp[i]![0] + d[0], hp[i]![1] + d[1] - ANKLE] }
    cut1(f, 'tuck', [to[0] + FIGHT.scale * m[0], to[1], to[2] - FIGHT.scale * m[1]], { hip: base.hip, lean, stretch, taut: 0, pitch: base.pitch, ...o, hands: [hand(0, 6), hand(1, 10)], feet: [foot(0), foot(1)] })
  }
  const ANKLE = 6.5
  const BUTT = { y: 584, off: [3, 3], lap: [-12, 20] } as const
  const rammed = (f: number): [number, number, number] => { const s = seat(f, FACE + BROW.out + BIG.out, BROW.left, BROW.up + BIG.up, 'ram'); return [s[0] + BUTT.off[0], BUTT.y, s[2] + BUTT.off[1]] }
  // The sheet critic's ruling on sheets C49 and C50: against the helm's front face he read "as him thrown against a post"; the helm's top must be UNDER
  // him. So the card lies ACROSS the helm's top front corner (`BUTT.lap` from the rammed seat: 12 px in from the face, 20 px up, the top's front edge):
  // the middle of its straight edge (`CARD.lap`) on the corner, the tip over the helm's top, the tail out before its face.
  const corner = (f: number): [number, number, number] => { const r = rammed(f); return [r[0] + BUTT.lap[0], r[1], r[2] + BUTT.lap[1]] }
  const hit = corner(9197)
  const sat = ((): V3 => { const p = keys[keys.length - 1]!.p, m = cardPt(mirror(p), CARD.belly); return [p.x - FIGHT.scale * m[0], p.y, FIGHT.scale * m[1]] })()
  // The second wind-up, five frames (9192 to 9196): he comes up off the sinking helm and raises both fists over his tip again, as on 9188 and 9189 (he
  // tries the same blow twice, and the boss answers the second). The card's belly goes from where it was on 9191 to `AGAIN` from the corner that will
  // take him. `WINDS`: share of that way, px over it, lean, stretch, fists (two page angles, or four outline numbers when the arm's length is 0), shoes,
  // lengths. The arms are never longer than they are (43), so on 9195 and 9196 the card is pressed a little shorter, as on 9188 (the sheet critic: "the
  // arms a tall closed hairpin, longer than the card is tall"); 9195 is the top, arched back, the legs trailing toward the boss; on 9196 he has begun to
  // come down, the fists before the tip and the shoes thrown back (the sheet critic: "9195 and 9196 are one pose").
  const AGAIN = { dx: 6, dz: -28 } as const
  const WINDS: readonly [number, number, number, number, readonly number[], readonly number[], readonly number[]][] = [
    [0.3, 16, -0.45, 1.0, [-80, -40], [-95, -65], [34, 37]],
    [0.58, 20, -0.2, 1.0, [150, 35], [-100, -70], [34, 37]],
    [0.82, 16, 0.1, 0.98, [105, 70], [-108, -76], [38, 37]],
    [0.96, 8, 0.3, 0.92, [-3.0, 0.6, -0.4, -0.4], [-118, -84], [0, 38]],
    [1, 0, 0.05, 0.96, [-3.6, 2.2, -1.2, 1.0], [-60, -30], [0, 31, 33]]
  ]
  WINDS.forEach(([k, over, lean, stretch, arms, legs, long], n) => {
    flung(9192 + n, CARD.belly, [sat[0] + (hit[0] + AGAIN.dx - sat[0]) * k, sat[1] + (BUTT.y - sat[1]) * (n + 1) / WINDS.length, sat[2] + (hit[2] + AGAIN.dz - sat[2]) * k + over], lean, stretch, arms, legs, long, { pitch: [0.5, 0.2], taut: 0.7 })
  })
  // The contact, held two frames: one pose, settling (the tip comes down over the helm by 8 degrees, the card pressed a little more). Each leg has one
  // knee (the thigh out before the helm's face, the shin down, the shoe flat with its toe away from the helm); the fists are thrown up against the sky.
  const LAPPED = { pitch: [0.15, 0.3], knees: [-1, -1], toes: [-1, -1], taut: 0.7 } as Partial<StandPose>
  flung(9197, CARD.lap, hit, -1.22, 0.8, [110, 30], [-80, -50], [39, 29, 32, 41], LAPPED)
  flung(9198, CARD.lap, corner(9198), -1.36, 0.76, [113, 34], [-77, -47], [39, 29, 32, 41], LAPPED)
  // The blow carries him straight up before the face, turning; the leg goes straight up at the top, and the heel comes down on the brow,
  // the front edge of the helm's top, clear of the tall blades behind it.
  const heel = feetOn(seat(9219, 150, -12, 234), reach('heelDown', -1, 'kick', 'heel'))
  // The sheet critic's ruling on sheet C49 ("a hop and a float"; asked: at least three card heights over the helm, fastest on 9199 to 9202, the top of
  // the arc not before 9208, the tuck only from 9209): the tuck of 9212 is the top of the arc, `UPMORE` px higher than it was; from there he turns and
  // dives to the raised heel of 9216, which is where it was (9212 to 9215 are cut to, frame by frame: see `STEPPED`).
  const UPMORE = 215
  const TOP: [number, number, number] = [heel[0] + 4, LINE, heel[2] + 113 + UPMORE]
  // The flight: the card's middle goes from where it was at the contact to where it is in the tuck of 9212, fastest at first, and the card turns over
  // backward once (the tip up from the helm, over, and round). The limbs trail: said from the card's own turn, behind it (the sheet critic: "never an
  // even X"; no two limbs in one line through the card): the arms at `ARMS` degrees and the legs at `LEGS` degrees from where the tip points, each frame a
  // little unlike the last; from 9209 they are drawn in to the tuck. `THROWN`: lean, stretch, the four offsets in degrees (arms, then legs), lengths.
  const from = ((): V3 => { const p = keys[keys.length - 1]!.p, m = cardPt(mirror(p), CARD.mid); return [p.x - FIGHT.scale * m[0], p.y, FIGHT.scale * m[1]] })()
  const upTo = ((): V3 => { const m = cardPt(MOVES.tuck, CARD.mid); return [TOP[0] - FIGHT.scale * m[0], TOP[1], TOP[2] + FIGHT.scale * m[1]] })()
  const ARMS = [120, -108] as const, LEGS = [168, 216] as const
  const THROWN: readonly [number, number, readonly number[], readonly number[]][] = [
    [-0.85, 1.18, [20, 10, 12, 0], [38, 37, 37, 34]],
    [-0.32, 1.12, [14, 4, 8, -4], [38, 37, 37, 34]],
    [0.22, 1.06, [8, 0, 2, -8], [38, 37, 37, 34]],
    [0.76, 1.0, [0, -6, -4, -6], [38, 37, 37, 33]],
    [1.3, 1.0, [-6, -10, -8, 0], [38, 37, 36, 33]],
    [1.84, 1.0, [-10, -4, -6, 6], [38, 36, 37, 34]],
    [2.38, 1.0, [-4, 4, 0, 10], [38, 36, 37, 34]],
    [2.9, 0.98, [4, 10, 6, 4], [37, 36, 36, 34]],
    [3.4, 0.96, [10, 14, 10, -4], [36, 36, 35, 33]],
    [3.88, 0.95, [14, 8, 4, -10], [35, 35, 34, 32]],
    [4.33, 0.93, [8, 0, -6, -16], [30, 31, 30, 28]],
    [4.74, 0.92, [0, -8, -14, -22], [24, 26, 25, 22]],
    [5.12, 0.91, [-8, -16, -22, -28], [18, 21, 20, 17]]
  ]
  const DRIFT = 34
  THROWN.forEach(([lean, stretch, off, long], n) => {
    const t = (n + 1) / (THROWN.length + 1), k = 1 - (1 - t) ** 2.2, tip = 90 - lean * 180 / Math.PI
    flung(9199 + n, CARD.mid, [from[0] + (upTo[0] - from[0]) * k + DRIFT * 4 * t * (1 - t), n < 3 ? BUTT.y : BUTT.y + (upTo[1] - BUTT.y) * (n - 2) / (THROWN.length - 2), from[2] + (upTo[2] - from[2]) * k], lean, stretch, [tip + ARMS[0] + off[0]!, tip + ARMS[1] + off[1]!], [tip + LEGS[0] + off[2]!, tip + LEGS[1] + off[3]!], long, { taut: 0.7 })
  })
  put(9212, 'tuck', TOP[0], TOP[1], TOP[2], -1, 'hold', {}, -1); unwind(1)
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
  // The five shells are struck away with five unlike swings (the sheet critic's ruling on sheet C23): a backhand UP over the head, the card thrown back and
  // stretched; a slap DOWN with the card bowed over it and squashed; a side kick, the card flat back and the leg straight; a forearm thrown up out of a hop,
  // the knees up; and both fists driven forward in a long lunge, the back leg stretched out behind.
  const SWINGS = {
    up: { lean: 0.38, stretch: 1.12, hip: [-2, 27], hands: [[24, 88, 12], [-24, 36, 6]], feet: [[-32, 0], [16, 0]] },
    down: { lean: -0.72, stretch: 0.9, hip: [8, 23], hands: [[-34, 52, 6], [52, 12, 14]], feet: [[-36, 0], [24, 0]] },
    kick: { lean: 0.95, stretch: 1.1, hands: [[-44, 40, 6], [-26, 66, 8]] },
    hop: { lean: -0.5, stretch: 1.04, hip: [4, 30], hands: [[-26, 28, 6], [30, 72, 14]], feet: [[-22, 12], [10, 24]], pitch: [0.8, 0.3] },
    lunge: { lean: -0.62, stretch: 1.14, hip: [14, 22], hands: [[58, 60, 12], [60, 30, 13]], feet: [[-54, 0], [26, 0]], pitch: [0.9, 0] }
  } as const satisfies Record<string, Partial<StandPose>>
  put(9465, 'batL', 1204, 366, 0, -1, 'in', SWINGS.up); held(1); lands(9465, 'parry', -1, 'high')
  put(9470, 'palmR', 1202, 367, 0, -1, 'in'); held(2)
  put(9476, 'batR', 1200, 368, 0, -1, 'in', SWINGS.down); held(1); lands(9476, 'parry', -1, 'low')
  put(9481, 'palmL', 1198, 369, 0, -1, 'in'); held(2)
  put(9487, 'kickWind', 1196, 370, 0, -1)
  put(9489, 'kick', 1196, 370, 0, -1, 'in', SWINGS.kick); held(1); lands(9489, 'parry', -1, 'far')
  put(9494, 'palmR', 1194, 371, 0, -1, 'in'); held(2)
  put(9500, 'windR', 1192, 372, 0, -1)
  put(9502, 'elbow', 1192, 372, 0, -1, 'in', SWINGS.hop); held(1); lands(9502, 'parry', -1, 'high')
  put(9506, 'palmL', 1190, 373, 0, -1, 'in'); held(2)
  put(9511, 'bothWind', 1188, 374, 0, -1)
  put(9513, 'both', 1188, 374, 0, -1, 'in', SWINGS.lunge); held(1); lands(9513, 'parry', -1, 'high')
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
  // The spans that are cut to frame by frame, not moved through: every whole frame holds one pose, the one the keys give at its start. (The film's shutter is
  // open half a frame: a body that rises 35 px a frame was itself and a pale second self.) Each span ends on a key.
  for (const [from, to] of STEPPED) {
    const cuts: Key[] = []
    for (let f = from; f <= to; f++) cuts.push({ f, e: 'hold', p: sample(keys, f) })
    const rest = keys.filter((k) => k.f < from || k.f >= to)
    const at = rest.findIndex((k) => k.f >= to)
    rest.splice(at < 0 ? rest.length : at, 0, ...cuts)
    keys.length = 0
    keys.push(...rest)
  }
  return keys
}
const STEPPED: readonly [number, number][] = [[9212, 9216]]
function sample(keys: readonly Key[], film: number): StandPose {
  let i = 0
  while (i + 1 < keys.length && keys[i + 1]!.f <= film) i++
  const a = keys[i]!
  const b = keys[i + 1]
  if (!b || b.f <= a.f) return a.p
  const t = eased((film - a.f) / (b.f - a.f), b.e)
  return t <= 0 ? a.p : { ...mixPose(a.p, b.p, t), scale: FIGHT.scale }
}
const all = (): Key[] => (made ??= make())


const eased = (t: number, e: Ease): number => (e === 'hold' ? 0 : e === 'line' ? t : e === 'out' ? 1 - (1 - t) ** 3 : e === 'in' ? t * t : t * t * (3 - 2 * t))

// The aura he keeps through round two: low while he moves, a column for a few frames on the heaviest blows and through the two-handed blast.
const COLUMNS: readonly [number, number, number][] = [[8897, 10, 1], [8982, 10, 1], [9165, 8, 1], [9219, 10, 1.2], [9249, 12, 1.5], [9396, 10, 1.2], [9546, 16, 1.5]]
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
  return sample(all(), film)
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
  const score = (v: V3): number => (pick === 'far' || pick === 'heel' || pick === 'sole' ? dir * v[0] : pick === 'high' ? v[1] : -v[1])
  const best = score(pts[0]!) >= score(pts[1]!) ? pts[0]! : pts[1]!
  const at = page(p, best[0], best[1], best[2])
  const reach = feet ? 14 : 8
  if (pick === 'sole') return [at[0] + dir * reach, at[1], at[2] + SOLE]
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
  // `big`: a hammer blow: the flash is wide, the glove is dark on it, and it lives two frames, the second smaller and half as bright.
  // `out`: the flash is drawn this far (page px) from the contact, on his side of a plate that would hide it; the contact itself stays on the row.
  hits: { x: number; y: number; z: number; r: number; age: number; life: number; limb?: true; big?: true; out?: [number, number]; at?: [number, number, number]; front?: true }[]
}

// A punch, a kick or a parry flashes for ONE frame, behind the fist or the shoe, and no wider than one and a half of it: the fist (about 12 px) and the shoe
// (34 px long, 15 tall) stay dark and whole on it, and the frames after it hold the boss's sparks only. A blast bursts wide and lives `long` frames: it is far from him.
// A hammer blow (a fist that comes down on the crown: `down` of a half or more, and less than 1) is the one blow whose flash is large and lives two frames:
// the lens looks down on the helm's top there, the glove has no sky behind it, and the light under it is what it is seen against.
const HIT = { long: 8, fist: 9, shoe: 11, blast: 24, blastMore: 70, wide: 40, wideMore: 26, lead: 9, hammer: 6, toe: 5, heel: 8, under: 9 } as const
// Two blows of the flurry are told with a wide flash, ONE frame each: the kick of 9180 and the double fist of 9190, the biggest blow (the Builder's rule of
// December 1 after the sheet critic's rulings on sheets C24a, C24d and C28, and his ruling on sheet C36b: the wide flash of 9173 moves to 9190, set on the
// boss at the place of contact and behind the gloves, never over them; on every other blow a small star at the knuckles, the glove whole and black on or
// beside the lamp, never inside a white core). Under a blow that comes DOWN the flash's middle is `HIT.under` px past the knuckles along the blow, on the
// thing struck: with its middle at the knuckles the two gloves stood inside the white heart and were washed out (seen on the draft frame).
const TOLD: readonly number[] = [9180, 9190]
// A shoe that lands LEVEL (the kick from above of 9186: its sole flat on the lamp's top, the toe toward the boss): the row is the sole's middle, and the
// star 5 px past it along the blow stood under the shoe, 60 film px from the toe (the sheet critic on sheet C35). There the star is moved to the toe as it
// is drawn: page px toward him and px up, measured on the frame. Nothing else moves: the row stays.
// The hammer of 9177 (the sheet critic's ruling on sheets C43a and C43b: "the star beside the glove, not over it"): 3 px further from him, where its rays
// end at the glove's edge.
export const TOE_STAR: Readonly<Record<number, readonly [number, number]>> = { 9177: [-3, 0], 9186: [13, 10] }
// The limb that lands, as it is drawn on the frame of the blow: the fist (or the shoe) nearest the contact, page px and px above the floor.
const landed = (b: { frame: number; kind: string; x: number; y: number; z: number }): V3 | null => {
  const p = poseOnly(b.frame)
  if (!p) return null
  const pts: V3[] = b.kind === 'kick' ? p.feet.map((f) => page(p, f[0], f[1], 0)) : p.hands.map((h) => page(p, h[0], h[1], h[2]))
  const far = (v: V3): number => Math.hypot(v[0] - b.x, v[1] - b.y, v[2] - b.z)
  return far(pts[0]!) <= far(pts[1]!) ? pts[0]! : pts[1]!
}
const BALL = { tail: 0.42, stays: 2 } as const

// Hand blasts and flashes at the points of impact, as a pure function of the film frame.
// ghosts: none, anywhere (the Builder's ruling of December 1: speed is carried by the open shutter, the pose and the boss's answer); the list stays for whoever reads it.
// blasts: a short fat ball from `from` (its tail) to `to` (its head); `hit` on the frames its head is on the boss.
// hits: a flash at each contact, `age` frames old.
export function fightFxAt(film: number): FightFx {
  const now = poseOnly(film)
  if (!now) return { ghosts: [], blasts: [], hits: [] }
  const ghosts: FightFx['ghosts'] = []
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
    else if (film >= b.frame && film < b.frame + 1) {
      // The row is the knuckles of the glove that lands (its middle is `landed`, 8 px back), or the sole of the shoe. The small star stands `HIT.lead` px
      // past the knuckles along the blow (a shoe's on the sole) and is drawn in FRONT of glove and lamp (`front`, see fx.ts): its heart is past the glove's
      // edge, on the thing struck, and the glove stays whole and black beside it. The wide flash stands at the knuckles (8 px behind a sole) and is told
      // just behind them (`at`), so that the limb is black before it.
      const carry = fightCarryAt(b.frame), wrist = landed(b), wide = TOLD.includes(b.frame), kick = b.kind === 'kick'
      const row: V3 = [b.x, b.y, b.z]
      const d: V3 = wrist ? [row[0] - wrist[0], row[1] - wrist[1], row[2] - wrist[2]] : [0, 0, 0], far = Math.hypot(d[0], d[1], d[2]) || 1
      const on = (k: number): V3 => [row[0] + (d[0] / far) * k, row[1] + (d[1] / far) * k, row[2] + (d[2] / far) * k + carry]
      // A hammer's leading edge is the heel of the fist, nearer the row than a straight blow's knuckles: 6 px (the sheet critic on sheet C32: at 9 the star
      // stood clear of the hand on 9177; at 3 it stood on the glove). A kick's star stands `HIT.toe` px past the sole, at its edge and not over the shoe.
      const at = on(wide && (kick || (b.down ?? 0) > 0.5) ? HIT.under : 0), lead = on(kick ? HIT.toe : (b.down ?? 0) > 0.5 ? HIT.hammer : HIT.lead), toe = TOE_STAR[b.frame] ?? [0, 0]
      const star: V3 = [lead[0] + toe[0], lead[1], lead[2] + toe[1]]
      if (wide) hits.push({ x: at[0], y: at[1], z: at[2], r: HIT.wide + HIT.wideMore * b.force, age: 0, life: 1, limb: true, big: true, at })
      else hits.push({ x: star[0], y: star[1], z: star[2], r: kick ? HIT.shoe : HIT.fist, age: 0, life: 1, limb: true, front: true })
    }
  }
  for (const b of PARRIES) if (film >= b.frame && film < b.frame + 1) hits.push({ x: b.x, y: b.y, z: b.z + fightCarryAt(b.frame), r: HIT.fist, age: film - b.frame, life: 1, limb: true })
  return { ghosts, blasts, hits }
}

export const fightKeys = (): readonly { f: number }[] => all()

LAID = true
