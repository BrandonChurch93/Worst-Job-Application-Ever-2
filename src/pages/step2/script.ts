import { HANDOFF, type Acting, type Reaction } from '../../cursor/body'
import type { Pointer } from '../../stage/types'
import { CRANK, DIAL, FH, FW, FX, rowY, scaleOf, SLOT, SW } from './layout'

interface P { x: number; y: number }
interface Seg { from: number; to: number; at: (u: number) => P }

const ease = (u: number): number => u * u * (3 - 2 * u)
const line = (from: number, to: number, a: P, b: P): Seg => ({ from, to, at: (u) => ({ x: a.x + (b.x - a.x) * ease(u), y: a.y + (b.y - a.y) * ease(u) }) })
const bend = (from: number, to: number, a: P, c: P, b: P): Seg => ({ from, to, at: (u) => { const e = ease(u); const f = 1 - e; return { x: f * f * a.x + 2 * f * e * c.x + e * e * b.x, y: f * f * a.y + 2 * f * e * c.y + e * e * b.y } } })
const arc = (from: number, to: number, c: P, r: number, a0: number, a1: number, shape: (u: number) => number = ease): Seg => ({ from, to, at: (u) => ({ x: c.x + r * Math.cos(a0 + (a1 - a0) * shape(u)), y: c.y + r * Math.sin(a0 + (a1 - a0) * shape(u)) }) })

const strides = (from: number, to: number, a: P, b: P, n: number, rest: number): Seg[] =>
  Array.from({ length: n }, (_, i) => {
    const at = (k: number): P => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n })
    const t0 = from + ((to - from) * i) / n
    const t1 = from + ((to - from) * (i + 1)) / n
    return [line(t0, t1 - rest, at(i), at(i + 1)), line(t1 - rest, t1, at(i + 1), at(i + 1))]
  }).flat()

// A strut: each stride is a hop, up off the line of the walk and down on it again.
const strut = (from: number, to: number, a: P, b: P, n: number, hop: number): Seg[] =>
  Array.from({ length: n }, (_, i) => {
    const t0 = from + ((to - from) * i) / n
    const t1 = from + ((to - from) * (i + 1)) / n
    return { from: t0, to: t1, at: (u: number) => ({ x: a.x + ((b.x - a.x) * (i + ease(u))) / n, y: a.y + ((b.y - a.y) * (i + ease(u))) / n - hop * Math.sin(Math.PI * u) }) }
  })

