// Round two of the film's boss fight as a hand-to-hand fight: what the arrow figure looks like at every film frame from ROUND2 to ARMS.
// Plain numbers: no three.js, no clock, no state. Every function here is a pure function of the film frame (fractions allowed).
// The figure lives in one plane that shows its white face to the south of the page, so every blow is thrown along the page's x axis or up and down.
// Places are page px; `lift` is px above the floor: carried by the hip, hands and feet over the floor, and by `ground` on a thing he stands on.
import { POSES, mixPose, toPage, type StandPose, type V3 } from '../finish/acting'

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
export const START = { x: 409, y: 554 } as const
export const MARK = { x: 1357, y: 332 } as const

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
      feet: [g(p.feet[1]), g(p.feet[0])], toes: [-p.toes[1], -p.toes[0]], knees: [-p.knees[1], -p.knees[0]], pitch: [p.pitch[1], p.pitch[0]]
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
    upper: S([5, 34], -0.22, [[-24, 24, 4], [30, 78, 10]], [1, 1], [[-16, 2], [8, 12]], { pitch: [0.8, 0.5], stretch: 1.12, strain: 1 }),
    // A side kick: the wind-up (knee up) and the contact (the leg straight, the body leant away).
    kickWind: S([-4, 30], 0.3, [[-26, 44, 6], [10, 50, 8]], [1, 1], [[-10, 0], [12, 30]], { pitch: [0, 0.4], knees: [1, 1] }),
    kick: S([-6, 31], 0.72, [[-36, 36, 6], [-14, 56, 8]], [1, 1], [[-12, 0], [31, 45]], { pitch: [0, -0.5], strain: 0.8, stretch: 1.04 }),
    // The same in the air, for a spin kick: the other leg tucked.
    spinKick: S([-6, 32], 0.9, [[-40, 30, 6], [-22, 60, 8]], [1, 1], [[-16, 18], [31, 48]], { pitch: [0.6, -0.5], strain: 1, stretch: 1.05 }),
    // The heel raised over the head, and brought down.
    heelUp: S([0, 30], 0.42, [[-30, 40, 6], [26, 30, 6]], [1, 1], [[-10, 0], [12, 67]], { pitch: [0.8, -1.2], strain: 0.6 }),
    heelDown: S([4, 32], -0.3, [[-28, 54, 6], [22, 60, 6]], [1, 1], [[-18, 14], [38, 22]], { pitch: [0.8, -0.7], strain: 1, stretch: 1.05 }),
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
    // After it: arms hanging.
    spent: S([2, 27], -0.16, [[-34, 24, 5], [40, 23, 5]], [0, 0], [[-14, 0], [16, 0]], { stretch: 0.97 })
  } satisfies Record<string, StandPose>

  type Move = keyof typeof MOVES

  // `lift` is px above the floor. Over the floor it is carried by the hip, the hands and the feet, so that the shadow stays on the floor; on a thing he stands on (`deck`, px) it is carried by `ground`, and the shadow lies on that thing.
  let deck = 0
  const put = (f: number, move: Move | StandPose, x: number, y: number, lift = 0, dir: 1 | -1 = 1, e: Ease = 'smooth', o: Partial<StandPose> = {}, turns = 0): void => {
    const base = typeof move === 'string' ? MOVES[move] : move
    const faced = { ...(dir === 1 ? base : mirror(base)), ...o }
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
  // A flurry: at each contact the fist is out (held one frame more); between two contacts the other arm is already on its way.
  const flurry = (contacts: readonly number[], at: (n: number) => [number, number, number], dir: 1 | -1, moves: readonly Move[]): void => {
    contacts.forEach((c, n) => {
      const [x, y, lift] = at(n)
      put(c, moves[n % moves.length]!, x, y, lift, dir, 'in')
      held(1)
    })
  }

  // ---- Beat 1, 8868 to 8928: the split, the launch, the first blow on the shield.
  put(8868, POSES.power, START.x, START.y, 0, 1, 'hold')
  put(8871, 'backWind', START.x, START.y)
  put(8873, 'backhand', START.x, START.y, 0, 1, 'in'); held(2)
  put(8879, 'crouch', START.x - 6, START.y)
  put(8886, 'fly', 500, 552, 70, 1, 'in')
  put(8891, 'flyCocked', 600, 549, 62, 1, 'line')
  put(8894, 'windR', 628, 548, 58, 1, 'line', { feet: [[-40, 10], [-20, 4]], pitch: [0.9, 0.5] })
  put(8897, 'airR', 632, 548, 56, 1, 'in'); held(2)
  put(8906, 'tuck', 596, 554, 120, 1, 'out', {}, 1); unwind(-1)
  put(8912, 'crouch', 560, 560, 0, 1, 'in')
  put(8920, 'crouch', 520, 560, 0, 1, 'out', { hands: [[-30, 4, 6], [-6, 24, 8]] })
  put(8927, 'guard', 520, 560, 0, 1, 'smooth', { lean: 0.22, hip: [-4, 24] })
  // ---- Beat 2, 8928 to 8988: the spear, the run up the leg, the first flurry on the back of the helm.
  put(8938, 'crouch', 520, 560)
  put(8942, 'ball', 580, 558, 6, 1, 'line', {}, -0.5)
  put(8946, 'ball', 640, 556, 0, 1, 'line', {}, -1); unwind(1)
  run(8947, 8955, [660, 554], [800, 546], 1, 4, (t) => 20 + 120 * t)
  deck = 121
  put(8956, 'windL', bossAt(8956).x + 10, 545, 121, -1, 'out')
  flurry([8958, 8962, 8966, 8969, 8972, 8975], (n) => [bossAt(8958 + n * 3.4).x + 10 - n, 545, 121 + (n % 2 ? 6 : 0)], -1, ['punchL', 'punchR'])
  put(8980, 'kickWind', bossAt(8980).x + 6, 545, 136, -1, 'smooth', {}, -1); unwind(1)
  put(8982, 'spinKick', bossAt(8982).x + 2, 545, 140, -1, 'in'); held(2)
  put(8988, 'crouch', bossAt(8988).x + 16, 545, 128, -1)
  deck = 0
  // ---- Beat 3, 8988 to 9078: the rockets.
  put(8995, 'tuck', 720, 480, 210, -1, 'out')
  put(9000, 'crouch', 640, 440, 0, -1, 'in')
  run(9001, 9021, [636, 442], [560, 470], -1)
  run(9023, 9035, [548, 440], [521, 222], -1)
  put(9037, 'crouch', 521, 214, 0, 1)
  put(9041, 'fly', 610, 214, 70, 1, 'out')
  put(9056, 'fly', 1040, 228, 62, 1, 'line')
  put(9058, 'kickWind', 1090, 230, 66, 1, 'line')
  put(9060, 'kick', 1110, 230, 70, 1, 'in'); held(2)
  put(9066, 'crouch', 1180, 290, 0, -1, 'in')
  run(9068, 9076, [1182, 300], [1165, 455], -1)
  put(9077, 'windR', 1165, 455, 0, -1, 'line')
  // ---- Beat 4, 9078 to 9108: the one hit he takes.
  put(9078, 'rag', 1168, 453, 4, -1, 'hold')
  put(9096, 'splat', 1352, 374, 62, 1, 'line', {}, 2); unwind(-2); held(2)
  put(9106, 'spent', 1348, 392, 0, -1, 'in', { hip: [0, 12], feet: [[-22, 0], [16, 0]], hands: [[-30, 6, 5], [30, 8, 5]] })
  put(9107, POSES.knees, 1345, 395, 0, 1)
  // ---- Beat 5, 9108 to 9162: the roar.
  put(9118, 'guard', 1330, 425, 0, -1)
  put(9121, 'guard', 1330, 425, 0, -1)
  put(9125, 'brace', 1330, 425, 0, -1, 'out')
  put(9126, 'brace', 1334, 424, 0, -1, 'hold', { lean: 0.5 }); held(2)
  put(9146, 'brace', 1476, 390, 0, -1, 'out', { lean: 0.52, hip: [4, 19] })
  put(9156, 'guard', 1476, 390, 0, -1, 'smooth', { hands: [[-30, 30, 8], [-12, 34, 10]] })
  put(9161, 'crouch', 1478, 390, 0, -1)
  // ---- Beat 6, 9162 to 9258: the big flurry, 16 blows.
  put(9163, 'flyCocked', 1290, 470, 80, -1, 'line')
  put(9165, 'airR', 1136, 538, 96, -1, 'line'); held(2)
  flurry([9169, 9173, 9177, 9180, 9183, 9186, 9188, 9190], (n) => [1112 - n * 2, 536 + (n % 2 ? 4 : -4), 92 + (n % 3) * 7], -1, ['airL', 'airR'])
  put(9197, 'upWind', 1010, 540, 8, -1, 'out')
  put(9200, 'upper', 990, 540, 14, -1, 'in'); held(2)
  put(9212, 'tuck', 800, 544, 300, -1, 'out', {}, 1); unwind(-1)
  put(9216, 'heelUp', 762, 544, 300, -1)
  put(9219, 'heelDown', 754, 544, 204, -1, 'in'); held(2)
  put(9226, 'windL', 572, 544, 142, 1, 'smooth')
  flurry([9228, 9231], (n) => [567, 544, 128 + n * 6], 1, ['hookL', 'hookR'])
  put(9233, 'kickWind', 600, 544, 140, 1, 'line')
  put(9234, 'spinKick', 624, 544, 144, 1, 'in'); held(1)
  put(9238, 'backhand', 580, 544, 118, 1, 'in'); held(1)
  put(9245, 'floorCoil', 664, 548, 0, 1, 'in')
  put(9249, 'feetUp', 668, 548, 0, 1, 'in'); held(2)
  put(9257, 'crouch', 420, 560, 0, 1, 'out', {}, 1); unwind(-1)
  // ---- Beat 7, 9258 to 9330: the gallop; he vaults the helm.
  put(9262, 'guard', 420, 560)
  run(9263, 9283, [424, 560], [640, 548], 1)
  put(9285, 'crouch', 652, 547, 0, 1, 'line')
  deck = 237
  put(9288, 'handstand', 700, 544, 237, 1, 'out')
  put(9291, 'tuck', 716, 544, 262, 1, 'line', {}, -0.5); unwind(0.5)
  put(9292, 'stomp', 722, 544, 237, 1, 'in'); held(1)
  deck = 121
  run(9294, 9302, [760, 544], [990, 540], 1, 4, (t) => 124 + 30 * t)
  deck = 0
  put(9306, 'crouch', 1180, 500, 0, 1, 'in')
  put(9318, 'crouch', 1320, 455, 0, -1, 'out', { hands: [[-30, 4, 6], [-6, 24, 8]] })
  put(9330, 'guard', 1320, 455, 0, -1)
  // ---- Beat 8, 9330 to 9438: three beams, three dodges, the face.
  put(9338, 'guard', 1320, 455, 0, -1)
  put(9342, 'slide', 1290, 461, 0, -1, 'out')
  put(9350, 'slide', 1200, 478, 0, -1, 'out')
  run(9352, 9360, [1190, 500], [1104, 640], -1)
  put(9364, 'tuck', 1076, 662, 130, -1, 'out', {}, 0.5)
  put(9370, 'crouch', 1050, 640, 0, -1, 'in', {}, 1); unwind(-1)
  put(9373, 'slide', 980, 610, 0, -1, 'line')
  put(9382, 'slide', 640, 520, 0, -1, 'line')
  put(9385, 'crouch', 590, 590, 0, 1)
  put(9390, 'fly', 640, 630, 150, 1, 'out', {}, -0.5)
  put(9394, 'hammerUp', 705, 648, 236, 1, 'line', {}, -1); unwind(1)
  put(9396, 'hammer', 712, 650, 158, 1, 'in'); held(2)
  flurry([9401, 9404, 9407, 9410], (n) => [667 + n, 650, 122 + (n % 2) * 8], 1, ['airL', 'airR'])
  put(9414, 'kickWind', 690, 650, 128, 1)
  put(9417, 'kick', 728, 650, 131, 1, 'in'); held(2)
  put(9427, 'tuck', 1020, 500, 320, -1, 'out', {}, -1); unwind(1)
  put(9434, 'crouch', 1316, 369, 0, -1, 'in')
  put(9437, 'guard', 1316, 369, 0, -1, 'smooth', { grip: [0, 0] })
  // ---- Beat 9, 9438 to 9558: the volley struck back, the hand blasts.
  put(9454, 'guard', 1316, 369, 0, -1, 'smooth', { grip: [0, 0] })
  put(9457, 'guard', 1330, 300, 14, -1, 'out', { lean: -0.5, grip: [0, 0] })
  put(9459, 'batR', 1330, 300, 0, -1)
  put(9461, 'palmR', 1330, 300, 0, -1, 'in'); held(2)
  put(9465, 'batL', 1330, 300, 0, -1, 'in'); held(1)
  put(9470, 'palmR', 1328, 301, 0, -1, 'in'); held(2)
  put(9476, 'batR', 1326, 302, 0, -1, 'in'); held(1)
  put(9481, 'palmL', 1324, 303, 0, -1, 'in'); held(2)
  put(9487, 'kickWind', 1322, 304, 0, -1)
  put(9489, 'kick', 1322, 304, 0, -1, 'in'); held(1)
  put(9494, 'palmR', 1320, 305, 0, -1, 'in'); held(2)
  put(9500, 'windR', 1318, 306, 0, -1)
  put(9502, 'elbow', 1318, 306, 0, -1, 'in'); held(1)
  put(9506, 'palmL', 1316, 307, 0, -1, 'in'); held(2)
  put(9511, 'bothWind', 1314, 308, 0, -1)
  put(9513, 'both', 1314, 308, 0, -1, 'in', { hands: [[58, 60, 12], [60, 30, 13]] }); held(1)
  const RAPID = [9518, 9522, 9526, 9529, 9532, 9535, 9537, 9539, 9541] as const
  RAPID.forEach((f, n) => put(f, n % 2 ? 'palmL' : 'palmR', 1312 - n * 5, 309 + n * 2.6, 0, -1, 'in'))
  put(9548, 'bothWind', 1268, 331, 0, -1, 'out')
  put(9550, 'both', 1270, 330, 0, -1, 'in'); held(2)
  put(9558, 'both', 1300, 318, 0, -1, 'out')
  // ---- Beat 10, 9558 to 9667: after.
  put(9572, 'both', 1300, 318, 0, -1, 'hold')
  put(9600, 'spent', 1300, 318, 0, -1)
  put(9607, 'spent', 1300, 318, 0, -1)
  run(9610, 9646, [1304, 319], [MARK.x, MARK.y], 1, 9)
  put(9652, POSES.ready, MARK.x, MARK.y)
  put(9666, POSES.ready, MARK.x, MARK.y)

  keys.sort((a, b) => a.f - b.f)
  return keys
}
const all = (): Key[] => (made ??= make())


