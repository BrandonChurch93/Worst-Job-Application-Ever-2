import { describe, expect, it } from 'vitest'
import type * as THREE from 'three'
import { makeFightFx } from '../src/boss/fight/fx'
import { fightCarryAt } from '../src/boss/fight/choreo'
import { BLOWS } from '../src/cursor/film/blows'

describe('the balls and flashes of the fight as they are drawn', () => {
  it('nothing is up without a film frame, before round two, after it, or while nothing lands', () => {
    const fx = makeFightFx()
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
  it('a fist or a shoe flashes on the contact frame only, at the contact, no wider than one and a half of the limb, and leaves no ring', () => {
    const fx = makeFightFx()
    for (const b of BLOWS.filter((x) => x.kind !== 'blast')) {
      fx.pose(b.frame)
      const up = (fx.object.children.filter((c) => c.visible) as THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[]).filter((m) => m.position.x === b.x - 960 && m.position.y === 540 - b.y && m.position.z === b.z + fightCarryAt(b.frame))
      expect(up.length, `flash ${b.frame}`).toBe(1)
      expect(up[0]!.material.uniforms.uKind!.value).toBe(1)
      // The fist is about 12 px, the shoe 34 px long and 15 tall.
      expect(up[0]!.material.uniforms.uSize!.value, `width ${b.frame}`).toBeLessThanOrEqual(b.kind === 'kick' ? 26 : 18)
      expect(up[0]!.material.uniforms.uBack!.value).toBeGreaterThanOrEqual(12)
      fx.pose(b.frame + 1)
      const after = (fx.object.children.filter((c) => c.visible) as THREE.Mesh[]).filter((m) => m.position.x === b.x - 960 && m.position.y === 540 - b.y && m.position.z === b.z + fightCarryAt(b.frame))
      expect(after.length, `after ${b.frame}`).toBe(0)
    }
    fx.pose(9249 + 1)
    expect(fx.shown()).toBe(0)
    fx.dispose()
  })
  it('a blast is three cards in the air and one large one with its flash and ring when it lands', () => {
    const fx = makeFightFx()
    fx.pose(9463)
    expect(fx.shown()).toBe(3)
    fx.pose(9464)
    expect(fx.shown()).toBe(3)
    fx.pose(9551)
    expect(fx.shown()).toBeGreaterThanOrEqual(3)
    fx.dispose()
  })
})
