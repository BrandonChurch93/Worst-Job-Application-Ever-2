import { GRID } from '../../scenes/fight/clock/table'
import { POSES, STAND, mixPose, smooth, span, type StandPose } from '../stand/rig'
import { LAID, figAt, laidOut, type FigKey } from './figure'
import { heroFinish } from './finish'
import { beat } from './plain'
import { PLACES } from './places'

// His keys with limbs for bars 42 through 49 of the longer fight, counted in that plan's own bars, ending on the first picture of its bar 50. Every place under STRUGGLE_PLACE is one figure. Nothing draws from this file until a scene asks for it.
const RING = { x: PLACES.waking[0], y: PLACES.waking[1] } as const
const PITS = { under: { x: 266, y: 527, r: 17 }, behind: { x: 213, y: 560, r: 31 } } as const
const HULL = { x: 829, y: 544 } as const
const HAND = 75, STEP = 93, HEEL = -POSES.fire.feet[0][0], SUNK = 12, OUT = 55
const FRAMES = GRID.beatSeconds * GRID.fps
const KICK = 20.5, NEXT = 13, SLOWS = 3, LURCH = 27, JOLT = 3, RIM = 3
const picture = (b: number): number => (Math.round(b * FRAMES) + 0.02) / FRAMES

const SLANT = -22
const MOST = POSES.fireOver.stretch
const STIRS: StandPose = mixPose(LAID, POSES.knees, 0.4)
const PROPS: StandPose = mixPose(LAID, POSES.knees, 0.35)
const STRAINS: StandPose = { ...mixPose(LAID, POSES.knees, 0.42), tremble: 0.4 }
const WIDE: StandPose = { ...POSES.ready, hip: [0, 32], hands: [[-50, 42, 5], [54, 44, 5]], stretch: 1.03 }
const RECOIL: StandPose = { ...POSES.fire, hip: [0, 28], lean: 0.04, feet: [[-34, 0], [30, 12]] }
const PLANTED: StandPose = { ...POSES.fire, hip: [12, 18], lean: -0.27, feet: [[-56, 0], [24, 0]] }
const FOLDED: StandPose = { ...POSES.fire, hip: [2, 24], lean: -0.02, hands: [[42, 33, 13], [44, 26, 14]], taut: 0, feet: [[-HEEL, 0], [26, 0]] }
const GROUND: StandPose = { ...FOLDED, hip: [4, 22], lean: -0.1, tremble: 0.4 }
const JOLTED: StandPose = { ...FOLDED, hip: [-2, 25], lean: 0.05, tremble: 0.3 }
const JAMMED: StandPose = { ...FOLDED, hip: [-6, 13], lean: -0.3, feet: [[-HEEL, -SUNK], [16, 0]], tremble: 0.3 }
const FREES: StandPose = { ...JAMMED, hip: [0, 20], feet: [[-HEEL, 6], [18, 0]] }
const SHOVES: StandPose = { ...PLANTED, feet: [[-HEEL, -SUNK], [24, 0]] }
const DRIVEN: StandPose = { ...POSES.fire, hip: [3, 24], lean: -0.06, feet: [[-44, -SUNK], [20, 0]] }
const STRIDE: StandPose = { ...POSES.fire, hip: [6, 30], lean: -0.1, feet: [[-42, -SUNK], [34, 24]] }
const STEPPED: StandPose = { ...POSES.fire, hip: [15, 17], lean: -0.32, feet: [[-60, -SUNK], [32, 0]] }
const THROWN: StandPose = { ...POSES.fireOver, hip: [27, 21], lean: -0.44, stretch: MOST, feet: [[-60, -SUNK], [32, 0]] }
const COILED: StandPose = { ...POSES.fire, hip: [6, 13], lean: -0.12, stretch: 0.97, feet: [[-HEEL, -SUNK], [22, 0]] }
const JOIN = heroFinish(beat(52, 1))

