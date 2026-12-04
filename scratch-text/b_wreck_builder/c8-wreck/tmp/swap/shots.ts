import { BLOCKS, hides, mixRig, rigShot, spotsAt, type Rig, type Shot } from '../finish/camera'
import { CAMERA } from '../tune'
import { CUE, SAID, SCENE } from './cues'
import { arrowAt, fightAt } from './path'

type V3 = [number, number, number]
export type Subject = 'arrow' | 'boss' | 'mid' | 'arena'
// `drop` sets the picture down by that share of its height (UNDER_BAR when it is not given). `az` is where the eye stands from the subject in degrees (-90 south, the bottom of the page); with `rel` it is counted from the line of the two fighters, so that 0 is behind the subject and 180 is before it. `tall` is the height seen at the subject, plus `span` times the distance between the two.
export interface Lens { on: Subject; lift?: number; az: number; rel?: boolean; free?: boolean; el: number; tall: number; span?: number; fov: number; drop?: number; open?: number; roll?: number; kick?: readonly [number, number]; ease?: readonly [number, number]; at?: readonly [number, number]; out?: readonly string[] }
// A row with no lens is the page seen straight down. `todo` names what the row waits for.
export interface Row { name: string; from: number; until: number; a: Lens | null; b?: Lens; todo?: string }

const RAD = Math.PI / 180
const WIDE: Lens = { on: 'arena', az: -90, el: 35, tall: 1150, fov: 40 }
const STANDS = CUE.TURN + 24
const PAN: Lens = { on: 'arrow', at: [462, 420], lift: 60, az: -112.3, el: 2, tall: 320, fov: 46, drop: 0 }
const LOW: Lens = { on: 'arrow', at: [514, 442], lift: 62, az: -124, el: 4, tall: 430, fov: 56, drop: 0 }
const TWO: Lens = { on: 'arrow', at: [488, 502], lift: 80, az: -138, el: 10, tall: 520, fov: 65, drop: 0.08 }
const POW: Lens = { on: 'arrow', at: [417, 405], lift: 70, az: -104.8, el: 2, tall: 300, fov: 46, drop: 0 }
const PUSH: Lens = { on: 'arrow', at: [560, 485], lift: 10, az: -146, el: 12, tall: 600, fov: 66, drop: 0 }
const MED: Lens = { on: 'arrow', lift: 40, az: -90, el: 32, tall: 260, fov: 46, drop: 0.08 }
const TIGHT: Lens = { on: 'arrow', lift: 10, az: -80, el: 30, tall: 116, fov: 38, drop: 0.06, roll: 4 }
const BEATEN: Lens = { on: 'arrow', lift: 12, az: -80, el: 12, tall: 124, fov: 38, drop: 0.06 }
const SLAMMED = CUE.SLAM + 12
const FACE: Lens = { on: 'arrow', at: [1040, 566], az: -85, el: 10, tall: 330, fov: 40, drop: 0 }
const TWO_SHOT: Lens = { on: 'arrow', at: [1100, 330], lift: 60, az: -36, el: 6, tall: 420, fov: 60, drop: 0 }
const row = (name: string, from: number, until: number, a: Lens | null, b?: Lens, todo?: string): Row => ({ name, from, until, a, ...(b ? { b } : {}), ...(todo ? { todo } : {}) })

