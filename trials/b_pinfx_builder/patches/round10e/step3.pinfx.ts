// The effects of the pinball scene, in the film alone: what the page hands the table's lights so they can draw the burning ball and what goes with it.
// Everything hangs on the kinds and ids of the scene's events (`film-events.json`, written from a run of the scene), never on a frame number: when a route or a time moves and the list is written again, the effects move with it.
import type { Shape } from '../../stage/types'
import { stepHz } from '../../config'
import { APRON_Y, BALL, floorZ, table, tierAt, TIER_Y, W } from '../../table/layout'
import { BLACKOUT, CALM, chance, CHAR, COMET, CUP, FIRE, RIDE, SCORCH, SMOULDER, STEAM, STORM, TOWN, TRACK, TRAIL, WARM, WORKS } from '../../table/pinfx'
import list from './film-events.json'
import { CUPS as CUPS_HOP } from './storm'
import { sceneOf } from './clock'
import { rateAt } from './tempo'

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
    // A steel ball's fire is out the moment the ball is gone: its burst takes its place, and no flame stands on where it was.
    const die = b === burns[0]?.[0] ? FIRE.die : 0
    if (b !== ball || t < from || t >= to + die) continue
    const up = Math.min(1, (t - from) / FIRE.rise)
    const down = t <= to ? 1 : Math.max(0, 1 - (t - to) / die)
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

const clampY = (y: number): number => Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, y))

// The way the balls went. The page keeps how many balls the machine has, how many points the scorched trail has, those points (second, x, y in balls, ball: one every `TRAIL.gap` a burning ball rolls on its tier's floor) and then, for each of the last `TRACK.points` film frames, a row: the step it was taken at and where each ball was (x, y in balls, the height of its foot in balls; `TRACK.gone` for a ball that was not on the table). Called once a step; a new row is taken every `stepHz / TRACK.hz` steps.
export function pinfxStep(track: number[] | undefined, time: number, balls: readonly TrackedBall[]): number[] {
  const each = 1 + balls.length * 3
  const was = track && track[0] === balls.length && (track.length - 2 - track[1]! * 4) % each === 0 ? track : [balls.length, 0]
  const from = 2 + was[1]! * 4
  const step = Math.round(time * stepHz)
  const every = Math.round(stepHz / TRACK.hz)
  if (was.length > from) {
    const last = was[was.length - each]!
    if (step >= last && step - last < every) return was
  }
  const row: number[] = [step]
  const trail = was.slice(2, from)
  balls.forEach((b, i) => {
    if (b.mode === 'none') {
      row.push(TRACK.gone, TRACK.gone, TRACK.gone)
      return
    }
    row.push(b.x, b.y, b.z)
    if (burning(i, time).level <= 0 || Math.abs(b.z - floorZ(tierAt(clampY(b.y)))) > TRAIL.near) return
    for (let j = trail.length - 4; j >= 0; j -= 4) {
      if (trail[j + 3] !== i) continue
      if (Math.hypot(trail[j + 1]! - b.x, trail[j + 2]! - b.y) < TRAIL.gap) return
      break
    }
    trail.push(time, b.x, b.y, i)
  })
  const kept = trail.slice(Math.max(0, trail.length - TRAIL.points * 4))
  return [balls.length, kept.length / 4, ...kept, ...was.slice(Math.max(from, was.length - (TRACK.points - 1) * each)), ...row]
}

// Where a ball was `age` seconds before the second `time`, in page pixels with the height of its middle; null when the track does not reach that far back or the ball was not on the table then.
export function wasAt(track: number[], ball: number, time: number, age: number): [number, number, number] | null {
  const each = 1 + track[0]! * 3
  const from = 2 + track[1]! * 4
  const rows = (track.length - from) / each
  if (rows < 1 || ball >= track[0]!) return null
  const at = (time - age) * stepHz
  let hi = rows - 1
  while (hi > 0 && track[from + (hi - 1) * each]! >= at) hi--
  const lo = Math.max(0, hi - 1)
  const s0 = track[from + lo * each]!
  const s1 = track[from + hi * each]!
  if (at < s0 - stepHz / TRACK.hz) return null
  const a = from + 1 + lo * each + ball * 3
  const b = from + 1 + hi * each + ball * 3
  if (track[a]! === TRACK.gone || track[b]! === TRACK.gone) return null
  const k = s1 > s0 ? Math.max(0, Math.min(1, (at - s0) / (s1 - s0))) : 1
  return [(track[a]! + (track[b]! - track[a]!) * k) * BALL, (track[a + 1]! + (track[b + 1]! - track[a + 1]!) * k) * BALL, (track[a + 2]! + (track[b + 2]! - track[a + 2]!) * k) * BALL + BALL / 2]
}

