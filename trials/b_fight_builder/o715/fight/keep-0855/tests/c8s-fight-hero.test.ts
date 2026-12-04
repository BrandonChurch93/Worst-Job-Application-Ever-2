import { describe, expect, it } from 'vitest'
import { CUES, at } from '../src/scenes/fight/clock'
import { HERO_CONTACTS, HERO_SPAN, heroAt, heroPoints, heroShots, heroSpot } from '../src/scenes/fight/kit/fight-hero-keys'
import { machineStand } from '../src/scenes/fight/kit/fight-machine-standin'

// The hero of bars 17 to 41, first pass (blocking): what must hold whatever the poses become.
const flat = (v: unknown): number[] => (typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : [])

describe('the hero of bars 17 to 41', () => {
  it('is there on every frame from 17.1 up to 42.1 and nowhere else, and every number of his pose is a number', () => {
    expect(HERO_SPAN.from).toBe(at('17.1'))
    expect(HERO_SPAN.to).toBe(at('42.1'))
    expect(heroAt(at('17.1') - 1)).toBeNull()
    expect(heroAt(at('42.1'))).toBeNull()
    for (let n = at('17.1'); n < at('42.1'); n++) {
      const s = heroAt(n)
      expect(s, `frame ${n}`).not.toBeNull()
      for (const v of flat(s!.pose)) expect(Number.isFinite(v), `frame ${n}`).toBe(true)
    }
  })
  it('is a plain function of the frame: asked twice, in any order, with fractions, the same', () => {
    const a = [3000.5, 1400, 4060.25, 2286, 3000.5, 1400].map((n) => JSON.stringify(heroAt(n)))
    expect(a[0]).toBe(a[4])
    expect(a[1]).toBe(a[5])
    expect(JSON.stringify(heroShots(at('29.1') - 2))).toBe(JSON.stringify(heroShots(at('29.1') - 2)))
  })
  it('is the plain arrow to 22.3, has arms from 22.4 and legs from 23.1 and keeps them; his size is the cursor\'s own lying and 1.5 of it from 23.2 on', () => {
    for (let n = at('17.1'); n < at('22.3') - 3; n++) expect(heroAt(n)!.limbs, `frame ${n}`).toBe(0)
    for (let n = at('23.2'); n < at('42.1'); n++) {
      const s = heroAt(n)!
      expect(s.pose.arms, `frame ${n}`).toBe(1)
      expect(s.pose.legs, `frame ${n}`).toBe(1)
      expect(s.pose.scale, `frame ${n}`).toBeCloseTo(1.5, 9)
    }
    expect(heroAt(at('17.1'))!.pose.scale).toBe(1)
  })
  it('stays left of the middle of the machine, inside the page, and never under the floor', () => {
    for (let n = at('17.1'); n < at('42.1'); n++) {
      const p = heroPoints(n)!, m = machineStand(n)
      expect(p.middle[0], `frame ${n}`).toBeLessThan(m.x + 120)
      expect(p.middle[0], `frame ${n}`).toBeGreaterThan(60)
      expect(p.feet[2], `frame ${n}`).toBeGreaterThan(-1)
      expect(p.middle[2], `frame ${n}`).toBeLessThan(640)
    }
  })
  it('never moves further in one frame than a thrown body may (70 pixels), so no key is laid on the wrong place', () => {
    let worst = 0, where = 0
    for (let n = at('17.1') + 1; n < at('42.1'); n++) {
      const a = heroSpot(n - 1)!, b = heroSpot(n)!, d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)
      if (d > worst) { worst = d; where = n }
    }
    expect(worst, `frame ${where}`).toBeLessThan(70)
  })
  it('has a contact on a place of the cue sheet for each blow, and two pairs of hand blasts that land on their beats', () => {
    const names = new Set(CUES.map((c) => c.at))
    for (const c of HERO_CONTACTS) expect(names.has(c.at), c.at).toBe(true)
    for (const name of ['29.1', '29.1+', '38.1', '38.2']) {
      const s = heroShots(at(name))
      expect(s.some((b) => b.lands === at(name) && b.u === 1), name).toBe(true)
    }
    expect(heroShots(at('30.1'))).toEqual([])
  })
  it('is handed over on 17.1 as acting hands him: the plain arrow, his middle at (330,522), 3 pixels up, his point toward the machine; and wakes on (275,517)', () => {
    const a = heroAt(at('17.1'))!.plain!
    expect(a.x).toBeCloseTo(330, 6)
    expect(a.y).toBeCloseTo(522, 6)
    expect(a.high).toBe(3)
    expect(a.point).toBeCloseTo(0, 6)
    const b = heroAt(at('21.1'))!.plain!
    expect(b.x).toBeCloseTo(275, 6)
    expect(b.y).toBeCloseTo(517, 6)
    expect(heroAt(at('23.2'))!.plain).toBeNull()
    expect(heroAt(at('24.3'))!.pose.x).toBe(275)
    expect(heroAt(at('24.3'))!.pose.y).toBe(517)
  })
  it('wears the third step in every frame and carries the crater from 23.3+', () => {
    expect(heroAt(at('20.1'))!.wear).toBe(3)
    expect(heroAt(at('23.3+') - 1)!.crater).toBe(false)
    expect(heroAt(at('23.3+'))!.crater).toBe(true)
    expect(heroAt(at('37.4') - 1)!.lowArm).toBe(false)
    expect(heroAt(at('41.1'))!.spent).toBe(true)
  })
})
