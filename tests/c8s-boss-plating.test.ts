import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { BLOWS } from '../src/cursor/film/blows'
import { ANSWER, CHIPS, FLANK, bucklesAt } from '../src/boss/film/blows-answer'
import { CUE } from '../src/boss/film/cues'
import { ARMOUR } from '../src/boss/look1/armour'
import { CHIPPED, SPARKS, makeBlows } from '../src/boss/look1/blows'
import { PLATES, PLATING, dentsOn, makePlating, plateAt, rowOf } from '../src/boss/look1/plating'
import { K } from '../src/boss/look1/pose'

const flurry = BLOWS.filter((b) => b.frame > CUE.STAGE2 && b.frame < CUE.GALLOP && b.kind === 'punch' && b.from[0] < 0 && b.frame <= 9190)
const halves = (): { half: THREE.Group; side: number }[] => [1, -1].map((side) => ({ half: new THREE.Group(), side }))

describe('the plates on the flanks of the helm in the film', () => {
  it('takes every blow of the hand to the face as a buckle and no blast, hot on its frame and cold a second on', () => {
    expect(flurry.length).toBe(9)
    for (const b of flurry) {
      const i = BLOWS.indexOf(b)
      expect(bucklesAt(b.frame - 1).some((x) => x.index === i)).toBe(false)
      const now = bucklesAt(b.frame).find((x) => x.index === i)!
      expect(now.heat).toBe(1)
      const later = bucklesAt(b.frame + 60).find((x) => x.index === i)!
      expect(later.heat).toBeGreaterThanOrEqual(FLANK.keep)
      expect(later.heat).toBeLessThan(FLANK.keep + 0.07)
    }
    const blasts = BLOWS.map((b, i) => (b.kind === 'blast' ? i : -1)).filter((i) => i >= 0)
    expect(blasts.length).toBeGreaterThan(0)
    for (const x of bucklesAt(CUE.DOWN)) expect(blasts).not.toContain(x.index)
  })

  it('adds the damage up through the flurry in ONE dent that deepens with each blow, and the struck plate at the front stands further out after it than before, never past its most', () => {
    const first = flurry[0]!, last = flurry[flurry.length - 1]!
    const row = rowOf(first.z)
    const front = PLATES.findIndex((p) => p.row === row && p.ahead === 0)
    for (const side of [1, -1]) {
      const had = dentsOn(bucklesAt(first.frame - 1), side).filter((d) => d.plate === front).length
      let deep = 0
      for (const b of flurry) {
        const mine = dentsOn(bucklesAt(b.frame), side).filter((d) => d.plate === front)
        expect(mine.length).toBe(had + 1)
        const d = mine[mine.length - 1]!
        expect(d.deep).toBeGreaterThanOrEqual(deep)
        deep = d.deep
      }
      expect(deep).toBeGreaterThan(PLATING.dent.deep[0])
      expect(deep).toBeLessThanOrEqual(PLATING.dent.deep[1])
      const before = plateAt(bucklesAt(first.frame - 1), PLATES[front]!, side).tilt
      const after = plateAt(bucklesAt(last.frame + FLANK.jolt[1]), PLATES[front]!, side).tilt
      expect(after - before).toBeGreaterThan(0.03)
      for (let f = CUE.FORMED; f <= CUE.DOWN; f += 3) for (const p of PLATES) expect(plateAt(bucklesAt(f), p, side).tilt).toBeLessThanOrEqual(FLANK.most + 2 * FLANK.jolt[0] * 1.4 * 3)
      expect(plateAt(bucklesAt(CUE.FORMED), PLATES[front]!, side)).toEqual({ tilt: 0, heat: 0 })
    }
  })

  it('keeps every dent wide, shallow, on its own plate and clear of the next, and the plates no more than 2 px of the page proud of the wall', () => {
    for (const side of [1, -1]) {
      const all = dentsOn(bucklesAt(Infinity), side)
      expect(all.length).toBeGreaterThan(1)
      expect(all.length).toBeLessThan(bucklesAt(Infinity).length)
      all.forEach((d, n) => {
        const p = PLATES[d.plate]!
        const w = p.x[1] - p.x[0] - PLATING.gap, tall = p.long - PLATING.gap
        expect(p.ahead).toBe(0)
        expect(d.x).toBeGreaterThan(0)
        expect(d.x).toBeLessThan(w)
        expect(Math.abs(d.y)).toBeLessThan(tall / 2)
        expect(2 * d.r).toBeGreaterThanOrEqual(3 * 14)
        expect(d.r).toBeLessThanOrEqual(PLATING.dent.most)
        expect(d.deep).toBeLessThanOrEqual(PLATING.thick - PLATING.lift)
        for (const o of all.slice(0, n)) if (o.plate === d.plate) expect(Math.hypot(o.x - d.x, o.y - d.y)).toBeGreaterThanOrEqual(PLATING.dent.join * Math.min(o.r, d.r) * 0.9)
      })
    }
    expect((PLATING.lift + PLATING.thick + PLATING.bolt.tall) * K).toBeLessThanOrEqual(2.1)
    expect((PLATING.lift + PLATING.thick + PLATING.bolt.tall + PLATING.bolt.out + PLATING.dent.ridge[0] * PLATING.dent.deep[1]) * K).toBeLessThanOrEqual(3)
    for (const xs of PLATING.cols) { expect(xs[0]).toBe(0); expect(xs[xs.length - 1]).toBe(ARMOUR.helm.deep) }
  })

  it('is not there on the live site; in the film a dent is hot for three frames at the blow and dark after, and the seams are dim but beside fresh damage', () => {
    const hs = halves()
    const plating = makePlating(hs)
    const roots = hs.map((h) => h.half.children[0]!)
    const seen = (r: THREE.Object3D): { dents: number; lit: number; seam: number } => {
      let dents = 0, lit = 0, seam = 0
      r.traverse((o) => {
        const me = o as THREE.Mesh
        if (typeof o.userData.dents === 'number') dents += o.userData.dents
        if (!me.isMesh) return
        const mat = me.material as THREE.MeshBasicMaterial
        const heat = me.geometry.getAttribute('heat')
        if (heat) { let most = 0; for (let i = 0; i < heat.count; i++) most = Math.max(most, heat.getX(i)); if (most > 0) lit++; expect(most).toBeLessThanOrEqual(PLATING.hot[0]) }
        if (mat.isMeshBasicMaterial) seam = Math.max(seam, mat.color.r)
      })
      return { dents, lit, seam }
    }
    plating.pose(null, 1)
    for (const r of roots) expect(r.visible).toBe(false)
    plating.pose(CUE.FORMED, 1)
    for (const r of roots) expect(seen(r)).toEqual({ dents: 0, lit: 0, seam: PLATING.seam[0] * PLATING.dim })
    const last = flurry[flurry.length - 1]!.frame
    roots.forEach((r, n) => {
      const side = hs[n]!.side
      for (const age of [0, 1, 2]) {
        plating.pose(last + age, 1)
        expect(r.visible).toBe(true)
        expect(seen(r).lit).toBe(1)
        expect(seen(r).dents).toBe(dentsOn(bucklesAt(last + age), side).length)
      }
      plating.pose(last, 1)
      const hot = seen(r).seam
      expect(hot).toBeGreaterThan(PLATING.seam[0] * 0.5)
      plating.pose(last + PLATING.flash.length, 1)
      expect(seen(r).lit).toBe(0)
      expect(seen(r).seam).toBeLessThan(hot)
    })
    const quiet = BLOWS.filter((b) => b.kind !== 'blast').reduce((m, b) => Math.max(m, b.frame), 0) + 60
    plating.pose(quiet, 1)
    for (const r of roots) { expect(seen(r).lit).toBe(0); expect(seen(r).seam).toBeLessThan(PLATING.seam[0] * (PLATING.dim + 0.03)) }
    plating.pose(null, 1)
    for (const r of roots) expect(r.visible).toBe(false)
  })
})

