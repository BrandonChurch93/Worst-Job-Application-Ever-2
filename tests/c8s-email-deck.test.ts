import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { preparePages } from '../src/pages'
import { SOLO, soloForce } from '../src/pages/step1/solo'
import { seats } from '../src/pages/step1/keyboard'
import { SLAB } from '../src/pages/step1/layout'
import { offBreak } from '../src/pages/step1'
import { cutOfBuild } from '../tools/lib/cut-build.mjs'

// The film's trial of step 1 with one Email field: the deck takes the fire (the Builder's yes of December 2, 4:08 PM MT, a draft for the owner's eye; film only).
// Caps a blast leaves knocked askew in their seats (SOLO.dents) and caps it knocks off their keys (SOLO.pops): two thrown out onto the page, two that hop and come down twisted in their own seats.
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
const popKeys = (): string[] => SOLO.pops.map((p) => keyOf(p.on[0], p.on[1]))
const SPARED = ['m', 'enter', 'backspace']
// (the page's small line and the field, in px of the page, each grown by the half of a turned cap)
const NOTE = { x0: 129, x1: 752, y0: 687, y1: 704 }
const FIELD_LOW = 479
const CAP_HALF = 56

beforeAll(async () => {
  await preparePages()
  soloForce('one')
  const { list } = await cutOfBuild(load)
  soloForce(null)
  const unit = list.units.find((u: { id: string }) => u.id === 'step1')
  one = list.events.filter((e: Event) => e.frame >= unit.first && e.frame <= unit.last)
}, 240_000)
afterAll(() => soloForce(null))

const firstBlastOn = (key: string): number => {
  const hits = one.filter((e) => e.name === 'bolt-hit' && keyOf(e.x, e.y) === key).map((e) => e.frame)
  return hits.length > 0 ? Math.min(...hits) : -1
}
const pressesOf = (key: string): number[] => one.filter((e) => e.name === 'key-press' && keyOf(e.x, e.y) === key).map((e) => e.frame)

describe('the caps the fire leaves askew or throws off', () => {
  // (five askew since the critic's word of December 2, 5:46 PM MT: W, which hardly read as askew, is left out)
  it('are five askew and two thrown out, each a key of its own', () => {
    const inSeat = SOLO.pops.filter((p) => keyOf(p.to[0], p.to[1]) === keyOf(p.on[0], p.on[1]))
    const out = SOLO.pops.filter((p) => keyOf(p.to[0], p.to[1]) !== keyOf(p.on[0], p.on[1]))
    expect(SOLO.dents.length + inSeat.length).toBe(5)
    expect(out.length).toBe(2)
    const all = [...SOLO.dents.map((d) => d.key), ...popKeys()]
    expect(new Set(all).size).toBe(all.length)
    expect(all).not.toContain(SOLO.hit.key)
  })

  it('never M, Enter or Backspace', () => {
    for (const key of [...SOLO.dents.map((d) => d.key), ...popKeys()]) expect(SPARED).not.toContain(key)
  })

  it('each takes its damage from a blast that bursts on it: none is hurt that no shot lands on', () => {
    for (const key of [...SOLO.dents.map((d) => d.key), ...popKeys()]) expect(firstBlastOn(key), key).toBeGreaterThan(1362)
  })

  it('none is a key he has still to press when its blast bursts', () => {
    for (const key of [...SOLO.dents.map((d) => d.key), ...popKeys()]) {
      const blast = firstBlastOn(key)
      for (const press of pressesOf(key)) expect(press, `${key} pressed on ${press}, struck on ${blast}`).toBeLessThan(blast)
    }
  })

  it('one of them is in the lowest row', () => {
    const low = Math.max(...seats.map((k) => k.row))
    expect([...SOLO.dents.map((d) => d.key), ...popKeys()].some((key) => seatOf(key).row === low)).toBe(true)
  })
})

