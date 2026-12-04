import type { BossView, ViewPoint } from '../view'
import { hash01 } from '../../core/random'
import { barrelFrameNow, lookFrameNow } from '../film/act'
import { CUE, filmFrameNow } from '../film/cues'
import { BARREL } from '../film/breaks'
import { BTN, CANNON, FEET, GUN, HATCH, HIPS, HULL, LEG, PAGE_BTN, SHIELD } from './numbers'

// The pose of every part as plain numbers, a pure function of the view and a seed. No three.js here, so the tests read it in Node.
// Lengths are model units (px of the target sheets) unless a name says page; K turns units into page px.

export const K = 226 / 590

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t))
export const smooth = (t: number): number => { const u = clamp01(t); return u * u * (3 - 2 * u) }
export const lin = (t: number, a: number, b: number): number => clamp01((t - a) / (b - a))
export const prog = (t: number, a: number, b: number): number => smooth(lin(t, a, b))
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t
export const outBack = (t: number, s = 1.7): number => { const u = clamp01(t) - 1; return 1 + u * u * ((s + 1) * u + s) }
export const outCubic = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3)
export const inQuad = (t: number): number => clamp01(t) * clamp01(t)
export const bump = (t: number, a: number, b: number): number => { const u = lin(t, a, b); return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) }
// A blow that starts at once and dies away: 1 at 0, 0 from `life` on.
export const kick = (age: number, life: number): number => (age < 0 || age >= life ? 0 : Math.pow(1 - age / life, 2))
const since = (now: number, at: number | null): number => (at === null ? -1 : now - at)

export interface LookOptions {
  seed: number
  // Where the Submit button sits in the form, page px.
  socket: ViewPoint
  // Where he stands when formed and which way he faces there: the footholds are laid so that his feet stand exactly as in the target there.
  home: { x: number; y: number; heading: number }
  // The cracks under his feet and hull where he lands.
  ground: boolean
  // The broken socket itself. Off in the site, where the arena draws the collar, the pit and its cracks; on for a picture of the boss alone.
  pit: boolean
}

export const DEFAULTS: LookOptions = { seed: 20261127, socket: { x: 960, y: 960 }, home: { x: 960, y: 548, heading: Math.PI }, ground: true, pit: false }

// The stages of the forming, as shares of boss.form.
export const FORM = {
  crack: [0, 0.06], launch: 0.06, clamp: [0.1, 0.19], press: [0.15, 0.2], land: 0.34, wingA: [0.38, 0.46], wingB: [0.43, 0.51], guns: [0.47, 0.58],
  legs: [0.52, 0.6, 0.68, 0.76], legTime: 0.1, stand: [0.82, 0.93], shield: [0.84, 0.97], arc: 480
} as const

// The stages of the turret beat, as shares of boss.turret.
export const TURRET = { hatch: [0.02, 0.16], rise: [0.14, 0.44], swing: [0.46, 0.94], lock: 0.94, kick: 0.16, glow: [0.9, 1] } as const

