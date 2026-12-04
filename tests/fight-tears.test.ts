import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { at } from '../src/scenes/fight/clock'
import { TEARS, tear } from '../src/scenes/fight/kit/tears'

// A stand-in for the machine as the look poses it: four legs of three pieces each, set anew on every pose, and the cap.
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
  const legs = [0, 1, 2, 3].map((i) => ['thigh', 'shin', 'foot'].map((p) => { const g = new THREE.Group(); g.name = `${p}.${i}`; object.add(g); return g }))
  const pose = (): void => legs.forEach((leg, i) => leg.forEach((g, j) => {
    g.visible = true
    g.position.set((i < 2 ? 1 : -1) * (90 + 30 * j), (i % 2 ? 1 : -1) * (70 + 40 * j), 110 - 50 * j)
    g.rotation.set(0, 0.2 * j, 0.3 * i)
  }))
  const read = (): number[] => legs.flat().flatMap((g) => [g.visible ? 1 : 0, ...g.position.toArray(), ...g.quaternion.toArray()])
  return { m: { look: { object }, group }, held, legs, cap, pose, read }
}
const stood = { x: 1660, y: 480, heading: Math.PI, gone: 0.5 }

describe('the fight scene: the parts torn off the machine in bars 52 and 53', () => {
  it('changes nothing before 52.1, and nothing at all with its switch off', () => {
    const a = machine()
    a.pose()
    const rest = a.read()
    for (const n of [0, at('46.1'), at('51.3'), at('52.1') - 1]) { tear(n, a.m, stood); expect(a.read(), String(n)).toEqual(rest) }
    expect(a.held.getObjectByName('fight-tears')).toBeUndefined()
    TEARS.on = false
    try { for (const n of [at('52.4') + 3, at('53.2') + 3]) { tear(n, a.m, stood); expect(a.read(), String(n)).toEqual(rest) } } finally { TEARS.on = true }
  })
  it('tears a leg off on the beat itself, each on its own break, and never the leg the walk finds lying', () => {
    const a = machine()
    const moved = (n: number): boolean[] => { a.pose(); const rest = a.legs.map((l) => l[0]!.position.clone()); tear(n, a.m, stood); return a.legs.map((l, i) => !l[0]!.visible || l[0]!.position.distanceTo(rest[i]!) > 1) }
    expect(moved(at('52.1') + 4)).toEqual([false, false, false, false])
    expect(moved(at('52.4'))).toEqual([false, false, false, false])
    expect(moved(at('52.4') + 1)).toEqual([true, false, false, false])
    expect(moved(at('53.1') + 1)).toEqual([true, false, true, false])
    expect(moved(at('53.2') + 1)).toEqual([true, false, true, true])
    for (let n = at('52.1'); n < at('54.3'); n += 7) expect(moved(n)[1], String(n)).toBe(false)
  })
  it('throws it clear at speed: more than 30 pixels on the first frame, to page-up-right and up, and it is not drawn from 53.3 on', () => {
    const a = machine()
    a.pose()
    const from = a.legs[0]![1]!.getWorldPosition(new THREE.Vector3())
    tear(at('52.4') + 1, a.m, stood)
    const to = a.legs[0]![1]!.getWorldPosition(new THREE.Vector3())
    expect(to.distanceTo(from)).toBeGreaterThan(30)
    expect(to.x).toBeGreaterThan(from.x)
    expect(to.y).toBeGreaterThan(from.y)
    expect(to.z).toBeGreaterThan(from.z)
    a.pose()
    tear(at('53.3'), a.m, stood)
    for (const i of [0, 2, 3]) expect(a.legs[i]!.every((g) => !g.visible), String(i)).toBe(true)
    expect(a.legs[1]!.every((g) => g.visible)).toBe(true)
  })
  it('draws a frame the same whatever frame was drawn before it', () => {
    const a = machine(), b = machine()
    const sprites = (x: ReturnType<typeof machine>): number[] => x.held.getObjectByName('fight-tears')!.children.flatMap((o) => [o.visible ? 1 : 0, ...(o.visible ? [...o.position.toArray(), o.scale.x, ((o as THREE.Sprite).material as THREE.SpriteMaterial).opacity] : [])])
    const n = at('53.1') + 6
    for (const k of [at('52.1') + 2, at('53.2') + 9, at('52.4') + 20, n]) { a.pose(); tear(k, a.m, stood) }
    for (const k of [at('54.1'), n]) { b.pose(); tear(k, b.m, stood) }
    expect(a.read()).toEqual(b.read())
    expect(sprites(a)).toEqual(sprites(b))
    expect(sprites(a).length).toBeGreaterThan(200)
  })
  it('stands sparks and smoke at each wound from its beat, and never moves the cap', () => {
    const a = machine()
    const rest = a.cap.position.clone()
    const seen = (n: number): number => { a.pose(); tear(n, a.m, stood); return a.held.getObjectByName('fight-tears')!.children.filter((o) => o.visible).length }
    const first = seen(at('52.1') + 2), second = seen(at('52.4') + 2), third = seen(at('53.2') + 2)
    expect(first).toBeGreaterThan(10)
    expect(second).toBeGreaterThan(first)
    expect(third).toBeGreaterThan(second)
    expect(seen(at('53.3'))).toBe(0)
    expect(a.cap.position.equals(rest)).toBe(true)
    expect(a.cap.visible).toBe(true)
  })
})
