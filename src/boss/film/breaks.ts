import { ARENA, PAGE, PANES, PILLARS, SLABS } from '../../arena/layout'
import { hash01 } from '../../core/random'
import type { ViewBreak } from '../view'
import { CUE, SAID, SCENE, cueEnd, type CueName } from './cues'

export type Thing = 'pillar' | 'pane' | 'gun' | 'slab' | 'crater'
export type How = 'shot' | 'cut' | 'tilted' | 'cracked' | 'blown'

export interface FilmBreak {
  id: number
  plan: string
  thing: Thing
  arena: string
  index: number
  cue: CueName
  frame: number
  how: How
  x: number
  y: number
  fromX: number
  fromY: number
  r: number
}

const RAD = Math.PI / 180
const HOME = { x: 960, y: 548 } as const
const fps = SCENE.fps

export const STRAFE = { heading: 5.7, side: 79, near: 230, far: 900, step: 74, pit: 26, lead: 30, tail: 6, edge: 30 } as const
export const SWEEP = { from: 343, turn: 245, reach: 590, near: 130, wide: 24, top: 150, edge: 40 } as const
export const SLAM = { rear: 14, ring: 6, crater: 120 } as const
export const THROW = { pane: 5, y: 440, pillar: 4 } as const
export const ROCKETS = { count: 12, lead: 30, every: 5, crater: 44, clear: 260, top: 170, edge: 70, guns: [1, 2] as readonly number[] } as const
export const STAGE2 = { glass: 10, tilt: 14, tilted: ['pillar.5', 'pillar.0'] as readonly string[] } as const
export const BEAMS3 = { cut: ['pillar.5', 'pillar.0', 'pillar.2'] as readonly string[], every: 22, lead: 12, guns: [0, 3] as readonly number[] } as const
export const VOLLEY = { count: 6, lead: 20, every: 12, crater: 58 } as const
export const SWEPT = ['pillar.6', 'pillar.3', 'pillar.1'] as const
export const STRAFED = { pillar: 'pillar.7', pane: 'pane.1' } as const
export const THROWN = { pane: 'pane.0', pillar: 'pillar.4' } as const

export const sweepAngleAt = (frame: number): number => {
  const k = Math.min(1, Math.max(0, (frame - CUE.SWEEP) / (cueEnd('SWEEP') - CUE.SWEEP)))
  return (SWEEP.from + SWEEP.turn * k) * RAD
}
export const sweepFrameOf = (x: number, y: number): number => {
  const a = (Math.atan2(y - HOME.y, x - HOME.x) / RAD + 720 - SWEEP.from) % 360
  return CUE.SWEEP + (a / SWEEP.turn) * (cueEnd('SWEEP') - CUE.SWEEP)
}
export const sweepReach = (angle: number): number => {
  const dx = Math.cos(angle), dy = Math.sin(angle)
  let r: number = SWEEP.reach
  if (dx > 1e-6) r = Math.min(r, (PAGE.w - SWEEP.edge - HOME.x) / dx)
  if (dx < -1e-6) r = Math.min(r, (SWEEP.edge - HOME.x) / dx)
  if (dy > 1e-6) r = Math.min(r, (PAGE.h - SWEEP.edge - HOME.y) / dy)
  if (dy < -1e-6) r = Math.min(r, (SWEEP.top - HOME.y) / dy)
  return r
}

const strafeDir = { x: Math.cos(STRAFE.heading * RAD), y: Math.sin(STRAFE.heading * RAD) }
const strafeFrom = (side: number): { x: number; y: number } => ({ x: HOME.x - side * STRAFE.side * strafeDir.y, y: HOME.y + side * STRAFE.side * strafeDir.x })
const strafeSpan = [CUE.STRAFE + STRAFE.lead, SAID.guarantee - STRAFE.tail] as const
export const strafeFrameOf = (r: number): number => strafeSpan[0] + ((r - STRAFE.near) / (STRAFE.far - STRAFE.near)) * (strafeSpan[1] - strafeSpan[0])
export const strafeReachAt = (frame: number): number => STRAFE.near + (STRAFE.far - STRAFE.near) * Math.min(1, Math.max(0, (frame - strafeSpan[0]) / (strafeSpan[1] - strafeSpan[0])))

