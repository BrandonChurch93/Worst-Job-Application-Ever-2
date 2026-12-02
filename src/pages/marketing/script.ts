import { config } from '../../config'
import { HANDOFF, type Acting, type Reaction } from '../../cursor/body'
import type { Pointer } from '../../stage/types'
import { AFTER, DRAFT, LEADS, LOOK, LOOKS, MOVE, REST } from './opening'

// The opening of the film on the careers page, every number of it. `total` is the time from the first frame to the press of Apply at the
// bottom, when the button goes down. `line` is how long the narrator's line 1 runs: 22 words at 1.6 words a second. `after` is what the page
// has left after the press, the stage's turn into step 1 inside it. `key` is the moment of the key still, at the top with the arrow by the main button. `ramp` is how long the scroll takes to slow down or to pick up again.
// The page holds at the top until `scrollFrom` and on its way down slows at its five places: for `hold` seconds it goes at the share `slow`
// of its speed between stops. The fifth place is the bottom: the page stands there for its `hold`, which ends with the press.
const BUILT = {
  total: 18,
  key: 2.4,
  line: 13.75,
  after: AFTER,
  ramp: 0.45,
  places: ['salary', 'badge', 'lol', 'ghosting', 'button'] as readonly string[],
  scrollFrom: 3,
  stops: [{ hold: 1.3, slow: 0.12 }, { hold: 1, slow: 0.12 }, { hold: 1, slow: 0.12 }, { hold: 1, slow: 0.12 }, { hold: 1.55, slow: 0 }]
}
export const OPENING = DRAFT ? { ...BUILT, total: DRAFT.total, scrollFrom: DRAFT.scrollFrom, stops: DRAFT.stops, places: DRAFT.stops.length ? ['compare', 'button'] : [] } : BUILT

// The press as the page plays it: the arrow hops onto the button's rim at `hop`, clicks at `click`, and its own run-up and jump end on the cap `lead` later, which is the press.
export const PRESS = { lead: 0.78, hop: 0.37, ready: 0.73, down: 0.15 }
export const PRESS_AT = OPENING.total - PRESS.lead
export const PRESS_FOR = PRESS.down
export const TURN_AT = OPENING.total + OPENING.after - 0.5

export interface Marks {
  start: { x: number; y: number }
  stand: { x: number; y: number }
  // Where the arrow is at each of the five places, and how far down the page is scrolled there, in px of the page.
  stops: { x: number; y: number; scroll: number }[]
  // The way from one place to the next, the first from `stand`: points of the page, each at the share `f` of the way that the scroll has gone.
  routes: { f: number; x: number; y: number }[][]
  perch: { x: number; y: number }
  press: { x: number; y: number }
  // A draft opening alone, in px of the screen: the bow to `rest` through `bend`, its place after each scroll in `sees`, and the point `turn` its one move to the button is drawn through.
  draft?: { bend: Point; rest: Point; sees: Point[]; turn: Point }
}

interface Point { x: number; y: number }

type Ease = 'smooth' | 'line'
interface Key { t: number; x: number; y: number; e?: Ease }

interface Leg { from: number; to: number; t0: number; t1: number; va: number; vb: number }
export interface Plan {
  // The speed between stops, in px of the page a second.
  speed: number
  legs: Leg[]
  holds: { t0: number; t1: number; from: number; to: number }[]
  end: number
}

const G = (u: number): number => u * u * u - (u * u * u * u) / 2

// The scroll over the places: one speed between stops, eased down to each stop's share of it and up again.
export function planOf(scrolls: number[]): Plan {
  const o = OPENING
  const r = OPENING.ramp
  const n = scrolls.length
  if (!n) return { speed: 0, legs: [], holds: [], end: 0 }
  const slow = (k: number): number => (k < 0 || k === n - 1 ? 0 : o.stops[k]!.slow)
  const hold = (k: number): number => (k === n - 1 ? 0 : o.stops[k]!.hold)
  let held = 0
  let crept = 0
  let ramps = 0
  for (let k = 0; k < n; k++) {
    held += hold(k)
    crept += slow(k) * hold(k)
    ramps += ((2 - slow(k - 1) - slow(k)) * r) / 2
  }
  const speed = scrolls[n - 1]! / (OPENING.total - o.stops[n - 1]!.hold - o.scrollFrom - held - ramps + crept)
  const legs: Leg[] = []
  const holds: Plan['holds'] = []
  let t = o.scrollFrom
  let at = 0
  for (let k = 0; k < n; k++) {
    const creep = slow(k) * speed * hold(k)
    const to = scrolls[k]! - creep / 2
    const took = (to - at) / speed + ((2 - slow(k - 1) - slow(k)) * r) / 2
    legs.push({ from: at, to, t0: t, t1: t + took, va: slow(k - 1) * speed, vb: slow(k) * speed })
    t += took
    holds.push({ t0: t, t1: t + hold(k), from: to, to: to + creep })
    t += hold(k)
    at = to + creep
  }
  return { speed, legs, holds, end: scrolls[n - 1]! }
}

