import { describe, expect, it, vi } from 'vitest'
import type { DrawList } from '../src/stage/types'
import { at, FRAMES } from '../src/scenes/pinball/clock'
import { BALL, LAST_Y } from '../src/table/layout'
import { FIELD, FROM, PART, READ, SENT, UNTIL, fieldShown, pageField, parts } from '../src/scenes/pinball/kit/page-field'

// The white field under the pipe (order 681): one flat field from the name shot5.6 to out, nothing before, nothing but the field.
const listAt = (n: number): DrawList => {
  const out: DrawList = []
  pageField(out, n)
  return out
}

describe('the white field under the pipe', () => {
  it('draws nothing on any frame before shot5.6', () => {
    for (let n = 0; n < at(FROM); n++) expect(listAt(n).length, `frame ${n}`).toBe(0)
  })
  it('is one shape, the same on every frame from shot5.6 to out', () => {
    const first = JSON.stringify(listAt(at(FROM)))
    for (let n = at(FROM); n < at(UNTIL); n++) {
      const list = listAt(n)
      expect(list.length, `frame ${n}`).toBe(1)
      expect(JSON.stringify(list), `frame ${n}`).toBe(first)
      expect(fieldShown(n)).toBe(true)
    }
    expect(at(UNTIL)).toBe(FRAMES)
    expect(fieldShown(at(UNTIL))).toBe(false)
  })
  it('carries no word, no type, no line: a plain box of its own part, where the page will be', () => {
    const s = listAt(at(FROM))[0]!
    expect(s.part).toBe(PART)
    expect(s.kind).toBe('box')
    expect(s.words ?? s.text ?? s.type ?? s.role).toBeUndefined()
    // From the table's last edge down, from the page's left edge to its right one, under the page's face.
    expect(s.y).toBeCloseTo(LAST_Y * BALL)
    expect(s.x).toBe(0)
    expect(s.w).toBe(1920)
    expect(s.z0).toBeLessThan(0)
    expect(s.z0).toBeGreaterThan(-BALL / 4)
    expect(FIELD.top).toBe(LAST_Y)
    expect(Object.keys(parts)).toEqual([PART])
  })
  it('holds the three levels read from Thursday, and what it is given is a plain grey-white under 1', () => {
    expect(READ).toEqual([224, 220, 215])
    for (const v of SENT) expect(v > 0.6 && v < 0.8).toBe(true)
  })
  it('draws nothing with its switch off', async () => {
    vi.resetModules()
    vi.doMock('../src/scenes/pinball/switches', () => ({ pageField: false }))
    const off = await import('../src/scenes/pinball/kit/page-field')
    const out: DrawList = []
    for (let n = at(FROM); n < at(UNTIL); n++) off.pageField(out, n)
    expect(out.length).toBe(0)
    vi.doUnmock('../src/scenes/pinball/switches')
  })
})
