import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { CUE } from '../src/boss/film/cues'
import { CAP_WORD, wordReads, wordShown } from '../src/boss/film/cap'

const lens = (): THREE.PerspectiveCamera => {
  const c = new THREE.PerspectiveCamera(40, 16 / 9, 1, 5000)
  c.position.set(0, 0, 800)
  c.lookAt(0, 0, 0)
  c.updateMatrixWorld(true)
  return c
}
const turned = (z: number): THREE.Matrix4 => new THREE.Matrix4().makeRotationZ(z)

describe('the word on the Submit cap is not drawn upside down once the machine falls', () => {
  it('reads 1 when its head is up on the lens, -1 when its head is down and 0 on its side', () => {
    const c = lens()
    expect(wordReads(turned(0), c)).toBeCloseTo(1, 6)
    expect(wordReads(turned(Math.PI), c)).toBeCloseTo(-1, 6)
    expect(wordReads(turned(Math.PI / 2), c)).toBeCloseTo(0, 6)
    expect(wordReads(turned(-Math.PI / 2), c)).toBeCloseTo(0, 6)
  })
  it('is whole on the live site and on every film frame before the fall, whatever way it reads', () => {
    for (const reads of [-1, -0.5, 0, 0.5, 1]) {
      expect(wordShown(null, reads)).toBe(1)
      for (const f of [CUE.ROUND2, CUE.VOLLEY, CUE.FALL - 1, CUE.FALL - 0.125]) expect(wordShown(f, reads), `frame ${f}`).toBe(1)
    }
  })
  it('from the fall on is whole while it reads upright, gone while it reads upside down, and fades between with no step', () => {
    for (const f of [CUE.FALL, CUE.FALL + 0.375, CUE.DOWN, CUE.ARMS, CUE.PRESS]) {
      for (let reads = CAP_WORD.soft; reads <= 1; reads += 0.05) expect(wordShown(f, reads), `frame ${f} reads ${reads}`).toBe(1)
      for (let reads = -1; reads <= -CAP_WORD.soft; reads += 0.05) expect(wordShown(f, reads), `frame ${f} reads ${reads}`).toBe(0)
      let was = 0
      for (let reads = -CAP_WORD.soft; reads <= CAP_WORD.soft; reads += 0.01) {
        const now = wordShown(f, reads)
        expect(now).toBeGreaterThanOrEqual(was)
        expect(now - was).toBeLessThan(0.05)
        was = now
      }
    }
  })
})
