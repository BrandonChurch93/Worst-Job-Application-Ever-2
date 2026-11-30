import { describe, expect, it } from 'vitest'
import { finishState, SCALE, type FinishInput } from '../src/boss/finish/acting'
import { BEAM } from '../src/boss/finish/fx'
import { atPalms } from '../src/boss/finish/index'
import { palmsAt } from '../src/cursor/stand/rig'
import { beamHit, headAt, LAND, TONGUE, TUBE } from '../src/boss/finish/tube'
import { THROUGH } from '../src/boss/look1/kit'
import { CARRIED } from '../src/boss/look1/fx'
import { BTN } from '../src/boss/look1/numbers'
import { BREAKS, HEAD, K, STRIKE, struck } from '../src/boss/look1/pose'
import { SHOUT } from '../src/boss/tune'

describe('the beam as a tube of light (order of 4:44 PM MT)', () => {
  const far = 410
  it('the head that is seen is quick: it strikes 10 to 14 frames after the fire mark, and one word puts back the slow head of 48.9 frames', () => {
    expect(HEAD.pace).toBe('quick')
    expect(LAND).toBe(HEAD.quick)
    expect(LAND * 60).toBeGreaterThanOrEqual(10)
    expect(LAND * 60).toBeLessThanOrEqual(14)
    expect(HEAD.slow * 60).toBeCloseTo(48.9, 1)
    expect(headAt(27 / 60, far)).toBeGreaterThan(far)
    expect(headAt(LAND, far)).toBeCloseTo(far, 6)
    expect(headAt(0, far)).toBe(0)
  })
  it('the head never goes back and goes on past the boss', () => {
    let last = 0
    for (let f = 0; f <= 240; f++) {
      const at = headAt(f / 60, far)
      expect(at).toBeGreaterThanOrEqual(last)
      last = at
    }
    expect(headAt(LAND + 0.5, far)).toBeCloseTo(far + 0.5 * TUBE.speed, 6)
    expect(headAt(1, null)).toBeGreaterThan(TUBE.reach)
  })
  it('the stage keeps its own number for the lag of the burn and of the five breaks', () => {
    expect(BEAM.speed).toBe(4200)
  })
  it('the look of the burn waits for the strike and is level with the stage again before the first blow', () => {
    const blast = SHOUT.gone - SHOUT.fire
    for (const lag of [0.08, 0.098, 0.11]) expect(Math.abs((LAND - lag) / (blast - lag) - STRIKE[0])).toBeLessThan(0.01)
    expect(struck(0)).toBe(0)
    expect(struck(STRIKE[0])).toBe(0)
    expect(struck(STRIKE[1])).toBeCloseTo(STRIKE[1], 9)
    expect(STRIKE[1]).toBeLessThan(BREAKS[0] - 0.1)
    let last = 0
    for (let g = 0; g <= 1.0001; g += 0.005) {
      const at = struck(g)
      expect(at).toBeGreaterThanOrEqual(last)
      if (g >= STRIKE[1]) expect(at).toBeCloseTo(g, 9)
      last = at
    }
  })
  it('the way to the button is measured along the aim', () => {
    expect(beamHit({ x: 100, y: 50, z: 0, aim: 0, open: 1, power: 1, age: 0, keep: { x: 400, y: 90 } })).toBeCloseTo(300, 6)
    expect(beamHit({ x: 100, y: 50, z: 0, aim: 0, open: 1, power: 1, age: 0, keep: null })).toBeNull()
  })
  it('the ball and the root of the beam stand between the palms and ride them without a jump', () => {
    const M = { arms: 0, charge: 0.1, thrust: 3.68, fire: 4.13, end: 6.26 }
    const at = (time: number): FinishInput => ({ time, arrow: { x: 520, y: 500 }, marks: M, target: { x: 960, y: 650 }, button: { x: 960, y: 650 }, charge: Math.min(1, Math.max(0, (time - M.charge) / (M.fire - M.charge - 0.3))), shot: 1 })
    let last: { x: number; y: number; z: number } | null = null
    let most = 0
    let seen = 0
    for (let t = 2.2; t <= M.end - 0.1; t += 1 / 60) {
      const s = finishState(at(t))
      const fx = atPalms(s)
      const root = fx.beam ?? fx.ball
      const p = palmsAt(s.pose)
      if (!root || !p) { last = null; continue }
      expect(Math.hypot(root.x - p.x, root.y - p.y, root.z - p.z)).toBeLessThan(1e-9)
      if (!fx.beam) { last = null; continue }
      if (last) most = Math.max(most, Math.hypot(root.x - last.x, root.y - last.y, root.z - last.z))
      last = { x: root.x, y: root.y, z: root.z }
      seen++
    }
    expect(seen).toBeGreaterThan(100)
    expect(most).toBeLessThan(12)
    console.log('MOST PX A FRAME', most.toFixed(2), 'FRAMES', seen)
  })
})