export const WALK = { pitch: 40, band: 0.14, lift: 38, bob: 5 }
// The fall when he is beaten, as shares of boss.beaten: the cannon leaves, the glass bursts, the body drops on its belly.
export const FALL = { off: [0, 0.4], glass: [0.05, 0.3], drop: [0.3, 0.7] } as const
// The finishing blast, as shares of boss.gone: when each part leaves, when the hull comes apart, when the bare button comes down on the ground, when the last pieces land.
export const GONE = { shield: [0.46, 0.6], wings: [[0.66, 0.8], [0.662, 0.802]], guns: [[0.66, 0.8], [0.664, 0.804]], legs: [[0.76, 0.9], [0.765, 0.905], [0.77, 0.91], [0.775, 0.915]], bay: [0.668, 0.808], hull: [0.86, 0.985], plate: [0.008, 0.09], peel: [[1, 0.56], [5, 0.566], [6, 0.572]], bare: [0.8, 0.86], heat: 0.07, button: [0.88, 0.975], left: [0.7, 0.97], land: [[0.86, 0.97], [0.865, 0.975], [0.875, 0.985], [0.87, 0.98]] } as const
// The look of the burn waits for the strike: the stage counts boss.gone from the moment the beam could be there, the head that is seen strikes at the share `STRIKE[0]` of it; nothing shows before, and by `STRIKE[1]`, well before the first blow, the look is level with the stage again.
// The head of the beam that is seen: the seconds from the fire mark to its strike on the boss. `pace` is the one word that picks which of the two it is.
export const HEAD: { pace: 'quick' | 'slow'; quick: number; slow: number } = { pace: 'quick', quick: 0.2, slow: 0.815 }
export const STRIKE = ({ quick: [0.03, 0.1], slow: [0.21, 0.32] } as const)[HEAD.pace]
// In the light of the beam the hull is pushed back on its legs, in model units: `far` at the jolt of the strike and then on, a `more` share further by the time it comes apart, shaking by `shake`.
export const PUSH = { far: 44, more: 0.5, shake: 7 } as const
export const struck = (gone: number): number => (gone <= STRIKE[0] ? 0 : gone >= STRIKE[1] ? gone : (STRIKE[1] * (gone - STRIKE[0])) / (STRIKE[1] - STRIKE[0]))
// The five blows: the shield, three plates of the hull, the wings with both guns and the cannon's mount, the four legs, the rest of the hull.
export const BREAKS = [GONE.shield[0], GONE.peel[0][1], GONE.guns[0][0], GONE.legs[0][0], GONE.hull[0]] as const
// How a torn piece flies, in model units and seconds: `fall` is what pulls it down; at each landing it keeps `bounce` of its speed up and `keep` of its speed along, and after two it skids to rest, losing `skid` of speed a second. `seconds`: how long the blast is taken to last when a share of it is turned into time. `cool`: how long a piece takes to go from white to dark.
export const THROW = { fall: 2400, bounce: 0.34, keep: 0.6, skid: 1300, seconds: 3.3, cool: 1.5 } as const
// A thrown piece: its speed along the blast, across it to its own side and up, how fast it turns about its three axes in radians a second, how high its middle lies at rest, and whether it is carried off the page (`out`) or comes to lie. `to`: where one that stays comes to lie, page px along the blast from the button's middle and px across to its own side. `keep`: it does not glow: it is scorched as it leaves.
export interface Thrown { v: readonly [number, number, number]; spin: readonly [number, number, number]; high: number; out: boolean; lie?: readonly [number, number]; keep?: boolean; to?: readonly [number, number] }
export const PIECES = {
  shield: { v: [4600, 300, 900], spin: [5, 9, 2], high: 14, out: true },
  wings: [{ v: [4500, 600, 1000], spin: [7, 4, 2], high: 12, out: true }, { v: [560, 330, 300], spin: [4.5, 2.5, 1.2], high: 24, out: false, lie: [0.36, -0.22], keep: true, to: [96, 128] }],
  guns: [{ v: [900, 210, 320], spin: [3.2, 5.5, 1.5], high: 36, out: false, lie: [0, 0], to: [176, 84] }, { v: [4400, 700, 1100], spin: [6, 8, 3], high: 30, out: true }],
  bay: { v: [4700, 250, 1250], spin: [8, 5, 2], high: 30, out: true },
  legs: [{ v: [4300, 800, 900], spin: [9, 6, 3], high: 14, out: true }, { v: [640, 520, 200], spin: [2.4, 1.6, 0.9], high: 16, out: false, lie: [0, 0], to: [204, 122] }, { v: [4500, 900, 800], spin: [7, 9, 2], high: 14, out: true }, { v: [4400, 850, 1000], spin: [8, 5, 3], high: 14, out: true }],
  plate: { v: [4500, 700, 1100], spin: [9, 7, 3], high: 10, out: true }
} as const satisfies Record<string, Thrown | readonly Thrown[]>

// A thrown piece as the look placed it, for what is drawn on it: the place of its middle in the look's plane (y up) and its height, seconds since it left (below 0 while it heats), heat 0 to 1, how far it has settled, and where it was a little earlier (x, y, z each).
export interface Piece { kind: 'shield' | 'wing' | 'gun' | 'bay' | 'leg' | 'plate'; x: number; y: number; z: number; t: number; heat: number; rest: number; out: boolean; tail: number[] }
export interface Path { t: number; speed: number; drift: number; run: number; z: number; turn: number; end: number; rest: number; heat: number; off: boolean; tail: number[] }
export const TAIL = { step: 0.05, count: 4 } as const
export function thrown(th: Thrown, gone: number, after: number, g0: number, z0: number, vary = 1): Path {
  const t = (gone - g0) * THROW.seconds + (gone >= 1 ? after : 0)
  if (t <= 0) return { t, speed: 0, drift: 0, run: 0, z: z0, turn: 0, end: 1, rest: 0, heat: lin(gone, g0 - GONE.heat, g0), off: false, tail: [] }
  const f = flight(t, th.v[0] * vary, th.v[2], z0, th.high)
  const end = flight(60, th.v[0] * vary, th.v[2], z0, th.high).run
  const tail: number[] = []
  for (let n = 1; n <= TAIL.count; n++) {
    const e = t - n * TAIL.step
    if (e <= 0) break
    const q = flight(e, th.v[0] * vary, th.v[2], z0, th.high)
    tail.push(q.run, q.z)
  }
  return { t, speed: th.v[0] * vary, drift: th.v[1] * vary, run: f.run, z: f.z, turn: th.out ? t : f.run / end, end, rest: f.rest, heat: clamp01(1 - t / THROW.cool), off: th.out && f.down, tail }
}

