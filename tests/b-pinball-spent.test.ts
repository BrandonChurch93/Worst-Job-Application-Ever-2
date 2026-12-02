import { describe, expect, it } from 'vitest'
import * as film from '../src/config'
import { MOVES } from '../src/pages/step3/moves'
import { PARTED, SPENT, borne, cardUp, leaves, restView, rested, spentShots, tipped, view, way } from '../src/pages/step3/spent'
import { PARTING, stateOf } from '../src/table/real/ball'
import type { Shape } from '../src/stage/types'

const DUE = 0.7
const PRESS = 40
const POSE = { eye: [3, 40, 9] as [number, number, number], target: [3, 30, 0] as [number, number, number] }
const FAR = { eye: [0, 0, 30] as [number, number, number], target: [0, 0, 0] as [number, number, number] }

describe('change note 013 item 7: the rest on the result screen stands behind the film\'s own switch', () => {
  it('has three views of its own, each a move from a place given', () => {
    const shots = MOVES.filter((m) => restView(m.shot))
    expect(shots.map((m) => m.shot).sort()).toEqual(['spent-above', 'spent-lean', 'spent-near'])
    for (const m of shots) expect(m.from).toBeDefined()
  })

  it('is the scene as built where the film gives no seconds for the rest', () => {
    if ((film as { PINBALL_REST?: number }).PINBALL_REST) return
    expect(view).toBe('straight')
    expect(rested).toBe(0)
    expect(spentShots(PRESS)).toEqual([])
    expect(cardUp(DUE, DUE)).toBe(true)
    expect(cardUp(DUE - SPENT.hair, DUE)).toBe(false)
    expect(leaves(0)).toBe(false)
    expect(way(null, 0.3, 0.5)).toBe(0.5)
    expect(SPENT.leave[0]).toBe(1.2)
    expect(SPENT.travel[0]).toBe(0.9)
  })

  it('carries only the near view with the ball, whole', () => {
    expect(borne('street-low', POSE, [9, 9], [1, 1])).toBe(POSE)
    const b = borne('spent-near', POSE, [5, 7], [1, 1])
    expect(b.eye).toEqual([POSE.eye[0] + 4, POSE.eye[1] + 6, POSE.eye[2]])
    expect(b.target).toEqual([POSE.target[0] + 4, POSE.target[1] + 6, POSE.target[2]])
  })

  it('goes from one view to the other in one move, each end as it was given', () => {
    const a = tipped(FAR.eye, FAR.target, POSE.eye, POSE.target, 0)
    const z = tipped(FAR.eye, FAR.target, POSE.eye, POSE.target, 1)
    for (let i = 0; i < 3; i++) {
      expect(a.eye[i]).toBeCloseTo(FAR.eye[i]!, 6)
      expect(a.target[i]).toBeCloseTo(FAR.target[i]!, 6)
      expect(z.eye[i]).toBeCloseTo(POSE.eye[i]!, 6)
      expect(z.target[i]).toBeCloseTo(POSE.target[i]!, 6)
    }
    let last = Math.hypot(FAR.eye[0] - FAR.target[0], FAR.eye[1] - FAR.target[1], FAR.eye[2] - FAR.target[2])
    for (let k = 1; k <= 10; k++) {
      const p = tipped(FAR.eye, FAR.target, POSE.eye, POSE.target, k / 10)
      const far = Math.hypot(p.eye[0] - p.target[0], p.eye[1] - p.target[1], p.eye[2] - p.target[2])
      expect(far).toBeLessThan(last)
      last = far
    }
  })

  it('gives the ball two numbers for the shell that it reads only when both are there, and that end before the sinking as built would hide it', () => {
    const shell = (v: number[]): Shape => ({ v }) as unknown as Shape
    expect(stateOf(shell([0.5, 9, 0, 0, 0, 9])).parted).toBeUndefined()
    expect(stateOf(shell([0.5, 9, 0, 0, 0, 9, 0, PARTED[0]!])).parted).toBeUndefined()
    expect(stateOf(shell([0.5, 9, 0, 0, 0, 9, 0, ...PARTED])).parted).toEqual(PARTED)
    expect(stateOf(shell([0.5, 9, 0, 0, 0, 9, 0, ...PARTED])).jaws).toBeUndefined()
    expect(PARTED).toHaveLength(2)
    expect(PARTED[0]! - PARTED[1]!).toBeGreaterThan(0)
    expect(PARTED[0]!).toBeLessThan(PARTING.fades)
  })
})