// A place of a machine's stage, on the page: the machines are run at the size they were built and drawn larger.
const on = (i: number, p: P): P => ({ x: scaleOf(i).x(p.x), y: scaleOf(i).y(p.y) })
const field = (i: number): P => ({ x: FX + FW * 0.5, y: rowY(i) + FH / 2 })
const dialC: P = { x: DIAL.cx, y: DIAL.cy }
export const FILM_DIGITS = [10, 1, 5]
const holeAt = (k: number, a = 0): P => ({ x: DIAL.cx + DIAL.ring * Math.cos(DIAL.holeAngle(k) + a), y: DIAL.cy + DIAL.ring * Math.sin(DIAL.holeAngle(k) + a) })
const woundAt = (k: number): P => holeAt(k, DIAL.travel(k))
// Between two numbers it rests its tip on the lower right shoulder of the cap. The pointer leads past it first, so the strut is there in time and settles on it.
const shoulder: P = { x: DIAL.cx + 15, y: DIAL.cy + 14 }
const lead: P = { x: DIAL.cx - 17, y: DIAL.cy - 1 }
export const LANDING: P = { x: DIAL.cx - 600, y: DIAL.cy + 30 }
// The film's date: when the lever pulls itself, and when the arrow stops each reel on the applicant's own legend.
export const FILM = { lever: 9.82, stops: [10.42, 10.82, 11.22] }
const stopAt = (r: number): P => ({ x: SLOT.reelX(r) + SLOT.reelW / 2, y: SLOT.stopY + SLOT.stopH / 2 })
const watch: P = { x: SLOT.leverX + 44, y: SLOT.y + 64 }
const peer: P = { x: watch.x - 14, y: watch.y + 4 }
// From the last STOP it goes round the cabinet's corner to where it watches from: out to the right along the buttons' row, then up beside the lever.
const round: P = { x: stopAt(2).x + 0.85 * (watch.x - stopAt(2).x), y: stopAt(2).y + 0.15 * (watch.y - stopAt(2).y) }
const hub: P = { x: CRANK.hx, y: CRANK.hy }
const grip: P = { x: CRANK.hx + CRANK.arm * Math.cos(CRANK.rest), y: CRANK.hy + CRANK.arm * Math.sin(CRANK.rest) }
const TURNS = 3.03
export const AWAY: P = { x: FX + SW(2) + 34, y: CRANK.signY + CRANK.signH + 8 }
const away = AWAY
const under: P = { x: CRANK.segX - 16, y: CRANK.signY + CRANK.signH + 6 }
const caught: P = { x: CRANK.hx + 37, y: CRANK.hy - 100 }
// Where the struck arrow comes to lie: flat on the face of the sign, left of its words, clear of the handle's sweep. Then it shrinks back a little down the sign.
export const LAID: P = { x: caught.x + 156, y: caught.y + 22 }
const thrown = LAID
const shrunk: P = { x: thrown.x + 1, y: thrown.y + 2 }
const WARNED = { see: 17.3, back: 17.38, held: 17.96, half: 18.62, stall: 18.95 }
export const BUTTON: P = { x: 1688, y: 1004 }
const beside: P = { x: BUTTON.x - 160, y: BUTTON.y - 30 }
// Where the struck arrow lay before change 002, under the sign's edge. It set out for Continue from there, and it still goes that way: it leaves the sign's face beside that way and is on it by JOIN, so the film from there on is as it was.
const lay: P = { x: caught.x + 115, y: caught.y + 53 }
const halfway: P = { x: on(2, lay).x + (beside.x - on(2, lay).x) * 0.42, y: on(2, lay).y + (beside.y - on(2, lay).y) * 0.42 }
const JOIN = 18.4
const leave: Seg = {
  from: WARNED.held,
  to: WARNED.half,
  at: (u) => {
    const went = ease(u)
    const off = 1 - ease(Math.min(1, (u * (WARNED.half - WARNED.held)) / (JOIN - WARNED.held)))
    return { x: on(2, lay).x + (halfway.x - on(2, lay).x) * went + (on(2, shrunk).x - on(2, lay).x) * off, y: on(2, lay).y + (halfway.y - on(2, lay).y) * went + (on(2, shrunk).y - on(2, lay).y) * off }
  }
}
const coiled: P = { x: beside.x - 18, y: beside.y - 9 }

const T = {
  phone: 1.88, zero: 2.31, one: 2.83, third: 3.8,
  birth: 8.2,
  volume: 14.0, crank: 14.45, runaway: 15.17, lean: 16.32, press: 20.42
}

