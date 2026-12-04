await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { afterEach, describe, expect, test, vi } from 'vitest'
import { FIGHT_BEFORE, fileFilm, setPlayedFrame } from '../src/film/fight'
import { bossPlaceAt } from '../src/boss/film/act'
import { fightCallAt, fightCalls } from '../src/boss/fight/calls'
import { CUES, frameAt } from '../src/boss/fight/score'
import { BLOWS } from '../src/cursor/film/blows'
import { ANSWER_SET, PHRASES, REST, SETTLED, answerCallsFor, answeredAt, answersBlow, stoodAt, type AnswerCall, type AnswerKind } from '../src/boss/film/answers'
import { blowSparks, dentsAt, staggerAt } from '../src/boss/film/blows-answer'

const G = ANSWER_SET.guard, TURN = (2 * REST.pace + 2) / REST.turn
const ASKED: Record<string, AnswerKind> = { BLOCK: 'guard', BACK: 'back', OVER: 'over', THROWN: 'thrown' }
const row = fightCallAt(SETTLED[0]!.bar)!
const begins = row.frame - G.lengths[0], ends = row.frame + G.lengths[1] + G.lengths[2]
const lone: AnswerCall[] = [{ frame: row.frame, kind: 'guard', force: row.force, from: row.from, hit: row.hit, at: row.at, to: row.at }]
const stands = (own: number): { x: number; y: number; head: number; free: boolean | null } => {
  setPlayedFrame(own + FIGHT_BEFORE, own + FIGHT_BEFORE)
  const file = fileFilm(own + FIGHT_BEFORE), at = bossPlaceAt(file), an = answeredAt(file)
  return { x: at.x + (an ? an.x : 0), y: at.y + (an ? an.y : 0), head: at.heading - (an ? an.yaw : 0), free: an ? an.free : null }
}
const asked = fightCalls().filter((r) => r.answer !== null && r.answer in ASKED)
const first = Math.min(...asked.map((r) => r.frame)), last = Math.max(...asked.map((r) => r.frame))
let lastStood = last
for (let own = last; own <= last + 400; own++) if (stoodAt(own)) lastStood = own

describe('the answers read the calls of the fight by the name of the bar', () => {
  afterEach(() => setPlayedFrame(null))

  test('every settled bar is a cue of the sheet, and where it takes no kind of its own the fight asks one of the four on it', () => {
    expect(SETTLED.length).toBeGreaterThan(0)
    for (const s of SETTLED) {
      expect(CUES.some((c) => c.at === s.bar)).toBe(true)
      if (!s.take) expect(Object.keys(ASKED)).toContain(fightCallAt(s.bar)?.answer)
    }
  })

  test('every contact of the fight that asks a block, a knock back, a knock over or a throw has a settled row and the boss is in an answer on its frame', () => {
    expect(asked.length).toBeGreaterThan(SETTLED.filter((s) => !s.take).length - 1)
    for (const r of asked) {
      const s = SETTLED.find((a) => a.bar === r.bar)
      expect(s, r.bar).toBeDefined()
      expect(stoodAt(r.frame)?.kind, r.bar).toBe(s!.take ?? ASKED[r.answer!])
      expect(stands(r.frame).free, r.bar).toBe(false)
    }
  })

  test('the guard stands on the frame of the call and begins its own lead before it', () => {
    expect(row.answer).toBe('BLOCK')
    expect(stoodAt(begins - 1)).toBeNull()
    expect(stoodAt(row.frame)?.kind).toBe('guard')
    expect(stoodAt(row.frame)?.age).toBe(G.lengths[0])
    for (const r of asked) {
      const s = SETTLED.find((a) => a.bar === r.bar)!
      if (!s.take && r.answer === 'BLOCK') expect(stoodAt(r.frame)?.age, r.bar).toBe(s.lengths?.[0] ?? G.lengths[0])
    }
  })

  test('the boss is given back as it stood once a guard that stands alone is lowered', () => {
    const was = stoodAt(begins, lone)!, back = stoodAt(ends, lone)!
    expect(stoodAt(ends + 1, lone)).toBeNull()
    expect(Math.hypot(was.x - row.at[0], was.y - row.at[1])).toBeLessThan(0.01)
    expect(Math.hypot(back.x - was.x, back.y - was.y)).toBeLessThan(0.01)
    expect(Math.abs(back.pitch - was.pitch) + Math.abs(back.roll - was.roll) + Math.abs(back.up - was.up)).toBeLessThan(0.001)
    expect(back.lash).toBeNull()
    back.feet.forEach((f, i) => expect(Math.hypot(f.x - was.feet[i]!.x, f.y - was.feet[i]!.y, f.z - was.feet[i]!.z)).toBeLessThan(0.01))
  })

  test('the boss stands where the fight has it before the guard, with its old acts left free', () => {
    for (const own of [REST.from, begins - 40, begins - 1]) {
      const b = stands(own)
      expect(b.free).not.toBe(false)
      expect(Math.hypot(b.x - row.at[0], b.y - row.at[1])).toBeLessThan(0.01)
    }
    expect(stands(row.frame).free).toBe(false)
  })

  test('between two answers no further apart than the gap it is held where the last one left it, nose as it was', () => {
    let runs = 0, from = -1, was = stands(begins)
    for (let own = begins + 1; own <= lastStood; own++) {
      const in1 = stoodAt(own) !== null
      if (!in1 && from < 0) { from = own; was = stands(own) }
      if (in1 && from >= 0) {
        if (own - from < REST.gap) {
          runs++
          for (let f = from; f < own; f++) {
            const b = stands(f)
            expect(b.free, `${f}`).toBe(true)
            expect(Math.hypot(b.x - was.x, b.y - was.y), `${f}`).toBeLessThan(0.01)
            expect(b.head, `${f}`).toBeCloseTo(was.head, 6)
          }
        }
        from = -1
      }
    }
    expect(runs).toBeGreaterThan(0)
  })

  test('from the start of the round until the old track has it again no step of the boss outside an answer is a jump, and none in a guard', () => {
    let was = stands(REST.from), back = -1
    const until = lastStood + REST.after
    for (let own = REST.from + 1; own <= until + 200 && back < 0; own++) {
      const b = stands(own), kind = stoodAt(own)?.kind ?? null, before = stoodAt(own - 1)?.kind ?? null
      if (kind === 'guard' && before === 'guard') expect(Math.hypot(b.x - was.x, b.y - was.y), `${own}`).toBeLessThan(G.far[1])
      if (kind === null || before === null) {
        expect(Math.hypot(b.x - was.x, b.y - was.y), `${own}`).toBeLessThan(2 * REST.pace + 2)
        expect(Math.abs(b.head - was.head), `${own}`).toBeLessThan(TURN)
      }
      if (own > lastStood && b.free === null) back = own
      was = b
    }
    expect(back).toBeGreaterThan(until + 20)
  })

  test('the old answer is not drawn for a blow that has a new one', () => {
    const i = BLOWS.findIndex((b) => Math.abs(b.frame - row.frame) <= 1), at = BLOWS[i]!.frame
    expect(i).toBeGreaterThanOrEqual(0)
    expect(answersBlow(at)).toBe('guard')
    for (let age = 0; age <= 60; age++) for (const s of blowSparks(at + age)) if (s.index === i) expect(s.count + s.flash).toBe(0)
    expect(dentsAt(at + 5)).toHaveLength(dentsAt(at - 1).length)
    expect(staggerAt(at + 2)).toEqual(staggerAt(at - 1))
    let seen = 0
    BLOWS.forEach((b, n) => {
      if (!answersBlow(b.frame)) return
      seen++
      for (let age = 0; age <= 60; age++) for (const s of blowSparks(b.frame + age)) if (s.index === n) expect(s.count, `${b.frame}`).toBe(0)
      if (answersBlow(b.frame) === 'guard') expect(dentsAt(b.frame + 5).filter((d) => d.age <= 5), `${b.frame}`).toHaveLength(0)
    })
    expect(seen).toBeGreaterThanOrEqual(asked.filter((r) => BLOWS.some((b) => Math.abs(b.frame - r.frame) <= 1)).length)
  })
})

