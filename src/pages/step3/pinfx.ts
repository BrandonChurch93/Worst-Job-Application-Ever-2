// The effects of the pinball scene, in the film alone: what the page hands the table's lights so they can draw the burning ball and what goes with it.
// Everything hangs on the kinds and ids of the scene's events (`film-events.json`, written from a run of the scene), never on a frame number: when a route or a time moves and the list is written again, the effects move with it.
import type { Shape } from '../../stage/types'
import { stepHz } from '../../config'
import { APRON_Y, BALL, floorZ, tierAt, TIER_Y } from '../../table/layout'
import { chance, FIRE, SCORCH, SMOULDER, TRACK } from '../../table/pinfx'
import list from './film-events.json'

export interface SceneEvent { frame: number; second: number; kind: string; event?: string; id?: string; ball: number; hard?: number; loot?: number; x?: number; y?: number; tier?: number }
export const EVENTS: SceneEvent[] = (list as { events: SceneEvent[] }).events

// A ball as the page's machine keeps it: only what the effects read.
export interface TrackedBall { mode: string; x: number; y: number; z: number }

const firstOf = (events: SceneEvent[], kind: string, from = -1): SceneEvent | undefined => events.find((e) => e.kind === kind && e.second >= from)

// When each ball burns, read off the events: `[ball, from, to]` in seconds of the scene. The clear ball from the kick under the sign until it drains; a steel ball that is launched after the kick, from its launch until it is gone.
export function burnsOf(events: SceneEvent[]): [number, number, number][] {
  const lit = firstOf(events, FIRE.light)
  if (!lit) return []
  const ends = FIRE.out.map((k) => firstOf(events, k, lit.second)?.second).filter((v): v is number => v !== undefined)
  const end = ends.length > 0 ? Math.min(...ends) : Infinity
  const out: [number, number, number][] = [[lit.ball, lit.second, end]]
  for (const e of events) {
    if (e.kind !== 'ball-launch' || e.second < lit.second || e.second >= end) continue
    const gone = events.find((g) => g.kind === 'ball-gone' && g.ball === e.ball && g.second > e.second)
    out.push([e.ball, e.second, Math.min(end, gone ? gone.second : Infinity)])
  }
  return out
}
export const BURNS = burnsOf(EVENTS)

// How strongly a ball burns at the second `t`, 0 to 1, and for how long it has burned.
export function burning(ball: number, t: number, burns: [number, number, number][] = BURNS): { level: number; since: number } {
  for (const [b, from, to] of burns) {
    if (b !== ball || t < from || t >= to + FIRE.die) continue
    const up = Math.min(1, (t - from) / FIRE.rise)
    const down = t <= to ? 1 : Math.max(0, 1 - (t - to) / FIRE.die)
    return { level: up * down, since: t - from }
  }
  return { level: 0, since: -1 }
}

// When the clear ball smoulders: every frenzy before it is set alight, as `[from, to, how strongly]`.
export function smouldersOf(events: SceneEvent[]): [number, number, number][] {
  const lit = firstOf(events, FIRE.light)?.second ?? Infinity
  const out: [number, number, number][] = []
  for (const e of events) {
    if (e.kind !== SMOULDER.from || e.second >= lit) continue
    const end = events.find((g) => g.kind === SMOULDER.to && g.second > e.second)
    out.push([e.second, Math.min(lit, end ? end.second : lit), Math.min(1, SMOULDER.first + SMOULDER.more * out.length)])
  }
  return out
}
export const SMOULDERS = smouldersOf(EVENTS)
export function smouldering(t: number, spans: [number, number, number][] = SMOULDERS): number {
  let level = 0
  for (const [from, to, much] of spans) {
    if (t < from || t >= to + SMOULDER.die) continue
    level = Math.max(level, much * Math.min(1, (t - from) / SMOULDER.rise) * (t <= to ? 1 : Math.max(0, 1 - (t - to) / SMOULDER.die)))
  }
  return level
}

// The marks burning balls have left by the second `t`: every strike of a ball while it burned, on a thing that stands on the floor. Each as serial, second, x, y in balls and the ball.
export function marksOf(events: SceneEvent[], burns: [number, number, number][]): number[][] {
  const out: number[][] = []
  events.forEach((e, i) => {
    if (e.kind !== 'strike' || e.x === undefined || e.y === undefined || !e.id || SCORCH.skip.includes(e.id)) return
    if (!burns.some(([b, from, to]) => b === e.ball && e.second >= from && e.second < to)) return
    out.push([i + 1, e.second, e.x, e.y, e.ball])
  })
  return out
}
export const MARKS = marksOf(EVENTS, BURNS)
// The second the marks are gone at: the first `SCORCH.until` after the fire was lit.
export const CLEAN = firstOf(EVENTS, SCORCH.until, BURNS[0]?.[1] ?? 0)?.second ?? Infinity

