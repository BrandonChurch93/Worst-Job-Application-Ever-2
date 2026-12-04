import { POSES, bodyAt, mixPose, smooth, span, type StandPose } from '../stand/rig'
import { figAt, laidOut, upright, type FigKey } from './figure'
import { HERO, beat } from './plain'
import { PLACES } from './places'

// Running bars 46 to 55. FI-01: he fires on 46.1. FI-02: pushed back to his stand, a knee buckles on 47.3+. FI-03: the back foot lifts and stamps on 48.1, his shoes are driven back half a body length through the bar, he throws his whole body forward on 48.4 and again on 48.4+. FI-04, FI-05: planted, leaning. FI-06 to FI-08: his shoes leave the ground on 51.1 and he goes up, one and a half body lengths, and half a body length back, laid out along his beam behind his two hands, the beam slanting down into the bores; he hangs there to 54. FI-09: the wash of 54.1 rocks him back where he hangs. FI-10: he drifts to over the place the first fixed frame has him and comes straight down on 55.4 into the old film's pose.
const REST = PLACES.rest
const STAND = PLACES.stand
const BODY = 110
const SLANT = -22
const MOST = POSES.fireOver.stretch
const ALONG = laidOut(SLANT)
const ROCKED = laidOut(SLANT + 16)
const UP_AT = [STAND[0] - 0.65 * BODY, STAND[1], 1.6 * BODY] as const
const BUCKLED = mixPose(POSES.fire, POSES.knees, 0.35)
const STEPS: StandPose = { ...POSES.fire, hip: [8, 29], feet: [[-30, 24], [24, 0]] }
const PLANTED: StandPose = { ...POSES.fire, hip: [12, 18], lean: -0.27, feet: [[-56, 0], [24, 0]] }
const RECOIL: StandPose = { ...POSES.fire, hip: [0, 28], lean: 0.04, feet: [[-34, 0], [30, 12]] }
const STRIDE: StandPose = { ...POSES.fire, hip: [6, 30], lean: -0.1, feet: [[-42, 0], [34, 24]] }
const STEPPED: StandPose = { ...POSES.fire, hip: [15, 17], lean: -0.32, feet: [[-60, 0], [32, 0]] }
const THROWN: StandPose = { ...POSES.fireOver, hip: [27, 21], lean: -0.44, stretch: MOST, feet: [[-60, 0], [32, 0]] }
const KICKED: StandPose = { ...laidOut(SLANT + 24), stretch: 0.99 }
const braced = (deg: number, fore: readonly [number, number], aft: readonly [number, number]): StandPose => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
  const on = (f: number, n: number): [number, number] => [f * c - n * s, f * s + n * c]
  return { ...laidOut(deg), feet: [on(aft[0], aft[1]), on(fore[0], fore[1])], pitch: [a + 0.5, 0.1], toes: [-1, 1], knees: [1, -1] }
}
const HEAVE: StandPose = { ...braced(SLANT - 12, [20, -36], [-44, 4]), stretch: MOST }
const driven = (n: number): StandPose => ({ ...laidOut(SLANT - 3 * n), stretch: Math.min(MOST, 1.06 + 0.012 * n), tremble: 0.3 })
const PUSHED: StandPose = { ...laidOut(SLANT + 13), stretch: 1.0, tremble: 0.3 }
const LEANS: StandPose = { ...braced(SLANT + 2, [16, -38], [-40, 16]), stretch: 1.06, tremble: 0.3 }
const LAST_HEAVE: StandPose = { ...braced(SLANT - 8, [24, -34], [-42, -8]), stretch: MOST, tremble: 0.5 }
const KICK = { back: 1.2 * BODY, up: 10, frames: 0.18, home: 0.8 }
const BREAKS = [beat(52, 1), beat(52, 4), beat(53, 1), beat(53, 2)] as const
const kicks: FigKey[] = BREAKS.flatMap((b, n): FigKey[] => [
  { b, pose: driven(n), x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: b + KICK.frames, pose: KICKED, x: UP_AT[0] - KICK.back, y: UP_AT[1], h: UP_AT[2] + KICK.up, ease: 'out' },
  { b: b + KICK.home, pose: driven(n + 1), x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] }
])
const DRIVEN: StandPose = { ...POSES.fire, hip: [3, 24], lean: -0.06, feet: [[-44, 0], [20, 0]] }
const HANG = mixPose(ALONG, POSES.spent, 0.8)
export const LAST_POSE: StandPose = { ...POSES.spent, hip: [6.991274434156399, 23.3525302211934], lean: -0.253752186213992, stretch: 0.954642232510288, hands: [[-8.56423676185617, 19.392669753086402, 6.5357767489712], [51.08892309051499, 18.392669753086402, 6.5357767489712]], strain: 0.03839441872427999, feet: [[-27.759162808641996, 2.4736040964523593], [26.9912744341564, 0]], toes: [1, 1], knees: [1, 1] }
export const LAST_FEET = [510.31578947368416, 741.7894736842105] as const
const LANDS = mixPose(LAST_POSE, POSES.kneesLand, 0.9)
const DIPS = -0.35
const HUNG = [LAST_FEET[0] + 110, LAST_FEET[1] - 150] as const
const LETS_GO = mixPose(ALONG, POSES.spent, 0.3)
const SWUNG = mixPose(ALONG, POSES.spent, 1)
const dived = (deg: number, lead: readonly [number, number], trail: readonly [number, number], stretch: number, kick = 0): StandPose => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
  const on = (f: number, n: number): [number, number] => [f * c - n * s, f * s + n * c]
  return { ...laidOut(deg), stretch, jaw: 0, taut: 0, hands: [[...on(trail[0] - 10 * kick, trail[1] + 7 * kick), 8], [...on(lead[0], lead[1]), 14]], feet: [on(-44 - 5 * kick, 10 + 9 * kick), on(-32 + 5 * kick, -6 - 9 * kick)] }
}
const coils = (kick = 0): StandPose => dived(-40, [78, -28], [14, 44], 0.98, kick)
const dives = (kick = 0): StandPose => dived(-50, [96, -30], [0, 48], 1.06, kick)
const COILS = coils(), DIVES = dives()
const DOWN: StandPose = { ...LANDS, lean: LANDS.lean + DIPS }
const stood = (b: number): number => smooth(span(b, beat(51, 1), beat(51, 1.75))) * (1 - smooth(span(b, beat(55, 2.9), beat(55, 4))))
const DROP = { from: beat(55, 2.3), to: beat(55, 4), x: HUNG[0] + 4, y: HUNG[1] - 2, h: 172, dives: 0.35, turns: 0.45, kicks: 1.5, slows: 1.47, folds: 0.88 }
const TRAIL = { from: 130, to: 200, far: [46, 40], spread: [9, -9], over: [[-26, 98], [92, -28]], wide: [18, 0], lifts: 20, widens: 0.4, shuts: [0.89, 0.96] } as const
const turned = (u: number): StandPose => {
  const p = mixPose(DIVES, DOWN, u), lag = u * u, open = 1 - smooth((u - TRAIL.shuts[0]) / (TRAIL.shuts[1] - TRAIL.shuts[0])), wide = smooth(u / TRAIL.widens) * open
  const fold = smooth((u - DROP.folds) / (1 - DROP.folds)) * (1 - open)
  const foot = (i: 0 | 1): [number, number] => {
    const a = ((TRAIL.from + (TRAIL.to - TRAIL.from) * lag + TRAIL.spread[i] + (TRAIL.wide[i] - TRAIL.lifts * lag) * wide) * Math.PI) / 180, r = TRAIL.far[i], to = DOWN.feet[i]
    return [(p.hip[0] + r * Math.cos(a)) * (1 - fold) + to[0] * fold, (p.hip[1] + r * Math.sin(a)) * (1 - fold) + to[1] * fold]
  }
  const hand = (i: 0 | 1): [number, number, number] => {
    const a = DIVES.hands[i], m = TRAIL.over[i], z = DOWN.hands[i], k = (n: 0 | 1): number => (1 - lag) * (1 - lag) * a[n] + 2 * lag * (1 - lag) * m[n] + lag * lag * z[n]
    return [k(0), k(1), p.hands[i][2]]
  }
  const shoe = (from: readonly [number, number], to: readonly [number, number]): [number, number] => [from[0] + (to[0] - from[0]) * wide, from[1] + (to[1] - from[1]) * wide]
  return { ...p, feet: [foot(0), foot(1)], hands: [hand(0), hand(1)], toes: shoe(p.toes, DOWN.toes), pitch: shoe(p.pitch, DOWN.pitch) }
}
const middle = (p: StandPose, b: number): number => bodyAt(upright({ ...p, x: 0, y: 0, ground: 0, scale: HERO.scale }, stood(b))).z
const drop = (b: number): FigKey => {
  const t = (b - DROP.from) / (DROP.to - DROP.from), f = t * t, kick = Math.sin(2 * Math.PI * DROP.kicks * Math.pow(Math.min(1, t / DROP.turns), DROP.slows))
  const pose = t < DROP.turns ? mixPose(coils(kick), dives(kick), smooth(t / DROP.dives)) : turned(smooth((t - DROP.turns) / (1 - DROP.turns)))
  const top = DROP.h + middle(COILS, DROP.from), low = middle(DOWN, DROP.to)
  return { b, pose, x: DROP.x + (LAST_FEET[0] - DROP.x) * f, y: DROP.y + (LAST_FEET[1] - DROP.y) * f, h: top + (low - top) * f - middle(pose, b), ease: 'lin' }
}
const FALLS = Array.from({ length: 16 }, (_, n) => drop(DROP.from + (n + 1) / 10))

