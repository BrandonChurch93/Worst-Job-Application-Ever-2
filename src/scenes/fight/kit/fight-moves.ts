// The moves the hero of the fight scene is cut from in sequences s3 to s6, and the few tools that lay them on the clock. Kept by the fight helper.
// Plain numbers: no three.js, no clock of its own, nothing kept from frame to frame. A pose is the body's own state (StandPose of src/cursor/stand):
// the scene hands it to his body. The moves are the ones of the old round two (src/boss/fight/choreo.ts, the same helper's), copied, not changed:
// the old file is not edited and not read. The figure lives in one plane that shows its white face to the south of the page, so a blow is thrown
// along the page's x axis or up and down. Places are page pixels; `lift` is pixels above the floor.
import { POSES, mixPose, toPage, type StandPose, type V2, type V3 } from '../../../cursor/stand/rig'
import { at } from '../clock'

export type { StandPose, V2, V3 }
export type Ease = 'smooth' | 'out' | 'in' | 'line' | 'hold'

// His size in the fight: 1.5 of the cursor's own, never changed (a standing rule).
export const SCALE = 1.5
// HIS LENGTH (order 679 as the lead read it 8:01 AM MT Dec 4: not stretched or squashed beyond what the approved pictures show; the fight director
// 8:09 AM MT): the approved figure's own poses run from 0.88 to 1.08 of his length along the arrow, and no move or key of the fight goes outside
// that. The give on the frame before a blow (his length times 1.16) is kept, capped at 1.08. His chest swells no more than the rig's own 0.35.
export const LENGTH = { least: 0.88, most: 1.08, chest: 0.35, give: 1.16 } as const
const fit = (v: number): number => Math.min(LENGTH.most, Math.max(LENGTH.least, v))
const TURN = Math.PI * 2

// A pose facing page-right (the enemy is to the right). `dir` -1 mirrors it.
const S = (hip: V2, lean: number, hands: [V3, V3], grip: V2, feet: [V2, V2], o: Partial<StandPose> = {}): StandPose => ({
  ...POSES.ready, hip, lean, hands, grip, feet, toes: [1, 1], knees: [1, 1], pitch: [0, 0], stretch: 1, puff: 0, tremble: 0, strain: 0, taut: 0, ...o
})

export function mirror(p: StandPose): StandPose {
  const h = (v: V3): V3 => [-v[0], v[1], v[2]]
  const g = (v: V2): V2 => [-v[0], v[1]]
  return {
    ...p, hip: g(p.hip), lean: -p.lean,
    hands: [h(p.hands[1]), h(p.hands[0])], grip: [p.grip[1], p.grip[0]],
    feet: [g(p.feet[1]), g(p.feet[0])], toes: [-p.toes[1], -p.toes[0]], knees: [-p.knees[1], -p.knees[0]], pitch: [p.pitch[1], p.pitch[0]],
    ...(p.bend ? { bend: [g(p.bend[1] as V2), g(p.bend[0] as V2)] as [V2, V2] } : {})
  }
}

