// The standing arrow as plain numbers: no three.js, no clock. A pose is what the figure looks like at one moment.
// The figure's own plane: x to the right, y up from the ground under its feet, z out of the white face, in page px.
// Lying on the page the plane is the page itself; standing, the plane is tipped up about the line of the feet by `rise`.
import { config } from '../../config'
import { OUTLINE_BOX } from '../contract'

const UNIT = config.cursor.heightPxAt1080 / OUTLINE_BOX.h

export type V2 = [number, number]
export type V3 = [number, number, number]

export const STAND = {
  // How far the figure's plane is tipped up off the ground when it stands, in radians. The site's camera looks straight down, so a figure at a right angle to the ground would show only its top edge.
  rise: 0.698,
  // The point of the outline the body is carried by: low in the middle, between the hips. Outline units.
  pivot: [4.7, 16.5] as V2,
  // Where each leg leaves the body, in outline units: left, right.
  hips: [[1.3, 14.4], [7.9, 17.3]] as [V2, V2],
  // Where each arm leaves the body, in outline units: left, right.
  shoulders: [[1.6, 10.6], [7.0, 10.6]] as [V2, V2],
  // How high the pivot stands over the ground at rest, and the longest a leg can be.
  hip: 31,
  leg: 40,
  // The shoe: half its length, its height, half its depth, and how high the ankle is over the sole.
  shoe: [11.5, 10, 8] as V3,
  ankle: 6.5,
  // The hose of a leg, in px across.
  hose: 6.2,
  // Over how many of its own radii a leg sits in the body: wholly to the first, not at all from the second (see `seat` in the arms).
  seat: [2, 4] as V2,
  // The arms on the standing figure: how much thicker the hose and how much larger the gloves than on the lying arrow.
  bulk: 1.3,
  // The ember rim on the rubber: how far it stands out round a piece, in the figure's own px, and how strong it is at most.
  rim: 1.0,
  ember: 0.9,
  // How far down the outline the arms' roots slide at `tuck` 1, in outline units: the arms then leave the body low, and fists held at the shoulders bow the elbows out and down.
  tuck: 3.8,
  glove: 1.5,
  // The two hands as one jaw: how far the heels of the palms are behind the middle of what they hold, half the way between the wrists when the heels press together, how much further apart they are held when the jaw is nearly shut round a ball, and by how much less the lower hand opens than the upper when the jaw is wide open. Then how far the wide open hands turn their backs to the one who looks at the figure from its side, so they are not seen edge on, and how much of the claw's bend the fingers keep when the jaw is wide open.
  jaw: [9, 1.3, 2.6, 0.15, 0, 1] as [number, number, number, number, number, number],
  // The jaw once the beam is out: from which `hold` to which it is rolled, and how far, radians, about the line the palms face. Upright, and seen from behind and above, the lower hand hides under the upper one and the wrists; rolled, the upper hand leans to one side and the lower to the other, so both are seen with the light between them. Up to the aim the jaw is upright.
  roll: [0.82, 0.92, 0.4] as [number, number, number],
  // The long shadow: how far it runs for each px of height, as a share of what the key's own direction gives, and how dark it is at the feet.
  shadow: 0.62,
  shade: 0.3,
  // Where the tip of the lying arrow is, from the middle of the feet: the pointer's hot spot.
  tip: [-4.7 * UNIT, 31 + 16.5 * UNIT] as V2
}

// The film's own numbers for a held hand, in place of the standing figure's (see HOLD in the arms): how much of the glove's fan the four fingers keep and the thumb keeps, how much further the fingers bend at the root and at the tip and the thumb bends in, radians, how much larger the hand is, how much longer its fingers and how much thinner.
export interface Cup { fan: number; thumb: number; root: number; tip: number; in: number; size: number; long: number; thin: number }