const pillar = (id: string): { index: number; x: number; y: number } => {
  const index = PILLARS.findIndex((p) => p.id === id)
  return { index, x: PILLARS[index]!.x, y: PILLARS[index]!.y }
}
const pane = (id: string): { index: number; x: number; y0: number; y1: number } => {
  const index = PANES.findIndex((p) => p.id === id)
  return { index, ...PANES[index]! }
}
const middleOf = (i: number): { x: number; y: number } => {
  const o = SLABS[i]!.outline
  return { x: o.reduce((s, p) => s + p.x, 0) / o.length, y: o.reduce((s, p) => s + p.y, 0) / o.length }
}

type Row = Omit<FilmBreak, 'id' | 'plan'>

function rows(): Row[] {
  const out: Row[] = []
  const P = ARENA.pillar.side / 2
  for (const side of [-1, 1]) {
    const o = strafeFrom(side)
    for (let r: number = STRAFE.near; ; r += STRAFE.step) {
      const x = o.x + strafeDir.x * r, y = o.y + strafeDir.y * r
      if (x > PAGE.w - STRAFE.edge || y > PAGE.h - STRAFE.edge || y < STRAFE.edge) break
      out.push({ thing: 'crater', arena: `pit.${side < 0 ? 'a' : 'b'}.${out.length}`, index: out.length, cue: 'STRAFE', frame: Math.round(strafeFrameOf(r)), how: 'shot', x, y, fromX: o.x, fromY: o.y, r: STRAFE.pit })
    }
  }
  const g = pane(STRAFED.pane)
  for (const side of [-1, 1]) {
    const o = strafeFrom(side)
    const r = (g.x - o.x) / strafeDir.x
    out.push({ thing: 'pane', arena: STRAFED.pane, index: g.index, cue: 'STRAFE', frame: Math.round(strafeFrameOf(r)), how: 'shot', x: g.x, y: o.y + strafeDir.y * r, fromX: o.x, fromY: o.y, r: 0 })
  }
  const s1 = pillar(STRAFED.pillar)
  const near = [-1, 1].map((side) => strafeFrom(side)).sort((a, b) => Math.abs((s1.x - a.x) * strafeDir.y - (s1.y - a.y) * strafeDir.x) - Math.abs((s1.x - b.x) * strafeDir.y - (s1.y - b.y) * strafeDir.x))[0]!
  out.push({ thing: 'pillar', arena: STRAFED.pillar, index: s1.index, cue: 'STRAFE', frame: Math.round(strafeFrameOf((s1.x - near.x) * strafeDir.x + (s1.y - near.y) * strafeDir.y - P)), how: 'shot', x: s1.x, y: s1.y, fromX: near.x, fromY: near.y, r: 0 })

  for (const id of SWEPT) {
    const p = pillar(id)
    out.push({ thing: 'pillar', arena: id, index: p.index, cue: 'SWEEP', frame: Math.round(sweepFrameOf(p.x, p.y)), how: 'cut', x: p.x, y: p.y, fromX: HOME.x, fromY: HOME.y, r: 0 })
  }
  const t = pane(THROWN.pane)
  out.push({ thing: 'pane', arena: THROWN.pane, index: t.index, cue: 'HIT1', frame: CUE.HIT1 + THROW.pane, how: 'shot', x: t.x, y: THROW.y, fromX: HOME.x, fromY: THROW.y, r: 0 })

  out.push({ thing: 'crater', arena: 'slam', index: out.length, cue: 'SLAM', frame: CUE.SLAM + SLAM.rear, how: 'blown', x: HOME.x + Math.cos(sweepAngleAt(cueEnd('SWEEP'))) * SLAM.crater * 2, y: HOME.y + Math.sin(sweepAngleAt(cueEnd('SWEEP'))) * SLAM.crater * 2, fromX: HOME.x, fromY: HOME.y, r: SLAM.crater })
  SLABS.forEach((s, i) => {
    const m = middleOf(i)
    out.push({ thing: 'slab', arena: `slab.${s.id}`, index: i, cue: 'SLAM', frame: CUE.SLAM + SLAM.rear + (s.id === 'middle' ? 0 : SLAM.ring), how: 'cracked', x: m.x, y: m.y, fromX: HOME.x, fromY: HOME.y, r: 0 })
  })

  for (let i = 0; i < ROCKETS.count; i++) {
    const gun = ROCKETS.guns[i - (ROCKETS.count - ROCKETS.guns.length)]
    let x = 0, y = 0
    for (let n = 0; n < 40; n++) {
      x = ROCKETS.edge + hash01(8, i * 64 + n, 1) * (PAGE.w - 2 * ROCKETS.edge)
      y = ROCKETS.top + hash01(8, i * 64 + n, 2) * (PAGE.h - ROCKETS.top - ROCKETS.edge)
      if (Math.hypot(x - HOME.x, y - HOME.y) > ROCKETS.clear) break
    }
    const frame = CUE.ROCKETS + ROCKETS.lead + i * ROCKETS.every
    if (gun === undefined) out.push({ thing: 'crater', arena: `rocket.${i}`, index: out.length, cue: 'ROCKETS', frame, how: 'blown', x, y, fromX: HOME.x, fromY: HOME.y, r: ROCKETS.crater })
    else out.push({ thing: 'gun', arena: `gun.${gun}`, index: gun, cue: 'ROCKETS', frame, how: 'blown', x: ARENA.corners[gun]!.x, y: ARENA.corners[gun]!.y, fromX: HOME.x, fromY: HOME.y, r: ROCKETS.crater })
  }
  const h = pillar(THROWN.pillar)
  out.push({ thing: 'pillar', arena: THROWN.pillar, index: h.index, cue: 'HIT3', frame: CUE.HIT3 + THROW.pillar, how: 'shot', x: h.x, y: h.y, fromX: HOME.x, fromY: HOME.y, r: 0 })

  PANES.forEach((p, i) => out.push({ thing: 'pane', arena: p.id, index: i, cue: 'STAGE2', frame: CUE.STAGE2 + STAGE2.glass, how: 'blown', x: p.x, y: (p.y0 + p.y1) / 2, fromX: HOME.x, fromY: HOME.y, r: 0 }))
  for (const id of STAGE2.tilted) {
    const p = pillar(id)
    out.push({ thing: 'pillar', arena: id, index: p.index, cue: 'STAGE2', frame: CUE.STAGE2 + STAGE2.tilt, how: 'tilted', x: p.x, y: p.y, fromX: HOME.x, fromY: HOME.y, r: 0 })
  }
  BEAMS3.cut.forEach((id, i) => {
    const p = pillar(id)
    out.push({ thing: 'pillar', arena: id, index: p.index, cue: 'BEAMS3', frame: CUE.BEAMS3 + BEAMS3.lead + i * BEAMS3.every, how: 'cut', x: p.x, y: p.y, fromX: HOME.x, fromY: HOME.y, r: 0 })
  })
  BEAMS3.guns.forEach((gun, i) => out.push({ thing: 'gun', arena: `gun.${gun}`, index: gun, cue: 'BEAMS3', frame: CUE.BEAMS3 + BEAMS3.lead + i * BEAMS3.every, how: 'cut', x: ARENA.corners[gun]!.x, y: ARENA.corners[gun]!.y, fromX: HOME.x, fromY: HOME.y, r: 0 }))
  for (let i = 0; i < VOLLEY.count; i++) {
    const a = hash01(9, i, 1) * 2 * Math.PI, r = ROCKETS.clear + hash01(9, i, 2) * 160
    out.push({ thing: 'crater', arena: `volley.${i}`, index: out.length, cue: 'VOLLEY', frame: CUE.VOLLEY + VOLLEY.lead + i * VOLLEY.every, how: 'blown', x: HOME.x + Math.cos(a) * r * 1.5, y: HOME.y + Math.sin(a) * r * 0.9, fromX: HOME.x, fromY: HOME.y, r: VOLLEY.crater })
  }
  const mid = SLABS.findIndex((s) => s.id === 'middle')
  out.push({ thing: 'slab', arena: 'slab.middle', index: mid, cue: 'FALL', frame: CUE.FALL, how: 'blown', x: HOME.x, y: HOME.y, fromX: HOME.x, fromY: HOME.y, r: 0 })
  return out
}