export const FINISH: readonly FigKey[] = [
  { b: beat(46, 1), pose: POSES.fire, x: REST[0], y: REST[1] },
  { b: beat(46, 1.2), pose: RECOIL, x: REST[0] - 42, y: REST[1] + 6, ease: 'out' },
  { b: beat(46, 2), pose: PLANTED, x: REST[0] - 26, y: REST[1] + 4 },
  { b: beat(47, 1), pose: POSES.fire, x: REST[0] - 22, y: REST[1] + 3 },
  { b: beat(47, 3.5), pose: POSES.fire, x: STAND[0] + 22, y: STAND[1] - 3, ease: 'lin' },
  { b: beat(47, 3.8), pose: BUCKLED, x: STAND[0] + 14, y: STAND[1] - 2, ease: 'out' },
  { b: beat(47, 4.6), pose: STEPS, x: STAND[0] + 4, y: STAND[1], ease: 'smooth' },
  { b: beat(48, 1), pose: PLANTED, x: STAND[0] + 16, y: STAND[1], ease: 'in' },
  { b: beat(48, 1.3), pose: POSES.fire, x: STAND[0] + 14, y: STAND[1], ease: 'out' },
  { b: beat(48, 3.7), pose: DRIVEN, x: STAND[0] - 96, y: STAND[1], ease: 'lin' },
  { b: beat(48, 3.86), pose: STRIDE, x: STAND[0] - 44, y: STAND[1], ease: 'lin' },
  { b: beat(48, 4), pose: STEPPED, x: STAND[0] + 14, y: STAND[1], ease: 'in' },
  { b: beat(48, 4.5), pose: STEPPED, x: STAND[0] + 14, y: STAND[1] },
  { b: beat(48, 4.65), pose: THROWN, x: STAND[0] + 14, y: STAND[1], ease: 'out' },
  { b: beat(49, 1), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(51, 1), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(51, 1.75), pose: ALONG, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: beat(51, 2.2), pose: PUSHED, x: UP_AT[0] - 48, y: UP_AT[1], h: UP_AT[2] + 8, ease: 'out' },
  { b: beat(51, 2.8), pose: LEANS, x: UP_AT[0] - 8, y: UP_AT[1], h: UP_AT[2] - 2 },
  { b: beat(51, 3.25), pose: PUSHED, x: UP_AT[0] - 38, y: UP_AT[1], h: UP_AT[2] + 6, ease: 'out' },
  { b: beat(51, 4), pose: driven(0), x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  ...kicks,
  { b: beat(53, 3), pose: driven(4), x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: beat(53, 3) + KICK.frames, pose: KICKED, x: UP_AT[0] - KICK.back, y: UP_AT[1], h: UP_AT[2] + KICK.up, ease: 'out' },
  { b: beat(53, 3.6), pose: HEAVE, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] - 6, ease: 'out' },
  { b: beat(53, 3.9), pose: PUSHED, x: UP_AT[0] - 52, y: UP_AT[1], h: UP_AT[2] + 6, ease: 'out' },
  { b: beat(53, 4.4), pose: LAST_HEAVE, x: UP_AT[0] + 4, y: UP_AT[1], h: UP_AT[2] - 12 },
  { b: beat(53, 4.8), pose: LAST_HEAVE, x: UP_AT[0] - 6, y: UP_AT[1], h: UP_AT[2] - 8 },
  { b: beat(54, 1), pose: ALONG, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: beat(54, 1.4), pose: ROCKED, x: UP_AT[0] - 24, y: UP_AT[1], h: UP_AT[2] + 12, ease: 'out' },
  { b: beat(54, 2.5), pose: ALONG, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: beat(54, 2.8), pose: LETS_GO, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] - 6, ease: 'in' },
  { b: beat(54, 3.3), pose: LETS_GO, x: UP_AT[0] + 8, y: UP_AT[1] - 4, h: UP_AT[2] - 10 },
  { b: beat(54, 3.8), pose: SWUNG, x: UP_AT[0] + 60, y: UP_AT[1] - 26, h: 170, turn: 0.3, ease: 'in' },
  { b: beat(54, 4.4), pose: HANG, x: UP_AT[0] + 110, y: UP_AT[1] - 46, h: 168, turn: -0.14, ease: 'out' },
  { b: beat(55, 1), pose: HANG, x: HUNG[0], y: HUNG[1], h: 168 },
  { b: beat(55, 2), pose: HANG, x: HUNG[0] - 2, y: HUNG[1] + 4, h: 166 },
  { b: beat(55, 2.3), pose: COILS, x: DROP.x, y: DROP.y, h: DROP.h, ease: 'out' },
  ...FALLS,
  { b: beat(55, 4), pose: LANDS, x: LAST_FEET[0], y: LAST_FEET[1], h: 0, turn: DIPS, ease: 'lin' },
  { b: beat(55, 4.2), pose: LANDS, x: LAST_FEET[0], y: LAST_FEET[1], h: 0, turn: DIPS },
  { b: beat(55, 4.5), pose: LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], h: 0 },
  { b: beat(56, 1), pose: LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], h: 0 }
]

export const heroFinish = (b: number): StandPose => upright(figAt(FINISH, b), stood(b))
