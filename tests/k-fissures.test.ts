import { describe, expect, it } from 'vitest'
import { SCORCH } from '../src/arena/scorch'
import { ARENA, SEAMS } from '../src/arena/layout'
import { FISSURE, fissureLines, fissureMesh, floorOf, homeOf, keptFrom, type Seg } from '../src/boss/finish/fissures'
import { QUAKE, cracks } from '../src/boss/finish/quake'
import { FALLEN } from '../src/boss/plan'
import { LAST } from '../src/boss/tune'
import { feetFor } from '../src/cursor/stand/rig'

const all = cracks()
const floor = floorOf()
const web = { seed: QUAKE.seed, rays: QUAKE.rays, reach: QUAKE.reach, rayAt: (i: number) => Math.atan2(all.filter((s) => s.kind === 0)[0]!.y0, all.filter((s) => s.kind === 0)[0]!.x0) + i, coreAt: () => 20, midAt: () => 60, whole: () => true, split: 5 }
const met = (r: Seg[]): boolean => floor.rim(r[r.length - 1]!.x1, r[r.length - 1]!.y1) < FISSURE.rim + 1.6
const runs = new Map<number, Seg[]>()
for (const s of all) if (s.kind === 0) runs.set(s.run, [...(runs.get(s.run) ?? []), s])
const long = (r: Seg[]): number => r[r.length - 1]!.d1 - r[0]!.d0
const lipped = (r: Seg[]): number => r.reduce((a, s) => a + (s.lip !== 0 ? s.d1 - s.d0 : 0), 0)
const rays = [...runs.values()].filter((r) => Math.hypot(r[0]!.x0, r[0]!.y0) < 41)
const sides = [...runs.values()].filter((r) => !rays.includes(r))
const mains = rays.filter((r) => r[0]!.w >= FISSURE.main[0])
const CLOSE_PX = 2