// The blackouts, read off the events: `[from, to, x, y in balls, serial]`.
export function darksOf(events: SceneEvent[]): number[][] {
  const out: number[][] = []
  for (const span of BLACKOUT.spans) {
    const all = events.filter((e) => e.kind === span.kind)
    for (const e of span.nth > 0 ? all.slice(span.nth - 1, span.nth) : all) out.push([e.second, e.second + span.seconds, e.x ?? W / 2, e.y ?? TIER_Y[2]!, events.indexOf(e) + 1])
  }
  return out.sort((a, b) => a[0]! - b[0]!)
}
// The blackouts of the film: a span that ends `on` an event is moved to the one nearest its end, and each carries how long the wave of its lamps coming back takes: `[from, to, x, y, serial, wave]`.
function snapped(darks: number[][], events: SceneEvent[]): number[][] {
  return darks.map((d) => {
    const span = BLACKOUT.spans.find((s) => events[d[4]! - 1]?.kind === s.kind)
    if (!span) return d
    let to = d[1]!
    if (span.on) {
      let best = BLACKOUT.within
      for (const e of events) if (e.kind === span.on && Math.abs(e.second - d[1]!) < best) { best = Math.abs(e.second - d[1]!); to = e.second }
    }
    return [d[0]!, to, d[2]!, d[3]!, d[4]!, span.wave]
  })
}
export const DARKS = snapped(darksOf(EVENTS), EVENTS)
// The town on fire: `[from, to, model]` for each building of `TOWN.on` that a burning ball strikes, or passes through by an event kind of `TOWN.pass` (the rail carries no strikes after the kick); `to` is when the gust that puts all out reaches it.
export function townOf(events: SceneEvent[], burns: [number, number, number][]): number[][] {
  const out: number[][] = []
  TOWN.on.forEach((id) => {
    const m = table.models.findIndex((x) => x.id === id)
    if (m < 0) return
    const pass = TOWN.pass[id] ?? []
    const first = events.find((e) => ((e.kind === 'strike' && e.id !== undefined && (e.id === id || e.id.startsWith(`${id}.`))) || pass.includes(e.kind)) && burns.some(([b, from, to]) => b === e.ball && e.second >= from && e.second < to))
    if (!first) return
    const end = events.find((e) => e.kind === TOWN.out && e.second > first.second)
    const box = table.models[m]!.box
    const far = end && end.x !== undefined && end.y !== undefined ? Math.hypot(end.x - box[0] - box[2] / 2, end.y - box[1] - box[3] / 2) : 0
    out.push([first.second, end ? end.second + far / TOWN.gust : Infinity, m])
  })
  return out
}
export const TOWNS = townOf(EVENTS, BURNS)
const STRIKES = EVENTS.filter((e) => e.kind === 'strike' && e.x !== undefined && e.y !== undefined)

// How the lamps stand at the second `t`, `along` of the way down a tier (0 at its top, 1 at its foot): their level (0 out, 1 on) and the flash they slam back with.
export function lampsAt(t: number, along: number, darks: number[][] = DARKS): [number, number] {
  for (const [from, to, , , , wave] of darks) {
    if (t < from! || t >= to! + (wave ?? BLACKOUT.wave) + BLACKOUT.back) continue
    if (t < from! + BLACKOUT.snap) return [1 - (t - from!) / BLACKOUT.snap, 0]
    const back = to! + (wave ?? BLACKOUT.wave) * Math.floor(Math.max(0, Math.min(0.999, along)) * BLACKOUT.steps) / BLACKOUT.steps
    if (t < back) return [0, 0]
    return [1, BLACKOUT.over * Math.max(0, 1 - (t - back) / BLACKOUT.back)]
  }
  return [1, 0]
}
// How dark the table is at `t`, 0 to 1: for the effects that only show in the dark.
export const darkAt = (t: number, darks: number[][] = DARKS): number => 1 - (lampsAt(t, 0, darks)[0] + lampsAt(t, 0.5, darks)[0] + lampsAt(t, 0.99, darks)[0]) / 3

