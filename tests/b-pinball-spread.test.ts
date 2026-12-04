import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { SHUT, SPREAD, shutWait, spreadFrom } from '../src/pages/step3/shutter'

const PER = Math.round(stepHz / config.film.fps)
const OPEN = Math.ceil((PER * config.film.shutterDegrees) / 360)
const TURN = 6.283185307179586

describe('the arrow and the film\'s shutter', () => {
  it('waits to the first step the open shutter does not see, and not at all on a step it does not see', () => {
    for (let frame = 0; frame < 5; frame++) {
      for (let j = 0; j < PER; j++) {
        const wait = shutWait((frame * PER + j) / stepHz)
        expect(wait).toBe(SHUT.on === 1 && j < OPEN ? OPEN - j : 0)
        if (SHUT.on === 1) expect((j + wait) % PER).toBeGreaterThanOrEqual(OPEN)
      }
    }
  })

  it('spreads a blow\'s turn so that no film frame turns the arrow further than the most', () => {
    for (const [from, turn] of [[0.184, 2.473], [1.86, -1.1], [3.0, -3.0], [0.2, 0.25], [-0.668, -1.108]] as const) {
      const d = spreadFrom(from, turn, 15, 0.66)
      const far = Math.abs(d[3]! - d[2]!)
      expect(far).toBeLessThanOrEqual(Math.PI + 1e-9)
      expect(Math.abs(((d[3]! - turn) / TURN) - Math.round((d[3]! - turn) / TURN))).toBeLessThan(1e-9)
      expect(d[1]!).toBeGreaterThanOrEqual(1)
      expect((far / d[1]!) * PER).toBeLessThanOrEqual(SPREAD.most + 1e-9)
      if (d[1]! > 1) expect((far / (d[1]! - 1)) * PER).toBeGreaterThan(SPREAD.most)
      expect(d[0]).toBe(0)
      expect(d[5]).toBe(0.66)
      expect(d[6]).toBe(turn)
    }
  })

  it('turns 131 degrees over three frames', () => {
    expect(spreadFrom(0, 2.289, 15, 0.66)[1]).toBe(3 * PER)
    expect(SPREAD.most).toBeLessThanOrEqual(Math.PI / 4 + 1e-4)
  })

  it('presses the length on a step the open shutter does not see', () => {
    for (let j = 0; j < PER; j++) {
      const time = (900 * PER + j) / stepHz
      const at = spreadFrom(0, 1, time, 0.66)[4]!
      expect(Math.round(at * stepHz) % PER).toBeGreaterThanOrEqual(SHUT.on === 1 ? OPEN : j)
      expect(at - time).toBeLessThanOrEqual(OPEN / stepHz + 1e-9)
    }
  })
})