export interface StandPose {
  // The feet's middle on the page, page px, and the height of the ground there.
  x: number
  y: number
  ground: number
  // How high the film's floor is under the feet, px: the flame's ring lies on it. 0 when left out.
  floor?: number
  // 0 lying on the page, 1 standing.
  rise: number
  // The figure's size about its feet: 1 is the cursor's own size.
  scale?: number
  // 0 to 1: the arms leave the body low (see STAND.tuck). Only the power-up uses it.
  tuck?: number
  tip?: number
  // 0 the legs are in the body, 1 out. The same for the arms. `each`: each arm's own share of `arms` (both whole when left out).
  legs: number
  arms: number
  each?: V2
  // The pivot's place in the figure's plane.
  hip: V2
  // The turn of the body about the pivot, radians, counter-clockwise as seen from the front.
  lean: number
  // The body's own acting: length along the arrow, puff, tremble.
  stretch: number
  puff: number
  tremble: number
  // The hands in the figure's plane, and how closed each is, and how hard the arms pull.
  hands: [V3, V3]
  grip: V2
  strain: number
  // 0 to 1: the two hands are one jaw hinged at the heels of the palms, the first hand over the second, and `hands` is then what they hold: its middle. `gape`: how far each hand's fingers stand off the jaw's own line, radians (a little: a cage round a ball; a right angle: both palms open, fingers up and down). `bear`: which way the jaw opens, as a turn about the figure's upright, radians: 0 toward +x, a quarter turn toward the front.
  jaw?: number
  gape?: number
  bear?: number
  // 0 to 1: both arms are pulled straight from shoulder to wrist. It comes on in the first half of a move toward it.
  taut?: number
  // The film's charge: how large the gloves are and how thick their fingers, as shares of the standing figure's (1 when left out), and 0 to 1 how far the arms run behind the body (0 when left out) and leave it at `roots`, outline units, in place of the shoulders.
  glove?: number
  slim?: number
  behind?: number
  roots?: readonly [readonly [number, number], readonly [number, number]]
  // How much further from each other the two wrists of the jaw are held, px each: one hand over and one under what they hold.
  apart?: number
  // The film's jaw: how far it is rolled about the line the palms face, radians, on top of the roll of the fire, so that the lens sees the back of one hand and the palm of the other and not two hands edge on. `cup`: the film's own fingers. `lamp`: a light held between the palms once the ball has left as the beam, for the gloves alone: its place in the figure's plane, its radius and how bright.
  roll?: number
  cup?: Cup
  lamp?: { at: V3; r: number; k: number }
  // The film's held ball, drawn with the figure: its middle in the figure's plane, its radius in the figure's own px, how bright (0 to 1) and how charged (0 to 1).
  orb?: { at: V3; r: number; k: number; charge: number }
  // For each arm, which way its elbow goes, in the figure's plane (x right, y up). The length of each, 0 to 1, is how far it takes the place of the bow away from the other arm; a mix of two poses mixes it. Left out: the bow as it always was.
  bend?: readonly [readonly [number, number], readonly [number, number]]
  // In the film's fight alone: the turn about the upright through the middle of the feet, in radians. Above 0 the white face turns to the east of the page (page x growing), below 0 to the west; a mix of two poses mixes it. Left out: none.
  yaw?: number
  // The soles of the feet in the figure's plane (the ankle is over it), which way each shoe points (1 right, -1 left), its pitch in radians (toe down positive) and which way each knee bows (1 right, -1 left).
  feet: [V2, V2]
  toes: V2
  pitch: V2
  knees: V2
  // The film's power-up flame round the feet: how strong, how far flung open, how far the ring has grown. `low`, 1 in round two: every tongue between the lens and the figure is cut to the ankle, the ring is a light on the floor and not a disc, and both go while he is off the floor. Only the film sets it.
  flame?: { k: number; burst: number; grown: number; flash?: number; rim?: number; wash?: number; sides?: number; veil?: number; low?: number; back?: readonly [number, number]; column?: number; rings?: readonly number[] }
}

