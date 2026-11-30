import { BLOCKS, hides, mixRig, rigShot, spotsAt, type Rig, type Shot } from '../finish/camera'
import { CAMERA } from '../tune'
import { CUE, SAID, SCENE } from './cues'

type V3 = [number, number, number]
export type Subject = 'arrow' | 'boss' | 'mid' | 'arena'
// `drop` sets the picture down by that share of its height (UNDER_BAR when it is not given). `az` is where the eye stands from the subject in degrees (-90 south, the bottom of the page); with `rel` it is counted from the line of the two fighters, so that 0 is behind the subject and 180 is before it. `tall` is the height seen at the subject, plus `span` times the distance between the two.
export interface Lens { on: Subject; lift?: number; az: number; rel?: boolean; free?: boolean; el: number; tall: number; span?: number; fov: number; drop?: number; open?: number; roll?: number; at?: readonly [number, number] }
// A row with no lens is the page seen straight down. `todo` names what the row waits for.
export interface Row { name: string; from: number; until: number; a: Lens | null; b?: Lens; todo?: string }

const RAD = Math.PI / 180
const WIDE: Lens = { on: 'arena', az: -90, el: 35, tall: 1150, fov: 40 }
const STANDS = CUE.TURN + 24
const FACE: Lens = { on: 'arrow', lift: 16, az: -70, el: 35, tall: 250, fov: 38, drop: 0.12 }
const NEAR: Lens = { on: 'arrow', lift: 40, az: -72, el: 26, tall: 300, fov: 38, drop: 0.12 }
const LOW: Lens = { on: 'arrow', lift: 85, az: -92, el: 8, tall: 440, fov: 56, drop: 0.1, open: 0.3 }
const MED: Lens = { on: 'arrow', lift: 50, az: -92, el: 32, tall: 430, fov: 46, drop: 0.08 }
const HIGH: Lens = { on: 'arrow', lift: 60, az: -125, el: 36, tall: 450, fov: 46, drop: 0.06 }
const OVERHEAD: Lens = { on: 'arrow', lift: 60, az: -94, el: 30, tall: 450, fov: 50, drop: 0.06 }
const TIGHT: Lens = { on: 'arrow', lift: 10, az: -80, el: 30, tall: 135, fov: 38, drop: 0.06, roll: 4 }
const OVER: Lens = { on: 'arrow', lift: 30, az: 10, rel: true, el: 22, tall: 220, fov: 40, drop: 0.14, open: 0.4 }
const SLAMMED = CUE.SLAM + 12
const row = (name: string, from: number, until: number, a: Lens | null, b?: Lens, todo?: string): Row => ({ name, from, until, a, ...(b ? { b } : {}), ...(todo ? { todo } : {}) })

