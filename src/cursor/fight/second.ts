import { PAGE, PANES } from '../../arena/layout'
import { HOLES, onEdge } from '../../arena/wounds/plan'
import { GRID } from '../../scenes/fight/clock/table'
import { POSES, STAND, mixPose, shoulderOf, type StandPose, type V2, type V3 } from '../stand/rig'
import { LAID, figAt, laidOut, type FigKey } from './figure'
import { HUSH } from './hush'
import { HERO, beat, type Ease } from './plain'
import { PLACES } from './places'

// His keys with limbs for bars 35 through 41 of the longer fight, counted in that plan's own bars, ending on the first picture of its bar 42. Every place under SECOND_PLACE is one figure; a place the hull carries him to is named for the hull's part and moves with it. Nothing draws from this file until a scene calls it.
type Spot = { x: number; y: number; h: number }
type Key = FigKey & { up?: number }
const FRAMES = GRID.beatSeconds * GRID.fps
const F = 1 / FRAMES
const picture = (b: number): number => (Math.round(b * FRAMES) + 0.02) / FRAMES
const ahead = (b: number): number => (Math.round(b * FRAMES) - 0.02) / FRAMES

const SIZE = HERO.scale
const NOSE = PLACES.hull[0] - PLACES.eye[0], CAP = PLACES.button[2]
const HULL35 = { x: 700, y: 704 } as const, HULL37 = { x: 800, y: 691 } as const
const EYE = 230, RIDES = 88, LID = 126, SLOPE = 0.1305, SHORT = 68, FINGERS = 22
const WORD: Spot = { x: HULL35.x, y: HULL35.y, h: CAP }
const SEAT: Spot = { x: HULL35.x - RIDES, y: HULL35.y, h: LID }
const GUN0: Spot = { x: 89, y: 82, h: 0 }, GUN3: Spot = { x: 1824, y: 981, h: 0 }
const CRATER = { x: 457, y: 701 } as const
const HELM: Spot = { x: HULL37.x - NOSE, y: HULL37.y, h: EYE }
const RECOILS: Spot = { x: 400, y: 690, h: 0 }, ROUNDS = 70, GAINS = 4.5, LEAPS = 18, SHEDS = 0.77, COCKS = 3, FLATTENS = 11
const REEL = [{ n: 0, x: 1160, y: 722, a: 180 }, { n: 10, x: 1140, y: 706, a: 158 }, { n: 18, x: 1124, y: 693, a: 140 }] as const
const WIDE = { x: 60, y: 190 } as const
const CROWN = 100, NEAR = 222, BERTH = 255, SWINGS = 14, COMES = -10, GOES = 90, SKIMS = 165, CRESTS = 270
const reels = (n: number): { x: number; y: number; a: number } => {
  const i = n < REEL[1].n ? 0 : 1, p = REEL[i]!, q = REEL[i + 1]!, t = (n - p.n) / (q.n - p.n)
  return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, a: ((p.a + (q.a - p.a) * t) * Math.PI) / 180 }
}
const circles = (n: number): Spot => {
  const p = reels(n), t = n / SWINGS, deg = COMES + (GOES - COMES) * t, f = (deg * Math.PI) / 180, w = Math.min(1, Math.max(0, deg) / 60), r = NEAR + (BERTH - NEAR) * w * w * (3 - 2 * w), ax = Math.cos(p.a), ay = Math.sin(p.a)
  return { x: p.x + CROWN * ax + r * (Math.cos(f) * ax + Math.sin(f) * ay), y: p.y + CROWN * ay + r * (Math.cos(f) * ay - Math.sin(f) * ax), h: SKIMS + (CRESTS - SKIMS) * t ** 1.5 }
}
const DIVES = circles(0), OVER = circles(SWINGS)
const FACES: Spot = { x: 1470, y: 640, h: 0 }
const BACKS: Spot = { x: FACES.x + 14, y: FACES.y - 6, h: 0 }, GIVES = 12
const TRENCH = { x: 1540, y: 620 } as const
const END: Spot = { x: 1845, y: 630, h: 0 }
const SIDE: Spot = { x: 1217, y: 773, h: 200 }
const DROPS: Spot = { x: 1200, y: 830, h: 0 }, LIP: Spot = { x: 1100, y: 940, h: 0 }
const SWIPE: Spot = { x: 1115, y: 895, h: 160 }
const MEETS = HUSH[0]!
const TOUCH: Spot = { x: MEETS.x, y: MEETS.y, h: MEETS.h ?? 0 }
const TOPS = { thrown: 420, bolt: 450, hop: 120, trench: 45 } as const
const MOUTH = HOLES.find((o) => o.kind === 'gun' && Math.hypot(o.x + PAGE.w / 2 - GUN3.x, PAGE.h / 2 - o.y - GUN3.y) < 1)!
const OUTSIDE = 1.14, RESTS = 2, LIFTS = 22, GRIPS = [3.55, 4.9] as const, INSIDE = 25, HEAVE = -11
const rim = (angle: number): V3 => {
  const e = onEdge(MOUTH, angle, OUTSIDE)
  return [(e.x + PAGE.w / 2 - GUN3.x) / SIZE, RESTS, (PAGE.h / 2 - e.y - GUN3.y) / SIZE]
}

const WHEN = {
  begins: beat(35, 1), walks: beat(35, 1), reaches: beat(35, 3), stops: beat(35, 4), burst: beat(36, 1), gun: beat(36, 2.5), knee: beat(36, 3), up: beat(36, 4), leaps: beat(36, 4.5),
  punch: beat(37, 3), follows: beat(37, 4), dives: beat(38, 1), lands: beat(38, 2), hops: beat(38, 3.5), rows: beat(38, 4), bolt: beat(39, 2.5), hole: beat(39, 4), kneels: beat(40, 1), palms: beat(40, 2),
  flies: beat(40, 2.5), blast: beat(40, 4), falls: beat(40, 4.5), spent: beat(41, 1), fists: beat(41, 3), swipe: beat(41, 4), breaks: beat(41, 4.5), joins: beat(42, 1)
} as const
export const SECOND_AT = WHEN