const P = (hip: V2, lean: number, hands: [V3, V3], grip: V2, feet: [V2, V2], o: Partial<StandPose> = {}): StandPose => ({
  x: 0, y: 0, ground: 0, rise: 1, legs: 1, arms: 1, hip, lean, stretch: 1, puff: 0, tremble: 0, hands, grip, strain: 0, feet, toes: [-1, 1], pitch: [0, 0], knees: [-1, 1], ...o
})

// The poses the acting is cut from. Each is the pose sheet's figure, or a moment between two of them.
export const POSES = {
  // Lying on the page as the pointer does: legs and arms in.
  lying: P([0, 31], 0, [[-12, 44, 3], [12, 44, 3]], [1, 1], [[-6, 22], [6, 22]], { rise: 0, legs: 0, arms: 0 }),
  // Lying with the legs out and the shoes set.
  set: P([0, 31], 0, [[-12, 44, 3], [12, 44, 3]], [1, 1], [[-13, 0], [13, 0]], { rise: 0, arms: 0 }),
  // Standing, at ease: arms out to the sides, hands open and low.
  ready: P([0, 31], -0.1, [[-34, 34, 5], [36, 36, 5]], [0.15, 0.15], [[-15, 0], [17, 0]]),
  // The pose sheet's first figure: legs wide, both fists raised to the shoulders, elbows bent and close to the body.
  power: P([0, 25], -0.14, [[-35, 51, 7], [35, 51, 7]], [1, 1], [[-30, 0], [30, 0]], { puff: 0.35, strain: 0.5, tuck: 1 }),
  // The dip before the fists go up.
  powerDip: P([0, 21], -0.06, [[-30, 30, 6], [32, 30, 6]], [1, 1], [[-24, 0], [26, 0]], { stretch: 0.93 }),
  // The pose sheet's second figure: crouched, both hands cupped at the hip. `charge0` is the first cup, `charge1` the deepest.
  charge0: P([4, 26], 0.1, [[-26, 30, 12], [-13, 21, 13]], [0.3, 0.3], [[-24, 0], [28, 0]], { knees: [-1, 1], jaw: 1, gape: 0.7, bear: 2.5 }),
  charge1: P([6, 21], 0.2, [[-36, 33, 13], [-17, 14, 14]], [0.22, 0.22], [[-29, 0], [33, 0]], { strain: 0.3, stretch: 0.96, jaw: 1, gape: 0.9, bear: 2.6 }),
  // The coil before the thrust: everything drawn back a little further.
  coil: P([2, 20], 0.3, [[-42, 34, 13], [-24, 16, 14]], [0.3, 0.3], [[-29, 0], [33, 0]], { strain: 0.6, stretch: 0.93, jaw: 1, gape: 0.95, bear: 2.75 }),
  // The pose sheet's third figure: back leg stretched, both open hands pushed forward, wrists together.
  // The ball in front at both hands, toward the target, before the beam leaves: the thrust held.
  aim: P([9, 24], -0.12, [[65, 35, 13], [68, 27, 14]], [0.25, 0.25], [[-37, 0], [25, 0]], { strain: 0.8, stretch: 1.0, knees: [-1, 1], pitch: [0.15, 0], rise: 0.8, puff: 0.15, jaw: 1, gape: 1.35, bear: 0, taut: 1 }),
  // It leans back from the blast (`rise` under 1): seen from straight above the white face shows more of its height, and the chest is puffed.
  fire: P([10, 25], -0.2, [[71, 35, 13], [73, 27, 14]], [0, 0], [[-39, 0], [24, 0]], { strain: 1, stretch: 1.04, knees: [-1, 1], pitch: [0.25, 0], rise: 0.6, puff: 0.3, jaw: 1, gape: 1.45, bear: 0, taut: 1 }),
  // The thrust a hand's width too far, for the overshoot.
  fireOver: P([15, 25], -0.3, [[79, 35, 13], [81, 27, 14]], [0, 0], [[-39, 0], [24, 0]], { strain: 1, stretch: 1.08, pitch: [0.3, 0], rise: 0.6, puff: 0.3, jaw: 1, gape: 1.45, bear: 0, taut: 1 }),
  // After the beam: arms hanging, body slumped.
  spent: P([2, 27], -0.2, [[-37, 24, 5], [47, 23, 5]], [0, 0], [[-13, 0], [15, 0]], { stretch: 0.97 }),
  // On its knees: the shins lie on the ground behind.
  knees: P([4, 15], -0.12, [[-8, 6, 6], [26, 5, 6]], [0, 0], [[-30, 0], [-17, 0]], { toes: [-1, -1], pitch: [1.2, 1.2], knees: [1, 1], stretch: 0.95 }),
  // The same, as it lands: lower, and squashed.
  kneesLand: P([5, 10], -0.2, [[-4, 3, 6], [30, 3, 6]], [0, 0], [[-30, 0], [-17, 0]], { toes: [-1, -1], pitch: [1.2, 1.2], knees: [1, 1], stretch: 0.88 }),
  // The fist high: the right hand is a fist over the head, the body stretched after it.
  fistUp: P([3, 18], 0.1, [[-10, 6, 6], [40, 96, 12]], [0, 1], [[-30, 0], [-17, 0]], { toes: [-1, -1], pitch: [1.2, 1.2], knees: [1, 1], stretch: 1.07, strain: 0.4 }),
  // The dip before the fist goes up.
  fistDip: P([5, 12], -0.2, [[-6, 4, 6], [30, 12, 8]], [0, 1], [[-30, 0], [-17, 0]], { toes: [-1, -1], pitch: [1.2, 1.2], knees: [1, 1], stretch: 0.9 }),
  // The blow: the fist is down on the button, the body thrown after it.
  blow: P([9, 11], -0.5, [[-2, 3, 6], [50, 6, 12]], [0, 1], [[-30, 0], [-17, 0]], { toes: [-1, -1], pitch: [1.2, 1.2], knees: [1, 1], stretch: 0.9, strain: 1 })
} satisfies Record<string, StandPose>

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
export const smooth = (v: number): number => { const t = clamp01(v); return t * t * (3 - 2 * t) }
export const outCubic = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3)
export const inCubic = (v: number): number => Math.pow(clamp01(v), 3)
// Past the goal and back: 1 at the end, about 1 + `over` on the way.
export const outBack = (v: number, over = 1.6): number => { const t = clamp01(v) - 1; return 1 + (over + 1) * t * t * t + over * t * t }
// How far through a span a time is, 0 to 1.
export const span = (t: number, from: number, to: number): number => (to <= from ? (t >= to ? 1 : 0) : clamp01((t - from) / (to - from)))

