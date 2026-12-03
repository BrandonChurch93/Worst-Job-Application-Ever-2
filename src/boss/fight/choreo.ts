// Round two of the film's boss fight as a hand-to-hand fight: what the arrow figure looks like at every film frame from ROUND2 to ARMS.
// Plain numbers: no three.js, no clock, no state. Every function here is a pure function of the film frame (fractions allowed).
// The figure lives in one plane that shows its white face to the south of the page, so every blow is thrown along the page's x axis or up and down.
// Places are page px; `lift` is px above the floor: carried by the hip, hands and feet over the floor, and by `ground` on a thing he stands on.
import { POSES, STAND, floorHigh, mixPose, toPage, type StandPose, type V3 } from '../finish/acting'
import { config } from '../../config'
import { OUTLINE_BOX } from '../../cursor/contract'
import { BLOWS } from '../../cursor/film/blows'
import { LAST } from '../tune'
import { CUE } from '../film/cues'
import { CUES, SCORE, beatAt, breathAt, cueFrames, fightClock, fightFrames, scoreStamp } from './score'
import { SEATS } from './seats'

type V2 = [number, number]
type Ease = 'smooth' | 'out' | 'in' | 'line' | 'hold'
interface Key { f: number; p: StandPose; e: Ease; c?: StandPose } // c: while the shutter is open this key's pose is HELD and mixed toward c by SMEAR, not toward the next key

// Round two runs the length of the fight's bars of the track (score.ts); `from` is a draft frame until the film's cue file moves.
// `until` is asked for, not kept: the Breath's length is set from the take's marks (score.ts), and the end moves with it.
export const FIGHT = { from: SCORE.base, get until(): number { return SCORE.base + fightFrames() }, scale: 1.5 } as const
// A place of the track (bar.beat, with e, + and a for the sixteenths) as a film frame.
const F = (at: string): number => SCORE.base + beatAt(at)

const TURN = Math.PI * 2

// The boss's place by frame as the cue sheet has it: its place at each cue, and a line between two cues. PLANNED: the boss helper draws its answers to these places.
const cueBefore = (f: number): number => { const d = f - SCORE.base; let i = 0; while (i + 1 < CUES.length && cueFrames(CUES[i + 1]!) <= d) i++; return i }
export function bossAt(f: number): { x: number; y: number } {
  const i = cueBefore(f), a = CUES[i]!, b = CUES[i + 1], d = f - SCORE.base, da = cueFrames(a)
  if (!b || d <= da) return { x: a.boss[0], y: a.boss[1] }
  const t = (d - da) / (cueFrames(b) - da)
  return { x: a.boss[0] + (b.boss[0] - a.boss[0]) * t, y: a.boss[1] + (b.boss[1] - a.boss[1]) * t }
}

