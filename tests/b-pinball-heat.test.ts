import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { pages } from '../src/pages'
import { filmOf } from '../src/pages/step3/clock'
import { FRENZY, STRIKE, heatOf } from '../src/pages/step3/strikes'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { RealContext } from '../src/real/types'
import type { Shape } from '../src/stage/types'
import { ZONES } from '../src/table/draw'
import { BALL } from '../src/table/layout'
import { FAST, fastAt } from '../src/table/real/ball/fast'
import { BAND, litAt, wear, wideAt } from '../src/table/real/lights/band'
import { FX, strikesIn } from '../src/table/real/lights/fx'
import type { Zone } from '../src/table/real/zone'
import { SOFT, acrossAt, floorRing, unevenAt, youngest } from '../src/table/real/lights/soft'
import { HEAT } from '../src/table/show'

const ringOf = (times: number[]): number[] => times.slice(-STRIKE.ring).flatMap((t, i) => [i + 1, t, 0, 0, 3, 1, 0])
const last = (times: number[]): number => {
  const ring = ringOf(times)
  return heatOf(ring, ring.length - STRIKE.each)
}
const run = (count: number, apart: number, from = 0): number[] => Array.from({ length: count }, (_, i) => from + i * apart)

describe('ruling of 01:48Z: the heat of a run of strikes', () => {
  it('builds evenly from the first strike of a run and is full at the strike that has `full` strikes before it', () => {
    expect(last(run(1, 0.04))).toBe(0)
    for (let n = 1; n <= HEAT.full; n++) expect(last(run(n + 1, 0.04))).toBeCloseTo(n / HEAT.full, 9)
    expect(last(run(HEAT.full + 2, 0.04))).toBe(1)
  })

  it('does not fall while the strikes follow each other inside `run`, however slow the run has become', () => {
    const fast = run(HEAT.full + 1, 0.04)
    const slow = run(6, HEAT.run * 0.8, fast[fast.length - 1]! + HEAT.run * 0.8)
    for (let n = 1; n <= slow.length; n++) expect(last([...fast, ...slow.slice(0, n)])).toBe(1)
  })

  it('falls evenly after the last strike of a run and is nothing at `seconds`', () => {
    const hot = run(STRIKE.ring - 1, 0.04)
    const end = hot[hot.length - 1]!
    expect(last([...hot, end + HEAT.run])).toBe(1)
    expect(last([...hot, end + HEAT.seconds])).toBe(0)
    expect(last([...hot, end + HEAT.seconds * 3])).toBe(0)
    let was = 1
    for (let w = HEAT.run; w <= HEAT.seconds; w += 0.01) {
      const now = last([...hot, end + w])
      expect(now).toBeLessThanOrEqual(was)
      was = now
    }
    const half = (HEAT.run + HEAT.seconds) / 2
    expect(last([...run(HEAT.full + 1, 0.04), run(HEAT.full + 1, 0.04)[HEAT.full]! + half])).toBeCloseTo((0.5 * (HEAT.full + 1)) / HEAT.full, 9)
  })

  it('keeps the last four crossings of the office frenzy in the film at 0.8 or more', () => {
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const to = filmOf(FRENZY.to)
    while (!s.finished && s.time < to) s.advance(1)
    const strikes = s.events.filter((e) => e.name.startsWith('strike:')).map((e) => e.step / stepHz).filter((t) => t >= filmOf(FRENZY.from) && t < to)
    expect(strikes.length).toBeGreaterThan(20)
    for (let back = 0; back < 4; back++) expect(last(strikes.slice(0, strikes.length - back))).toBeGreaterThanOrEqual(0.8)
  })
})