// Each idea of the acting has its own times: the wind-up, the move, the pose and how long it is held.
// It looks easy: it stands between the rows, strolls to the first field and taps it as if it owned the page.
// The page arrives with the cursor in the air at the hand-off place and sets it down there at 0.5 s. The pointer waits under it and then walks to where it stands at rest, so the cursor does not dash across the page after a pointer that stood somewhere else.
const ARRIVE = { look: 0.52, there: 0.8 }
const HAUL = 0.42
const EASY = { eye: 1.02, load: 1.03, stroll: 1.12, there: 1.66, tap: T.phone - 0.14, steps: 3, hop: 14, tall: 1.26, low: 0.9, land: 0.05, chest: 0.14 }
// A row opens under it. The first time it only starts, the second time it rears, the third time it has lost its temper and stamps the field open.
const DREAD = { phone: { start: T.phone + 0.08, go: T.phone + 0.27 }, birth: { rear: 8.93, go: T.birth + 0.5 } }
// The page opens under it and a machine comes up: it hops back off the place, stands clear and watches, and steps onto the machine once the machine stands. The date's machine comes by itself when the date is whole, 0.14 s after the last key.
const SHY = { phone: T.phone + 0.03, birth: 8.95, volume: T.volume + 0.08, long: 0.14, hop: 46, to: [{ x: 1235, y: 452 }, { x: 628, y: 436 }, { x: 850, y: 400 }] as P[] }
// The stops: it has learnt to be careful, so it stands over the first button before the reels turn, and takes each reel as its own legend comes.
const PULL = { leave: 9.2, there: 9.75, tap: 0.09, on: 0.12 }
// The coins: it hides, shakes them off where it is safe, and comes back angry. The temper is spent on the stamp: it takes the crank with a cool head.
// The reels: it leans in to watch them, small and tight. The coins: it goes flat under them where it stands, held, and then darts for cover.
const STRUCK = { read: FILM.stops[2]! + 0.1, near: 11.9, duck: 12.0, flee: 12.56 }
const TEMPER = { safe: 12.74, dust: 12.78, fume: 13.3, red: 13.5, march: 13.52, there: 13.86, stamp: T.volume - 0.1, go: T.volume + 0.22, spent: T.volume + 0.16 }
// The crank throws it clear. It cowers where it lands, and then goes back in to stop it.
// Flat, it drags itself to the button and stops short of it. Half way it heaves and falls flat again. There it peels up and fills out, standing still, draws back, and throws itself at the button.
const RISE = { heave: 18.45, heaved: 2.35, there: 19.6, flop: 19.73, life: 0.6, back: 20.33, coiled: 20.385, on: 20.41 }
// The narrator's line over the crank is 6.25 s long from the sign, and the next one starts no sooner than 0.3 s after it, on the full level. So the arrow turns the crank more slowly than it was first timed, cowers longer where it was thrown and lies longer where it was struck, while the crank runs on and the level rises.
const CRANKED = { hand: 1.05, cower: 16.2, wait: 0.9, flat: 17.1, lie: 0.5, even: 0.05 }
// The film's clock against the script's. The script's times are those of its acting; the film gives each machine the time to come out of the page, and the crank the time of the narrator's line. Each entry: from this time of the script to that one (the same time twice is a wait), the film takes this much longer.
const LONGER: [number, number, number][] = [
  [T.phone + 0.26, T.phone + 0.26, 104 / 240],
  [PULL.leave - 0.01, PULL.leave - 0.01, 0.82 - 104 / 240],
  [TEMPER.stamp - 0.02, TEMPER.stamp - 0.02, 0.1],
  [T.volume + 0.2, T.volume + 0.2, 0.45],
  [T.crank, T.runaway + 0.01, CRANKED.hand],
  [CRANKED.cower, CRANKED.cower, CRANKED.wait],
  [CRANKED.flat, CRANKED.flat, CRANKED.lie],
  [T.press - 0.1, T.press - 0.1, CRANKED.even]
]
const knots: [number, number][] = [[0, 0]]
{
  let more = 0
  for (const [a, b, extra] of LONGER) {
    knots.push([a, a + more])
    more += extra
    knots.push([b, b + more])
  }
  knots.push([1000, 1000 + more])
}
// The film's time of a time of the script: after a wait, where the two fall together.
export function filmAt(at: number): number {
  let j = 0
  for (let k = 0; k < knots.length - 1; k++) if (knots[k]![0] <= at) j = k
  const [a0, t0] = knots[j]!
  const [a1, t1] = knots[j + 1]!
  return t0 + ((at - a0) * (t1 - t0)) / (a1 - a0)
}
// The script's time of a time of the film: through a wait it stands.
export function scriptAt(time: number): number {
  let j = 0
  for (let k = 0; k < knots.length - 1; k++) if (knots[k]![1] <= time) j = k
  const [a0, t0] = knots[j]!
  const [a1, t1] = knots[j + 1]!
  return a1 === a0 ? a0 : a0 + ((time - t0) * (a1 - a0)) / (t1 - t0)
}
export const PEEL_AT = filmAt(RISE.flop + RISE.life * 0.5)
export const LEVER_AT = filmAt(FILM.lever)
export const TOSS = { at: 0.05, air: 0.28, skid: 0.1 }
const THROWN = { see: T.runaway + TOSS.at, off: T.runaway + TOSS.at + 0.12, look: T.runaway + TOSS.at + TOSS.air + TOSS.skid + 0.02, tall: 0.37, snap: 0.59, back: T.lean - 0.08, turn: -0.9, off2: 0.45, again: -1.15, square: -2.3 }
const idle: P = { x: 1575, y: 392 }
const refuge: P = { x: 1796, y: 704 }
const hand: P = { x: HANDOFF.x, y: HANDOFF.y }