function named(list: Row[]): FilmBreak[] {
  const sorted = list.map((b, n) => ({ b, n })).sort((p, q) => p.b.frame - q.b.frame || p.n - q.n).map((p) => p.b)
  const seen = new Map<string, string>()
  const count = new Map<Thing, number>()
  return sorted.map((b, i) => {
    let plan = seen.get(b.arena)
    if (!plan) {
      const n = (count.get(b.thing) ?? 0) + 1
      count.set(b.thing, n)
      plan = `${b.thing} ${n}`
      seen.set(b.arena, plan)
    }
    return { id: FIRST_ID + i, plan, ...b }
  })
}

export const FIRST_ID = 100
export const FILM_BREAKS: readonly FilmBreak[] = named(rows())

const DOWN: readonly How[] = ['shot', 'cut', 'blown']
export const brokenAt = (frame: number): FilmBreak[] => FILM_BREAKS.filter((b) => b.frame <= frame)
export const firstOf = (thing: Thing, index: number, frame: number): FilmBreak | null => FILM_BREAKS.find((b) => b.thing === thing && b.index === index && b.frame <= frame) ?? null
export const downOf = (thing: Thing, index: number, frame: number): FilmBreak | null => FILM_BREAKS.find((b) => b.thing === thing && b.index === index && b.frame <= frame && DOWN.includes(b.how)) ?? null
export const lastOf = (thing: Thing, index: number, frame: number): FilmBreak | null => brokenAt(frame).filter((b) => b.thing === thing && b.index === index).pop() ?? null