export interface Flight { run: number; z: number; rest: number; down: boolean }
// Where a thrown piece is `t` seconds after it left: `run` is the seconds of its first speed it has covered along the ground, `z` the height of its middle, `rest` how far it has settled (0 in the air, 1 lying), `down` whether it has landed.
export function flight(t: number, speed: number, up: number, z0: number, floor: number): Flight {
  const g = THROW.fall
  const t1 = (up + Math.sqrt(up * up + 2 * g * Math.max(0, z0 - floor))) / g
  if (t < t1) return { run: t, z: z0 + up * t - 0.5 * g * t * t, rest: 0, down: false }
  let run = t1
  let left = t - t1
  let v = (g * t1 - up) * THROW.bounce
  let k = THROW.keep
  const rest = smooth((t - t1) / 0.5)
  for (let n = 0; n < 2; n++) {
    const d = (2 * v) / g
    if (left < d) return { run: run + k * left, z: floor + v * left - 0.5 * g * left * left, rest, down: true }
    run += k * d
    left -= d
    v *= THROW.bounce
    k *= THROW.keep
  }
  const stop = (speed * k) / THROW.skid
  const u = Math.min(left, stop)
  if (stop > 0) run += k * (u - (u * u) / (2 * stop))
  return { run, z: floor, rest, down: true }
}
// How a piece leaves in the blast, in model units: far down the beam, wide to its own side, up from the ground.
export const FLY = { far: 500, wide: 560, fan: 0.3, least: 0.8, high: 120, burst: [400, 250] }
// Where the button lies when all else is gone (the fight's FALLEN), level on the page; and what the blast leaves, all of it downrange. Places are [along the blast, across it] in page px from the button's middle. `lie`: a claw, a bent plate, two bolts, each with its turn. `plates`: torn pieces of the hull (which piece, along, across, turn, size, tilt about x, tilt about y). `shards`: the small burnt ones, from `near` to `far` along the blast in a fan of `fan` px across per px along, `sides` of them beside the button.
export const LEFT = { x: 960, y: 650, slide: [0.02, 0.92], lie: [[146, 116, 2.5], [232, 56, -0.5], [92, -86, 0.9], [262, -22, 2.2]], plates: [[3, 192, -118, -0.9, 0.92, 0.3, -0.16], [0, 300, 138, 0.5, 0.6, -0.26, 0.22], [4, 436, -64, 1.9, 0.44, 0.2, 0.3], [2, 650, 150, 1.4, 0.3, -0.34, 0.1]], shards: { near: 136, far: 780, fan: 0.5, sides: 0.16 }, sunk: 0.45 } as const
export const LEFT_FILM = { clear: 93, top: 18, lie: [[146, 140, 2.5], [232, 128, -0.5], [92, -126, 0.9], [262, -142, 2.2]], plates: [[3, 226, -205, -0.9, 0.92, 0.3, -0.16], [0, 300, 165, 0.5, 0.6, -0.26, 0.22], [4, 436, -172, 1.9, 0.44, 0.2, 0.3], [2, 650, 150, 1.4, 0.3, -0.34, 0.1]] } as const
export const WORDS_FILM = { box: [840, 1080, 340, 400], off: 34 } as const
export const STAYS_FILM = { gun: [176, 130], leg: [364, 236] } as const
export const staysAt = (th: Thrown, film: boolean, to: readonly [number, number]): Thrown => (film && th.to ? { ...th, to } : th)
export const leftLie = (film: boolean): readonly (readonly [number, number, number])[] => (film ? LEFT_FILM.lie : LEFT.lie)
export const leftPlates = (film: boolean): readonly (readonly [number, number, number, number, number, number, number])[] => (film ? LEFT_FILM.plates : LEFT.plates)
// The fist on the button that is left: it goes down in `down` seconds and stays down while the fist is on it; when the fist leaves it springs back in `back` seconds with a small overshoot. `deep` is in model units, `squash` a share of its size.
export const PRESS = { down: 0.07, back: 0.38, deep: 9, squash: 0.045 }
// The floor of light his parts keep inside the beam, as a share of their own colour: a tilted plate stays light grey.
export const BEAMLIT = 0.42
// The floor of light the legs keep always, so a leg that leans away from the key does not go dark.
export const LEGLIT = 0.65
export const WORD = { font: 'inter-400', px: 25 }
export const BENT = { yaw: 0.26, droop: 0.2 }
export const TIMES = { form: 2.9, turret: 1.6, beaten: 1, gone: 2.13, gunKick: 0.25, glance: 0.3, hit: 0.35, heal: 0.6, beam: 0.3, recoil: 0.45, after: 1.2, weak: 1.2 }