describe('ruling of 01:48Z: the ring a strike lays on the floor is wide, soft and uneven, and two lie at once', () => {
  it('has no light at either edge, the most at `peak`, and falls in small steps', () => {
    expect(acrossAt(0)).toBe(0)
    expect(acrossAt(1)).toBe(0)
    expect(acrossAt(SOFT.peak)).toBe(1)
    for (let i = 0; i < 100; i++) expect(Math.abs(acrossAt((i + 1) / 100) - acrossAt(i / 100))).toBeLessThan(0.06)
    expect(SOFT.wide).toBeGreaterThanOrEqual(0.4)
  })

  it('is uneven round its turn without a jump', () => {
    const round = Array.from({ length: 360 }, (_, i) => unevenAt((i / 360) * Math.PI * 2))
    expect(Math.min(...round)).toBeGreaterThanOrEqual(SOFT.low)
    expect(Math.min(...round)).toBeLessThan(0.5 * Math.max(...round))
    for (let i = 0; i < 360; i++) expect(Math.abs(round[i]! - round[(i + 1) % 360]!)).toBeLessThan(0.08)
  })

  it('carries that light in its corners: nothing on the inner and outer edge, 1 at the most', () => {
    const g = floorRing()
    const p = g.getAttribute('position')
    const c = g.getAttribute('color')
    let most = 0
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i))
      if (Math.abs(r - 1) < 1e-6 || Math.abs(r - 1 + SOFT.wide) < 1e-6) expect(c.getX(i)).toBeCloseTo(0, 9)
      most = Math.max(most, c.getX(i))
    }
    expect(most).toBeCloseTo(1, 6)
  })

  it('draws the youngest rings alone', () => {
    expect([...youngest([0.2, 0.01, 0.1, 0.05], [5, 8, 6, 7])].sort()).toEqual([7, 8].slice(0, SOFT.most))
    expect(youngest([0.1, 0.1, 0.1], [1, 2, 3]).size).toBe(SOFT.most)
    expect([...youngest([0.2], [4])]).toEqual([4])
    expect(youngest([], []).size).toBe(0)
  })
})

describe('ruling of 01:48Z: the lamp on the arrow in a fast ball', () => {
  it('is whole under the first speed, at its least from the second, and falls evenly between', () => {
    const [from, to] = FAST.from as [number, number]
    expect(fastAt(0)).toBe(0)
    expect(fastAt(from)).toBe(0)
    expect(fastAt(to)).toBe(1)
    expect(fastAt(FRENZY.speed)).toBe(1)
    for (let v = from; v < to; v += 0.5) expect(fastAt(v + 0.5) - fastAt(v)).toBeCloseTo(0.5 / (to - from), 9)
  })
})

describe('ruling of 02:05Z: the fine lines at the rim of a fast ball', () => {
  it('keep a share of their light at speed and all of it on a slow ball', () => {
    expect(FAST.rim).toBeGreaterThan(0)
    expect(FAST.rim).toBeLessThan(0.6)
    expect(FAST.glint).toBeGreaterThan(0)
    expect(FAST.arrow).toBeGreaterThanOrEqual(0.5)
    expect(FAST.arrow).toBeLessThan(1)
    expect(FAST.glint).toBeLessThan(0.6)
    expect(SOFT.level).toBeGreaterThanOrEqual(1)
  })
})

