import * as THREE from 'three'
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
  it('is one shape, the same on every frame from shot5.6 to out, at the built depth (rulings T99 c, g, h: no rise)', () => {
    const first = JSON.stringify(listAt(at(FROM)))
    for (let n = at(FROM); n < at(UNTIL); n++) {
      const list = listAt(n)
      expect(list.length, `frame ${n}`).toBe(1)
      expect(JSON.stringify(list), `frame ${n}`).toBe(first)
      expect(list[0]!.z0, `frame ${n}`).toBe(-FIELD.deep * BALL)
      expect(list[0]!.z1, `frame ${n}`).toBe(list[0]!.z0)
      expect(fieldShown(n)).toBe(true)
    }
    expect(FIELD.deep).toBe(0.02)
    expect(at(UNTIL)).toBe(FRAMES)
    expect(fieldShown(at(UNTIL))).toBe(false)
  })
  it('is made as a tray: the built field\'s own four corners at its rim, a floor under the pipe\'s underside inside it', () => {
    const s = listAt(at(FROM))[0]!
    const o = parts[PART]!.make(s, undefined as never) as THREE.Mesh
    const p = o.geometry.getAttribute('position')
    const pts = Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)] as const)
    // The four outer corners are the flat field's: half its width and half its height out, at the shape's own depth (z 0 of the part).
    const outer = pts.filter(([x, y]) => Math.abs(x) === s.w / 2 && Math.abs(y) === s.h / 2)
    expect(outer.length).toBe(4)
    for (const [, , z] of outer) expect(z).toBe(0)
    // Nothing of it stands over the rim or outside the field's edges.
    for (const [x, y, z] of pts) {
      expect(z).toBeLessThanOrEqual(0)
      expect(Math.abs(x)).toBeLessThanOrEqual(s.w / 2)
      expect(Math.abs(y)).toBeLessThanOrEqual(s.h / 2)
    }
    // The floor: inside the rim, under the pipe's underside (his rail lies half a ball under the face), no deeper than a ball under the face.
    const floor = pts.filter(([, , z]) => z < 0)
    expect(floor.length).toBe(4)
    for (const [x, y, z] of floor) {
      expect(s.z0 + z).toBeCloseTo(-FIELD.pipe * BALL)
      expect(s.z0 + z).toBeLessThan(-BALL / 2)
      expect(s.z0 + z).toBeGreaterThan(-BALL)
      expect(Math.abs(x)).toBeCloseTo(s.w / 2 - FIELD.rim * BALL)
      expect(Math.abs(y)).toBeCloseTo(s.h / 2 - FIELD.rim * BALL)
    }
    // One piece, one flat white that takes no light and no fog, seen from either side; no shadow thrown or taken.
    expect(o.isMesh).toBe(true)
    expect(o.children.length).toBe(0)
    const m = o.material as THREE.MeshBasicMaterial
    expect(m.isMeshBasicMaterial).toBe(true)
    expect(m.fog).toBe(false)
    expect(m.side).toBe(THREE.DoubleSide)
    expect([m.color.r, m.color.g, m.color.b]).toEqual([...SENT])
    expect(o.castShadow || o.receiveShadow).toBe(false)
    // Every face is closed: 4 of the rim, 4 walls, the floor, two triangles each.
    expect(o.geometry.getIndex()!.count).toBe(9 * 6)
    parts[PART]!.drop?.(o)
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