function legAt(p: Plan, l: Leg, time: number): number {
  const ra = l.va < p.speed ? OPENING.ramp : 0
  const rb = l.vb < p.speed ? OPENING.ramp : 0
  const all = l.t1 - l.t0
  const t = time - l.t0
  const left = l.t1 - time
  if (all < ra + rb) {
    const u = t / all
    const d = l.to - l.from
    return l.from + (u * u * u - 2 * u * u + u) * l.va * all + (3 * u * u - 2 * u * u * u) * d + (u * u * u - u * u) * l.vb * all
  }
  if (t <= ra) return l.from + l.va * t + (p.speed - l.va) * ra * G(t / ra)
  if (left <= rb) return l.to - l.vb * left - (p.speed - l.vb) * rb * G(left / rb)
  return l.from + l.va * ra + (p.speed - l.va) * ra * 0.5 + p.speed * (t - ra)
}

// How far down the website the film has scrolled, in px, at each moment.
export function scrollAt(p: Plan, time: number): number {
  if (!p.legs.length || time <= p.legs[0]!.t0) return 0
  for (let k = 0; k < p.legs.length; k++) {
    const l = p.legs[k]!
    if (time < l.t1) return legAt(p, l, time)
    const h = p.holds[k]!
    if (time < h.t1) return h.from + ((h.to - h.from) * (time - h.t0)) / (h.t1 - h.t0)
  }
  return p.end
}

function routeAt(route: { f: number; x: number; y: number }[], f: number): { x: number; y: number } {
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1]!
    const b = route[i]!
    if (f > b.f) continue
    const u = (f - a.f) / (b.f - a.f)
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }
  }
  const last = route[route.length - 1]!
  return { x: last.x, y: last.y }
}

// Where the arrow is on the page at each moment: it strolls to the main button, goes down the page with the scroll from place to place, and presses the last button.
export function pageAt(m: Marks, p: Plan, time: number): { x: number; y: number } {
  if (m.draft) return draftAt(m, m.draft, p, time)
  const first = p.legs[0]
  if (first ? time <= first.t0 : time < PRESS_AT - PRESS.hop) return along([{ t: 0, ...m.start }, { t: 0.2, ...m.start }, { t: 1.3, x: m.stand.x - 16, y: m.stand.y, e: 'line' }, { t: 1.45, ...m.stand }], time)
  for (let k = 0; k < p.legs.length; k++) {
    const l = p.legs[k]!
    if (time < l.t1) return routeAt(m.routes[k]!, (legAt(p, l, time) - l.from) / (l.to - l.from))
    if (time < p.holds[k]!.t1) return m.stops[k]!
  }
  const last = m.stops[m.stops.length - 1] ?? m.stand
  return along([{ t: PRESS_AT - PRESS.hop, ...last }, { t: PRESS_AT - PRESS.hop + 0.04, ...m.perch }, { t: PRESS_AT - 0.02, ...m.perch }, { t: PRESS_AT, ...m.press }], time)
}

function draftAt(m: Marks, d: NonNullable<Marks['draft']>, p: Plan, time: number): Point {
  const go = PRESS_AT - MOVE.seconds
  const scroll = scrollAt(p, time)
  const first = p.legs[0]
  const by = Math.min(REST.by, (first ? first.t0 - LEADS.ahead : go) - LEADS.rest)
  let from = d.rest
  let at = bow(m.start, d.bend, d.rest, ease(slow(REST.from, by, time)))
  for (let k = 0; k < p.legs.length; k++) {
    const l = p.legs[k]!
    const to = d.sees[k]!
    if (time < l.t0 - LEADS.ahead) break
    const u = slow(l.t0 - LEADS.ahead, l.t1 + LEADS.after, time)
    at = { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u }
    from = to
  }
  if (time >= go) at = bow(from, d.turn, { x: m.press.x, y: m.press.y - p.end }, slow(go, PRESS_AT, time))
  return { x: at.x, y: at.y + scroll }
}