// The reply-all storm: `[from, to, x, y in balls]`, or null when the events have none.
export function stormOf(events: SceneEvent[]): number[] | null {
  const lit = firstOf(events, FIRE.light)?.second ?? Infinity
  const starts = events.filter((e) => STORM.from.includes(e.kind) && e.second < lit)
  if (starts.length === 0) return null
  const from = Math.min(...starts.map((e) => e.second))
  const place = starts.find((e) => e.kind === STORM.from[0]) ?? starts[0]!
  const ends = events.filter((e) => e.kind === STORM.to && e.second > from && e.second < lit).map((e) => e.second)
  return [from, Math.max(from + STORM.least, ...ends), place.x ?? W / 2, place.y ?? TIER_Y[1]!]
}
export const STORMED = stormOf(EVENTS)

const CUPS = table.bumpers.filter((b) => b.id.startsWith(STORM.cups))
// The bolts of the storm: `[second, from cup, to cup, serial]`. One every `STORM.every` seconds between two cups, and one at every strike on a cup, from that cup.
export function boltsOf(events: SceneEvent[], storm: number[] | null, cups = CUPS.length): number[][] {
  if (!storm || cups < 2) return []
  const out: number[][] = []
  let n = 0
  for (let t = storm[0]!; t < storm[1]!; t += STORM.every) {
    const a = Math.floor(chance(n, 41) * cups)
    out.push([t + (chance(n, 43) - 0.5) * STORM.every * 0.6, a, (a + 1 + Math.floor(chance(n, 42) * (cups - 1))) % cups, n++])
  }
  let last = -Infinity
  for (const e of events) {
    if (e.kind !== 'strike' || !e.id || !e.id.startsWith(STORM.cups) || e.second < storm[0]! || e.second >= storm[1]!) continue
    const a = CUPS.findIndex((c) => c.id === e.id)
    if (a < 0) continue
    // Not a bolt for every hit of a ball that rattles between two cups: the bolts would lie over one another and hide the cups.
    if (e.second - last < STORM.apart) continue
    last = e.second
    out.push([e.second, a, (a + 1 + Math.floor(chance(n, 42) * (cups - 1))) % cups, n++])
  }
  return out
}
export const BOLTS = boltsOf(EVENTS, STORMED)

// The cups that answer a hit in the storm: `[second, cup, away from the ball x, y, how hard, serial]`, one for every strike on a cup from the storm's start until the first event `CUP.until` after it.
export function cupsOf(events: SceneEvent[], storm: number[] | null): number[][] {
  if (!storm) return []
  const until = events.find((e) => e.kind === CUP.until && e.second > storm[0]!)?.second ?? storm[1]!
  const out: number[][] = []
  for (const e of events) {
    if (e.kind !== 'strike' || !e.id || !e.id.startsWith(STORM.cups) || e.second < storm[0]! || e.second > until || e.x === undefined || e.y === undefined) continue
    const a = CUPS.findIndex((c) => c.id === e.id)
    if (a < 0) continue
    const dx = CUPS[a]!.c[0] - e.x
    const dy = CUPS[a]!.c[1] - e.y
    const d = Math.hypot(dx, dy) || 1
    out.push([e.second, a, dx / d, dy / d, e.hard ?? 1, out.length])
  }
  return out
}
export const CUPPED = cupsOf(EVENTS, STORMED)

