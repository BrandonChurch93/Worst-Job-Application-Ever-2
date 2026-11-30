import { describe, expect, it } from 'vitest'
import type * as THREE from 'three'
import { buildFightFx } from '../src/boss/fight/fx'
import { BLOWS } from '../src/cursor/film/blows'

describe('the balls and flashes of the fight as they are drawn', () => {
  it('nothing is up without a film frame, before round two, after it, or while nothing lands', () => {
    const fx = buildFightFx()
    for (const f of [null, 8867, 9667, 9130, 9660]) {
      fx.pose(f)
      expect([f, fx.shown(), fx.object.visible]).toEqual([f, 0, false])
    }
    fx.pose(9165)
    expect(fx.shown()).toBeGreaterThan(0)
    fx.pose(null)
    expect(fx.shown()).toBe(0)
    fx.dispose()
  })
  it('a flash and a ring stand at the contact of a blow, in the ground\'s own frame', () => {
    const fx = buildFightFx()
    const b = BLOWS.find((x) => x.frame === 9249)!
    fx.pose(9249)
    const up = fx.object.children.filter((c) => c.visible) as THREE.Mesh[]
    expect(up.length).toBe(2)
    for (const m of up) expect(m.position.toArray()).toEqual([b.x - 960, 540 - b.y, b.z])
    fx.pose(9249 + 6)
    expect(fx.shown()).toBe(1)
    fx.dispose()
  })
  it('a blast is three cards in the air and one large one with its flash and ring when it lands', () => {
    const fx = buildFightFx()
    fx.pose(9463)
    expect(fx.shown()).toBe(3)
    fx.pose(9464)
    expect(fx.shown()).toBe(3)
    fx.pose(9551)
    expect(fx.shown()).toBeGreaterThanOrEqual(3)
    fx.dispose()
  })
})