export const SHOTS_ON = true
// How far the picture is set down, as a share of its height, so that nothing that matters stands under the health bar.
export const UNDER_BAR = 0.08
export const ROWS: readonly Row[] = [
  row('crack', CUE.ARRIVAL + 1, 7700, { on: 'boss', az: -90, el: 62, tall: 760, fov: 40 }, { on: 'boss', az: -90, el: 52, tall: 560, fov: 40 }),
  row('unfold', 7700, 7760, { on: 'boss', lift: 60, az: -62, el: 40, tall: 660, fov: 40 }, { on: 'boss', lift: 80, az: -80, el: 36, tall: 600, fov: 40 }),
  row('bar-drops', 7760, CUE.FORMED, WIDE, { ...WIDE, tall: 1040 }),
  row('eye', CUE.ROUND1, SAID.giveUp, { on: 'boss', lift: 70, az: -112, el: 38, tall: 460, fov: 35 }, { on: 'boss', lift: 70, az: -104, el: 38, tall: 400, fov: 35 }),
  row('behind-arrow', SAID.giveUp, CUE.STRAFE, { on: 'mid', lift: 30, az: 0, rel: true, el: 40, tall: 420, span: 0.9, fov: 40, drop: 0.16 }),
  row('strafe', CUE.STRAFE, 8010, { on: 'mid', lift: 50, az: 160, rel: true, el: 35, tall: 320, span: 0.6, fov: 45, drop: 0.12 }),
  row('strafe-pane', 8010, 8058, { on: 'arrow', lift: 30, az: 36, rel: true, el: 35, tall: 460, fov: 55, drop: 0.22 }, undefined, 'the right pane and pillar.7 break here: the boss helper'),
  row('warning', 8058, CUE.SWEEP, null),
  row('sweep', CUE.SWEEP, CUE.HIT1, { on: 'boss', lift: 60, az: -100, el: 13, tall: 540, fov: 52 }, undefined, 'three pillars cut by the sweep: the boss helper'),
  row('hit1', CUE.HIT1, CUE.SLAM - 8, { on: 'arrow', at: [290, 520], lift: 20, az: -165, el: 13, tall: 240, fov: 44, drop: 0.18, open: 0.2 }, undefined, 'the arrow thrown through the left pane: the acting helper'),
  row('slam-rear', CUE.SLAM - 8, SLAMMED, { on: 'boss', lift: 80, az: -168, el: -10, tall: 330, fov: 50, drop: 0.04 }),
  row('slam-ring', SLAMMED, SLAMMED + 28, { on: 'arrow', lift: 24, az: 8, rel: true, el: 9, tall: 200, fov: 42, drop: 0.2, open: 0.4 }),
  row('hit2', SLAMMED + 28, CUE.CRAWL, { on: 'arrow', lift: 20, az: -100, el: 50, tall: 330, fov: 36 }, { on: 'arrow', lift: 20, az: -96, el: 46, tall: 290, fov: 36 }),
  row('crawl', CUE.CRAWL, 8416, { ...OVER, el: 16, drop: 0.2 }, { ...OVER, el: 18, tall: 250, drop: 0.2 }, 'the crawl: the acting helper'),
  row('crawl-near', 8416, CUE.HOLD, { on: 'arrow', lift: 16, az: 40, rel: true, el: 42, tall: 250, fov: 38 }, { on: 'arrow', lift: 12, az: 24, rel: true, el: 36, tall: 150, fov: 38 }),
  row('hold', CUE.HOLD, 8560, { ...OVER, az: -14, el: 14, tall: 225, drop: 0.2 }, { ...OVER, az: -14, el: 14, tall: 200, drop: 0.2 }),
  row('face', 8560, CUE.MUSIC, { ...FACE, az: -86, tall: 280 }, FACE),
  row('remember', CUE.MUSIC, CUE.TURN, FACE, TIGHT),
  row('turn', CUE.TURN, STANDS, TIGHT, MED),
  row('rise', STANDS, STANDS + 36, MED, HIGH),
  row('fork', STANDS + 36, STANDS + 66, HIGH, { ...HIGH, az: -122 }),
  row('power-round', STANDS + 66, STANDS + 90, { ...HIGH, az: -122 }, OVERHEAD),
  row('power', STANDS + 90, 8840, OVERHEAD, LOW),
  row('power-wide', 8840, CUE.ROUND2, LOW, { on: 'mid', lift: 60, az: -96, el: 14, tall: 500, fov: 52, drop: 0.1 }),
  row('shoulder', CUE.ROUND2, CUE.SPEAR, { on: 'mid', lift: 30, az: 180, rel: true, el: 36, tall: 460, span: 0.9, fov: 45, drop: 0.16 }),
  row('leg', CUE.SPEAR, CUE.ROCKETS, { on: 'boss', lift: 60, az: -38, el: 18, tall: 460, fov: 50 }, { on: 'boss', lift: 60, az: -52, el: 18, tall: 430, fov: 50 }, 'the spear: the boss helper; a low lens wants the sky'),
  row('marks', CUE.ROCKETS, 9040, { on: 'mid', lift: 30, az: -62, el: 40, tall: 420, span: 0.5, fov: 40 }, undefined, 'the rocket marks: the boss helper'),
  row('among-hits', 9040, CUE.HIT3, { on: 'arrow', lift: 30, az: 0, rel: true, el: 36, tall: 420, span: 0.3, fov: 40, drop: 0.28 }),
  row('hit3', CUE.HIT3, CUE.STAGE2, { on: 'mid', lift: 40, az: -60, el: 36, tall: 175, span: 0.4, fov: 40 }, undefined, 'the fifth pillar breaks: the boss helper'),
  row('change', CUE.STAGE2, 9168, { on: 'mid', lift: 80, az: -100, el: 24, tall: 300, span: 0.3, fov: 40 }, { on: 'mid', lift: 80, az: -92, el: 24, tall: 260, span: 0.3, fov: 40 }, 'the boss changes: the boss helper; a low lens wants the sky'),
  row('change-run', 9168, 9214, { on: 'mid', lift: 40, az: -90, el: 40, tall: 170, span: 0.45, fov: 40 }, { on: 'mid', lift: 40, az: -84, el: 38, tall: 170, span: 0.45, fov: 40 }),
  row('change-after', 9214, CUE.GALLOP, { on: 'arrow', lift: 30, az: 10, rel: true, el: 22, tall: 260, fov: 44, drop: 0.16, open: 0.4 }, { on: 'arrow', lift: 30, az: 6, rel: true, el: 20, tall: 230, fov: 44, drop: 0.16, open: 0.4 }),
  row('belly', CUE.GALLOP, CUE.BEAMS3, { on: 'boss', lift: 50, az: -60, el: 10, tall: 340, fov: 55 }, { on: 'boss', lift: 50, az: -118, el: 10, tall: 340, fov: 55 }, 'the gallop: the boss helper; a low lens wants the sky'),
  row('beams', CUE.BEAMS3, 9390, { on: 'arrow', lift: 30, az: 4, rel: true, free: true, el: 26, tall: 260, fov: 55, drop: 0.25, open: 0.12 }, undefined, 'three beams: the boss helper'),
  row('beams-side', 9390, CUE.VOLLEY, { on: 'arrow', lift: 30, az: -20, rel: true, free: true, el: 30, tall: 300, fov: 40, drop: 0.25 }),
  row('volley', CUE.VOLLEY, 9498, { on: 'arrow', lift: 30, az: 0, rel: true, el: 36, tall: 280, span: 0.2, fov: 40, drop: 0.18 }, undefined, 'the volley: the boss helper'),
  row('volley-hits', 9498, CUE.FALL, { on: 'boss', lift: 80, az: -70, el: 36, tall: 560, fov: 40 }, { on: 'boss', lift: 80, az: -78, el: 36, tall: 500, fov: 40 }),
  row('fall', CUE.FALL, CUE.DOWN + 12, { on: 'boss', lift: 100, az: -68, el: 6, tall: 440, fov: 45, drop: 0.06 }),
  row('down', CUE.DOWN + 12, CUE.ARMS, { on: 'boss', lift: 40, az: -112, el: 46, tall: 640, fov: 40 }, { on: 'boss', lift: 40, az: -104, el: 50, tall: 700, fov: 40 })
]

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
  const at: V3 = [p[0], p[1], l.lift ?? 0]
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