export const SHOTS_ON = true
export const NORTH_TRY = true
// How far the picture is set down, as a share of its height, so that nothing that matters stands under the health bar.
export const UNDER_BAR = 0.08
export const ROWS: readonly Row[] = [
  row('crack', CUE.ARRIVAL + 1, 7700, { on: 'boss', az: -90, el: 62, tall: 760, fov: 40 }, { on: 'boss', az: -90, el: 52, tall: 560, fov: 40 }),
  row('unfold', 7700, 7760, { on: 'boss', lift: 60, az: -62, el: 40, tall: 660, fov: 40 }, { on: 'boss', lift: 80, az: -80, el: 36, tall: 600, fov: 40 }),
  row('bar-drops', 7760, CUE.FORMED, WIDE, { ...WIDE, tall: 1040 }),
  row('eye', CUE.ROUND1, SAID.giveUp, { on: 'boss', lift: 70, az: -112, el: 38, tall: 460, fov: 35 }, { on: 'boss', lift: 70, az: -104, el: 38, tall: 400, fov: 35 }),
  row('behind-arrow', SAID.giveUp, CUE.STRAFE, { on: 'arrow', lift: 60, az: 4, rel: true, el: 3, tall: 190, fov: 48, drop: 0 }, { on: 'arrow', lift: 60, az: 4, rel: true, el: 3, tall: 170, fov: 48, drop: 0 }),
  row('strafe', CUE.STRAFE, 8010, { on: 'mid', lift: 50, az: 160, rel: true, el: 35, tall: 320, span: 0.6, fov: 45, drop: 0.12 }),
  row('strafe-pane', 8010, 8046, { on: 'arrow', lift: 30, az: 36, rel: true, el: 35, tall: 460, fov: 55, drop: 0.22 }, undefined, 'the right pane and pillar.7 break here: the boss helper'),
  row('helm', 8046, 8076, { on: 'boss', lift: 150, az: 180, rel: true, el: 16, tall: 470, fov: 38, drop: 0.2 }, { on: 'boss', lift: 150, az: 172, rel: true, el: 18, tall: 440, fov: 38, drop: 0.2 }, 'the helm opens for the cannon: the boss helper'),
  row('warning', 8076, CUE.SWEEP, null),
  row('sweep', CUE.SWEEP, CUE.HIT1, { on: 'boss', lift: 60, az: -100, el: 13, tall: 540, fov: 52 }, undefined, 'three pillars cut by the sweep: the boss helper'),
  row('hit1', CUE.HIT1, CUE.SLAM - 10, { on: 'arrow', at: [350, 535], lift: 40, az: -178, el: 6, tall: 246, fov: 46, drop: 0.1, open: 0.08, out: ['pillar.0', 'pillar.3'] }, undefined, 'the arrow thrown through the left pane: the acting helper'),
  row('slam-rear', CUE.SLAM - 10, SLAMMED - 10, { on: 'boss', lift: 80, az: -168, el: -10, tall: 330, fov: 50, drop: 0.04 }),
  row('slam-button', SLAMMED - 10, SLAMMED - 4, { on: 'boss', lift: 130, az: 180, rel: true, el: 55, tall: 400, fov: 36, drop: 0.08 }, undefined, 'the button on the hull is seen: the boss helper'),
  row('slam-ring', SLAMMED - 4, SLAMMED + 23, { on: 'arrow', at: [418, 557], lift: 56, az: 174.7, free: true, el: -1.75, tall: 236, fov: 32.9, drop: 0, open: 0.06, kick: [3, SLAMMED], ease: [SLAMMED - 1, SLAMMED + 12] }, { on: 'arrow', at: [416, 562], lift: 2, az: 174, free: true, el: 6, tall: 323, fov: 44, drop: 0, open: 0.06 }),
  row('hit2', SLAMMED + 23, CUE.CRAWL, { on: 'arrow', lift: 10, az: -60, el: 55, tall: 260, fov: 38, drop: 0 }, { on: 'arrow', lift: 10, az: -60, el: 55, tall: 230, fov: 38, drop: 0 }),
  row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 300, fov: 55, drop: 0.05 }, { on: 'arrow', lift: 30, az: -150, el: 8, tall: 270, fov: 55, drop: 0.05 }),
  row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 170, fov: 45, drop: 0.05 }, { on: 'arrow', lift: 14, az: -25, el: 16, tall: 150, fov: 45, drop: 0.05 }),
  row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT),
  row('turn', CUE.TURN, STANDS, TIGHT, MED),
  row('rise', STANDS, 8733, MED, POW),
  row('power', 8733, 8748, POW, PAN),
  row('power-near', 8748, 8830, PAN, LOW),
  row('power-wide', 8830, 8852, LOW, TWO),
  row('facing', 8852, CUE.ROUND2, TWO, PUSH),
  row('split', CUE.ROUND2, CUE.ROUND2 + 24, { on: 'arrow', at: [560, 520], lift: 80, az: -110, el: 8, tall: 520, fov: 56, drop: 0 }),
  row('shield', CUE.ROUND2 + 24, 8912, { on: 'arrow', at: [700, 560], lift: 120, az: -90, el: 6, tall: 380, fov: 46, drop: 0 }),
  row('spear', 8912, 8950, { on: 'arrow', at: [680, 560], lift: 150, az: -90, el: 5, tall: 420, fov: 46, drop: 0 }, undefined, 'the spear: the boss helper'),
  row('back', 8950, 8990, { on: 'arrow', at: [800, 586], lift: 195, az: -90, el: 20, tall: 330, fov: 40, drop: 0 }, { on: 'arrow', at: [800, 586], lift: 195, az: -90, el: 20, tall: 290, fov: 40, drop: 0 }),
  row('marks', 8990, 9008, { on: 'mid', lift: 30, az: -62, el: 40, tall: 420, span: 0.5, fov: 40 }, undefined, 'the rocket marks: the boss helper'),
  row('heels', 9008, NORTH_TRY ? 9028 : 9036, { on: 'arrow', at: [545, 425], lift: 40, az: -125, el: 38, tall: 350, fov: 40, drop: 0 }),
  NORTH_TRY ? row('rocket-north', 9028, 9052, { on: 'arrow', lift: 10, az: 65, free: true, el: 3, tall: 440, fov: 84, drop: 0 }) : row('rocket', 9036, 9052, { on: 'arrow', at: [820, 400], lift: 80, az: -75, el: 20, tall: 680, fov: 46, drop: 0 }, { on: 'arrow', at: [950, 350], lift: 80, az: -75, el: 20, tall: 550, fov: 46, drop: 0 }),
  row('rocket-near', 9052, 9072, { on: 'arrow', at: [1180, 240], lift: 60, az: -80, el: 10, tall: 320, fov: 46, drop: 0 }),
  row('hit3', 9072, CUE.STAGE2, { on: 'arrow', lift: 10, az: -60, el: 36, tall: 300, fov: 40, drop: 0.1 }, { on: 'arrow', lift: 10, az: -60, el: 36, tall: 240, fov: 40, drop: 0.1 }, 'the fifth pillar breaks: the boss helper'),
  row('roar', CUE.STAGE2, 9146, { on: 'boss', lift: 120, az: 139, free: true, el: 28, tall: 460, fov: 38, drop: 0.16 }, { on: 'boss', lift: 120, az: 134, free: true, el: 26, tall: 420, fov: 38, drop: 0.16 }, 'the boss changes and roars: the boss helper'),
  row('change', 9146, 9158, { on: 'arrow', lift: 20, az: -70, el: 6, tall: 300, fov: 46, drop: 0 }, undefined, 'a low lens wants the sky'),
  row('flurry', 9158, 9194, { ...FACE, lift: 190, tall: 330 }, { ...FACE, lift: 190, tall: 290 }),
  row('uppercut', 9194, 9212, { ...FACE, lift: 200, el: 2, tall: 440 }),
  row('heel', 9212, 9226, { ...FACE, at: [1025, 556], lift: 350, tall: 300 }, { ...FACE, at: [1025, 556], lift: 190, tall: 300 }),
  row('hooks', 9226, 9241, { ...FACE, lift: 165, tall: 330 }),
  row('dropkick', 9241, 9254, { ...FACE, at: [1090, 566], lift: 270, el: 4, tall: 430 }),
  row('lands', 9254, 9266, { on: 'mid', lift: 60, az: -80, el: 12, tall: 420, span: 0.2, fov: 46, drop: 0 }, undefined, 'the gallop: the boss helper'),
  row('slide', 9266, 9284, { on: 'arrow', at: [1150, 532], lift: 70, az: -90, el: 8, tall: 300, fov: 40, drop: 0 }),
  row('crown', 9284, 9306, { on: 'arrow', at: [990, 544], lift: 260, az: -90, el: 6, tall: 340, fov: 40, drop: 0 }),
  row('landed', 9306, CUE.BEAMS3, { on: 'arrow', lift: 20, az: -112, el: 12, tall: 300, fov: 46, drop: 0 }),
  row('beams', CUE.BEAMS3, 9352, { on: 'arrow', at: [1180, 510], lift: 60, az: -100, el: 14, tall: 440, fov: 46, drop: 0 }, undefined, 'three beams: the boss helper'),
  row('beams-run', 9352, 9381, { on: 'arrow', lift: 20, az: -75, el: 30, tall: 420, fov: 46, drop: 0 }),
  row('beams-west', 9381, 9393, { on: 'arrow', at: [300, 620], lift: 150, az: -100, el: 14, tall: 350, fov: 46, drop: 0 }, { on: 'arrow', at: [300, 620], lift: 270, az: -100, el: 14, tall: 350, fov: 46, drop: 0 }),
  row('brow', 9393, 9422, { on: 'arrow', at: [640, 515], lift: 200, az: -95, el: 8, tall: 320, fov: 55, drop: 0 }),
  row('leap', 9422, CUE.VOLLEY, { on: 'mid', lift: 110, az: -90, el: 4, tall: 640, fov: 56, drop: 0 }),
  row('volley', CUE.VOLLEY, 9455, { ...TWO_SHOT, at: [1140, 340], el: 16, tall: 490 }, undefined, 'the volley: the boss helper'),
  row('blasts', 9455, 9518, TWO_SHOT),
  row('rapid', 9518, 9546, TWO_SHOT, { ...TWO_SHOT, tall: 430 }),
  row('both', 9546, CUE.FALL, { ...TWO_SHOT, lift: 130 }),
  row('fall', CUE.FALL, 9596, { on: 'mid', lift: 70, az: -55, el: 18, tall: 420, span: 0.2, fov: 46, drop: 0 }),
  row('leap-west', 9596, CUE.DOWN + 12, { on: 'arrow', lift: 30, az: 104, free: true, el: 8, tall: 400, fov: 70, drop: 0 }, { on: 'arrow', lift: 30, az: 78, free: true, el: 8, tall: 400, fov: 70, drop: 0 }),
  row('leap-south', CUE.DOWN + 12, CUE.ARMS, { on: 'arrow', at: [620, 600], lift: 100, az: -78, el: 12, tall: 520, fov: 60, drop: 0 })
]