const mix2 = (a: V2, b: V2, t: number): V2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

// One pose on the way to another. `t` may run a little past 1: that is the overshoot.
export function mixPose(a: StandPose, b: StandPose, t: number): StandPose {
  const s = clamp01(t)
  return {
    x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), ground: lerp(a.ground, b.ground, t),
    rise: lerp(a.rise, b.rise, t), legs: lerp(a.legs, b.legs, s), arms: lerp(a.arms, b.arms, s),
    hip: mix2(a.hip, b.hip, t), lean: lerp(a.lean, b.lean, t),
    stretch: lerp(a.stretch, b.stretch, t), puff: lerp(a.puff, b.puff, s), tremble: lerp(a.tremble, b.tremble, s),
    hands: [mix3(a.hands[0], b.hands[0], t), mix3(a.hands[1], b.hands[1], t)],
    grip: [clamp01(lerp(a.grip[0], b.grip[0], t)), clamp01(lerp(a.grip[1], b.grip[1], t))], strain: clamp01(lerp(a.strain, b.strain, t)),
    feet: [mix2(a.feet[0], b.feet[0], s), mix2(a.feet[1], b.feet[1], s)],
    toes: [lerp(a.toes[0], b.toes[0], s), lerp(a.toes[1], b.toes[1], s)],
    pitch: [lerp(a.pitch[0], b.pitch[0], s), lerp(a.pitch[1], b.pitch[1], s)],
    knees: [lerp(a.knees[0], b.knees[0], s), lerp(a.knees[1], b.knees[1], s)],
    tuck: lerp(a.tuck ?? 0, b.tuck ?? 0, s),
    each: a.each || b.each ? [lerp(a.each?.[0] ?? 1, b.each?.[0] ?? 1, s), lerp(a.each?.[1] ?? 1, b.each?.[1] ?? 1, s)] : undefined,
    jaw: lerp(a.jaw ?? 0, b.jaw ?? 0, s), gape: lerp(a.gape ?? b.gape ?? 0, b.gape ?? a.gape ?? 0, s), bear: lerp(a.bear ?? b.bear ?? 0, b.bear ?? a.bear ?? 0, s),
    taut: (a.taut ?? 0) + ((b.taut ?? 0) - (a.taut ?? 0)) * ((b.taut ?? 0) > (a.taut ?? 0) ? clamp01(s * 2) : s),
    ...(a.yaw || b.yaw ? { yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, s) } : {}),
    ...(a.apart || b.apart ? { apart: lerp(a.apart ?? 0, b.apart ?? 0, s) } : {}),
    ...(a.bend || b.bend ? { bend: [0, 1].map((n) => [lerp(a.bend?.[n]?.[0] ?? 0, b.bend?.[n]?.[0] ?? 0, s), lerp(a.bend?.[n]?.[1] ?? 0, b.bend?.[n]?.[1] ?? 0, s)]) as unknown as [V2, V2] } : {})
  }
}