const wind = (t: number, k: number, long: number): Seg[] => [
  arc(t, t + long, on(0, dialC), DIAL.ring * scaleOf(0).k, DIAL.holeAngle(k), DIAL.holeAngle(k) + DIAL.travel(k) + 0.04, (u) => u),
  line(t + long, t + long + 0.02, on(0, woundAt(k)), on(0, woundAt(k)))
]

const path: Seg[] = [
  line(0, ARRIVE.look, hand, hand),
  line(ARRIVE.look, ARRIVE.there, hand, idle),
  line(ARRIVE.there, EASY.stroll, idle, idle),
  ...strut(EASY.stroll, EASY.there, idle, field(0), EASY.steps, EASY.hop),
  line(EASY.there, SHY.phone, field(0), field(0)),
  ...strut(SHY.phone, SHY.phone + SHY.long, field(0), SHY.to[0]!, 1, SHY.hop),
  line(SHY.phone + SHY.long, DREAD.phone.go, SHY.to[0]!, SHY.to[0]!),
  line(DREAD.phone.go, T.zero - 0.04, SHY.to[0]!, on(0, holeAt(10))),
  line(T.zero - 0.04, T.zero, on(0, holeAt(10)), on(0, holeAt(10))),
  ...wind(T.zero, 10, 0.24),
  line(T.zero + 0.26, T.one - 0.06, on(0, woundAt(10)), on(0, holeAt(1))),
  line(T.one - 0.06, T.one, on(0, holeAt(1)), on(0, holeAt(1))),
  ...wind(T.one, 1, 0.1),
  line(T.one + 0.12, T.one + 0.19, on(0, woundAt(1)), on(0, lead)),
  line(T.one + 0.19, 3.18, on(0, lead), on(0, lead)),
  line(3.18, 3.2, on(0, lead), on(0, shoulder)),
  line(3.2, 3.5, on(0, shoulder), on(0, shoulder)),
  line(3.5, T.third - 0.2, on(0, shoulder), on(0, holeAt(5))),
  line(T.third - 0.2, T.third, on(0, holeAt(5)), on(0, holeAt(5))),
  ...wind(T.third, 5, HAUL - 0.01),
  line(T.third + HAUL + 0.01, T.third + 0.9, on(0, woundAt(5)), on(0, woundAt(5))),
  line(T.third + 0.9, T.third + 1.2, on(0, woundAt(5)), on(0, LANDING)),
  line(T.third + 1.2, 7.55, on(0, LANDING), on(0, LANDING)),
  line(7.55, T.birth - 0.06, on(0, LANDING), field(1)),
  line(T.birth - 0.06, DREAD.birth.go, field(1), field(1)),
  line(DREAD.birth.go, SHY.birth, field(1), field(1)),
  ...strut(SHY.birth, SHY.birth + SHY.long, field(1), SHY.to[1]!, 1, SHY.hop),
  line(SHY.birth + SHY.long, PULL.leave, SHY.to[1]!, SHY.to[1]!),
  line(PULL.leave, PULL.there, SHY.to[1]!, on(1, stopAt(0))),
  line(PULL.there, FILM.stops[0]! + PULL.tap, on(1, stopAt(0)), on(1, stopAt(0))),
  line(FILM.stops[0]! + PULL.tap, FILM.stops[1]! - PULL.on, on(1, stopAt(0)), on(1, stopAt(1))),
  line(FILM.stops[1]! - PULL.on, FILM.stops[1]! + PULL.tap, on(1, stopAt(1)), on(1, stopAt(1))),
  line(FILM.stops[1]! + PULL.tap, FILM.stops[2]! - PULL.on, on(1, stopAt(1)), on(1, stopAt(2))),
  line(FILM.stops[2]! - PULL.on, FILM.stops[2]! + PULL.tap, on(1, stopAt(2)), on(1, stopAt(2))),
  bend(FILM.stops[2]! + PULL.tap, STRUCK.read + 0.4, on(1, stopAt(2)), on(1, round), on(1, watch)),
  line(STRUCK.read + 0.4, STRUCK.near, on(1, watch), on(1, peer)),
  line(STRUCK.near, STRUCK.flee, on(1, peer), on(1, peer)),
  line(STRUCK.flee, TEMPER.safe, on(1, peer), refuge),
  line(TEMPER.safe, TEMPER.march, refuge, refuge),
  line(TEMPER.march, TEMPER.there, refuge, field(2)),
  line(TEMPER.there, SHY.volume, field(2), field(2)),
  ...strut(SHY.volume, SHY.volume + SHY.long - 0.02, field(2), SHY.to[2]!, 1, SHY.hop),
  line(SHY.volume + SHY.long - 0.02, TEMPER.go, SHY.to[2]!, SHY.to[2]!),
  line(TEMPER.go, T.crank - 0.05, SHY.to[2]!, on(2, grip)),
  line(T.crank - 0.05, T.crank, on(2, grip), on(2, grip)),
  arc(T.crank, T.runaway + 0.01, on(2, hub), CRANK.arm * scaleOf(2).k, CRANK.rest, CRANK.rest + TURNS * 2 * Math.PI, (u) => u * (1.25 - 0.25 * u)),
  line(T.runaway + 0.01, THROWN.see, on(2, grip), on(2, grip)),
  line(THROWN.see, THROWN.off, on(2, grip), on(2, away)),
  line(THROWN.off, T.lean - 0.06, on(2, away), on(2, away)),
  line(T.lean - 0.06, T.lean + 0.15, on(2, away), on(2, under)),
  line(T.lean + 0.15, T.lean + 0.24, on(2, under), on(2, caught)),
  line(T.lean + 0.24, 16.85, on(2, caught), on(2, caught)),
  line(16.85, 17.0, on(2, caught), on(2, thrown)),
  line(17.0, WARNED.see, on(2, thrown), on(2, thrown)),
  line(WARNED.see, WARNED.back, on(2, thrown), on(2, shrunk)),
  line(WARNED.back, WARNED.held, on(2, shrunk), on(2, shrunk)),
  leave,
  line(WARNED.half, WARNED.stall, halfway, halfway),
  line(WARNED.stall, RISE.there, halfway, beside),
  line(RISE.there, RISE.back, beside, beside),
  line(RISE.back, RISE.coiled, beside, coiled),
  line(RISE.coiled, RISE.on, coiled, BUTTON),
  line(RISE.on, 21, BUTTON, BUTTON)
]

