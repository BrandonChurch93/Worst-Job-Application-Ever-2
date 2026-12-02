import { describe, expect, it } from 'vitest'
import type * as THREE from 'three'
import { makeFightFx } from '../src/boss/fight/fx'
import { fightCarryAt, fightFxAt, TOE_STAR } from '../src/boss/fight/choreo'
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
  // Two blows of the flurry are told wide for ONE frame (the Builder's rule of December 1 after the sheet critic's rulings on sheets C24a, C24d and C28):
  // the hard right straight of 9173 and the kick of 9180. Nothing else is wide, the hammers of 9177 and 9190 too.
  const WIDE = [9180, 9190]
  const small = (b: (typeof BLOWS)[number]): boolean => b.kind !== 'blast' && !WIDE.includes(b.frame)
  type Card = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  const flashes = (fx: ReturnType<typeof makeFightFx>, f: number): Card[] => {
    fx.pose(f)
    return (fx.object.children.filter((c) => c.visible) as Card[]).filter((m) => m.material.uniforms.uKind!.value === 1)
  }
  // How far a card stands from a row, px.
  // A shoe that lands level has its star moved to the toe as drawn (`TOE_STAR`, page px toward him and px up): that move is taken off before the measure.
  const off = (m: Card, b: (typeof BLOWS)[number]): number => { const t = TOE_STAR[b.frame] ?? [0, 0]; return Math.hypot(m.position.x - t[0] - (b.x - 960), m.position.y - (540 - b.y), m.position.z - t[1] - (b.z + fightCarryAt(b.frame))) }
  it('a fist or a shoe flashes on the contact frame only, a small star at the knuckles or the sole, before glove and lamp, and leaves no ring', () => {
    const fx = makeFightFx()
    for (const b of BLOWS.filter(small)) {
      const up = flashes(fx, b.frame)
      expect(up.length, `flash ${b.frame}`).toBe(1)
      // The row is the glove's knuckles: the star's heart stands at their leading edge (9 px on along a straight blow, 6 px under a hammer, whose leading
      // edge is the heel of the fist); a shoe's row is its sole and the star stands 5 px past it, at the sole's edge and not over the shoe.
      expect(off(up[0]!, b), `place ${b.frame}`).toBeCloseTo(b.kind === 'kick' ? 5 : (b.down ?? 0) > 0.5 ? 6 : 9, 5)
      // No wider than the fist (the Builder's limit until he has viewed the sheet of both sizes): the glove is about 26 px across, the shoe 34 px long.
      expect(up[0]!.material.uniforms.uSize!.value, `width ${b.frame}`).toBeLessThanOrEqual(b.kind === 'kick' ? 26 : 18)
      // Told nearer the lens than it stands: the helm's own flank is nearer the lens than the fist on its face.
      expect(up[0]!.material.uniforms.uBack!.value).toBeLessThan(0)
      expect(fightFxAt(b.frame).hits.filter((h) => h.big).length, `wide ${b.frame}`).toBe(0)
      expect(flashes(fx, b.frame + 1).filter((m) => off(m, b) < 30).length, `after ${b.frame}`).toBe(0)
    }
    fx.pose(9249 + 1)
    expect(fx.shown()).toBe(0)
    fx.dispose()
  })
  it('the kick of 9180 and the double fist of 9190 flash wide for one frame only, round the limb that lands and behind it', () => {
    const fx = makeFightFx()
    expect(BLOWS.filter((b) => fightFxAt(b.frame).hits.some((h) => h.big)).map((b) => b.frame)).toEqual(WIDE)
    for (const frame of WIDE) {
      const b = BLOWS.find((x) => x.frame === frame)!
      const first = flashes(fx, frame)
      expect(first.length, `flash ${frame}`).toBe(1)
      const wide = first[0]!.material.uniforms.uSize!.value as number
      expect(wide, `width ${frame}`).toBeGreaterThanOrEqual(90)
      expect(wide, `width ${frame}`).toBeLessThanOrEqual(130)
      // Its middle is 9 px past the shoe's sole or (under a blow that comes down) the knuckles, on the thing struck, and it is told just
      // behind that: the limb is black before it.
      expect(off(first[0]!, b), `place ${frame}`).toBeCloseTo(b.kind === 'kick' || (b.down ?? 0) > 0.5 ? 9 : 0, 5)
      const back = first[0]!.material.uniforms.uBack!.value as number
      // Told 40 px farther from the lens than it stands: behind the glove, the arm, the leg and the card.
      expect(back).toBe(40)
      expect((first[0]!.material.uniforms.uOff!.value as THREE.Vector3).length()).toBe(0)
      expect(flashes(fx, frame + 1).length, `after ${frame}`).toBe(0)
    }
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
