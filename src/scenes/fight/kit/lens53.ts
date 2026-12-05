import { mixRig, rigShot, type Shot } from '../../../boss/finish/camera'
import { rigOf, type Lens as Glass } from '../../../boss/film/shots'
import type { CameraPose } from '../../../stage/types'
import { at as frameOf, ramp, today } from '../clock/plan53'
import { FOLDERS, atOf, type At } from '../contract'

// Rows in the 53-bar cut's own bars and beats on typed places of the page; a frame with no row is carried from the 55-bar cut's lens.
export interface Row53 { id: string; from: string; until: string; a: Glass; via?: Glass; b?: Glass; jolt?: readonly string[] }
type V3 = [number, number, number]

const OLD = import.meta.glob<{ lens: (at: At) => CameraPose | null; fades?: (at: At) => readonly string[] }>('../s*/lens.ts', { eager: true })
const NONE: V3 = [0, 0, 0]
const JOLT = [0.014, -0.008, 0.004] as const
const smooth = (x: number): number => x * x * (3 - 2 * x)
const clamp = (x: number): number => Math.min(1, Math.max(0, x))
const eased = (e: readonly [number, number] | undefined, t: number): number => (e ? (smooth(e[0] + (e[1] - e[0]) * t) - smooth(e[0])) / (smooth(e[1]) - smooth(e[0])) : t)
const joltOf = (r: Row53, n: number): number => {
  let j = 0
  for (const m of r.jolt ?? []) { const d = Math.floor(n - frameOf(m)); if (d >= 0 && d < 3) j += JOLT[d] ?? 0 }
  return j
}