// The moves, all facing page-right.
export const MOVES = {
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
  upper: S([5, 34], -0.22, [[-24, 24, 4], [30, 78, 10]], [1, 1], [[-16, 2], [8, 12]], { pitch: [0.8, 0.5], stretch: 1.08, strain: 1, taut: 1 }),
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
  feetUp: S([8, 40], -2.6, [[-8, 0, 4], [10, 0, 6]], [0, 0], [[20, 78], [32, 74]], { pitch: [-1.4, -1.4], stretch: 1.08, strain: 1 }),
  // A handstand on a thing, the body straight over it.
  handstand: S([0, 44], Math.PI, [[-9, 0, 4], [9, 0, 6]], [0, 0], [[-6, 84], [8, 82]], { pitch: [-1.5, -1.5], stretch: 1.05 }),
  // Both heels driven down on a thing.
  stomp: S([0, 17], -0.1, [[-34, 46, 6], [36, 48, 6]], [1, 1], [[-8, 0], [9, 0]], { stretch: 0.92, strain: 1 }),
  // Running: two poses, one for each foot.
  runA: S([6, 25], -0.5, [[34, 40, 8], [-26, 30, 4]], [1, 1], [[-34, 12], [20, 0]], { pitch: [1.0, 0] }),
  runB: S([6, 27], -0.5, [[-26, 30, 4], [34, 42, 8]], [1, 1], [[14, 2], [-28, 16]], { pitch: [0, 1.0] }),
  // Rolled into a ball.
  ball: S([0, 15], -0.6, [[10, 14, 6], [16, 20, 6]], [1, 1], [[-8, 4], [8, 2]], { stretch: 0.88 }),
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
  hammerUp: S([0, 30], 0.3, [[2, 96, 8], [8, 98, 10]], [1, 1], [[-22, 10], [-6, 18]], { pitch: [0.8, 0.6], stretch: 1.08, strain: 0.7 }),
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
  dropKick: S([-8, 30], 1.32, [[-44, 40, 6], [-36, 58, 8]], [1, 1], [[44, 31], [47, 40]], { pitch: [-0.9, -0.9], strain: 1, stretch: 1.08, taut: 1 }),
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
  hand: S([0, 28], -0.04, [[-22, 37, 4], [50, 56, 12]], [1, 0], [[-18, 0], [16, 0]], { taut: 1 }),
  // NEW for the scene, each a first blocking pose (the nearest thing that was there, bent to the shot):
  // Lying as the plain arrow lies, limbs in: the body of bars 17 to 22 before the arms come.
  lying: { ...POSES.lying },
  // Lying with one arm out and up, the hand shut on a thing above him (the spear point of 22.3); `both`: the second arm beside it (22.4).
  gripOne: S([0, 31], 0, [[-12, 44, 3], [4, 40, 30]], [1, 1], [[-6, 22], [6, 22]], { rise: 0, legs: 0, arms: 1, each: [0, 1], strain: 0.8 }),
  gripBoth: S([0, 31], 0, [[-4, 40, 30], [6, 40, 30]], [1, 1], [[-6, 22], [6, 22]], { rise: 0, legs: 0, arms: 1, strain: 1 }),
  // One knee and one hand on the floor, the head down: out of the shards (28.1), the stumble (40.1).
  down: S([-4, 11], -0.5, [[-24, 16, 5], [22, 0, 8]], [0.4, 0], [[-26, 0], [16, 0]], { stretch: 0.93, knees: [1, 1] }),
  // On his back on the floor, limbs loose (30.2+ to 30.4, the pin).
  onBack: S([0, 9], 1.45, [[-40, 14, 4], [-30, 26, 4]], [0, 0], [[26, 6], [34, 2]], { pitch: [0.6, 0.6], stretch: 0.96 }),
  // On his back, both hands and one shoe up against a thing that presses down on him (31.1).
  pressUp: S([0, 9], 1.3, [[2, 46, 6], [16, 44, 8]], [0, 0], [[30, 40], [34, 4]], { pitch: [-1.2, 0.6], strain: 1, tremble: 0.6 }),
  // Both hands shut on a thing at the height of his chest, feet braced wide: the catch of the cannon (32.2+) and the heave (32.3).
  catchBoth: S([-2, 22], -0.2, [[40, 44, 10], [46, 34, 12]], [1, 1], [[-30, 0], [24, 0]], { strain: 1 }),
  heave: S([-10, 20], 0.5, [[20, 50, 10], [26, 40, 12]], [1, 1], [[-22, 0], [30, 0]], { strain: 1, stretch: 1.04, tremble: 0.5 }),
  // Standing with both arms hanging and the hands open (33.1, 41.1).
  hang: S([2, 27], -0.1, [[-20, 16, 5], [22, 15, 5]], [0, 0], [[-14, 0], [16, 0]], { stretch: 0.97 }),
  // Kneeling, one open hand held out low before him, palm down (34.1 to 34.4).
  layHand: S([-3, 13], -0.34, [[-20, 20, 5], [40, 12, 10]], [0.6, 0], [[-24, 0], [18, 0]], { stretch: 0.95, knees: [1, 1] }),
  // Flat out along the deck, the whole right arm thrown forward, fingers open (38.4).
  lunge: S([6, 12], -1.2, [[-24, 14, 4], [78, 14, 12]], [1, 0], [[-48, 4], [-36, 0]], { pitch: [1.2, 1.2], stretch: 1.08, taut: 1, strain: 1 }),
  // The left arm hangs low while the right fights (from 37.3): what is said of a move is said for the right hand only.
  lowLeft: S([0, 26], -0.14, [[-14, 14, 5], [32, 52, 10]], [0, 1], [[-22, 0], [18, 0]])
} satisfies Record<string, StandPose>
export type Move = keyof typeof MOVES