const flip = (v: V2): V2 => [-v[0], v[1]]
const flip3 = (v: V3): V3 => [-v[0], v[1], v[2]]
export const mirrored = (p: StandPose): StandPose => ({
  ...p, hip: flip(p.hip), lean: -p.lean, hands: [flip3(p.hands[1]), flip3(p.hands[0])], grip: [p.grip[1], p.grip[0]],
  feet: [flip(p.feet[1]), flip(p.feet[0])], toes: [-p.toes[1], -p.toes[0]], pitch: [p.pitch[1], p.pitch[0]], knees: [-p.knees[1], -p.knees[0]],
  ...(p.jaw ? { bear: Math.PI - (p.bear ?? 0) } : {})
})
const loose = (p: StandPose, o: Partial<StandPose>): StandPose => ({ ...p, jaw: 0, taut: 0, gape: 0, bear: 0, strain: 0.4, ...o })

const READY = POSES.ready
const PACES: StandPose = { ...READY, hip: [3, 29], feet: [[-20, 0], [22, 5]] }
const FLUNG: StandPose = { ...READY, hip: [0, 28], lean: 0.25, hands: [[-62, 52, 6], [64, 54, 6]], grip: [0, 0], feet: [[-22, 4], [24, 2]], stretch: 1.05 }
const TOSSED: StandPose = { ...FLUNG, hands: [FLUNG.hands[0], [24, 70, 6]] }
const LIMP: StandPose = { ...POSES.spent, hands: [[-44, 40, 5], [50, 36, 5]], feet: [[-18, 6], [20, 2]] }
const RISEN: StandPose = { ...READY, hip: [0, 33], hands: [[-40, 46, 5], [42, 48, 5]] }
const COILS: StandPose = { ...READY, hip: [0, 21], lean: -0.25, hands: [[-30, 26, 6], [30, 26, 6]], grip: [1, 0.3], feet: [[-20, 0], [22, 0]], stretch: 0.95 }
const COCKED: StandPose = { ...COILS, hip: [-4, 16], lean: -0.45, hands: [[-56, 34, 8], [34, 20, 6]] }
const level = (deg: number): StandPose => loose(laidOut(deg), { grip: [1, 1] })
const DRAWN: StandPose = { ...level(0), hands: [[-12, 10, 10], [62, -12, 12]], strain: 0.8 }
const PUNCH: StandPose = { ...level(0), hands: [[86, -2, 10], [20, -12, 12]], stretch: POSES.fireOver.stretch, strain: 1 }
const TUCKS: StandPose = { ...READY, hip: [0, 14], lean: -0.9, hands: [[18, 10, 8], [24, 4, 8]], grip: [1, 1], feet: [[-4, 2], [10, 0]], knees: [1, 1], stretch: 0.95 }
const CROUCH: StandPose = { ...READY, hip: [2, 19], lean: -0.2, hands: [[-36, 22, 5], [40, 24, 5]], feet: [[-24, 0], [26, 0]], stretch: 0.95 }
const TURNED: StandPose = mirrored(READY)
const HOPS: StandPose = { ...TURNED, hip: [0, 24], hands: [[-40, 50, 5], [42, 52, 5]], feet: [[-14, 10], [16, 12]] }
const SETS: StandPose = { ...CROUCH, hip: [0, 16], hands: [[-40, 14, 5], [44, 16, 5]] }
const SHIES: StandPose = { ...TURNED, hip: [6, 24], lean: -0.25, feet: [[-16, 0], [28, 6]] }
const RUN_A: StandPose = { ...READY, hip: [8, 26], lean: -0.42, hands: [[-30, 30, 6], [44, 44, 6]], grip: [1, 1], feet: [[-34, 10], [30, 0]], toes: [1, 1], pitch: [0.9, -0.2], knees: [1, 1] }
const RUN_B: StandPose = { ...RUN_A, hands: [[40, 44, 6], [-26, 30, 6]], feet: [[30, 0], [-34, 10]], pitch: [-0.2, 0.9] }
const BOUNDS: StandPose = { ...RUN_A, feet: [[-40, 8], [38, 10]], pitch: [0.6, -0.4] }
const BRAKES: StandPose = { ...READY, hip: [-2, 27], lean: 0.12, feet: [[-10, 0], [26, 0]], toes: [1, 1], knees: [1, 1] }
const BLOWN: StandPose = { ...POSES.spent, hip: [0, 28], lean: 0.5, hands: [[-56, 40, 5], [-48, 26, 5]], feet: [[-30, 8], [-22, -2]], stretch: 1.04 }
const CUP0: StandPose = mirrored(POSES.charge0)
const CUPS: StandPose = { ...CUP0, feet: [[-INSIDE, 0], CUP0.feet[1]] }
const HIPS: StandPose = mirrored({ ...laidOut(0), hands: [[-14, -10, 12], [-8, -18, 13]], gape: 0.8, bear: 2.6, taut: 0, strain: 0.4, grip: [0.3, 0.3] })
const BLAST: StandPose = mirrored(laidOut(0))
const SAGS: StandPose = { ...POSES.spent, hip: [2, 24], stretch: 0.95 }
const GASPS: StandPose = { ...POSES.spent, hip: [0, 31], lean: 0.02, hands: [[-39, 30, 5], [48, 29, 5]], stretch: 1 }
const GASPED: StandPose = { ...GASPS, hip: [0, 30], hands: [[-42, 37, 5], [51, 36, 5]] }
const FOLDS: StandPose = { ...POSES.spent, hip: [4, 19], lean: -0.42, hands: [[-38, 24, 5], [48, 22, 5]], stretch: 0.95 }
const FOLDED: StandPose = { ...FOLDS, hands: [[-30, 8, 5], [42, 6, 5]] }
const STARTS: StandPose = { ...POSES.spent, hip: [-1, 28], lean: 0.08, hands: [[-36, 22, 5], [44, 22, 5]], stretch: 0.99 }
const LOOKS: StandPose = { ...POSES.spent, lean: 0, hands: [[-36, 22, 5], [44, 22, 5]], stretch: 0.99 }
const GUARD: StandPose = { ...READY, hip: [0, 27], lean: -0.05, hands: [[-30, 48, 7], [32, 50, 7]], grip: [1, 1], strain: 0.5 }
const SHRINKS: StandPose = { ...LOOKS, hip: [-9, 24], lean: 0.3, hands: [[-39, 35, 5], [41, 37, 5]] }
const WARY: StandPose = { ...GUARD, hip: [-7, 26], lean: 0.06, feet: [[-27, 0], [13, 0]] }
const NEARS: StandPose = { ...GUARD, hip: [4, 24], lean: -0.16, feet: [[-15, 0], [21, 0]] }
const WOUND: StandPose = { ...GUARD, hip: [-9, 18], lean: 0.12, hands: [[-48, 40, 7], [8, 46, 7]], stretch: 0.95, strain: 0.8 }
const PROPPED: StandPose = mixPose(LAID, POSES.knees, 0.35)
const SHOVES: StandPose = { ...POSES.knees, hip: [6, 22], lean: -0.35, hands: [[-10, 13, 6], [30, 3, 6]], feet: [[-30, 0], [14, 0]], toes: [-1, 1], pitch: [1.2, 0] }
const SLIPPED: StandPose = { ...SHOVES, hip: [10, 13], lean: -0.52, hands: [[-24, 22, 6], [46, 2, 6]] }
const NURSES: StandPose = { ...SHOVES, hip: [5, 20], lean: -0.24, hands: [[-6, 14, 6], [17, 21, 6]] }
const SHY: StandPose = mirrored(CROUCH)
const KNEELS: StandPose = mirrored(POSES.knees)
const ASKEW = 0.35, HALFWAY = 0.6, PALM = 5, HEFT = 30, DOWN = 0.9, PARTS = 16
const PLANTS: readonly V3[] = [[-25, 54, PALM], [21, 47, PALM]]
const KNELT: readonly V3[] = KNEELS.hands.map((h): V3 => [h[0], -h[2], h[1]])
const FELLED: StandPose = { ...LAID, hip: [LAID.hip[0], 42], hands: [PLANTS[0]!, PLANTS[1]!], feet: [[LAID.feet[0][0], 2], [LAID.feet[1][0], 2]] }
const PROPS: StandPose = { ...FELLED, hip: [LAID.hip[0], 40.5], feet: LAID.feet }
const laid = (p: StandPose, up: number, to: readonly V3[]): StandPose => {
  const a = STAND.rise * p.rise + (Math.PI / 2 - STAND.rise * p.rise) * up, c = Math.cos(a), s = Math.sin(a)
  const on = (q: V3): V3 => [q[0], q[1] * c + q[2] * s, q[2] * c - q[1] * s]
  return { ...p, hands: [on(to[0]!), on(to[1]!)] }
}
const CLAWS: StandPose = { ...KNEELS, hip: [-9, 14], lean: 0.5, hands: [rim(GRIPS[0]), rim(GRIPS[1])], grip: [1, 1], strain: 0.8 }
const REACHES: StandPose = { ...mixPose(KNEELS, CLAWS, 0.45), hands: [[(KNEELS.hands[0][0] + CLAWS.hands[0][0]) / 2, 14, CLAWS.hands[0][2] / 2], [(KNEELS.hands[1][0] + CLAWS.hands[1][0]) / 2, 14, (KNEELS.hands[1][2] + CLAWS.hands[1][2]) / 2]] }
const HEAVES: StandPose = { ...CLAWS, hip: [HEAVE, 23], lean: 0.6, strain: 1 }
const LOSES: StandPose = { ...HEAVES, hip: [-7, 12], lean: 0.74, hands: [[CLAWS.hands[0][0] + 16, 10, CLAWS.hands[0][2]], CLAWS.hands[1]], grip: [0, 1] }
const CLAWED: StandPose = { ...CLAWS, hip: [-10, 16], lean: 0.45 }
const HUDDLES: StandPose = mirrored(mixPose(POSES.knees, CROUCH, 0.6))
const GATHERS: StandPose = { ...HUDDLES, hands: [[CLAWS.hands[0][0], LIFTS, CLAWS.hands[0][2]], HUDDLES.hands[1]] }
const BUCKLES: StandPose = { ...TURNED, hip: [-4, 20], lean: 0.26, hands: [[-30, 20, 5], [30, 22, 5]] }
const PIVOTS: StandPose = { ...READY, hip: [-4, 26], lean: -0.05, feet: [[-22, 0], [18, 0]] }
const TOES: StandPose = { ...READY, hip: [0, 36], lean: -0.08 }
const DIPS: StandPose = { ...READY, hip: [0, 26], lean: -0.12 }
const LUNGES: StandPose = { ...READY, hip: [2, 30], lean: -0.1, hands: [[-20, 30, 6], [36, 92, 12]], grip: [1, 1], feet: [[-12, -6], [14, -10]], stretch: 1.07, strain: 1 }