const FOOT = { on: 'arena', az: -90, fov: 30, open: 0 } as const
const FLING: Glass = { on: 'arena', at: [1100, 740], lift: 150, az: -70, el: 0, tall: 530, fov: 30, open: 0 }
const RISE: Glass = { on: 'arena', at: [1040, 740], lift: 220, az: -80, el: 16, tall: 600, fov: 30, open: 0 }
const STOMP: Glass = { on: 'arena', at: [1120, 580], lift: 110, az: -104, el: 36, tall: 370, fov: 30, open: 0 }
const ONE: Glass = { on: 'arena', at: [940, 640], lift: 260, az: -134, el: 10, tall: 560, fov: 40, open: 0 }
const MARK: Glass = { on: 'arena', at: [890, 520], lift: 100, az: -138, el: 38, tall: 520, fov: 40, open: 0 }
const LOW = { on: 'arena', az: -90, el: 12, fov: 30, open: 0 } as const
const BORE: Glass = { ...LOW, at: [860, 424], lift: 85, tall: 352 }
const PIN: Glass = { ...LOW, at: [677, 400], lift: 95, tall: 338 }
const SIDE = { on: 'arena', az: -70, open: 0 } as const
const BATTER: Glass = { ...SIDE, at: [1070, 700], lift: 190, el: 8, tall: 640, fov: 60 }
const LEG_HIGH: Glass = { ...SIDE, at: [1020, 876], lift: 322, el: 6, tall: 210, fov: 30 }
const LEG: Glass = { ...SIDE, at: [1020, 876], lift: 165, el: 6, tall: 210, fov: 30 }
const ARC: Glass = { on: 'arena', at: [720, 720], lift: 250, az: -62, el: 18, tall: 400, fov: 32, open: 0 }
const GLASS: Glass = { on: 'arena', at: [330, 596], lift: 115, az: -55, el: 30, tall: 410, fov: 35, open: 0 }
const LIES: Glass = { on: 'arena', at: [305, 478], lift: 10, az: -56, el: 14, tall: 150, fov: 30, open: 0 }
const BORES: Glass = { on: 'arena', at: [829, 544], lift: 80, az: 180, el: 4, tall: 420, fov: 60, open: 0 }
const KNEEL: Glass = { on: 'arena', at: [400, 565], lift: 70, az: -118, el: 4, tall: 250, fov: 60, open: 0 }
const NEAR: Glass = { on: 'arena', at: [481, 555], lift: 70, az: -134, el: 2, tall: 354, fov: 43, open: 0 }
const PITS: Glass = { on: 'arena', at: [262, 556], lift: 50, az: -45, el: 6, tall: 250, fov: 55, open: 0 }
const HULL: Glass = { on: 'arena', at: [600, 547], lift: 75, az: -72, el: 3, tall: 380, fov: 46, open: 0 }
const LEAP: Glass = { ...FOOT, at: [300, 545], lift: 110, el: 8, tall: 375 }
const HIT: Glass = { ...FOOT, at: [665, 590], lift: 215, el: 8, tall: 545 }
const ROOM: Glass = { on: 'arena', at: [960, 540], lift: 60, az: -90, el: 30, tall: 1100, fov: 36, open: 0 }
const FAR: Glass = { on: 'arena', at: [1200, 560], lift: 87, az: -152, el: 19.7, tall: 590, fov: 6, open: 0 }
const HELM: Glass = { on: 'arena', at: [500, 550], lift: 140, az: -120, el: 0, tall: 350, fov: 30, open: 0 }
const ASCENT: Glass = { on: 'arena', at: [760, 550], lift: 245, az: -105, el: 0, tall: 380, fov: 40, open: 0 }
const FISTS: Glass = { on: 'arena', at: [630, 590], lift: 130, az: -140, el: 34, tall: 480, fov: 42, open: 0 }
const KICK: Glass = { on: 'arena', at: [370, 540], lift: 100, az: -80, el: 32, tall: 340, fov: 40, open: 0 }
const TWO: Glass = { on: 'arena', at: [675, 580], lift: 100, az: -85, el: 30, tall: 450, fov: 34, open: 0 }
const BAY: Glass = { on: 'arena', at: [860, 480], lift: 130, az: -60, el: 44, tall: 340, fov: 30, open: 0 }
const KNOCK: Glass = { on: 'arena', at: [510, 603], lift: 60, az: -121.5, el: 29.4, tall: 514, fov: 84, open: 0 }
const THROWN: Glass = { on: 'arena', at: [490, 262], lift: 120, az: -101.3, el: 8.1, tall: 348, fov: 34, open: 0 }
const TURN: Glass = { on: 'arena', at: [500, 432.5], lift: 90, az: -103.4, el: 11.9, tall: 522, fov: 59, open: 0 }
const CRASH: Glass = { on: 'arena', at: [360, 450], lift: 50, az: -88.8, el: 24.6, tall: 422, fov: 36, open: 0 }
const STAMP: Glass = { on: 'arena', at: [300, 505], lift: 40, az: 51.5, free: true, el: 45.1, tall: 285, fov: 44, open: 0 }
const KNEE: Glass = { on: 'arena', at: [415, 578], lift: 46, az: -131.8, el: 50, tall: 228, fov: 60, open: 0 }
const COIL: Glass = { on: 'arena', at: [480, 900], lift: 15, az: -100, el: 30, tall: 280, fov: 40, open: 0 }
const SPRING: Glass = { on: 'arena', at: [680, 900], lift: 115, az: -42, el: 32, tall: 360, fov: 40, open: 0 }
const BARREL: Glass = { on: 'arena', at: [660, 704], lift: 320, az: -50, el: 30, tall: 460, fov: 40, open: 0 }
const STOOD: Glass = { on: 'arena', at: [660, 704], lift: 210, az: -80, el: 25, tall: 350, fov: 40, open: 0 }
const EAST: Glass = { on: 'arena', at: [1592, 600], lift: 140, az: 175, free: true, el: 12, tall: 500, fov: 44, open: 0 }
const OVER: Glass = { on: 'arena', at: [1592, 550], lift: 40, az: -174, el: 26.5, tall: 960, fov: 52, open: 0 }
const CALM: Glass = { on: 'arena', at: [670, 704], lift: 190, az: -120, el: 42, tall: 270, fov: 40, open: 0 }
const CORNER: Glass = { on: 'arena', at: [565.2, 242.1], lift: 100, az: -129.8, el: 40.5, tall: 772, fov: 44, open: 0 }