// The way the balls went. The page keeps how many balls the machine has and then, for each of the last `TRACK.points` film frames, a row: the step it was taken at and where each ball was (x, y in balls, the height of its foot in balls; `TRACK.gone` for a ball that was not on the table). Called once a step; a new row is taken every `stepHz / TRACK.hz` steps.
export function pinfxStep(track: number[] | undefined, time: number, balls: readonly TrackedBall[]): number[] {
  const each = 1 + balls.length * 3
  const was = track && track[0] === balls.length && (track.length - 1) % each === 0 ? track : [balls.length]
  const step = Math.round(time * stepHz)
  const every = Math.round(stepHz / TRACK.hz)
  if (was.length > 1) {
    const last = was[was.length - each]!
    if (step >= last && step - last < every) return was
  }
  const row: number[] = [step]
  for (const b of balls) {
    if (b.mode === 'none') row.push(TRACK.gone, TRACK.gone, TRACK.gone)
    else row.push(b.x, b.y, b.z)
  }
  return [balls.length, ...was.slice(Math.max(1, was.length - (TRACK.points - 1) * each)), ...row]
}

// Where a ball was `age` seconds before the second `time`, in page pixels with the height of its middle; null when the track does not reach that far back or the ball was not on the table then.
export function wasAt(track: number[], ball: number, time: number, age: number): [number, number, number] | null {
  const each = 1 + track[0]! * 3
  const rows = (track.length - 1) / each
  if (rows < 1 || ball >= track[0]!) return null
  const at = (time - age) * stepHz
  let hi = rows - 1
  while (hi > 0 && track[1 + (hi - 1) * each]! >= at) hi--
  const lo = Math.max(0, hi - 1)
  const s0 = track[1 + lo * each]!
  const s1 = track[1 + hi * each]!
  if (at < s0 - stepHz / TRACK.hz) return null
  const a = 2 + lo * each + ball * 3
  const b = 2 + hi * each + ball * 3
  if (track[a]! === TRACK.gone || track[b]! === TRACK.gone) return null
  const k = s1 > s0 ? Math.max(0, Math.min(1, (at - s0) / (s1 - s0))) : 1
  return [(track[a]! + (track[b]! - track[a]!) * k) * BALL, (track[a + 1]! + (track[b + 1]! - track[a + 1]!) * k) * BALL, (track[a + 2]! + (track[b + 2]! - track[a + 2]!) * k) * BALL + BALL / 2]
}

const clampY = (y: number): number => Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, y))

// The shapes of the effects, added to the page's draw list. `time` is the second of the scene; the fire of a ball is one shape `pinfx.fire.<ball>` at the ball's middle whose `v` is how strongly it burns, the ball's number, the second, how long it has burned, how strongly it only smoulders, then the way the ball came as `TRACK.points` places in page pixels (x, y, height), one for each film frame back from now. A mark is a shape `pinfx.mark.<serial>` on the floor whose `v` is its age, its serial, the ball that left it, a number of chance and how much of it is left (it fades before the scene leaves the table).
// The coins stop while a ball burns: a strike of a burning ball loses its loot.
export function pinfxShapes(out: Shape[], track: number[] | undefined, time: number): void {
  if (!track || track.length < 2 || (BURNS.length === 0 && SMOULDERS.length === 0)) return
  for (const ball of new Set([0, ...BURNS.map((b) => b[0])])) {
    const { level, since } = burning(ball, time)
    const smoulder = ball === 0 && level <= 0 ? smouldering(time) : 0
    if (level <= 0 && smoulder <= 0) continue
    const shape = out.find((s) => s.id === (ball === 0 ? 'ball.clear' : `ball.steel.${ball}`))
    const head: [number, number, number] | null = shape ? [shape.x + shape.w / 2, shape.y + shape.h / 2, shape.z0 + BALL / 2] : wasAt(track, ball, time, 0)
    if (!head) continue
    const v: number[] = [level, ball, time, level > 0 ? since : 9, smoulder]
    let last = head
    for (let j = 0; j < TRACK.points; j++) {
      const p = j === 0 ? head : wasAt(track, ball, time, j / TRACK.hz)
      if (p) last = p
      v.push(last[0], last[1], last[2])
    }
    out.push({ id: `pinfx.fire.${ball}`, part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v })
  }
  let n = 0
  const left = Math.max(0, Math.min(1, (CLEAN - time) / SCORCH.fade))
  for (let i = MARKS.length - 1; i >= 0 && n < SCORCH.marks && left > 0; i--) {
    const m = MARKS[i]!
    const age = time - m[1]!
    if (age < 0) continue
    n++
    const y = clampY(m[3]!)
    const z = floorZ(tierAt(y)) * BALL
    out.push({ id: `pinfx.mark.${m[0]!}`, part: 'table-lights', kind: 'box', x: m[2]! * BALL, y: y * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [age, m[0]!, m[4]!, chance(m[0]!, 7), left] })
  }
  for (const s of out) {
    if (!s.id.startsWith('fx.') || s.id === 'fx.hero' || !s.v || s.v.length < 4 || s.v[2] !== 1) continue
    const at = time - s.v[0]!
    if (BURNS.some(([, from, to]) => at >= from - 2 / stepHz && at < to)) s.v = [s.v[0]!, s.v[1]!, 0, ...s.v.slice(3)]
  }
}
