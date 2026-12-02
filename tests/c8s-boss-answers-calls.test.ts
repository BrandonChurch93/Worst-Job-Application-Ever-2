await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { afterEach, describe, expect, test, vi } from 'vitest'
import { FIGHT_BEFORE, fileFilm, setPlayedFrame } from '../src/film/fight'
import { bossPlaceAt } from '../src/boss/film/act'
import { fightCallAt, fightCalls } from '../src/boss/fight/calls'
import { BLOWS } from '../src/cursor/film/blows'
import { ANSWER_SET, REST, SETTLED, answeredAt, answersBlow, stoodAt } from '../src/boss/film/answers'
import { blowSparks, dentsAt, staggerAt } from '../src/boss/film/blows-answer'

const G = ANSWER_SET.guard
const row = fightCallAt(SETTLED[0]!.bar)!
const begins = row.frame - G.lengths[0], ends = row.frame + G.lengths[1] + G.lengths[2]
const stands = (own: number): { x: number; y: number; free: boolean | null } => {
  setPlayedFrame(own + FIGHT_BEFORE, own + FIGHT_BEFORE)
  const file = fileFilm(own + FIGHT_BEFORE), at = bossPlaceAt(file), an = answeredAt(file)
  return { x: at.x + (an ? an.x : 0), y: at.y + (an ? an.y : 0), free: an ? an.free : null }
}

describe('the answers read the calls of the fight by the name of the bar', () => {
  afterEach(() => setPlayedFrame(null))

  test('every settled bar is a contact of the fight that the boss answers', () => {
    expect(SETTLED.length).toBeGreaterThan(0)
    for (const s of SETTLED) expect(['BLOCK', 'BACK', 'OVER', 'THROWN']).toContain(fightCallAt(s.bar)?.answer)
  })

  test('the guard stands on the frame of the call and begins its own lead before it', () => {
    expect(row.answer).toBe('BLOCK')
    expect(stoodAt(begins - 1)).toBeNull()
    expect(stoodAt(row.frame)?.kind).toBe('guard')
    expect(stoodAt(row.frame)?.age).toBe(G.lengths[0])
  })

  test('the boss is given back as it stood once the guard is lowered', () => {
    const first = stoodAt(begins)!, last = stoodAt(ends)!
    expect(stoodAt(ends + 1)).toBeNull()
    expect(Math.hypot(first.x - row.at[0], first.y - row.at[1])).toBeLessThan(0.01)
    expect(Math.hypot(last.x - first.x, last.y - first.y)).toBeLessThan(0.01)
    expect(Math.abs(last.pitch - first.pitch) + Math.abs(last.roll - first.roll) + Math.abs(last.up - first.up)).toBeLessThan(0.001)
    expect(last.lash).toBeNull()
    last.feet.forEach((f, i) => expect(Math.hypot(f.x - first.feet[i]!.x, f.y - first.feet[i]!.y, f.z - first.feet[i]!.z)).toBeLessThan(0.01))
  })

  test('the boss stands where the fight has it before the guard, with its old acts left free', () => {
    for (const own of [REST.from, begins - 40, begins - 1]) {
      const b = stands(own)
      expect(b.free).not.toBe(false)
      expect(Math.hypot(b.x - row.at[0], b.y - row.at[1])).toBeLessThan(0.01)
    }
    expect(stands(row.frame).free).toBe(false)
  })

  test('it is held where the guard left it, nose as it was, on every contact of the fight up to the last bar it is held for', () => {
    const until = fightCallAt(REST.until)!.frame, rows = fightCalls().filter((r) => r.frame > ends && r.frame <= until)
    expect(rows.length).toBeGreaterThan(0)
    for (const r of rows) {
      const b = stands(r.frame), file = fileFilm(r.frame + FIGHT_BEFORE), an = answeredAt(file)!
      expect(b.free).toBe(true)
      expect(Math.hypot(b.x - row.at[0], b.y - row.at[1])).toBeLessThan(0.01)
      expect(bossPlaceAt(file).heading - an.yaw).toBeCloseTo(stoodAt(ends)!.head, 6)
    }
  })

  test('from the start of the round until the old track has it again no step of the boss is a jump', () => {
    let was = stands(REST.from), back = -1
    const until = fightCallAt(REST.until)!.frame + REST.after
    for (let own = REST.from + 1; own <= until + 200; own++) {
      const b = stands(own)
      expect(Math.hypot(b.x - was.x, b.y - was.y)).toBeLessThan(own >= begins && own <= ends ? G.far[1] : 2 * REST.pace + 2)
      if (own > ends && b.free === null && back < 0) back = own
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
  })
})