const held = (p: StandPose, i: 0 | 1, to: Spot): Spot => ({ x: to.x - SIZE * p.hands[i][0], y: to.y - SIZE * p.hands[i][2], h: to.h - SIZE * p.hands[i][1] })
const between = (p: StandPose, to: Spot): Spot => ({ x: to.x - (SIZE * (p.hands[0][0] + p.hands[1][0])) / 2, y: to.y - (SIZE * (p.hands[0][2] + p.hands[1][2])) / 2, h: to.h - (SIZE * (p.hands[0][1] + p.hands[1][1])) / 2 })
const mid = (a: Spot, b: Spot, t: number): Spot => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, h: a.h + (b.h - a.h) * t })
const far = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(b.x - a.x, b.y - a.y)

const STRIKES = held(PUNCH, 0, HELM)
const LEVELS: Spot = { x: CRATER.x, y: STRIKES.y, h: STRIKES.h }
const RUNS = far(GUN0, LEVELS) + far(LEVELS, STRIKES)
const CROSSES = ahead(WHEN.punch - Math.floor((far(LEVELS, STRIKES) * (WHEN.punch - WHEN.leaps) * FRAMES) / RUNS) * F)
const FIRES = between(BLAST, SIDE)
const TAKEN: Spot = { x: SWIPE.x, y: SWIPE.y, h: SWIPE.h - 73.5 }
const RAIL = PANES[0]!.x, RISES = 2, BREAKS = picture(WHEN.breaks), THROWN = picture(WHEN.swipe)
const risen = (t: number): number => TOUCH.h - (TOUCH.h - TAKEN.h) * Math.pow(1 - t, RISES)
const PANE: Spot = { x: RAIL, y: TAKEN.y + ((TOUCH.y - TAKEN.y) * (RAIL - TAKEN.x)) / (TOUCH.x - TAKEN.x), h: risen((BREAKS - THROWN) / (WHEN.joins - THROWN)) }
const SLOWS = Math.log(1 - (RAIL - TAKEN.x) / (TOUCH.x - TAKEN.x)) / Math.log(1 - (BREAKS - THROWN) / (WHEN.joins - THROWN))
export const SECOND_PLACE = {
  word: WORD, seat: SEAT, slope: SLOPE, rides: RIDES, short: SHORT, fingers: FINGERS, gun0: GUN0, crater: CRATER, helm: HELM, strikes: STRIKES, after: RECOILS, rounds: ROUNDS, gains: GAINS, dives: DIVES, over: OVER, reel: REEL, crown: CROWN, near: NEAR, berth: BERTH, swings: SWINGS, faces: FACES, trench: TRENCH, end: END,
  gun3: GUN3, side: SIDE, fires: FIRES, drops: DROPS, lip: LIP, swipe: SWIPE, taken: TAKEN, pane: PANE, touch: TOUCH, tops: TOPS
} as const

