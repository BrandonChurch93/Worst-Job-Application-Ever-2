import { POSES, mixPose, type StandPose } from '../stand/rig'
import { LEVEL, figAt, type FigKey } from './figure'
import { beat } from './plain'
import { PLACES } from './places'

// Running bars 46 to 55. FI-01: he fires on 46.1. FI-02: pushed back to his stand, a knee buckles on 47.3+. FI-03: the back foot stamps on 48.1, he shoves on 48.4 and 48.4+. FI-04, FI-05: planted, leaning. FI-06 to FI-08: his shoes leave the ground on 51.1 and he lies out level behind his hands, one body length forward. FI-09: the wash of 54.1 pushes him back to over his stand, his hands sink. FI-10: he comes down on 55.4 into the low pose of the first fixed frame.
const REST = PLACES.rest
const STAND = PLACES.stand
const BODY = 110
const BUCKLED = mixPose(POSES.fire, POSES.knees, 0.35)
const HANG = mixPose(LEVEL, POSES.spent, 0.6)
export const LAST_POSE: StandPose = { ...POSES.spent, hip: [6.991274434156399, 23.3525302211934], lean: -0.253752186213992, stretch: 0.954642232510288, hands: [[-8.56423676185617, 19.392669753086402, 6.5357767489712], [51.08892309051499, 18.392669753086402, 6.5357767489712]], strain: 0.03839441872427999, feet: [[-27.759162808641996, 2.4736040964523593], [26.9912744341564, 0]], toes: [1, 1], knees: [1, 1] }
export const LAST_FEET = [515.9, 774.4] as const
const LANDS = mixPose(LAST_POSE, POSES.knees, 0.45)

export const FINISH: readonly FigKey[] = [
  { b: beat(46, 1), pose: POSES.fire, x: REST[0], y: REST[1] },
  { b: beat(46, 1.3), pose: POSES.fireOver, x: REST[0], y: REST[1], ease: 'out' },
  { b: beat(47, 1), pose: POSES.fire, x: REST[0], y: REST[1] },
  { b: beat(47, 3.5), pose: POSES.fire, x: STAND[0] + 22, y: STAND[1] - 3, ease: 'lin' },
  { b: beat(47, 3.8), pose: BUCKLED, x: STAND[0] + 14, y: STAND[1] - 2, ease: 'out' },
  { b: beat(48, 1), pose: POSES.fire, x: STAND[0], y: STAND[1], ease: 'in' },
  { b: beat(48, 4), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(48, 4.15), pose: POSES.fireOver, x: STAND[0] + 8, y: STAND[1], ease: 'out' },
  { b: beat(48, 4.5), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(48, 4.65), pose: POSES.fireOver, x: STAND[0] + 8, y: STAND[1], ease: 'out' },
  { b: beat(49, 1), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(51, 1), pose: POSES.fire, x: STAND[0], y: STAND[1] },
  { b: beat(51, 1.5), pose: LEVEL, x: STAND[0] + BODY, y: STAND[1], h: 58, ease: 'out' },
  { b: beat(54, 1), pose: LEVEL, x: STAND[0] + BODY, y: STAND[1], h: 58 },
  { b: beat(54, 1.6), pose: LEVEL, x: STAND[0], y: STAND[1], h: 64, ease: 'out' },
  { b: beat(55, 1), pose: HANG, x: (STAND[0] + LAST_FEET[0]) / 2, y: (STAND[1] + LAST_FEET[1]) / 2, h: 46 },
  { b: beat(55, 3.7), pose: HANG, x: LAST_FEET[0], y: LAST_FEET[1], h: 26, ease: 'lin' },
  { b: beat(55, 4), pose: LANDS, x: LAST_FEET[0], y: LAST_FEET[1], h: 0, ease: 'in' },
  { b: beat(55, 4.5), pose: LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], h: 0, ease: 'out' },
  { b: beat(56, 1), pose: LAST_POSE, x: LAST_FEET[0], y: LAST_FEET[1], h: 0 }
]

export const heroFinish = (b: number) => figAt(FINISH, b)