describe('what stands inside the tube is laid dark over its near wall', () => {
  it('the dark shape follows the tube: its line lies at the tube\'s height, it ends inside the tube\'s radius, and it is drawn after the walls and before the tongues', () => {
    const r = TUBE.radius * SCALE
    expect(THROUGH.high).toBeCloseTo(r * TUBE.lift, 0)
    expect(THROUGH.inside[0]).toBeGreaterThan(THROUGH.inside[1])
    expect(THROUGH.inside[0]).toBeLessThanOrEqual(r * 1.1)
    expect(THROUGH.inside[1]).toBeGreaterThanOrEqual(r * 0.8)
    expect(THROUGH.order).toBeGreaterThan(TONGUE.over + 1.5)
    expect(THROUGH.order).toBeLessThan(TONGUE.over + 2)
    expect(THROUGH.strong).toBeGreaterThan(0.5)
    expect(THROUGH.strong).toBeLessThan(1)
  })
  it('from above the reach is wider, and the Submit button is laid over in orange at full, over the thrown pieces and under the tongues, until the beam thins', () => {
    expect(THROUGH.above[0]).toBeGreaterThan(0.7)
    expect(THROUGH.above[1]).toBeGreaterThan(THROUGH.above[0])
    expect(THROUGH.above[1]).toBeLessThanOrEqual(1)
    expect(THROUGH.above[2]).toBeGreaterThan(1)
    expect(THROUGH.kept.strong).toBe(1)
    expect(THROUGH.kept.colour[0]).toBeGreaterThan(2 * THROUGH.kept.colour[1])
    expect(THROUGH.kept.colour[1]).toBeGreaterThan(2 * THROUGH.kept.colour[2])
    expect(THROUGH.kept.order).toBeGreaterThan(THROUGH.order + 0.1)
    expect(THROUGH.kept.order).toBeLessThan(TONGUE.over + 2)
    expect(THROUGH.kept.off[0]).toBeGreaterThan(0)
    expect(THROUGH.kept.heat).toBe(0)
    expect(Math.max(...THROUGH.kept.rim)).toBeLessThan(0.1)
    expect(Math.min(...THROUGH.kept.light)).toBeGreaterThanOrEqual(0.9)
    expect(THROUGH.kept.light[2]).toBeGreaterThanOrEqual(THROUGH.kept.light[0])
    expect(THROUGH.kept.lit[0] * THROUGH.kept.lit[1] + THROUGH.kept.near[0]).toBeLessThan(0.5)
    expect(THROUGH.kept.near[1]).toBeCloseTo((BTN.w * K / 2) * SCALE, 0)
    expect(THROUGH.kept.off[1]).toBeLessThanOrEqual(16 / 60 + 0.005)
  })
})

describe('what each blow throws down the beam', () => {
  it('the pieces start past the body\'s middle, only ever go downstream, are far down the beam when they end, and end before the beam does', () => {
    const run = (v: number, t: number): number => CARRIED.from[0][0] + v * (t + CARRIED.more * t * t)
    expect(CARRIED.from[0][0]).toBeGreaterThan(0)
    let last = 0
    for (let f = 0; f <= CARRIED.life * 60; f++) {
      const at = run(CARRIED.speed[0], f / 60)
      expect(at).toBeGreaterThanOrEqual(last)
      last = at
    }
    expect(run(CARRIED.speed[0], CARRIED.life)).toBeGreaterThan(1400)
    expect(Math.round((BREAKS[4] - BREAKS[3]) * 60 * 3.3) + CARRIED.life * 60).toBeLessThanOrEqual(20 + 44)
    expect(CARRIED.sides).toBeGreaterThan(0)
    expect(CARRIED.sides).toBeLessThan(0.5)
    expect(CARRIED.from[2][0]).toBeGreaterThan(THROUGH.high - TUBE.radius * SCALE)
    expect(CARRIED.from[2][1]).toBeLessThan(THROUGH.high + TUBE.radius * SCALE)
  })
  it('they are thin plates, the ones that leave by the wall go slower down the beam and still only downstream, and no level throws fewer than before', () => {
    expect(CARRIED.thin[1]).toBeLessThan(0.2)
    expect(CARRIED.from[0][0]).toBeGreaterThanOrEqual((BTN.w * K / 2) * SCALE)
    expect(CARRIED.thin[0]).toBeGreaterThan(0)
    expect(CARRIED.slow).toBeGreaterThan(0)
    expect(CARRIED.slow).toBeLessThan(1)
    expect(CARRIED.share).toBeGreaterThanOrEqual(0.4)
    expect(CARRIED.share).toBeLessThanOrEqual(1)
    expect(CARRIED.cut[0]).toBeGreaterThan(0)
    expect(CARRIED.cut[1]).toBeLessThan(0.5)
    expect(CARRIED.steel[0]).toBeGreaterThan(CARRIED.dark[0])
    expect(CARRIED.steel[0]).toBeLessThan(0.5)
  })
})