const eased = (t: number, e: Ease): number => (e === 'hold' ? 0 : e === 'line' ? t : e === 'out' ? 1 - (1 - t) ** 3 : e === 'in' ? t * t : t * t * (3 - 2 * t))

// The figure stands upright in the scene: its plane is turned up from the page by `tip` over the standing figure's own rise. Lying (rise 0) it lies flat.
export const UP = Math.PI / 2 - 0.698
// His size is the cursor's own while his legs are in and 1.5 of it once they are out, as the approved power-up has it (src/boss/finish/acting.ts); never else.
const whole = (p: StandPose): StandPose => ({ ...p, stretch: fit(p.stretch), puff: Math.min(LENGTH.chest, p.puff), scale: 1 + (SCALE - 1) * Math.min(1, Math.max(0, p.legs)), tip: UP * p.rise })

/** A point of the machine by its own measures (pixels ahead along its nose, to its left, up from the floor) on the page at a frame: page x, page y, pixels above the floor. */
export type Hull = (frame: number, fwd: number, left: number, up: number) => V3
/** A seat on the machine: pixels ahead, to its left, up. */
export type Seat = readonly [number, number, number]
export interface Key { f: number; p: StandPose; e: Ease; seat?: Seat; off?: V3 }
export type When = string | readonly [string, number]
export const frameOf = (w: When): number => (typeof w === 'string' ? at(w) : at(w[0]) + w[1])
export type Limb = 'fist' | 'shoe' | 'top' | 'low' | 'hands' | 'middle'

/** The keys of one stretch of acting, laid on the clock. Written once when the file is read; never changed after. */
export interface Laid {
  /** A key: at a place of the clock ('26.2+') or `n` frames from one (['26.2+', -3]), a move, where the middle of his feet is on the page, how high he is.
   *  While he rides the machine (`ride`), x and y are pixels from his seat on the page and `lift` is pixels above the seat. */
  put(when: When, move: Move | StandPose, x: number, y: number, lift?: number, dir?: 1 | -1, e?: Ease, o?: Partial<StandPose>, turns?: number): void
  /** The key before, held `n` frames more. */
  held(n: number): void
  /** The key before, held up to a place of the clock. */
  hold(until: When): void
  /** A blow that lands on `when`: the key before it is the wind-up, one frame before the contact the limb is most of the way out, the contact is held `hold` frames. */
  strike(when: When, move: Move | StandPose, x: number, y: number, lift?: number, dir?: 1 | -1, hold?: number, o?: Partial<StandPose>, turns?: number): void
  /** Whole turns taken off or put on without the figure moving: the key before is said again with the new count. */
  unwind(turns: number): void
  /** From here on he stands on the machine at this seat and goes where it goes; null: he is off it. */
  ride(seat: Seat | null): void
  /** Where the middle of his feet must be (x, y, lift) for a limb of a move to be on a point of the page. */
  feetFor(move: Move | StandPose, dir: 1 | -1, limb: Limb, target: V3, o?: Partial<StandPose>): V3
}

