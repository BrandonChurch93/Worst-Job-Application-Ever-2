import { BLOCKS, hides, mixRig, rigShot, spotsAt, type Shot } from '../../../boss/finish/camera'
import { rigOf, type Lens as Glass } from '../../../boss/film/shots'
import type { CameraPose } from '../../../stage/types'
import { at as frameOf, ramp } from '../clock'
import { FOLDERS, atOf, type At, type Cell, type Lens, type Spot } from '../contract'

// The lens kit of the fight scene (camera's file). A row is one shot of the choreography, written in running bars and beats: one glass, or a move from `a` to `b`. A still row stands on the two fighters' places at `hold` (its first frame when left out); a `follow` row reads them on every frame. `side` sets the subject that share of the width right of the middle. `he` is where he is taken to be until the hero cell says where he is: places evenly spaced in time from the row's first frame to its last; the machine's stand-in is the boss helper's table of places, version 4. `pose` is a lens given whole. `out` adds a pillar or pane to the list the room fades and `keep` holds one out of it.
export type V3 = [number, number, number]
export interface LensRow { id: string; from: string; until: string; a: Glass; b?: Glass; follow?: boolean; hold?: string; side?: number; jolt?: readonly string[]; out?: readonly string[]; keep?: readonly string[]; he?: readonly V3[]; pose?: CameraPose }

const HERO = import.meta.glob<Cell>('../s*/hero.ts', { eager: true })
const MACHINE = import.meta.glob<Cell>('../s*/machine.ts', { eager: true })

const MACHINE_STEPS: readonly (readonly [string, number, number])[] = [['5.1', 960, 650], ['9.1', 1150, 560], ['15.4', 1040, 565], ['17.1', 916, 556], ['18.3', 792, 547], ['18.4', 668, 538], ['19.1', 545, 529], ['23.3+', 700, 535], ['26.3+', 750, 537], ['26.4+', 800, 540], ['31.3', 1040, 550], ['36.1', 1000, 565], ['36.2', 1060, 570], ['36.3', 1120, 575], ['36.4', 1215, 585], ['40.4', 1420, 580], ['41.3', 1110, 617], ['42.3', 1090, 621], ['42.4', 1070, 625], ['50.1', 1020, 635], ['50.3', 970, 645], ['50.4', 920, 655], ['50.4+', 870, 665], ['52.4', 1700, 501], ['53.1', 1740, 493], ['53.2', 1770, 487], ['53.3', 1790, 483], ['54.1', 1800, 481]]
const RUNS = [{ from: '41.1+', until: '41.3', a: [1420, 580], b: [1110, 617] }, { from: '52.1', until: '52.4', a: [870, 665], b: [1700, 501] }] as const

const world = (x: number, y: number, z: number): V3 => [x - 960, 540 - y, z]
const ofSpot = (s: Spot): V3 => world(s.x, s.y, s.z)
const smooth = (x: number): number => x * x * (3 - 2 * x)
const clamp = (x: number): number => Math.min(1, Math.max(0, x))
const eased = (e: readonly [number, number] | undefined, t: number): number => (e ? (smooth(e[0] + (e[1] - e[0]) * t) - smooth(e[0])) / (smooth(e[1]) - smooth(e[0])) : t)

export function machineStandIn(n: number): V3 {
  for (const r of RUNS) if (n >= frameOf(r.from) && n < frameOf(r.until)) { const k = ramp(n, r.from, r.until); return world(r.a[0] + (r.b[0] - r.a[0]) * k, r.a[1] + (r.b[1] - r.a[1]) * k, 0) }
  let hit = MACHINE_STEPS[0]!
  for (const s of MACHINE_STEPS) if (n >= frameOf(s[0])) hit = s
  return world(hit[1], hit[2], 0)
}

