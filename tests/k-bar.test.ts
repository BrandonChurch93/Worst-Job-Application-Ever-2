import * as THREE from 'three'
import { afterEach, describe, expect, it } from 'vitest'
import { setFilmFrame } from '../src/boss/film/cues'
import { fixToScreen, SCREEN } from '../src/boss/film/screen'
import { sceneShot } from '../src/boss/film/shots'
import { arrowAt } from '../src/boss/film/path'

const bar = (): THREE.Group => {
  const root = new THREE.Group()
  const o = new THREE.Group()
  o.add(new THREE.Mesh(new THREE.BoxGeometry(700, 60, 20), new THREE.MeshStandardMaterial()))
  root.add(o)
  return o
}
const lens = (f: number) => {
  const a = arrowAt(f)
  return a ? (sceneShot(f, f, [a.x - 960, 540 - a.y, 0], [0, -110, 0])?.pose ?? null) : null
}

describe('the health bar in the film', () => {
  afterEach(() => setFilmFrame(null))

  it('has one switch and it is off', () => {
    expect(SCREEN.bar).toBe(false)
  })

  it('is not drawn at any film frame of the boss scene, under a lens or without one', () => {
    expect(lens(9340)).not.toBeNull()
    for (const f of [7278, 7760, 7819, 8262, 9340, 10000, 10436]) {
      const o = bar()
      setFilmFrame(f)
      fixToScreen(o, lens(f))
      expect(o.visible, `frame ${f}`).toBe(false)
    }
  })

  it('is drawn on the live page, and comes back when the film ends', () => {
    const o = bar()
    fixToScreen(o, null)
    expect(o.visible).toBe(true)
    expect(o.matrixAutoUpdate).toBe(true)
    setFilmFrame(9340)
    fixToScreen(o, lens(9340))
    expect(o.visible).toBe(false)
    setFilmFrame(null)
    fixToScreen(o, null)
    expect(o.visible).toBe(true)
  })

  it('leaves alone a bar the live page has hidden itself', () => {
    const o = bar()
    o.visible = false
    fixToScreen(o, null)
    expect(o.visible).toBe(false)
  })
})
