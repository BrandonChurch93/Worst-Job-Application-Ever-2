import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { BLOWS } from '../src/cursor/film/blows'
import { ANSWER, CHIPS, FLANK, bucklesAt } from '../src/boss/film/blows-answer'
import { CUE } from '../src/boss/film/cues'
import { ARMOUR } from '../src/boss/look1/armour'
import { CHIPPED, SPARKS, makeBlows } from '../src/boss/look1/blows'
import { PLATES, PLATING, dentOn, makePlating, plateAt, rowOf } from '../src/boss/look1/plating'
import { K } from '../src/boss/look1/pose'

const flurry = BLOWS.filter((b) => b.frame > CUE.STAGE2 && b.frame < CUE.GALLOP && b.kind === 'punch' && b.from[0] < 0 && b.frame <= 9190)
const halves = (): { half: THREE.Group; side: number }[] => [1, -1].map((side) => ({ half: new THREE.Group(), side }))

describe('the plates on the flanks of the helm in the film', () => {
  it('takes every blow of the hand to the face as a buckle and no blast, hot on its frame and cooled to its ember a second on', () => {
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

  it('adds the damage up through the flurry: one more dent with each blow, and the struck plate at the front stands further out after it than before, never past its most', () => {
    const first = flurry[0]!, last = flurry[flurry.length - 1]!
    const row = rowOf(first.z)
    const front = PLATES.find((p) => p.row === row && p.ahead === 0)!
    let had = bucklesAt(first.frame - 1).length
    for (const b of flurry) { const n = bucklesAt(b.frame).length; expect(n).toBe(had + 1); had = n }
    for (const side of [1, -1]) {
      const before = plateAt(bucklesAt(first.frame - 1), front, side).tilt
      const after = plateAt(bucklesAt(last.frame + FLANK.jolt[1]), front, side).tilt
      expect(after - before).toBeGreaterThan(0.03)
      for (let f = CUE.FORMED; f <= CUE.DOWN; f += 3) for (const p of PLATES) expect(plateAt(bucklesAt(f), p, side).tilt).toBeLessThanOrEqual(FLANK.most + 2 * FLANK.jolt[0] * 1.4 * 3)
      expect(plateAt(bucklesAt(CUE.FORMED), front, side)).toEqual({ tilt: 0, heat: 0 })
    }
  })

  it('keeps every dent on its own plate, and the plates no more than 2 px of the page proud of the wall', () => {
    for (const side of [1, -1]) for (const b of bucklesAt(Infinity)) {
      const d = dentOn(b, side), p = PLATES[d.plate]!
      const w = p.x[1] - p.x[0] - PLATING.gap, tall = p.long - PLATING.gap
      expect(d.x - d.r).toBeGreaterThanOrEqual(0)
      expect(d.x + d.r).toBeLessThanOrEqual(w)
      expect(Math.abs(d.y) + d.r).toBeLessThanOrEqual(tall / 2)
    }
    expect((PLATING.lift + PLATING.thick + PLATING.bolt.tall + PLATING.dent.proud) * K).toBeLessThanOrEqual(2.1)
    for (const xs of PLATING.cols) { expect(xs[0]).toBe(0); expect(xs[xs.length - 1]).toBe(ARMOUR.helm.deep) }
  })

  it('is not there on the live site, and in the film shows the dents of the blows that have landed and no other', () => {
    const hs = halves()
    const plating = makePlating(hs)
    const roots = hs.map((h) => h.half.children[0]!)
    plating.pose(null, 1)
    for (const r of roots) expect(r.visible).toBe(false)
    const f = flurry[3]!.frame
    plating.pose(f, 1)
    for (const r of roots) {
      expect(r.visible).toBe(true)
      let dents = 0
      r.traverse((o) => { if (o.userData.dent !== undefined && o.visible) dents++ })
      expect(dents).toBe(bucklesAt(f).length)
    }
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