describe('ruling of 02:05Z: the thin band the held ball wears is uneven round its turn and turns slowly', () => {
  const round = Array.from({ length: 720 }, (_, i) => (i / 720) * Math.PI * 2)

  it('is between 0.6 and 1.6 of the even width, and reaches both', () => {
    const wide = round.map(wideAt)
    expect(Math.min(...wide)).toBeCloseTo(0.6, 3)
    expect(Math.max(...wide)).toBeCloseTo(1.6, 3)
    expect(BAND.wide).toEqual([0.6, 1.6])
  })

  it('has two or three brighter arcs with a fade between and no jump', () => {
    const lit = round.map(litAt)
    let arcs = 0
    for (let i = 0; i < lit.length; i++) if (lit[i]! > lit[(i + lit.length - 1) % lit.length]! && lit[i]! >= lit[(i + 1) % lit.length]! && lit[i]! > 0.9) arcs++
    expect(arcs).toBeGreaterThanOrEqual(2)
    expect(arcs).toBeLessThanOrEqual(3)
    expect(Math.max(...lit)).toBeCloseTo(1, 3)
    expect(Math.min(...lit)).toBeCloseTo(BAND.low, 3)
    for (let i = 0; i < lit.length; i++) expect(Math.abs(lit[i]! - lit[(i + 1) % lit.length]!)).toBeLessThan(0.03)
  })

  it('writes that into the ring: the band keeps its radius, its sides move, a fast ball wears the halo level all round, and the pattern turns with time', () => {
    const sides = 32
    const make = (): THREE.BufferGeometry => {
      const g = new THREE.RingGeometry(1, 2, sides, 2)
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 3), 3))
      return g
    }
    const row = [sides + 1, sides + 1]
    const g = make()
    wear(g, row, 10, 1, [1, 2, 4], 0.3, 1, 0)
    const flat = g.userData.flat as Float32Array
    const c = g.getAttribute('color')
    const widths: number[] = []
    const lights: number[] = []
    for (let i = 0; i <= sides; i++) {
      const inner = Math.hypot(flat[i * 3]!, flat[i * 3 + 1]!)
      const outer = Math.hypot(flat[(2 * (sides + 1) + i) * 3]!, flat[(2 * (sides + 1) + i) * 3 + 1]!)
      expect((inner + outer) / 2).toBeCloseTo(10, 5)
      widths.push(outer - inner)
      lights.push(c.getX(sides + 1 + i))
      expect(c.getZ(sides + 1 + i)).toBeCloseTo(c.getX(sides + 1 + i) * 4, 5)
    }
    expect(Math.min(...widths)).toBeGreaterThanOrEqual(0.6 - 1e-6)
    expect(Math.max(...widths)).toBeLessThanOrEqual(1.6 + 1e-6)
    expect(Math.max(...widths) - Math.min(...widths)).toBeGreaterThan(0.8)
    expect(Math.max(...lights)).toBeLessThanOrEqual(1 + 1e-6)
    expect(Math.min(...lights)).toBeGreaterThanOrEqual(0.3 + 0.7 * BAND.low - 1e-6)
    expect(widths[0]).toBeCloseTo(widths[sides]!, 6)
    expect(lights[0]).toBeCloseTo(lights[sides]!, 6)
    const fast = make()
    wear(fast, row, 10, 1, [1, 2, 4], 0.3, 0, 0)
    for (let i = 0; i <= sides; i++) expect(fast.getAttribute('color').getX(sides + 1 + i)).toBeCloseTo(0.3, 6)
    const later = make()
    wear(later, row, 10, 1, [1, 2, 4], 0.3, 1, 1)
    const moved = Array.from({ length: sides }, (_, i) => Math.abs(later.getAttribute('color').getX(sides + 1 + i) - lights[i]!))
    expect(Math.max(...moved)).toBeGreaterThan(0.05)
    expect(BAND.turn).toBeLessThanOrEqual(0.15)
  })
})

describe('found at 02:07Z: the ball with the arrow in it is no strike', () => {
  it('is left out of the strikes of its floor, so a frenzy flag between two steps cannot be read as a serial', () => {
    const zone = ZONES.find((z) => z.id === 'office') ?? ZONES[1]!
    const y = (zone.y + zone.h / 2) * BALL
    const at = (id: string, v: number[]): Shape => ({ id, part: 'table-lights', kind: 'box', x: 0, y, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v })
    const list = [at('fx.7', [0.1, 3, 1, 7, 1]), at('fx.hero', [900, 400, 800, 0.5, 30]), at('fx.8', [0.05, 3, 1, 8, 1])]
    const got = strikesIn({ list } as unknown as RealContext, { id: zone.id } as unknown as Zone)
    expect(got.map((s) => s.id)).toEqual(['fx.7', 'fx.8'])
    expect(FX.strikes).toBe(14)
  })
})

describe('ruling of 03:00Z: the samples the blur takes between two steps where the frenzy flag changes', () => {
  it('give the ball a flag that is no whole number at 20.204 and 22.504 s, and no strike of any floor has a serial that is no whole number', () => {
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    for (const edge of [filmOf(FRENZY.from), filmOf(FRENZY.to)]) {
      const step = Math.round(edge * stepHz)
      let between = 0
      for (let n = step - 4; n <= step + 4; n++) {
        for (const part of [0.25, 0.5, 0.75]) {
          const frame = s.frameAt((n + part) / stepHz)
          const hero = frame.list.find((shape) => shape.id === 'fx.hero')
          expect(hero).toBeDefined()
          const flag = hero!.v![3]!
          if (flag > 0 && flag < 1) between++
          for (const zone of ZONES) {
            const got = strikesIn({ list: frame.list } as unknown as RealContext, { id: zone.id } as unknown as Zone)
            expect(got.some((shape) => shape.id === 'fx.hero')).toBe(false)
            for (const shape of got) expect(Number.isInteger(shape.v![3]!)).toBe(true)
          }
        }
      }
      expect(between).toBe(3)
    }
  })
})