export const sceneRow = (frame: number): Row | null => (SHOTS_ON ? ROWS.find((r) => frame >= r.from && frame < r.until) ?? null : null)

// `frame`: the film frame being drawn, whole, so that every step of one shutter is in the same row. `at`: the step's own place in the film, by which the lens moves inside the row.
export function sceneShot(frame: number, at: number, arrow: V3, boss: V3): Shot | null {
  const r = sceneRow(frame)
  if (!r || !r.a) return null
  const a = rigOf(r.a, arrow, boss)
  const drop = r.a.drop ?? UNDER_BAR
  if (!r.b) return leant(rigShot(a, [0, a.tall * drop]), r.a.roll ?? 0)
  const k = Math.min(1, Math.max(0, (at - r.from) / (r.until - r.from)))
  const m = mixRig(a, rigOf(r.b, arrow, boss), k)
  return leant(rigShot({ ...m, sharp: a.sharp }, [0, m.tall * drop]), (r.a.roll ?? 0) + ((r.b.roll ?? 0) - (r.a.roll ?? 0)) * k)
}

const BOSS_BODY: readonly [number, number] = [70, 130]
const FLAT: readonly [number, number] = [22, 40]
export function sceneFades(frame: number, at: number, arrow: V3, boss: V3): Record<string, number> | null {
  const r = sceneRow(frame)
  if (!r || !r.a) return null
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
  return out
}