// The fireworks: `[second, x, y in balls, tier, serial, colour, of a ball (1) or over the roofs (0)]`. Over the roofs at every `WORKS.tenth` strike after the event `WORKS.from`, `WORKS.most` at most; and where a burning steel ball goes.
export function worksOf(events: SceneEvent[], burns: [number, number, number][]): number[][] {
  const lit = firstOf(events, FIRE.light)?.second
  if (lit === undefined) return []
  const out: number[][] = []
  let strikes = 0
  let n = 0
  let roofs = 0
  const from = firstOf(events, WORKS.from, lit)?.second ?? Infinity
  for (const e of events) {
    if (e.second < lit) continue
    if (e.kind === 'strike' && e.second >= from && ++strikes % WORKS.tenth === 0 && roofs < WORKS.most) {
      roofs++
      const tier = e.tier ?? tierAt(clampY(e.y ?? TIER_Y[2]!))
      const top = TIER_Y[tier]!
      const deep = (tier < 2 ? TIER_Y[tier + 1]! : APRON_Y) - top
      out.push([e.second, W * (0.15 + 0.7 * chance(n, 51)), top + deep * (0.1 + 0.45 * chance(n, 52)), tier, n, Math.floor(chance(n, 53) * WORKS.colours.length), 0])
      n++
    }
    if (e.kind === WORKS.gone && e.ball > 0 && e.x !== undefined && e.y !== undefined && burns.some(([b, from, to]) => b === e.ball && e.second > from && e.second <= to + 0.001)) {
      out.push([e.second, e.x, e.y, e.tier ?? tierAt(clampY(e.y)), n, n % 2, 1])
      n++
    }
  }
  return out
}
export const WORKED = worksOf(EVENTS, BURNS)
const COMET_AT = firstOf(EVENTS, COMET.at, BURNS[0]?.[1] ?? Infinity)?.second ?? Infinity
const STEAMS = EVENTS.filter((e) => e.kind === STEAM.at)
// How much the clear ball's fire is taken down as it comes to a stand: 0 to 1 over `CALM.before` film frames, ending `CALM.full` frames ahead of each event `CALM.at`, held `CALM.hold` frames after it.
const CALMS = EVENTS.filter((e) => e.kind === CALM.at).map((e) => e.second)
export const calmAt = (time: number): number => CALMS.reduce((most, c) => Math.max(most, time > c + CALM.hold / 60 ? 0 : Math.max(0, Math.min(1, 1 - (c - CALM.full / 60 - time) / (CALM.before / 60)))), 0)
// How much the glass of the clear ball is kept clear of the effects at a stand: 1 from `CALM.glass[0]` film frames before each event `CALM.at` to `CALM.glass[1]` frames after it, eased over `CALM.glass[2]` frames outside both ends.
export const glassAt = (time: number): number => CALMS.reduce((most, c) => Math.max(most, Math.max(0, Math.min(1, 1 - Math.max(c - CALM.glass[0]! / 60 - time, time - c - CALM.glass[1]! / 60) / (CALM.glass[2]! / 60)))), 0)
// How much the clear ball's fire is one body of flame on the wire: 1 from each event `RIDE.from` of the clear ball to the next event `RIDE.to` after it, eased in and out over `RIDE.ease` seconds.
const RIDES = EVENTS.filter((e) => e.kind === RIDE.from && e.ball === 0).map((e) => [e.second, EVENTS.find((x) => x.kind === RIDE.to && x.ball === 0 && x.second > e.second)?.second ?? e.second]).map((r) => [r[0]!, r[1]! > r[0]! ? r[1]! + RIDE.after : r[1]!, r[1]!])
export const rideAt = (time: number): number => RIDES.reduce((most, r) => Math.max(most, Math.max(0, Math.min(1, (time - r[0]!) / RIDE.ease, (r[1]! - time) / RIDE.ease))), 0)
// How much of that is on the ramp itself: 1 from the event `RIDE.from` to the event `RIDE.to`, thinning over the last `RIDE.close` seconds before it.
export const rampAt = (time: number): number => RIDES.reduce((most, r) => Math.max(most, Math.max(0, Math.min(1, (time - r[0]!) / RIDE.ease, (r[2]! - time) / RIDE.close))), 0)
// How much the clear ball is on its run down the garage's coils: 1 from each event `FIRE.coilFrom` of the clear ball to the next event `FIRE.coilTo` after it, eased over `FIRE.coilEase` seconds inside both ends.
const COILS = EVENTS.filter((e) => e.kind === FIRE.coilFrom && e.ball === 0).map((e) => [e.second, EVENTS.find((x) => x.kind === FIRE.coilTo && x.second > e.second)?.second ?? e.second])
// How fast the film shows the scene at this second, as a share of the scene's own speed (1 where the film does not slow it), eased over `RIDE.slowEase` film frames of the scene to each side, so the fire's length follows the speed the ball is seen to go at and never jumps.
export const rateNear = (time: number): number => { let sum = 0; for (let k = -RIDE.slowEase; k <= RIDE.slowEase; k++) sum += rateAt(sceneOf(Math.max(0, time + k / 60))); return sum / (2 * RIDE.slowEase + 1) }
// For the one fire of the slow run: the number of the film frame (the same for every sample of a frame, since each slow stretch begins where a film frame begins) and the eased rate of each of the last film frames, the nearest first: as many as the fire's way is turned over (`RIDE.slowBody.past`) and its embers live (`RIDE.slowBody.shed`).
export const slowPast = (time: number): number[] => {
  const out = [Math.floor(time * 60 / rateAt(sceneOf(Math.max(0, time))) + 1e-4)]
  let t = time
  const most = RIDE.slowBody.past + RIDE.slowBody.shed[2]!
  // Whether the film is slowed on each film frame: `near` frames ahead of this one (index 0 the furthest ahead), this one, and the frames behind it.
  const slow: boolean[] = []
  let a = time
  for (let j = 0; j < RIDE.slowBody.near; j++) {
    a += rateAt(sceneOf(Math.max(0, a))) / 60
    slow.unshift(rateNear(a) < 0.999)
  }
  slow.push(rateNear(time) < 0.999)
  for (let j = 0; j < most + RIDE.slowBody.near; j++) {
    t -= rateAt(sceneOf(Math.max(0, t - 1e-6))) / 60
    const r = rateNear(t)
    if (j < most) out.push(r)
    slow.push(r < 0.999)
  }
  // And for this film frame and each of those behind it: how many film frames it lies inside its slow stretch, counted from the nearer end of the stretch (1 on its first and on its last frame, `near` at most, 0 at full pace). The change between the streak and the body goes by this count, so it takes the same number of film frames whatever the rates are.
  for (let j = 0; j <= most; j++) {
    const at = RIDE.slowBody.near + j
    let into = 0
    while (into < RIDE.slowBody.near && slow[at + into]) into++
    let left = 0
    while (left < RIDE.slowBody.near && at - left >= 0 && slow[at - left]) left++
    out.push(Math.min(into, left))
  }
  // And last: how far this moment lies into its film frame (0 where the frame begins, under 1), so that what is to be the same through all the samples of a film frame can be found from the frame's beginning.
  const at = time * 60 / rateAt(sceneOf(Math.max(0, time))) + 1e-4
  out.push(at - Math.floor(at))
  return out
}
export const coilAt = (time: number): number => COILS.reduce((most, r) => Math.max(most, Math.max(0, Math.min(1, (time - r[0]!) / FIRE.coilEase, (r[1]! - time) / FIRE.coilEase))), 0)