const presses: [number, number][] = [
  [T.phone, T.phone + 0.1],
  [T.zero, T.zero + 0.25], [T.one, T.one + 0.11], [T.third, T.third + HAUL],
  [T.birth, T.birth + 0.12],
  ...FILM.stops.map((at): [number, number] => [at, at + PULL.tap]),
  [T.volume, T.volume + 0.1],
  [T.crank, T.runaway + 0.05],
  [T.press, T.press + 0.12]
]

export function pointerAt(time: number): Pointer {
  const t = scriptAt(Math.max(0, time))
  let seg = path[path.length - 1]!
  for (const s of path) {
    if (t < s.to) {
      seg = s
      break
    }
  }
  const u = Math.min(1, Math.max(0, (t - seg.from) / Math.max(1e-9, seg.to - seg.from)))
  const p = seg.at(u)
  return { x: p.x, y: p.y, down: presses.some(([a, b]) => t >= a && t < b) }
}

export type Mark = 'fling' | 'strike'
export type Marks = Partial<Record<Mark, number>>

const acts: [number | Mark, Acting][] = [
  [0, 'plain'], [EASY.eye, 'confident'], [T.third + HAUL, 'scared'], ['fling', 'shocked'], [6.5, 'nervous'], [9.0, 'plain'], [FILM.lever, 'nervous'], [FILM.stops[2]! + 0.12, 'shocked'], ['strike', 'scared'], [TEMPER.red, 'angry'], [TEMPER.spent, 'plain'],
  [THROWN.see, 'shocked'], [THROWN.back, 'angry'], [16.95, 'exhausted'], [RISE.flop + RISE.life * 0.78, 'plain']
]