/** `clockAt`: the clock the places are asked of (the 55-bar cut's unless another is handed in: the second clock's keys hand in their own `at`). */
export function lay(hull: Hull, build: (k: Laid) => void, clockAt: (name: string) => number = at): readonly Key[] {
  const frameOf = (w: When): number => (typeof w === 'string' ? clockAt(w) : clockAt(w[0]) + w[1])
  const keys: Key[] = []
  let seat: Seat | null = null
  const posed = (move: Move | StandPose, lift: number, dir: 1 | -1, o: Partial<StandPose>, turns: number, deck: number): StandPose => {
    const base = typeof move === 'string' ? MOVES[move] : move
    // What is changed in a move is said in the move's own sense (facing page-right), before the mirror.
    const faced = dir === 1 ? { ...base, ...o } : mirror({ ...base, ...o })
    // Lying flat (rise 0) his plane is the page: how high he is lifted is carried by `ground`, not by the plane.
    if (faced.rise === 0) return whole({ ...faced, lean: faced.lean + turns * TURN, x: 0, y: 0, ground: deck + lift })
    const up = lift / SCALE
    return whole({
      ...faced, lean: faced.lean + turns * TURN, x: 0, y: 0, ground: deck,
      hip: [faced.hip[0], faced.hip[1] + up],
      hands: [[faced.hands[0][0], faced.hands[0][1] + up, faced.hands[0][2]], [faced.hands[1][0], faced.hands[1][1] + up, faced.hands[1][2]]],
      feet: [[faced.feet[0][0], faced.feet[0][1] + up], [faced.feet[1][0], faced.feet[1][1] + up]]
    })
  }
  const push = (k: Key): void => {
    if (keys.length && k.f < keys[keys.length - 1]!.f) throw new Error(`fight-moves: a key at frame ${k.f} lies before the key at ${keys[keys.length - 1]!.f}`)
    keys.push(k)
  }
  const made = (f: number, move: Move | StandPose, x: number, y: number, lift: number, dir: 1 | -1, e: Ease, o: Partial<StandPose>, turns: number): Key => {
    if (!seat) return { f, e, p: { ...posed(move, lift, dir, o, turns, 0), x, y } }
    const s = hull(f, seat[0], seat[1], seat[2])
    return { f, e, seat, off: [x, y, 0], p: { ...posed(move, lift, dir, o, turns, s[2]), x: s[0] + x, y: s[1] + y } }
  }
  const k: Laid = {
    put: (when, move, x, y, lift = 0, dir = 1, e = 'smooth', o = {}, turns = 0) => push(made(frameOf(when), move, x, y, lift, dir, e, o, turns)),
    held: (n) => { const last = keys[keys.length - 1]!; push({ ...last, f: last.f + n, e: 'hold' }) },
    hold: (until) => { const last = keys[keys.length - 1]!; push({ ...last, f: frameOf(until), e: 'hold' }) },
    strike: (when, move, x, y, lift = 0, dir = 1, hold = 2, o = {}, turns = 0) => {
      const c = frameOf(when), w = keys[keys.length - 1], h = made(c, move, x, y, lift, dir, 'line', o, turns)
      // The smear is a place of its own between the two: it rides nothing.
      if (w && c - w.f >= 2) push({ f: c - 1, e: 'in', p: whole({ ...mixPose(w.p, h.p, 0.6), stretch: h.p.stretch * LENGTH.give }) })
      push(h)
      k.held(hold)
    },
    unwind: (turns) => { const last = keys[keys.length - 1]!; push({ ...last, p: { ...last.p, lean: last.p.lean + turns * TURN }, e: 'hold' }) },
    ride: (to) => { seat = to },
    feetFor: (move, dir, limb, target, o = {}) => {
      const p = posed(move, 0, dir, o, 0, 0), r = limbOf(p, dir, limb)
      return [target[0] - r[0], target[1] - r[1], target[2] - r[2]]
    }
  }
  build(k)
  return keys
}

/** The pose at a frame (fractions allowed): the key at or before it, mixed toward the next by the next key's ease. Null outside the keys.
 *  While he rides the machine his place is read from the machine at THIS frame, so he goes where it goes. */