export interface LegPose { hip: [number, number, number]; knee: [number, number, number]; foot: [number, number, number]; yaw: number; up: number; yaw2: number; down: number; footYaw: number; lift: number; show: number; planted: [number, number] }
export interface GunPose { yaw: number; recoil: number; spin: number; lamp: number; flash: number; rise: number }
export interface Pose {
  // The boss's centre in world px (x right, y up the page) and the scale of the whole figure.
  x: number
  y: number
  shown: boolean
  body: { x: number; y: number; z: number; yaw: number; pitch: number; roll: number }
  hull: { x: number; y: number; z: number; show: boolean }
  button: { z: number; sx: number; sy: number; jx: number; jy: number; glow: number }
  wings: [number, number]
  hatch: { x: number; z: number; seam: number; gone: number }
  shield: { rise: number; slide: number; flash: number; broken: number; show: boolean }
  guns: [GunPose, GunPose]
  legs: LegPose[]
  cannon: { show: boolean; x: number; z: number; elev: number; yaw: number; ribs: number; sleeve: number; barrel: number; window: number; bore: number; slits: number; heat: number; off: number }
  weak: number
  // 0 to 1: how far the lids of the hatch have parted over the open flank.
  weakOpen: number
  // Seconds since the cannon came down on its rest; below 0 before, large when it can no longer be told.
  lockAge: number
  // 0 whole, 1 and 2 the stages of the fight, 3 beaten.
  damage: number
  hurt: number
  heal: number
  sag: number
  // The finishing blast: how far he is gone (0 to 1), how far each part has left (0 to 1), and the way the blast blows, in the look's own plane (y up).
  gone: number
  // Seconds since he was gone; 0 until then.
  after: number
  // The thrown pieces, filled by the look as it places them.
  pieces: Piece[]
  away: { shield: number; wings: [number, number]; guns: [number, number]; legs: [number, number, number, number]; bay: number; hull: number; plates: number[] }
  // The pieces that stay: 0 in the body, 1 lying where they are left.
  left: number
  // The four pieces of the hull that stay: 0 on the body, 1 lying flat where they are left. And how much of the beam's light is on his parts, 0 to 1.
  landed: number[]
  lit: number
  // 0 to 1: how far the button is down under the fist; a little below 0 on the spring back when the fist leaves.
  press: number
  blow: [number, number]
  // The middle of the word on the button, page px and height, and the turn of the button on the page.
  word: { x: number; y: number; z: number; rot: number; show: boolean }
}

const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]

// One axis of a foothold: the foot holds a point of a row of points `pitch` apart and steps to the next one while the body crosses a band between two. The band lies a quarter of the way on for one pair of legs and three quarters for the other (q), so the pairs step in turn and all four stand at rest.
function hold(p: number, pitch: number, off: number, q: number): { at: number; lift: number } {
  const g = p / pitch - off + 0.5 - q
  const i = Math.floor(g)
  const t = g - i
  const w = WALK.band
  let s = 0
  let u = 0
  if (t > 1 - w) { u = (t - 1 + w) / (2 * w); s = smooth(u) } else if (t < w) { u = (t + w) / (2 * w); s = smooth(u) - 1 }
  return { at: (i + s + off) * pitch, lift: u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0 }
}

// Where foot i stands on the ground, world px, for a body at (x, y) facing `yaw` (world, counter clockwise).
export function footAt(i: number, x: number, y: number, yaw: number, o: LookOptions): { x: number; y: number; lift: number } {
  const [fx, fy] = rot(FEET[i]![0] * K, FEET[i]![1] * K, yaw)
  const hy = -(o.home.heading)
  const [ox, oy] = rot(FEET[i]![0] * K, FEET[i]![1] * K, hy)
  const offX = (o.home.x - 960 + ox) / WALK.pitch
  const offY = (540 - o.home.y + oy) / WALK.pitch
  const q = i === 0 || i === 3 ? -0.25 : 0.25
  const a = hold(x + fx, WALK.pitch, offX - Math.floor(offX), q)
  const b = hold(y + fy, WALK.pitch, offY - Math.floor(offY), q)
  return { x: a.at, y: b.at, lift: Math.max(a.lift, b.lift) }
}

// Two links from the hip to the ankle. The knee is found in the upright plane through both and then leaned to one side about the line between them, so the leg reads bent from above.
export function spearEnd(knee: readonly number[], foot: readonly number[], B: number, reach: number): { foot: [number, number, number]; tip: [number, number, number] } {
  const d = [foot[0]! - knee[0]!, foot[1]! - knee[1]!, foot[2]! + LEG.ankle - knee[2]!], n = Math.hypot(d[0]!, d[1]!, d[2]!) || 1
  return { foot: [knee[0]! + (d[0]! / n) * B, knee[1]! + (d[1]! / n) * B, knee[2]! + (d[2]! / n) * B - LEG.ankle], tip: [knee[0]! + (d[0]! / n) * (B + reach), knee[1]! + (d[1]! / n) * (B + reach), knee[2]! + (d[2]! / n) * (B + reach)] }
}
export function legIk(hip: [number, number, number], foot: [number, number, number], lean: number, A: number = LEG.a, B: number = LEG.b): { knee: [number, number, number]; yaw: number; up: number; yaw2: number; down: number } {
  const ankle: [number, number, number] = [foot[0], foot[1], foot[2] + LEG.ankle]
  const dx = ankle[0] - hip[0]
  const dy = ankle[1] - hip[1]
  const dz = ankle[2] - hip[2]
  const d = Math.max(1, Math.hypot(dx, dy))
  const full = Math.max(1, Math.hypot(d, dz))
  const D = Math.min(A + B - 2, Math.max(Math.abs(A - B) + 2, full))
  const ax: [number, number, number] = [dx / full, dy / full, dz / full]
  const inner = Math.acos(Math.min(1, Math.max(-1, (A * A + D * D - B * B) / (2 * A * D))))
  // The upright direction square to the line, and the level one square to both.
  const hx = dx / d
  const hy = dy / d
  const up0: [number, number, number] = [-hx * ax[2], -hy * ax[2], d / full]
  const side: [number, number, number] = [ax[1] * up0[2] - ax[2] * up0[1], ax[2] * up0[0] - ax[0] * up0[2], ax[0] * up0[1] - ax[1] * up0[0]]
  const along = A * Math.cos(inner)
  const off = A * Math.sin(inner)
  const c = Math.cos(lean)
  const sn = Math.sin(lean)
  const knee: [number, number, number] = [
    hip[0] + ax[0] * along + (up0[0] * c + side[0] * sn) * off,
    hip[1] + ax[1] * along + (up0[1] * c + side[1] * sn) * off,
    hip[2] + ax[2] * along + (up0[2] * c + side[2] * sn) * off
  ]
  const ux = knee[0] - hip[0]
  const uy = knee[1] - hip[1]
  const lx = ankle[0] - knee[0]
  const ly = ankle[1] - knee[1]
  return { knee, yaw: Math.atan2(uy, ux), up: Math.atan2(knee[2] - hip[2], Math.hypot(ux, uy)), yaw2: Math.atan2(ly, lx), down: Math.atan2(ankle[2] - knee[2], Math.hypot(lx, ly)) }
}

