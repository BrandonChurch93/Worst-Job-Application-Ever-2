import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { preparePages } from '../src/pages'
import { SOLO, soloForce } from '../src/pages/step1/solo'
import { DECK, seats } from '../src/pages/step1/keyboard'
import { cutOfBuild } from '../tools/lib/cut-build.mjs'

// The film's trial of step 1 with one Email field: the wells the two thrown caps leave are unlike (the critic's order of December 2, 5:46 and 6:25 PM MT; film only).
// One is torn open (few unlike bites, one long tear to the deck's upper edge, one curled flap of the deck's metal, a glow that dies), one is shallow and clean with its bare stem.
// New expectations only; the kept tests of step 1 are not touched by this file.

const load = (file: string): Promise<any> => {
  if (file === '/src/film/cut.ts') return import('../src/film/cut')
  if (file === '/src/pages/index.ts') return import('../src/pages')
  if (file === '/src/stage/stage.ts') return import('../src/stage/stage')
  throw new Error(`the test loads no ${file}`)
}

interface Event { frame: number; name: string; x: number; y: number }
let one: Event[] = []
const keyOf = (x: number, y: number): string => seats.find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h)?.name ?? 'the deck'
const seatOf = (name: string) => seats.find((k) => k.name === name)!
const SPARED = ['m', 'enter', 'backspace']
const thrown = () => SOLO.pops.filter((p) => keyOf(p.to[0], p.to[1]) !== keyOf(p.on[0], p.on[1]))
const T = SOLO.wells.torn

beforeAll(async () => {
  await preparePages()
  soloForce('one')
  const { list } = await cutOfBuild(load)
  soloForce(null)
  const unit = list.units.find((u: { id: string }) => u.id === 'step1')
  one = list.events.filter((e: Event) => e.frame >= unit.first && e.frame <= unit.last)
}, 240_000)
afterAll(() => soloForce(null))

describe('the wells of the two caps thrown out', () => {
  it('are unlike: one torn open, one shallow and clean; a cap that only hops has neither', () => {
    expect(thrown().map((p) => p.well).sort()).toEqual(['bare', 'torn'])
    for (const p of SOLO.pops) if (!thrown().includes(p)) expect(p.well).toBeUndefined()
  })

  it('are never on M, Enter or Backspace', () => {
    for (const p of thrown()) expect(SPARED).not.toContain(keyOf(p.on[0], p.on[1]))
  })
})

describe('the well torn open', () => {
  it('has three or four bites, the widest two to three times the narrowest, each of two or three points', () => {
    expect(T.bites.length).toBeGreaterThanOrEqual(3)
    expect(T.bites.length).toBeLessThanOrEqual(4)
    const roots = T.bites.map((b) => b[3])
    expect(Math.max(...roots) / Math.min(...roots)).toBeGreaterThanOrEqual(2)
    expect(Math.max(...roots) / Math.min(...roots)).toBeLessThanOrEqual(3)
    for (const b of T.bites) {
      expect(b[5]).toBeGreaterThanOrEqual(2)
      expect(b[5]).toBeLessThanOrEqual(3)
    }
    // (no two on one side of the well: a row of them is a cog)
    expect(new Set(T.bites.map((b) => b[0])).size).toBe(T.bites.length)
  })

  it('has one long tear that climbs from its upper edge to within 3 px of the deck\'s upper edge and stays on the deck', () => {
    const p = thrown().find((q) => q.well === 'torn')!
    const seat = seatOf(keyOf(p.on[0], p.on[1]))
    const top = seat.y + T.inset + 1
    let x = seat.x + T.inset + T.tear.at * (seat.w - 2 * T.inset)
    let y = top
    for (const [a, long] of T.tear.parts) {
      x += Math.cos(a) * long
      y += Math.sin(a) * long
    }
    expect(y).toBeLessThanOrEqual(DECK.y + 3)
    expect(y).toBeGreaterThanOrEqual(DECK.y)
    expect(x).toBeLessThan(DECK.x + DECK.w)
    // (and it ends over the gutter or the deck's rim, short of the next key but one)
    expect(x).toBeLessThan(seat.x + 2 * seat.w)
  })

  it('has one curled flap, a third of the well\'s width or more as the lens sees it from above', () => {
    const p = thrown().find((q) => q.well === 'torn')!
    const seat = seatOf(keyOf(p.on[0], p.on[1]))
    const [wide, , curl] = T.flap
    const seen = (wide / curl) * Math.sin(curl)
    expect(seen).toBeGreaterThanOrEqual((seat.w - 2 * T.inset) / 3)
  })

  it('throws the flap\'s shadow east, away from the light, onto a cap that is not M, Enter or Backspace and that he never presses', () => {
    const p = thrown().find((q) => q.well === 'torn')!
    const seat = seatOf(keyOf(p.on[0], p.on[1]))
    const [castX, castY] = T.cast
    expect(castX).toBeGreaterThan(0)
    const on = keyOf(seat.x + seat.w + castX, seat.y + seat.h / 2 + castY)
    expect(on).not.toBe('the deck')
    expect(SPARED).not.toContain(on)
    expect(one.filter((e) => e.name === 'key-press' && keyOf(e.x, e.y) === on).length).toBe(0)
  })

  it('glows for no longer than a second and a half', () => {
    expect(T.glow[1]).toBeLessThanOrEqual(1.5)
    expect(T.glow[0]).toBeLessThanOrEqual(1)
  })
})

describe('the shallow well', () => {
  it('is smaller than the torn one and keeps its stem', () => {
    expect(SOLO.wells.bare.inset).toBeGreaterThan(T.inset)
    expect(SOLO.wells.bare.stem).toBeGreaterThan(0)
  })
})
