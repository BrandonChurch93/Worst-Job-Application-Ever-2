import { describe, expect, it } from 'vitest'
import type * as THREE from 'three'
import { makeFightFx } from '../src/boss/fight/fx'
import { BLASTS, FIGHT, fightCarryAt, fightFxAt } from '../src/boss/fight/choreo'
import { BLOWS } from '../src/cursor/film/blows'

// Sheet A-film2 (the sheet critic, December 2): at each contact the limb that lands stands against something light. A heavy blow of a fist or a shoe
// (force 0.6 or more) is told with a wide flash BEHIND the limb; a light one with a small star at the knuckles or the sole. Never a flash over glove or shoe.
const WIDE_FROM = 0.6
const limb = BLOWS.filter((b) => b.kind !== 'blast')
const heavy = limb.filter((b) => b.force >= WIDE_FROM), light = limb.filter((b) => b.force < WIDE_FROM)
type Card = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
const flashes = (fx: ReturnType<typeof makeFightFx>, f: number): Card[] => {
  fx.pose(f)
  return (fx.object.children.filter((c) => c.visible) as Card[]).filter((m) => m.material.uniforms.uKind!.value === 1)
}
const off = (m: Card, b: (typeof BLOWS)[number]): number => Math.hypot(m.position.x - (b.x - 960), m.position.y - (540 - b.y), m.position.z - (b.z + fightCarryAt(b.frame)))

describe('the balls and flashes of the fight as they are drawn', () => {
  it('nothing is up without a film frame, before the fight, after it, or while nothing lands', () => {
    const fx = makeFightFx()
    const quiet = FIGHT.from + 10
    expect(fightFxAt(quiet).hits.length + fightFxAt(quiet).blasts.length).toBe(0)
    for (const f of [null, FIGHT.from - 1, FIGHT.until, quiet]) {
      fx.pose(f)
      expect([f, fx.shown(), fx.object.visible]).toEqual([f, 0, false])
    }
    fx.pose(limb[0]!.frame)
    expect(fx.shown()).toBeGreaterThan(0)
    fx.pose(null)
    expect(fx.shown()).toBe(0)
    fx.dispose()
  })
  it('a light fist or shoe flashes on the contact frame only: a small star at the knuckles or the sole, no wider than the limb, and leaves no ring', () => {
    const fx = makeFightFx()
    expect(light.length).toBeGreaterThanOrEqual(6)
    for (const b of light) {
      const up = flashes(fx, b.frame).filter((m) => off(m, b) < 30)
      expect(up.length, `flash ${b.frame}`).toBe(1)
      expect(up[0]!.material.uniforms.uSize!.value, `width ${b.frame}`).toBeLessThanOrEqual(b.kind === 'kick' ? 26 : 18)
      expect(fightFxAt(b.frame).hits.filter((h) => h.big).length, `wide ${b.frame}`).toBe(0)
      expect(flashes(fx, b.frame + 1).filter((m) => off(m, b) < 30).length, `after ${b.frame}`).toBe(0)
    }
    fx.dispose()
  })
  it('a heavy fist or shoe has a wide flash for one frame, on the thing struck and told 40 px BEHIND the limb as the lens sees it: the limb is dark and whole before it', () => {
    const fx = makeFightFx()
    expect(heavy.length).toBeGreaterThanOrEqual(8)
    expect(limb.filter((b) => fightFxAt(b.frame).hits.some((h) => h.big)).map((b) => b.frame)).toEqual(heavy.map((b) => b.frame))
    for (const b of heavy) {
      const first = flashes(fx, b.frame).filter((m) => off(m, b) < 30)
      expect(first.length, `flash ${b.frame}`).toBe(1)
      const wide = first[0]!.material.uniforms.uSize!.value as number
      expect(wide, `width ${b.frame}`).toBeGreaterThanOrEqual(90)
      expect(wide, `width ${b.frame}`).toBeLessThanOrEqual(135)
      expect(first[0]!.material.uniforms.uBack!.value, `behind ${b.frame}`).toBe(40)
      expect(flashes(fx, b.frame + 1).filter((m) => off(m, b) < 30).length, `after ${b.frame}`).toBe(0)
    }
    fx.dispose()
  })
  it('a hand blast is drawn in the air from the frame it leaves his palm and bursts on the frame it lands', () => {
    const fx = makeFightFx()
    for (const b of BLASTS) {
      expect(fightFxAt(b.leave).blasts.length, `in the air ${b.leave}`).toBeGreaterThanOrEqual(1)
      expect(fightFxAt(b.land).blasts.some((x) => x.hit), `hit ${b.land}`).toBe(true)
      fx.pose(b.leave)
      expect(fx.shown(), `cards ${b.leave}`).toBeGreaterThanOrEqual(3)
      expect(fightFxAt(b.land).hits.some((h) => !h.limb), `burst ${b.land}`).toBe(true)
    }
    fx.dispose()
  })
})