// `ease`: the two film frames between which the row goes from its first lens to its second, slow at both ends; it holds the first before and the second after.
// The lens kicked by a blow: `kick` is [px of the 1080 frame, the frame of the blow]; the whole picture jumps by that on the frame after the blow and by less, the other way, on the three after it.
const KICK = [1, -0.7, 0.4, -0.2] as const
const kicked = (s: Shot, l: Lens, frame: number, tall: number): Shot => {
  const px = l.kick ? l.kick[0] * (KICK[frame - l.kick[1] - 1] ?? 0) : 0
  return px ? { ...s, pose: { ...s.pose, target: [s.pose.target[0], s.pose.target[1], s.pose.target[2] + (px * tall) / 1080] } } : s
}

const bearing = (from: V3, to: V3): number => Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD
// The eye stays on the south half of the arena, so that the two fighters keep their sides of the picture.
export const south = (az: number): number => {
  const a = ((((az + 180) % 360) + 360) % 360) - 180
  return a > 0 ? -a : a
}

export function rigOf(l: Lens, arrow: V3, boss: V3): Rig {
  const p: V3 = l.at ? [l.at[0] - 960, 540 - l.at[1], 0] : l.on === 'arrow' ? arrow : l.on === 'boss' ? boss : l.on === 'mid' ? [(arrow[0] + boss[0]) / 2, (arrow[1] + boss[1]) / 2, 0] : [0, -30, 0]
  const gap = Math.hypot(arrow[0] - boss[0], arrow[1] - boss[1])
  const line = l.on === 'boss' ? bearing(arrow, boss) : bearing(boss, arrow)
  const high = l.at ? 0 : l.on === 'arrow' ? arrow[2] : l.on === 'mid' ? arrow[2] / 2 : 0
  const at: V3 = [p[0], p[1], high + (l.lift ?? 0)]
  const az = l.rel ? line + l.az : l.az
  return { at, az: l.free ? az : south(az), el: l.el, tall: l.tall + (l.span ?? 0) * gap, fov: l.fov, sharp: at, ...(l.open === undefined ? {} : { open: l.open }) }
}

