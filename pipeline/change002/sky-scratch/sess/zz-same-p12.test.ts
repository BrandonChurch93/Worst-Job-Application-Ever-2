import * as THREE from 'three'
import { expect, it } from 'vitest'
import { at } from '../src/scenes/fight/clock'
import { tear } from '../src/scenes/fight/kit/tears'
import { tear as old } from '../src/scenes/fight/kit/zz-old-tears'

function machine() {
  const held = new THREE.Group(), group = new THREE.Group(), object = new THREE.Group()
  held.add(group)
  group.add(object)
  object.position.set(700, 60, 0)
  object.rotation.z = Math.PI
  const cap = new THREE.Group()
  cap.name = 'boss-button'
  cap.position.set(0, 0, 133)
  object.add(cap)
  const guns = [0, 1].map((i) => { const g = new THREE.Group(); g.name = 'look1-gun'; g.position.set(40 * i, 20, 150); object.add(g); return g })
  const legs = [0, 1, 2, 3].map((i) => ['thigh', 'shin', 'foot'].map((p) => { const g = new THREE.Group(); g.name = `${p}.${i}`; object.add(g); return g }))
  const far = new THREE.Group()
  legs[0]![0]!.add(far)
  const pose = (): void => {
    guns.forEach((g, i) => { g.visible = true; g.position.set(40 * i, 20, 150); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1) })
    far.position.set(900, 300, -100); far.quaternion.identity()
    legs.forEach((leg, i) => leg.forEach((g, j) => {
      g.visible = true
      g.position.set((i < 2 ? 1 : -1) * (90 + 30 * j), (i % 2 ? 1 : -1) * (70 + 40 * j), 110 - 50 * j)
      g.rotation.set(0, 0.2 * j, 0.3 * i)
      g.scale.set(1, 1, 1)
    }))
  }
  const read = (): number[] => {
    held.updateMatrixWorld(true)
    const out: number[] = []
    held.traverse((o) => { out.push(o.visible ? 1 : 0, ...o.matrixWorld.elements); const m = (o as THREE.Mesh).material as THREE.Material & { opacity?: number } | undefined; if (m && !Array.isArray(m)) out.push(m.opacity ?? -1) })
    return out
  }
  return { m: { look: { object }, group }, pose, read }
}
it('draws every frame as the parent file does when the whole figure is not handed in', () => {
  const a = machine(), b = machine()
  let frames = 0
  for (const s of [{ x: 1660, y: 480, heading: Math.PI, gone: 0.5 }, { x: 1660, y: 480, heading: Math.PI, gone: 0 }, { x: 1500, y: 400, heading: 2.2, gone: 1, tall: false }]) {
    for (let n = at('52.1') - 10; n < at('54.3'); n++) {
      a.pose(); tear(n, a.m, s as never)
      b.pose(); old(n, b.m, s as never)
      expect(a.read(), String(n)).toEqual(b.read())
      frames++
    }
  }
  console.log('SAME frames', frames)
})
