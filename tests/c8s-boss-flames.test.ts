import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { makeArmour } from '../src/boss/look1/armour'
import { buildModel } from '../src/boss/look1/model'

describe('the flames at the vents of the boss', () => {
  const model = buildModel()
  makeArmour(model)
  const meshes: THREE.Mesh[] = []
  model.body.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh) })
  const coloured = meshes.filter((m) => m.geometry.getAttribute('color') !== undefined)

  it('every colour value of every tongue is a finite number, the tips included', () => {
    expect(coloured.length).toBeGreaterThanOrEqual(60)
    let seen = 0
    for (const m of coloured) for (const v of m.geometry.getAttribute('color').array as ArrayLike<number>) { expect(Number.isFinite(v)).toBe(true); seen++ }
    expect(seen).toBeGreaterThan(60 * 18)
  })

  it('every point of every part of the body is a finite number', () => {
    for (const m of meshes) for (const v of m.geometry.getAttribute('position').array as ArrayLike<number>) expect(Number.isFinite(v)).toBe(true)
  })
})