export const ROWS53: readonly Row53[] = [
  { id: 'B1-click', from: '9.1', until: '9.3', a: FLING },
  { id: 'B1-fling', from: '9.3', until: '10.1', a: { ...FLING, over: [0.18, 0.62], ease: [0, 1] }, via: RISE, b: STOMP },
  { id: 'B1-wait', from: '10.1', until: '10.2+', a: STOMP },
  { id: 'B1-slam', from: '10.2+', until: '10.4', a: STOMP },
  { id: 'B1-lies', from: '10.4', until: '11.1', a: STOMP },
  { id: 'B2-one', from: '11.1', until: '11.2', a: ONE },
  { id: 'B2-flat', from: '11.2', until: '11.3', a: { ...ONE, over: [0.11, 0.6], ease: [0, 1] }, b: MARK },
  { id: 'B2-two', from: '11.3', until: '11.4', a: MARK },
  { id: 'B2-three', from: '11.4', until: '12.1', a: MARK },
  { id: 'B2-walk', from: '12.1', until: '12.4', a: MARK },
  { id: 'B3-bore', from: '12.4', until: '13.1', a: BORE },
  { id: 'B3-beam', from: '13.1', until: '13.3', a: { ...BORE, over: [0.35, 0.9], ease: [0, 1] }, b: PIN },
  { id: 'B3-pin', from: '13.3', until: '15.3', a: PIN },
  { id: 'KD-batter', from: '18.1', until: '20.1', a: BATTER },
  { id: 'KD-leg', from: '20.1', until: '20.2+', a: { ...LEG_HIGH, over: [0, 0.9], ease: [0.5, 1] }, b: LEG },
  { id: 'KD-flight', from: '20.2+', until: '20.4', a: { ...LEG, over: [0.07, 1], ease: [0, 1] }, via: ARC, b: GLASS },
  { id: 'KD-glass', from: '20.4', until: '21.3', a: GLASS },
  { id: 'V1-helm', from: '28.4a', until: '29.1', a: HELM },
  { id: 'V1-up', from: '29.1', until: '29.3e', a: { ...HELM, over: [0.0469, 0.2656], ease: [0, 1] }, b: ASCENT },
  { id: 'V1-fists', from: '29.3e', until: '30.1', a: FISTS },
  { id: 'V1-near', from: '30.1', until: '30.1e', a: KICK },
  { id: 'V1-kick', from: '30.1e', until: '30.2+', a: { ...KICK, over: [0.372, 0.8], ease: [0, 1] }, b: TWO },
  { id: 'V1-two', from: '30.2+', until: '30.4', a: TWO },
  { id: 'V1-bay', from: '30.4', until: '31.1', a: BAY },
  { id: 'V2-knock', from: '31.1', until: '31.1+', a: KNOCK },
  { id: 'V2-run', from: '31.1+', until: '31.3', a: { ...KNOCK, over: [0.349, 0.814], ease: [0, 1] }, via: TURN, b: THROWN },
  { id: 'V2-thrown', from: '31.3', until: '31.4+', a: THROWN },
  { id: 'V2-rocket', from: '31.4+', until: '31.4a', a: THROWN },
  { id: 'V2-pillar', from: '31.4a', until: '32.2a', a: CRASH },
  { id: 'V3-pin', from: '32.2a', until: '33.2a', a: STAMP },
  { id: 'V3-rise', from: '33.2a', until: '33.3', a: KNEE },
  { id: 'V3-knee', from: '33.3', until: '34.1', a: { ...KNEE, over: [0.81, 1], ease: [0, 1] }, b: COIL },
  { id: 'V4-run', from: '34.1', until: '34.2', a: { ...COIL, over: [0.18, 0.855], ease: [0, 1] }, b: SPRING },
  { id: 'V4-deck', from: '34.2', until: '34.3+', a: { ...SPRING, over: [0, 0.28], ease: [0, 1] }, b: BARREL },
  { id: 'V4-throw', from: '34.3+', until: '34.3a', a: BARREL },
  { id: 'V4-pane', from: '34.3a', until: '35.1', a: OVER },
  { id: 'V5-calm', from: '35.1', until: '36.1', a: CALM },
  { id: 'V5-flung', from: '36.1', until: '36.1e', a: { ...CALM, over: [0.3, 0.37], ease: [0, 1] }, b: CORNER },
  { id: 'V5-wide', from: '36.1e', until: '37.1', a: CORNER },
  { id: 'S1-lies', from: '42.1e', until: '43.1', a: LIES },
  { id: 'S2-bores', from: '43.1', until: '44.1', a: BORES },
  { id: 'S3-kneel', from: '44.1', until: '45.1', a: KNEEL },
  { id: 'S4-near', from: '45.1', until: '47.1', a: NEAR },
  { id: 'S5-pits', from: '47.1', until: '48.1', a: PITS },
  { id: 'S6-hull', from: '48.1', until: '49.1', a: HULL },
  { id: 'S7-leap', from: '49.1', until: '49.2', a: { ...LEAP, over: [0.05, 0.88], ease: [0, 1] }, b: HIT },
  { id: 'S7-hit', from: '49.2', until: '49.2e', a: HIT },
  { id: 'S7-back', from: '49.2e', until: '49.3e', a: { ...HIT, ease: [0, 1] }, b: ROOM, jolt: ['49.2e', '49.3'] },
  { id: 'S7-room', from: '49.3e', until: '50.1', a: ROOM },
  { id: 'E1-far', from: '50.1', until: '51.3', a: FAR }
]