export const at = (p: StandPose, x: number, y: number, ground = 0): StandPose => ({ ...p, x, y, ground })

// A point of the figure's plane on the page: page px and the height over the page.
export const tilt = (p: { rise: number; tip?: number }): number => STAND.rise * p.rise + (p.tip ?? 0)

export function toPage(p: { x: number; y: number; ground: number; rise: number; scale?: number; tip?: number; yaw?: number }, fx: number, fy: number, fz: number): { x: number; y: number; z: number } {
  const a = tilt(p)
  const c = Math.cos(a)
  const s = Math.sin(a)
  const k = p.scale ?? 1
  const v = fy * c - fz * s
  const w = p.yaw ?? 0
  return { x: p.x + k * (fx * Math.cos(w) - v * Math.sin(w)), y: p.y - k * (fx * Math.sin(w) + v * Math.cos(w)), z: p.ground + k * (fy * s + fz * c) }
}

// The other way round: the point of the figure's own that stands at a place of the page.
export function fromPage(p: { x: number; y: number; ground: number; rise: number; scale?: number; tip?: number; yaw?: number }, x: number, y: number, z: number): V3 {
  const a = tilt(p)
  const c = Math.cos(a)
  const s = Math.sin(a)
  const k = p.scale ?? 1
  const t = p.yaw ?? 0
  const u = (x - p.x) / k
  const n = (p.y - y) / k
  const v = n * Math.cos(t) - u * Math.sin(t)
  const w = (z - p.ground) / k
  return [u * Math.cos(t) + n * Math.sin(t), v * c + w * s, w * c - v * s]
}

// The middle of the body's outline box as a pose carries it: page px and the height over the page.
export function bodyAt(p: StandPose): { x: number; y: number; z: number } {
  const dx = (OUTLINE_BOX.w / 2 - STAND.pivot[0]) * UNIT
  const dy = (STAND.pivot[1] - OUTLINE_BOX.h / 2) * UNIT * p.stretch
  const c = Math.cos(p.lean)
  const s = Math.sin(p.lean)
  return toPage(p, p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c, 0)
}