const eased = (t: number, e: Ease): number => (e === 'hold' ? 0 : e === 'line' ? t : e === 'out' ? 1 - (1 - t) ** 3 : e === 'in' ? t * t : t * t * (3 - 2 * t))

// The aura he keeps through round two: low while he moves, a column for a few frames on the heaviest blows and through the two-handed blast.
const COLUMNS: readonly [number, number, number][] = [[8897, 10, 1], [8982, 10, 1], [9200, 10, 1.2], [9219, 10, 1.2], [9249, 12, 1.5], [9396, 10, 1.2], [9543, 16, 1.5]]
function flameAt(f: number): NonNullable<StandPose['flame']> {
  let column = 0
  for (const [from, long, high] of COLUMNS) if (f >= from && f < from + long) column = Math.max(column, high * (1 - (f - from) / long) ** 0.5)
  const calm = f > 9572 ? Math.max(0.12, 0.3 - (f - 9572) / 300) : 0.3
  return { k: calm + 0.25 * Math.min(1, column), burst: 0, grown: 1, ...(column > 0 ? { column } : {}) }
}

function poseOnly(film: number): StandPose | null {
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

export interface FightFx {
  ghosts: { pose: StandPose; a: number }[]
  blasts: { from: V3; to: V3; r: number; age: number; hit?: boolean }[]
  hits: { x: number; y: number; z: number; r: number; age: number }[]
}

// After-images, hand blasts and flashes at the points of impact. Empty until they are built.
export function fightFxAt(film: number): FightFx {
  void film
  return { ghosts: [], blasts: [], hits: [] }
}

export const fightKeys = (): readonly { f: number }[] => all()
