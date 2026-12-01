import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { BAND, FILM_HALO, fade, trailAt } from '../src/table/real/lights/band'

const TURN = Math.PI * 2
const round = Array.from({ length: 1440 }, (_, i) => (i / 1440) * TURN)
const rows = Array.from({ length: 25 }, (_, j) => j / 24)

describe('order of 20:28Z, point 3: the film halo is light left behind, arcs that thin to nothing and break up', () => {
  it('stays between nothing and all of the light, is whole somewhere in every arc, and closes on itself without a jump', () => {
    let most = 0
    for (const a of rows) {
      for (const w of round) {
        const k = trailAt(w, a)
        expect(k).toBeGreaterThanOrEqual(0)
        expect(k).toBeLessThanOrEqual(1)
        most = Math.max(most, k)
      }
      expect(trailAt(0, a)).toBeCloseTo(trailAt(TURN, a), 9)
      expect(trailAt(1.3, a)).toBeCloseTo(trailAt(1.3 - TURN, a), 9)
    }
    expect(most).toBeGreaterThan(0.95)
  })

  it('has as many arcs as the band, each with no light at all between it and the next', () => {
    const lit = round.map((w) => Math.max(...rows.map((a) => trailAt(w, a))))
    let arcs = 0
    for (let i = 0; i < lit.length; i++) if (lit[i]! > 0.5 && lit[(i + lit.length - 1) % lit.length]! <= 0.5) arcs++
    expect(arcs).toBe(BAND.arcs)
    let dark = 0
    for (let i = 0; i < lit.length; i++) if (lit[i]! < 1e-6 && lit[(i + lit.length - 1) % lit.length]! >= 1e-6) dark++
    expect(dark).toBeGreaterThanOrEqual(BAND.arcs)
  })

  it('gives every arc a front and a tail: most of its light lies in the fifth of it at the head, and the tail is longer than the front', () => {
    const sum = round.map((w) => rows.reduce((s, a) => s + trailAt(w, a), 0))
    const peaks: number[] = []
    for (let i = 0; i < sum.length; i++) {
      const lo = sum[(i + sum.length - 1) % sum.length]!
      if (sum[i]! > 0.6 * Math.max(...sum) && sum[i]! > lo && sum[i]! >= sum[(i + 1) % sum.length]!) peaks.push(i)
    }
    expect(peaks.length).toBeGreaterThanOrEqual(BAND.arcs)
    const least = Math.max(...sum) * 0.02
    for (const p of peaks.filter((q) => sum[q]! > 0.9 * Math.max(...sum))) {
      let ahead = 0
      while (sum[(p + ahead) % sum.length]! > least) ahead++
      let behind = 0
      while (sum[(p - behind + sum.length) % sum.length]! > least) behind++
      expect(behind).toBeGreaterThan(ahead * 2)
    }
    expect(FILM_HALO.head).toBeGreaterThan(0.5)
  })

  it('narrows toward its tail: the threads at the rims of the halo are shorter than those in its middle', () => {
    const long = (a: number): number => round.filter((w) => trailAt(w, a) > 0.05).length
    const mean = (from: number, to: number): number => {
      const of = rows.filter((a) => a >= from && a <= to)
      return of.reduce((s, a) => s + long(a), 0) / of.length
    }
    const middle = mean(0.3, 0.7)
    const rims = (mean(0, 0.13) + mean(0.87, 1)) / 2
    expect(middle).toBeGreaterThan(rims * 1.15)
  })

  it('breaks up: along one thread the light comes in more pieces than there are arcs, of unequal length', () => {
    const runs: number[] = []
    for (const a of [0.3, 0.5, 0.7]) {
      let run = 0
      for (let i = 0; i <= round.length; i++) {
        const on = i < round.length && trailAt(round[i]!, a) > 0.02
        if (on) run++
        else if (run > 0) {
          runs.push(run)
          run = 0
        }
      }
    }
    expect(runs.length).toBeGreaterThan(3 * BAND.arcs)
    expect(Math.max(...runs)).toBeGreaterThan(3 * Math.min(...runs))
  })

  it('is written into every corner of the ring, turns with time, and leaves the thin band to a slow ball', () => {
    const sides = 48
    const levels = [0, 0.1, 1, 0.1, 0]
    const make = (): THREE.BufferGeometry => {
      const g = new THREE.RingGeometry(1, 2, sides, levels.length - 1)
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 3), 3))
      return g
    }
    const row = [2 * (sides + 1), sides + 1]
    const g = make()
    fade(g, row, levels, [1, 2, 4], 0.3, 0, 0)
    const c = g.getAttribute('color')
    for (let i = 0; i <= sides; i++) {
      const way = (i / sides) * TURN
      expect(c.getX(sides + 1 + i)).toBeCloseTo(0.1 * trailAt(way, 0.25), 6)
      expect(c.getX(2 * (sides + 1) + i)).toBeCloseTo(0.3 * trailAt(way, 0.5), 6)
      expect(c.getZ(2 * (sides + 1) + i)).toBeCloseTo(4 * c.getX(2 * (sides + 1) + i), 6)
      expect(c.getX(i)).toBe(0)
    }
    const later = make()
    fade(later, row, levels, [1, 2, 4], 0.3, 0, 1)
    const moved = Array.from({ length: sides }, (_, i) => Math.abs(later.getAttribute('color').getX(2 * (sides + 1) + i) - c.getX(2 * (sides + 1) + i)))
    expect(Math.max(...moved)).toBeGreaterThan(0.02)
    const slow = make()
    fade(slow, row, levels, [1, 2, 4], 0.3, 1, 0)
    for (let i = 0; i <= sides; i++) expect(slow.getAttribute('color').getX(2 * (sides + 1) + i)).toBeGreaterThanOrEqual(0.7 * BAND.low - 1e-9)
  })
})