// Where he starts (the feet of the power-up at ROUND2) and where he must stand when the charge takes over at ARMS.
export const START = { x: 310, y: 481 } as const
// Where round two leaves him: the feet of the stand the finish is built from (`LAST.stand` is the tip of that stand). Read when asked, not when this file loads: the acting file takes this one in.
export const MARK = { get x(): number { return LAST.stand[0] - STAND.tip[0] }, get y(): number { return LAST.stand[1] + STAND.tip[1] } }
// 'sole': a kick with the toe turned up: the shoe is seen `SOLE` px above its ankle point, and it is the middle of the sole that lands.
type Pick = 'far' | 'high' | 'low' | 'heel' | 'sole' | 'knee'
const SOLE = 16
// `force`: how hard, 0 to 1. `struck`: for a thing struck away (a parry): what it is, where it lands on the page and at which frame.
interface Struck { what: 'shot' | 'rocket' | 'volley'; to: [number, number]; lands: number }
// `near`: this blow's wide flash is told only this many px behind the glove (see fightFxIn); left out, the flash's own distance.
interface Mark { f: number; kind: 'punch' | 'kick' | 'parry'; dir: 1 | -1; pick: Pick; force: number; struck?: Struck; near?: number }
export interface Contact { frame: number; kind: 'punch' | 'kick' | 'parry' | 'blast'; x: number; y: number; z: number; from: [number, number]; force: number; struck?: Struck }
const marks: Mark[] = []
// How many frames the contact of a blow is held, by its frame (said by `strike`): a heavy blow's flash lives as long.
const holds = new Map<number, number>()
// A blow whose target springs back and throws him off: the blow's frame, and the frame he is thrown on (43.3: the plate).
const sprung = new Map<number, number>()
// The stretches of the film where both his shoes plough the floor (a skid after a blow that throws him back): first and last frame.
const skids: { from: number; to: number }[] = []
// The frames on which both his shoes come down hard together (the stance of 79.1): dust from each shoe, no spark.
const stomps: number[] = []
// The frames he comes down hard on (the landing of the throw): their dust is seen on the frame itself (see THUD).
const thuds = new Set<number>()
// The strips of the hull's back he can stand on, beside the long barrel, and the helm's crown: px above the floor (the boss helper's measure).
// A SEAT is a point of the boss's standing body in its own px (ahead along the nose, to its left, up from the floor as if it stood level). Where that point is
// on the page at a frame (the stance leans 0.13 rad nose-down, and every blow before it has knocked the body about) is the boss helper's to say: a tool asks
// hullPointAt for every seat in `fightAsks()` and writes the answers into seats.ts. This file must not call the boss (the boss turns to where he is).
// The body: deck 121 up, 30 to 49 to a side; coil 186 up; breech 189 up, 50 to 165 behind; helm 84 to 154 ahead, its crown 237 up on the middle line, its face the plate 154 ahead.
// `barrel`: the seat is on the barrel (coil or breech), which droops when the boss is all but dead: the boss's `barrelPointAt` says where it is, not `hullPointAt`.
export interface Ask { key: string; frame: number; fwd: number; left: number; up: number; barrel: boolean }
const asks: Ask[] = []
const BODY = { risen: 55.93, pitch: 0.13 } as const
// Which way the boss's nose points as the sheet plans it: at him, east or west.
const nose = (f: number): number => { const c = CUES[cueBefore(f)]!; return c.arrow[0] <= c.boss[0] ? Math.PI : 0 }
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
const CROWN = 237
const FACE = 154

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
    // The same three thrown DOWN from a deep lunge at a thing that lies on the floor (the helm after the knee of 44.1): the fist at the height of his own knee.
    // The three are cut so that all land from the SAME place of his feet (the shoes do not slide between them): the hooks swing wide, out of his plane.
    lowR: S([8, 17], -0.66, [[-6, 20, 6], [61, 26.7, 2]], [1, 1], [[-42, 0], [16, 0]], { strain: 1, taut: 1 }),
    lowHookL: S([10, 16], -0.78, [[67.5, 22.7, 26], [4, 18, 6]], [1, 1], [[-42, 0], [16, 0]], { strain: 1 }),
    lowHookR: S([6, 18], -0.52, [[-12, 23, 4], [69, 24.7, 28]], [1, 1], [[-42, 0], [16, 0]], { strain: 1 }),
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
    spent: S([2, 27], -0.16, [[-34, 24, 5], [40, 23, 5]], [0, 0], [[-14, 0], [16, 0]], { stretch: 0.97 }),
    // A flying knee: the knee chambered at the chest as he comes down, then driven forward, the shin folded under it, the other leg trailing straight.
    kneeWind: S([0, 30], 0.12, [[-22, 46, 6], [18, 52, 9]], [1, 1], [[-24, 6], [10, 14]], { pitch: [0.8, 0.6], strain: 0.5 }),
    // The knee LEADS him (strip 2c, my own reading: with the body tipped 24 degrees into the blow its wing covered the knee, and the shin hung black on the
    // black plate): the body tips back 10 degrees, the hips are thrust forward, the shin is folded back under the thigh and the rear leg trails long.
    // (The sheet critic on strip 2e-a, 10:22Z: "there is no knee in the picture at all ... a barge". The shape first: thigh and shin at about 75 degrees with the
    // knee's point leading and the shoe tucked under it, the other leg stretched back, the body leaning BACK from the knee, both fists behind him and neither
    // arm longer than his body.)
    knee: S([8, 32], 0.42, [[-32, 32, 5], [-16, 58, 9]], [1, 1], [[-37, 13.5], [28, 5]], { pitch: [1.0, 0.5], strain: 1 }),
    // Thrown back on his feet: both shoes ploughing, the body low and forward against the slide, one hand near the floor.
    skid: S([-6, 17], -0.42, [[-34, 30, 5], [22, 10, 8]], [1, 0.4], [[-34, 0], [28, 0]], { strain: 0.8, stretch: 0.95 }),
    // A front kick: the shoe driven straight out at the height of the hip, the body leant away from it.
    frontKick: S([-6, 30], 0.5, [[-30, 42, 6], [2, 52, 8]], [1, 1], [[-14, 0], [46, 32]], { pitch: [0, -0.9], strain: 0.8, stretch: 1.04 }),
    // An open palm driven up over the head.
    palmUp: S([4, 30], -0.18, [[-22, 26, 4], [34, 74, 10]], [1, 0], [[-22, 0], [16, 0]], { stretch: 1.08, strain: 1, taut: 1 }),
    // Down on one knee, one fist on the floor.
    kneel: S([-3, 13], -0.3, [[-20, 22, 5], [20, 1, 8]], [1, 1], [[-24, 0], [18, 0]], { stretch: 0.94, knees: [1, 1] }),
    // A thing held over his head on both open hands, the arms locked.
    lift: S([0, 27], 0, [[-13, 80, 5], [13, 80, 8]], [0, 0], [[-20, 0], [18, 0]], { stretch: 1.05, strain: 1, taut: 1 }),
    // One arm held out at its length, the hand open; the other fist at his hip, clear of his shoes from any side.
    hand: S([0, 28], -0.04, [[-22, 37, 4], [50, 56, 12]], [1, 0], [[-18, 0], [16, 0]], { taut: 1 })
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
  // From `from` to `to` both shoes plough the floor: sparks from them (fightFxAt) and a furrow for the ground (fightSkids).
  const plough = (from: number, to: number): void => { skids.push({ from, to }) }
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
    holds.set(c, hold + 1)
  }
  // What lands at a frame: which limb, and which way it travels on the page.
  // `force` is said before the blow (or the flurry) is thrown.
  let force = 0.5
  const lands = (f: number, kind: Mark['kind'], dir: 1 | -1, pick: Pick = 'far', struck?: Struck, near?: number): void => { marks.push({ f, kind, dir, pick, force, ...(struck ? { struck } : {}), ...(near === undefined ? {} : { near }) }) }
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

  // ==== The fight on the bars of the track (Change Note 013, items 11 and 12). Every frame below is a place of the track: F('44.2e').
  // He fights in his own plane (east and west, up and down); where he strikes the boss he stands SOUTH of its middle line, clear of the long barrel over it.
  // ---- Phrase A, bars 42 to 45: "It can be hit".
  const A = { split: F('42.3'), go: F('43.1'), shield: F('43.3'), spear: F('43.4'), knee: F('44.1'), four: [F('44.2'), F('44.2e'), F('44.2+'), F('44.2a')], spin: F('44.3'), swat: F('44.4'), stop: F('45.1'), thin: F('45.2'), shut: F('45.3'), pick: F('45.4'), clash: F('46.1') } as const
  // 42.1: the big cannon fires at him while the flame is still up. He does not move until the shot is on him; then the back of his fist cuts it in two (42.3).
  put(F('42.1'), POSES.power, START.x, START.y, 0, 1, 'hold')
  held(A.split - 9 - F('42.1'))
  put(A.split - 4, 'backWind', START.x - 6, START.y, 0, 1, 'out')
  force = 0.6
  strike(A.split, 'backhand', START.x, START.y, 0, 1, 4); lands(A.split, 'parry', 1, 'far', { what: 'shot', to: [START.x - 60, START.y - 60], lands: F('42.3+') })
  // The halves land behind him (42.3+). He lets the arm fall and goes down for the launch: the wind-up of the whole phrase.
  put(F('42.3+') + 4, 'backhand', START.x, START.y, 0, 1, 'smooth', { lean: -0.2, hands: [[-28, 28, 4], [50, 34, 10]], strain: 0.3, taut: 0 })
  put(F('42.4') + 6, 'crouch', START.x - 2, START.y, 0, 1, 'smooth')
  put(A.go - 2, 'crouch', START.x - 8, START.y, 0, 1, 'smooth', { hip: [-7, 12], lean: 0.34, hands: [[-30, 3, 6], [-6, 22, 8]] })
  // 43.1: gone from his mark. He crosses to the shield low and flat, faster all the way, and the straight right lands on the plate (43.3): south of its middle.
  // 22 px short of the plate's middle: at the middle, and 13 px short of it, the glove stood INSIDE the guarding foreleg's plate as the side lens sees it
  // (strip 1c, 9039 to 9041: an arm running into a black plate); 8 px further back, on 9043, it was seen whole against the plate's west edge.
  const shield = seat(A.shield, 171, 60, 116, 'shield')
  const S1 = feetOn(shield, reach('airR', 1, 'punch'))
  const on = (k: number): [number, number] => [START.x + (S1[0] - START.x) * k, START.y + (S1[1] - START.y) * k]
  put(A.go + 3, 'fly', ...on(0.05), 30, 1, 'in')
  put(F('43.2'), 'fly', ...on(0.36), 36, 1, 'line')
  put(A.shield - 12, 'flyCocked', ...on(0.72), S1[2] + 6, 1, 'line', { hands: [[26, 40, 8], [-18, 44, 6]] })
  // The wind-up is SEEN (the sheet critic on strip 1b: both hands in, the lead hand at a guard, the right drawn back with its elbow bent and seen, the body
  // leaning back 15 degrees or more, and no two frames of it alike): it deepens from nine frames before the contact to three before, he still coming on.
  const WIND = { feet: [[-40, 10], [-20, 4]] as [V2, V2], pitch: [0.9, 0.5] as V2, taut: 0 }
  put(A.shield - 6, 'windR', ...on(0.8), S1[2] + 3, 1, 'line', { ...WIND, lean: 0.2, hands: [[14, 40, 10], [-22, 44, 6]], bend: [[0.3, -1], [-0.6, -0.8]], strain: 0.6 })
  // He COILS (the sheet critic on strip 1c: he hovered and cocked a fist): over the last two frames of the wind-up the body turns a further 13 degrees away
  // from the boss and draws in 7 in 100, so that the frame after is a release.
  put(A.shield - 3, 'windR', ...on(0.9), S1[2] + 2, 1, 'line', { ...WIND, hip: [-10, 25], feet: [[-44, 14], [-18, 3]], lean: 0.72, stretch: 0.93, hands: [[5, 44, 12], [-48, 40, 4]], bend: [[0.3, -1], [-0.2, -1]], strain: 0.9 })
  // The draw-in falls on the LAST frame of the wind-up alone, so that it is seen (the critic on sheet 1e: 9035 and 9036 were nearly one picture).
  { const h = keys.pop()!, w = keys[keys.length - 1]!; keys.push({ f: A.shield - 4, e: 'line', p: { ...mixPose(w.p, h.p, 0.6), stretch: 1.02, scale: FIGHT.scale } }); keys.push(h) }
  // The whole body drives in behind the fist, 40 px in the last three frames, and stops dead on the contact.
  force = 0.6
  // The flash of this blow stands the wide flash's own 40 px behind the glove: at 14 the far half of the arm that lands, which runs 18 px away from the side lens,
  // stood behind the flash and was drawn pale (sheets 1e and 1g; black on the strip after).
  // His body is thrown in BEHIND the fist (hip 20 further toward the plate than the pose has it): with the body left behind, the striking arm was a thin straight
  // line of 105 px from the card to the plate (seen on strip 1c at the review tier, 9039 and 9040: the critic's "ruler-line limb"). It is 75 px now.
  // With the body in, the rear fist and the shoes may not be left where the pose had them (a straight arm and two straight legs trailing in three parallel
  // lines, seen at draft 9039 and 9041): the rear fist is cocked at the back edge with the elbow back and down, the fore knee is drawn up under him.
  // A limb said by the way it points in his own plane (degrees: 0 toward the boss, 90 up, 180 away from it, -90 down) and how long it is drawn (an arm at
  // rest is 43 long, a leg 40: shorter and it bends), from its own shoulder or hip (outline units) as the body of `p` is turned and stretched.
  const DEG = Math.PI / 180
  const limb = (p: { hip: V2; lean: number; stretch: number }, o: V2, a: number, r: number): V2 => { const s = bodyPt(p as StandPose, o[0], o[1], 0); return [s[0] + Math.cos(a * DEG) * r, s[1] + Math.sin(a * DEG) * r] }
  // The throw off the plate (43.3): where his turn stands on 9050 and how fast it goes on from there (radians a frame, to the tuck of 9068); how far his toes
  // hang (radians); how high he is thrown above the contact by the top of the roll.
  const FLUNG = { lean: 1.17, turn: 0.198, toe: 0.6, high: 128 } as const
  const DRIVEN = { hip: [26, 28] as V2 }
  // He leans a further 12 degrees INTO the blow (the critic: "one upright pointer with a limb stuck out sideways").
  // The rear fist is cocked UP by his tail, clear of the far leg, and the far leg has a knee (sheet 1e: the fist lay on a leg that trailed as one straight bar).
  // (The sheet critic on strip 1k, 10:42Z: "the rear arm no longer than his body, never one straight line over two frames; legs with a knee, not hoses to the
  // frame's edge". The rear fist is 18 nearer his shoulder with the elbow thrown back; no shoe is further from the hip than 32 of the leg's 40 here.)
  // (The sheet critic on strip 1l, 11:24Z: on 9039 to 9044 "the rear leg is a straight rod with the shoe set square on it; give it a knee bent 30 degrees or
  // more. The front leg is not seen at all (only a shoe stuck under the body): draw it from body to shoe. The rear arm reads as a straight peg with a ball; I
  // see no elbow". So each is said as a limb from its own root: the rear arm 28 long of its 43 with the elbow down, the rear leg 33 of 40 with its knee
  // forward, the fore leg 29 long and seen under him, 43 degrees before the rear one.)
  const DRIVEN_AT = { ...DRIVEN, lean: -0.82, stretch: MOVES.airR.stretch }
  const DRIVEN_IN = { ...DRIVEN, lean: -0.82, hands: [[...limb(DRIVEN_AT, STAND.shoulders[0], 150, 23), 4], [76, 42, 12]] as [V3, V3], feet: [limb(DRIVEN_AT, STAND.hips[0], -135, 33), limb(DRIVEN_AT, STAND.hips[1], -92, 29)] as [V2, V2], bend: [[-0.2, -1], [0, 0]] as [V2, V2], knees: [1, 1] as V2, taut: 0 }
  strike(A.shield, 'airR', S1[0], S1[1], S1[2], 1, 2, DRIVEN_IN); lands(A.shield, 'punch', 1, 'far')
  // The sheet critic on sheets 1g and T24 (07:46Z): at 24 samples the card turned and travelled so far inside 9038 that the fist was lost in the smear, and 9039 and
  // 9040 were one picture. So the turn is all but done on 9037; 9038 is the contact's own picture 17 px short with the arm not yet out, so that the last frame is
  // travel along the blow alone, the black fist leading; on 9040 he presses in behind the fist (the body closer and shorter), on 9041 he is already coming off it.
  // The glove stays where it landed on all three (the hands are said in the figure's plane and do not follow the hip).
  // The boss's plate gives under the blow (its scratch 7: the forelegs' ends 9, 17 and 22 px past the fist's point on 9039, 9040 and 9041), so he goes in with it:
  // 8 px further on 9040 and 13 on 9041, the glove on the plate all the way (`GIVES`, px past the contact's place on each held frame).
  // The boss helper's commit 0b27b352 (the plate holds and rocks; its face goes 0.4 px a frame, MEASURED by it at 09:17Z): with 8 and 13 the glove stood 7 and
  // 12 px INSIDE the plate on 9040 and 9041 (strip 1j-a, my own reading). 1 and 2 px: the glove stays on the face; his body still presses in behind it.
  // PRESS: the frames after the contact that the fist stays on the plate; he is thrown on the next, the frame the boss's plate springs back.
  const PRESS = 5
  { const hold = keys.pop()!, hit = keys.pop()!; keys.pop(); const coil = keys[keys.length - 1]!, h = hit.p, up = h.hip[1] - DRIVEN.hip[1], GIVES = [0.5, 6.5, 12.5, 18.5, 24.5] as const
    // The second still at 24 samples (the sheet critic, 08:27Z): arm and fist were one dark smear on 9038. The fist travels 8 px inside 9038 now, the arm out
    // already, so that the glove's own shape leads; 9037 carries the rest of the way.
    keys.push({ f: A.shield - 2, e: 'line', p: { ...mixPose(coil.p, h, 0.5), lean: -0.55, x: h.x - 27, scale: FIGHT.scale } })
    keys.push({ f: A.shield - 1, e: 'line', p: { ...h, x: h.x - 8, stretch: h.stretch * 1.06 } })
    keys.push(hit)
    // (The Builder, 3:08 AM MT, cause before effect: "he stays ON the plate while it tips away and leaves on the frame it springs back." The sheet critic on
    // strip 1k, 10:42Z: with the plate giving 6.5 px in all "nothing yields ... He props himself on a wall"; asked with the boss helper: "the plate tips evenly
    // and further through 9041 to 9044 (a seen 8 to 10 px at 960 a frame, 30 or more in all) and he goes WITH it: lean growing each frame ... the rear arm bent
    // back at the elbow as a counterweight; no two of 9041 to 9044 alike in his body's slant." The boss helper's plate, px along the blow from its hit to the
    // plate's face, 10:48Z: 12.5, 13, 19, 25, 31, 37 on 9039 to 9044, then 9 and 1 on 9045 and 9046.)
    // So the fist rides the plate for SIX frames (`GIVES`, px past the contact's place on the five after the contact) and each is its own picture: on 9040 he
    // is crushed in behind the fist; from 9041 the plate goes and he goes with it, leaning 3 degrees further into it on every frame, the rear leg stretching
    // back as a strut (he is in the air, 90 px up: no foot reaches the floor) and the rear elbow swinging back and down as the counterweight.
    // (`up`: the contact's pose stands that much higher in the figure's plane than it is written, since he is in the air; every height below is written as
    // the pose is and lifted by it.)
    // (The sheet critic on strip 1l: "9039 to 9041 are one pose slid along. Let the lean grow from the first frame, 3 degrees or more a frame": 4 a frame.)
    // The rear arm swings back as the counterweight (5 degrees a frame, its elbow down); the rear leg stretches behind him but keeps its knee; the fore leg
    // trails under him.
    const press = (k: number, hip: V2, stretch: number): StandPose => {
      // (The sheet critic on sheet 1q-a, fault 6: "On 9044 his tip is hidden behind his own fist and the plate"; asked: "the fore fist beside the tip, not
      // over it". He drives DOWN under his fist from 9042: the tip is over the fist to 9041, crosses behind it on 9042 and is under it on 9043 and 9044.)
      const b = { hip: [hip[0], hip[1] + up] as V2, lean: [-0.89, -0.96, -1.117, -1.29, -1.345][k - 1]!, stretch: h.stretch * stretch }
      // (The sheet critic on strip 1o, 12:27Z: the rear arm "one pose on all six frames; both legs the same two hoses on all six. From the neck down a still
      // figure pushed along." The poses carried `taut` 1 from the blow, which pulls BOTH arms straight from shoulder to wrist (the acting helper, 12:48Z): 0
      // from the contact on, so the rear arm has its elbow; the striking arm is at full reach and stays straight. And the limbs MOVE over the six frames: the
      // rear arm is thrown out behind him as the counterweight, from cocked at his tail (23 long) to 30 of its 43 (longer and it read as a peg on strip 1n), its elbow opening; the
      // rear leg sweeps back 5 degrees a frame as the strut; the fore knee is drawn up and forward 8 a frame under him, shortening: the legs open like
      // shears. No two limbs come within 30 degrees of one line.)
      // (The wiring helper's suite on tonight's join, 2026-12-02 20:08Z: "leg, 9043: expected 25.375 to be greater than or equal to 26". MEASURED: the fore
      // leg of 9043 and 9044 was written 24.9 and 25.15 long and came to 26 only where the floor under the fore shoe is sunk 4.1 px (this branch's base); the
      // join's floor is sunk 1.6 px there. A leg is written to hold on ANY floor: 26.4 long on both frames, swung 2.4 and 3.4 degrees further forward so
      // that the sole is still drawn 0.3 px over a flat floor (longer straight down it lay under the slab). On the join's floor: 26.87 and 26.82.)
      // (The sheet critic on sheet 1r-c1, 20:44Z: "on 9043 and 9044 the fore shoe is not told from the dark at the leg's foot; the leg ends in a stump".
      // MEASURED: the blow's pose carries the fore toe pointed 0.5 radians DOWN, right for a leg trailing in the air on 9039; from 9042 the sole is down
      // and the pointed toe was drawn into the block under it. On sheet 1r-c2, 21:49Z: flat "not taken (a stump with a nib of about 8 px)"; TOE UP "TAKEN
      // AT DRAFT. It reads as a shoe set down heel first, plainest on 9044"; asked: "the toe's turn no more than 0.3 radians a frame from 9041 to 9044".
      // The toe on 9040 to 9044 as he took it: 0.5, 0.4, 0.25 down, then 0.2 and 0.35 up, which turns 0.45 radians in the one frame 9042 to 9043.
      // MENDED to his 0.3 a frame at most: 0.5, 0.35, 0.09 down, then 0.2 and 0.35 up (0.15, 0.26, 0.29 and 0.15 radians a frame).)
      return { ...h, ...b, x: h.x + GIVES[k - 1]!, hands: [[...limb(b, STAND.shoulders[0], 150 + 3.5 * k, 23 + 1.4 * k), 4], h.hands[1]], feet: [limb(b, STAND.hips[0], -135 - 5 * k, 33 + k), limb(b, STAND.hips[1], -92 + 8 * k + [0, 0, 0, 2.4, 3.4][k - 1]!, 29 - 0.45 * k - [0, 0, 0, 0.8, 0.35][k - 1]!)], bend: [[-0.3 - 0.1 * k, -1 + 0.1 * k], [0, 0]], pitch: [h.pitch[0], h.pitch[1] * [1, 0.7, 0.18, -0.4, -0.7][k - 1]!] }
    }
    keys.push({ f: A.shield + 1, e: 'line', p: press(1, [31, 28], 0.94) })
    keys.push({ ...hold, e: 'line', p: press(2, [33, 28], 0.92) })
    keys.push({ f: A.shield + 3, e: 'line', p: press(3, [32, 20], 0.96) })
    keys.push({ f: A.shield + 4, e: 'line', p: press(4, [29, 14.5], 1) })
    keys.push({ f: A.shield + PRESS, e: 'line', p: press(5, [28, 12], 1.03) }) }
  // BLOCK: the plate holds, and the block costs him too (the sheet critic): he is THROWN back off it, 18 px in the one frame after the hold and then slowing
  // (an even drift read as floating away), tipping back as he goes; his shoes lag behind the body and swing through under him, never nearer the hip than a
  // bent leg is long (a knot), until they trail toward the boss; the arm that struck stays before him and the rear arm goes back, neither over his back (the
  // critic on 9047: "one arm is a hoop over his back, and under him a black knot in which I find no shoe"). The foreleg spears the slab he stood over (43.4).
  // He is thrown back AND up at once and loses speed from 9043 on (the sheet critic on 1g: his centre went 18, 31, 20, 20, 17, 17, 16 px a frame at 960, an even
  // drift): 22 px west and 9 up in the one frame of the throw, then 6, 4 and under 3 px a frame west while he climbs 9, 8 and 6.
  // He turns over at ONE even speed from the throw to the knee's wind-up (about 12 degrees a frame): a turn that snaps is drawn double by the film's shutter
  // (seen on the strip of 9033 to 9047: 51 degrees in the one frame after 9044).
  // The arm comes back over the throw, the elbow leading and the fist last (the sheet critic on strip 1i: the punch snapped to a guard inside 9042): on 9045
  // the fist is still out at full reach with the elbow just broken, on 9047 the elbow is three parts bent, and the guard is up on 9049.
  // The throw starts slowly inside its own frame ('in': a quarter of the way at the half frame), so that 9044 is not drawn double (the critic on strip 1h).
  // (The sheet critic on strip 1k, 10:42Z: "THE THROW does not read as a throw: on 9046 and 9047 he stands taller with both fists up, a boxer hopping back into
  // his guard one frame after the plate hit him. On 9045 the fist and arm are knocked back first and the card tips back from the plate (tip away, tail still
  // near); on 9046, 9047 body and limbs trail toward the boss while he flies; no guard before 9049.")
  // 9045: the plate springs back 28 px and takes the fist with it: the fist is knocked back and DOWN off the plate, below the card's front edge (my own trial, 11:00Z: knocked back to the shoulder it stood black on the white card), and the card tips back about its
  // tail, which is still near. 9046 to 9048: he flies back first, west and up, both arms and both legs trailing toward the boss, the
  // card turning over at one even speed (22 degrees a frame from 9044 to 9049: a turn that snaps is drawn double). 9049: the arms begin to come in.
  // The tail goes 28 px of the page in the frame of the throw and 23, 21, 17 and 15 on the next four: thrown, then slowing.
  // (The sheet critic on strip 1l, 11:24Z: 9045 "is a cut, not a blow: he leans into the plate on 9044 and stands upright 71 px away on 9045, arms out left and
  // right like a scarecrow"; 9046 to 9050 "both arms lie side by side into one lump of fists", "no two limbs within 25 degrees of each other on any frame",
  // "one arm high, one low; one leg folded near a right angle at the knee, one long"; "the turn stops dead while he still travels".)
  // 9045, ONE picture (cut to, and held through its own frame): he is struck. The tip is thrown back past upright, the struck arm flung up, the rear arm
  // back, the legs left behind toward the boss. From 9046 he turns over backwards without a stop, 18, 16, 14, 13 and then 12 degrees a frame all the way
  // into the roll over the spear (43.4), and climbs as a thrown thing does: fast, then slower to the top of the roll on 9068.
  // `flung`: each limb is said by the way it points in his own plane (degrees: 0 toward the boss, 90 up, 180 away from it, -90 down) and how long it is
  // drawn (an arm at rest is 43 long, a leg 40: shorter and it bends), from its own shoulder or hip as the body is turned. The shoes hang from the legs.
  const flung = (lean: number, hip: V2, arms: [V2, V2], legs: [V2, V2], bend: [V2, V2], knees: V2 = [1, 1]): Partial<StandPose> => {
    const p = { hip, lean, stretch: 1 }
    const hands = arms.map(([a, r], i) => [...limb(p, STAND.shoulders[i]!, a, r), i === 0 ? 4 : 12]) as [V3, V3]
    const feet = legs.map(([a, r], i) => limb(p, STAND.hips[i]!, a, r)) as [V2, V2]
    return { hip, lean, hands, feet, bend, knees, toes: [1, 1], pitch: [-(legs[0][0] + 90) * DEG + FLUNG.toe, -(legs[1][0] + 90) * DEG + FLUNG.toe], taut: 0, strain: 0.3, stretch: 1 }
  }
  const T0 = A.shield + PRESS + 1
  sprung.set(A.shield, T0)
  // The struck arm is flung up on the frame he is struck and then LAGS: the fist stays about where it was on the page while the body leaves it (page x 702,
  // 705, 691), which also keeps the black fist under the boss's black gun barrel in the side lens on 9046 to 9048 instead of on it.
  // (The sheet critic on strip 1m, 12:08Z: "HE STOPS IN THE AIR": the middle of his white went 58, 40, 32, 23, 11, 5, 3, 1 px a frame and then stayed; "from
  // 9050 he hangs before the ruin and turns on the spot like a weather vane"; 9045: "the arm straight up reads as a hail or a salute", "the fist touches the
  // barrel"; 9048 to 9056: "one stiff pose turning, a cut-out on a pin"; asked: "an arc that rises 30 px and falls", the struck arm on 9045 "thrown back
  // behind him toward the boss as on 9047, not up", "on 9048 to 9056 each limb's angle to his body changes 6 to 10 degrees a frame, the long leg and the
  // struck fist trailing; no two frames the same pose".)
  // The cause of the hang, MEASURED in the keys: he was turned about the pivot by his tail while the pivot was lifted, so the rise of the pivot and the swing
  // of his middle cancelled. THE FLIGHT IS AN ARC and it is his MIDDLE that flies it: off the plate fast and slowing (`ARC.west`), up `ARC.rise` px of the
  // page and down again under one pull, onto his shoes `ARC.frames` frames after he was struck. He goes over backwards ONCE on the way: laid out and slow
  // while the limbs trail (12 degrees a frame, as the critic took it), faster as he draws in (27 at the most), opening for the floor. He lands in a skid
  // with dust at both shoes, his fore shoe where the cue sheet has him for 43.4, sinks, and LEAPS as the foreleg spears the slab he stood on (9068): one
  // thrown leap, at one speed over the floor, to the top of the knee's fall (44.1). No blow's frame or place moves.
  const mid = (lean: number): V2 => [-1.8 * Math.cos(lean) - 25.8 * Math.sin(lean), -1.8 * Math.sin(lean) + 25.8 * Math.cos(lean)]
  const HIPF: V2 = [0, 26]
  const turned = (v: V2, by: number): V2 => [v[0] * Math.cos(by) - v[1] * Math.sin(by), v[0] * Math.sin(by) + v[1] * Math.cos(by)]
  // A key of the flight: his middle at page x `c[0]`, `c[1]` px up; the limbs as `flung` says them.
  const fly = (f: number, c: V2, lean: number, arms: [V2, V2], legs: [V2, V2], bend: [V2, V2], e: Ease = 'line'): void => {
    const m = mid(lean)
    put(f, 'airR', c[0] - (HIPF[0] + m[0]) * FIGHT.scale, S1[1], c[1] - (HIPF[1] + m[1]) * FIGHT.scale, 1, e, flung(lean, HIPF, arms, legs, bend))
  }
  // (The sheet critic on sheet 1r-a, 14:51Z: "He turns a quarter turn in the frame of the blow ... 146 degrees on 9044, 50 on 9045 ... It reads as one picture
  // swapped for another"; asked: "The turn: at most 35 degrees on 9045, the most on 9046 with the throw (up to 45), then less each frame; no frame over 45".
  // He turns 35 degrees on the frame he is struck (34.96: the frame before stands at -77.06), 42 on the next and no more on any frame after, down to 13 a frame into the skid. Turning that fast so near
  // the boss, his tail and his struck fist came up before the muzzle of the long gun (its underside 183 px up, its end at page x 677): the arc is lower
  // (35 px over where he is struck: the critic on strip 1m asked "an arc that rises 30 px and falls") and he leaves a little faster.)
  const ARC = { frames: 18, rise: 35, west: [9.71, 48, 0.59], sink: 8 } as const
  const C0X = 27.4, C0Y = -13.4
  // His turn by frame from the frame he is struck (radians; the last is the skid he lands in, one whole turn on).
  const LEANS = [-42.1, 0, 36, 67, 94, 119, 142, 163, 183, 202, 220, 237, 253, 268, 282, 296, 309, 322].map((d) => d * DEG)
  // (The sheet critic on sheet 1q-a, 14:07Z: "Nothing of the machine touches him on the frame of the blow. His card stands some 60 px clear of the plate";
  // "He jumps 115 px in the one frame, more than his own length, then goes at 38. In motion a pop, then a float"; asked: "On 9045 the plate is on him: its
  // edge at his near barb or within 10 px of his card ... His middle at most 50 px from where it stood on 9044"; "The throw's fastest frame is 9046 (70 to
  // 90 px), then less on each frame". On 9045 his middle is 26 px west of 9044's and 22 up (48 px at 960), his near barb at the plate's face as the boss helper's spring
  // brings it (page x 782 to 787); he leaves at 53 px in the next frame and slows from there.)
  // (Sheet 1r-a again: with the turn held to 35 degrees his near edge, from the tip to the near barb, stands all but upright on 9045: the plate is on that
  // edge, its lower corner and the wheel under it at his near barb. His middle is 30 px above where it stood on 9044 and no further west.)
  const C0: V2 = [S1[0] + C0X + (38 + mid(LEANS[0]!)[0]) * FIGHT.scale, S1[2] + C0Y + (28 + mid(LEANS[0]!)[1]) * FIGHT.scale]
  // THE LANDING (the sheet critic on strips 1p: "a step off a kerb, not a landing from a throw"; asked: "On 9064 the knees bent and the body 10 px lower
  // than standing, on 9065 lower again, the dust at both shoes seen at 960. The push off as two frames of rise (about 30 then 47 px); no stretched body").
  // He comes down wide and low, the rear arm thrown up behind him and the fore arm out before him; sinks deeper the frame after, sliding back, the fore fist
  // by the floor; then two frames of rise: the legs straighten with the shoes still down, and he is off the floor on the second.
  // (The sheet critic on sheet 1q-b, 14:04Z: bend and sink taken at draft; "He is on the floor three frames ... it will read as a skip off the floor, not
  // as weight coming down"; "If four to six can be had with no blow moved, he stays down on the low pose that long with the fore fist bearing weight";
  // "9064 against 9065: the rear arm trails up on 9064 and comes down on 9065, 20 degrees apart or more". The flight is one frame shorter and he is down
  // FOUR frames, 9063 to 9066: lands, sinks, bears on the fore fist at his lowest, rises. The leap leaves the floor on 9067 as it did.)
  // (The camera helper, 14:49Z: through its lens for the landing his raised rear fist stood 0, 9 and 27 px from a pale stump on 9063 to 9065. The Builder,
  // 7:50 AM MT: "keep the landing place (478, 590) and every blow frame and place; on 9063 to 9065 keep the left fist inside his own outline on the
  // stump's side". The camera helper again, 15:43Z, on a rear fist held behind him at shoulder height: through its lens "it hangs to the left of his
  // white body under the stump's foot", 11, 10 and 28 px from the stump. The rear fist comes DOWN with him: knuckles on the floor between his tail and his
  // rear shoe on all three frames, 3 px clear of his card, the arm 23 degrees or more off the rear leg. He lands on three points and then on four.
  // The Builder, 8:53 AM MT: the ruling "means as the picture shows it through A9, not in page figures ... the rear fist within the left edge of his white
  // body in the picture". That lens stands south-west of him: the fist is planted 36 px of the page on the lens's side of his card (its third number).)
  // (The sheet critic on sheet 1r-b, round two, 17:07Z: the rear fist on the floor taken at draft; 9063 "the fore arm is a curled hook with a small fist at
  // shoulder height, like a handle"; asked: "thrown out and down, open, not curled at the shoulder"; 9066 "the rear arm is thrown straight out west, level
  // ... it reads as a punch at nothing, not as a push from the floor"; asked: "the rear arm leaves the floor bent, the fist no higher than his middle and
  // no further than 60 px west of his card at 960 on the south lens; it straightens only from 9067". LANDED: the fore fist out before him and low, the arm
  // 36 of its 43. RISING: the rear fist just off the floor, west of the rear leg and under the card's corner, the arm 30 of its 43.)
  // (The sheet critic on sheet 1r-b, round three, 18:05Z: 9063 the fore arm and 9066 the push off taken at draft; named: on 9063 "the fore fist and the fore
  // shoe are one dark knot"; asked: "the fore fist 30 px or more from the fore shoe at 960, or the fist before the shoe toward the lens, so they are two
  // shapes". The fore leg lies long and flat along the floor, so a low fist at the arm's reach is over the shin and the shoe from every lens to the south:
  // LANDED: the fore arm is thrown out LEVEL before him, the fist at the height of his shoulder, the arm 40 of its 43. MEASURED on draft frames with the
  // fist at [47, 30]: 23 px at 960 between fist and shoe from the south look lens, 35 through the camera's A9; 4 units higher for the 30.
  // His digest 426, by the Builder at 11:44 AM MT: "rings round his fists on 9065 at the review tier; the fists' move is yours". MEASURED on a draft frame
  // through A9: the rings are the open shutter's later samples of 9065, on the way to RISING (the fore fist goes 35 up in that one frame). The frame he
  // bears on his fists and the frame he pushes off are HELD whole: the change is on the cut between two frames, not inside one.
  // The sheet critic on sheet 1r-b5, 21:39Z, true frames through each frame's own lens: the fore hand OPEN on 9064 and 9065 not taken ("a wave or a
  // 'stop' hand and bears on nothing"); CLOSED "TAKEN AT DRAFT AS A STEP": "on 9065 a small fist low on a straight arm, on the floor beyond him: that
  // reads as a hand that bears". SUNK and BORNE: the fore hand at the arm's reach east of the card, 13 toward the lens, closing (0.7, then 1). MEASURED
  // by probe through that lens: the two fists 60 px apart at 960 on both frames. 9066 "taken at review: both fists up, large, a plain guard".)
  // The sheet critic on the clip, 5:31 PM MT (b) and (c): "9066 a pop (up 45 px in one frame)"; "the fore arm with an elbow, the fist on the floor within
  // one card's width of the card, no loop wider than the card". He is lowest on the frame after he lands and pushes up from there over three frames
  // (the fist still on the floor on the first of them); the fore fist bears `FIST_IN` east of his hip, not at the arm's reach.
  const FIST_IN = 33
  const LANDED: StandPose = S([-8, 15], -0.44, [[-16, 1, 24], [48, 34, 8]], [1, 0.4], [[-38, 0], [30, 0]], { strain: 0.8, stretch: 0.93 })
  const SUNK: StandPose = S([-10, 11.9], -0.56, [[-19, 1, 24], [FIST_IN, 4, 15]], [1, 0.7], [[-38, 0], [30, 0]], { strain: 1, stretch: 0.86 })
  const BORNE: StandPose = S([-8, 20.6], -0.54, [[-16, 1, 24], [FIST_IN, 1, 15]], [1, 1], [[-38, 0], [30, 0]], { strain: 1, stretch: 0.9 })
  const RISING: StandPose = S([-2, 29.6], -0.48, [[-32, 47, 0], [28, 43, 8]], [1, 1], [[-10, 3], [17, 0]], { strain: 0.8 })
  const OFF = 13
  const floorMid = (LANDED.hip[1] + mid(LANDED.lean)[1]) * FIGHT.scale
  // One pull for the whole arc: up `rise` and down to the floor in `frames`.
  const fall = C0[1] - floorMid, pull = (fall + 2 * ARC.rise + Math.sqrt((fall + 2 * ARC.rise) ** 2 - fall ** 2)) / (ARC.frames ** 2 / 2), toss = pull * ARC.frames / 2 - fall / ARC.frames
  const middle = (n: number): V2 => {
    let x = C0[0]
    for (let k = 1; k <= n; k++) x -= ARC.west[0] + ARC.west[1] * ARC.west[2] ** (k - 1)
    return [x, C0[1] + toss * n - pull * n * n / 2]
  }
  // The limbs, each said from his own long axis (degrees) with its length: rear arm, struck arm, rear leg, fore leg. From 9048 they LAG: the body turns 12
  // degrees a frame and each limb gives up 7 to 9.5 of them, the struck fist and the long leg most; from 9056 they are drawn in; from 9061 they open for the floor.
  type Four = [V2, V2, V2, V2]
  const at3 = LEANS[3]! / DEG
  // (The sheet critic on strips 1p, 12:58Z: on 9050 and 9052 the fist stood at the muzzle of the boss's gun, "arm and barrel one black line"; "move the
  // struck arm 20 degrees off the gun's line". The gun is level: the struck arm stands 52 degrees above level on 9048 and climbs from there.)
  // (My draw of 13:12Z, join cec99563: with the arm up, the trailing SHOE stood at the muzzle on 9050 and 9052, leg and barrel in one line. Both legs
  // trail down toward the boss, 30 degrees or more under the level, and keep that slant on the page while the card turns.)
  // The rear arm hangs straight down behind them, 30 degrees clear of the rear leg.
  // (The sheet critic on sheet 1q-a: STAYS FORBIDDEN "the fist on the barrel". MEASURED on my draw of 14:03Z: the barrel's underside is 183 px up and its
  // muzzle ends at page x 677. The struck fist stays where the blow left it on the page, UNDER the barrel, while the body leaves it: the arm is drawn out
  // to its length and then dragged after him, 30 degrees under the level. Both legs and the rear arm hang under him in a fan, 28 degrees apart or more.)
  const LAG: Four = [[238 - at3, 34], [-30 - at3, 36], [-90 - at3, 28], [-58 - at3, 38]]
  // Each limb gives up 7.2 degrees a frame to the turn of his body from 9048 to 9056 (the body turns 27 down to 17).
  const DRIFT = [-7.2, -7.2, -7.2, -7.2] as const
  // The struck arm's length, 9048 to 9056: the fist is kept off his own card as the card turns under it (never a fist over the card).
  const REACH = [40, 39, 38, 38, 40, 42, 42, 41, 40] as const
  const lagged = (n: number): Four => LAG.map(([a, r], i) => [a + DRIFT[i]! * (n - 3), i === 1 ? REACH[n - 3]! : r + (i === 0 ? -(n - 3) / 8 : 0)]) as Four
  const HELD: [number, Four][] = [[11, lagged(11)], [12, [[136.7, 28.5], [-57, 34], [-177.3, 25], [-126.3, 31]]], [13, [[160, 24], [10, 24], [-140, 22], [-70, 24]]], [15, [[166, 24], [4, 25], [-134, 24], [-74, 26]]], [16, [[182.5, 25.5], [0, 22.5], [-105, 21], [-52.5, 24]]], [17, [[199, 27], [-4, 20], [-76, 18], [-31, 17]]]]
  // (My own floor test, 2026-12-02 18:55Z, MEASURED: on 9062, the frame before he lands, the fore sole was 6.6 px of the page UNDER the slab it comes down
  // on. The fore leg is drawn up 5 further on that frame, 17 long, the sole 0.4 px over the slab; 9061 is held as it was by its own row.)
  const limbsOn = (n: number): Four => {
    if (n <= 11) return lagged(n)
    const j = HELD.findIndex(([m]) => m >= n), [m0, a] = HELD[j - 1]!, [m1, b] = HELD[j]!, k = (n - m0) / (m1 - m0)
    return a.map(([d, r], i) => [d + (b[i]![0] - d) * k, r + (b[i]![1] - r) * k]) as Four
  }
  const ELBOWS: [V2, V2] = [turned([1, -0.4], -LEANS[3]!), turned([0.7, 0.7], -LEANS[3]!)]
  //                         rear arm   struck arm  rear leg    fore leg    elbows
  // 9045, ONE picture: struck. The struck arm is thrown back behind him toward the boss (as on 9047, not up), the rear arm down behind him.
  // (The sheet critic on strips 1p: 9045 "does not read as the frame he is struck. He stands upright with the fore arm out level to the machine: the picture
  // of a punch landing"; asked: "his body leaning away from it by 15 degrees or more on 9045 and 9046". He leans 20 degrees further away on 9045 than he
  // did; the struck arm is no longer a straight arm out level: it is 30 long of its 43, its elbow sagging, the fist just off the plate.)
  // (The sheet critic on sheet 1r-a: "9045: the folded fist stands clenched at the plate's edge at the height it had on 9044. It reads as his fist still on
  // the plate"; asked: "not up past his tip (it reads as a cheer) and not held at the plate. The fist knocked off the plate ... lower than on 9044 ... clear
  // of the plate's edge, the elbow leading, the forearm across his own lower barb. From 9046 dragged after him as now, the fist lower each frame".)
  // MEASURED on the draw of 1r-a: under his near barb there is no room for a fist between his own tail, the plate and the wheel under the plate (22 px of
  // the page; the fist is 25 across), and over his card a fist is forbidden. 9045: the struck arm is knocked BACK ACROSS him: the elbow leads, down by the
  // end of his tail on the plate's side, the forearm lies across his tail and the fist ends under his far barb, 36 px of the page clear of the plate. The
  // rear arm, the rear leg and the planted fore shoe stay about where 9044 had them: one picture going on, not a second one. 9046, 9047: the struck arm is
  // drawn out and dragged after him, the fist lower than on 9045; both legs and the rear arm come round under him into the fan of 9048, 26 degrees apart
  // or more.
  // (The sheet critic on sheet 1r-a, round two, 16:54Z: taken at draft; "9045 whole at 960 reads as a stance ... the rear fist up at the height of his tip on
  // an upright cocked arm ... Nothing on him is loose"; asked: "the rear arm flung, not cocked: the rear fist at least 20 px under the height of his tip at
  // 960, the elbow open past 120 degrees". The rear arm is thrown out behind him, 39 of its 43, 14 degrees lower; the rear leg 3 degrees lower to keep off it.)
  // (My own tests on the local commit of these lines, 2026-12-02 18:55Z, MEASURED: on 9045 the planted fore sole lay 2.5 px of the page under the sunk slab
  // it stands on, and the rear arm and the rear leg were 22.7 degrees apart from their own roots where the critic's rule on strip 1l is 25. The fore leg is
  // 29 long, not 31 (the sole 0.5 px over the slab, where 9044 has it); the rear leg lies 2 degrees further from the rear arm (24.7 and 26.3 to its two
  // neighbours). On 9046 the rear leg is 29.9, not 30: folded to 29 or less from its own hip joint.)
  // (The same suite, the claim behind the first: on 9046 the rear leg written 29.9 was 28.93 on this branch's sunk floor and 29.53 on the join's, where a
  // folded leg is 29 or less. It is written 28.5: folded on any floor (28.13 on the join's).)
  fly(T0, C0, LEANS[0]!, [[162, 39], [-147, 36.5]], [[-171, 34], [-95, 29]], [[0.3, -1], [0.45, -0.9]], 'hold')
  // THE SMEAR OF THE THROW (9046 to 9062). As committed before, the open shutter mixed each frame's pose toward the next: at a turn of about 42 degrees a
  // frame the card was drawn as a fan. (The sheet critic on the clip of 9040 to 9066, every frame at review, December 3 00:31Z: way (c), the pose held and
  // his place running half as far inside the frame, with the landing held whole, "TAKEN AT REVIEW AS A STEP"; MEASURED by him: one body on every frame, the
  // turn one way on every frame, his place never back, "no flicker between".) Each key of the flight carries the SAME pose at the NEXT frame's middle (`c`):
  // inside a frame he does not turn, and his place runs on SMEAR of the way there. At whole frames nothing changes: every pose and place is as it was.
  const carried = (n: number, fly1: (at: V2) => void): void => { fly1(middle(n + 1)); const c = keys.pop()!.p; fly1(middle(n)); keys[keys.length - 1]!.c = c }
  carried(1, (at) => fly(T0 + 1, at, LEANS[1]!, [[190, 30], [-67, 35]], [[-135, 28.5], [-93, 36]], [[0.6, -1], [0.5, -0.8]], 'hold'))
  carried(2, (at) => fly(T0 + 2, at, LEANS[2]!, [[215, 32], [-60, 41]], [[-112, 28], [-86, 38]], [[0.8, -0.6], [0.8, 0.2]]))
  for (let n = 3; n < ARC.frames; n++) {
    const at = LEANS[n]! / DEG, L = limbsOn(n)
    carried(n, (to) => fly(T0 + n, to, LEANS[n]!, [[L[0][0] + at, L[0][1]], [L[1][0] + at, L[1][1]]], [[L[2][0] + at, L[2][1]], [L[3][0] + at, L[3][1]]], [turned(ELBOWS[0], LEANS[n]!), turned(ELBOWS[1], LEANS[n]!)]))
  }
  // One whole turn is taken off the last key of the flight (the same picture), so that the skid is reached the short way.
  // (This second key of 9062 carries no `c`: inside that one frame he opens toward the landing as before, and so he was drawn on the clip the critic took.)
  { const k = keys[keys.length - 1]!; keys.push({ f: k.f, e: 'hold', p: { ...k.p, lean: k.p.lean - TURN, pitch: [k.p.pitch![0] + TURN, k.p.pitch![1] + TURN] } }) }
  // He lands on both shoes, going backwards, low and forward against the slide, the fore fist down by the floor: dust at both shoes. He sinks for one
  // frame and is off the floor the frame after: 60 px up or more when the foreleg spears the slab (9068).
  const TL = T0 + ARC.frames, xL = middle(ARC.frames)[0] - (LANDED.hip[0] + mid(LANDED.lean)[0]) * FIGHT.scale
  put(TL, LANDED, xL, S1[1], 0, 1, 'line')
  keys[keys.length - 1]!.c = keys[keys.length - 1]!.p // the landing is held whole across the shutter (the critic's yes and the Builder's)
  stomps.push(TL); stomps.push(TL + 1); thuds.add(TL); thuds.add(TL + 1); plough(TL, TL + 1)
  put(TL + 1, SUNK, xL - ARC.sink, S1[1], 0, 1, 'line')
  keys[keys.length - 1]!.c = keys[keys.length - 1]!.p // and the frame he sinks
  put(TL + 2, BORNE, xL - ARC.sink - 3, S1[1], 0, 1, 'line')
  put(TL + 3, RISING, xL - ARC.sink - 3, S1[1], 0, 1, 'hold')
  // 44.1: he comes down with a knee into the joint of the planted leg. Where that joint is on the page is said to the boss helper (the call's `at`).
  // MEASURED by the boss helper (December 2, 03:51Z): with the boss at (960, 548), nose west, standing, the south foreleg's knee is at (794, 706), 163 px up.
  // Seen from the south the foreleg's own plate stood over his lower body and over the contact (strips 2a and the trial of a south-west lens, 09:07Z): he comes
  // down 44 px SOUTH of the joint's own line, before the plate as the film's lens sees it, and his knee lands on the joint's wheel as that lens draws it.
  // The figure's plane leans back from the lens (its top is 0.64 px further north for each px of height), so with 44 px his head and shoulders still stood
  // inside the joint's housing on 9100 (strip 2b, my own reading): 60 px.
  const JOINT: V3 = [794, 706 + 60, 163]
  const K1 = feetOn(JOINT, reach('knee', 1, 'kick', 'knee'))
  // THE LEAP off the speared slab (43.4 to 44.1): one pull again, from the floor on 9065 over a top on 9083 down to where the knee's fall begins on 9092,
  // and one speed over the floor all the way (a thrown thing keeps it). He goes up long, one arm high, and draws the knee up over the top.
  // Going up: the body long, the fore fist high and the rear fist back by his tail, the fore leg long under him and the rear leg folded. Over the top: the
  // fore knee drawn up, the rear leg trailing, the fists apart (no two limbs along one line).
  const LEAPT: StandPose = S([3, 33], -0.46, [[-34, 36, 4], [28, 76, 10]], [1, 1], [[-26, 18], [16, 15]], { pitch: [1.2, 1.1], stretch: 1.1, strain: 1, taut: 1 })
  const KNEE_UP: StandPose = S([0, 30], 0.12, [[-36, 38, 6], [20, 64, 9]], [1, 1], [[-32, 6], [14, 18]], { pitch: [1.0, 0.5], strain: 0.6 })
  const cocked = { hip: [2, 31] as V2, lean: 0.16, stretch: 1 }
  const KNEE_COCKED: StandPose = S(cocked.hip, cocked.lean, [[...limb(cocked, STAND.shoulders[0], 166, 26), 6], [...limb(cocked, STAND.shoulders[1], 104, 24), 9]], [1, 1], [[-36, 12], [20, 22]], { pitch: [1.1, 0.4], strain: 0.8 })
  {
    // He is off the floor on `from`, `OFF` px up, and is thrown from there: the top `up` frames on, down to the knee's fall on `to`.
    const from = TL + 4, to = A.knee - 5, up = 16, end = K1[2] + 34, g = 2 * (end - OFF) / (up ** 2 - (to - from - up) ** 2), top = OFF + g * up ** 2 / 2
    const x0 = xL - ARC.sink - 3
    for (let f = from; f < to; f += f < A.spear ? 1 : 2) {
      const k = (f - from + 1) / (to - from + 1), draw = Math.min(1, (f - from) / 13), cock = Math.max(0, (f - from - 13) / (to - from - 13))
      put(f, (cock > 0 ? { ...KNEE_UP, ...mixPose(KNEE_UP, KNEE_COCKED, cock) } : { ...LEAPT, ...mixPose(LEAPT, KNEE_UP, draw) }) as StandPose, x0 + (K1[0] - 62 - x0) * k, S1[1] + (K1[1] - S1[1]) * k, top - g * (f - from - up) ** 2 / 2, 1, f === from ? 'hold' : 'line')
    }
  }
  put(A.knee - 5, KNEE_COCKED, K1[0] - 62, K1[1], K1[2] + 34, 1, 'line')
  // The lifted knee is seen before it lands (the critic, (a): clear of the boss by 20 px or more at 960 on 9095 and 9096): the knee is up and leading from
  // 9095 on, 46 and then 24 px short of the joint, and the last frame is travel along the blow alone.
  // The arms of the knee (the critic on strip 2e-a, (e): "the rear arm no longer than his body"; on strip 1l: no two limbs within 25 degrees of each other,
  // fists never over the card): the rear arm straight back and level (28 of its 43, an elbow), the near arm thrown UP against the sky off the card's front
  // edge. They were both behind the hip, one over the card and one in a line with the stretched leg.
  const kneeArms = (lean: number, hip: V2, rear: V2 = [180, 28], near: V2 = [95, 26]): [V3, V3] => {
    const b = { hip, lean, stretch: 1 }
    return [[...limb(b, STAND.shoulders[0], rear[0], rear[1]), 5], [...limb(b, STAND.shoulders[1], near[0], near[1]), 9]] as [V3, V3]
  }
  put(A.knee - 2, 'knee', K1[0] - 46, K1[1], K1[2] + 16, 1, 'line', { lean: 0.2, hands: kneeArms(0.2, [8, 32], [168, 26], [110, 24]) })
  put(A.knee - 1, 'knee', K1[0] - 24, K1[1], K1[2] + 7, 1, 'line', { lean: 0.32, hands: kneeArms(0.32, [8, 32], [174, 27], [102, 25]) })
  force = 0.7
  strike(A.knee, 'knee', K1[0], K1[1], K1[2], 1, 2, { hands: kneeArms(0.42, [8, 32]) }); lands(A.knee, 'kick', 1, 'knee')
  // The held contact is three pictures, as the straight right's is (strip 2b: 9097, 9098 and 9099 were one): on 9098 his weight comes down behind the knee
  // (the body closer and more upright, the rear fist thrown further back, the far leg trailing higher); on 9099 the joint gives and he rides it 5 px.
  { const hold = keys.pop()!, h = keys[keys.length - 1]!.p, up = h.feet[1][1] - 5
    const hipA: V2 = [h.hip[0] + 4, h.hip[1] - 2], hipB: V2 = [h.hip[0] + 2, h.hip[1] + 1]
    keys.push({ f: A.knee + 1, e: 'line', p: { ...h, x: h.x + 3, hip: hipA, lean: h.lean - 0.1, stretch: h.stretch * 0.95, hands: kneeArms(h.lean - 0.1, hipA, [178, 32], [84, 28]), feet: [[-37, 16 + up], h.feet[1]] } })
    keys.push({ ...hold, e: 'line', p: { ...h, x: h.x + 5, hip: hipB, lean: h.lean - 0.03, hands: kneeArms(h.lean - 0.03, hipB, [183, 30], [90, 27]), feet: [[-38.5, 14.5 + up], h.feet[1]] } }) }
  // He leaves the boss on 9100 (the critic, (e): "he leaves the boss by 9100 or the hold has a cause"): off the knee, back and up, opening as he goes.
  put(A.knee + 3, 'knee', K1[0] - 7, K1[1], K1[2] + 8, 1, 'in', { lean: 0.5, hands: kneeArms(0.5, [8, 32], [170, 30], [112, 30]) })
  put(A.knee + 7, 'kneeWind', K1[0] - 26, K1[1], K1[2] + 26, 1, 'line', { lean: 0.3 })
  // OVER: the boss drops onto its front corner and its helm comes down to the floor before him. Four fists on the sixteenths (44.2), where the boss helper
  // measured the helm as it lies (04:19Z and 04:46Z; each blow rocks it 6 px east): the nose, the south cheek twice from a deep lunge, then he hops and
  // brings a hammer down on the crown.
  const HELM: readonly V3[] = [[782, 572, 40], [794, 608, 34], [796, 611, 37], [810, 589, 97], [816, 589, 80]]
  { const [x, y, z] = feetOn(HELM[0]!, reach('lowR', 1, 'punch'))
    put(A.knee + 12, 'tuck', (K1[0] + x) / 2 + 14, (K1[1] + y) / 2, 104, 1, 'out')
    put(A.four[0] - 6, 'windR', x - 12, y, z, 1, 'in', { hip: [-6, 17], hands: [[26, 30, 10], [-28, 27, 6]], feet: [[-34, 0], [14, 0]] }) }
  force = 0.35
  const four = flurry(A.four.slice(0, 3), (n, _f, r) => feetOn(HELM[n]!, r), 1, ['lowR', 'lowHookL', 'lowHookR'], false, null, false, [], true)!
  // The fourth: he comes up off the lunge with the fist going up (a hop that is seen, three frames), and the hammer comes down on the crown.
  { const [x, y, z] = feetOn(HELM[3]!, reach('hamDown', 1, 'punch', 'low')), c = A.four[3]!
    put(c - 4, 'hamUp', four.x + (x - four.x) * 0.6, four.y + (y - four.y) * 0.6, z * 0.8, 1, 'out', { hands: [[-20, 42, 6], [16, 60, 2]] })
    put(c - 2, 'hamUp', x, y, z + 12, 1, 'line')
    put(c, 'hamDown', x, y, z, 1, 'in'); lands(c, 'punch', 1, 'low') }
  // 44.3: and a spin kick on the side of the crown. BACK: the boss slides 115 px east where it lies.
  { const [x, y, z] = feetOn(HELM[4]!, reach('spinKick', 1, 'kick')) // One whole turn, even, from the last fist to the shoe (the lead, 9:25 PM: a spin may be fast if it reads as one body turning): it was half a turn in one frame.
    put(A.spin - 3, 'kickWind', x - 16, y, z + 6, 1, 'line', {}, -0.575); put(A.spin - 2, 'kickWind', x - 11, y, z + 4, 1, 'line', {}, -0.683); void four
    force = 0.8
    strike(A.spin, 'spinKick', x, y, z, 1, 3, {}, -1); unwind(1); lands(A.spin, 'kick', 1)
    // He lands and goes after it; the wing takes him square on the way in (44.4).
    put(A.spin + 10, 'crouch', x + 6, y + 4, 0, 1, 'in')
    const W: V2 = [bossAt(A.swat).x - 150, bossAt(A.swat).y + 26]
    run(A.spin + 13, A.swat - 2, [x + 14, y + 4], [W[0] - 10, W[1]], 1, 4)
    // a-BACK: thrown 440 px west. He does not go down: both shoes plough a furrow and bite (45.1).
    put(A.swat, 'rag', W[0], W[1], 6, 1, 'line', { lean: 0.62, hip: [-6, 27] })
    put(A.swat + 5, 'rag', W[0] - 110, W[1] - 4, 22, 1, 'line', { lean: 0.5 })
    // The skid (the sheet critic on sheet A-film2): he leans 37 degrees against the slide, toward the boss, low, one hand trailing at the floor; both shoes
    // plough and throw sparks all the way (`plough`), and the trail is still on the floor when he has stopped.
    put(A.swat + 10, 'skid', W[0] - 215, W[1] - 8, 0, 1, 'line', { lean: -0.58, hip: [-8, 15] })
    put(A.stop, 'skid', W[0] - 440, W[1] - 14, 0, 1, 'out', { hip: [-6, 13], lean: -0.66, feet: [[-38, 0], [30, 0]] })
    plough(A.swat + 10, A.stop)
    held(4)
    // 45.2: the music thins. He stands up out of the skid, opens one hand before him and shuts it (45.3). Nothing else moves.
    const Q: V2 = [W[0] - 440, W[1] - 14]
    put(A.thin - 4, 'guard', Q[0], Q[1], 0, 1, 'smooth', { hip: [0, 28], lean: -0.06, hands: [[-30, 26, 5], [24, 34, 9]], grip: [1, 1], feet: [[-18, 0], [16, 0]] })
    put(A.thin + 12, 'hand', Q[0], Q[1], 0, 1, 'smooth')
    held(A.shut - 3 - (A.thin + 12))
    put(A.shut, 'hand', Q[0], Q[1], 0, 1, 'in', { grip: [0.3, 1], strain: 0.7 })
    held(A.pick - 10 - A.shut)
    // 45.4, the pickup: both go at once.
    put(A.pick - 2, 'crouch', Q[0] - 6, Q[1], 0, 1, 'smooth', { hip: [-6, 13], lean: 0.32 })
    put(A.pick + 4, 'fly', Q[0] + 16, Q[1], 26, 1, 'in')
  }

  // ---- Phrase B, bars 46 to 49: "The exchange". Blow, block, strike, block: neither gives until the uppercut gets through (48.1).
  // A point of the boss's limbs is said from its middle (page px east, south, up): the forelegs, the ducked crown and the barrel are where its answers put them.
  const off = (f: number, east: number, south: number, up: number): V3 => { const b = bossAt(f); return [b.x + east, b.y + south, up] }
  const B = { clash: F('46.1'), jab: F('46.2'), stab: F('46.2+'), hook: F('46.3'), stamps: [F('46.4'), F('46.4e'), F('46.4+'), F('46.4a')], back: F('47.1'), low: F('47.1a'), front: F('47.2+'), swat: F('47.3'), palm: F('47.4'), upper: F('48.1'), drop: F('48.3'), bat: F('48.4'), plough: F('49.1'), flip: F('49.2'), rings: F('49.3') } as const
  // 46.1: they meet. His right on the foreleg that comes for him; neither gives.
  // An overhand right: the fist comes over and down on the foreleg, the body thrown after it, the other arm flung back (no other blow of the fight is thrown so).
  const OVERHAND: Partial<StandPose> = { hip: [12, 33], lean: -0.78, hands: [[-46, 62, 4], [66, 22, 12]], feet: [[-46, 22], [-14, 0]], pitch: [1.1, 0.4] }
  { const [x, y, z] = feetOn(off(B.clash, -205, 52, 112), reach('airR', 1, 'punch', 'far', OVERHAND))
    put(B.clash - 6, 'windR', x - 60, y, z + 4, 1, 'line', { feet: [[-40, 10], [-20, 4]], pitch: [0.9, 0.5] })
    force = 0.7
    strike(B.clash, 'airR', x, y, z, 1, 4, OVERHAND); lands(B.clash, 'punch', 1)
    put(B.clash + 12, 'guard', x - 16, y, 0, 1, 'out') }
  // 46.2: a jab, parried by a foreleg. 46.2+: it stabs, and the back of his open hand turns the point aside. 46.3: a leaping hook that skids off the ducked crown.
  // The jab: upright and short, the right fist kept up at the chin.
  const JAB: Partial<StandPose> = { hip: [2, 28], lean: -0.12, hands: [[66, 45, 12], [8, 50, 8]], feet: [[-20, 0], [16, 0]], stretch: 1 }
  { const [x, y, z] = feetOn(off(B.jab, -200, 50, 68), reach('punchL', 1, 'punch', 'far', JAB))
    put(B.jab - 4, 'windL', x - 8, y, z, 1, 'smooth')
    force = 0.3
    strike(B.jab, 'punchL', x, y, z, 1, 2, JAB); lands(B.jab, 'punch', 1)
    const [bx, by, bz] = feetOn(off(B.stab, -252, 46, 36), reach('batR', 1, 'parry'))
    put(B.stab - 5, 'guard', (x + bx) / 2 - 6, by, 0, 1, 'out', { lean: 0.1 })
    strike(B.stab, 'batR', bx, by, bz, 1, 2); lands(B.stab, 'parry', 1, 'far')
    // The hook: a leaping left, swung wide and level with both knees drawn up under him (the cheek's hooks of 44.2 are thrown with the legs trailing).
    const HOOK: Partial<StandPose> = { hip: [2, 30], lean: -0.12, hands: [[52, 66, 14], [-30, 30, 4]], feet: [[-18, 20], [8, 24]], pitch: [0.3, 0.8] }
    // The boss answers this one with its brow (it ducks its helm into the blow and is snapped back): the fist goes to the ducked brow as its helper states it, 170 ahead of its middle, 20 to its right, 167 up.
    const [hx, hy, hz] = feetOn(seat(B.hook, 170, -20, 167, 'brow'), reach('hookL', 1, 'punch', 'far', HOOK))
    put(B.hook - 6, 'windL', bx + 20, hy, hz * 0.5, 1, 'out', { feet: [[-34, 6], [-10, 0]], pitch: [0.7, 0.3] })
    force = 0.5
    strike(B.hook, 'hookL', hx, hy, hz, 1, 3, HOOK); lands(B.hook, 'punch', 1)
    // 46.4 to 46.4a: IT STRIKES AT HIM FOUR TIMES ON THE SIXTEENTHS, AND HE ANSWERS FOUR UNLIKE WAYS. As committed before he hopped back 34 px four times,
    // one picture four times. (The sheet critic, December 2 5:13 PM MT: "he moves on each of the four, 40 px or more at 960 between gather (9408, 9415,
    // 9422, 9429) and contact (9411, 9418, 9425, 9432), no two moves alike (a hop back, a duck, a side step, a slide under)"; "one of the four is met and not
    // dodged: the foot stops on his gloves and he is driven back 20 px or more". The owner, note 013: "people getting knocked around ... blocking it".)
    // The boss helper aims each of the first three at his place four frames before it lands and reads the fourth from his gloves: so he stands still on
    // the fourth frame before each and starts on the third. The stab (46.4): a HOP BACK onto a skid. The hook (46.4e), swept level: a SLIDE on his knees
    // under it, toward the machine. Both forelegs (46.4+): a BACK HANDSPRING over one hand, away from it, upside down as they land. The drop (46.4a): MET on
    // crossed gloves over his head, his knees give, and it drives him back on his shoes; he heaves it off and comes in with the backfist of 47.1, whose
    // frame and place are as they were.
    let px = hx - 14, py = hy + 4
    put(B.hook + 12, 'crouch', px, py, 0, 1, 'in')
    put(B.stamps[0] - 8, 'guard', px, py, 0, 1, 'smooth')
    const [kx, ky, kz] = feetOn(off(B.back, -215, 50, 75), reach('backhand', 1, 'punch'))
    const DODGE = { hop: 96, skid: 10, slide: 150, on: 4, spring: [52, 100, 126, 148, 166, 178], driven: [28, 46] } as const
    const sy = (f: number): number => bossAt(f).y + 44
    { // The stab: a hop back.
      const f = B.stamps[0], y = sy(f)
      put(f - 3, 'crouch', px, py, 0, 1, 'smooth', { lean: 0.1, hip: [-4, 19] })
      put(f - 2, 'guard', px - 36, (py * 2 + y) / 3, 16, 1, 'line', { lean: 0.3, hip: [-4, 27], hands: [[-30, 36, 6], [28, 52, 10]], feet: [[-30, 8], [12, 14]], pitch: [0.5, 0.9] })
      put(f - 1, 'guard', px - 70, (py + y * 2) / 3, 18, 1, 'line', { lean: 0.2, hip: [-5, 26], hands: [[-34, 30, 6], [24, 46, 10]], feet: [[-36, 4], [8, 12]], pitch: [0.2, 0.7] })
      put(f, 'skid', px - DODGE.hop, y, 0, 1, 'line', { hip: [-6, 16] })
      put(f + 1, 'skid', px - DODGE.hop - DODGE.skid, y, 0, 1, 'line')
      plough(f, f + 1)
      px -= DODGE.hop + DODGE.skid; py = y
      put(f + 3, 'guard', px, py, 0, 1, 'out') }
    { // The hook: a slide under it on his knees, leant back, one hand trailing on the floor.
      const f = B.stamps[1], y = sy(f), ARMS: [V3, V3] = [[-48, 3, 4], [-12, 28, 6]]
      put(f - 3, 'crouch', px, py, 0, 1, 'smooth', { lean: 0.06, hip: [-2, 18] })
      put(f - 2, 'slide', px + 52, (py + y) / 2, 0, 1, 'line', { lean: 0.4, hip: [-2, 16], hands: [[-26, 22, 4], [-4, 34, 6]] })
      put(f - 1, 'slide', px + 104, y, 0, 1, 'line', { lean: 0.9, hip: [-6, 12], hands: ARMS, grip: [0, 1] })
      put(f, 'slide', px + DODGE.slide, y, 0, 1, 'line', { lean: 1.05, hip: [-6, 11], hands: ARMS, grip: [0, 1] })
      put(f + 1, 'slide', px + DODGE.slide + 8, y, 0, 1, 'line', { lean: 0.9, hip: [-5, 12], hands: [[-40, 4, 4], [-8, 28, 6]], grip: [0, 1] })
      plough(f - 1, f + 1)
      px += DODGE.slide + DODGE.on; py = y
      put(f + 2, 'kneel', px, py, 0, 1, 'line', { lean: 0.38 })
      put(f + 3, 'crouch', px, py, 0, 1, 'line', { lean: 0.05, hip: [-3, 18] }) }
    { // Both forelegs: a back handspring. Each frame of it is one picture (`c`, as in the throw of 43.3): he does not turn while the shutter is open.
      const f = B.stamps[2], y = sy(f), x0 = px, W = DODGE.spring
      const air = (g: number, at: V2, to: V2, lean: number, arms: [V2, V2], legs: [V2, V2]): void => {
        const one = (m: V2): void => { const q = mid(lean); put(g, 'airR', m[0] - (HIPF[0] + q[0]) * FIGHT.scale, y, m[1] - (HIPF[1] + q[1]) * FIGHT.scale, 1, 'line', flung(lean, HIPF, arms, legs, [turned(ELBOWS[0], lean), turned(ELBOWS[1], lean)])) }
        one(to); const c = keys.pop()!.p; one(at); keys[keys.length - 1]!.c = c
      }
      const M: V2[] = [[x0 - W[0], 74], [x0 - W[1], 64], [x0 - W[2], 60], [x0 - W[3], 60], [x0 - W[4], 60]]
      put(f - 3, 'crouch', px, py, 0, 1, 'line', { lean: 0.2, hip: [-4, 17], hands: [[20, 40, 8], [30, 30, 10]] })
      air(f - 2, M[0]!, M[1]!, 1.0, [[170, 40], [135, 42]], [[-112, 28], [-78, 30]])
      air(f - 1, M[1]!, M[2]!, 2.1, [[-160, 41], [172, 38]], [[75, 36], [110, 40]])
      air(f, M[2]!, M[3]!, Math.PI, [[-92, 42.5], [172, 36]], [[62, 36], [118, 40]])
      air(f + 1, M[3]!, M[4]!, 4.2, [[-50, 38], [-80, 30]], [[160, 34], [-165, 40]])
      air(f + 2, M[4]!, M[4]!, 5.3, [[-5, 40], [-35, 36]], [[-120, 34], [-155, 20]])
      px = x0 - W[5]; py = y
      put(f + 3, 'crouch', px, py, 0, 1, 'line', { lean: -0.2, hip: [-2, 17], feet: [[-22, 0], [-6, 0]] }, 1); unwind(-1)
      stomps.push(f + 3) }
    { // The drop: met. The gloves are crossed over his head, his tip ducked forward from under them; it lands, his knees give, it drives him back.
      const f = B.stamps[3], y = sy(f), D = DODGE.driven
      put(f - 3, 'guard', px, py, 0, 1, 'line', { hands: [[10, 52, 10], [22, 58, 12]] })
      put(f - 1, 'brace', px, y, 0, 1, 'line', { lean: 0.5, hip: [2, 20], hands: [[-4, 72, 12], [-12, 70, 14]], feet: [[-30, 0], [16, 0]] })
      const MET: Partial<StandPose> = { lean: 0.45, hip: [2, 15], hands: [[-4, 64, 12], [-12, 61, 14]], stretch: 0.92, feet: [[-32, 0], [16, 0]] }
      put(f, 'brace', px, y, 0, 1, 'line', MET)
      put(f + 1, 'brace', px - D[0], y, 0, 1, 'line', { ...MET, hip: [1, 13], hands: [[-5, 62, 12], [-13, 59, 14]], feet: [[-34, 0], [18, 0]] })
      put(f + 2, 'brace', px - D[1], y, 0, 1, 'line', { ...MET, hip: [1, 13], hands: [[-5, 62, 12], [-13, 59, 14]], feet: [[-36, 0], [18, 0]] })
      plough(f, f + 2)
      px -= D[1]; py = y
      // He heaves it off, up and toward the machine, and springs in after it.
      put(B.back - 4, 'brace', px + 4, (py + ky) / 2, 0, 1, 'line', { lean: 0.2, hip: [0, 24], hands: [[2, 82, 12], [-8, 80, 14]], stretch: 1, feet: [[-30, 0], [16, 0]] })
      put(B.back - 3, 'lift', (px * 2 + kx) / 3, ky, 8, 1, 'line', { lean: -0.2, hip: [3, 28], hands: [[12, 90, 5], [40, 70, 8]], feet: [[-30, 4], [14, 0]], pitch: [0.6, 0] }) }
    // 47.1: out of the heave, a backfist; the other foreleg bars it.
    put(B.back - 2, 'backWind', (px + kx * 3) / 4, ky, 0, 1, 'line')
    force = 0.45
    strike(B.back, 'backhand', kx, ky, kz, 1, 3); lands(B.back, 'punch', 1)
    // 47.1a: it stabs low; he hops the point. 47.2+: he comes down with a front kick; crossed forelegs catch the shoe.
    put(B.low - 7, 'crouch', kx - 4, ky, 0, 1, 'smooth')
    put(B.low, 'tuck', kx - 2, ky, 62, 1, 'out', { lean: -0.3 })
    const [fx, fy, fz] = feetOn(off(B.front, -200, 46, 84), reach('frontKick', 1, 'kick', 'sole'))
    put(B.front - 6, 'kickWind', fx - 10, fy, fz + 26, 1, 'smooth')
    force = 0.55
    strike(B.front, 'frontKick', fx, fy, fz, 1, 3); lands(B.front, 'kick', 1, 'sole')
    // 47.3: it swats backhand. He takes it on a forearm and is turned half round; out of the turn (47.4) he drives an open palm up, and the flat of the long barrel takes it.
    put(B.swat - 5, 'guard', fx - 8, fy, 0, 1, 'in')
    put(B.swat, 'brace', fx - 10, fy, 0, 1, 'line')
    put(B.swat + 9, 'brace', fx - 34, fy, 0, -1, 'out', { lean: 0.2 })
    // The palm: from a low, wide stance, driven up and forward at arm's length.
    const PALM: Partial<StandPose> = { hip: [8, 21], lean: -0.42, feet: [[-38, 0], [24, 0]], hands: [[-28, 18, 4], [48, 66, 10]] }
    const [qx, qy, qz] = feetOn(off(B.palm, -200, 38, 140), reach('palmUp', 1, 'punch', 'high', PALM))
    put(B.palm - 7, 'upWind', qx - 14, qy, 0, 1, 'smooth')
    force = 0.55
    strike(B.palm, 'palmUp', qx, qy, qz, 1, 3, PALM); lands(B.palm, 'punch', 1, 'high')
    // 48.1: and under its guard, the uppercut beneath the lamp. This one gets through. BACK: 200 px east, its legs ploughing.
    const [ux, uy, uz] = feetOn(seat(B.upper, 160, 36, 185, 'chin'), reach('upper', 1, 'punch', 'high'))
    put(B.upper - 12, 'crouch', (qx + ux) / 2, uy, 0, 1, 'smooth')
    put(B.upper - 5, 'upWind', ux - 8, uy, 0, 1, 'smooth')
    force = 0.9
    strike(B.upper, 'upper', ux, uy, uz, 1, 4); lands(B.upper, 'punch', 1, 'high')
    // He lands, runs after it and leaves the ground: both feet on the helm (48.3). OVER: it goes onto its side.
    const [dx, dy, dz] = feetOn(seat(B.drop, 154, 36, 196, 'helm'), reach('dropKick', 1, 'kick'))
    put(B.upper + 14, 'crouch', ux + 8, uy, 0, 1, 'in')
    run(B.upper + 18, B.drop - 16, [ux + 20, uy], [dx - 110, dy], 1, 4)
    put(B.drop - 7, 'dropWind', dx - 44, dy, dz - 8, 1, 'out')
    force = 1
    strike(B.drop, 'dropKick', dx, dy, dz, 1, 4); lands(B.drop, 'kick', 1)
    // He turns over backward off the helm and lands before it. From the ground it swings the long barrel (48.4): it takes him across the body.
    put(B.drop + 14, 'tuck', dx - 46, dy + 4, dz + 30, 1, 'out', {}, 0.6)
    put(B.bat - 4, 'crouch', dx - 84, dy + 6, 0, 1, 'in', {}, 1); unwind(-1)
    // a-DOWN: he goes 280 px west, over and over, until one hand ploughs a furrow under him (49.1) and he flips onto his feet (49.2).
    const T: V2 = [dx - 84, dy + 6]
    put(B.bat, 'rag', T[0], T[1], 8, 1, 'line', { lean: 0.7 })
    put(B.bat + 7, 'ball', T[0] - 90, T[1] - 2, 44, 1, 'line', {}, 0.75)
    put(B.bat + 15, 'ball', T[0] - 160, T[1] - 4, 14, 1, 'line', {}, 1.75)
    put(B.bat + 21, 'ball', T[0] - 205, T[1] - 6, 20, 1, 'line', {}, 2.5)
    put(B.plough, 'skid', T[0] - 240, T[1] - 7, 0, 1, 'line', { hip: [-8, 12], hands: [[-40, 26, 4], [18, 0, 6]], grip: [1, 0] }, 3); unwind(-3)
    put(B.flip - 9, 'skid', T[0] - 282, T[1] - 8, 0, 1, 'out', { hip: [-8, 13], hands: [[-40, 22, 4], [20, 0, 6]], grip: [1, 0], lean: -0.36 })
    plough(B.plough, B.flip - 9)
    put(B.flip - 3, 'tuck', T[0] - 288, T[1] - 8, 46, 1, 'out', {}, 0.5)
    put(B.flip + 5, 'crouch', T[0] - 296, T[1] - 8, 0, 1, 'in', {}, 1); unwind(-1)
    put(B.flip + 14, 'guard', T[0] - 296, T[1] - 8, 0, 1, 'smooth')
    // 49.3: the boss is up and backs to the middle; twelve rings light round its hull. He watches them light, and sets himself to run.
    held(B.rings + 20 - (B.flip + 14))
    put(F('50.1') - 6, 'crouch', T[0] - 296, T[1] - 8, 0, 1, 'smooth', { hip: [2, 18], lean: -0.36 })
  }

  // Where the last key left him.
  const here = (): V2 => { const p = keys[keys.length - 1]!.p; return [p.x, p.y] }
  // A run through places, a stride to each: `at[i]` is the frame his foot comes down on `to[i]`; a passing pose half-way between two.
  const strides = (at: readonly number[], to: readonly V2[], dir: 1 | -1, o: Partial<StandPose> = {}): void => {
    at.forEach((f, i) => {
      const was = keys[keys.length - 1]!
      const [x, y] = to[i]!
      if (f - was.f >= 5) put(Math.round((was.f + f) / 2), i % 2 ? 'runA' : 'runB', (was.p.x + x) / 2, (was.p.y + y) / 2, 5, dir, 'line', { ...o, feet: [[-10, 10], [4, 6]], pitch: [0.6, 0.6] })
      put(f, i % 2 ? 'runB' : 'runA', x, y, 0, dir, 'line', o)
    })
  }
  // ---- Phrase C, bars 50 to 53: "Rockets". He runs from them, turns one round with his foot, and is shot out of the air into pillar 4.
  const C = { go: F('50.1'), west: [F('50.2'), F('50.2e'), F('50.2+'), F('50.2a')], turn: F('50.3'), east: [F('50.4'), F('50.4e'), F('50.4+'), F('50.4a')], jump: F('51.1'), burst: F('51.1a'), round: F('51.3'), back: F('51.4'), flank: F('52.1'), down: F('52.2'), side: F('52.3'), fired: F('52.4'), pillar: F('53.1'), knee: F('53.2'), stop: F('53.3') } as const
  {
    const [x0, y0] = here()
    // 50.1: the rockets go. He turns and is off west, along the south side of pillar 1's row; each crater (the sixteenths of 50.2) is where his last step was.
    put(C.go + 8, 'crouch', x0 - 4, y0, 0, -1, 'smooth', { hip: [2, 17], lean: -0.4 })
    put(C.go + 14, 'runA', x0 - 14, y0, 0, -1, 'in')
    strides([C.go + 21, ...C.west], [[x0 - 30, y0 + 1], [x0 - 60, y0 + 2], [x0 - 105, y0 + 4], [x0 - 150, y0 + 6], [x0 - 192, y0 + 8]], -1)
    // 50.3: he turns on one hand, heels sliding west, and is off again east, SOUTH of the line he came by (his own craters are north of him) and south of pillar 1:
    // a run north of that pillar is hidden by it from every eye on the south side (the camera helper, December 2).
    const U: V2 = [x0 - 218, y0 + 8]
    put(C.turn, 'skid', U[0], U[1], 0, 1, 'out', { hands: [[-36, 30, 5], [22, 0, 8]], grip: [1, 0], hip: [-8, 14], lean: -0.5 })
    put(C.turn + 7, 'skid', U[0] - 10, U[1], 0, 1, 'out', { hands: [[-36, 30, 5], [22, 0, 8]], grip: [1, 0], hip: [-2, 16], lean: -0.62 })
    const N: V2[] = [[U[0] + 105, 480], [U[0] + 170, 482], [U[0] + 236, 472], [U[0] + 302, 458]]
    put(C.turn + 12, 'runB', U[0] + 12, U[1] + 16, 0, 1, 'in')
    strides(C.east, N, 1)
    // 51.1: he jumps; the rocket that was for him bursts on the slab under him (51.1a) and throws him higher.
    const J: V2 = [N[3]![0] + 52, 448]
    put(C.jump, 'crouch', J[0], J[1], 0, 1, 'line', { lean: -0.5 })
    put(C.jump + 8, 'tuck', J[0] + 34, J[1] + 1, 84, 1, 'out', { lean: -0.5 })
    put(C.burst, 'tuck', J[0] + 66, J[1] + 2, 118, 1, 'line', {}, -0.2)
    put(C.burst + 14, 'kickWind', J[0] + 92, J[1] + 4, 176, 1, 'out', {}, -1); unwind(1)
    // 51.3: at the top he turns right round and his shoe meets the last rocket: it goes back where it came from.
    const R: V3 = [J[0] + 112, J[1] + 6, 168]
    put(C.round - 8, 'kickWind', R[0] - 6, R[1], R[2] + 8, 1, 'smooth', {}, -1); unwind(1)
    force = 0.7
    const fl = seat(C.flank, -20, 60, 130, 'flank')
    strike(C.round, 'spinKick', R[0], R[1], R[2], 1, 4); lands(C.round, 'parry', 1, 'far', { what: 'rocket', to: [fl[0], fl[1]], lands: C.flank })
    // 51.4: the rocket runs back at the boss; he falls, lands, and watches it burst on the flank (52.1).
    put(C.back, 'tuck', R[0] + 10, R[1] + 4, 96, 1, 'in', { lean: -0.4 })
    put(C.back + 12, 'crouch', R[0] + 16, R[1] + 6, 0, 1, 'in')
    put(C.flank - 6, 'guard', R[0] + 16, R[1] + 6, 0, 1, 'smooth')
    held(C.flank + 8 - (C.flank - 6))
    // 52.2: four running steps into the smoke on the sixteenths, and off the last one a flying side kick at the shield (52.3).
    const sh = seat(C.side, 149, 40, 116, 'shield')
    // The body laid flat behind the shoe, the other leg folded under him, both arms thrown back.
    const SIDE: Partial<StandPose> = { hip: [-10, 34], lean: 1.15, hands: [[-46, 34, 6], [-40, 54, 8]], feet: [[-4, 26], [46, 44]], pitch: [-0.6, -0.9], stretch: 1.1 }
    const K = feetOn(sh, reach('kick', 1, 'kick', 'far', SIDE))
    const L: V2 = [R[0] + 16, R[1] + 6]
    const on = (k: number): V2 => [L[0] + (K[0] - 96 - L[0]) * k, L[1] + (K[1] - L[1]) * k]
    put(C.down - 8, 'crouch', L[0], L[1], 0, 1, 'smooth', { lean: -0.44 })
    strides([C.down, F('52.2e'), F('52.2+'), F('52.2a')], [on(0.2), on(0.46), on(0.74), on(1)], 1)
    put(C.side - 4, 'kickWind', K[0] - 60, K[1], K[2] + 30, 1, 'out')
    force = 0.75
    strike(C.side, 'kick', K[0], K[1], K[2], 1, 3, SIDE); lands(C.side, 'kick', 1)
    // BLOCK: the plate is turned in and a foreleg crossed behind it. He goes up off it, over the helm and the back, turning over.
    put(C.side + 10, 'tuck', K[0] + 6, K[1] - 8, 190, 1, 'line', {}, -0.5)
    put(C.fired - 6, 'tuck', K[0] + 176, K[1] - 34, 276, 1, 'line', {}, -1.5)
    // 52.4: it fires where he hangs. STRIKE lands. He is facing it when the shot takes him.
    const H: V3 = [K[0] + 214, K[1] - 44, 268]
    put(C.fired - 1, 'guard', H[0], H[1], H[2], -1, 'line', {}, -2); unwind(2)
    put(C.fired, 'brace', H[0], H[1], H[2], -1, 'line')
    // a-FLY east: into pillar 4, which breaks at the hit (53.1). Flat on its west face for two frames.
    const P4 = { x: 1384, y: 352, face: 1384 - 28 } as const
    put(C.fired + 6, 'rag', H[0] + 60, H[1] - 14, H[2] - 18, -1, 'line', { lean: -0.5 })
    put(C.pillar - 1, 'rag', P4.face - 62, P4.y + 2, 150, -1, 'line', { lean: -0.3 })
    put(C.pillar, 'splat', P4.face - 34, P4.y + 2, 138, -1, 'line')
    held(3)
    // 53.2: he comes down with the chips, before the stump, on one knee and one fist.
    const D0: V2 = [P4.face - 126, P4.y + 8]
    put(C.pillar + 14, 'rag', P4.face - 76, P4.y + 6, 70, -1, 'in', { lean: 0.2 })
    put(C.knee, 'kneel', D0[0], D0[1], 0, -1, 'in')
    held(C.stop + 4 - C.knee)
    // 53.3: THE STOP. Dust hangs; the shield and both wings drop off the boss. He gets up, slowly, the only thing that moves.
    put(C.stop + 30, 'spent', D0[0], D0[1], 0, -1, 'smooth', { hip: [0, 23], lean: -0.3 })
    put(F('54.1') - 8, 'spent', D0[0], D0[1], 0, -1, 'smooth')
  }

  // ---- Phrase D, bars 54 to 57: "Second form and the charge". He is the one who is pushed, all the way to the east edge; and there he stops it.
  const D = { roar: F('54.1'), ring: F('54.2+'), set: F('54.3'), helm: F('54.4'), still: F('55.1'), comes: F('55.2'), takes: F('55.3'), cracks: F('55.4'), goes: F('56.1'), lens: F('56.2e'), lamp: F('56.3'), dead: F('57.1'), push: F('57.2'), drops: F('57.3'), under: F('57.4') } as const
  {
    const [x0, y0] = here()
    // 54.1: the roar. He looks up at it. The ring of force reaches him (54.2+): forearms crossed, and it slides him 50 px until his heel is a hand from the stump
    // (no shoe of his stands within 40 px of the stump's middle while it is whole: tests/c8s-fight-guards). `REST`: the old stance stood 45 px further east, a shoe inside the stump; the way east once the stump goes is where it was on the page.
    const SLID = 50, REST = 45
    put(D.roar + 6, 'guard', x0, y0, 0, -1, 'smooth', { hip: [-3, 27], lean: 0.1 })
    put(D.ring - 5, 'guard', x0, y0, 0, -1, 'smooth', { hip: [-3, 26], lean: 0.12 })
    put(D.ring, 'brace', x0 + 4, y0, 0, -1, 'line')
    put(D.set - 3, 'brace', x0 + SLID, y0 - 4, 0, -1, 'out', { lean: -0.44, hip: [-5, 20] })
    // 54.3: he drops his arms and sets his feet; the slab cracks under the plant. The helm lowers (54.4); nothing moves (55.1).
    const P: V2 = [x0 + SLID, y0 - 4]
    put(D.set + 10, 'guard', P[0], P[1], 0, -1, 'smooth', { hands: [[-20, 22, 6], [24, 26, 9]], feet: [[-28, 0], [22, 0]], hip: [0, 22], lean: -0.2 })
    held(D.helm + 6 - (D.set + 10))
    put(D.still - 4, 'guard', P[0], P[1], 0, -1, 'smooth', { hands: [[-18, 26, 6], [28, 34, 10]], feet: [[-28, 0], [22, 0]], hip: [0, 21], lean: -0.26, strain: 0.6 })
    held(D.comes + 6 - (D.still - 4))
    // 55.2: it comes. 55.3: he takes the helm on both open hands, south of the long barrel, the stump at his back.
    put(D.takes - 7, 'bothWind', P[0], P[1], 0, -1, 'smooth', { hands: [[10, 50, 8], [22, 58, 10]], lean: 0.1 })
    force = 1
    strike(D.takes, 'both', P[0], P[1], 0, -1, 2, { tremble: 0.6 }); lands(D.takes, 'punch', -1, 'far')
    // 55.4: the stump cracks, cracks, cracks: he gives a hand's width at each. 56.1: the stump goes, and they are through it.
    const give = (f: number, dx: number, dy: number, o: Partial<StandPose> = {}): void => put(f, 'both', P[0] + dx, P[1] + dy, 0, -1, 'line', { tremble: 1, hip: [7, 21], lean: -0.44, feet: [[-40, 0], [20, 0]], ...o })
    give(D.cracks, 3, 0); give(F('55.4e'), 6, 0); give(F('55.4+'), 10, 1); give(D.goes - 2, 14, 2)
    // a-BACK: his shoes plough two furrows east and south, to the one place where the boss's feet clear pillars 5 and 6; gloves on the lamp, arms shaking (56.3); 470 px in all.
    give(D.goes + 6, 70 + REST, 14); give(D.lens, 212 + REST, 60); give(D.lamp, 340 + REST, 104, { hip: [5, 19], lean: -0.5 })
    put(D.dead - 12, 'both', P[0] + 452 + REST, P[1] + 142, 0, -1, 'out', { tremble: 1, hip: [4, 18], lean: -0.52, feet: [[-42, 0], [22, 0]] })
    // 57.1: he stops it dead, a heel from the east edge. 57.2: it pushes; nothing gives.
    const E0: V2 = [P[0] + 473 + REST, P[1] + 149]
    put(D.dead, 'both', E0[0], E0[1], 0, -1, 'out', { tremble: 0.4, hip: [8, 23], lean: -0.36, feet: [[-44, 0], [22, 0]] })
    held(D.push - 4 - D.dead)
    put(D.push + 4, 'both', E0[0], E0[1], 0, -1, 'smooth', { tremble: 1, hip: [6, 21], lean: -0.44, feet: [[-44, 0], [22, 0]] })
    held(D.drops - 6 - (D.push + 4))
    // 57.3: he lets the helm come over him and drops under it. 57.4: his shoulder is under the hull, knees bent.
    put(D.drops + 4, 'crouch', E0[0] - 8, E0[1], 0, -1, 'out', { hip: [4, 11], lean: -0.6, hands: [[10, 30, 8], [22, 34, 10]] })
    put(D.under, 'lift', E0[0] - 150, E0[1] - 6, 0, -1, 'smooth', { hip: [0, 13], lean: -0.34, hands: [[-16, 38, 6], [14, 38, 8]], stretch: 0.9 })
  }

  // ---- Phrase E, bars 58 to 61: "The lift, the slams, the throw". From under it he lifts it, runs with it, throws it down, and swings it by the long barrel.
  const E = { lift: F('58.1'), hind: F('58.1+'), locked: F('58.2'), sinks: F('58.3+'), steps: [F('59.1+'), F('59.2'), F('59.2+')], slam: F('59.3'), grab: F('59.4'), heave: F('60.1'), top: F('60.2'), past: F('60.3'), down: F('60.3+'), again: F('60.4+'), top2: F('61.1'), west: F('61.1+'), top3: F('61.2'), east: F('61.2+'), go: F('61.3'), flies: F('61.4') } as const
  // Where he stands for the slams: the boss helper turns the boss about this point.
  const PIVOT: V2 = [1530, 400]
  {
    const [x0, y0] = here()
    // 58.1: he lifts: the forelegs leave the ground; 58.1+: the hind legs. 58.2: arms locked, the boss over his head.
    put(E.lift, 'lift', x0, y0, 0, -1, 'smooth', { hip: [0, 17], hands: [[-15, 50, 6], [15, 50, 8]], stretch: 0.94, tremble: 0.7 })
    put(E.hind, 'lift', x0, y0, 0, -1, 'smooth', { hip: [0, 22], hands: [[-14, 64, 6], [14, 64, 8]], stretch: 1, tremble: 0.9 })
    put(E.locked, 'lift', x0, y0, 0, -1, 'out', { tremble: 0.3 })
    held(E.sinks - 6 - E.locked)
    // 58.3+: held. He sinks an inch under the weight (the knees give; the slab's dent under his shoe is the arena's to draw, and no sole goes under the floor).
    put(E.sinks, 'lift', x0, y0, 0, -1, 'in', { hip: [0, 24], feet: [[-20, 0], [18, 0]], tremble: 0.5 })
    held(E.steps[0] - 9 - E.sinks)
    // 59.1+: he runs west with it, three steps on the beat's halves.
    E.steps.forEach((f, n) => {
      const k = (n + 1) / 3.4, x = x0 + (PIVOT[0] - x0) * k, y = y0 + (PIVOT[1] - y0) * k
      put(f - 5, 'lift', x + 16, y, 4, -1, 'line', { lean: -0.16, feet: n % 2 ? [[-24, 12], [16, 2]] : [[-18, 2], [20, 12]], pitch: n % 2 ? [0.8, 0] : [0, 0.8], tremble: 0.3 })
      put(f, 'lift', x, y, 0, -1, 'line', { lean: -0.1, hip: [0, 23], feet: n % 2 ? [[-26, 0], [10, 6]] : [[-12, 6], [24, 0]], tremble: 0.3 })
    })
    // 59.3: he throws it down on its back before him. OVER. It bounces (59.4) and he has the long barrel in both hands.
    put(E.slam - 5, 'lift', PIVOT[0] + 4, PIVOT[1], 0, -1, 'out', { lean: 0.3, hip: [-4, 28] })
    strike(E.slam, 'hammer', PIVOT[0], PIVOT[1], 0, -1, 4, { feet: [[-30, 0], [20, 0]], pitch: [0, 0] })
    put(E.grab - 8, 'guard', PIVOT[0], PIVOT[1], 0, -1, 'smooth')
    const grip: Partial<StandPose> = { feet: [[-28, 0], [22, 0]], pitch: [0, 0], hands: [[42, 24, 10], [50, 22, 12]], hip: [6, 20], lean: -0.6 }
    put(E.grab, 'hammer', PIVOT[0], PIVOT[1], 0, -1, 'out', grip)
    held(E.heave - 8 - E.grab)
    // One swing: he heaves it up from one side (`from`), it is over his head at `top`, and he brings it down on the other side at `down`.
    const heave: Partial<StandPose> = { feet: [[-28, 0], [22, 0]], pitch: [0, 0], hands: [[26, 50, 10], [32, 46, 12]], hip: [-6, 22], lean: 0.34, strain: 1 }
    const over: Partial<StandPose> = { hip: [0, 28], lean: 0.12, strain: 1 }
    const swing = (up: number, top: number, down: number, from: 1 | -1, hold: number): void => {
      put(up, 'hammer', PIVOT[0], PIVOT[1], 0, from, 'in', heave)
      put(top, 'lift', PIVOT[0], PIVOT[1], 0, from, 'line', over)
      const to = (-from) as 1 | -1
      put(Math.round((top + down) / 2), 'hammerUp', PIVOT[0], PIVOT[1], 0, to, 'line', { feet: [[-26, 0], [20, 0]], pitch: [0, 0], stretch: 1.06, lean: -0.1 })
      strike(down, 'hammer', PIVOT[0], PIVOT[1], 0, to, hold, { feet: [[-30, 0], [20, 0]], pitch: [0, 0] })
    }
    // 60.1 to 60.3+: the first swing, a whole bar: up from the west, over his head (60.2), down on pillar 5 in the east.
    swing(E.heave, E.top, E.down, -1, 5)
    // 60.4+ to 61.2+: again, twice as fast: west (61.1+), east (61.2+).
    put(E.again - 5, 'hammer', PIVOT[0], PIVOT[1], 0, 1, 'smooth', grip)
    swing(E.again, E.top2, E.west, 1, 2)
    swing(E.west + 4, E.top3, E.east, -1, 2)
    // 61.3: up once more, and at the top he lets go: both arms thrown after it, west. 61.4: nothing new sounds; he watches it go.
    put(E.east + 5, 'hammer', PIVOT[0], PIVOT[1], 0, 1, 'in', heave)
    put(E.go - 3, 'lift', PIVOT[0], PIVOT[1], 0, 1, 'line', over)
    put(E.go, 'both', PIVOT[0], PIVOT[1], 0, -1, 'line', { hands: [[58, 78, 12], [64, 64, 13]], lean: -0.44, hip: [10, 26], strain: 1 })
    held(3)
    put(E.go + 16, 'spent', PIVOT[0] - 10, PIVOT[1], 0, -1, 'out', { lean: -0.34, hip: [4, 24], hands: [[-30, 30, 5], [44, 34, 8]] })
    put(E.flies + 12, 'spent', PIVOT[0] - 10, PIVOT[1], 0, -1, 'smooth')
  }

  // ---- Phrase F, bars 62 to 65: "It will not stay down". Three beams, three ways past them; his fists blocked; he is thrown up; the heel; the blow from behind.
  const FF = { lands: F('62.1'), top: F('62.2'), bores: F('62.3'), over: F('62.4'), under: F('63.1'), wheel: F('63.2+'), runs: [F('63.3'), F('63.3e'), F('63.3+'), F('63.3a')], fists: F('63.4'), butt: F('64.1'), up: F('64.2'), apex: F('64.3'), heel: F('65.1'), beyond: F('65.2+'), left: F('65.3'), digs: F('65.4') } as const
  {
    const [x0, y0] = here()
    // 62.1: it lands on pillar 0, the heaviest hit of the fight. He is still. 62.2: the top of the pillar comes down; he is already walking, then running (62.3).
    held(FF.lands + 8 - keys[keys.length - 1]!.f)
    put(FF.top - 6, 'guard', x0, y0, 0, -1, 'smooth')
    put(FF.top + 6, 'runA', x0 - 16, y0 + 4, 0, -1, 'in')
    // He runs west on the SOUTH side of the long barrel's line. Beam 1 (62.4): over it, turning forward.
    const way = (x: number): V2 => [x, x > 1330 ? y0 + (490 - y0) * (x0 - x) / (x0 - 1330) : x > 800 ? 490 + (500 - 490) * (1330 - x) / 530 : 500]
    strides([FF.top + 13, FF.bores - 8, FF.bores, FF.bores + 8, FF.bores + 16], [1486, 1456, 1432, 1410, 1388].map(way), -1)
    put(FF.over - 9, 'crouch', ...way(1378), 0, -1, 'line', { lean: -0.5 })
    // The boss helper's beam 1 burns to 122 px up (line at 80, core and glow 42) through 11244: nothing of him lower than 125 px from 11236 to 11244.
    put(FF.over, 'tuck', ...way(1330), 160, -1, 'out', {}, -0.5)
    put(FF.over + 4, 'tuck', ...way(1309), 186, -1, 'line', {}, -0.72)
    put(FF.over + 9, 'tuck', ...way(1282), 60, -1, 'in', {}, -1); unwind(1)
    // Beam 2 (63.1): he lands, two steps, and goes under it on his knees, leant flat back.
    strides([FF.over + 12, FF.over + 17], [way(1262), way(1215)], -1)
    // Flat on his back under beam 2 (the boss helper aims it 110 px up or higher at x 1080): nothing of him higher than 80 px from two frames before the beat.
    put(FF.under - 7, 'slide', ...way(1160), 0, -1, 'line', { lean: 0.6 })
    put(FF.under - 3, 'slide', ...way(1112), 0, -1, 'line', { lean: 1.42, hip: [-6, 15] })
    put(FF.under, 'slide', ...way(1080), 0, -1, 'line', { lean: 1.42, hip: [-6, 15] })
    put(FF.under + 10, 'slide', ...way(985), 0, -1, 'out', { lean: 1.42, hip: [-6, 15] })
    put(FF.under + 16, 'crouch', ...way(962), 0, -1, 'smooth', { lean: -0.5 })
    // Beam 3 (63.2+): he goes over it flat, wheeling in the air without a hand down.
    strides([FF.under + 21, FF.under + 26, FF.under + 31], [way(930), way(895), way(862)], -1)
    // Over beam 3 (the boss helper, 05:19Z: line 60 px up at x 800, core to 73, glow to 102; it burns 11311 to 11319): the lowest of him is 112 px up or more on
    // every frame of the burn.
    put(FF.wheel - 6, 'splat', ...way(835), 84, -1, 'out', { stretch: 1 }, -0.22)
    put(FF.wheel, 'splat', ...way(800), 180, -1, 'line', { stretch: 1.04 }, -0.5)
    put(FF.wheel + 6, 'splat', ...way(766), 134, -1, 'line', { stretch: 1 }, -0.8)
    put(FF.wheel + 11, 'crouch', ...way(742), 0, -1, 'in', {}, -1); unwind(1)
    // 63.3: he lands running: four steps on the sixteenths, and off the last he leaves the ground with both fists over his head.
    const blades = seat(FF.fists, 140, -20, 200, 'blades')
    const Hm = feetOn(blades, reach('hammer', -1, 'punch', 'low'))
    const in4 = (k: number): V2 => [742 + (Hm[0] + 90 - 742) * k, 500 + (Hm[1] - 500) * k]
    strides(FF.runs, [in4(0.22), in4(0.5), in4(0.76), in4(1)], -1)
    put(FF.fists - 4, 'hammerUp', Hm[0] + 34, Hm[1], Hm[2] + 22, -1, 'out')
    // 63.4: both fists down. BLOCK: the blades of the helm cross under them.
    force = 0.85
    strike(FF.fists, 'hammer', Hm[0], Hm[1], Hm[2], -1, 4); lands(FF.fists, 'punch', -1, 'low')
    put(FF.butt - 8, 'guard', Hm[0] + 10, Hm[1], Hm[2] + 8, -1, 'smooth')
    // 64.1: the helm comes up under him. He goes three card heights up, turning over backward (64.2), tucks at the top (64.3).
    put(FF.butt, 'rag', Hm[0] + 14, Hm[1], Hm[2] + 22, -1, 'line', { lean: 0.5 })
    put(FF.up, 'rag', Hm[0] + 34, Hm[1], 262, -1, 'out', { lean: 0.5 }, 0.6)
    put(FF.apex, 'tuck', Hm[0] + 40, Hm[1], 318, -1, 'out', {}, 1.5)
    put(FF.apex + 22, 'tuck', Hm[0] + 36, Hm[1], 300, -1, 'in', {}, 2.5)
    // 65.1: he comes down with a heel onto the brow. OVER: its chin goes into the floor, its hind legs up.
    const brow = seat(FF.heel, 150, -20, 215, 'brow')
    const Hl = feetOn(brow, reach('heelDown', -1, 'kick', 'low'))
    put(FF.heel - 9, 'heelUp', Hl[0] + 8, Hl[1], Hl[2] + 40, -1, 'smooth', {}, 3); unwind(-3)
    force = 1
    strike(FF.heel, 'heelDown', Hl[0], Hl[1], Hl[2], -1, 4); lands(FF.heel, 'kick', -1, 'low')
    // 65.2+: off the brow he goes on over its back, turning, and lands behind it. He turns round; a straight left into its upturned hind end (65.3).
    const tail = off(FF.left, -113, 30, 68)
    // A deep lunge: the hip low, the back leg stretched out behind him, the right arm thrown back and up.
    const LUNGE: Partial<StandPose> = { hip: [14, 18], lean: -0.66, hands: [[76, 33, 12], [-34, 46, 4]], feet: [[-52, 0], [24, 0]], stretch: 1.1 }
    const Lf = feetOn(tail, reach('punchL', 1, 'punch', 'far', LUNGE))
    put(FF.heel + 16, 'tuck', (Hl[0] + Lf[0]) / 2 + 60, (Hl[1] + Lf[1]) / 2, 268, -1, 'out', {}, -0.9)
    put(FF.beyond - 8, 'tuck', Lf[0] + 50, Lf[1], 150, -1, 'line', {}, -1.7)
    put(FF.beyond, 'crouch', Lf[0] - 8, Lf[1], 0, -1, 'in', {}, -2); unwind(2)
    put(FF.left - 5, 'windL', Lf[0] - 8, Lf[1], 0, 1, 'out')
    force = 0.9
    strike(FF.left, 'punchL', Lf[0], Lf[1], 0, 1, 4, LUNGE); lands(FF.left, 'punch', 1)
    // BACK: it goes 290 px east on its chin. 65.4: it digs in and turns its guns on him. He stands and waits for them.
    put(FF.left + 16, 'guard', Lf[0] - 4, Lf[1], 0, 1, 'smooth')
    put(FF.digs + 10, 'guard', Lf[0] - 4, Lf[1], 0, 1, 'smooth', { hip: [-2, 27], lean: -0.06 })
  }

  // ---- Phrase G, bars 66 to 69: "The blasts". He turns its volley aside with his open hands, and walks into it firing from them.
  const G = { volley: F('66.1'), quiet: F('66.2'), bat1: F('66.3'), bat2: F('66.3+'), p2: F('66.4a'), stops: F('68.1'), lamp: F('68.1+'), fired: F('68.2+'), knee: F('68.3'), both: F('68.4'), last: F('69.1'), takes: F('69.2+'), over: F('69.3'), down: F('69.4') } as const
  {
    const [x0, y0] = here()
    // 66.1: three shots leave it. 66.2, the one quiet beat: they are in the air, and his hands open.
    put(G.volley + 8, 'guard', x0, y0, 0, 1, 'smooth', { hip: [-2, 27], lean: -0.06 })
    put(G.quiet, 'guard', x0, y0, 0, 1, 'smooth', { grip: [0, 0], hands: [[14, 44, 8], [34, 50, 10]], lean: -0.1 })
    held(G.bat1 - 6 - G.quiet)
    // 66.3: the back of his left hand sends shot 1 up and north; 66.3+: his right sends shot 2 low and south, into pillar 2 (66.4a). Shot 3 goes by his head.
    put(G.bat1 - 4, 'guard', x0, y0, 0, 1, 'in', { grip: [0, 0], hands: [[6, 40, 8], [30, 46, 10]], lean: 0.1 })
    force = 0.5
    strike(G.bat1, 'batL', x0, y0, 0, 1, 3); lands(G.bat1, 'parry', 1, 'high', { what: 'volley', to: [x0 + 120, y0 - 330], lands: G.bat1 + 26 })
    put(G.bat2 - 4, 'batL', x0, y0, 0, 1, 'in', { lean: 0.26, hands: [[20, 60, 12], [-10, 34, 6]] })
    strike(G.bat2, 'batR', x0, y0, 0, 1, 3); lands(G.bat2, 'parry', 1, 'low', { what: 'volley', to: [157, 712], lands: G.p2 })
    put(G.bat2 + 12, 'guard', x0 - 3, y0, 0, 1, 'out', { lean: 0.22, hip: [-6, 25], grip: [0, 0] })
    put(G.p2 - 6, 'guard', x0, y0, 0, 1, 'smooth', { grip: [0, 0] })
    // 67.1 on: a blast from an open hand at each cue, right then left, a step forward with each; the last eight hand over hand on the sixteenths.
    BLASTS.filter((b) => !b.both).forEach((b, n) => {
      const x = x0 + 19 * n, y = y0 + n, was = keys[keys.length - 1]!
      const palm: Move = n % 2 ? 'palmL' : 'palmR', feet: [V2, V2] = n % 2 ? [[-20, 0], [26, 0]] : [[-32, 0], [16, 0]]
      if (b.leave - was.f >= 7) put(b.leave - 4, n % 2 ? 'windL' : 'windR', x - 8, y, 0, 1, 'smooth', { grip: [0.4, 0.4], feet })
      put(b.leave, palm, x, y, 0, 1, 'line', { feet })
      held(Math.min(3, (BLASTS[n + 1]?.leave ?? b.leave + 9) - b.leave - 3))
    })
    // 68.1: he stops. Smoke where the boss was; the lamp lights in it (68.1+).
    const [x1, y1] = here()
    put(G.stops + 6, 'guard', x1, y1, 0, 1, 'smooth', { grip: [0, 0], hands: [[10, 34, 8], [34, 40, 10]] })
    put(G.lamp + 6, 'guard', x1, y1, 0, 1, 'smooth', { hip: [-3, 27], lean: 0.06 })
    // 68.2+: it fires through the smoke. Crossed forearms; it puts him 120 px back on his shoes and onto one knee, the knee ploughing (68.3).
    put(G.fired - 3, 'brace', x1, y1, 0, 1, 'in')
    put(G.fired, 'brace', x1 - 4, y1, 0, 1, 'line', { lean: -0.2 })
    put(G.fired + 6, 'brace', x1 - 62, y1, 0, 1, 'line', { lean: -0.1, hip: [-5, 18] })
    put(G.knee, 'kneel', x1 - 106, y1, 0, 1, 'out', { hands: [[14, 44, 10], [24, 40, 12]] })
    put(G.knee + 8, 'kneel', x1 - 120, y1, 0, 1, 'out')
    held(G.both - 10 - (G.knee + 8))
    // 68.4: off the knee, both arms swung back and high: the light gathers. 69.1: both palms thrown forward; it takes the boss square (69.2+).
    put(G.both, 'bothWind', x1 - 120, y1, 0, 1, 'smooth')
    held(G.last - 4 - G.both)
    strike(G.last, 'both', x1 - 120, y1, 0, 1, G.takes + 6 - G.last, { tremble: 0.5 })
    // 69.3: it goes over backward. 69.4: down at its mark. His arms come down.
    put(G.over + 10, 'spent', x1 - 120, y1, 0, 1, 'smooth', { lean: -0.3, hip: [4, 24] })
    put(G.down + 10, 'spent', x1 - 120, y1, 0, 1, 'smooth')
  }

  // ---- H, bars 70 and 71: the Breath. He breathes; one leap; he lands on his mark and turns to the hole.
  // The track plays under them as recorded (the sound helper's join Z2c: track bars 77 and 78, 21 hard hits), and "the picture answers the hits" (the Builder,
  // December 2). What of them is HIS, each on its frame: 70.1 his knees give; 70.2 the chest heaves; 70.2+ he drops into the crouch; 70.3 he is off; 70.4 the top
  // of the leap, turned over; 71.1 he lands, dust at both shoes; 71.1e the knees at their lowest; 71.2 the rear shoe is set down wide; 71.2+ the fore shoe;
  // 71.3 the fists come up; 71.3+ they shut; 71.4 he draws himself in over the hole; 71.4a he is off both feet for the stance of 79.1. The hits between are the
  // wreck's, the boss's and the lens's. No place and no beat of the old layout has moved: 70.1, 70.3, 71.1 and 71.4 are where they were.
  {
    const [x0, y0] = here()
    const H = { sag: F('70.1'), heave: F('70.2'), crouch: F('70.2+'), leap: F('70.3'), top: F('70.4'), land: F('71.1'), low: F('71.1e'), rear: F('71.2'), fore: F('71.2+'), fists: F('71.3'), shut: F('71.3+'), over: F('71.4') }
    // While there is no music (silent beats before bar 70, their number set from the take's marks): slow breaths where the band stopped, the end of bar 69.
    for (let f = SCORE.base + breathAt(), n = 0; f < H.sag - 13; f += 14, n++) put(f, 'spent', x0, y0, 0, 1, 'smooth', n % 2 ? { hip: [2, 28], puff: 0.5, lean: -0.1 } : { hip: [2, 26.5], puff: 0, lean: -0.2 })
    put(H.sag - 5, 'spent', x0, y0, 0, 1, 'smooth', { hip: [2, 28], puff: 0.4, lean: -0.1 })
    put(H.sag, 'spent', x0, y0, 0, 1, 'in', { hip: [4, 21.5], lean: -0.36, puff: 0, stretch: 0.93 })
    put(H.sag + 9, 'spent', x0, y0, 0, 1, 'out', { hip: [3, 24], lean: -0.28, puff: 0.1 })
    put(H.heave - 7, 'spent', x0, y0, 0, 1, 'smooth', { hip: [3, 23.5], lean: -0.3, puff: 0 })
    put(H.heave, 'spent', x0, y0, 0, 1, 'in', { hip: [1, 29], lean: -0.04, puff: 0.7, stretch: 1.02 })
    put(H.crouch - 4, 'spent', x0, y0, 0, 1, 'out', { hip: [1, 28], lean: -0.08, puff: 0.5 })
    put(H.crouch, 'crouch', x0, y0, 0, 1, 'in')
    put(H.leap - 3, 'crouch', x0, y0, 0, 1, 'out', { hip: [-3, 14.5], stretch: 0.87, strain: 0.8 })
    put(H.leap + 3, 'tuck', x0 + 14, y0 + 8, 40, 1, 'out', { lean: -0.5 })
    // At the top he is open, not a ball: both shoes hang in view under him, one leg drawn up, the arms out for his balance (sheet Z-H 2: no shoe was in view).
    put(H.top, 'tuck', (x0 + MARK.x) / 2, (y0 + MARK.y) / 2, 190, 1, 'line', { feet: [[-30, 2], [20, 12]], hands: [[-40, 50, 4], [38, 58, 12]], bend: [[-0.4, 0.6], [0.5, -0.5]] }, -1); unwind(1)
    put(H.land - 6, 'kneeWind', MARK.x - 14, MARK.y - 6, 60, 1, 'line', { lean: -0.1 })
    // He lands with a fist to each side of him, the fore one down by the floor (sheet Z-H 2: both fists lay stacked on one side).
    put(H.land, 'crouch', MARK.x, MARK.y, 0, 1, 'in', { hands: [[-36, 30, 4], [34, 16, 12]] })
    stomps.push(H.land)
    put(H.low, 'crouch', MARK.x, MARK.y, 0, 1, 'out', { hip: [-2, 13], stretch: 0.86, lean: -0.34, hands: [[-38, 26, 4], [36, 9, 12]] })
    const R = POSES.ready, up = R.hip[1]
    // He turns to the hole in two steps, each shoe lifted and set down ON its hit; then the fists.
    // He landed wide. He draws his feet in under him in two steps, each shoe lifted and set down ON its hit (so the stance of 79.1 is a widening again).
    // No shoe slides: each stays where it landed until it is lifted, and is in the air for the whole of its way.
    const L0: V2 = [MOVES.crouch.feet[0][0], 0], F0: V2 = [MOVES.crouch.feet[1][0], 0], L1: V2 = [R.feet[0][0], 0], F1: V2 = [R.feet[1][0], 0]
    put(H.rear - 9, R, MARK.x, MARK.y, 0, 1, 'smooth', { feet: [L0, F0], hip: [-1, up - 2], lean: -0.06 })
    put(H.rear - 4, R, MARK.x, MARK.y, 0, 1, 'line', { feet: [[(L0[0] + L1[0]) / 2, 5], F0], hip: [0, up - 1.6], lean: -0.05 })
    put(H.rear, R, MARK.x, MARK.y, 0, 1, 'in', { feet: [L1, F0], hip: [0.5, up - 1.2], lean: -0.1 })
    put(H.fore - 9, R, MARK.x, MARK.y, 0, 1, 'smooth', { feet: [L1, F0], hip: [0, up - 1] })
    put(H.fore - 4, R, MARK.x, MARK.y, 0, 1, 'line', { feet: [L1, [(F0[0] + F1[0]) / 2, 5]], hip: [0, up - 0.6] })
    put(H.fore, R, MARK.x, MARK.y, 0, 1, 'in', { feet: [L1, F1], hip: [0, up - 0.2], lean: -0.08 })
    const SET: Partial<StandPose> = { feet: [L1, F1] }
    put(H.fists, R, MARK.x, MARK.y, 0, 1, 'in', { ...SET, hip: [0, up], hands: [[-32, 36, 6], [27, 50, 10]], grip: [0.6, 0.6], lean: -0.06, puff: 0.3 })
    put(H.shut, R, MARK.x, MARK.y, 0, 1, 'in', { ...SET, hip: [0, up - 2.5], hands: [[-29, 30, 6], [23, 46, 10]], grip: [1, 1], strain: 1, stretch: 0.96, lean: -0.12, tremble: 0.2 })
    // 71.4: he stands over the hole, the fists low, and looks down into it. He is not still: the chest goes on.
    put(H.over, R, MARK.x, MARK.y, 0, 1, 'smooth', { ...SET, hip: [1, up - 1], lean: -0.1, puff: 0.3, hands: [[-27, 28, 6], [24, 40, 9]], grip: [1, 1], strain: 0.6 })
  }

  // ---- The ten beats after the join (the Builder's ruling "(Z)"): the track goes on at bar 79. The stance, the breath in, the hold, the spark. ARMS is 81.3.
  {
    const Z = { stance: F('79.1'), sets: F('79.3'), breath: F('80.1'), hold: F('80.3'), spark: F('81.2'), arms: F('81.3') }
    const x = MARK.x, y = MARK.y
    // 79.1: off both feet a hand's breadth, and down into the wide stance: both shoes land at once, dust from each (STOMPS). The knees give and come back.
    const WIDE: Partial<StandPose> = { hip: [0, 18], lean: -0.05, hands: [[-36, 17, 6], [38, 17, 8]], grip: [1, 1], feet: [[-48, 0], [44, 0]], stretch: 0.95, strain: 0.7 }
    put(Z.stance - 7, POSES.ready, x, y, 9, 1, 'out', { hip: [0, POSES.ready.hip[1] + 1], feet: [[-18, 0], [16, 0]], hands: [[-26, 34, 6], [28, 36, 8]], grip: [1, 1] })
    put(Z.stance, POSES.ready, x, y, 0, 1, 'in', { ...WIDE, hip: [0, 16], stretch: 0.9 })
    stomps.push(Z.stance)
    put(Z.stance + 5, POSES.ready, x, y, 0, 1, 'out', { ...WIDE, hip: [0, 13.5], stretch: 0.88, hands: [[-40, 12, 6], [42, 12, 8]] })
    put(Z.stance + 18, POSES.ready, x, y, 0, 1, 'smooth', WIDE)
    // 79.3: he sets: the fists close harder and come off the hips, the head comes down. (The ground cracks round him from here: the boss helper's.)
    put(Z.sets, POSES.ready, x, y, 0, 1, 'smooth', { ...WIDE, hip: [1, 17.5], lean: -0.12, hands: [[-42, 21, 6], [44, 21, 8]], strain: 0.9, tremble: 0.15 })
    put(Z.breath - 8, POSES.ready, x, y, 0, 1, 'smooth', { ...WIDE, hip: [2, 16.5], lean: -0.18, hands: [[-44, 20, 6], [46, 20, 8]], strain: 1, tremble: 0.25 })
    // 80.1: the breath in. The chest out, the head back, the hands open and turned out; it fills for two beats.
    const FULL: Partial<StandPose> = { ...WIDE, hip: [-3, 21], lean: 0.2, hands: [[-50, 33, 6], [50, 35, 8]], grip: [0, 0], stretch: 1.07, puff: 1, strain: 0.4 }
    put(Z.breath + 10, POSES.ready, x, y, 0, 1, 'in', { ...WIDE, hip: [-1, 19], lean: 0.04, hands: [[-47, 26, 6], [48, 27, 8]], grip: [0.4, 0.4], stretch: 1.01, puff: 0.4, strain: 0.6 })
    put(Z.hold - 4, POSES.ready, x, y, 0, 1, 'out', FULL)
    // 80.3 to 81.2: the hold. He is full and holds it: he shakes harder with every half beat, the hands close and are drawn in before the hip, the weight sinks.
    // Never a still frame: a key every seven frames, each a little off the last.
    const n = Math.max(1, Math.round((Z.spark - Z.hold) / 7))
    for (let i = 0; i <= n; i++) {
      const t = i / n, f = Math.round(Z.hold + (Z.spark - Z.hold) * t), k = i % 2 ? 1 : -1
      put(f, POSES.ready, x, y, 0, 1, 'smooth', {
        ...WIDE, hip: [-3 + 3 * t + 0.5 * k, 21 - 4 * t + 0.4 * k], lean: 0.2 - 0.26 * t + 0.012 * k, puff: 1, stretch: 1.07 - 0.07 * t,
        hands: [[-50 + 44 * t, 33 - 12 * t + 0.8 * k, 6 + 4 * t], [50 - 28 * t, 35 - 13 * t - 0.8 * k, 8 + 4 * t]], grip: [0.5 * t, 0.5 * t], strain: 0.4 + 0.6 * t, tremble: 0.3 + 0.7 * t
      })
    }
    // 81.2: the pickup. The first spark between his palms (fightFxIn), held to ARMS; the charge takes him from this pose on 81.3.
    const m = Math.max(1, Math.round((Z.arms - 1 - Z.spark) / 7))
    for (let i = 1; i <= m; i++) {
      const f = Math.round(Z.spark + (Z.arms - 1 - Z.spark) * (i / m)), k = i % 2 ? 1 : -1
      put(f, POSES.ready, x, y, 0, 1, 'smooth', { ...WIDE, hip: [0.5 * k, 17 + 0.4 * k], lean: -0.06 + 0.012 * k, puff: 1, stretch: 1, hands: [[-6, 21 + 0.8 * k, 10], [22, 22 - 0.8 * k, 12]], grip: [0.5, 0.5], strain: 1, tremble: 1 })
    }
  }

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
const STEPPED: readonly [number, number][] = []
// How far of the way to the next frame's place a carried key runs while the shutter is open (see `carried`): half.
const SMEAR = 0.5
function sample(keys: readonly Key[], film: number): StandPose {
  let i = 0
  while (i + 1 < keys.length && keys[i + 1]!.f <= film) i++
  const a = keys[i]!
  const b = keys[i + 1]
  if (!b || b.f <= a.f) return a.p
  if (a.c) return film <= a.f || a.c === a.p ? a.p : { ...mixPose(a.p, a.c, ((film - a.f) / (b.f - a.f)) * SMEAR), scale: FIGHT.scale }
  const t = eased((film - a.f) / (b.f - a.f), b.e)
  return t <= 0 ? a.p : { ...mixPose(a.p, b.p, t), scale: FIGHT.scale }
}
// Laid out once for each length of the Breath (score.ts): when the silent beats change, everything worked out from the old layout is dropped.
let laidFor = -1
const all = (): Key[] => {
  if (!made || laidFor !== scoreStamp()) {
    marks.length = 0; skids.length = 0; asks.length = 0; stomps.length = 0; thuds.clear(); sprung.clear()
    made = make(); laidFor = scoreStamp()
  }
  return made
}


