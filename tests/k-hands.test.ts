import { describe, expect, it } from 'vitest'
import { finishState, type FinishInput } from '../src/boss/finish/acting'
import { POSES, mixPose } from '../src/cursor/stand/rig'

const M = { arms: 0, charge: 0.1, thrust: 3.68, fire: 4.13, end: 6.26 }
const at = (time: number): FinishInput => ({ time, arrow: { x: 520, y: 500 }, marks: M, target: { x: 960, y: 650 }, charge: Math.min(1, Math.max(0, (time - M.charge) / (M.fire - M.charge - 0.3))), shot: 1 })

describe('the two hands of the standing arrow as one jaw', () => {
  it('is a cage at the hip in the charge and an open jaw toward the target at the fire', () => {
    for (const p of [POSES.charge0, POSES.charge1, POSES.coil]) {
      expect(p.jaw).toBe(1)
      expect(p.gape!).toBeLessThan(1)
      expect(Math.cos(p.bear!)).toBeLessThan(-0.7)
      expect((p.hands[0][0] + p.hands[1][0]) / 2).toBeLessThan(p.hip[0] - 20)
      expect(p.hands[0][1]).toBeGreaterThan(p.hands[1][1])
    }
    for (const p of [POSES.aim, POSES.fire, POSES.fireOver]) {
      expect(p.jaw).toBe(1)
      expect(p.gape!).toBeGreaterThan(1.3)
      expect(p.bear).toBe(0)
      expect(p.hands[0][1]).toBeGreaterThan(p.hands[1][1])
    }
  })

  it('has no jaw in the poses that are not the charge or the fire, and mixes into one', () => {
    for (const p of [POSES.lying, POSES.ready, POSES.power, POSES.spent, POSES.knees, POSES.fistUp, POSES.blow]) expect((p as { jaw?: number }).jaw ?? 0).toBe(0)
    const half = mixPose(POSES.ready, POSES.charge1, 0.5)
    expect(half.jaw).toBeCloseTo(0.5, 9)
    expect(half.gape).toBeCloseTo(POSES.charge1.gape!, 9)
    expect(half.bear).toBeCloseTo(POSES.charge1.bear!, 9)
  })

  it('keeps the hands joined from the deep charge through the thrust to the end of the beam, in one turn', () => {
    let last = Infinity
    for (let t = 2.2; t <= M.end - 0.1; t += 1 / 60) {
      const p = finishState(at(t)).pose
      expect(p.jaw ?? 0).toBeGreaterThan(0.999)
      if (t >= M.thrust && t <= M.fire) {
        expect(p.bear!).toBeLessThanOrEqual(Math.max(last, 2.8) + 1e-9)
        last = Math.min(last, p.bear!)
      }
    }
    expect(finishState(at(M.fire + 0.4)).pose.bear).toBeCloseTo(0, 6)
    expect(finishState(at(M.fire + 0.4)).pose.gape!).toBeGreaterThan(1.3)
  })

  it('pulls both arms straight within three frames of the thrust and keeps them straight while the beam burns', () => {
    const taut = (t: number): number => finishState(at(t)).pose.taut ?? 0
    let first = -1
    let full = -1
    for (let f = 0; f < 40 && full < 0; f++) {
      const k = taut(M.thrust + f / 60)
      if (k > 0 && first < 0) first = f
      if (k > 0.999) full = f
    }
    expect(first).toBeGreaterThanOrEqual(0)
    expect(full - first).toBeLessThanOrEqual(3)
    for (let t = M.thrust + full / 60; t <= M.end; t += 1 / 60) expect(taut(t)).toBeGreaterThan(0.999)
    expect(taut(M.charge + 2)).toBe(0)
    expect(taut(M.end + 0.6)).toBe(0)
    for (const p of [POSES.lying, POSES.ready, POSES.power, POSES.charge1, POSES.coil, POSES.spent, POSES.knees]) expect((p as { taut?: number }).taut ?? 0).toBe(0)
  })
})
