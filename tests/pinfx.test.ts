// The effects of the pinball scene hang on the scene's events by kind and id, never on a frame number, and they are in the film alone.
import { describe, expect, it } from 'vitest'
import { BALL } from '../src/table/layout'
import { FIRE, TRACK } from '../src/table/pinfx'
import { burning, burnsOf, BURNS, EVENTS, marksOf, pinfxShapes, pinfxStep, wasAt, type SceneEvent } from '../src/pages/step3/pinfx'
import type { Shape } from '../src/stage/types'

const ev = (second: number, kind: string, ball = 0, more: Partial<SceneEvent> = {}): SceneEvent => ({ frame: 0, second, kind, ball, ...more })

describe('the burning ball', () => {
  it('catches fire at the kick under the sign and at no other moment', () => {
    const kick = EVENTS.find((e) => e.kind === FIRE.light)!
    expect(kick).toBeDefined()
    expect(BURNS[0]![0]).toBe(0)
    expect(BURNS[0]![1]).toBe(kick.second)
    expect(burning(0, kick.second - 0.01).level).toBe(0)
    expect(burning(0, kick.second + FIRE.rise + 0.01).level).toBe(1)
    const end = EVENTS.find((e) => FIRE.out.includes(e.kind) && e.second > kick.second)!
    expect(burning(0, end.second - 0.01).level).toBe(1)
    expect(burning(0, end.second + FIRE.die + 0.01).level).toBe(0)
  })

  it('follows the events when they move: no frame number is read', () => {
    const moved = [ev(3, 'firehouse-kick'), ev(4, 'ball-launch', 2), ev(5, 'ball-gone', 2), ev(1, 'ball-launch', 1), ev(2, 'ball-gone', 1), ev(9, 'drain')]
    expect(burnsOf(moved)).toEqual([[0, 3, 9], [2, 4, 5]])
    expect(burnsOf([ev(1, 'drain')])).toEqual([])
  })

  it('leaves a mark only where a burning ball struck the floor of the table', () => {
    const moved = [ev(1, 'strike', 0, { id: 'a', x: 1, y: 30 }), ev(3, 'firehouse-kick'), ev(4, 'strike', 0, { id: 'b', x: 2, y: 31 }), ev(5, 'strike', 0, { id: 'street.highway', x: 2, y: 31 }), ev(6, 'strike', 1, { id: 'c', x: 2, y: 31 }), ev(9, 'drain')]
    expect(marksOf(moved, burnsOf(moved))).toEqual([[3, 4, 2, 31, 0]])
  })
})

describe('the join with the live site', () => {
  it('has nothing of the effects left when the scene leaves the table, so the film hands the page back as the live site has it', () => {
    const open = EVENTS.find((e) => e.kind === 'ball-open')!
    let track: number[] | undefined
    for (let step = Math.round((open.second - 0.5) * 240); step <= Math.round((open.second + 1) * 240); step++) track = pinfxStep(track, step / 240, [{ mode: 'plane', x: 3, y: 50, z: 0 }])
    for (const t of [open.second, open.second + 0.01, open.second + 1]) {
      const out: Shape[] = []
      pinfxShapes(out, track, t)
      expect(out).toEqual([])
    }
  })
})

describe('the way the balls went', () => {
  const ball = (x: number) => ({ mode: 'plane', x, y: 40, z: 0 })
  it('keeps one row a film frame, at most TRACK.points of them, as plain numbers', () => {
    let track: number[] | undefined
    for (let step = 0; step < 400; step++) track = pinfxStep(track, step / 240, [ball(step / 240), { mode: 'none', x: 0, y: 0, z: 0 }])
    expect(track!.length).toBe(1 + TRACK.points * 7)
    expect(track!.every((v) => Number.isFinite(v))).toBe(true)
    const at = wasAt(track!, 0, 399 / 240, 0.5)!
    expect(at[0] / BALL).toBeCloseTo(399 / 240 - 0.5, 3)
    expect(wasAt(track!, 1, 399 / 240, 0.1)).toBeNull()
    expect(wasAt(track!, 0, 399 / 240, 5)).toBeNull()
  })

  it('draws nothing without a track, so nothing on the live site, where the page never keeps one', () => {
    const out: Shape[] = []
    pinfxShapes(out, undefined, BURNS[0]![1] + 1)
    expect(out).toEqual([])
  })

  it('hands the fire the way the ball came, and stops the coins while it burns', () => {
    const t = BURNS[0]![1] + 1
    let track: number[] | undefined
    for (let step = Math.round((t - 1) * 240); step <= Math.round(t * 240); step++) track = pinfxStep(track, step / 240, [ball(step / 240)])
    const coin: Shape = { id: 'fx.7', part: 'table-lights', kind: 'box', x: 0, y: 0, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [0.2, 2, 1, 7, 0] }
    const early: Shape = { ...coin, id: 'fx.6', v: [5, 2, 1, 6, 0] }
    const out: Shape[] = [coin, early]
    pinfxShapes(out, track, t)
    const fire = out.find((s) => s.id === 'pinfx.fire.0')!
    expect(fire.v!.length).toBe(5 + TRACK.points * 3)
    expect(fire.v![0]).toBe(1)
    expect(fire.v![5 + 30 * 3]! / BALL).toBeCloseTo(t - 0.5, 2)
    expect(coin.v![2]).toBe(0)
    expect(early.v![2]).toBe(1)
  })
})
