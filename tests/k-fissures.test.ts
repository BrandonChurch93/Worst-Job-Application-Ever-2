import { describe, expect, it } from 'vitest'
import { SCORCH } from '../src/arena/scorch'
import { FISSURE, fissureMesh, type Seg } from '../src/boss/finish/fissures'
import { QUAKE, cracks } from '../src/boss/finish/quake'
import { FALLEN } from '../src/boss/plan'
import { LAST } from '../src/boss/tune'
import { feetFor } from '../src/cursor/stand/rig'

const all = cracks()
const runs = new Map<number, Seg[]>()
for (const s of all) if (s.kind === 0) runs.set(s.run, [...(runs.get(s.run) ?? []), s])
const long = (r: Seg[]): number => r[r.length - 1]!.d1 - r[0]!.d0
const rays = [...runs.values()].filter((r) => Math.hypot(r[0]!.x0, r[0]!.y0) < 41)
const sides = [...runs.values()].filter((r) => !rays.includes(r))
const mains = rays.filter((r) => r[0]!.w >= FISSURE.main[0])
const CLOSE_PX = 2

describe('the look of the cracks of the charge', () => {
  it('has a few strong main cracks, the rays between them short and thin', () => {
    expect(rays.length).toBe(QUAKE.rays)
    expect(mains.length).toBe(FISSURE.mains)
    expect(mains.length).toBeLessThan(QUAKE.rays / 2)
    for (const r of mains) expect(long(r)).toBeGreaterThan(0.5 * QUAKE.reach[1])
    for (const r of rays.filter((x) => !mains.includes(x))) {
      expect(long(r)).toBeLessThanOrEqual(FISSURE.short[1])
      expect(r[0]!.w).toBeLessThan(0.82 * FISSURE.main[0])
    }
  })

  it('a main crack is 3 to 8 px wide near the middle in the close view, ragged edge counted', () => {
    for (const r of mains) {
      expect(CLOSE_PX * r[0]!.w * 0.78).toBeGreaterThanOrEqual(3)
      expect(CLOSE_PX * r[0]!.w * 1.08).toBeLessThanOrEqual(8)
    }
  })

  it('every crack thins to nothing at its tip and never widens on the way', () => {
    for (const r of runs.values()) {
      expect(r[r.length - 1]!.w1).toBe(0)
      for (let k = 0; k < r.length; k++) {
        expect(r[k]!.w1).toBeLessThanOrEqual(r[k]!.w)
        if (k > 0) expect(r[k]!.w).toBeCloseTo(r[k - 1]!.w1, 9)
      }
    }
  })

  it('side cracks are short, thinner than the crack they leave, and leave only main cracks', () => {
    expect(sides.length).toBeGreaterThanOrEqual(2 * FISSURE.mains)
    expect(sides.length).toBeLessThanOrEqual(6 * FISSURE.mains)
    for (const r of sides) {
      expect(long(r)).toBeLessThanOrEqual(FISSURE.side.long[1])
      expect(r[0]!.w).toBeLessThan(FISSURE.side.share * FISSURE.main[1])
      const from = all.find((s) => s.kind === 0 && s.run !== r[0]!.run && Math.hypot(s.x1 - r[0]!.x0, s.y1 - r[0]!.y0) < 1e-9)!
      expect(mains.some((m) => m[0]!.run === from.run)).toBe(true)
    }
  })

  it('the lip is on one side of a crack all the way, and the seams between lifted plates have none', () => {
    for (const r of runs.values()) expect(new Set(r.map((s) => s.lip)).size).toBe(1)
    for (const s of all) expect(Math.abs(s.lip)).toBe(s.kind === 2 ? 0 : 1)
    expect(new Set(all.map((s) => s.lip)).has(1) && new Set(all.map((s) => s.lip)).has(-1)).toBe(true)
  })

  it('after the blast no crack that still shows comes within 120 px of the button or of the words over it', () => {
    const feet = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })
    const reach = QUAKE.reach[1] * QUAKE.crater.cracks
    const boxes = [
      { x0: FALLEN.x - 113, x1: FALLEN.x + 113, y0: FALLEN.y - 40, y1: FALLEN.y + 40 },
      { x0: FALLEN.x + SCORCH.words.x0, x1: FALLEN.x + SCORCH.words.x1, y0: FALLEN.y + SCORCH.words.y0, y1: FALLEN.y + SCORCH.words.y1 }
    ]
    let near = Infinity
    for (const s of all) {
      if (s.d0 >= reach || s.kind === 2) continue
      for (const u of [0, 0.25, 0.5, 0.75, 1]) {
        if (s.d0 + (s.d1 - s.d0) * u > reach) continue
        const x = feet.x + s.x0 + (s.x1 - s.x0) * u
        const y = feet.y - (s.y0 + (s.y1 - s.y0) * u)
        for (const b of boxes) near = Math.min(near, Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)))
      }
    }
    expect(near).toBeGreaterThan(120)
  })

  it('is one piece of ground for each line, with the uniforms the ground drives', () => {
    const { crack, crackMat, crackGeo } = fissureMesh(all, QUAKE.wide)
    expect(crack.count).toBe(all.length)
    expect(crackGeo.getAttribute('aSeg').count).toBe(all.length)
    expect(crackGeo.getAttribute('aMore').count).toBe(all.length)
    for (const name of ['uReach', 'uGlow', 'uTime', 'uWide', 'uRoom', 'uThin', 'uOld', 'uCold']) expect(crackMat.uniforms[name], name).toBeDefined()
    expect(crackMat.uniforms.uWide!.value).toBe(QUAKE.wide)
    crackGeo.dispose()
    crackMat.dispose()
    crack.dispose()
  })
})