export interface Tally { whole: number; hurt: number; down: number }
export function tally(frame: number): Record<Thing, Tally> {
  const sizes: Record<Thing, number> = { pillar: PILLARS.length, pane: PANES.length, gun: ARENA.corners.length, slab: SLABS.length, crater: 0 }
  const out = {} as Record<Thing, Tally>
  for (const thing of Object.keys(sizes) as Thing[]) {
    if (thing === 'crater') { out[thing] = { whole: 0, hurt: 0, down: brokenAt(frame).filter((b) => b.thing === 'crater').length }; continue }
    const t: Tally = { whole: 0, hurt: 0, down: 0 }
    for (let i = 0; i < sizes[thing]; i++) {
      if (downOf(thing, i, frame)) t.down++
      else if (firstOf(thing, i, frame)) t.hurt++
      else t.whole++
    }
    out[thing] = t
  }
  return out
}

const LINE = { past: 60, wide: 18 } as const
export function viewBreaks(frame: number, time: number): ViewBreak[] {
  const out: ViewBreak[] = []
  const done = new Set<string>()
  for (const b of FILM_BREAKS) {
    if (b.frame > frame) break
    if ((b.thing !== 'pillar' && b.thing !== 'pane') || !DOWN.includes(b.how) || done.has(b.arena)) continue
    done.add(b.arena)
    const d = Math.hypot(b.x - b.fromX, b.y - b.fromY) || 1
    const ux = (b.x - b.fromX) / d, uy = (b.y - b.fromY) / d
    out.push({ id: b.id, at: time + (b.frame - frame) / fps, x0: b.x - ux * LINE.past, y0: b.y - uy * LINE.past, x1: b.x + ux * LINE.past, y1: b.y + uy * LINE.past, width: LINE.wide })
  }
  return out
}