function arc(b0: number, b1: number, from: Spot, to: Spot, top: number, pose: (t: number) => StandPose, turn: [number, number], up: [number, number], at: readonly number[]): Key[] {
  const lift = Math.max(0, top - (from.h + to.h) / 2)
  return at.map((t) => ({ b: b0 + (b1 - b0) * t, pose: pose(t), x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, h: from.h + (to.h - from.h) * t + 4 * lift * t * (1 - t), turn: turn[0] + (turn[1] - turn[0]) * t, up: up[0] + (up[1] - up[0]) * t, ease: 'lin' as Ease }))
}
const steps = (n: number, first = 1): number[] => Array.from({ length: n - first + 1 }, (_, i) => (i + first) / n)
const PUSHED = picture(WHEN.hole + 0.5)
function borne(b0: number, b1: number, from: StandPose, to: StandPose, up: [number, number], turn: [number, number], soft: boolean, hands: (e: number) => readonly V3[]): Key[] {
  return steps(PARTS).slice(0, soft ? -1 : PARTS).map((t) => {
    const e = soft ? t * t * (3 - 2 * t) : t, u = up[0] + (up[1] - up[0]) * e
    return { b: b0 + (b1 - b0) * t, pose: laid(mixPose(from, to, e), u, hands(e)), ...GUN3, turn: turn[0] + (turn[1] - turn[0]) * e, up: u, ease: 'lin' as Ease }
  })
}
const early = (b0: number, b1: number): number[] => [1, 2, 3].map((n) => (n * F) / (b1 - b0)).concat(steps(8, 1))
const FULL = Math.PI * 2
const LEFT = (WHEN.lands - WHEN.dives) * FRAMES - SWINGS
const CHASE = (WHEN.dives - picture(WHEN.follows)) * FRAMES
const chases = (t: number): Spot => {
  const a = circles(0), b = circles(1), g = Math.atan2(b.y - a.y, b.x - a.x), o = { x: a.x - ROUNDS * Math.sin(g), y: a.y + ROUNDS * Math.cos(g) }
  const d = far(RECOILS, o), run = Math.sqrt(d * d - ROUNDS * ROUNDS), th = Math.atan2(o.y - RECOILS.y, o.x - RECOILS.x) - Math.asin(ROUNDS / d)
  const whole = run + ROUNDS * (g - th), u = (Math.pow(GAINS, t) - 1) / (GAINS - 1), s = whole * u, h = RECOILS.h + (SKIMS - RECOILS.h) * (1 - (1 - u) * (1 - u))
  if (s <= run) return { x: RECOILS.x + s * Math.cos(th), y: RECOILS.y + s * Math.sin(th), h }
  const f = th + (s - run) / ROUNDS
  return { x: o.x + ROUNDS * Math.sin(f), y: o.y - ROUNDS * Math.cos(f), h }
}
const alights = (u: number): Spot => {
  const e = circles(SWINGS), d = circles(SWINGS - 1), w = 1 - u, k = [w * w * w, 3 * w * w * u, 3 * w * u * u, u * u * u] as const
  const along = (from: number, pace: number, wide: number, to: number): number => k[0] * from + k[1] * (from + (pace * LEFT) / 3) + k[2] * (to + wide) + k[3] * to
  return { x: along(e.x, e.x - d.x, WIDE.x, FACES.x), y: along(e.y, e.y - d.y, WIDE.y, FACES.y), h: w * e.h + (e.h + (e.h - d.h) * LEFT) * u * w }
}