export function poseOf(view: BossView, o: LookOptions = DEFAULTS): Pose {
  const b = view.boss
  const now = view.time
  const f = clamp01(b.form)
  const t = clamp01(b.turret)
  const beaten = clamp01(b.beaten)
  // Beaten, he is thrown to where the button will lie and skids to rest there, turned level: the blast is aimed there.
  const film = lookFrameNow()
  const slide = film !== null ? outCubic(lin(film, CUE.FALL, CUE.DOWN)) : outCubic(lin(beaten, LEFT.slide[0], LEFT.slide[1]))
  const turn = Math.atan2(Math.sin(Math.PI - b.heading), Math.cos(Math.PI - b.heading))
  const yaw = -b.heading - turn * slide
  const wx = mix(b.x, LEFT.x, slide) - 960
  const wy = 540 - mix(b.y, LEFT.y, slide)

  // The forming.
  const u = lin(f, FORM.launch, FORM.land)
  const flying = f >= FORM.launch && f < FORM.land
  const low = -(HULL.belly - 28)
  const stand = f >= 1 ? 1 : outBack(lin(f, FORM.stand[0], FORM.stand[1]), 2.2)
  const landed = f >= FORM.land
  const bounce = landed ? 26 * Math.abs(Math.sin(lin(f, FORM.land, FORM.land + 0.09) * Math.PI * 2)) * (1 - lin(f, FORM.land, FORM.land + 0.09)) : 0
  let bodyZ = landed ? mix(low, 0, stand) + bounce : 0
  const buttonRest = 14 / K - BTN.tall
  let buttonZ = BTN.z
  if (!landed) {
    const zb = f < FORM.launch ? buttonRest - 5 * prog(f, 0, FORM.launch) : mix(buttonRest, BTN.z + low, u) + FORM.arc * 4 * u * (1 - u)
    bodyZ = zb - BTN.z
    buttonZ = BTN.z
  }
  const press = prog(f, FORM.press[0], FORM.press[1])
  const sx = mix(PAGE_BTN.w / K / BTN.w, 1, press)
  const sy = mix(PAGE_BTN.h / K / BTN.h, 1, press)
  const shake = f > 0 && f < FORM.launch ? (0.3 + 0.7 * f / FORM.launch) * 7 : 0
  const jx = shake * (hash01(Math.floor(now * 60), 1, o.seed) - 0.5)
  const jy = shake * (hash01(Math.floor(now * 60), 2, o.seed) - 0.5)
  const clamp = outCubic(lin(f, FORM.clamp[0], FORM.clamp[1]))
  const toSocket: [number, number] = rot((o.socket.x - b.x) / K, -(o.socket.y - b.y) / K, -yaw)
  const hull = { x: toSocket[0] * (1 - clamp), y: toSocket[1] * (1 - clamp), z: -(bodyZ + HULL.top + 40) * (1 - clamp), show: f >= FORM.clamp[0] }
  const flightPitch = 0
  void flying
  const wingA = f >= 1 ? 1 : outBack(lin(f, FORM.wingA[0], FORM.wingA[1]), 2.4)
  const wingB = f >= 1 ? 1 : outBack(lin(f, FORM.wingB[0], FORM.wingB[1]), 2.4)
  const gunsUp = f >= 1 ? 1 : outBack(lin(f, FORM.guns[0], FORM.guns[1]), 2)
  const shieldUp = f >= 1 ? 1 : outBack(lin(f, FORM.shield[0] + 0.05, FORM.shield[1]), 1.6)
  const shieldOut = f >= 1 ? 1 : outCubic(lin(f, FORM.shield[0], FORM.shield[0] + 0.07))

  // The turret beat.
  const hatchOpen = smooth(lin(t, TURRET.hatch[0], TURRET.hatch[1]))
  const rise = outCubic(lin(t, TURRET.rise[0], TURRET.rise[1]))
  const sw = lin(t, TURRET.swing[0], TURRET.swing[1])
  const swing = inQuad(sw)
  const lockedAt = (b as { lockedAt?: number | null }).lockedAt
  const lockAge = t < TURRET.lock ? -1 : t < 1 ? (t - TURRET.lock) * TIMES.turret : typeof lockedAt === 'number' ? now - lockedAt + (1 - TURRET.lock) * TIMES.turret : 99
  const lockU = clamp01(lockAge / TURRET.kick)
  const lockKick = lockAge >= 0 && lockAge < TURRET.kick ? Math.sin(Math.PI * Math.sqrt(lockU)) * (1 - lockU) : 0
  const stow = 150 - 597
  const cannonZ = mix(stow, CANNON.z + 60, rise) - 60 * swing
  const elev = (Math.PI / 2) * (1 - swing) + (t >= TURRET.lock ? -0.035 * lockKick : 0)
  const glowUp = prog(t, TURRET.glow[0], TURRET.glow[1])

  // The fight: guns, the big cannon, hits.
  const big = b.big
  const charge = big ? clamp01(big.tell) : 0
  const blastAge = big ? since(now, big.firedAt) : -1
  const blast = kick(blastAge, TIMES.recoil)
  const beamOn = blastAge >= 0 && blastAge < TIMES.beam
  const brace = charge * 10 + (beamOn ? 6 : 0)
  const hitAge = since(now, b.hitAt)
  const hurt = kick(hitAge, TIMES.hit)
  const heal = hitAge >= 0 && b.healedAt !== null && b.healedAt > (b.hitAt ?? -1e9) ? 0 : bump(since(now, b.healedAt), 0, TIMES.heal)
  const healNow = bump(since(now, b.healedAt), 0, TIMES.heal)
  void heal
  const fall = lin(beaten, FALL.drop[0], FALL.drop[1])
  const sagPart = fall * fall
  const settle = Math.sin(Math.PI * lin(beaten, FALL.drop[1], FALL.drop[1] + 0.2))
  const tremble = charge > 0 && !beamOn && blastAge < 0 ? charge * charge * 2.2 : 0
  const tj = (k: number): number => tremble * (hash01(Math.floor(now * 60), k, o.seed + 9) - 0.5)
  const walkBob = WALK.bob * Math.sin((b.walked / WALK.pitch) * Math.PI) * Math.sin((b.walked / WALK.pitch) * Math.PI)
  const recoilBack = 64 * blast
  const hurtShove = 9 * hurt

  const gone = struck(clamp01(b.gone ?? 0))
  const formed = f >= 1
  const body = {
    x: -recoilBack - hurtShove + tj(1), y: tj(2),
    z: bodyZ - brace - 16 * lockKick - (formed ? walkBob : 0) - 84 * sagPart + 9 * settle - 14 * blast,
    yaw, pitch: flightPitch + 0.05 * blast - 0.012 * charge, roll: formed && beaten <= 0 ? 0.012 * Math.sin((b.walked / WALK.pitch) * Math.PI) : 0
  }

  if (gone > 0) {
    const down = lin(gone, GONE.button[0], GONE.button[1])
    buttonZ = mix(buttonZ, -body.z, down * down) 
  }
  // The fist is on the button from boss.pressedAt for as long as that is set; boss.releasedAt, if the view carries it, is the moment the fist leaves.
  const upAt = (b as { releasedAt?: number | null }).releasedAt ?? null
  const downAge = since(now, b.pressedAt ?? null)
  const upAge = since(now, upAt)
  const fist = downAge < 0 ? 0 : upAge >= 0 ? 1 - outBack(lin(upAge, 0, PRESS.back), 2.4) : clamp01(downAge / PRESS.down)
  buttonZ -= PRESS.deep * fist
  const span = (r: readonly [number, number]): number => lin(gone, r[0], r[1])
  const away = {
    shield: span(GONE.shield), wings: [span(GONE.wings[0]), span(GONE.wings[1])] as [number, number], guns: [span(GONE.guns[0]), span(GONE.guns[1])] as [number, number],
    legs: [span(GONE.legs[0]), span(GONE.legs[1]), span(GONE.legs[2]), span(GONE.legs[3])] as [number, number, number, number], bay: span(GONE.bay), hull: span(GONE.hull),
    plates: Array.from({ length: 7 }, (_, i) => { const early = GONE.peel.find((q) => q[0] === i); return early ? lin(gone, early[1], early[1] + GONE.plate[1]) : lin(gone, GONE.hull[0] + GONE.plate[0] * i, GONE.hull[0] + GONE.plate[0] * i + GONE.plate[1]) })
  }
  const fin = view.finish ?? view.scorch
  const from = fin ? [fin.x0, fin.y0] : [view.arrow.x, view.arrow.y]
  const to = fin ? [fin.x1, fin.y1] : [wx + 960, 540 - wy]
  const bl = Math.hypot(to[0]! - from[0]!, to[1]! - from[1]!) || 1
  const blow: [number, number] = fin || gone < 1 ? [(to[0]! - from[0]!) / bl, -(to[1]! - from[1]!) / bl] : [1, 0]

  if (gone > 0 && gone < 1) {
    const far = PUSH.far * (outBack(lin(gone, 0, STRIKE[1]), 2.4) + PUSH.more * lin(gone, STRIKE[1], GONE.hull[0]))
    const [px, py] = rot(blow[0], blow[1], -yaw)
    hull.x += px * far + PUSH.shake * (hash01(Math.floor(now * 60), 3, o.seed + 9) - 0.5)
    hull.y += py * far + PUSH.shake * (hash01(Math.floor(now * 60), 4, o.seed + 9) - 0.5)
  }

  // Legs.
  const legs: LegPose[] = HIPS.map(([hx, hy], i) => {
    const start = FORM.legs[i]!
    const out = f >= 1 ? 1 : lin(f, start, start + FORM.legTime)
    const show = f >= 1 ? 1 : f >= start ? 1 : 0
    const [rx, ry] = rot(hx + body.x, hy + body.y, yaw)
    const hip: [number, number, number] = [rx, ry, LEG.hipZ + body.z]
    const p = footAt(i, wx, wy, yaw, o)
    const planted: [number, number] = [p.x, p.y]
    let foot: [number, number, number] = [(p.x - wx) / K, (p.y - wy) / K, p.lift * WALK.lift]
    if (out < 1) {
      const [tx, ty] = rot(hx * 1.25, hy * 1.5, yaw)
      const reach = outCubic(lin(out, 0, 0.7))
      const drop = lin(out, 0.7, 1)
      foot = [mix(tx, foot[0], reach), mix(ty, foot[1], reach), mix(60 + body.z + 40, 0, 0) + (1 - drop * drop) * (150 + 120 * Math.sin(Math.PI * lin(out, 0, 0.7)))]
    }
    if (sagPart > 0) foot = [foot[0] * (1 + 0.16 * sagPart), foot[1] * (1 + 0.16 * sagPart), foot[2]]
    const ik = legIk(hip, foot, (hx * hy > 0 ? 1 : -1) * LEG.lean)
    return { hip, knee: ik.knee, foot, yaw: ik.yaw, up: ik.up, yaw2: ik.yaw2, down: ik.down, footYaw: Math.atan2(foot[1] - hip[1], foot[0] - hip[0]), lift: p.lift, show, planted }
  })

  const guns = b.guns.map((g, i) => {
    const age = since(now, g.firedAt)
    const k = kick(age, TIMES.gunKick)
    const idle = f < 1 ? (gunsUp >= 1 ? 0.5 * Math.sin(lin(f, FORM.guns[1], 1) * Math.PI * 2) * (i === 0 ? 1 : -1) : 0) : 0
    return {
      yaw: (formed ? -g.aim - yaw : idle), recoil: 16 * k + 7 * clamp01(g.tell), spin: (age >= 0 ? Math.min(age, 0.6) * 38 : 0) + g.tell * g.tell * 9 + (f < 1 ? gunsUp * 12 : 0),
      lamp: g.tell > 0 ? 0.6 + 3.4 * g.tell * (0.5 + 0.5 * Math.sin(now * 38)) : 0.15, flash: age >= 0 && age < 0.07 ? 1 - age / 0.07 : 0, rise: gunsUp
    }
  }) as [GunPose, GunPose]

  const shorn = barrelFrameNow()
  const off = shorn !== null ? lin(shorn, BARREL.shearAt, BARREL.shearAt + BARREL.blend) : lin(beaten, FALL.off[0], FALL.off[1])
  const cannon = {
    show: t > TURRET.rise[0] && (film !== null || off < 1), x: mix(CANNON.bayX, CANNON.pivotX, smooth(sw)), z: cannonZ, elev, yaw: 0,
    ribs: -225 * (1 - prog(t, 0.44, 0.6)), sleeve: -295 * (1 - prog(t, 0.5, 0.68)), barrel: -640 * (1 - (t >= 1 ? 1 : outBack(lin(t, 0.6, 0.92), 1.2))) - 46 * blast - 20 * charge,
    window: 0.2 + 1.15 * glowUp + 2.2 * charge + (beamOn ? 5 : 0) + 1.5 * kick(blastAge, TIMES.after), bore: 0.05 + 1.2 * kick(lockAge, 0.4) + 0.5 * glowUp + 7 * charge * charge + (beamOn ? 14 : 0),
    slits: 0.2 + 1.3 * prog(t, 0.92, 1) + 2 * charge, heat: clamp01(kick(blastAge, TIMES.after) * 1.4), off: film !== null ? 0 : off
  }

  const cw = Math.cos(yaw)
  const sw2 = Math.sin(yaw)
  const wxm = body.x * K
  const wym = body.y * K
  const word = {
    x: 960 + wx + (wxm * cw - wym * sw2), y: 540 - (wy + (wxm * sw2 + wym * cw)), z: (body.z + buttonZ + BTN.tall) * K + 0.3,
    rot: -yaw - Math.PI, show: !(cannon.show && sw > 0.55) || off >= 0.3
  }

  return {
    x: wx, y: wy, shown: f > 0 || view.phase !== 'form', body, hull,
    button: { z: buttonZ, sx: sx * (1 - PRESS.squash * fist), sy: sy * (1 - PRESS.squash * fist), jx, jy, glow: bump(f, 0, FORM.launch + 0.02) },
    wings: [wingA, wingB],
    hatch: { x: HATCH.cx - HATCH.slide * hatchOpen, z: HATCH.top + 7 * bump(t, TURRET.hatch[0], TURRET.hatch[0] + 0.06) + (hatchOpen > 0 ? 3 * hatchOpen : 0), seam: 1.4 + 3 * bump(t, 0, 0.2) + 0.6 * Math.sin(now * 3) * 0.3, gone: off },
    shield: { rise: shieldUp, slide: shieldOut, flash: kick(since(now, b.shield.glancedAt), TIMES.glance), broken: lin(beaten, FALL.glass[0], FALL.glass[1]), show: f >= FORM.shield[0] },
    guns, legs, cannon,
    weak: b.weak ? (b.weak.shownAt === null ? 0 : 2.2 + 3 * (0.5 + 0.5 * Math.sin((now - b.weak.shownAt) * 16))) : 0,
    weakOpen: b.weak && b.weak.shownAt !== null && beaten <= 0 ? smooth(lin(now - b.weak.shownAt, 0, 0.18)) : 0,
    damage: f < 1 ? 0 : beaten > 0.02 ? 3 : b.stage, hurt, heal: healNow, sag: sagPart, gone, after: Math.max(0, b.goneFor ?? 0), pieces: [], away, left: span(GONE.left), landed: GONE.land.map((r) => span(r)), lit: gone > 0 && gone < 1 ? smooth(lin(gone, 0, 0.06)) * (1 - smooth(lin(gone, 0.9, 1))) : 0, press: fist, blow, lockAge, word
  }
}