// The horizon leant by `roll` degrees: the lens turned about its own line of sight.
function leant(s: Shot, roll: number): Shot {
  const { eye, target, up } = s.pose
  if (!roll || !up) return s
  const f = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]
  const n = Math.hypot(f[0]!, f[1]!, f[2]!)
  const side = [(f[1]! * up[2] - f[2]! * up[1]) / n, (f[2]! * up[0] - f[0]! * up[2]) / n, (f[0]! * up[1] - f[1]! * up[0]) / n]
  const [c, d] = [Math.cos(roll * RAD), Math.sin(roll * RAD)]
  return { ...s, pose: { ...s.pose, up: [up[0] * c + side[0]! * d, up[1] * c + side[1]! * d, up[2] * c + side[2]! * d] } }
}

// In round two the subject 'arrow' is the fighting figure and not the pointer: its middle in the room's units, with its height above the floor.
const fighter = (at: number): V3 | null => {
  const p = fightAt(at)
  return p ? [p[0] - 960, 540 - p[1], p[2]] : null
}

export const sceneRow = (frame: number): Row | null => (SHOTS_ON ? ROWS.find((r) => frame >= r.from && frame < r.until) ?? null : null)

// `frame`: the film frame being drawn, whole, so that every step of one shutter is in the same row. `at`: the step's own place in the film, by which the lens moves inside the row.
export function sceneShot(frame: number, at: number, pointer: V3, boss: V3): Shot | null {
  const r = sceneRow(frame)
  if (!r || !r.a) return null
  const arrow = fighter(at) ?? pointer
  const a = rigOf(r.a, arrow, boss)
  const drop = r.a.drop ?? UNDER_BAR
  if (!r.b) return kicked(leant(rigShot(a, [0, a.tall * drop]), r.a.roll ?? 0), r.a, frame, a.tall)
  const [from, until] = r.a.ease ?? [r.from, r.until]
  const t = Math.min(1, Math.max(0, (at - from) / (until - from)))
  const k = r.a.ease ? t * t * (3 - 2 * t) : t
  const m = mixRig(a, rigOf(r.b, arrow, boss), k)
  const open = r.a.open === undefined && r.b.open === undefined ? {} : { open: (r.a.open ?? 1) + ((r.b.open ?? 1) - (r.a.open ?? 1)) * k }
  return kicked(leant(rigShot({ ...m, sharp: a.sharp, ...open }, [0, m.tall * drop]), (r.a.roll ?? 0) + ((r.b.roll ?? 0) - (r.a.roll ?? 0)) * k), r.a, frame, m.tall)
}