const leapt = (n: number): Spot => ({ ...mid(STRIKES, RECOILS, (1 - Math.pow(SHEDS, n)) / (1 - Math.pow(SHEDS, LEAPS))), h: STRIKES.h + (RECOILS.h - STRIKES.h) * Math.pow(n / LEAPS, 1.5) })
const sole = (x: number, lift = 0): V2 => [x, SLOPE * x + lift]
const tipped = (p: StandPose, to: V3): V3 => {
  const s = shoulderOf(p, 1), d = Math.hypot(to[0] - s[0], to[1] - s[1]), k = 1 - FINGERS / d
  return [s[0] + (to[0] - s[0]) * k, s[1] + (to[1] - s[1]) * k, to[2]]
}
const NARROW: StandPose = { ...READY, hip: [-1, 27], lean: -0.14, hands: [[4, 44, 8], [14, 50, 10]], grip: [1, 1], feet: [[-0.5, 0], [1.5, 0]], toes: [1, 1], pitch: [-0.14, -0.14], knees: [1, 1] }
const STAGES = 6, FALLS = 3.2, SETTLES = 0.5, NODS = 0.02, PEERS = 0.16, DUCKS = 2, SHRINKS35 = 0.1, BOWS35 = 0.7
const rear35 = (k: number): number => (k < 5 ? -0.5 : 0.5)
const front35 = (k: number): number => 1.5 + 1.5 * Math.min(2, Math.ceil(k / 2))
const shod = (k: number, lift: readonly [number, number] = [0, 0]): [V2, V2] => (k ? [sole(rear35(k), lift[0]), sole(front35(k), lift[1])] : [NARROW.feet[0], NARROW.feet[1]])
const stage = (k: number): StandPose => ({ ...NARROW, hip: [NARROW.hip[0] + 0.3 * k, NARROW.hip[1] - SETTLES * k], lean: NARROW.lean - NODS * k, knees: k ? [BOWS35, BOWS35] : NARROW.knees, hands: [[NARROW.hands[0][0], NARROW.hands[0][1] - FALLS * k, 8], [NARROW.hands[1][0], NARROW.hands[1][1] - FALLS * k, 10]], feet: shod(k) })
const peers = (p: StandPose): StandPose => ({ ...p, hip: [p.hip[0] + 1, p.hip[1] - DUCKS], lean: p.lean - PEERS, hands: [[p.hands[0][0] - 1, p.hands[0][1] - 6, 8], [p.hands[1][0] - 1, p.hands[1][1] - 6, 10]] })
const shrinks = (p: StandPose): StandPose => ({ ...p, hip: [p.hip[0] - 1.5, p.hip[1] + 1], lean: p.lean + SHRINKS35, hands: [[p.hands[0][0] - 3, p.hands[0][1] + 5, 8], [p.hands[1][0] - 3, p.hands[1][1] + 5, 10]] })
const sinks: Key[] = Array.from({ length: STAGES }, (_, k): Key[] => {
  const b = k ? picture(WHEN.begins + k / 2) : WHEN.begins, was = stage(k), now = stage(k + 1)
  const lift: [number, number] = [rear35(k + 1) > rear35(k) ? 3 : 0, front35(k + 1) > front35(k) ? 3 : 0]
  return [
    { b, pose: was, ...SEAT, ease: 'lin' },
    { b: b + F, pose: { ...mixPose(was, peers(now), 1 / 3), feet: shod(k + 1, lift) }, ...SEAT, ease: 'lin' },
    { b: b + 3 * F, pose: peers(now), ...SEAT, ease: 'lin' },
    { b: b + 6 * F, pose: peers(now), ...SEAT, ease: 'lin' },
    { b: b + 9 * F, pose: shrinks(now), ...SEAT, ease: 'lin' },
    { b: b + 11 * F, pose: now, ...SEAT, ease: 'lin' }
  ]
}).flat()
const LOWEST = stage(STAGES)
const NEAR35: V3 = [(RIDES - SHORT) / SIZE, (SLOPE * (RIDES - SHORT)) / SIZE, 5]
const LEANS35: StandPose = { ...LOWEST, hip: [LOWEST.hip[0] + 2, LOWEST.hip[1] - 1], lean: -0.4, hands: [[8, 16, 8], [15, 20, 10]] }
const DRAWS35: StandPose = { ...LOWEST, hip: [LOWEST.hip[0] - 2, LOWEST.hip[1] + 1.5], lean: -0.04, hands: [[1, 36, 8], [10, 40, 10]] }
const STOOPS: StandPose = { ...DRAWS35, hip: [DRAWS35.hip[0] + 1, DRAWS35.hip[1] - 2], lean: -0.2 }
const OFFERS: StandPose = { ...STOOPS, hands: [STOOPS.hands[0], tipped(STOOPS, [NEAR35[0] + 4, NEAR35[1] + 9, NEAR35[2]])], grip: [1, 0] }
const SNATCHES: StandPose = { ...DRAWS35, lean: 0.06, hands: [[0, 40, 8], [5, 47, 10]], grip: [1, 0.6] }
const BENDS35: StandPose = { ...LOWEST, hip: [LOWEST.hip[0] + 1, LOWEST.hip[1]], lean: -0.2, hands: [[-2, 28, 8], LOWEST.hands[1]], grip: [0.6, 0] }
const PRESSES: StandPose = { ...BENDS35, hands: [BENDS35.hands[0], tipped(BENDS35, NEAR35)] }
const BURST = picture(WHEN.burst), HIT = picture(WHEN.punch), SHOT = picture(WHEN.bolt), PALMS = picture(WHEN.blast), CAUGHT = picture(WHEN.swipe)
const KNEES = picture(WHEN.knee), SLIPS = picture(WHEN.knee + 0.5), STANDS = picture(WHEN.up), SHIED = picture(WHEN.lands + 0.5), THIRD = picture(WHEN.lands + 1), SPENT = picture(WHEN.spent), FISTS = picture(WHEN.fists)
const K40 = picture(WHEN.kneels), D40 = picture(WHEN.kneels + 0.5), P40 = picture(WHEN.palms)
const SLUMPS = 2.2, ALIGHTS = WHEN.hops + 0.45, GROUNDS = WHEN.falls + 0.2
const slumps = (): Key[] => {
  const b0 = PALMS + 4 * F, b1 = GROUNDS
  return Array.from({ length: Math.floor((b1 - b0) * FRAMES) }, (_, k): Key => {
    const u = Math.pow(((k + 1) * F) / (b1 - b0), SLUMPS)
    return { b: b0 + (k + 1) * F, pose: mixPose(BLAST, SHY, u), ...mid(FIRES, DROPS, u), ease: 'lin' }
  })
}
const flung = (): Key[] => {
  const all = WHEN.joins - CAUGHT, turn = MEETS.turn ?? 0
  return Array.from({ length: Math.ceil(all * FRAMES) - 1 }, (_, k): Key => {
    const b = CAUGHT + (k + 1) * F, t = (b - CAUGHT) / all, w = 1 - (1 - t) * (1 - t), past = (b - BREAKS) / (WHEN.joins - BREAKS)
    const at = mid(TAKEN, TOUCH, 1 - Math.pow(1 - t, SLOWS))
    return { b, pose: mixPose(mixPose(LUNGES, LIMP, Math.min(1, (k + 1) / 3)), MEETS.pose, Math.max(0, past)), x: at.x, y: at.y, h: risen(t), turn: -FULL + (turn + FULL) * w, up: 1 - w, ease: 'lin' }
  })
}
const FIRST = WHEN.rows + 3 * F, LEAVES = FIRST + 18 * F, STRIDE = 6
const run = (): Key[] => {
  const from: Spot = { ...FACES, x: FACES.x + 2 * GIVES }
  const n = STRIDE * 2
  return steps(n).map((t, i) => {
    const x = from.x + (END.x - from.x) * t
    const gap = Math.abs(x - TRENCH.x)
    const over = gap < 40
    return { b: LEAVES + (SHOT - 0.15 - LEAVES) * t, pose: over ? BOUNDS : i % 2 ? RUN_A : RUN_B, x, y: from.y + (END.y - from.y) * t, h: over ? TOPS.trench : 0, ease: 'lin' as Ease }
  })
}