const mark = (id: string, x: number, y: number, z: number, v: number[]): Shape => ({ id, part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z * BALL, z1: z * BALL, tone: 'light', v })
const floorAt = (y: number): number => floorZ(tierAt(clampY(y)))

// The shapes of the beats, and the lamps put out: called at the end of `pinfxShapes`.
function beats(out: Shape[], time: number): void {
  // The lamps. A blackout takes the general light, the signs and the lamps of every tier; the wave of their coming back runs down each tier.
  if (DARKS.some(([from, to]) => time >= from! && time < to! + BLACKOUT.wave + BLACKOUT.back)) {
    for (const s of out) {
      if (s.part !== 'table-lights' || !s.v || s.v.length === 0) continue
      if (s.kind === 'anchor') {
        const [level, flash] = lampsAt(time, 0.5)
        const whole = (lampsAt(time, 0)[0] + level + lampsAt(time, 0.99)[0]) / 3
        s.v = s.v.map((v, i) => (i === 1 ? v : i === 2 ? Math.max(v * whole, flash) : v * whole))
      } else if (s.id.startsWith('lamp.') || s.id.startsWith('insert.')) {
        const y = (s.y + s.h / 2) / BALL
        const k = tierAt(clampY(y))
        const [level, flash] = lampsAt(time, (y - TIER_Y[k]!) / ((k < 2 ? TIER_Y[k + 1]! : APRON_Y) - TIER_Y[k]!))
        // A lamp a ball has just struck stays lit in the dark.
        const x = (s.x + s.w / 2) / BALL
        let struck = 0
        for (const e of STRIKES) {
          const age = time - e.second
          if (age >= 0 && age < BLACKOUT.struck && Math.hypot(e.x! - x, e.y! - y) < BLACKOUT.near) struck = Math.max(struck, 1 - age / BLACKOUT.struck)
        }
        s.v = [Math.min(1, s.v[0]! * Math.max(level, struck) + flash), ...s.v.slice(1)]
      }
    }
    out.push(mark('pinfx.dark', 0, TIER_Y[0]!, 0, [darkAt(time)]))
  }
  const calm = calmAt(time)
  const glass = glassAt(time)
  if (calm > 0 || glass > 0) out.push(mark('pinfx.calm', 0, TIER_Y[0]!, 0, [calm, glass]))
  const ride = rideAt(time)
  const coil = coilAt(time)
  if (ride > 0 || coil > 0) out.push(mark('pinfx.ride', 0, TIER_Y[0]!, 0, [ride, rampAt(time), coil, rateNear(time), ...slowPast(time)]))
  for (const d of DARKS) {
    const age = time - d[0]!
    if (age >= 0 && age < BLACKOUT.sparkLife * 1.5) out.push(mark(`pinfx.sparks.${d[4]!}`, d[2]!, clampY(d[3]!), floorAt(d[3]!), [age, d[4]!]))
  }
  STEAMS.forEach((e, i) => {
    const age = time - e.second
    if (age < 0 || age >= STEAM.seconds || e.x === undefined || e.y === undefined) return
    // The fire blows it away: from the first event `clear` after it the steam thins to `left` of itself within `clearSeconds`.
    const blown = EVENTS.find((x) => x.kind === STEAM.clear && x.second >= e.second)
    const thin = blown && time > blown.second ? Math.max(STEAM.left, 1 - (time - blown.second) / STEAM.clearSeconds) : 1
    out.push(mark(`pinfx.steam.${i}`, e.x, clampY(e.y), floorAt(e.y), [age, i, thin]))
  })
  if (STORMED) {
    const [from, to, x, y] = STORMED as [number, number, number, number]
    const age = time - from
    const left = Math.max(0, Math.min(1, (to + STORM.settle + STORM.fade - time) / STORM.fade))
    if (age >= 0 && left > 0) out.push(mark('pinfx.paper', x, clampY(y), floorAt(y), [age, left, to - from]))
    for (const b of BOLTS) {
      const since = time - b[0]!
      if (since < 0 || since >= STORM.bolt) continue
      const p = CUPS[b[1]!]!
      const q = CUPS[b[2]!]!
      out.push(mark(`pinfx.bolt.${b[3]!}`, p.c[0], p.c[1], floorZ(p.tier), [since / STORM.bolt, b[3]!, time, q.c[0] * BALL, q.c[1] * BALL, floorZ(q.tier) * BALL, b[3]! % STORM.over === 0 ? 1 : 0]))
    }
    for (const c of CUPPED) {
      const age = time - c[0]!
      if (age < 0 || age >= CUP.life) continue
      const cup = CUPS[c[1]!]!
      out.push(mark(`pinfx.cup.${c[5]!}`, cup.c[0], cup.c[1], floorZ(cup.tier), [age, c[5]!, c[2]!, c[3]!, c[4]!, cup.r, CUPS_HOP.hop, CUPS_HOP.up]))
    }
  }
  for (const [from, to, m] of TOWNS) {
    if (time < from! || time >= to! + TOWN.die) continue
    const level = Math.min(1, (time - from!) / TOWN.rise) * (time <= to! ? 1 : Math.max(0, 1 - (time - to!) / TOWN.die))
    const model = table.models[m!]!
    const [x, y, w, h] = model.box
    out.push({ id: `pinfx.roof.${m!}`, part: 'table-lights', kind: 'box', x: (x + w / 2) * BALL, y: (y + h / 2) * BALL, w: 0, h: 0, z0: (floorZ(model.tier) + (model.base ?? 0) + model.h) * BALL, z1: 0, tone: 'light', v: [level, m!, time, time - from!, w * BALL, h * BALL, Math.min(TOWN.most, model.h * TOWN.tall) * BALL, model.round ? 1 : 0, time > to! ? 1 : 0, 1 + CHAR.on.indexOf(model.id)] })
  }
  for (const w of WORKED) {
    // An event's second is written to a thousandth: the step it happened in may lie that half thousandth before it, and the burst of a ball starts in that step, not one step late.
    // A ball's burst is bright for whole film frames: its clock starts `WORKS.lead` of a film frame before the film frame nearest the event, so every moment of one frame's shutter is in the same frame of the burst and it never lies half in a third frame.
    const age = time - (w[6] ? Math.round(w[0]! * 60) / 60 - WORKS.lead / 60 : w[0]!)
    if (age < 0 || age >= WORKS.climb * (w[6] ? 0 : 1) + WORKS.seconds) continue
    out.push(mark(`pinfx.works.${w[4]!}`, w[1]!, clampY(w[2]!), floorZ(w[3]!), [age, w[4]!, w[5]!, w[6]!]))
  }
}