const eased = (t: number, e: Ease): number => (e === 'hold' ? 0 : e === 'line' ? t : e === 'out' ? 1 - (1 - t) ** 3 : e === 'in' ? t * t : t * t * (3 - 2 * t))

// The aura he keeps through round two: low while he moves, a column for a few frames on the heaviest blows and through the two-handed blast.
// A column for every blow of his of `COLUMN.from` force or more: so many frames long, higher the harder.
// Off (from above any force) since the first film look of 44.3: the column stood between the lens and his gloves and shoes.
const COLUMN = { from: 9, long: 10, high: 2 } as const
function flameAt(f: number): NonNullable<StandPose['flame']> {
  let column = 0
  for (const m of marks) if (m.kind !== 'parry' && m.force >= COLUMN.from && f >= m.f && f < m.f + COLUMN.long) column = Math.max(column, (1 + (m.force - COLUMN.from) * COLUMN.high) * (1 - (f - m.f) / COLUMN.long) ** 0.5)
  const spent = F('69.4')
  const calm = f > spent ? Math.max(0.12, 0.3 - (f - spent) / 300) : 0.3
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
let solesFor = -1
function soles(): [Sole, Sole][] {
  if (SOLES && solesFor === scoreStamp()) return SOLES
  solesFor = scoreStamp()
  const out: [Sole, Sole][] = []
  for (let f = FIGHT.from; f < FIGHT.until; f++) {
    const p = drawnAt(f)!
    const one = (i: number): Sole => { const at = foot(p, i); return { z: at[2], h: floorHigh(at[0], at[1], f) } }
    out.push([one(0), one(1)])
  }
  return (SOLES = out)
}
// How far each foot is lifted at a film frame, px: for the pose, for the tests and for whoever asks what the floor did to him.
export function fightLiftIn(film: number): [number, number] {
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
  const [a, b] = fightLiftIn(film)
  if (a === 0 && b === 0) return p
  // One unit of a foot's height in the figure's own plane is this many px up.
  const m = (a + b) / 2, k = page(p, 0, 1)[2] - page(p, 0, 0)[2]
  return { ...p, ground: p.ground + m, floor: floorHigh(p.x, p.y, Math.floor(film)), feet: [[p.feet[0][0], p.feet[0][1] + (a - m) / k], [p.feet[1][0], p.feet[1][1] + (b - m) / k]] }
}

// What the figure looks like at a film frame of round two; null outside it.
export function fightPoseIn(film: number): StandPose | null {
  const p = poseOnly(film)
  return p ? { ...p, flame: flameAt(film) } : null
}

// The figure's middle: page px and the px above the floor. For the lens and for the boss's helm and guns.
export function fightPlaceIn(film: number): [number, number, number] | null {
  const p = poseOnly(film)
  if (!p) return null
  const c = toPage({ ...p, rise: 1, tip: Math.PI / 2 - 0.698 }, p.hip[0], p.hip[1] + 12, 0)
  return [c.x, p.y, c.z]
}

// The figure stands upright in the film: a point of its plane on the page.
const UP = Math.PI / 2 - 0.698
const page = (p: StandPose, fx: number, fy: number, fz = 0): V3 => { const c = toPage({ ...p, rise: 1, tip: UP }, fx, fy, fz); return [c.x, c.y, c.z] }

// The lowest and the highest of him, px above the floor, at a frame of the fight's own count: four corners of the body (the tip, the heel of the straight edge, the
// wing, the end of the tail, in the outline's own units), both fists and both shoes. For whoever aims a thing over him or under him (the boss's beams).
const CORNERS: readonly [number, number][] = [[0, 0], [0, 16], [12, 11.5], [8, 19]]
export function fightSpanIn(film: number): { low: number; high: number } | null {
  const p = poseOnly(film)
  if (!p) return null
  const u = config.cursor.heightPxAt1080 / OUTLINE_BOX.h, c = Math.cos(p.lean), n = Math.sin(p.lean)
  const zs = [
    ...CORNERS.map(([ox, oy]) => { const dx = (ox - STAND.pivot[0]) * u, dy = (STAND.pivot[1] - oy) * u * p.stretch; return page(p, p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c)[2] }),
    ...p.hands.map((h) => page(p, h[0], h[1], h[2])[2]), ...p.feet.map((f) => page(p, f[0], f[1])[2])
  ]
  return { low: Math.min(...zs), high: Math.max(...zs) }
}

// The limb that lands: the fist or the shoe furthest along the blow, the highest, or the lowest.
function limbAt(p: StandPose, kind: Mark['kind'], dir: 1 | -1, pick: Pick): V3 {
  if (pick === 'knee') {
    // The knee of the leg that is further along the blow: where the two halves of the leg (each half of STAND.leg) meet, bent the way the pose says.
    const i = dir * p.feet[0][0] >= dir * p.feet[1][0] ? 0 : 1, o = STAND.hips[i]!, u = config.cursor.heightPxAt1080 / OUTLINE_BOX.h
    const dx = (o[0] - STAND.pivot[0]) * u, dy = (STAND.pivot[1] - o[1]) * u * p.stretch, c = Math.cos(p.lean), n = Math.sin(p.lean)
    const a: V2 = [p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c], b: V2 = [p.feet[i]![0], p.feet[i]![1] + STAND.ankle]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, half = STAND.leg / 2, h = Math.sqrt(Math.max(0, half * half - d * d / 4))
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, way = nx * dir >= 0 ? 1 : -1
    const at = page(p, (a[0] + b[0]) / 2 + nx * h * way, (a[1] + b[1]) / 2 + ny * h * way, 0)
    return [at[0] + dir * 6, at[1], at[2]]
  }
  const feet = kind === 'kick' || (kind === 'parry' && pick === 'far' && p.feet[0][1] + p.feet[1][1] > 20)
  const pts: V3[] = feet ? p.feet.map((f) => [f[0], f[1], 0] as V3) : p.hands.map((h) => [h[0], h[1], h[2]] as V3)
  const score = (v: V3): number => (pick === 'far' || pick === 'heel' || pick === 'sole' ? dir * v[0] : pick === 'high' ? v[1] : -v[1])
  const best = score(pts[0]!) >= score(pts[1]!) ? pts[0]! : pts[1]!
  const at = page(p, best[0], best[1], best[2])
  const reach = feet ? 14 : 8
  if (pick === 'sole') return [at[0] + dir * reach, at[1], at[2] + SOLE]
  return pick === 'far' ? [at[0] + dir * reach, at[1], at[2]] : [at[0] + dir * 4, at[1], at[2] + (pick === 'high' ? 8 : -6)]
}

// The hand blasts (bars 67 to 69): the frame the ball leaves the palm, the frame it lands (the cue), where on the boss (page px, px above the floor), how big.
// `dir`: which way he throws it on the page. The places on the boss are the body at rest at the sheet's place; the boss helper's answers move it.
type Blast = { leave: number; land: number; to: V3; r: number; dir: 1 | -1; both?: boolean }
const shot = (at: string, fwd: number, left: number, up: number, r: number, both = false, lead = 3): Blast => {
  const land = F(at)
  return { leave: land - lead, land, to: seat(land, fwd, left, up, 'blast'), r, dir: nose(land) === 0 ? -1 : 1, ...(both ? { both } : {}) }
}
export const BLASTS: readonly Blast[] = [
  shot('67.1', 154, 30, 200, 15), shot('67.1+', 150, 44, 150, 15), shot('67.2+', 154, 20, 215, 16),
  shot('67.3', 150, 40, 160, 16), shot('67.3e', 154, 24, 205, 16), shot('67.3+', 150, 46, 140, 17), shot('67.3a', 154, 30, 190, 17),
  shot('67.4', 150, 40, 165, 18), shot('67.4e', 154, 22, 210, 18), shot('67.4+', 150, 44, 150, 19), shot('67.4a', 154, 30, 195, 20),
  shot('69.2+', 154, 30, 190, 36, true, F('69.2+') - F('69.1'))
]
// Where a blast leaves him: the palm furthest toward the boss; for the last one the middle of both palms.
function palmAt(leave: number, both = false, flat = false, dir: 1 | -1 = 1): V3 {
  const p = (flat ? drawnAt(leave) : poseOnly(leave))!
  if (!both) return limbAt(p, 'punch', dir, 'far')
  const a = page(p, p.hands[0][0], p.hands[0][1], p.hands[0][2])
  const b = page(p, p.hands[1][0], p.hands[1][1], p.hands[1][2])
  return [(a[0] + b[0]) / 2 + 10 * dir, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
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
    return { frame: m.f, kind: m.kind, x: at[0], y: at[1], z: at[2], from: [m.dir, 0] as [number, number], force: m.force, ...(m.struck ? { struck: m.struck } : {}) }
  })
  for (const b of BLASTS) {
    const from = palmAt(b.leave, b.both, true, b.dir)
    const d = Math.hypot(b.to[0] - from[0], b.to[1] - from[1])
    out.push({ frame: b.land, kind: 'blast', x: b.to[0], y: b.to[1], z: b.to[2], from: [(b.to[0] - from[0]) / d, (b.to[1] - from[1]) / d], force: b.both ? 1 : 0.3 + 0.03 * BLASTS.indexOf(b) })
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
  // `back`: how many px behind itself the flash is told, in place of the flash's own distance.
  hits: { x: number; y: number; z: number; r: number; age: number; life: number; limb?: true; big?: true; out?: [number, number]; at?: [number, number, number]; front?: true; back?: number; along?: [number, number, number] }[]
  // Sparks thrown by his shoes while they plough the floor: each lies where it was shed (page px, px above the floor), `r` px in radius, `a` from 1 (new) to 0.
  // `dust`: a grey puff, not a spark: dark on the white floor, where a spark is not seen.
  sparks: { x: number; y: number; z: number; r: number; a: number; dust?: true; pale?: true; grey?: true; line?: [number, number, number]; near?: number; splat?: [number, number, number]; heat?: number }[]
}

// A skid's sparks: one from each shoe on every frame of the skid; each lives `life` frames, lies where the shoe was when it was shed, climbs `rise` px (never
// above his ankle: no bright thing above ankle height between the lens and him) and drifts `drift` px the way he slides. `r`: px, new and old.
// On the same frames each shoe leaves a puff of dust, which swells from `puff[0]` to `puff[1]` px as it thins (`thick`: how dense a new one is).
const SPARK = { life: 16, rise: 11, drift: 10, r: [6, 2], side: 6, along: 7, puff: [14, 40], thick: 0.85, dust: 28 } as const
// A stomp's dust is PALE (`pale`, see fx.ts): he stamps on scorched ground that glows, where the skid's dark puff was a smudge nobody read (seen on sheets Z-H 1 and 2).
const STOMP = { life: 30, puffs: 5, throw: 62, puff: [13, 42] } as const
// A hard landing (the critic on strips 1p, 12:58Z: "the dust at both shoes seen at 960"; my draw of 13:24Z: a stomp's puffs are 13 px and pale on their first
// frames, not seen on the pale floor there). Larger from the first frame, thrown out fast (`quick`: the power of its ease), grey and not pale, shorter lived.
// (The sheet critic on sheet 1q-b, 14:04Z: "No dust seen"; asked: "from 9064 low at each shoe, 30 to 50 px wide at 960, thinning and drifting over 12 to 18
// frames, still seen on 9070. Darker than the pale floor, lighter than the dark slabs." The puffs were 48 to 96 px wide and thin: a haze. They are small,
// dense and stay by the shoe: each 18 to 34 px of the page across, thrown 16 px, mid grey, 18 frames.)
const THUD = { life: 18, puffs: 5, throw: 16, puff: [9, 17], quick: 2, thick: 0.95 } as const
// The pickup: the beat of the first spark between his palms, and its size in px at the pickup and at ARMS.
const PICKUP = { at: '81.2', r: [2.5, 6] } as const
// A number from 0 to 1 that is always the same for the same two whole numbers.
const dice = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
// The furrows, for the ground: each shoe's place on the page at the first and the last frame of each skid.
export function fightSkids(): { from: number; to: number; shoes: [[V2, V2], [V2, V2]] }[] {
  all()
  return skids.map((k) => {
    const a = poseOnly(k.from)!, b = poseOnly(k.to)!
    const at = (p: StandPose, n: 0 | 1): V2 => { const v = page(p, p.feet[n][0], p.feet[n][1], 0); return [v[0], v[1]] }
    return { from: k.from, to: k.to, shoes: [[at(a, 0), at(b, 0)], [at(a, 1), at(b, 1)]] }
  })
}

// A punch, a kick or a parry flashes for ONE frame, behind the fist or the shoe, and no wider than one and a half of it: the fist (about 12 px) and the shoe
// (34 px long, 15 tall) stay dark and whole on it, and the frames after it hold the boss's sparks only. A blast bursts wide and lives `long` frames: it is far from him.
// A hammer blow (a fist that comes down on the crown: `down` of a half or more, and less than 1) is the one blow whose flash is large and lives two frames:
// the lens looks down on the helm's top there, the glove has no sky behind it, and the light under it is what it is seen against.
// `wide`, `wideMore`: the wide flash's radius in px (the sheet critic on 1g-b: at 40 + 26 x force the star was 50 px across at 960 and half of it behind the plate's
// edge; asked 100 px or more). `behind`: its middle stands this many px back from the knuckles along the blow, on the glove's far side and off the edge of the
// thing struck. `spray`: sparks thrown off a HELD contact (the Builder's ruling on strip 1h, 1:29 AM MT, and the sheet critic's: round dots lay on the glove like
// beads; asked short streaks 8 to 20 px long at 960 flying off the contact, away from the plate, gone within 4 frames, none on the glove or the arm): how many a
// held frame, px a frame (least, most), frames of life, how long a streak is (px, least and most: 8 to 20 at 960 at the side lens) and how wide (px), how far past the knuckles and how far above or
// below the row they start (clear of the glove, before the struck face), the share of their speed that is away from the thing struck, the most to either side,
// and how they fall. `core`: a small hot heart at the knuckles on a heavy blow, the brightest thing in the frame (the same ruling: 20 to 30 px at 960): its
// radius on each held frame, px past the knuckles, and how bright. Both `past` are counted from the KNUCKLES AS THEY ARE DRAWN on the frame (trial 1i: counted
// from the contact's row, the core lay on the back of the glove and inside it, and the streaks began on the glove). `knuckles`: where the front of the fist is
// from the wrist, px along the blow and px up (MEASURED on trials 1i and 1j at the side lens: the glove's front edge is 25 px past the wrist and its middle 6 px
// above it; the fist goes on with the plate over the held frames): the core on the knuckles, the streaks born on the struck face `off` px above or below
// them. A streak is drawn longer than `long` by its own flight inside the open shutter: 8 to 16 px a frame and 3 to 7 long is 10 to 21 px at 960 at the side lens.
// The sheet critic on strip 1i (09:11Z): streaks are born on the first `births` held frames only, so that none of them is left when he has gone (a sheaf of
// dashes hung at the plate on 9042); the lower ones fly toward the south, where the film's lens is, and are told `near` px nearer the lens (they come out from
// under the foot of the thing struck). The core is a splat flat against the thing struck (fx.ts), 9 px on the contact, half on the next frame, a third on the
// last; its flat side is `past` px beyond the knuckles and it is half as deep as wide, so that it lies over the foremost px of the glove only; it is told
// `near` px nearer the lens (at its own depth the glove and the plate's near edge hid all of it: my own draw of 8194712e).
const HIT = { long: 8, fist: 9, shoe: 11, knee: 21, blast: 24, blastMore: 70, wide: 70, wideMore: 60, behind: 12, lead: 9, hammer: 6, toe: 5, heel: 8, under: 9, knuckles: [25, 6], spray: { n: 8, births: 2, speed: [8, 16], life: 2, long: [2, 11], wide: 1.5, past: 1, off: 19, back: [0.1, 0.3], out: [0.55, 0.85], side: 0.45, fall: 1.2, near: 40 }, core: { r: [9, 4.5, 3], past: 3, a: 3, near: 90 } } as const
// Two blows of the flurry are told with a wide flash, ONE frame each: the kick of 9180 and the double fist of 9190, the biggest blow (the Builder's rule of
// December 1 after the sheet critic's rulings on sheets C24a, C24d and C28, and his ruling on sheet C36b: the wide flash of 9173 moves to 9190, set on the
// boss at the place of contact and behind the gloves, never over them; on every other blow a small star at the knuckles, the glove whole and black on or
// beside the lamp, never inside a white core). Under a blow that comes DOWN the flash's middle is `HIT.under` px past the knuckles along the blow, on the
// thing struck: with its middle at the knuckles the two gloves stood inside the white heart and were washed out (seen on the draft frame).
// Sheet A-film2 (the sheet critic, 02:33Z December 2): black limbs on a black machine are not read; at each contact the limb that lands must stand against
// something light. So every HEAVY blow of a fist or a shoe (`WIDE_FROM` of force or more) is told with the wide flash, behind the limb and never over it.
const WIDE_FROM = 0.6
// The small star of a plate that springs back (see fightFxIn and `sprung`): `r` as a light fist's star.
// The Builder's ruling after his own view of sheet 1m-w (December 2, 5:31 AM MT): "WITHOUT the star. ... In its place 3 to 5 sparks thrown off the plate
// toward him, gone in 3 frames": `on` false, and `sparks`, each [degrees above the line from the plate toward him, px a frame, px long], unlike in slant, speed
// and length, none along his struck arm (which trails toward the plate about level); they live `life` frames from the frame the plate springs.
// (The sheet critic on strips 1p: "a small cluster ... at 960 whole I find them only because I look for them": longer, faster, 2 px wide.)
// (The boss helper, 13:03Z: with its spring the plate's face stands at about page x 782 on 9045, 14 px nearer him than at the contact: `back` 16.)
// (My draw of 13:12Z, join cec99563: at `back` 16 and 2 wide the four lay against the plate's own grey teeth, pale and 1 to 2 px thin at 960: found only when
// looked for. So they start 4 px nearer him, wider and half as long again, and steeper, so that none lies over the front of his fist or along his arm.)
// (The sheet critic on sheet 1q-a, 14:07Z: "On 9045 the plate is on him: its edge at his near barb or within 10 px of his card, the sparks at that place";
// "Sparks 35 to 50 px long on 9045, to nothing by 9047, warm so they tell against the pale card." My draw of 14:35Z, join f42b4a86: with the plate on him
// his folded fist stands where the knuckles stood and the four lay over the glove. They start `down` px lower, at his near barb, and one alone goes up,
// over his pale card; the others go down and out, before his legs.)
// (The sheet critic on sheet 1r-a, round two, 16:54Z: "The sparks on 9045 are weak: strokes of about 12 px at the wheel, lost in the whole frame against the
// bright ground. On 9046 they are seen; on 9047 none"; asked, by the Builder's rule of 4 short and no star: "20 to 30 px at 960, seen in the whole frame;
// fewer on 9046; one or two on 9047". MEASURED on that draw: thrown back toward him they were born behind his own card and barb. Each spark: the way it is
// thrown (degrees up from level; 0 is back along the blow, past 90 it leans toward the thing struck), px a frame, how long, how many frames it lives. They
// are thrown up and down the plate's face from the seam between the plate and his near edge, before the dark plate and its wheel, `near` px nearer the
// lens than the seam and `lead` of a frame's flight out on their first frame.)
// (My own test on the local commit, 2026-12-02 19:01Z, MEASURED: thrown 118 degrees round, the first spark stood 815 px of the page east on 9047, 32 px on the
// boss's side of where the knuckles had stood; the Builder's rule is "thrown off the plate toward him" and the test holds each within 25 px of that place. It
// is thrown 105 degrees round: 803 on 9047. The last is 14.1 long, not 14: 20 px at 960, the least the critic asked.)
const SPRING = { on: false, back: 8, down: 20, r: 9, life: 3, fall: 1.1, wide: 3.5, near: 40, lead: 0.5, sparks: [[105, 20, 20, 3], [82, 22, 16, 2], [-100, 18, 18, 3], [-122, 22, 14.1, 1]] } as const
const told = (b: { kind: string; force: number }): boolean => b.kind !== 'blast' && b.force >= WIDE_FROM
// A shoe that lands LEVEL (the kick from above of 9186: its sole flat on the lamp's top, the toe toward the boss): the row is the sole's middle, and the
// star 5 px past it along the blow stood under the shoe, 60 film px from the toe (the sheet critic on sheet C35). There the star is moved to the toe as it
// is drawn: page px toward him and px up, measured on the frame. Nothing else moves: the row stays.
// The hammer of 9177 (the sheet critic's ruling on sheets C43a and C43b: "the star beside the glove, not over it"): 3 px further from him, where its rays
// end at the glove's edge.
export const TOE_STAR: Readonly<Record<number, readonly [number, number]>> = {}
// The limb that lands, as it is drawn on the frame of the blow: the fist (or the shoe) nearest the contact, page px and px above the floor.
const landed = (b: { frame: number; kind: string; x: number; y: number; z: number }, at = b.frame): V3 | null => {
  const p = poseOnly(at)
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
export function fightFxIn(film: number): FightFx {
  const now = poseOnly(film)
  if (!now) return { ghosts: [], blasts: [], hits: [], sparks: [] }
  const ghosts: FightFx['ghosts'] = []
  const blasts: FightFx['blasts'] = []
  for (const b of BLASTS) {
    if (film < b.leave || film >= b.land + BALL.stays) continue
    const from = palmAt(b.leave, b.both, false, b.dir)
    const t = Math.min(1, (film - b.leave) / (b.land - b.leave))
    const s = Math.max(0, t - BALL.tail)
    const along = (k: number): V3 => [from[0] + (b.to[0] - from[0]) * k, from[1] + (b.to[1] - from[1]) * k, from[2] + (b.to[2] - from[2]) * k]
    blasts.push({ from: along(s), to: along(t), r: b.r, age: film - b.leave, ...(film >= b.land ? { hit: true } : {}) })
  }
  const hits: FightFx['hits'] = []
  for (const b of BLOWS) {
    if (b.kind === 'blast') { if (film >= b.frame && film < b.frame + HIT.long) hits.push({ x: b.x, y: b.y, z: b.z, r: HIT.blast + HIT.blastMore * b.force, age: film - b.frame, life: HIT.long }) }
    else if (film >= b.frame && film < b.frame + (told(b) ? holds.get(b.frame) ?? 1 : 1)) {
      // The row is the knuckles of the glove that lands (its middle is `landed`, 8 px back), or the sole of the shoe. The small star stands `HIT.lead` px
      // past the knuckles along the blow (a shoe's on the sole) and is drawn in FRONT of glove and lamp (`front`, see fx.ts): its heart is past the glove's
      // edge, on the thing struck, and the glove stays whole and black beside it. The wide flash stands at the knuckles (8 px behind a sole) and is told
      // just behind them (`at`), so that the limb is black before it.
      const carry = fightCarryAt(b.frame), wrist = landed(b), wide = told(b), kick = b.kind === 'kick'
      const row: V3 = [b.x, b.y, b.z]
      const d: V3 = wrist ? [row[0] - wrist[0], row[1] - wrist[1], row[2] - wrist[2]] : [0, 0, 0], far = Math.hypot(d[0], d[1], d[2]) || 1
      const on = (k: number): V3 => [row[0] + (d[0] / far) * k, row[1] + (d[1] / far) * k, row[2] + (d[2] / far) * k + carry]
      // A hammer's leading edge is the heel of the fist, nearer the row than a straight blow's knuckles: 6 px (the sheet critic on sheet C32: at 9 the star
      // stood clear of the hand on 9177; at 3 it stood on the glove). A kick's star stands `HIT.toe` px past the sole, at its edge and not over the shoe.
      const at = on(wide && (kick || (b.down ?? 0) > 0.5) ? HIT.under : wide ? -HIT.behind : 0), lead = on(kick ? HIT.toe : (b.down ?? 0) > 0.5 ? HIT.hammer : HIT.lead), toe = TOE_STAR[b.frame] ?? [0, 0]
      const star: V3 = [lead[0] + toe[0], lead[1], lead[2] + toe[1]]
      // The wide flash lives as long as the contact is held (the sheet critic on strip 1b: the glove outlined on every contact frame), smaller on each frame.
      const life = holds.get(b.frame) ?? 1, near = marks.find((m) => m.f === b.frame && m.kind !== 'parry')?.near
      // A knee's flash is small and short (the sheet critic on strip 2e-a: the star on 9097 was larger than he is; 60 px or less at 960 on the contact, half of
      // that on the next frame, none on the third): `HIT.knee` px, two frames.
      const knee = marks.some((m) => m.f === b.frame && m.pick === 'knee')
      if (wide && knee) { if (film - b.frame < 2) hits.push({ x: at[0], y: at[1], z: at[2], r: HIT.knee, age: film - b.frame, life: 2, limb: true, big: true, at, ...(near === undefined ? {} : { back: near }), ...(wrist ? { along: d } : {}) }) }
      else if (wide) hits.push({ x: at[0], y: at[1], z: at[2], r: HIT.wide + HIT.wideMore * b.force, age: film - b.frame, life, limb: true, big: true, at, ...(near === undefined ? {} : { back: near }), ...(wrist ? { along: d } : {}) })
      else hits.push({ x: star[0], y: star[1], z: star[2], r: kick ? HIT.shoe : HIT.fist, age: 0, life: 1, limb: true, front: true })
    }
  }
  const sparks: FightFx['sparks'] = []
  // The spray off a held contact (the sheet critic on 1g-b: a spray of sparks off the contact on 9039 to 9041): from the frame of the blow, each spark thrown up
  // or down within 50 degrees of the upright, a little along the blow and never against it, falling as it goes. They start past the knuckles, on the thing struck.
  for (const b of BLOWS) {
    const held = holds.get(b.frame) ?? 1, S = HIT.spray, age = film - b.frame
    const births = Math.min(held, S.births)
    // The plate that springs back and throws him (43.3; the sheet critic on strip 1l: "Show the cause: ... one small burst of one frame on the plate's face where
    // the fist was, smaller than the star on 9039"): a small star on the frame he is thrown on (`sprung`), where the knuckles stood on the contact, `SPRING.back` px
    // nearer him (the plate ends its spring before the place it was struck at). The critic's own view, drawn with and without for the Builder: `SPRING.on`.
    const off = sprung.get(b.frame)
    if (off !== undefined && film >= off && film < off + SPRING.life) {
      const w = landed(b)
      if (w) { const d: V3 = [b.x - w[0], b.y - w[1], b.z - w[2]], far = Math.hypot(d[0], d[1], d[2]) || 1, n = HIT.knuckles[0] - SPRING.back
        const at: V3 = [w[0] + (d[0] / far) * n, w[1] + (d[1] / far) * n, w[2] + fightCarryAt(b.frame) + (d[2] / far) * n + HIT.knuckles[1] - SPRING.down]
        if (SPRING.on && film < off + 1) hits.push({ x: at[0], y: at[1], z: at[2], r: SPRING.r, age: 0, life: 1, limb: true, front: true })
        const a = film - off
        for (const [deg, v, long, life] of SPRING.sparks) {
          if (a >= life) continue
          const t = (deg * Math.PI) / 180, flat = Math.hypot(d[0], d[1]) || 1
          const way: V3 = [-(d[0] / flat) * Math.cos(t) * v, -(d[1] / flat) * Math.cos(t) * v, Math.sin(t) * v], go = a + SPRING.lead
          const now: V3 = [way[0], way[1], way[2] - 2 * SPRING.fall * a], k = long / (Math.hypot(now[0], now[1], now[2]) || 1)
          sparks.push({ x: at[0] + way[0] * go, y: at[1] + way[1] * go, z: Math.max(2, at[2] + way[2] * go - SPRING.fall * a * a), r: SPRING.wide, a: 1 - a / (life + 1), near: SPRING.near, line: [now[0] * k, now[1] * k, now[2] * k], heat: 1 })
        }
      }
    }
    if (b.kind === 'blast' || !told(b) || held < 2 || age < 0 || age >= Math.max(held, births + S.life - 1)) continue
    const wrist = landed(b)
    if (!wrist) continue
    // A shoe or a knee lands on the contact's own row and goes along the page (the trial top view of 9097: counted from the shoe, the knee's core stood off the joint).
    const kick = b.kind === 'kick', carry = fightCarryAt(b.frame)
    const d: V3 = kick ? [marks.find((m) => m.f === b.frame && m.kind !== 'parry')?.dir ?? (Math.sign(b.x - wrist[0]) || 1), 0, 0] : [b.x - wrist[0], b.y - wrist[1], b.z - wrist[2]], far = Math.hypot(d[0], d[1], d[2]) || 1
    // The knuckles as they are drawn on a held frame (he presses in after the contact), and a point `k` px past them along the blow.
    const past = (g: number, k: number): V3 => {
      if (kick) return [b.x + d[0] * k, b.y, b.z + carry]
      const w = landed(b, b.frame + Math.min(held - 1, Math.max(0, g))) ?? wrist, n = HIT.knuckles[0] + k
      return [w[0] + (d[0] / far) * n, w[1] + (d[1] / far) * n, w[2] + carry + (d[2] / far) * n + HIT.knuckles[1]]
    }
    const core = HIT.core, big = b.force >= 0.6 && age < Math.min(held, core.r.length)
    if (big) { const c = past(Math.floor(age), core.past); sparks.push({ x: c[0], y: c[1], z: c[2], r: core.r[Math.floor(age)]!, a: core.a, splat: [d[0] / far, d[1] / far, d[2] / far], heat: Math.floor(age), near: core.near }) }
    for (let i = 0; i < S.n * births; i++) {
      const born = Math.floor(i / S.n), a = age - born
      if (a < 0 || a >= S.life) continue
      const o = past(born, S.past)
      const up = i % 2 ? 1 : -1, tilt = (dice(b.frame + i, 3) - 0.5) * 1.4, v = S.speed[0] + (S.speed[1] - S.speed[0]) * dice(b.frame + i, 5)
      const south = Math.sign(d[0]) || 1
      // The sheet critic on strip 1o (12:27Z): "a rain of straight upright strokes of one length"; asked: "unlike length and slant, a few thrown outward from
      // the contact". Two of each eight are thrown OUTWARD, back along the blow at 30 to 55 degrees off the struck face, one above the fist and one below.
      const out = i % 8 === 2 || i % 8 === 5
      const back = out ? S.out[0] + (S.out[1] - S.out[0]) * dice(b.frame + i, 9) : S.back[0] + (S.back[1] - S.back[0]) * dice(b.frame + i, 9), side = up < 0 ? south * (0.6 + 0.8 * dice(b.frame + i, 13)) * S.side : (dice(b.frame + i, 13) - 0.5) * 2 * S.side
      // The way it flies (page px a frame): away from the thing struck along the blow, to either side across it, and up or down the struck face.
      const way: V3 = [-(d[0] / far) * back * v - (d[1] / far) * side * v, -(d[1] / far) * back * v + (d[0] / far) * side * v, up * Math.cos(tilt) * v]
      const go = a + 0.35
      sparks.push({ x: o[0] + way[0] * go, y: o[1] + way[1] * go, z: Math.max(2, o[2] + up * S.off + way[2] * go - S.fall * a * a), r: S.wide, a: 1 - a / (S.life + 1), ...(up < 0 ? { near: S.near } : {}), line: ((w: V3): V3 => { const n = (S.long[0] + (S.long[1] - S.long[0]) * dice(b.frame + i, 17)) / (Math.hypot(w[0], w[1], w[2]) || 1); return [w[0] * n, w[1] * n, w[2] * n] })([way[0], way[1], way[2] - 2 * S.fall * a]) })
    }
  }
  // A thing struck aside and a strike of the boss's that he blocks: a small star on the limb that takes it, on that frame.
  for (const m of marks) if (m.kind === 'parry' && film >= m.f && film < m.f + 1) { const at = limbAt(drawnAt(m.f)!, m.kind, m.dir, m.pick); hits.push({ x: at[0], y: at[1], z: at[2] + fightCarryAt(m.f), r: HIT.fist, age: 0, life: 1, limb: true }) }
  for (const k of skids) {
    if (film < k.from || film >= k.to + SPARK.dust) continue
    const end = poseOnly(k.to)!, start = poseOnly(k.from)!, way = Math.sign(end.x - start.x) || 1
    for (let g = Math.max(k.from, film - SPARK.dust + 1); g <= Math.min(k.to, film); g++) {
      // The dust hangs longer than a spark burns: the trail behind him is dust, the sparks are at his shoes.
      const p = poseOnly(g)!, age = (film - g) / SPARK.life, old = (film - g) / SPARK.dust
      for (const n of [0, 1] as const) {
        // `v`: the sole where it was when this was shed, on the slab it stood on (the floor heaves: a puff at the page's own level would lie under a lifted slab).
        const v = page(p, p.feet[n][0], p.feet[n][1], 0), d = dice(g, n), e = dice(g + 0.5, n), c = dice(g + 0.25, n + 2)
        const x = v[0] + (c - 0.5) * 2 * SPARK.along, y = v[1] + (e - 0.5) * 2 * SPARK.side
        sparks.push({ x: x + way * SPARK.drift * 0.4 * old, y, z: v[2] + 3 + (SPARK.rise - 3) * old, r: SPARK.puff[0] + (SPARK.puff[1] - SPARK.puff[0]) * old * (0.7 + 0.3 * d), a: SPARK.thick * (1 - old) * (0.7 + 0.3 * c), dust: true })
        // A spark from two frames in three, each of its own size.
        if (d > 0.34 && age < 1) sparks.push({ x: x + way * SPARK.drift * age * (0.4 + d), y, z: v[2] + 2 + SPARK.rise * age * (0.3 + 0.7 * d), r: (SPARK.r[0] + (SPARK.r[1] - SPARK.r[0]) * age) * (0.6 + 0.8 * e), a: 1 - age })
      }
    }
  }
  // A stomp: `STOMP.puffs` puffs of dust from each shoe, thrown out along the floor both ways from the sole; they swell and thin over `STOMP.life` frames. Dust only.
  for (const g of stomps) {
    const hard = thuds.has(g), D = hard ? THUD : STOMP
    if (film < g || film >= g + D.life) continue
    const p = poseOnly(g)!, old = (film - g) / D.life, out = 1 - (1 - old) ** (hard ? THUD.quick : 2)
    for (const n of [0, 1] as const) {
      const v = page(p, p.feet[n][0], p.feet[n][1], 0)
      for (let i = 0; i < D.puffs; i++) {
        const d = dice(g + i, n), e = dice(g + i + 0.5, n), way = i % 2 ? 1 : -1
        sparks.push({ x: v[0] + way * (6 + D.throw * (0.4 + 0.6 * d)) * (hard ? 0.25 + 0.75 * out : out), y: v[1] + (e - 0.5) * 2 * SPARK.side, z: v[2] + 3 + (SPARK.rise - 3) * old * d, r: D.puff[0] + (D.puff[1] - D.puff[0]) * out * (0.6 + 0.4 * e), a: hard ? THUD.thick * (1 - old) ** 0.7 : SPARK.thick * (1 - old) * (0.6 + 0.4 * d), dust: true, ...(hard ? { grey: true as const } : { pale: true as const }) })
      }
    }
  }
  // The pickup's spark (81.2): one small ball between his palms from the pickup to ARMS. It flickers and grows from `r[0]` to `r[1]` px; it never leaves his hands.
  const lit = SCORE.base + beatAt(PICKUP.at)
  if (film >= lit && film < FIGHT.until) {
    const a = page(now, now.hands[0][0], now.hands[0][1], now.hands[0][2]), b = page(now, now.hands[1][0], now.hands[1][1], now.hands[1][2])
    const t = (film - lit) / Math.max(1, FIGHT.until - 1 - lit), at: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
    blasts.push({ from: at, to: at, r: (PICKUP.r[0] + (PICKUP.r[1] - PICKUP.r[0]) * t) * (0.8 + 0.4 * dice(film, 7)), age: film - lit })
  }
  return { ghosts, blasts, hits, sparks }
}
// Where and when each of the last ten beats begins: for the list of events (events.ts) and for whoever draws the ground under him.
export function fightTail(): { stance: number; breathIn: number; hold: number; spark: number; at: V2 } {
  return { stance: SCORE.base + beatAt('79.1'), breathIn: SCORE.base + beatAt('80.1'), hold: SCORE.base + beatAt('80.3'), spark: SCORE.base + beatAt(PICKUP.at), at: [MARK.x, MARK.y] }
}

export const fightKeys = (): readonly { f: number }[] => all()

LAID = true

// Two counts of frames. `...In` take the fight's OWN frame (8868 at bar 42 beat 1, on by the bars of the track to FIGHT.until): every number in this folder, in the
// cue sheet, in BLOWS and in the events is in that count. `...At` take the frame as the film FILE has it and put it through the fight's clock (score.ts, set by
// whoever wires the fight's length into the file); with no clock set the two counts are one, and the two families give the same INSIDE THE FIGHT'S ROOM.
// The room in the file ends on the frame before the finish begins (CUE.ARMS). From that frame on every `...At` gives nothing, with a clock or without one: the
// stand, the fire, the walk, the landing and the press are not the fight's, and with no clock the long score would run on over them in the file's count (the
// wiring helper's find of 2026-12-02: sparks on 9668 to 9715, a star by the Submit button on 10411 to 10413).
export const fightRoom = (film: number): boolean => film < CUE.ARMS
export const fightPoseAt = (film: number): StandPose | null => (fightRoom(film) ? fightPoseIn(fightClock(film)) : null)
export const fightPlaceAt = (film: number): [number, number, number] | null => (fightRoom(film) ? fightPlaceIn(fightClock(film)) : null)
export const fightLiftAt = (film: number): [number, number] => (fightRoom(film) ? fightLiftIn(fightClock(film)) : [0, 0])
export const fightFxAt = (film: number): FightFx => (fightRoom(film) ? fightFxIn(fightClock(film)) : { ghosts: [], blasts: [], hits: [], sparks: [] })

// For tests and sheets: his four limbs as posed on a film frame, each as [the way it points in his own plane, degrees (0 toward page-right, 90 up), how long it
// is drawn] from its own shoulder or hip: the left arm, the right arm, the left leg, the right leg (facing right the left ones are the rear ones).
export function fightLimbsIn(film: number): [V2, V2, V2, V2] | null {
  const p = fightPoseIn(film)
  if (!p) return null
  const u = config.cursor.heightPxAt1080 / OUTLINE_BOX.h, c = Math.cos(p.lean), n = Math.sin(p.lean)
  const root = (o: V2): V2 => { const dx = (o[0] - STAND.pivot[0]) * u, dy = (STAND.pivot[1] - o[1]) * u * p.stretch; return [p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c] }
  const one = (o: V2, to: readonly number[]): V2 => { const s = root(o); return [(Math.atan2(to[1]! - s[1], to[0]! - s[0]) * 180) / Math.PI, Math.hypot(to[0]! - s[0], to[1]! - s[1])] }
  return [one(STAND.shoulders[0], p.hands[0]), one(STAND.shoulders[1], p.hands[1]), one(STAND.hips[0], p.feet[0]), one(STAND.hips[1], p.feet[1])]
}
// The least angle between any two of them, degrees.
export function fightLimbGapIn(film: number): number {
  const l = fightLimbsIn(film)
  if (!l) return 180
  let least = 180
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const d = Math.abs(l[i]![0] - l[j]![0]) % 360; least = Math.min(least, d > 180 ? 360 - d : d) }
  return least
}