type Blow = { b: number; does: 'struck' | 'strikes' | 'lands' | 'breaks'; at: Spot; on?: Spot; by: 'lid' | 'floor' | 'helm' | 'shot' | 'side' | 'swipe' | 'pane' }
const BLOWS: readonly Blow[] = [
  { b: BURST, does: 'struck', at: SEAT, by: 'lid' },
  { b: WHEN.gun, does: 'lands', at: GUN0, by: 'floor' },
  { b: HIT, does: 'strikes', at: STRIKES, on: HELM, by: 'helm' },
  { b: HIT + (LEAPS + 1) * F, does: 'lands', at: RECOILS, by: 'floor' },
  { b: WHEN.lands, does: 'lands', at: FACES, by: 'floor' },
  { b: ALIGHTS, does: 'lands', at: FACES, by: 'floor' },
  { b: SHOT, does: 'struck', at: END, by: 'shot' },
  { b: WHEN.hole, does: 'lands', at: GUN3, by: 'floor' },
  { b: PALMS, does: 'strikes', at: FIRES, on: SIDE, by: 'side' },
  { b: GROUNDS, does: 'lands', at: DROPS, by: 'floor' },
  { b: CAUGHT, does: 'struck', at: TAKEN, on: SWIPE, by: 'swipe' },
  { b: BREAKS, does: 'breaks', at: PANE, by: 'pane' }
]
export const SECOND_BLOWS = BLOWS.map((o) => ({ ...o, frame: Math.ceil(o.b * FRAMES - 0.03) }))