// Rows kept beside the plan: one is drawn only while the switch names its id, and then ahead of the plan's own rows.
export const SHELF53: readonly Row53[] = [
  { id: 'V4-stood', from: '34.3a', until: '35.1', a: STOOD },
  { id: 'V4-near', from: '34.3a', until: '35.1', a: EAST }
]
export const LENS53: { shelf: string | null } = { shelf: null }

export function rowAt53(n: number): Row53 | null {
  if (LENS53.shelf) for (const r of SHELF53) if (r.id === LENS53.shelf && n >= frameOf(r.from) && n < frameOf(r.until)) return r
  for (const r of ROWS53) if (n >= frameOf(r.from) && n < frameOf(r.until)) return r
  return null
}

export function bare53(from = '29.1', until = '42.1'): [number, number][] {
  const out: [number, number][] = []
  for (let n = frameOf(from); n < frameOf(until); n++) {
    if (rowAt53(n)) continue
    const last = out[out.length - 1]
    if (last && last[1] === n - 1) last[1] = n
    else out.push([n, n])
  }
  return out
}

export function shotOf53(r: Row53, n: number): Shot {
  const a = rigOf(r.a, NONE, NONE)
  const drop = (r.a.drop ?? 0) + joltOf(r, n)
  if (!r.b) return rigShot(a, [0, a.tall * drop])
  const whole = ramp(n, r.from, r.until)
  const x = r.a.over ? clamp((whole - r.a.over[0]) / (r.a.over[1] - r.a.over[0])) : whole
  const u = eased(r.a.ease, x)
  const b = rigOf(r.b, NONE, NONE)
  const v = r.via ? rigOf(r.via, NONE, NONE) : null
  const m = v ? mixRig(mixRig(a, v, u), mixRig(v, b, u), u) : mixRig(a, b, u)
  return rigShot({ ...m, sharp: a.sharp }, [0, m.tall * drop])
}

const carried = (n: number): { cell: (typeof OLD)[string]; at: At } | null => {
  for (const m of [n, n - 1]) {
    const t = today(m)
    if (!t) continue
    const at = atOf(t.frame)
    const cell = OLD[`../${FOLDERS[at.seq]}/lens.ts`]
    if (cell?.lens(at)) return { cell, at }
  }
  return null
}

export function lensPlan53(n: number): CameraPose | null {
  const r = rowAt53(n)
  if (r) return shotOf53(r, n).pose
  const c = carried(n)
  return c ? c.cell.lens(c.at) : null
}

export function fadesPlan53(n: number): readonly string[] {
  if (rowAt53(n)) return []
  const c = carried(n)
  return c?.cell.fades ? c.cell.fades(c.at) : []
}
