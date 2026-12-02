import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { BURST, LAMP, shardLife } from '../src/table/burst'
import { chance, thrown } from '../src/table/real/lights/fx'
import { buildShell, poseShell } from '../src/table/real/lights/shell'
import type { Zone } from '../src/table/real/zone'
import { FINALE, SAVE_BLOW, saveLong } from '../src/pages/step3/finale'

const FRAME = 1 / 60
const SHORT = 0.66
const glow = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ blending: THREE.AdditiveBlending })
const made = (): ReturnType<typeof buildShell> => buildShell(new THREE.Group(), { tier: 2 } as unknown as Zone, 14, glow)
const all = { chance, thrown, keep: (): number => 1 }
const placeOf = (m: THREE.InstancedMesh, i: number): THREE.Vector3 => {
  const at = new THREE.Matrix4()
  m.getMatrixAt(i, at)
  return new THREE.Vector3().setFromMatrixPosition(at)
}

describe('ruling on the bursts: a white core for 2 frames, pieces that die at unequal times inside 10 to 14 frames, a few dark pieces of the steel shell with hot edges', () => {
  it('draws the white core for 2 frames and every piece for 10 to 14, not all the same', () => {
    expect(BURST.flash / FRAME).toBeCloseTo(2, 9)
    expect(BURST.white[0]).toBe(BURST.white[1])
    expect(BURST.white[1]).toBe(BURST.white[2])
    expect(shardLife(0) / FRAME).toBeCloseTo(10, 9)
    expect(shardLife(1) / FRAME).toBeCloseTo(14, 9)
    for (const serial of [3, 17, 40]) {
      const lives = Array.from({ length: BURST.shards }, (_, i) => Math.ceil(shardLife(chance(serial, i + 680)) / FRAME))
      expect(Math.min(...lives)).toBeGreaterThanOrEqual(10)
      expect(Math.max(...lives)).toBeLessThanOrEqual(14)
      expect(new Set(lives).size).toBeGreaterThanOrEqual(3)
    }
  })

  it('throws a few dark pieces, each with its hot sides, and none is left at the 14th frame', () => {
    const s = made()
    expect(BURST.pieces).toBeGreaterThanOrEqual(3)
    expect(BURST.pieces).toBeLessThanOrEqual(6)
    expect(Math.max(BURST.steel[0]!, BURST.steel[1]!, BURST.steel[2]!)).toBeLessThan(0.25)
    expect((s.edges.material as THREE.Material).blending).toBe(THREE.AdditiveBlending)
    expect((s.pieces.material as THREE.Material).blending).toBe(THREE.NormalBlending)
    let was = Infinity
    const seen: number[] = []
    for (let f = 0; f <= 14; f++) {
      poseShell(s, [[f * FRAME, 9, 100, 200, 0]], all)
      expect(s.pieces.count).toBeLessThanOrEqual(was)
      expect(s.edges.count).toBe(s.pieces.count * BURST.edges.length)
      was = s.pieces.count
      seen.push(was)
    }
    expect(seen[0]).toBe(BURST.pieces)
    expect(seen[9]).toBe(BURST.pieces)
    expect(seen[14]).toBe(0)
    expect(s.pieces.visible).toBe(false)
    expect(s.edges.visible).toBe(false)
  })

  it('sends each piece out from the burst, up and then down again while it is drawn', () => {
    const s = made()
    const out: number[][] = []
    const high: number[][] = []
    for (let f = 0; f < 10; f++) {
      poseShell(s, [[f * FRAME, 9, 100, 200, 0]], all)
      for (let i = 0; i < BURST.pieces; i++) {
        const p = placeOf(s.pieces, i)
        ;(out[i] ??= []).push(Math.hypot(p.x - 100, p.y - 200))
        ;(high[i] ??= []).push(p.z)
      }
    }
    for (let i = 0; i < BURST.pieces; i++) {
      for (let f = 1; f < 10; f++) expect(out[i]![f]!).toBeGreaterThan(out[i]![f - 1]!)
      expect(Math.max(...high[i]!)).toBeGreaterThan(high[i]![9]!)
    }
  })

  it('lights the hot sides orange, dimmer as the piece ages, and draws nothing where the ball with the arrow is in the way', () => {
    const s = made()
    const c = new THREE.Color()
    const light: number[] = []
    for (const f of [0, 4, 8]) {
      poseShell(s, [[f * FRAME, 9, 100, 200, 0]], all)
      s.edges.getColorAt(0, c)
      expect(c.r).toBeGreaterThan(c.g)
      expect(c.g).toBeGreaterThan(c.b)
      light.push(c.r)
    }
    expect(light[1]!).toBeLessThan(light[0]!)
    expect(light[2]!).toBeLessThan(light[1]!)
    poseShell(s, [[0, 9, 100, 200, 0]], { chance, thrown, keep: () => 0 })
    expect(s.pieces.count).toBe(0)
    expect(s.edges.count).toBe(0)
  })
})

describe('ruling on the arrow: no pixel of it clips while the machine stands at the save', () => {
  it('adds no more even light to the arrow than a tenth of the lamp, the most at which no side of it was white on 6904 to 6916', () => {
    expect(LAMP.fill).toBeGreaterThanOrEqual(0)
    expect(LAMP.fill).toBeLessThanOrEqual(0.1)
  })
})

describe('ruling on the save: the arrow stays white while the machine stands', () => {
  it('presses the arrow no shorter than its own length at the bat\'s blow just before the catch, in the film only', () => {
    const at = FINALE.caught - SAVE_BLOW.within / 2
    expect(saveLong(true, at, SHORT)).toBe(Math.max(SHORT, SAVE_BLOW.long))
    expect(saveLong(false, at, SHORT)).toBe(SHORT)
    expect(saveLong(true, FINALE.caught - SAVE_BLOW.within - 0.01, SHORT)).toBe(SHORT)
    expect(saveLong(true, FINALE.caught, SHORT)).toBe(SHORT)
    expect(SAVE_BLOW.long).toBeGreaterThanOrEqual(0)
    expect(SAVE_BLOW.long).toBeLessThanOrEqual(1)
  })
  it('lifts the fast ball\'s dimming of the arrow\'s lamp by a share between none and all', () => {
    expect(LAMP.whole).toBeGreaterThanOrEqual(0)
    expect(LAMP.whole).toBeLessThanOrEqual(1)
  })
})