export const SECOND: readonly Key[] = [
  ...sinks,
  { b: picture(WHEN.stops), pose: LOWEST, ...SEAT, ease: 'lin' },
  { b: picture(WHEN.stops) + 3 * F, pose: LEANS35, ...SEAT, ease: 'lin' },
  { b: picture(WHEN.stops) + 7 * F, pose: LEANS35, ...SEAT, ease: 'lin' },
  { b: picture(WHEN.stops) + 10 * F, pose: DRAWS35, ...SEAT, ease: 'lin' },
  { b: picture(WHEN.stops + 0.5), pose: DRAWS35, ...SEAT, ease: 'lin' },
  { b: picture(WHEN.stops + 0.5) + 3 * F, pose: OFFERS, ...SEAT, ease: 'lin' },
  { b: picture(WHEN.stops + 0.5) + 5 * F, pose: OFFERS, ...SEAT, ease: 'lin' },
  { b: picture(WHEN.stops + 0.5) + 8 * F, pose: SNATCHES, ...SEAT, ease: 'lin' },
  { b: BURST - 3 * F, pose: SNATCHES, ...SEAT, ease: 'lin' },
  { b: BURST, pose: PRESSES, ...SEAT, ease: 'lin' },
  { b: BURST, pose: PRESSES, ...SEAT, turn: FULL },
  ...arc(BURST, WHEN.gun, SEAT, GUN0, TOPS.thrown, (t) => mixPose(mixPose(PRESSES, TOSSED, Math.min(1, t / ((3 * F) / (WHEN.gun - BURST)))), LIMP, Math.max(0, (t - 0.3) / 0.7)), [FULL, 0], [1, 0], early(BURST, WHEN.gun).slice(0, -1)),
  { b: WHEN.gun, pose: LAID, ...GUN0, turn: -0.6, up: 0, ease: 'lin' },
  { b: KNEES - 10 * F, pose: LAID, ...GUN0, turn: -0.6, up: 0 },
  { b: KNEES - 7 * F, pose: PROPPED, ...GUN0, turn: -0.5, up: 0.2, ease: 'lin' },
  { b: KNEES - 3 * F, pose: PROPPED, ...GUN0, turn: -0.5, up: 0.2 },
  { b: KNEES, pose: POSES.knees, ...GUN0, up: 1, ease: 'lin' },
  { b: KNEES + 4 * F, pose: POSES.knees, ...GUN0 },
  { b: KNEES + 8 * F, pose: SHOVES, ...GUN0, ease: 'lin' },
  { b: SLIPS - 3 * F, pose: SHOVES, ...GUN0 },
  { b: SLIPS, pose: SLIPPED, ...GUN0, ease: 'lin' },
  { b: STANDS - 8 * F, pose: SLIPPED, ...GUN0 },
  { b: STANDS - 3 * F, pose: NURSES, ...GUN0, ease: 'lin' },
  { b: STANDS, pose: READY, ...GUN0, ease: 'lin' },
  { b: STANDS + 3 * F, pose: RISEN, ...GUN0, ease: 'lin' },
  { b: STANDS + 8 * F, pose: COILS, ...GUN0, ease: 'lin' },
  { b: WHEN.leaps, pose: COILS, ...GUN0 },
  { b: WHEN.leaps + (CROSSES - WHEN.leaps) / 2, pose: mixPose(level(-20), DRAWN, 0.5), ...mid(GUN0, LEVELS, 0.5), h: LEVELS.h, ease: 'lin' },
  { b: CROSSES, pose: DRAWN, ...LEVELS, ease: 'lin' },
  { b: HIT - 3 * F, pose: DRAWN, ...mid(LEVELS, STRIKES, 1 - (3 * F) / (HIT - CROSSES)), ease: 'lin' },
  { b: HIT, pose: PUNCH, ...STRIKES, ease: 'lin' },
  { b: HIT + F, pose: PUNCH, ...STRIKES },
  ...Array.from({ length: LEAPS }, (_, k): Key => ({ b: HIT + (k + 2) * F, pose: mixPose(mixPose(PUNCH, DRAWN, Math.min(1, (k + 1) / 6)), CROUCH, Math.max(0, (k + 7 - LEAPS) / 6)), ...leapt(k + 1), ease: 'lin' })),
  { b: HIT + (LEAPS + COCKS + 1) * F, pose: COCKED, ...RECOILS, ease: 'lin' },
  { b: picture(WHEN.follows), pose: COCKED, ...RECOILS, ease: 'lin' },
  ...Array.from({ length: Math.floor(CHASE) }, (_, k): Key => ({ b: picture(WHEN.follows) + (k + 1) * F, pose: mixPose(COCKED, level(-14), Math.min(1, (k + 1) / FLATTENS)), ...chases((k + 1) / CHASE), ease: 'lin' })),
  { b: WHEN.dives, pose: level(-14), ...DIVES, ease: 'lin' },
  ...Array.from({ length: SWINGS }, (_, k): Key => ({ b: WHEN.dives + (k + 1) * F, pose: mixPose(level(-14), TUCKS, Math.min(1, (k + 1) / 8)), ...circles(k + 1), ease: 'lin' })),
  ...Array.from({ length: Math.floor(LEFT) }, (_, k): Key => ({ b: WHEN.dives + (SWINGS + k + 1) * F, pose: mixPose(TUCKS, CROUCH, Math.max(0, ((k + 1) / LEFT) * 2 - 1)), ...alights((k + 1) / LEFT), turn: (-FULL * (k + 1)) / LEFT, ease: 'lin' })),
  { b: WHEN.lands, pose: CROUCH, ...FACES, turn: -FULL, ease: 'lin' },
  { b: WHEN.lands, pose: CROUCH, ...FACES },
  { b: WHEN.lands + 0.2, pose: SHY, ...FACES, ease: 'lin' },
  { b: SHIED - 6 * F, pose: SHY, ...FACES },
  { b: SHIED - 4.5 * F, pose: { ...SHY, hip: [-2, 25], feet: [[-28, 0], [26, 6]] }, ...mid(FACES, BACKS, 0.25), ease: 'lin' },
  { b: SHIED - 3 * F, pose: { ...SHY, hip: [-2, 20], feet: [[-31, 0], [24, 0]] }, ...mid(FACES, BACKS, 0.5), ease: 'lin' },
  { b: SHIED - 1.5 * F, pose: { ...SHY, hip: [-2, 25], lean: 0.05, feet: [[-28, 6], [22, 0]] }, ...mid(FACES, BACKS, 0.75), ease: 'lin' },
  { b: SHIED, pose: SHIES, ...BACKS, ease: 'lin' },
  { b: SHIED + 5 * F, pose: SHIES, ...BACKS },
  { b: SHIED + 8 * F, pose: PIVOTS, ...BACKS, ease: 'lin' },
  { b: THIRD - 4 * F, pose: PIVOTS, ...BACKS },
  { b: THIRD - 2 * F, pose: TOES, ...mid(BACKS, FACES, 0.25), ease: 'lin' },
  { b: THIRD, pose: DIPS, ...mid(BACKS, FACES, 0.5), ease: 'lin' },
  { b: THIRD + 2 * F, pose: TOES, ...mid(BACKS, FACES, 0.75), ease: 'lin' },
  { b: THIRD + 4 * F, pose: DIPS, ...FACES, ease: 'lin' },
  { b: WHEN.hops - 0.25, pose: CROUCH, ...FACES, ease: 'lin' },
  { b: WHEN.hops - 0.1, pose: SETS, ...FACES },
  { b: WHEN.hops, pose: mirrored(HOPS), ...FACES, h: TOPS.hop * 0.75, ease: 'lin' },
  { b: WHEN.hops + 0.15, pose: HOPS, ...FACES, h: TOPS.hop, ease: 'lin' },
  { b: WHEN.hops + 0.3, pose: HOPS, ...FACES, h: TOPS.hop * 0.75, ease: 'lin' },
  { b: ALIGHTS, pose: SHY, ...FACES, ease: 'lin' },
  { b: WHEN.rows, pose: TURNED, ...FACES },
  { b: FIRST, pose: TURNED, ...FACES },
  { b: FIRST + 0.2, pose: SHIES, ...FACES, x: FACES.x + GIVES, ease: 'out' },
  { b: FIRST + 0.42, pose: SHY, ...FACES, x: FACES.x + GIVES },
  { b: LEAVES, pose: SHIES, ...FACES, x: FACES.x + 2 * GIVES, ease: 'out' },
  ...run(),
  { b: SHOT, pose: BRAKES, ...END, ease: 'out' },
  ...arc(SHOT, WHEN.hole, END, GUN3, TOPS.bolt, (t) => mixPose(mixPose(BRAKES, BLOWN, Math.min(1, t / ((2 * F) / (WHEN.hole - SHOT)))), LIMP, Math.max(0, (t - 0.6) / 0.4)), [0, 0.5], [1, 0], early(SHOT, WHEN.hole).slice(0, -1)),
  { b: WHEN.hole, pose: FELLED, ...GUN3, turn: ASKEW, up: 0, ease: 'lin' },
  { b: WHEN.hole + 0.15, pose: FELLED, ...GUN3, turn: ASKEW, up: 0 },
  ...borne(WHEN.hole + 0.15, PUSHED, FELLED, PROPS, [0, HALFWAY], [ASKEW, ASKEW], false, () => PLANTS),
  ...borne(PUSHED, WHEN.kneels, PROPS, KNEELS, [HALFWAY, 1], [ASKEW, 0], true, (e) => PLANTS.map((r, i): V3 => { const w = Math.min(1, e / DOWN), g = w * w * (3 - 2 * w); return [r[0] + (KNELT[i]![0] - r[0]) * g, r[1] + (KNELT[i]![1] - r[1]) * g, r[2] + (KNELT[i]![2] - r[2]) * g + HEFT * Math.sin(Math.PI * w)] })),
  { b: WHEN.kneels, pose: KNEELS, ...GUN3, up: 1 },
  { b: K40 + 2 * F, pose: REACHES, ...GUN3, ease: 'lin' },
  { b: K40 + 4 * F, pose: CLAWS, ...GUN3, ease: 'lin' },
  { b: K40 + 8 * F, pose: CLAWS, ...GUN3 },
  { b: K40 + 11 * F, pose: HEAVES, ...GUN3, ease: 'lin' },
  { b: K40 + 13 * F, pose: HEAVES, ...GUN3 },
  { b: D40, pose: LOSES, ...GUN3, ease: 'lin' },
  { b: D40 + 5 * F, pose: LOSES, ...GUN3 },
  { b: D40 + 8 * F, pose: CLAWED, ...GUN3, ease: 'lin' },
  { b: P40 - 5 * F, pose: CLAWED, ...GUN3 },
  { b: P40 - 3 * F, pose: GATHERS, ...GUN3, ease: 'lin' },
  { b: P40 - F, pose: TURNED, ...GUN3, ease: 'lin' },
  { b: WHEN.palms, pose: TURNED, ...GUN3 },
  { b: P40 + 5 * F, pose: TURNED, ...GUN3 },
  { b: P40 + 7 * F, pose: BUCKLES, ...GUN3, ease: 'lin' },
  { b: P40 + 13 * F, pose: CUPS, ...GUN3 },
  { b: WHEN.flies, pose: CUPS, ...GUN3 },
  { b: WHEN.flies + (PALMS - WHEN.flies) / 2, pose: HIPS, ...mid(GUN3, FIRES, 0.5), h: FIRES.h, ease: 'lin' },
  { b: PALMS - 4 * F, pose: HIPS, ...mid(GUN3, FIRES, 1 - (4 * F) / (PALMS - WHEN.flies)), ease: 'lin' },
  { b: PALMS, pose: BLAST, ...FIRES, ease: 'lin' },
  { b: PALMS + 4 * F, pose: BLAST, ...FIRES },
  ...slumps(),
  { b: GROUNDS, pose: SHY, ...DROPS, ease: 'lin' },
  { b: WHEN.spent - 0.1, pose: PACES, ...mid(DROPS, LIP, 0.55), turn: 0.2, ease: 'out' },
  { b: WHEN.spent + 0.2, pose: SAGS, ...LIP, turn: -0.12, ease: 'out' },
  { b: SPENT + 10 * F, pose: GASPS, ...LIP, ease: 'lin' },
  { b: SPENT + 12 * F, pose: GASPED, ...LIP, ease: 'lin' },
  { b: SPENT + 16 * F, pose: FOLDS, ...LIP, ease: 'lin' },
  { b: SPENT + 18 * F, pose: FOLDED, ...LIP, ease: 'lin' },
  { b: SPENT + 23 * F, pose: FOLDED, ...LIP },
  { b: SPENT + 28 * F, pose: GASPS, ...LIP, ease: 'lin' },
  { b: SPENT + 30 * F, pose: GASPED, ...LIP, ease: 'lin' },
  { b: SPENT + 34 * F, pose: FOLDS, ...LIP, ease: 'lin' },
  { b: SPENT + 36 * F, pose: FOLDED, ...LIP, ease: 'lin' },
  { b: SPENT + 41 * F, pose: FOLDED, ...LIP },
  { b: SPENT + 43 * F, pose: STARTS, ...LIP, ease: 'lin' },
  { b: SPENT + 47 * F, pose: STARTS, ...LIP },
  { b: SPENT + 50 * F, pose: SHRINKS, ...LIP, ease: 'lin' },
  { b: FISTS - 2 * F, pose: SHRINKS, ...LIP },
  { b: FISTS, pose: GUARD, ...LIP, ease: 'lin' },
  { b: FISTS + 4 * F, pose: GUARD, ...LIP },
  { b: FISTS + 5.5 * F, pose: { ...mixPose(GUARD, WARY, 0.5), feet: [[-22, 5], [15, 0]] }, ...LIP, ease: 'lin' },
  { b: FISTS + 7 * F, pose: WARY, ...LIP, ease: 'lin' },
  { b: FISTS + 11 * F, pose: WARY, ...LIP },
  { b: FISTS + 12.5 * F, pose: { ...mixPose(WARY, NEARS, 0.5), feet: [[-21, 0], [17, 5]] }, ...LIP, ease: 'lin' },
  { b: FISTS + 14 * F, pose: NEARS, ...LIP, ease: 'lin' },
  { b: FISTS + 18 * F, pose: NEARS, ...LIP },
  { b: CAUGHT - 7 * F, pose: WOUND, ...LIP, ease: 'lin' },
  { b: CAUGHT, pose: LUNGES, ...TAKEN, ease: 'out' },
  { b: CAUGHT, pose: LUNGES, ...TAKEN, turn: -FULL },
  ...flung(),
  { b: WHEN.joins, pose: MEETS.pose, ...TOUCH, turn: MEETS.turn, up: 0, ease: 'lin' }
]