const STANCE = { x: RING.x + STEP, y: RING.y } as const
const HELD = { x: STANCE.x - 22, y: STANCE.y + 3 } as const
const REST = { x: PITS.under.x + HEEL, y: PITS.under.y } as const
const STOP = { x: PITS.behind.x + HEEL, y: PITS.behind.y } as const
const toward = (a: { x: number; y: number }, b: { x: number; y: number }, d: number): { x: number; y: number } => {
  const all = Math.hypot(b.x - a.x, b.y - a.y)
  return { x: a.x + ((b.x - a.x) * d) / all, y: a.y + ((b.y - a.y) * d) / all }
}
const MID = toward(REST, STOP, LURCH)
export const STRUGGLE_PLACE = {
  ring: RING, lands: { x: RING.x + HAND, y: RING.y }, stance: STANCE, held: HELD, pits: PITS, rest: REST, mid: MID, stop: STOP, out: { x: STOP.x + OUT, y: STOP.y },
  lift: { x: 360, y: 570, h: 200 }, peak: { x: 500, y: 640, h: 380 }, sinks: { x: 495, y: 644, h: 300 }, settles: { x: 485, y: 648, h: 230 }, hang: { x: JOIN.x, y: JOIN.y, h: JOIN.ground }, hull: HULL
} as const
const WHEN = {
  lands: beat(42, 1), stirs: beat(42, 3), props: beat(44, 1), fist: beat(44, 2), knee: beat(44, 4), pushes: beat(45, 1), stands: beat(45, 3),
  fires: beat(46, 1), struck: beat(46, 4), dragged: beat(47, 1), jams: beat(47, 3.5), stamps: beat(48, 1), throws: beat(48, 4), again: beat(48, 4.5),
  leaps: beat(49, 1), lifted: beat(49, 1.5), hits: beat(49, 2), sinks: beat(49, 2.5), settles: beat(49, 3), hangs: beat(49, 4), joins: beat(50, 1)
} as const
export const STRUGGLE_AT = WHEN

const L = STRUGGLE_PLACE
const STRUCK = picture(WHEN.struck), DRAGS = picture(WHEN.dragged), JAMS = picture(WHEN.jams)
const REELS: StandPose = mixPose(POSES.fire, FOLDED, 0.5)
const SINKS: StandPose = mixPose(JOLTED, JAMMED, 0.5)
const aimed = (q: { x: number; y: number; h: number }): number => (-Math.atan2(q.h, Math.hypot(HULL.x - q.x, HULL.y - q.y)) * 180) / Math.PI
const RISES: StandPose = laidOut(aimed(L.lift))
const HITS: StandPose = { ...laidOut(aimed(L.peak)), stretch: MOST }
const ROCKED: StandPose = { ...laidOut(aimed(L.sinks)), stretch: 1.0, tremble: 0.3 }
const EASES: StandPose = { ...laidOut(aimed(L.settles)), tremble: 0.3 }

