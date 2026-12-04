import { POSES, mixPose, smooth, span, type StandPose } from '../stand/rig'
import { figAt, laidOut, upright, type FigKey } from './figure'
import { beat } from './plain'
import { PLACES } from './places'

// Running bars 46 to 55. FI-01: he fires on 46.1. FI-02: pushed back to his stand, a knee buckles on 47.3+. FI-03: the back foot lifts and stamps on 48.1, his shoes are driven back half a body length through the bar, he throws his whole body forward on 48.4 and again on 48.4+. FI-04, FI-05: planted, leaning. FI-06 to FI-08: his shoes leave the ground on 51.1 and he goes up, one and a half body lengths, and half a body length back, laid out along his beam behind his two hands, the beam slanting down into the bores; he hangs there to 54. FI-09: the wash of 54.1 rocks him back where he hangs. FI-10: he drifts to over the place the first fixed frame has him and comes straight down on 55.4 into the old film's pose.
const REST = PLACES.rest
const STAND = PLACES.stand
const BODY = 110
const SLANT = -22
const ALONG = laidOut(SLANT)
const ROCKED = laidOut(SLANT + 16)
const UP_AT = [STAND[0] - 0.65 * BODY, STAND[1], 1.6 * BODY] as const
const BUCKLED = mixPose(POSES.fire, POSES.knees, 0.35)
const STEPS: StandPose = { ...POSES.fire, hip: [8, 27], feet: [[-30, 13], [24, 0]] }
const PLANTED: StandPose = { ...POSES.fire, hip: [11, 20], lean: -0.27, feet: [[-54, 0], [24, 0]] }
const DRIVEN: StandPose = { ...POSES.fire, hip: [3, 24], lean: -0.06, feet: [[-44, 0], [20, 0]] }
const HANG = mixPose(ALONG, POSES.spent, 0.6)
export const LAST_POSE: StandPose = { ...POSES.spent, hip: [6.991274434156399, 23.3525302211934], lean: -0.253752186213992, stretch: 0.954642232510288, hands: [[-8.56423676185617, 19.392669753086402, 6.5357767489712], [51.08892309051499, 18.392669753086402, 6.5357767489712]], strain: 0.03839441872427999, feet: [[-27.759162808641996, 2.4736040964523593], [26.9912744341564, 0]], toes: [1, 1], knees: [1, 1] }
export const LAST_FEET = [510.31578947368416, 741.7894736842105] as const
const LANDS = mixPose(LAST_POSE, POSES.knees, 0.45)

export const FINISH: readonly FigKey[] = [
  { b: beat(46, 1), pose: POSES.fire, x: REST[0], y: REST[1] },
  { b: beat(46, 1.3), pose: POSES.fireOver, x: REST[0], y: REST[1], ease: 'out' },
  { b: beat(47, 1), pose: POSES.fire, x: REST[0], y: REST[1] },
  { b: beat(47, 3.5), pose: POSES.fire, x: STAND[0] + 22, y: STAND[1] - 3, ease: 'lin' },
  { b: beat(47, 3.8), pose: BUCKLED, x: STAND[0] + 14, y: STAND[1] - 2, ease: 'out' },
  { b: beat(47, 4.6), pose: STEPS, x: STAND[0] + 4, y: STAND[1], ease: 'smooth' },
  { b: beat(48, 1), pose: PLANTED, x: STAND[0] + 16, y: STAND[1], ease: 'in' },
  { b: beat(48, 1.3), pose: POSES.fire, x: STAND[0] + 14, y: STAND[1], ease: 'out' },
  { b: beat(48, 4), pose: DRIVEN, x: STAND[0] - 46, y: STAND[1], ease: 'lin' },
  { b: beat(48, 4.15), pose: POSES.fireOver, x: STAND[0] + 10, y: STAND[1], ease: 'out' },
  { b: beat(48, 4.5), pose: POSES.fire, x: STAND[0] - 8, y: STAND[1] },
  { b: beat(48, 4.65), pose: POSES.fireOver, x: STAND[0] + 30, y: STAND[1], ease: 'out' },
  { b: beat(49, 1), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(51, 1), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(51, 1.75), pose: ALONG, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: beat(52, 3), pose: ALONG, x: UP_AT[0] + 4, y: UP_AT[1], h: UP_AT[2] - 8 },
  { b: beat(54, 1), pose: ALONG, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: beat(54, 1.4), pose: ROCKED, x: UP_AT[0] - 24, y: UP_AT[1], h: UP_AT[2] + 12, ease: 'out' },
  { b: beat(54, 3), pose: ALONG, x: UP_AT[0], y: UP_AT[1], h: UP_AT[2] },
  { b: beat(55, 1), pose: HANG, x: (UP_AT[0] + LAST_FEET[0]) / 2, y: (UP_AT[1] + LAST_FEET[1]) / 2, h: 150 },
  { b: beat(55, 3.6), pose: HANG, x: LAST_FEET[0], y: LAST_FEET[1], h: 140, ease: 'lin' },
  { b: beat(55, 4), pose: LANDS, x: LAST_FEET[0], y: LAST_FEET[1], h: 0, ease: 'in' },
  { b: beat(55, 4.5), pose: LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], h: 0, ease: 'out' },
  { b: beat(56, 1), pose: LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], h: 0 }
]

const stood = (b: number): number => (b >= beat(55, 1) ? 0 : smooth(span(b, beat(51, 1), beat(51, 1.75))))
export const heroFinish = (b: number): StandPose => upright(figAt(FINISH, b), stood(b))