// The shapes of the effects, added to the page's draw list. `time` is the second of the scene; the fire of a ball is one shape `pinfx.fire.<ball>` at the ball's middle whose `v` is how strongly it burns, the ball's number, the second, how long it has burned, how strongly it only smoulders, then the way the ball came as `TRACK.points` places in page pixels (x, y, height), one for each film frame back from now. A mark is a shape `pinfx.mark.<serial>` on the floor whose `v` is its age, its serial, the ball that left it, a number of chance and how much of it is left (it fades before the scene leaves the table).
// The coins stop while a ball burns: a strike of a burning ball loses its loot.
export function pinfxShapes(out: Shape[], track: number[] | undefined, time: number): void {
  if (!track || track.length < 3) return
  const coal = BLACKOUT.coal * darkAt(time)
  for (const ball of new Set([0, ...BURNS.map((b) => b[0])])) {
    const { level, since } = burning(ball, time)
    const smoulder = ball === 0 && level <= 0 ? Math.max(smouldering(time), coal) : 0
    if (level <= 0 && smoulder <= 0) continue
    const shape = out.find((s) => s.id === (ball === 0 ? 'ball.clear' : `ball.steel.${ball}`))
    const head: [number, number, number] | null = shape ? [shape.x + shape.w / 2, shape.y + shape.h / 2, shape.z0 + BALL / 2] : wasAt(track, ball, time, 0)
    if (!head) continue
    const v: number[] = [level, ball, time, level > 0 ? since : 9, level > 0 ? (ball === 0 ? Math.max(0, Math.min(1, (time - COMET_AT) / COMET.rise)) : 0) : smoulder]
    let last = head
    for (let j = 0; j < TRACK.points; j++) {
      const p = j === 0 ? head : wasAt(track, ball, time, j / TRACK.hz)
      if (p) last = p
      v.push(last[0], last[1], last[2])
    }
    out.push({ id: `pinfx.fire.${ball}`, part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v })
    // The fire's light on its own ball: where the fire lies as seen from the ball's middle, and how strong (see WARM). The ball's own file draws it.
    if (ball === 0 && level > 0) {
      const p = wasAt(track, 0, time, WARM.back / TRACK.hz) ?? head
      const went = Math.hypot(p[0] - head[0], p[1] - head[1], p[2] - head[2])
      const moving = Math.min(1, went / BALL / (WARM.back / TRACK.hz) / WARM.moves)
      const dx = went > 0 ? ((p[0] - head[0]) / went) * moving : 0
      const dy = went > 0 ? ((p[1] - head[1]) / went) * moving : 0
      const dz = (went > 0 ? ((p[2] - head[2]) / went) * moving : 0) + WARM.up * moving + (1 - moving)
      const dl = Math.hypot(dx, dy, dz) || 1
      // In the frames of a steel ball's burst close by, the light on the glass comes from the burst.
      let lit: number[] | null = null
      for (const w of WORKED) {
        if (!w[6]) continue
        const age = time - Math.round(w[0]! * 60) / 60 + WORKS.lead / 60
        if (age < 0 || age * 60 >= WORKS.burst[0]!) continue
        const wx = w[1]! * BALL - head[0]
        const wy = clampY(w[2]!) * BALL - head[1]
        const wz = (floorZ(w[3]!) + 0.5) * BALL - head[2]
        const far = Math.hypot(wx, wy, wz)
        if (far > WARM.burst * BALL || far < 1) continue
        lit = [wx / far, wy / far, wz / far]
      }
      // At the stand the fire stands on the upper rim of the ball as the lens sees it: the light comes from the top of the ball in the picture, in the frames of a burst too.
      const stands = glassAt(time)
      const hero = stands > 0 ? out.find((s) => s.id === 'fx.hero') : undefined
      let top: number[] | null = null
      if (hero && hero.v && hero.v.length >= 3) {
        const hx = hero.v[0]! - hero.x
        const hy = hero.v[1]! - hero.y
        const hz = hero.v[2]! - hero.z0
        const hh = hx * hx + hy * hy + hz * hz || 1
        const px = -hx * hz / hh
        const py = -hy * hz / hh
        const pz = 1 - hz * hz / hh
        const pl = Math.hypot(px, py, pz) || 1
        top = [px / pl, py / pl, pz / pl]
        lit = null
      }
      const strength = lit ? Math.min(1, level) : Math.max(0, Math.min(1, level * (WARM.level + (WARM.ride - WARM.level) * rideAt(time) + (WARM.comet - WARM.level) * v[4]!) * (1 - (1 - WARM.stand) * calmAt(time))))
      out.push({ id: 'pinfx.warm', part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v: [strength, lit ? lit[0]! : top ? dx / dl + (top[0]! - dx / dl) * stands : dx / dl, lit ? lit[1]! : top ? dy / dl + (top[1]! - dy / dl) * stands : dy / dl, lit ? lit[2]! : top ? dz / dl + (top[2]! - dz / dl) * stands : dz / dl, WARM.colour[0]!, WARM.colour[1]!, WARM.colour[2]!, 1 + WARM.flick * Math.sin(time * FIRE.flickerHz * 6.283 + Math.sin(time * 7.3) * 2.4), ...WARM.lamp.map((c, k) => c + (WARM.coil[k]! - c) * coilAt(time))] })
    }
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
  // The scorched trail: one shape, `v` = how much of it is left, how many points, then for each its age, x, y and floor height in page pixels, its ball and how much of it is left.
  const points = track[1]!
  if (points > 0 && left > 0) {
    const v: number[] = [left, 0]
    for (let j = 0; j < points; j++) {
      const at = 2 + j * 4
      const age = time - track[at]!
      if (age < 0) continue
      v.push(age, track[at + 1]! * BALL, track[at + 2]! * BALL, floorZ(tierAt(clampY(track[at + 2]!))) * BALL, track[at + 3]!, points >= TRAIL.points ? Math.min(1, (j + 1) / TRAIL.thin) : 1)
    }
    v[1] = (v.length - 2) / 6
    if (v[1] > 0) out.push({ id: 'pinfx.trail', part: 'table-lights', kind: 'box', x: v[3]!, y: v[4]!, w: 0, h: 0, z0: v[5]!, z1: v[5]!, tone: 'light', v })
  }
  if (time < CLEAN) beats(out, time)
  for (const s of out) {
    if (!s.id.startsWith('fx.') || s.id === 'fx.hero' || !s.v || s.v.length < 4 || s.v[2] !== 1) continue
    const at = time - s.v[0]!
    if (BURNS.some(([, from, to]) => at >= from - 2 / stepHz && at < to)) s.v = [s.v[0]!, s.v[1]!, 0, ...s.v.slice(3)]
  }
}
