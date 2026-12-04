import { POSES, mixPose, type StandPose } from '../stand/rig'
import { LAID, figAt, type FigKey } from './figure'
import { beat } from './plain'
import { PLACES } from './places'

// Running bars 42 to 45. HU-01: he comes down into the crater of his own power-up, strikes its far lip and tumbles on to the line; he lies. HU-03: the fist on 44.1+, the knee on 44.2. HU-04: he stands over 44.3 and 44.4. HU-05: his arms swing out wide on 44.4+ and his hands come together on the beat of 45.1 and stay so to the border.
const C = PLACES.waking
const REST = PLACES.rest
const TURN = Math.PI * 2

const STIRS: StandPose = mixPose(LAID, POSES.knees, 0.4)
const PROPS: StandPose = mixPose(LAID, POSES.knees, 0.35)
const STRAINS: StandPose = { ...mixPose(LAID, POSES.knees, 0.42), tremble: 0.4 }
const WIDE: StandPose = { ...POSES.ready, hip: [0, 32], hands: [[-50, 42, 5], [54, 44, 5]], stretch: 1.03 }

export const HUSH: readonly FigKey[] = [
  { b: beat(42, 1), pose: POSES.spent, x: C[0] - 5, y: C[1] - 57, h: 160, turn: 1.9 },
  { b: beat(42, 1.3), pose: POSES.spent, x: C[0] + 70, y: C[1] + 30, h: 14, turn: 3.4, ease: 'in' },
  { b: beat(42, 1.9), pose: LAID, x: 480, y: 600, h: 40, turn: 5.2, ease: 'lin' },
  { b: beat(42, 2.6), pose: LAID, x: REST[0], y: REST[1], h: 0, turn: TURN - 0.5, ease: 'out' },
  { b: beat(42, 2.85), pose: LAID, x: REST[0], y: REST[1], h: 0, turn: TURN - 0.5 },
  { b: beat(42, 3.15), pose: STIRS, x: REST[0], y: REST[1], h: 0, turn: TURN - 0.38, ease: 'out' },
  { b: beat(42, 3.7), pose: LAID, x: REST[0], y: REST[1], h: 0, turn: TURN - 0.5, ease: 'in' },
  { b: beat(44, 1), pose: LAID, x: REST[0], y: REST[1], h: 0, turn: TURN - 0.5 },
  { b: beat(44, 1.3), pose: PROPS, x: REST[0], y: REST[1], h: 0, turn: TURN - 0.4, ease: 'out' },
  { b: beat(44, 1.55), pose: STRAINS, x: REST[0], y: REST[1], h: 0, turn: TURN - 0.37 },
  { b: beat(44, 2), pose: POSES.knees, x: REST[0], y: REST[1], h: 0, turn: TURN, ease: 'smooth' },
  { b: beat(44, 3), pose: POSES.knees, x: REST[0], y: REST[1], h: 0, turn: TURN },
  { b: beat(44, 4), pose: POSES.ready, x: REST[0], y: REST[1], h: 0, turn: TURN },
  { b: beat(44, 4.6), pose: WIDE, x: REST[0], y: REST[1], h: 0, turn: TURN, ease: 'out' },
  { b: beat(45, 1), pose: POSES.charge0, x: REST[0], y: REST[1], h: 0, turn: TURN, ease: 'in' },
  { b: beat(46, 1), pose: POSES.charge1, x: REST[0], y: REST[1], h: 0, turn: TURN, ease: 'lin' }
]

export const heroHush = (b: number) => figAt(HUSH, b)
// His hand closes on 44.1+ and stays a fist until he stands.
export const hushFist = (b: number): 0 | 1 => (b >= beat(44, 1.5) && b < beat(44, 3.5) ? 1 : 0)