// Where the muzzle of gun i is, page px.
export function muzzleOf(view: BossView, i: 0 | 1): { x: number; y: number; z: number; aim: number } {
  const b = view.boss
  const side = i === 0 ? 1 : -1
  const [gx, gy] = rot(GUN.x * K, side * GUN.y * K, -b.heading)
  const aim = b.guns[i]!.aim
  return { x: b.x + gx + Math.cos(aim) * GUN.reach * K, y: b.y - gy + Math.sin(aim) * GUN.reach * K, z: (GUN.z - 3 + GUN.axis) * K, aim }
}

// Where the mouth of the big cannon is when locked, page px.
export function bigMuzzleOf(view: BossView): { x: number; y: number; z: number; aim: number } {
  const b = view.boss
  const reach = (CANNON.pivotX + CANNON.brake[1]) * K
  return { x: b.x + Math.cos(b.heading) * reach, y: b.y + Math.sin(b.heading) * reach, z: CANNON.z * K, aim: b.heading }
}

// The open flank, page px: the rear of the hull, behind the hatch.
export function weakOf(view: BossView): { x: number; y: number } {
  const b = view.boss
  const back = (HATCH.cx - HATCH.hx) * K
  return { x: b.x + Math.cos(b.heading) * back, y: b.y + Math.sin(b.heading) * back }
}

