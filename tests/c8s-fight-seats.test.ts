import { describe, expect, it } from 'vitest'
import { BLASTS, bossAt, fightContacts, fightFxAt, fightPoseAt } from '../src/boss/fight/choreo'
import { PARRIES } from '../src/boss/fight/parries'
import { bossPlaceAt } from '../src/boss/film/act'
import { CUE } from '../src/boss/film/cues'
import { BLOWS } from '../src/cursor/film/blows'

// The heading the fight is staged on (the boss helper holds these): nose west while he is on its back, east through the big flurry and the vault, -0.45 through the hand blasts.
const staged = (f: number): number | null => (f < 8944 ? -3.1 : f <= 8992 ? -3.11 : f >= 9165 && f <= 9306 ? 0 : f >= 9458 && f < CUE.FALL ? -0.45 : null)
// The boss's own boxes, px: forward from, to; half width; up from, to (the boss helper's measure of the model at rest).
const BOXES: Record<string, [number, number, number, number, number]> = {
  shield: [150, 197, 70, 91, 141], helm: [57, 151, 47, 134, 237], coil: [-50, 42, 27, 131, 186], breech: [-165, -50, 30, 131, 189], hull: [-113, 113, 49, 91, 131]
}
const NEAR = 14

describe('the fight is seated on the boss', () => {
  it('the copy of the place the fight is staged on is the boss\'s own place on every frame up to the fall', () => {
    for (let f = CUE.ROUND2; f < CUE.FALL; f++) {
      const a = bossAt(f), b = bossPlaceAt(f)
      expect(Math.hypot(a.x - b.x, a.y - b.y), `frame ${f}`).toBeLessThan(0.5)
    }
  })
  it('the lists say the places the poses give: every blow is where the fist, the shoe or the ball is on its frame', () => {
    const cs = fightContacts()
    const blows = cs.filter((c) => c.kind !== 'parry')
    expect(blows.length).toBe(BLOWS.length)
    blows.forEach((c, n) => {
      const b = BLOWS[n]!
      expect([b.frame, b.x, b.y, b.z], `row ${n}`).toEqual([c.frame, Math.round(c.x), Math.round(c.y), Math.round(c.z)])
      expect(Math.hypot(b.from[0] - c.from[0], b.from[1] - c.from[1])).toBeLessThan(0.01)
      expect(b.kind === 'blast').toBe(c.kind === 'blast')
    })
    const parries = cs.filter((c) => c.kind === 'parry')
    expect(parries.map((c) => [c.frame, Math.round(c.x), Math.round(c.y), Math.round(c.z)])).toEqual(PARRIES.map((p) => [p.frame, p.x, p.y, p.z]))
  })
  it('every blow of beats 1, 2, 6, 7 and 9 lands on a part of the boss, not beside it (beat 8 is not seated yet)', () => {
    const off: string[] = []
    for (const b of BLOWS) {
      const h = staged(b.frame)
      if (h === null) continue
      const at = bossAt(b.frame)
      const dx = b.x - at.x, dy = b.y - at.y
      const fwd = dx * Math.cos(h) + dy * Math.sin(h), side = Math.abs(dx * Math.sin(h) - dy * Math.cos(h))
      const on = Object.values(BOXES).some(([f0, f1, half, z0, z1]) => fwd >= f0 - NEAR && fwd <= f1 + NEAR && side <= half + NEAR && b.z >= z0 - NEAR && b.z <= z1 + NEAR)
      if (!on) off.push(`${b.frame}: forward ${fwd.toFixed(0)}, side ${side.toFixed(0)}, up ${b.z}`)
    }
    expect(off).toEqual([])
    expect(BLOWS.filter((b) => staged(b.frame) !== null).length).toBe(40)
  })
  it('a heavy punch or kick is held at the contact for two frames more, and the limb comes into it fast', () => {
    const limbs = (f: number): number[] => { const p = fightPoseAt(f)!; return [p.x, p.y, p.ground, ...p.hip, ...p.hands.flat(), ...p.feet.flat()] }
    const moved = (a: number, b: number): number => { const u = limbs(a), v = limbs(b); return Math.max(...u.map((x, i) => Math.abs(x - v[i]!))) }
    const heavy = BLOWS.filter((b) => b.kind !== 'blast' && b.force >= 0.6)
    expect(heavy.length).toBeGreaterThanOrEqual(10)
    for (const b of heavy) {
      expect(moved(b.frame, b.frame + 1), `held ${b.frame}`).toBeLessThan(0.01)
      if (b.force >= 0.75) expect(moved(b.frame, b.frame + 2), `held ${b.frame}`).toBeLessThan(0.01)
      expect(moved(b.frame - 2, b.frame), `strike ${b.frame}`).toBeGreaterThan(12)
    }
  })
  it('the blasts fly from the palm to the boss and are marked as hit on the frame they land; the flashes sit on the rows', () => {
    expect(BLASTS.map((b) => b.land)).toEqual(BLOWS.filter((b) => b.kind === 'blast').map((b) => b.frame))
    for (const b of BLASTS) {
      const first = fightFxAt(b.leave).blasts.at(-1)!
      expect(first.hit).toBeUndefined()
      expect(Math.hypot(first.to[0] - fightPoseAt(b.leave)!.x, first.to[1] - fightPoseAt(b.leave)!.y)).toBeLessThan(160)
      const landed = fightFxAt(b.land).blasts.find((x) => x.hit && Math.hypot(x.to[0] - b.to[0], x.to[1] - b.to[1], x.to[2] - b.to[2]) < 0.01)
      expect(landed, `blast ${b.land}`).toBeDefined()
      expect(fightFxAt(b.leave - 1).blasts.some((x) => x.age === -1)).toBe(false)
    }
    for (const b of BLOWS) {
      expect(fightFxAt(b.frame).hits.some((h) => h.age === 0 && h.x === b.x && h.z === b.z), `flash ${b.frame}`).toBe(true)
      expect(fightFxAt(b.frame - 1).hits.some((h) => h.x === b.x && h.y === b.y && h.z === b.z && h.age < 1), `early ${b.frame}`).toBe(false)
    }
  })
  it('after-images trail him in the dash at 9163 to 9165 and not while he stands', () => {
    expect(fightFxAt(9164).ghosts.length).toBeGreaterThanOrEqual(3)
    expect(fightFxAt(9165).ghosts.length).toBeGreaterThanOrEqual(2)
    expect(fightFxAt(9130).ghosts.length).toBe(0)
    expect(fightFxAt(9660).ghosts.length).toBe(0)
    expect(fightFxAt(CUE.ROUND2).ghosts.every((g) => g.a > 0 && g.a < 0.5)).toBe(true)
  })
})
