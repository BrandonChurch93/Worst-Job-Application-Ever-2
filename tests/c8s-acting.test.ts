import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { CursorBody } from '../src/cursor/body'
import { HURL, hurlOf, type Hurl } from '../src/cursor/act/pain'
import { lookOf } from '../src/cursor/look'

const at = (t: number): Hurl => ({ t, from: [440, 660], to: [562, 373], until: 6.9 })
const emit = (): void => {}

describe('the flat pointer in pain, film only', () => {
  it('starts where it was hit and ends at the foot of the pillar', () => {
    const a = hurlOf(at(0))
    expect(a.cx).toBeCloseTo(440 + HURL.centre[0], 6)
    expect(a.cy).toBeCloseTo(660 + HURL.centre[1], 6)
    const b = hurlOf(at(HURL.rest))
    expect(Math.hypot(b.cx - (562 + HURL.centre[0]), b.cy - (373 + HURL.centre[1]))).toBeCloseTo(HURL.back, 3)
  })
  it('leaves the ground in the throw and lies on it after', () => {
    expect(hurlOf(at(HURL.fly / 2)).z).toBeGreaterThan(3)
    expect(hurlOf(at(0.6)).z).toBe(0)
    expect(hurlOf(at(0.9)).z).toBe(0)
  })
  it('lies dead still between the rest and the first try', () => {
    const a = hurlOf(at(HURL.rest + 0.16))
    const b = hurlOf(at(HURL.tries[0] - 0.01))
    expect([b.cx, b.cy, b.z, b.spin, b.squash]).toEqual([a.cx, a.cy, a.z, a.spin, a.squash])
    expect(a.pain.tremble).toBe(0)
  })
  it('tries once, falls back, then gets up shaking', () => {
    const first = hurlOf(at((HURL.tries[0] + HURL.tries[2]) / 2))
    expect(first.z).toBeGreaterThan(0.3)
    expect(first.z).toBeLessThan(0.5)
    expect(hurlOf(at(HURL.tries[2])).z).toBe(0)
    const up = hurlOf(at(HURL.up[1]))
    expect(up.z).toBe(1)
    expect(up.pain.tremble).toBeGreaterThan(0.25)
    expect(hurlOf(at(HURL.home[1])).home).toBe(1)
  })
  it('keeps its wounds long after the heal time of the config, and loses them at the end', () => {
    const late = hurlOf(at(5.5)).pain
    expect(late.crack).toBe(1)
    expect(late.chip).toBe(1)
    expect(late.char).toBe(HURL.stay.char)
    expect(late.smoke).toBeCloseTo(HURL.stay.smoke, 6)
    const end = hurlOf(at(6.9)).pain
    expect([end.crack, end.chip, end.char, end.tremble, end.smoke]).toEqual([0, 0, 0, 0, 0])
  })
  it('a body that was never thrown has no pain and the look it had', () => {
    const c = new CursorBody()
    c.reset(440, 660)
    for (let i = 0; i < 30; i++) c.step({ x: 440, y: 660 }, emit, false)
    const p = c.pose()
    expect('pain' in p).toBe(false)
    expect(lookOf(p, 1)).toEqual(lookOf({ ...p }, 1))
  })
  it('a thrown body goes back to its own pose and state', () => {
    const c = new CursorBody()
    const d = new CursorBody()
    c.reset(440, 660)
    d.reset(440, 660)
    c.hurl({ x: 562, y: 373 }, 2.1)
    let moved = 0
    for (let i = 0; i < Math.ceil(2.2 * stepHz); i++) {
      c.step({ x: 440, y: 660 }, emit, false)
      d.step({ x: 440, y: 660 }, emit, false)
      if (i === Math.round(0.4 * stepHz)) moved = Math.hypot(c.pose().x - d.pose().x, c.pose().y - d.pose().y)
    }
    expect(moved).toBeGreaterThan(100)
    expect(c.pose()).toEqual(d.pose())
    expect(c.save()).toEqual(d.save())
  })
})
