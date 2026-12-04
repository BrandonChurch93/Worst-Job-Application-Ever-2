import { describe, expect, it, vi } from 'vitest'
import type { DrawList } from '../src/stage/types'
import { at, FRAMES } from '../src/scenes/pinball/clock'
import { BALL, LAST_Y } from '../src/table/layout'
import { FIELD, FROM, PART, READ, SENT, UNTIL, deepAt, fieldShown, pageField, parts } from '../src/scenes/pinball/kit/page-field'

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
  it('is one shape on every frame from shot5.6 to out, the same but for its depth', () => {
    const flat = (n: number): string => JSON.stringify(listAt(n).map((s) => ({ ...s, z0: 0, z1: 0 })))
    const first = flat(at(FROM))
    for (let n = at(FROM); n < at(UNTIL); n++) {
      const list = listAt(n)
      expect(list.length, `frame ${n}`).toBe(1)
      expect(flat(n), `frame ${n}`).toBe(first)
      expect(list[0]!.z1, `frame ${n}`).toBe(list[0]!.z0)
      expect(fieldShown(n)).toBe(true)
    }
    expect(at(UNTIL)).toBe(FRAMES)
    expect(fieldShown(at(UNTIL))).toBe(false)
  })
  it('lies under the pipe while he is in it and is at its built depth on the last frame, the join (ruling T99 c)', () => {
    const last = at(UNTIL) - 1
    // The join: the field as order 681 built it, to the last figure.
    expect(listAt(last)[0]!.z0).toBe(-FIELD.deep * BALL)
    expect(deepAt(last)).toBe(FIELD.deep)
    expect(FIELD.deep).toBe(0.02)
    // In the pipe: under the pipe's underside (his rail lies half a ball under the face), and no deeper than a ball.
    for (let n = at(FROM); n <= last - FIELD.rise; n++) {
      expect(deepAt(n), `frame ${n}`).toBe(FIELD.pipe)
      expect(listAt(n)[0]!.z0, `frame ${n}`).toBeLessThan(-BALL / 2)
      expect(listAt(n)[0]!.z0, `frame ${n}`).toBeGreaterThan(-BALL)
    }
    // The rise: it only comes up, by no step of more than a quarter of a ball, and it is a number between frames too.
    for (let n = last - FIELD.rise; n < last; n++) {
      expect(deepAt(n + 1), `frame ${n}`).toBeLessThan(deepAt(n))
      expect(deepAt(n) - deepAt(n + 1), `frame ${n}`).toBeLessThan(0.25)
      expect(Number.isFinite(deepAt(n + 0.5))).toBe(true)
    }
    // The pipe is entered well before the rise begins.
    expect(at(FROM)).toBeLessThan(last - FIELD.rise)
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