export function actingAt(time: number, marks: Marks = {}): Acting {
  let out: Acting = 'plain'
  for (const [at, a] of acts) {
    const from = typeof at === 'number' ? filmAt(at) : marks[at]
    if (from !== undefined && time >= from) out = a
  }
  return out
}

// One reaction for one cause, and no reaction twice: the page itself adds a recoil where the dial throws it down and a flinch under the coins.
export const reactions: [number, Reaction][] = [
  [EASY.tap, 'tap'], [DREAD.phone.start, 'startle'], [3.3, 'jump'], [T.third - 0.12, 'anticipate'], [DREAD.birth.rear, 'rear'], [STRUCK.duck, 'duck'], [STRUCK.flee, 'dart'], [TEMPER.dust, 'dustOff'], [TEMPER.fume, 'fume'],
  [TEMPER.stamp, 'stamp'], [THROWN.look, 'doubleTake'], [T.press + 0.2, 'snap']
]

// What the body is told outright, where a state and a reaction do not say enough: a turn of the whole arrow that is kept, a length that is held, and the flat body laid down again so that it peels where it is seen.
export type Pose = [number, 'aim', number | null] | [number, 'press', number, number] | [number, 'flat', number] | [number, 'hold', number] | [number, 'wobble', number, number, number]
export const poses: Pose[] = [
  [EASY.eye, 'aim', EASY.chest], [EASY.load, 'press', EASY.tall, EASY.stroll - EASY.load],
  ...Array.from({ length: EASY.steps }, (_, i): Pose[] => {
    const long = (EASY.there - EASY.stroll) / EASY.steps
    return [[EASY.stroll + i * long, 'press', EASY.tall, long - EASY.land], [EASY.stroll + (i + 1) * long - EASY.land, 'press', EASY.low, EASY.land]]
  }).flat(),
  [EASY.there, 'press', EASY.tall, 0.05], [EASY.there + 0.04, 'aim', null],
  [DREAD.phone.go - 0.05, 'press', 0.7, 0.06], [DREAD.phone.go + 0.01, 'press', 1.32, 0.1],
  [T.zero, 'aim', 0.5], [T.zero, 'press', 1.26, 0.22], [T.zero + 0.24, 'press', 0.66, 0.1], [T.zero + 0.26, 'aim', null],
  [T.third, 'aim', 0.85], [T.third, 'press', 1.36, HAUL - 0.06], [T.third + HAUL - 0.06, 'press', 0.62, 0.06], [T.third + HAUL - 0.01, 'aim', null],
  [6.5, 'aim', 0.9], [6.5, 'press', 0.7, 0.5], [7.5, 'aim', null],
  ...FILM.stops.map((at): Pose => [at, 'press', 0.7, 0.08]),
  [STRUCK.read, 'aim', 0.34], [STRUCK.read, 'press', 1.3, 0.5],
  [STRUCK.near, 'aim', null], [STRUCK.duck + 0.3, 'hold', 0.2],
  [TEMPER.safe, 'wobble', 0.5, 9, 0.5], [TEMPER.safe, 'aim', -1], [TEMPER.safe + 0.04, 'press', 0.66, TEMPER.fume - TEMPER.safe - 0.04], [TEMPER.fume, 'aim', null], [TEMPER.fume, 'press', 1.3, 0.12],
  [THROWN.look + 0.02, 'aim', THROWN.turn], [THROWN.look + 0.13, 'aim', THROWN.off2], [THROWN.look + 0.25, 'aim', THROWN.again], [THROWN.look + THROWN.tall, 'press', 1.42, THROWN.snap - THROWN.tall], [THROWN.look + THROWN.snap, 'press', 0.7, 0.06],
  [T.lean, 'aim', THROWN.square], [T.lean + 0.3, 'press', 1.22, 0.16],
  [WARNED.see + 0.02, 'wobble', 0.3, 11, 0.4], [WARNED.half, 'aim', -0.7], [WARNED.stall, 'aim', null],
  [RISE.heave, 'flat', RISE.heaved], [RISE.flop, 'flat', RISE.life],
  [RISE.back, 'press', 0.78, RISE.coiled - RISE.back],
  [RISE.coiled, 'press', 1.28, RISE.on - RISE.coiled],
  [T.press, 'press', 0.55, 0.12], [T.press + 0.12, 'press', 1.36, 0.08]
]