export function sample(keys: readonly Key[], frame: number, hull: Hull): StandPose | null {
  if (!keys.length || frame < keys[0]!.f || frame > keys[keys.length - 1]!.f) return null
  let i = 0
  while (i + 1 < keys.length && keys[i + 1]!.f <= frame) i++
  const a = keys[i]!, b = keys[i + 1]
  const t = !b || b.f <= a.f ? 0 : eased((frame - a.f) / (b.f - a.f), b.e)
  const p = t <= 0 || !b ? a.p : whole(mixPose(a.p, b.p, t))
  if (!a.seat || !a.off || (t > 0 && !(b && b.seat && b.off))) return p
  const sb = t > 0 ? b!.seat! : a.seat, ob = t > 0 ? b!.off! : a.off
  const s = hull(frame, a.seat[0] + (sb[0] - a.seat[0]) * t, a.seat[1] + (sb[1] - a.seat[1]) * t, a.seat[2] + (sb[2] - a.seat[2]) * t)
  return { ...p, x: s[0] + a.off[0] + (ob[0] - a.off[0]) * t, y: s[1] + a.off[1] + (ob[1] - a.off[1]) * t, ground: s[2] }
}

export const onPage = (p: StandPose, fx: number, fy: number, fz = 0): V3 => { const c = toPage({ ...p, tip: UP * p.rise }, fx, fy, fz); return [c.x, c.y, c.z] }

/** The limb of a pose that lands: the fist or the shoe furthest along the blow, the highest hand, the lowest hand, or the middle between the hands. */
export function limbOf(p: StandPose, dir: 1 | -1, limb: Limb): V3 {
  const hands = p.hands.map((h) => onPage(p, h[0], h[1], h[2])), feet = p.feet.map((f) => onPage(p, f[0], f[1], 0))
  const best = (pts: V3[], score: (v: V3) => number): V3 => (score(pts[0]!) >= score(pts[1]!) ? pts[0]! : pts[1]!)
  if (limb === 'middle') return points(p).middle // the middle of his body: for a key that is laid by where HE is, not his feet
  if (limb === 'hands') return [(hands[0]![0] + hands[1]![0]) / 2, (hands[0]![1] + hands[1]![1]) / 2, (hands[0]![2] + hands[1]![2]) / 2]
  if (limb === 'shoe') { const s = best(feet, (v) => dir * v[0]); return [s[0] + dir * 14, s[1], s[2]] }
  if (limb === 'top') { const s = best(hands, (v) => v[2]); return [s[0], s[1], s[2] + 8] }
  if (limb === 'low') { const s = best(hands, (v) => -v[2]); return [s[0], s[1], s[2] - 6] }
  const s = best(hands, (v) => dir * v[0])
  return [s[0] + dir * 8, s[1], s[2]]
}

/** Points on him for whoever aims at him or frames him: his middle, his chest, his head (the arrow's point), his guard (between the hands), his feet, his two hands. */
export function points(p: StandPose): { middle: V3; chest: V3; head: V3; guard: V3; feet: V3; hands: [V3, V3] } {
  const hx = p.hip[0], hy = p.hip[1], c = Math.cos(p.lean), s = Math.sin(p.lean)
  const up = (d: number): V3 => onPage(p, hx - s * d, hy + c * d)
  const hands: [V3, V3] = [onPage(p, p.hands[0][0], p.hands[0][1], p.hands[0][2]), onPage(p, p.hands[1][0], p.hands[1][1], p.hands[1][2])]
  return {
    middle: up(12), chest: up(20), head: up(42),
    guard: [(hands[0][0] + hands[1][0]) / 2, (hands[0][1] + hands[1][1]) / 2, (hands[0][2] + hands[1][2]) / 2],
    feet: onPage(p, (p.feet[0][0] + p.feet[1][0]) / 2, Math.min(p.feet[0][1], p.feet[1][1])),
    hands
  }
}
