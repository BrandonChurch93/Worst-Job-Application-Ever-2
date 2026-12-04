// PINBALL SCENE, THE LENS KIT (pin_lens). A STAND-IN for the take, of the take's shape, so that the lens draws before the ball's path is there. It is
// NOT the ball's path: the pinball builder owns that (src/scenes/pinball/take.ts). The day his take is on the base, kit/lens/index.ts reads his and this
// file is left out. The frames below are the choreography's targets (pinball-choreography-1204-v2.md with lens notes 1); they live here and nowhere else
// in the lens kit, and the places are read off src/table/layout.ts.
import { APRON_Y, LAST_Y, MID, OUTLET, PLUNGER, TIER_Y, floorZ, HIGHWAY_TOP } from '../../../../table/layout'
import type { Ball, Take } from './take'

const Y0 = TIER_Y[0]!
const Y1 = TIER_Y[1]!
const Y2 = TIER_Y[2]!
const F0 = floorZ(0) + 0.5
const F1 = floorZ(1) + 0.5
const F2 = floorZ(2) + 0.5

// A place on the way: the frame, the place of the ball's middle, what carries him, and the name the take gives the frame, where it has one.
type Stop = [n: number, x: number, y: number, z: number, st: string, ...names: string[]]
const WAY: Stop[] = [
  [0, PLUNGER[0], PLUNGER[1] - 0.2, F2 + 1.6, 'air', 'seq1'],
  [14, PLUNGER[0], PLUNGER[1], F2, 'cup', 'cupCatch'],
  [30, PLUNGER[0], PLUNGER[1], F2, 'cup', 'lampPlate'],
  [120, PLUNGER[0], PLUNGER[1], F2, 'cup', 'lampCorporate'],
  [150, PLUNGER[0], PLUNGER[1], F2, 'rail', 'launch', 'shot1.2'],
  [176, 17.7, Y2, F1, 'rail'],
  [196, 17.7, Y1, F0, 'rail'],
  [214, 17.7, Y0 + 1.9, F0, 'rail', 'arc'],
  [218, 17.3, Y0 + 1.3, F0, 'rail'],
  [221, 16.4, Y0 + 1.05, F0, 'rail'],
  [262, 7.0, Y0 + 1.05, F0, 'rail'],
  [266, 5.8, Y0 + 1.3, F0, 'rail'],
  [269, 5.3, Y0 + 1.9, F0, 'rail'],
  [273, 5.3, Y0 + 2.7, F0, 'roll', 'laneOut'],
  [300, 6.5, Y0 + 6.3, F0, 'roll', 'sling1'],
  [309, 9.7, Y0 + 7.4, F0, 'roll', 'shot1.3'],
  [330, 10.0, Y0 + 5.7, F0, 'door', 'doorStrike'],
  [360, 10.0, Y0 + 5.7, F0, 'roll', 'doorThrow'],
  [375, 10.6, Y0 + 8.9, F0, 'roll', 'shot1.4'],
  [405, 12.9, Y0 + 7.0, F0, 'roll', 'try1Kick'],
  [435, 8.0, Y0 + 9.2, F0 + 0.3, 'roll', 'try1Land'],
  [447, 9.4, Y0 + 10.3, F0, 'roll'],
  [450, MID, Y0 + 11.05, F0, 'air', 'edge1'],
  [465, MID, Y1 + 0.9, F1 + 0.4, 'air'],
  [480, 9.6, Y1 + 2.3, F1, 'roll', 'seq2', 'officeLand'],
  [570, 10.0, Y1 + 4.0, F1, 'roll', 'lightning1'],
  [645, 10.3, Y1 + 4.1, F1, 'roll', 'shot2.4'],
  [660, MID, Y1 + 6.2, F1, 'roll', 'tripleKick'],
  [690, MID, Y1 + 11.05, F1, 'air', 'shot2.5'],
  [706, MID, Y2 + 0.9, F2 + 0.3, 'roll'],
  [742, 5.6, Y2 + 5.6, F2, 'roll', 'shot3.1'],
  [750, 5.05, Y2 + 4.0, F2, 'held', 'firehouseSlam', 'seq3'],
  [760, 5.05, Y2 + 3.9, F2, 'held', 'thump1'],
  [770, 5.05, Y2 + 3.9, F2, 'held', 'thump2'],
  [780, 5.05, Y2 + 3.9, F2, 'roll', 'firehouseKick'],
  [787, 5.25, Y2 + 4.7, F2, 'roll', 'shot3.2'],
  [810, 6.6, Y2 + 6.4, F2, 'roll', 'slingHazard'],
  [840, 9.0, Y2 + 3.2, F2, 'roll'],
  [870, 4.9, Y2 + 4.4, F2, 'roll', 'shot3.3', 'studentLoans'],
  [942, 12.2, Y2 + 9.35, F2 + 0.3, 'roll', 'try3Land'],
  [990, 11.1, Y2 + 9.95, F2 + 0.3, 'roll', 'click1'],
  [1005, 8.6, Y2 + 6.9, F2, 'air', 'seq4'],
  [1012, 6.9, Y2 + 4.9, F2, 'rail', 'wireFoot'],
  [1020, 7.6, Y2 + 4.2, F2 + 0.175 * HIGHWAY_TOP, 'rail'],
  [1030, 9.0, Y2 + 3.7, F2 + 0.386 * HIGHWAY_TOP, 'rail'],
  [1040, 10.6, Y2 + 3.5, F2 + 0.596 * HIGHWAY_TOP, 'rail'],
  [1050, 12.2, Y2 + 3.6, F2 + 0.789 * HIGHWAY_TOP, 'rail'],
  [1058, 13.4, Y2 + 3.95, F2 + 0.93 * HIGHWAY_TOP, 'rail'],
  [1065, 14.45, Y2 + 5.0, F2 + HIGHWAY_TOP, 'rail', 'shot4.2', 'coilMouth'],
  [1105, 14.6, Y2 + 6.7, F2, 'roll', 'shot4.3', 'coilFoot'],
  [1118, 6.7, Y2 + 6.4, F2, 'roll', 'slingLeft'],
  [1129, 13.3, Y2 + 6.4, F2, 'roll', 'slingRight'],
  [1140, 5.3, Y2 + 4.3, F2, 'roll', 'signHit'],
  [1170, 13.2, Y2 + 6.6, F2, 'roll', 'slingBack'],
  [1200, 8.6, Y2 + 5.2, F2, 'roll', 'steel1'],
  [1214, 10.6, Y2 + 6.4, F2, 'roll'],
  [1215, 10.5, Y2 + 6.3, F2, 'roll', 'steel2'],
  [1223, 11.35, Y2 + 7.2, F2, 'roll', 'shot4.4'],
  [1229, 12.0, Y2 + 7.9, F2, 'roll'],
  [1230, 12.0, Y2 + 7.9, F2, 'held', 'steel3'],
  [1242, 12.0, Y2 + 7.9, F2, 'roll', 'blackout'],
  [1290, 12.6, Y2 + 9.2, F2 + 0.3, 'roll'],
  [1320, 11.3, Y2 + 9.85, F2 + 0.3, 'held', 'click2'],
  [1329, 12.3, Y2 + 8.6, F2 + 0.5, 'held', 'shot4.5'],
  [1350, 12.3, Y2 + 8.6, F2 + 0.5, 'held', 'doorLights'],
  [1380, 12.3, Y2 + 8.6, F2 + 0.5, 'air', 'click3'],
  [1392, 6.9, Y2 + 4.9, F2, 'rail'],
  [1395, 7.25, Y2 + 4.55, F2 + 0.09 * HIGHWAY_TOP, 'rail', 'seq5'],
  [1398, 7.6, Y2 + 4.2, F2 + 0.175 * HIGHWAY_TOP, 'rail'],
  [1412, 9.0, Y2 + 3.7, F2 + 0.386 * HIGHWAY_TOP, 'rail'],
  [1427, 10.6, Y2 + 3.5, F2 + 0.596 * HIGHWAY_TOP, 'rail'],
  [1442, 12.2, Y2 + 3.6, F2 + 0.789 * HIGHWAY_TOP, 'rail'],
  [1455, 13.4, Y2 + 3.4, F2 + 0.93 * HIGHWAY_TOP, 'air', 'smash'],
  [1465, 13.6, Y2 + 0.8, F2 + 5.6, 'air', 'shot5.2'],
  [1500, 12.4, Y1 + 3.5, F2 + 9.0, 'air', 'shot5.3'],
  [1515, 11.6, Y1 - 1.5, F2 + 9.4, 'air', 'apex'],
  [1530, 10.9, Y0 + 9.4, F0 + 5.0, 'air', 'lampCorporateBurst'],
  [1545, 10.1, Y0 + 7.5, F0 + 0.5, 'air', 'shot5.4'],
  [1550, 10.0, Y0 + 7.0, F0, 'roll'],
  [1560, 10.0, Y0 + 5.9, F0, 'roll', 'hqBlow'],
  [1569, 10.0, Y0 + 4.85, F0, 'roll', 'doorsIn'],
  [1590, 10.0, Y0 + 3.3, F0 + 1.5, 'tube', 'shot5.5', 'windowFirst'],
  [1620, 10.0, Y0 + 1.6, F0 + 3.0, 'tube'],
  [1640, 2.3, Y0 + 1.05, F0, 'tube'],
  [1665, 2.3, Y1 + 3.0, F1, 'tube', 'shot5.6'],
  [1695, 2.3, APRON_Y + 1.0, F2, 'tube', 'page'],
  [1705, OUTLET.x, LAST_Y + 1.6, -0.6, 'tube'],
  [1725, OUTLET.x, OUTLET.y, -0.4, 'bowl', 'bowl'],
  [1784, OUTLET.x, OUTLET.y, -0.4, 'bowl'],
  [1785, OUTLET.x, OUTLET.y, -0.4, 'bowl', 'seq6']
]
const LENGTH = 1785