describe('a phrase of the sheet may be left out of the answers', () => {
  afterEach(() => setPlayedFrame(null))
  const KEPT = 1 / 3
  const spanOf = (x: string): [number, number] => {
    const mine = CUES.filter((c) => c.shot.charAt(0) === x), after = CUES[CUES.indexOf(mine[mine.length - 1]!) + 1]!
    return [frameAt(mine[0]!.at), frameAt(after.at)]
  }

  test('with every phrase in, the list is the one the film reads', () => {
    expect(PHRASES.length).toBeGreaterThan(0)
    for (const r of asked) expect(answersBlow(r.frame, answerCallsFor(PHRASES)), r.bar).toBe(answersBlow(r.frame))
  })

  test('no contact of a phrase left out is answered, the boss is on its old track for more than a third of it, and it goes and comes back with no step further than a walk past what the old track itself moves', () => {
    for (const x of PHRASES) {
      const list = answerCallsFor(PHRASES.filter((y) => y !== x)), [from, until] = spanOf(x)
      for (const c of list) if (c.frame >= from && c.frame < until) expect(c.comes, `${x} ${c.frame} ${c.kind}`).toBe(true)
      for (const r of fightCalls()) if (r.frame >= from && r.frame < until) expect(answersBlow(r.frame, list), `${x} ${r.bar}`).toBeNull()
      const at = (own: number): { x: number; y: number; ox: number; oy: number; head: number; free: boolean | null } => {
        setPlayedFrame(own + FIGHT_BEFORE, own + FIGHT_BEFORE)
        const file = fileFilm(own + FIGHT_BEFORE), old = bossPlaceAt(file), an = answeredAt(file, list)
        return { x: old.x + (an ? an.x : 0), y: old.y + (an ? an.y : 0), ox: old.x, oy: old.y, head: old.heading - (an ? an.yaw : 0), free: an ? an.free : null }
      }
      let was = at(REST.from - 1), old = 0
      for (let own = REST.from; own < Math.max(until, lastStood); own++) {
        const b = at(own), kind = stoodAt(own, list)?.kind ?? null, before = stoodAt(own - 1, list)?.kind ?? null
        if (kind === null || before === null) {
          expect(Math.hypot(b.x - was.x, b.y - was.y), `${x} ${own}`).toBeLessThan(2 * REST.pace + 2 + Math.hypot(b.ox - was.ox, b.oy - was.oy))
          expect(Math.abs(b.head - was.head), `${x} ${own}`).toBeLessThan(TURN)
        }
        if (own >= from && own < until && b.free === null) old++
        was = b
      }
      expect(old, x).toBeGreaterThan((until - from) * KEPT)
    }
  })
})
