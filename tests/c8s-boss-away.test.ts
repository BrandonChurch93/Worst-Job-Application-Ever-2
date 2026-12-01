import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { BLOWS } from '../src/cursor/film/blows'
import { ANSWER, blowSparks } from '../src/boss/film/blows-answer'
import { CUE } from '../src/boss/film/cues'
import { BLOWN, SPARKS, makeBlows } from '../src/boss/look1/blows'
import { ARMOUR, EYE_FILM } from '../src/boss/look1/armour'
import { eyeHotAt, eyeStruckAt, hullPointAt, BODY } from '../src/boss/film/top'
import { K } from '../src/boss/look1/pose'
import { CAP, capLit, capNow, capSet } from '../src/boss/film/cap'

const S = ANSWER.sparks
const cone = (b: { from: readonly number[]; down?: number; kind: string }): boolean => (b.down ?? 0) < S.cone.down && b.kind !== 'blast'
const hands = BLOWS.filter((b) => b.frame > CUE.STAGE2 && b.frame < CUE.GALLOP && b.kind === 'punch' && b.from[0] < 0)

describe('the sparks of a blow in the film', () => {
  it('leave on the far side of the contact, away from the arm, as the lens sees it, and start at the contact when they first show', () => {
    const group = new THREE.Group()
    const blows = makeBlows(group, new THREE.Object3D())
    const mesh = group.children.find((c) => c.name === SPARKS) as THREE.InstancedMesh
    const lens = { eye: [0, -4000, 200], right: [1, 0, 0], up: [0, 0, 1] }
    const m = new THREE.Matrix4(), p = new THREE.Vector3()
    const first = hands.find((b) => cone(b))!
    let seen = 0, nearest = Infinity
    for (let f = first.frame; f <= first.frame + 14; f++) {
      blows.pose(f, true, 1, lens)
      let n = 0
      for (const b of blowSparks(f)) {
        for (let i = 0; i < b.count && n < BLOWN.sparks; i++, n++) {
          if (b.index >= ANSWER.own || !cone(b) || b.from[0] >= 0) continue
          mesh.getMatrixAt(n, m)
          p.setFromMatrixPosition(m)
          const struck = eyeStruckAt(BLOWS[b.index]!, f - b.age + S.late)
          expect(struck).not.toBeNull()
          const west = struck![0] - 960 - p.x
          expect(west).toBeGreaterThan(0)
          if (b.age === S.late) nearest = Math.min(nearest, west)
          seen++
        }
      }
      expect(mesh.count).toBe(n)
    }
    expect(seen).toBeGreaterThan(40)
    expect(nearest).toBeLessThanOrEqual(S.cone.start + 1)
  })

  it('keeps the older fan where no lens is given, so the live site is as it was', () => {
    const a = new THREE.Group(), b = new THREE.Group()
    const one = makeBlows(a, new THREE.Object3D()), two = makeBlows(b, new THREE.Object3D())
    const f = hands[0]!.frame + S.late + 2
    one.pose(f, true, 1)
    two.pose(f, true, 1, null)
    const ma = a.children.find((c) => c.name === SPARKS) as THREE.InstancedMesh, mb = b.children.find((c) => c.name === SPARKS) as THREE.InstancedMesh
    expect(ma.count).toBe(mb.count)
    expect(ma.count).toBeGreaterThan(0)
    expect(Array.from(ma.instanceMatrix.array.slice(0, ma.count * 16))).toEqual(Array.from(mb.instanceMatrix.array.slice(0, mb.count * 16)))
  })
})

describe('the eye under the blows', () => {
  it('gives the sparks of a hand blow to the face a point on the eye plate itself, and none for a blast', () => {
    const H = ARMOUR.helm
    for (const b of hands) {
      const at = eyeStruckAt(b, b.frame + S.late)!
      const mid = hullPointAt(b.frame + S.late, (H.x + H.deep + H.bevel) * K, 0, (H.slit.z + BODY.risen) * K)
      const side = Math.hypot(at[0] - mid[0], at[1] - mid[1])
      expect(side).toBeGreaterThanOrEqual(H.slit.y[0] * K - 1e-6)
      expect(side).toBeLessThanOrEqual(H.slit.y[1] * K + (H.slit.high / 2) * K)
      expect(Math.abs(at[2] - mid[2])).toBeLessThanOrEqual((H.slit.high / 2) * K + 1e-6)
    }
    for (const b of BLOWS.filter((x) => x.kind === 'blast')) expect(eyeStruckAt(b, b.frame)).toBeNull()
  })

  it('is hot and soft at the edge on the frame of a hand blow to the face, has cooled by half two frames on, and is as it was away from the blows and under the blasts', () => {
    expect(eyeHotAt(CUE.STAGE2)).toMatchObject({ heat: 0, soft: 0 })
    expect(eyeHotAt(CUE.ROUND1 + 20)).toMatchObject({ heat: 0, soft: 0 })
    expect(eyeHotAt(CUE.FALL - 20)).toMatchObject({ heat: 0, soft: 0 })
    const b = hands[0]!
    expect(eyeHotAt(b.frame)).toMatchObject({ heat: 1, soft: 1 })
    for (const k of BLOWS.filter((x) => x.kind === 'blast' && !BLOWS.some((y) => y.kind !== 'blast' && y.frame <= x.frame && x.frame - y.frame <= EYE_FILM.seen))) expect(eyeHotAt(k.frame).heat).toBe(0)
    const gap = Math.min(...hands.slice(1).map((h, i) => h.frame - hands[i]!.frame))
    expect(gap).toBeGreaterThanOrEqual(2)
    expect(Math.exp(-2 / EYE_FILM.cool)).toBeLessThan(0.5)
    const last = BLOWS.filter((x) => x.kind !== 'blast').pop()!
    expect(eyeHotAt(last.frame + EYE_FILM.seen + 1)).toMatchObject({ heat: 0, soft: 0 })
  })
})

describe('the tube round the cap', () => {
  it('is parted wholly while the button is shown in the film and not at all otherwise', () => {
    capSet(null, 1, 1, 1, 1)
    expect(capNow.on.value).toBe(0)
    const button = new THREE.Object3D()
    button.position.set(10, 20, 30)
    capSet(button, 400, 100, 50, 24)
    expect(CAP.keep).toBe(1)
    expect(capNow.on.value).toBe(1)
    expect(capNow.at.toArray()).toEqual([10, 20, 54])
    expect(capNow.half.toArray()).toEqual([200, 50, 50])
    expect(capNow.deep.value).toBe(24)
    capSet(null, 1, 1, 1, 1)
    expect(capNow.on.value).toBe(0)
  })

  it('lifts the light of the cap only while the tube stands over it: from the first frames of the beam on him to half a second after he is gone, and never dims it', () => {
    const [from, to] = CAP.from
    expect(capLit(0, 0, from, to)).toBe(1)
    expect(capLit(from, 0, from, to)).toBe(1)
    expect(capLit(to, 0, from, to)).toBe(1 + CAP.lit)
    expect(capLit(1, 0, from, to)).toBe(1 + CAP.lit)
    expect(capLit(1, CAP.fade, from, to)).toBe(1)
    expect(capLit(1, 5, from, to)).toBe(1)
    let was = 1
    for (let g = 0; g <= 1.0001; g += 0.01) { const k = capLit(g, 0, from, to); expect(k).toBeGreaterThanOrEqual(was); was = k }
    for (let a = 0; a <= 1; a += 0.02) { const k = capLit(1, a, from, to); expect(k).toBeLessThanOrEqual(was); expect(k).toBeGreaterThanOrEqual(1); was = k }
  })
})