describe('the look of the cracks of the charge', () => {
  it('has a few strong main cracks, the rays between them short and thin', () => {
    expect(rays.length).toBe(QUAKE.rays)
    expect(mains.length).toBe(FISSURE.mains)
    expect(mains.length).toBeLessThan(QUAKE.rays / 2)
    for (const r of mains) if (!met(r)) expect(long(r)).toBeGreaterThan(0.5 * QUAKE.reach[1])
    expect(mains.some((r) => !met(r))).toBe(true)
    for (const r of rays.filter((x) => !mains.includes(x))) {
      expect(long(r)).toBeLessThanOrEqual(FISSURE.short[1])
      expect(r[0]!.w).toBeLessThan(0.82 * FISSURE.main[0])
    }
  })

  it('a main crack is 3 to 8 px wide at its widest in the close view, its width going up and down by two fifths', () => {
    expect(FISSURE.uneven).toBeCloseTo(0.4, 9)
    for (const r of mains) {
      const most = CLOSE_PX * (r[0]!.w * (1 + FISSURE.uneven) + FISSURE.rag[0] + FISSURE.rag[1] * r[0]!.w * (1 + FISSURE.uneven))
      expect(most).toBeGreaterThanOrEqual(3)
      expect(most).toBeLessThanOrEqual(8)
    }
    expect(CLOSE_PX * FISSURE.jog * (1 - 0.33)).toBeGreaterThanOrEqual(20)
    expect(CLOSE_PX * FISSURE.jog * (1 + 0.33)).toBeLessThanOrEqual(40)
  })

  it('every crack thins to nothing at its tip, or ends at the foot of a rim, and never widens on the way', () => {
    for (const r of runs.values()) {
      if (!met(r)) expect(r[r.length - 1]!.w1).toBe(0)
      for (let k = 0; k < r.length; k++) {
        expect(r[k]!.w1).toBeLessThanOrEqual(r[k]!.w)
        if (k > 0) expect(r[k]!.w).toBeCloseTo(r[k - 1]!.w1, 9)
      }
    }
  })

  it('no line lies on a rim or in a trench of the arena: a crack ends at the foot of the rim', () => {
    const feet = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })
    const foot = ARENA.seamHalf + ARENA.chamfer
    let near = Infinity
    for (const s of all) {
      for (const u of [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1]) {
        const x = feet.x + s.x0 + (s.x1 - s.x0) * u
        const y = feet.y - (s.y0 + (s.y1 - s.y0) * u)
        for (const m of SEAMS) for (const p of m.points) near = Math.min(near, Math.hypot(p.x - x, p.y - y))
        expect(floor.rim(s.x0 + (s.x1 - s.x0) * u, s.y0 + (s.y1 - s.y0) * u)).toBeGreaterThanOrEqual(FISSURE.rim - 0.01)
      }
    }
    expect(near).toBeGreaterThanOrEqual(foot)
    expect([...runs.values()].filter(met).length).toBeGreaterThanOrEqual(1)
    const open = fissureLines({ ...web, floor: null })
    const shut = fissureLines({ ...web, floor: { rim: (x, y) => 90 - Math.hypot(x, y) } })
    expect(shut.length).toBeLessThan(open.length)
    for (const s of shut) expect(Math.hypot(s.x1, s.y1)).toBeLessThanOrEqual(90 - FISSURE.rim + 0.01)
    const on = (o: Seg, x: number, y: number): boolean => {
      const ex = o.x1 - o.x0
      const ey = o.y1 - o.y0
      const u = Math.max(0, Math.min(1, ((x - o.x0) * ex + (y - o.y0) * ey) / (ex * ex + ey * ey)))
      return Math.hypot(x - o.x0 - ex * u, y - o.y0 - ey * u) < 1e-6
    }
    for (const s of shut.filter((x) => x.kind === 0)) expect(open.some((o) => on(o, s.x0, s.y0)) && open.some((o) => on(o, s.x1, s.y1))).toBe(true)
  })

  it('side cracks are short, thinner than the crack they leave, and leave only main cracks', () => {
    expect(sides.length).toBeGreaterThanOrEqual(FISSURE.mains)
    expect(sides.length).toBeLessThanOrEqual(6 * FISSURE.mains)
    for (const r of sides) {
      expect(long(r)).toBeLessThanOrEqual(FISSURE.side.long[1])
      expect(r[0]!.w).toBeLessThan(FISSURE.side.share * FISSURE.main[1])
      const from = all.find((s) => s.kind === 0 && s.run !== r[0]!.run && Math.hypot(s.x1 - r[0]!.x0, s.y1 - r[0]!.y0) < 1e-9)!
      expect(mains.some((m) => m[0]!.run === from.run)).toBe(true)
    }
  })

  it('the lip lies in broken pieces on two to three fifths of the cracks, on the wall that faces the light, no wider than half the core', () => {
    const kind0 = all.filter((s) => s.kind === 0)
    const share = lipped(kind0) / kind0.reduce((a, s) => a + s.d1 - s.d0, 0)
    expect(share).toBeGreaterThanOrEqual(0.4)
    expect(share).toBeLessThanOrEqual(0.6)
    for (const r of mains.filter((m) => long(m) > 100)) {
      expect(lipped(r) / long(r)).toBeGreaterThanOrEqual(0.3)
      expect(lipped(r) / long(r)).toBeLessThanOrEqual(0.7)
      expect(r.some((s, k) => k > 0 && (s.lip !== 0) !== (r[k - 1]!.lip !== 0))).toBe(true)
    }
    for (const s of all) {
      if (s.kind === 2) expect(s.lip).toBe(0)
      if (s.lip === 0) continue
      const a = Math.atan2(s.y1 - s.y0, s.x1 - s.x0)
      const left = -Math.sin(a) * FISSURE.light[0] + Math.cos(a) * FISSURE.light[1]
      expect(s.lip * left).toBeLessThanOrEqual(0)
    }
    expect(FISSURE.lip.wide[1]).toBeLessThanOrEqual(0.5)
    expect(FISSURE.lip.gain).toBeLessThanOrEqual(0.35)
    expect(FISSURE.lip.dusk[2]).toBeGreaterThan(FISSURE.lip.dusk[0])
    expect(Math.max(...FISSURE.lip.dusk)).toBeLessThan(0.5)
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

  it('ends at the foot of a rim round any other middle too, as the echo before the charge has: nothing is cut where the charge stands, and round another middle no drawn px lies on a rim, in a trench or beyond one', () => {
    const { crack, crackGeo } = fissureMesh(all, QUAKE.wide)
    const keep = crackGeo.getAttribute('aKeep')
    const draw = (x: number, y: number): Float32Array => {
      crack.position.set(x - 960, 540 - y, 0)
      crack.updateMatrixWorld()
      return Float32Array.from(keep.array as Float32Array)
    }
    const long = (g: Seg): number => Math.hypot(g.x1 - g.x0, g.y1 - g.y0) + 0.35 * g.w + 0.35 * g.w1
    const home = homeOf()
    const whole = draw(home.x, home.y)
    all.forEach((g, k) => {
      expect(whole[k * 2]).toBeLessThan(0)
      expect(whole[k * 2 + 1]!).toBeGreaterThan(long(g))
    })
    expect(Array.from(whole)).toEqual(Array.from(keptFrom(all, null)))
    let cut = 0
    let full = 0
    for (const [dx, dy] of [[-150, -60], [90, -140], [-40, 120], [200, 30], [-260, -200]] as const) {
      const at = { x: home.x + dx, y: home.y + dy }
      const there = floorOf(at)
      if (there.rim(0, 0) < 20) continue
      const kept = draw(at.x, at.y)
      all.forEach((g, k) => {
        const len = Math.hypot(g.x1 - g.x0, g.y1 - g.y0)
        const end = Math.min(len, kept[k * 2 + 1]! - 0.35 * g.w)
        if (kept[k * 2 + 1]! <= kept[k * 2]!) { cut++; return }
        if (kept[k * 2 + 1]! > long(g)) full++
        else cut++
        for (let d = 0; d <= end; d += 1) expect(there.rim(g.x0 + ((g.x1 - g.x0) * d) / len, g.y0 + ((g.y1 - g.y0) * d) / len)).toBeGreaterThan(FISSURE.rim - 0.5)
      })
    }
    expect(cut).toBeGreaterThan(5)
    expect(full).toBeGreaterThan(all.length)
    expect(Array.from(draw(home.x, home.y))).toEqual(Array.from(whole))
    crackGeo.dispose()
  })

  it('is one piece of ground for each line, with the uniforms the ground drives', () => {
    const { crack, crackMat, crackGeo } = fissureMesh(all, QUAKE.wide)
    expect(crack.count).toBe(all.length)
    expect(crackGeo.getAttribute('aSeg').count).toBe(all.length)
    expect(crackGeo.getAttribute('aMore').count).toBe(all.length)
    for (const name of ['uReach', 'uGlow', 'uTime', 'uWide', 'uRoom', 'uThin', 'uOld', 'uCold']) expect(crackMat.uniforms[name], name).toBeDefined()
    expect(crackMat.uniforms.uWide!.value).toBe(QUAKE.wide)
    expect(crack.children.length).toBe(1)
    const lip = crack.children[0] as typeof crack
    expect(lip.geometry).toBe(crackGeo)
    expect((lip.material as typeof crackMat).uniforms).toBe(crackMat.uniforms)
    expect((lip.material as typeof crackMat).defines.LIP).toBe(1)
    crackGeo.dispose()
    crackMat.dispose()
    crack.dispose()
  })
})