export const RISEN = { from: 70 } as const
export const wordOwn = (): boolean => filmFrameNow() !== null
export const wordAt = (view: BossView, o: LookOptions = DEFAULTS): Pose['word'] => { const w = poseOf(view, o).word; return wordOwn() ? { ...w, show: false } : w }

// His size in the fight, page px, measured in the targets and scaled.
export const SIZE = {
  scale: K,
  hull: { long: 2 * HULL.hx * K, wide: 2 * HULL.hy * K },
  wings: { wide: 2 * (HULL.hy + 151) * K },
  hatch: { from: (HATCH.cx + HATCH.hx) * K, to: (HATCH.cx - HATCH.hx) * K },
  shield: { ahead: SHIELD.mid * K, half: SHIELD.half * K, cover: Math.atan2(SHIELD.half, SHIELD.mid - 38) },
  feet: { long: 2 * 445 * K, wide: 2 * 435 * K },
  guns: { x: GUN.x * K, y: GUN.y * K, reach: GUN.reach * K },
  big: { muzzle: (CANNON.pivotX + CANNON.brake[1]) * K, pivot: CANNON.pivotX * K, height: CANNON.z * K },
  button: { w: BTN.w * K, h: BTN.h * K },
  tall: { deck: HULL.top * K, knee: 250 * K, cannon: (CANNON.z + 79) * K }
} as const

// For the arrow's fist: where the button is on the page, its size and its turn, and how far it is down (0 to 1).
export function buttonAt(view: BossView, o: LookOptions = DEFAULTS): { x: number; y: number; w: number; h: number; rot: number; top: number; press: number } {
  const p = poseOf(view, o)
  return { x: p.word.x, y: p.word.y, w: BTN.w * K * p.button.sx, h: BTN.h * K * p.button.sy, rot: p.word.rot, top: p.word.z, press: p.press }
}