// Where an arm leaves the body, in the figure's plane.
export function shoulderOf(p: StandPose, i: 0 | 1): V3 {
  const s = STAND.shoulders[i]
  const dx = (s[0] - STAND.pivot[0]) * UNIT
  const dy = (STAND.pivot[1] - s[1] - STAND.tuck * clamp01(p.tuck ?? 0)) * UNIT * p.stretch
  const c = Math.cos(p.lean)
  const n = Math.sin(p.lean)
  return [p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c, 0]
}

// The two hands as one jaw, in the figure's plane: what they hold (`at`, the point between the two palms), which way the palms face (`face`, a unit vector), the two wrists, and for each hand which way its fingers point and its back faces. Null when the hands are not joined at all.
export function jawOf(p: StandPose): { at: V3; face: V3; wrists: [V3, V3]; along: [V3, V3]; back: [V3, V3]; share: number; claw: number; hold: number } | null {
  const share = clamp01(p.jaw ?? 0)
  if (share <= 0) return null
  const gape = p.gape ?? 0
  const dx = Math.cos(p.bear ?? 0)
  const dz = Math.sin(p.bear ?? 0)
  const cg = Math.cos(gape)
  const sg = Math.sin(gape)
  const open = clamp01((gape - 0.95) / 0.5)
  const low = gape - STAND.jaw[3] * open
  const ox = Math.cos((p.bear ?? 0) - STAND.jaw[4] * open)
  const oz = Math.sin((p.bear ?? 0) - STAND.jaw[4] * open)
  const cl = Math.cos(low)
  const sl = Math.sin(low)
  const half = STAND.jaw[1] + STAND.jaw[2] * clamp01(1 - gape / (Math.PI / 2)) + (p.apart ?? 0)
  const at = mix3(p.hands[0], p.hands[1], 0.5)
  const rolled = STAND.roll[2] * clamp01((open - STAND.roll[0]) / (STAND.roll[1] - STAND.roll[0])) + (p.roll ?? 0)
  const rc = Math.cos(rolled)
  const rn = Math.sin(rolled)
  const roll = (v: V3): V3 => {
    const k = (dx * v[0] + dz * v[2]) * (1 - rc)
    return [v[0] * rc - dz * v[1] * rn + dx * k, v[1] * rc + (dz * v[0] - dx * v[2]) * rn, v[2] * rc + dx * v[1] * rn + dz * k]
  }
  const hand = (up: number): V3 => [at[0] - dx * STAND.jaw[0], at[1] + up * half, at[2] - dz * STAND.jaw[0]]
  return {
    at, face: [dx, 0, dz], share, hold: open, claw: STAND.jaw[5] + (1 - STAND.jaw[5]) * clamp01((1.4 - gape) / 0.5),
    wrists: [mix3(p.hands[0], hand(1), share), mix3(p.hands[1], hand(-1), share)],
    along: [roll([cg * ox, sg, cg * oz]), roll([cl * ox, -sl, cl * oz])],
    back: [roll([-sg * ox, cg, -sg * oz]), roll([-sl * ox, -cl, -sl * oz])]
  }
}

// The one place the ball, the root of the beam and the lens read the hands from: the point between the two palms on the page (page px, and the height over the page) and the direction the palms face (a unit vector: x to the right of the page, y down the page, z up off it). Null when the hands are not joined.
export function palmsAt(p: StandPose): { x: number; y: number; z: number; face: { x: number; y: number; z: number } } | null {
  const j = jawOf(p)
  if (!j) return null
  const a = tilt(p)
  const at = toPage(p, j.at[0], j.at[1], j.at[2])
  return { ...at, face: { x: j.face[0], y: j.face[2] * Math.sin(a), z: j.face[2] * Math.cos(a) } }
}

