// scratch, unread, imported by nothing. Would replace src/pages/step3/seen.ts (md5 63e18beb89ba81e31ccffb21c3c6ab52 on wip/b_pinball_builder 6ba62627). No switch of its own. Below this line: my machine's copy, md5 b74fdf3dcaf1cc05aad54a74b3cefe16.
import { R } from '../../table/layout'
import type { Tapped } from '../../table/physics'
import { DRAWN, partAt } from './drawn'

// The Builder's order of December 2: where the page throws a ball again beside another ball or a thing it does not touch, the eye reads a knock that the list of true hits lacks. The film's page sends one event for each, of its own sort.
// word: the first part of the event's name; the rest is as in a true hit (the kind of thing, its name, the ball, a speed in ball widths a second) and then the step of the throw, since the event is sent later. The speed is half the change of the ball's speed in the throw: what a true bounce that turns it so comes straight in at.
// turn: degrees a throw turns the ball by, from which it counts. skin: ball widths between two balls' skins, at or under which one is knocked by the other. soon: steps after the throw in which that gap is read, and in which a ball taken off the table is no longer drawn and has no knock.
// pair: steps before and after the throw with no true hit of the two balls. near: ball widths from a thing, at or under which the ball is knocked by it. thing: steps before and after the throw with no true hit of that thing.
// A throw whose ball lies outside the film's picture gives no event, by the Builder's ruling that a sound with nothing seen is the same fault turned round; it still counts as told, so the others stay as they are.
// A throw beside a part the machine draws and the run has no body for (drawn.ts), with no ball and no thing that near, is a knock on that part.
// held: steps back in which a touch still counts as held at the throw. wait: steps after the throw at which the event is sent, the longer of pair and thing.
export const SEEN = { word: 'seen', turn: 30, skin: 0.1, soon: 4, pair: 16, near: 0.3, thing: 24, held: 3, wait: 24 }
const BALL = 'ball'
const OFF = 'none'
const WIDE = 2 * R
const FAR = 9

export interface Turn { step: number; ball: number; x: number; y: number; kind: string; id: string; gap: number; hard: number; open: boolean; held: number[]; other: number; skin: number; shown: boolean; part: number }
export interface Sight { turns: Turn[]; real: [number, number, string][]; last: number[]; pairs: Record<string, number> }
export interface Knock { name: string; ball: number; x: number; y: number }
export const noSight = (): Sight => ({ turns: [], real: [], last: [], pairs: {} })

export const alike = (a: string, b: string): boolean => a === b || a.startsWith(b + '.') || b.startsWith(a + '.')
export const steelOf = (i: number): string => `steel.${i}`
const pairOf = (i: number, o: number): string => `${Math.min(i, o)}|${Math.max(i, o)}`

// A true hit of a ball and a thing on this step, which no seen knock may double. Two balls are told as the lower one and the higher one's name.
export const real = (sight: Sight, step: number, ball: number, id: string): void => {
  sight.real.push([step, ball, id])
}

// One step of the sim as the tap gave it, with the page's throws before it: the throws that count are kept, and the knocks whose wait is over are given back.
export const watch = (sight: Sight, step: number, t: Tapped, names: Map<number, [string, string]>, thrown: number[][], shown: (ball: number, x: number, y: number) => boolean): Knock[] => {
  const since = step - SEEN.held
  for (const e of t.events) if (e.ball >= 0) sight.last[e.ball] = step
  t.touch.forEach((list, i) => {
    for (const c of list ?? []) {
      if (c[5]! <= 0) continue
      sight.last[i] = step
      const [kind, id] = names.get(c[0]!) ?? ['', '']
      if (kind === BALL) sight.pairs[pairOf(i, Number(id))] = step
    }
  })
  for (const k of thrown) {
    const [i, x, y, a0, a1, b0, b1, handle, px, py] = k as [number, number, number, number, number, number, number, number | undefined, number | undefined, number | undefined]
    const a = Math.hypot(a0, a1)
    const b = Math.hypot(b0, b1)
    const turn = a > 0 && b > 0 ? (Math.abs(Math.atan2(a0 * b1 - a1 * b0, a0 * b0 + a1 * b1)) * 180) / Math.PI : 0
    if (turn < SEEN.turn) continue
    const [kind, id] = handle === undefined ? ['', ''] : names.get(handle) ?? ['', '']
    const d = handle === undefined ? 0 : Math.hypot(x - px!, y - py!)
    const held = t.pre.map((_, o) => o).filter((o) => o !== i && (sight.pairs[pairOf(i, o)] ?? -FAR) >= since)
    sight.turns.push({ step, ball: i, x, y, kind, id, gap: handle === undefined ? FAR : d - R, hard: Math.hypot(b0 - a0, b1 - a1) / 2, open: !((sight.last[i] ?? -FAR) >= since), held, other: -1, skin: FAR, shown: shown(i, x, y), part: partAt(i, x, y, R).part })
  }
  sight.turns = sight.turns.filter((turn) => step - turn.step > SEEN.soon || t.balls[turn.ball]?.mode !== OFF)
  for (const turn of sight.turns) {
    const p = t.pre[turn.ball]
    if (!p || step - turn.step > SEEN.soon || step < turn.step) continue
    t.pre.forEach((q, o) => {
      if (!q || o === turn.ball) return
      const gap = Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!) - WIDE
      if (gap >= turn.skin) return
      turn.skin = gap
      turn.other = o
    })
  }
  const out: Knock[] = []
  const none = (turn: Turn, ball: number, id: string, span: number): boolean => !sight.real.some((r) => Math.abs(r[0] - turn.step) <= span && r[1] === ball && alike(r[2], id))
  for (const turn of sight.turns) {
    if (step - turn.step < SEEN.wait) continue
    const low = Math.min(turn.ball, turn.other)
    const high = steelOf(Math.max(turn.ball, turn.other))
    const byBall = turn.other >= 0 && turn.skin <= SEEN.skin && !turn.held.includes(turn.other) && none(turn, low, high, SEEN.pair)
    const byThing = turn.open && turn.kind !== '' && turn.gap <= SEEN.near && none(turn, turn.ball, turn.id, SEEN.thing)
    const drawn = !byBall && !byThing && turn.open && turn.part >= 0 ? DRAWN.list[turn.part]! : null
    if (!byBall && !byThing && !drawn) continue
    const ball = byBall && (!byThing || turn.skin <= turn.gap)
    const kind = drawn ? drawn.kind : turn.kind
    const id = drawn ? drawn.id : turn.id
    if (turn.shown) out.push({ name: `${SEEN.word}:${ball ? BALL : kind}:${ball ? high : id}:${ball ? low : turn.ball}:${turn.hard.toFixed(2)}:${turn.step}`, ball: turn.ball, x: turn.x, y: turn.y })
    real(sight, turn.step, ball ? low : turn.ball, ball ? high : id)
  }
  sight.turns = sight.turns.filter((turn) => step - turn.step < SEEN.wait && step >= turn.step)
  sight.real = sight.real.filter((r) => step - r[0] <= SEEN.wait + Math.max(SEEN.pair, SEEN.thing) && step >= r[0])
  return out
}