describe('a cap knocked askew in its seat', () => {
  // (the 5 and the dot by 12 degrees or more, so that a corner stands plainly raised: the critic, December 2, 5:46 PM MT)
  it('is tipped by 6 to 14 degrees, the 5 and the dot by 12 or more, no two alike, and pushed a few px aside', () => {
    const seen = new Set<string>()
    for (const d of SOLO.dents) {
      const degrees = (Math.hypot(d.lean[0], d.lean[1]) * 180) / Math.PI
      expect(degrees, d.key).toBeGreaterThanOrEqual(6)
      expect(degrees, d.key).toBeLessThanOrEqual(14)
      if (d.key === '5' || d.key === 'dot') expect(degrees, d.key).toBeGreaterThanOrEqual(12)
      expect(Math.hypot(d.push[0], d.push[1]), d.key).toBeLessThanOrEqual(7.5)
      expect(d.sunk).toBeGreaterThan(0)
      expect(d.sunk).toBeLessThanOrEqual(1)
      seen.add(`${d.lean[0]},${d.lean[1]}`)
    }
    expect(seen.size).toBe(SOLO.dents.length)
  })

  it('is not pushed to within 36 px of the well of a cap that is knocked off: the burn in an empty well would leap onto it', () => {
    for (const d of SOLO.dents) {
      const k = seatOf(d.key)
      for (const p of SOLO.pops) {
        const dx = Math.max(k.x + d.push[0] - p.on[0], 0, p.on[0] - (k.x + d.push[0] + k.w))
        const dy = Math.max(k.y + d.push[1] - p.on[1], 0, p.on[1] - (k.y + d.push[1] + k.h))
        expect(Math.hypot(dx, dy), `${d.key} by the well of ${keyOf(p.on[0], p.on[1])}`).toBeGreaterThan(38)
      }
    }
  })
})

describe('a cap knocked off its key', () => {
  it('comes to rest clear of the field and of the page\'s small line, and never flies over that line', () => {
    for (const p of SOLO.pops) {
      if (keyOf(p.to[0], p.to[1]) === keyOf(p.on[0], p.on[1])) continue
      expect(p.to[1] - CAP_HALF).toBeGreaterThan(FIELD_LOW)
      expect(p.to[1] + CAP_HALF).toBeLessThan(NOTE.y0)
      // (its way is a straight line on the page: at no twentieth of it does a turned cap reach the line's words)
      for (let i = 0; i <= 20; i++) {
        const x = p.on[0] + ((p.to[0] - p.on[0]) * i) / 20
        const y = p.on[1] + ((p.to[1] - p.on[1]) * i) / 20
        const off = Math.hypot(Math.max(NOTE.x0 - x, 0, x - NOTE.x1), Math.max(NOTE.y0 - y, 0, y - NOTE.y1))
        expect(off, `${keyOf(p.on[0], p.on[1])} at ${Math.round(x)}, ${Math.round(y)}`).toBeGreaterThan(CAP_HALF + 8)
      }
    }
  })

  it('lies whole on the unbroken page or on one plate: no new cap rests on a break of the ground (the 9 of c792c51f lies as it was laid)', () => {
    for (const p of SOLO.pops) {
      const from = keyOf(p.on[0], p.on[1])
      if (keyOf(p.to[0], p.to[1]) === from || from === '9') continue
      expect(offBreak(p.to[0], p.to[1]), from).toBeGreaterThan(Math.hypot(94, 56) / 2 + 20)
    }
  })

  it('has no seat under the slab: the slab throws the caps under it one after the other, and an empty seat would give every later cap another place to fall', () => {
    const b = { x: SOLO.slab.x, y: SOLO.slab.y, w: SLAB.w, h: SLAB.h }
    for (const p of SOLO.pops) {
      const k = seatOf(keyOf(p.on[0], p.on[1]))
      expect(k.x < b.x + b.w && k.x + k.w > b.x && k.y < b.y + b.h && k.y + k.h > b.y, k.name).toBe(false)
    }
  })

  it('lies apart from every other thrown cap', () => {
    const out = SOLO.pops.filter((p) => keyOf(p.to[0], p.to[1]) !== keyOf(p.on[0], p.on[1]))
    for (const a of out) for (const b of out) if (a !== b) expect(Math.hypot(a.to[0] - b.to[0], a.to[1] - b.to[1])).toBeGreaterThan(2 * CAP_HALF)
  })

  it('that only hops comes down in its own seat, twisted by 6 to 10 degrees and no more than 4 px off its middle', () => {
    for (const p of SOLO.pops) {
      if (keyOf(p.to[0], p.to[1]) !== keyOf(p.on[0], p.on[1])) continue
      const degrees = (Math.abs(p.turn) * 180) / Math.PI
      expect(degrees).toBeGreaterThanOrEqual(6)
      expect(degrees).toBeLessThanOrEqual(10)
      expect(Math.hypot(p.to[0] - p.on[0], p.to[1] - p.on[1])).toBeLessThanOrEqual(4)
    }
  })
})