describe('the chips of metal among the sparks', () => {
  it('fly only where the film gives a lens, a few to a blow, small, and are gone with the sparks', () => {
    const group = new THREE.Group()
    const blows = makeBlows(group, new THREE.Object3D())
    const chips = group.children.find((c) => c.name === CHIPPED) as THREE.InstancedMesh
    const sparks = group.children.find((c) => c.name === SPARKS) as THREE.InstancedMesh
    const lens = { eye: [0, -4000, 200], right: [1, 0, 0], up: [0, 0, 1] }
    const b = flurry[0]!
    blows.pose(b.frame + ANSWER.sparks.late + 2, true, 1)
    expect(chips.count).toBe(0)
    expect(chips.visible).toBe(false)
    expect(sparks.count).toBeGreaterThan(0)
    blows.pose(b.frame + ANSWER.sparks.late + 2, true, 1, lens)
    expect(chips.count).toBeGreaterThanOrEqual(CHIPS.count[0])
    expect(chips.count).toBeLessThanOrEqual(CHIPS.count[1])
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3()
    for (let i = 0; i < chips.count; i++) { chips.getMatrixAt(i, m); m.decompose(p, q, s); expect(Math.max(s.x, s.y, s.z)).toBeLessThanOrEqual(CHIPS.size[1] * 1.1 + 1e-6) }
    let most = 0
    for (let f = CUE.STAGE2; f < CUE.GALLOP; f++) { blows.pose(f, true, 1, lens); most = Math.max(most, chips.count) }
    expect(most).toBeLessThan(CHIPS.pool)
    blows.pose(BLOWS[BLOWS.length - 1]!.frame + ANSWER.sparks.life + 1, true, 1, lens)
    expect(chips.count).toBe(0)
  })
})