// How long each arm is from its shoulder straight to its wrist while the hands are joined, px of the figure's own.
export function reachOf(p: StandPose): V2 {
  const j = jawOf(p)
  const far = (i: 0 | 1): number => { const s = shoulderOf(p, i); const w = j ? j.wrists[i] : p.hands[i]; return Math.hypot(w[0] - s[0], w[1] - s[1], w[2] - s[2]) }
  return [far(0), far(1)]
}

// The straight arms keep their length: both hands are moved along the near arm until it is between `least` and `most` px long, by `share`. The far arm goes with it.
export function longArms(p: StandPose, least: number, most: number, share = 1): StandPose {
  const j = jawOf(p)
  const taut = clamp01(share)
  if (!j || taut <= 0) return p
  const s = shoulderOf(p, 1)
  const w = j.wrists[1]
  const d: V3 = [w[0] - s[0], w[1] - s[1], w[2] - s[2]]
  const r = Math.hypot(d[0], d[1], d[2])
  if (r < 1e-6) return p
  const mid = (least + most) / 2
  const half = (most - least) / 2
  const k = ((mid + half * Math.tanh((r - mid) / half) - r) / r) * taut * j.share
  const by = (h: V3): V3 => [h[0] + d[0] * k, h[1] + d[1] * k, h[2] + d[2] * k]
  return { ...p, hands: [by(p.hands[0]), by(p.hands[1])] }
}

// Where the middle of the feet is for an arrow that lies with its tip at a place of the page.
export const feetFor = (tip: { x: number; y: number }): { x: number; y: number } => ({ x: tip.x - STAND.tip[0], y: tip.y + STAND.tip[1] })

// The walk of a spent figure, by how far it has come: which foot is in the air and how high, how far each foot is from the middle, and the body's dip.
// One stride is two steps. A foot is on the ground for `stance` of its cycle and is dragged, toe down, for the rest: it never clears the ground by more than `lift`.
export const WALK = { step: 54, stance: 0.52, lift: 3, dip: 4.2, sway: 0.08, reach: 27, surge: 5 }
export function walkPose(walked: number, dir: number): StandPose {
  const stride = WALK.step * 2
  const feet: [V2, V2] = [[0, 0], [0, 0]]
  const pitch: V2 = [0, 0]
  let dip = 0
  for (let i = 0; i < 2; i++) {
    const u = ((walked / stride + i * 0.5) % 1 + 1) % 1
    let fx: number
    if (u < WALK.stance) fx = lerp(WALK.reach, -WALK.reach, u / WALK.stance)
    else {
      const v = (u - WALK.stance) / (1 - WALK.stance)
      fx = lerp(-WALK.reach, WALK.reach, smooth(v))
      feet[i]![1] = WALK.lift * Math.sin(Math.PI * v)
      pitch[i] = 0.55 * Math.sin(Math.PI * Math.min(1, v * 1.4))
    }
    feet[i]![0] = fx * dir + (i === 0 ? -5 : 5)
    // The body drops onto each foot as it takes the weight.
    dip += Math.pow(Math.max(0, Math.cos(Math.PI * 2 * (u - 0.12))), 4)
  }
  const swing = Math.sin((walked / stride) * Math.PI * 2 - 0.9)
  const surge = WALK.surge * Math.sin((walked / WALK.step) * Math.PI * 2 - 1.2)
  return P([(4 + surge) * dir, 25 - WALK.dip * dip], -0.24 * dir - WALK.sway * swing, [[-35 - 5 * swing, 23 + 1.5 * dip, 5], [46 - 5 * swing, 22 + 1.5 * dip, 5]], [0, 0], feet, { toes: [dir, dir], pitch, knees: [dir, dir], stretch: 0.97 - 0.015 * dip })
}

// How many steps have landed by a distance walked: a footstep sounds when this number grows.
export const stepsBy = (walked: number): number => Math.max(0, Math.floor(walked / WALK.step + 0.5))