export const STRUGGLE: readonly FigKey[] = [
  { b: WHEN.lands, pose: LAID, ...L.lands, turn: -1.1 },
  { b: WHEN.lands + 0.6, pose: LAID, ...RING, turn: -0.5, ease: 'out' },
  { b: WHEN.stirs - 0.15, pose: LAID, ...RING, turn: -0.5 },
  { b: WHEN.stirs + 0.15, pose: STIRS, ...RING, turn: -0.38, ease: 'out' },
  { b: WHEN.stirs + 0.7, pose: LAID, ...RING, turn: -0.5, ease: 'in' },
  { b: WHEN.props, pose: LAID, ...RING, turn: -0.5 },
  { b: WHEN.props + 0.3, pose: PROPS, ...RING, turn: -0.4, ease: 'out' },
  { b: WHEN.fist, pose: STRAINS, ...RING, turn: -0.37 },
  { b: WHEN.knee - 1, pose: STRAINS, ...RING, turn: -0.37 },
  { b: WHEN.knee, pose: POSES.knees, ...RING, ease: 'smooth' },
  { b: WHEN.pushes, pose: POSES.knees, ...RING },
  { b: WHEN.pushes + 0.8, pose: POSES.ready, ...STANCE },
  { b: WHEN.pushes + 1.5, pose: WIDE, ...STANCE, ease: 'out' },
  { b: WHEN.stands, pose: POSES.charge0, ...STANCE, ease: 'in' },
  { b: WHEN.fires, pose: POSES.charge1, ...STANCE, ease: 'lin' },
  { b: WHEN.fires, pose: POSES.fire, ...STANCE },
  { b: WHEN.fires + 0.2, pose: RECOIL, x: STANCE.x - 42, y: STANCE.y + 6, ease: 'out' },
  { b: WHEN.fires + 1, pose: PLANTED, x: STANCE.x - 26, y: STANCE.y + 4 },
  { b: WHEN.struck - 1, pose: POSES.fire, ...HELD },
  { b: STRUCK, pose: POSES.fire, ...HELD },
  { b: STRUCK + 1 / FRAMES, pose: REELS, ...toward(HELD, REST, KICK), ease: 'lin' },
  { b: STRUCK + 2 / FRAMES, pose: FOLDED, ...toward(HELD, REST, KICK + NEXT), ease: 'lin' },
  { b: STRUCK + (2 + SLOWS) / FRAMES, pose: GROUND, ...REST, ease: 'out' },
  { b: DRAGS, pose: GROUND, ...REST },
  { b: DRAGS + JOLT / FRAMES, pose: JOLTED, ...MID, ease: 'lin' },
  { b: DRAGS + 0.4, pose: GROUND, ...MID },
  { b: JAMS, pose: GROUND, ...MID },
  { b: JAMS + JOLT / FRAMES, pose: SINKS, ...STOP, ease: 'lin' },
  { b: JAMS + 0.3, pose: JAMMED, ...STOP, ease: 'out' },
  { b: WHEN.stamps - 0.6, pose: JAMMED, ...STOP },
  { b: WHEN.stamps - 0.25, pose: FREES, ...STOP, ease: 'smooth' },
  { b: WHEN.stamps, pose: SHOVES, ...STOP, ease: 'in' },
  { b: WHEN.stamps + 0.1, pose: FREES, ...STOP, ease: 'out' },
  { b: WHEN.stamps + 0.3, pose: POSES.fire, ...L.out, ease: 'out' },
  { b: WHEN.stamps + 1.3, pose: POSES.fire, x: STOP.x + PITS.behind.r - RIM, y: STOP.y, ease: 'lin' },
  { b: WHEN.throws - 0.3, pose: DRIVEN, x: STOP.x - 5, y: STOP.y, ease: 'lin' },
  { b: WHEN.throws - 0.14, pose: STRIDE, x: STOP.x + 8, y: STOP.y, ease: 'lin' },
  { b: WHEN.throws, pose: STEPPED, x: STOP.x + 21, y: STOP.y, ease: 'in' },
  { b: WHEN.again, pose: STEPPED, x: STOP.x + 21, y: STOP.y },
  { b: WHEN.again + 0.15, pose: THROWN, x: STOP.x + 21, y: STOP.y, ease: 'out' },
  { b: WHEN.leaps, pose: COILED, ...STOP, ease: 'in' },
  { b: WHEN.lifted, pose: RISES, ...L.lift, ease: 'lin' },
  { b: WHEN.hits, pose: HITS, ...L.peak, ease: 'lin' },
  { b: WHEN.sinks, pose: ROCKED, ...L.sinks, ease: 'out' },
  { b: WHEN.settles, pose: EASES, ...L.settles, ease: 'smooth' },
  { b: WHEN.hangs, pose: JOIN, ...L.hang, ease: 'smooth' },
  { b: WHEN.joins, pose: JOIN, ...L.hang }
]

const stood = (b: number): number => smooth(span(b, WHEN.knee, WHEN.pushes))
const erect = (p: StandPose, share: number): StandPose => ({ ...p, tip: (Math.PI / 2 - STAND.rise * p.rise) * share })
export const heroStruggle = (b: number): StandPose => erect(figAt(STRUGGLE, b), stood(b))
export const struggleFist = (b: number): 0 | 1 => (b >= WHEN.fist && b < WHEN.pushes + 0.5 ? 1 : 0)