const named = new Map<string, number>()
for (const s of WAY) for (const name of s.slice(5) as string[]) named.set(name, s[0])

// The cups pass him round between officeLand and the triple kick, quicker each time; in the revolving door he goes round with it. Both only so that the
// stand-in moves as the shot will; the take's own way replaces them.
const CUPS: [number, number][] = [[8.9, Y1 + 3.2], [11.1, Y1 + 3.2], [MID, Y1 + 5.1]]
const place = (n: number): [number, number, number, string] => {
  let i = 0
  while (i < WAY.length - 2 && n >= WAY[i + 1]![0]) i++
  const a = WAY[i]!
  const b = WAY[i + 1]!
  const k = Math.max(0, Math.min(1, (n - a[0]) / Math.max(1e-6, b[0] - a[0])))
  let x = a[1] + (b[1] - a[1]) * k
  let y = a[2] + (b[2] - a[2]) * k
  let z = a[3] + (b[3] - a[3]) * k
  const door = named.get('doorStrike')!
  const thrown = named.get('doorThrow')!
  if (n >= door && n < thrown) {
    const u = (n - door) / (thrown - door)
    const turn = 2 * Math.PI * 3 * (0.6 * u + 0.4 * u * u)
    x = 10.0 + 0.6 * Math.sin(turn)
    y = Y0 + 5.1 + 0.6 * Math.cos(turn)
  }
  const land = named.get('seq2')!
  const kick = named.get('tripleKick')!
  if (n >= land && n < kick) {
    const u = (n - land) / (kick - land)
    const beat = 22 * u + 14 * u * u
    const j = Math.floor(beat)
    const f = beat - j
    const from = CUPS[j % 3]!
    const to = CUPS[(j + 1) % 3]!
    const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2 + (p[0] - MID) * 0.25, (p[1] + q[1]) / 2 + (p[1] - Y1 - 3.83) * 0.25]
    const p0 = mid(CUPS[(j + 2) % 3]!, from)
    const p1 = mid(from, to)
    x = p0[0] + (p1[0] - p0[0]) * f
    y = p0[1] + (p1[1] - p0[1]) * f
    z = F1
  }
  // The flight is an arc: its height is the way's own, rounded.
  return [x, y, z, a[4]]
}

const ballAt = (n: number): Ball => {
  const m = Math.max(0, Math.min(LENGTH - 1, n))
  const [x, y, z, st] = place(m)
  const a = place(Math.max(0, m - 0.5))
  const b = place(Math.min(LENGTH - 1, m + 0.5))
  const dt = (Math.min(LENGTH - 1, m + 0.5) - Math.max(0, m - 0.5)) / 60
  const vx = (b[0] - a[0]) / dt
  const vy = (b[1] - a[1]) / dt
  const vz = (b[2] - a[2]) / dt
  return { x, y, z, vx, vy, vz, speed: Math.hypot(vx, vy, vz), st, fire: m >= named.get('firehouseKick')! ? 'roar' : 'none', rate: 1 }
}

export const standIn: Take = {
  frameOf(name: string): number {
    const n = named.get(name)
    if (n === undefined) throw new Error(`the stand-in take has no name "${name}"`)
    return n
  },
  ballAt,
  takeLength: LENGTH
}
