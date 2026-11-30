import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { filmFrameNow } from '../src/boss/film/cues'
import { filmDart, filmSpark } from '../src/boss/film/darts'

const mesh = (): THREE.Mesh => new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial())
const told = (o: THREE.Object3D): unknown[] => [o.visible, o.position.toArray(), o.scale.toArray(), o.rotation.toArray(), (o as THREE.Mesh).material]

describe('the arrow shots off the film', () => {
  it('is asked with no film frame drawn', () => {
    expect(filmFrameNow()).toBeNull()
  })

  it('hands back the very dart it was given, the same parts in the same order, and changes nothing when it is drawn', () => {
    const root = new THREE.Group()
    const pool = mesh(), tail = mesh(), body = mesh(), glint = mesh()
    root.add(pool, tail, body, glint)
    tail.scale.set(520, 1, 1)
    const parts = [pool, tail, body, glint]
    const before = parts.map(told)
    const out = filmDart(root, { pool, tail, body, glint })
    expect(out).toBe(root)
    expect(root.children).toEqual(parts)
    root.position.set(40, 20, 0)
    root.updateMatrixWorld(true)
    root.updateMatrixWorld(true)
    expect(root.children).toEqual(parts)
    expect(parts.map(told)).toEqual(before)
    expect(root.matrixWorld.elements[12]).toBe(40)
  })

  it('hands back the very spark it was given, the same parts in the same order, and changes nothing when it is drawn', () => {
    const root = new THREE.Group()
    const star = mesh(), halo = mesh(), flecks = mesh()
    root.add(halo, star, flecks)
    star.scale.set(60, 60, 1)
    const parts = [halo, star, flecks]
    const before = parts.map(told)
    const out = filmSpark(root, { star, rest: [halo, flecks] })
    expect(out).toBe(root)
    expect(root.children).toEqual(parts)
    root.updateMatrixWorld(true)
    root.updateMatrixWorld(true)
    expect(root.children).toEqual(parts)
    expect(parts.map(told)).toEqual(before)
  })
})
