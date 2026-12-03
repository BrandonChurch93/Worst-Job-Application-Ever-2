import { afterEach, describe, expect, it } from 'vitest'
import { fellAt, frameOf, HAND, handed } from '../src/pages/step3/hand'
import list from '../src/pages/step3/film-events.json'
import { HANDED } from '../src/table/handed'
import { BALL } from '../src/table/layout'
import type { Shape } from '../src/stage/types'

interface Row { frame: number; kind: string; hard?: number; loot?: number; x?: number; y?: number }
const rows = (list as { events: Row[] }).events
const strikes = rows.filter((e) => e.kind === HAND.kind)
const drawn = (e: Row, age: number): Shape => ({ id: 'fx.0', part: 'fx', kind: 'box', x: e.x! * BALL, y: e.y! * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'dark', v: [age, e.hard!, e.loot!, 0, 0] }) as Shape
const at = (e: Row, age: number): number => (e.frame - list.first) / list.fps + age

describe('the hand-over of what glows at a strike stands behind its own switch', () => {
  afterEach(() => {
    HAND.on = 0
  })

  it('is off as built, and off no strike is handed over', () => {
    expect(HAND.on).toBe(0)
    for (const e of strikes) expect(handed(drawn(e, 0), at(e, 0))).toBe(false)
  })

  it('finds every listed strike by its place, hardness, loot and age', () => {
    expect(strikes.length).toBeGreaterThan(0)
    for (const e of strikes) for (const age of [0, 0.05, 0.4]) expect(fellAt(drawn(e, age), at(e, age))).toBe(e.frame)
    expect(fellAt({ ...drawn(strikes[0]!, 0), x: -9 * BALL }, 0)).toBe(-1)
  })

  it('hands over the strikes from its event on and none before, when on', () => {
    const from = frameOf(HAND.from)
    expect(from).toBe(rows.find((e) => e.kind === HAND.from)!.frame)
    expect(frameOf('')).toBe(list.first)
    expect(strikes.some((e) => e.frame < from)).toBe(true)
    expect(strikes.some((e) => e.frame >= from)).toBe(true)
    HAND.on = 1
    for (const e of strikes) expect(handed(drawn(e, 0.05), at(e, 0.05))).toBe(e.frame >= from)
  })

  it('marks a handed strike right after the film\'s own mark, and a burst right after its first age', () => {
    expect(HANDED.at).toBe(6)
    expect(HANDED.edges).toBe(6)
  })
})