const BOSS_BODY: readonly [number, number] = [70, 130]
const FLAT: readonly [number, number] = [22, 40]
export function sceneFades(frame: number, at: number, pointer: V3, boss: V3): Record<string, number> | null {
  const r = sceneRow(frame)
  if (!r || !r.a) return null
  const arrow = fighter(at) ?? pointer
  const n = Math.round(CAMERA.fade.over * SCENE.fps)
  const spots = [...spotsAt(arrow, frame < STANDS ? FLAT : [CAMERA.fade.body[0], CAMERA.fade.body[1]]), ...spotsAt(boss, BOSS_BODY)]
  let out: Record<string, number> | null = null
  for (let i = -n; i <= n; i++) {
    const t = Math.min(r.until - 1e-6, Math.max(r.from, at + i))
    const s = sceneShot(frame, t, arrow, boss)
    if (!s) continue
    const w = 1 - Math.abs(t - at) / (n + 1)
    const k = w * w * (3 - 2 * w)
    for (const b of BLOCKS) {
      if (k <= (out?.[b.id] ?? 0) || !hides(s.pose, b, s.low, spots)) continue
      out ??= {}
      out[b.id] = k
    }
  }
  for (const id of r.a.out ?? []) (out ??= {})[id] = 1
  return out
}

// For the sky: the film's lens at a whole frame, in the room's units (x = page x - 960, y = 540 - page y, z up; `fov` is the picture's height in degrees). The arrow is where the path has it; the boss is at its home unless its place is given.
export interface FilmLens { row: string; eye: V3; target: V3; up: V3; fov: number }
const HOME: V3 = [0, -110, 0]
export function filmLens(frame: number, boss: V3 = HOME): FilmLens | null {
  const f = Math.floor(frame)
  const r = sceneRow(f)
  const a = arrowAt(f)
  if (!r || !a) return null
  const s = sceneShot(f, frame, [a.x - 960, 540 - a.y, a.z ?? 0], boss)
  if (!s) return null
  return { row: r.name, eye: [...s.pose.eye] as V3, target: [...s.pose.target] as V3, up: [...(s.pose.up ?? [0, 0, 1])] as V3, fov: s.pose.fov }
}

// How high the horizon lies in the picture, 0 at its bottom and 1 at its top, or null when it is out of the frame.
export function horizonIn(l: FilmLens): number | null {
  const d = [l.target[0] - l.eye[0], l.target[1] - l.eye[1], l.target[2] - l.eye[2]]
  const n = Math.hypot(d[0]!, d[1]!, d[2]!)
  const f = [d[0]! / n, d[1]! / n, d[2]! / n]
  const side = [f[1]! * l.up[2] - f[2]! * l.up[1], f[2]! * l.up[0] - f[0]! * l.up[2], f[0]! * l.up[1] - f[1]! * l.up[0]]
  const m = Math.hypot(side[0]!, side[1]!, side[2]!)
  const flat = Math.hypot(f[0]!, f[1]!)
  if (m < 1e-9 || flat < 1e-9) return null
  const upZ = (side[0]! * f[1]! - side[1]! * f[0]!) / m
  const y = (-f[2]! * upZ) / (flat * flat) / Math.tan((l.fov * Math.PI) / 360)
  return Math.abs(y) <= 1 ? (1 + y) / 2 : null
}

// The row that is on at each of the four cues of the sky.
export const SKY_ROWS = { SLAM: 'slam-rear', STAGE2: 'change', BEAMS3: 'beams', FALL: 'fall' } as const