export function heroStandIn(rows: readonly LensRow[], n: number): V3 {
  let r = rows[0]!
  for (const q of rows) if (n >= frameOf(q.from)) r = q
  if (!r.he?.length) return world(960, 540, 0)
  const x = ramp(n, r.from, r.until) * (r.he.length - 1), i = Math.min(r.he.length - 1, Math.floor(x)), k = x - i
  const a = r.he[i]!, b = r.he[Math.min(r.he.length - 1, i + 1)]!
  return world(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k)
}

export function placesAt(rows: readonly LensRow[], a: At): { hero: V3; machine: V3 } {
  const folder = FOLDERS[a.seq]
  const he = HERO[`../${folder}/hero.ts`]?.spot?.(a), it = MACHINE[`../${folder}/machine.ts`]?.spot?.(a)
  return { hero: he ? ofSpot(he) : heroStandIn(rows, a.n), machine: it ? ofSpot(it) : machineStandIn(a.n) }
}

export function rowAt(rows: readonly LensRow[], n: number): LensRow | null {
  for (const r of rows) if (n >= frameOf(r.from) && n < frameOf(r.until)) return r
  return null
}

const JOLT = [0.014, -0.008, 0.004] as const
const joltOf = (r: LensRow, n: number): number => {
  let j = 0
  for (const m of r.jolt ?? []) { const d = n - frameOf(m); if (d >= 0 && d < 3) j += JOLT[d] ?? 0 }
  return j
}

export function shotOf(rows: readonly LensRow[], r: LensRow, at: At): Shot {
  const { hero, machine } = placesAt(rows, r.follow ? at : atOf(frameOf(r.hold ?? r.from)))
  const a = rigOf(r.a, hero, machine)
  const drop = (r.a.drop ?? 0) + joltOf(r, at.n)
  const side = (-(r.side ?? 0) * 16) / 9
  if (!r.b) return rigShot(a, [a.tall * side, a.tall * drop])
  const whole = ramp(at.n, r.from, r.until)
  const x = r.a.over ? clamp((whole - r.a.over[0]) / (r.a.over[1] - r.a.over[0])) : whole
  const m = mixRig(a, rigOf(r.b, hero, machine), eased(r.a.ease, x))
  return rigShot({ ...m, sharp: a.sharp }, [m.tall * side, m.tall * drop])
}

export const lensOf = (rows: readonly LensRow[]): Lens => (at) => {
  const r = rowAt(rows, at.n)
  return r ? (r.pose ?? shotOf(rows, r, at).pose) : null
}

const HIS: readonly [number, number] = [40, 150]
const ITS: readonly [number, number] = [160, 260]
const LEDGER = import.meta.glob<{ LEDGER: readonly { id: string; at: string; end: string }[] }>('./wreck-ledger.ts', { eager: true })
export const STUMPS_OUT: readonly string[] = ['pillar.0', 'pillar.1', 'pillar.2', 'pillar.3', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7']
const fallen = (id: string, n: number): boolean => Object.values(LEDGER).some((m) => m.LEDGER.some((b) => b.id === id && b.end === 'down' && n >= frameOf(b.at)))
const asked = (ids: Iterable<string>, n: number): string[] => [...ids].filter((id) => !id.startsWith('pillar.') || STUMPS_OUT.includes(id) || !fallen(id, n))
export const fadesOf = (rows: readonly LensRow[]) => (at: At): readonly string[] => {
  const r = rowAt(rows, at.n)
  if (!r) return []
  const out = new Set<string>([...(r.out ?? []), ...(r.a.out ?? [])])
  if (r.pose) return asked(out, at.n)
  const first = frameOf(r.from), last = frameOf(r.until) - 1
  for (const n of [first, (first + last) / 2, last]) {
    const a = atOf(Math.round(n)), s = shotOf(rows, r, a), p = placesAt(rows, a)
    const spots = [...spotsAt(p.hero, HIS), ...spotsAt(p.machine, ITS)]
    for (const b of BLOCKS) if (!r.keep?.includes(b.id) && hides(s.pose, b, s.low, spots)) out.add(b.id)
  }
  return asked(out, at.n).sort()
}