// The turn of the look the arrow is in at a moment of a draft opening, null outside the looks: the stand runs from its arrival to the moment it sets off, and the last look goes out as it sets off.
export function lookAt(p: Plan, time: number): number | null {
  const first = p.legs[0]
  const off = first ? first.t0 - LEADS.ahead : PRESS_AT - MOVE.seconds
  const by = Math.min(REST.by, off - LEADS.rest)
  for (const l of LOOKS) {
    const start = by + l.from * (off - by)
    const end = l.seconds !== null ? start + l.seconds : off + LOOK.rise
    if (time < start || time >= end) continue
    const hill = (u: number): number => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2)
    const full = LOOK.tip - l.lift - Math.atan2(REST.y - l.y, l.x - REST.x)
    return full * ease(Math.min(1, (time - start) / LOOK.rise)) * ease(Math.min(1, (end - time) / LOOK.rise)) + LOOK.past * hill((time - start - LOOK.rise / 2) / LOOK.settle) + l.nod * hill((time - start - l.at) / LOOK.nodFor)
  }
  return null
}

const slow = (t0: number, t1: number, time: number): number => ease(Math.min(1, Math.max(0, (time - t0) / (t1 - t0))))
const bow = (a: Point, c: Point, b: Point, u: number): Point => ({
  x: (1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * c.x + u * u * b.x,
  y: (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * c.y + u * u * b.y
})

// The arrow comes back with the page. It is let down from the height of the hand-off from `from` to `down`, a little before the page
// lies flat at `lands`, the stage's half turn; `flat` is when it goes flat (`duck`), a moment before it touches. It gets up, stands, then
// takes half a step of `step` px aside, off the line above Apply for a Job, and stays leant from `lean` on.
// This path is the film's alone (a visitor's arrow is the visitor's). The film ends on this page, on the lean: the walk to the opening place starts at `walk`,
// which is never sooner than the film's last unit has left once its last beat begins, and the page is entered after that beat begins. So the walk is not in the film.
const lastUnit = config.film.units[config.film.units.length - 1]!
const lastBeat = config.film.beats.filter((b) => b.unit === lastUnit.id).reduce((a, b) => (b.from > a.from ? b : a))
export const LANDING = { lands: 0.5, from: 0.04, down: 0.25, flat: 0.22, lean: 1.24, step: 46, walk: Math.max(2.4, lastUnit.seconds - lastBeat.from) }

export function rejectedPath(m: Marks): Key[] {
  const leant = { x: HANDOFF.x - LANDING.step, y: HANDOFF.y }
  return [{ t: 0, x: HANDOFF.x, y: HANDOFF.y }, { t: LANDING.lean - 0.14, x: HANDOFF.x, y: HANDOFF.y }, { t: LANDING.lean + 0.02, ...leant, e: 'line' }, { t: LANDING.walk, ...leant }, { t: LANDING.walk + 0.85, ...m.stand }]
}

const ease = (u: number): number => u * u * (3 - 2 * u)

export function along(keys: Key[], time: number): { x: number; y: number } {
  const first = keys[0]!
  if (time <= first.t) return { x: first.x, y: first.y }
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!
    const b = keys[i]!
    if (time > b.t) continue
    const t = (time - a.t) / (b.t - a.t)
    const u = b.e === 'line' ? t : ease(t)
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }
  }
  const last = keys[keys.length - 1]!
  return { x: last.x, y: last.y }
}

// Where the arrow is on the screen; the stage adds how far the page has scrolled.
export function pointerAt(m: Marks, p: Plan, time: number, rejected: boolean): Pointer {
  if (rejected) return { ...along(rejectedPath(m), time), down: false }
  const at = pageAt(m, p, time)
  return { x: at.x, y: at.y - scrollAt(p, time), down: time >= PRESS_AT && time < PRESS_AT + PRESS_FOR }
}

export interface Cue { at: number; act?: Acting; react?: Reaction }

const HOPS: Cue[] = [{ at: PRESS_AT - PRESS.ready, react: 'anticipate' }, { at: PRESS_AT - PRESS.hop, react: 'jump' }]
export const CUES: Cue[] = [{ at: 0, act: 'confident' }, ...(DRAFT ? [] : HOPS), { at: TURN_AT + 0.16, act: 'shocked', react: 'startle' }]

export const REJECTED_CUES: Cue[] = [{ at: 0, act: 'exhausted' }, { at: LANDING.flat, react: 'duck' }, { at: LANDING.lean, react: 'recoil' }]