const eased = (t: number, e: Ease): number => (e === 'hold' ? (t >= 1 ? 1 : 0) : e === 'out' ? 1 - Math.pow(1 - t, 3) : e === 'in' ? t * t * t : e === 'smooth' ? t * t * (3 - 2 * t) : t)
const upAt = (b: number): number => {
  const keys = SECOND
  if (b <= keys[0]!.b) return keys[0]!.up ?? 1
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]!
    if (b >= k.b) continue
    const from = keys[i - 1]!
    const a = from.up ?? 1
    return a + ((k.up ?? 1) - a) * eased((b - from.b) / (k.b - from.b), k.ease ?? 'smooth')
  }
  return keys[keys.length - 1]!.up ?? 1
}
const erect = (p: StandPose, share: number): StandPose => ({ ...p, tip: (Math.PI / 2 - STAND.rise * p.rise) * share })
export const heroSecond = (b: number): StandPose => ({ ...erect(figAt(SECOND, b), upAt(b)), scale: SIZE })
export const secondFist = (b: number): 0 | 1 => ((b >= WHEN.leaps && b < WHEN.follows) || (b >= WHEN.fists - 0.4 && b < WHEN.joins) ? 1 : 0)
export const secondGlow = (b: number): number => Math.min(1, Math.max(0, (b - WHEN.flies) / (WHEN.blast - WHEN.flies))) * (b < PALMS + 4 * F ? 1 : 0)
