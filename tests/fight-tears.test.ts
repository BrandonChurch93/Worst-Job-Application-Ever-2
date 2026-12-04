import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { at } from '../src/scenes/fight/clock'
import { LAIN, TEARS, stoodLeg, tear } from '../src/scenes/fight/kit/tears'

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
    g.scale.set(1, 1, 1)
  }))
  const read = (): number[] => legs.flat().flatMap((g) => [g.visible ? 1 : 0, ...g.position.toArray(), ...g.quaternion.toArray(), ...g.scale.toArray()])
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
  it('throws it clear: more than 20 pixels on the first frame, never nearer the cap and up, every piece further from the cap than its hip after six frames, lying free and still drawn half a second on, and not drawn from 53.3 on', () => {
    const a = machine()
    const cap = a.cap.getWorldPosition(new THREE.Vector3())
    const flat = (p: THREE.Vector3): number => Math.hypot(p.x - cap.x, p.y - cap.y)
    for (const [i, on] of [[0, '52.4'], [2, '53.1'], [3, '53.2']] as const) {
      a.pose()
      const from = a.legs[i]![1]!.getWorldPosition(new THREE.Vector3()), hip = a.legs[i]![0]!.getWorldPosition(new THREE.Vector3())
      tear(at(on) + 1, a.m, stood)
      const to = a.legs[i]![1]!.getWorldPosition(new THREE.Vector3())
      expect(to.distanceTo(from), on).toBeGreaterThan(20)
      expect(flat(to), on).toBeGreaterThan(flat(from))
      expect(to.z, on).toBeGreaterThan(from.z)
      a.pose()
      tear(at(on) + 6, a.m, stood)
      for (const g of a.legs[i]!) expect(flat(g.getWorldPosition(new THREE.Vector3())), on).toBeGreaterThan(flat(hip))
      a.pose()
      tear(Math.min(at(on) + 30, at('53.3') - 1), a.m, stood)
      for (const g of a.legs[i]!) {
        expect(g.visible, on).toBe(true)
        expect(flat(g.getWorldPosition(new THREE.Vector3())), on).toBeGreaterThan(flat(hip))
      }
    }
    a.pose()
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
  it('draws a torn leg at life size all through: on its break, in its flight and where it lies', () => {
    const a = machine()
    const size = (n: number, i: number): number[] => { a.pose(); tear(n, a.m, stood); return a.legs[i]!.map((g) => g.scale.x) }
    for (const [i, on] of [[0, '52.4'], [2, '53.1'], [3, '53.2']] as const) {
      expect(size(at(on), i), on).toEqual([1, 1, 1])
      for (let f = 0; f < 29; f++) for (const v of size(at(on) + f, i)) expect(v, on).toBeCloseTo(1, 9)
      expect(size(at(on) + 6, 1), on).toEqual([1, 1, 1])
    }
    for (const v of size(at('53.1') + 28, 2)) expect(v).toBeCloseTo(1, 5)
  })
  it('is bright at the tear for two pictures and no more, and throws the second gun on 52.1, never the first', () => {
    const a = machine()
    const guns = [0, 1].map((i) => { const g = new THREE.Group(); g.name = 'look1-gun'; a.m.look.object.add(g); return g })
    const set = (): void => { a.pose(); guns.forEach((g, i) => { g.visible = true; g.position.set(40, i ? -120 : 120, 100); g.rotation.set(0, 0, 0) }) }
    const widest = (n: number): number => { set(); tear(n, a.m, stood); return Math.max(...a.held.getObjectByName('fight-tears')!.children.filter((o) => o.visible && ((o as THREE.Sprite).material as THREE.SpriteMaterial).blending === THREE.AdditiveBlending).map((o) => o.scale.x)) }
    for (const [on, size] of [['52.4', 0.8], ['53.1', 1], ['53.2', 1.25]] as const) {
      expect(widest(at(on)), on).toBeGreaterThan(100 * size)
      expect(widest(at(on) + 1), on).toBeGreaterThan(100 * size)
      expect(widest(at(on) + 2), on).toBeLessThan(100 * size)
      expect(widest(at(on)), on).toBeLessThan(160 * size)
    }
    set()
    const rest = guns.map((g) => g.position.clone())
    tear(at('52.1') - 1, a.m, stood)
    expect(guns[1]!.position.equals(rest[1]!)).toBe(true)
    tear(at('52.1') + 3, a.m, stood)
    expect(guns[0]!.position.equals(rest[0]!)).toBe(true)
    expect(guns[1]!.position.distanceTo(rest[1]!)).toBeGreaterThan(60)
    set()
    tear(at('53.3'), a.m, stood)
    expect(guns[0]!.visible).toBe(true)
    expect(guns[1]!.visible).toBe(false)
  })
  it('lifts a thrown leg so that no point of it lies under the floor, sets it down on the floor where it lands, and not on the frame of the break', () => {
    const a = machine()
    const bars = a.legs.map((leg) => leg.map((g) => { const me = new THREE.Mesh(new THREE.BoxGeometry(20, 20, 160)); g.add(me); return me }))
    const lowest = (i: number): number => {
      let low = Infinity
      const p = new THREE.Vector3()
      for (const me of bars[i]!) { me.updateWorldMatrix(true, false); const pts = me.geometry.getAttribute('position'); for (let j = 0; j < pts.count; j++) low = Math.min(low, p.fromBufferAttribute(pts, j).applyMatrix4(me.matrixWorld).z) }
      return low
    }
    for (const [i, on] of [[0, '52.4'], [2, '53.1'], [3, '53.2']] as const) {
      a.pose()
      const rest = a.legs[i]!.map((g) => g.position.clone())
      expect(lowest(i), on).toBeLessThan(-10)
      tear(at(on), a.m, stood)
      a.legs[i]!.forEach((g, j) => expect(g.position.distanceTo(rest[j]!), on).toBeLessThan(1e-6))
      for (const f of [6, 12, 20, 27]) {
        if (at(on) + f >= at('53.3')) continue
        a.pose()
        tear(at(on) + f, a.m, stood)
        expect(lowest(i), `${on}+${f}`).toBeGreaterThan(-0.01)
      }
      a.pose()
      tear(at('53.3') - 1, a.m, stood)
      expect(Math.abs(lowest(i)), `${on} at rest`).toBeLessThan(0.01)
    }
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
  it('leaves two legs standing when the whole figure is drawn: leg 3 on 53.1, no leg on 53.2, leg 2 on 53.3, leg 1 never, the parts lying until 54.1, and acts as before when that is not handed in', () => {
    const a = machine(), b = machine(), tall = { ...stood, tall: true }
    const moved = (n: number): boolean[] => { a.pose(); const rest = a.legs.map((l) => l[0]!.position.clone()); tear(n, a.m, tall); return a.legs.map((l, i) => !l[0]!.visible || l[0]!.position.distanceTo(rest[i]!) > 1) }
    expect(moved(at('52.4') + 1)).toEqual([true, false, false, false])
    expect(moved(at('53.1'))).toEqual([true, false, false, false])
    expect(moved(at('53.1') + 1)).toEqual([true, false, false, true])
    expect(moved(at('53.2') + 6)).toEqual([true, false, false, true])
    expect(moved(at('53.3'))).toEqual([true, false, false, true])
    expect(moved(at('53.3') + 1)).toEqual([true, false, true, true])
    for (let n = at('52.1'); n < at('54.3'); n += 7) expect(moved(n)[1], String(n)).toBe(false)
    a.pose()
    tear(at('54.1') - 1, a.m, tall)
    for (const i of [0, 2, 3]) expect(a.legs[i]!.every((g) => g.visible), String(i)).toBe(true)
    a.pose()
    tear(at('54.1'), a.m, tall)
    for (const i of [0, 2, 3]) expect(a.legs[i]!.every((g) => !g.visible), String(i)).toBe(true)
    expect(a.legs[1]!.every((g) => g.visible)).toBe(true)
    for (const n of [at('52.4') + 3, at('53.1') + 5, at('53.2') + 4, at('53.3'), at('54.1')]) {
      a.pose()
      tear(n, a.m, { ...stood, tall: false })
      b.pose()
      tear(n, b.m, stood)
      expect(a.read(), String(n)).toEqual(b.read())
    }
  })
  it('lays a torn leg of the whole figure flat on the floor, leaves a piece the boss has already shed in the room where it lies, and folds the leg from the height it stood at when the drop is handed in', () => {
    const a = machine(), tall = { ...stood, tall: true }
    const shed = new THREE.Group()
    shed.position.set(900, 300, -100)
    a.legs[0]![0]!.add(shed)
    a.pose()
    a.held.updateMatrixWorld(true)
    const lies = shed.getWorldPosition(new THREE.Vector3())
    const heights = (i: number): number[] => a.legs[i]!.map((g) => g.getWorldPosition(new THREE.Vector3()).z)
    const spread = (z: number[]): number => Math.max(...z) - Math.min(...z)
    expect(spread(heights(0))).toBeGreaterThan(90)
    for (const [i, on] of [[0, '52.4'], [3, '53.1'], [2, '53.3']] as const) {
      a.pose()
      shed.position.set(900, 300, -100)
      shed.quaternion.identity()
      tear(at(on) + 26, a.m, tall)
      expect(spread(heights(i)), on).toBeLessThan(6)
      expect(Math.max(...heights(i)), on).toBeLessThan(40)
    }
    for (const n of [at('52.4') + 1, at('52.4') + 9, at('53.2'), at('54.1') - 1]) {
      a.pose()
      shed.position.set(900, 300, -100)
      shed.quaternion.identity()
      tear(n, a.m, tall)
      a.held.updateMatrixWorld(true)
      expect(shed.getWorldPosition(new THREE.Vector3()).distanceTo(lies), String(n)).toBeLessThan(0.01)
    }
    const hip = (sag?: number): number => { a.pose(); tear(at('53.3') + 1, a.m, sag === undefined ? tall : { ...tall, sag }); return a.legs[2]![0]!.getWorldPosition(new THREE.Vector3()).z }
    expect(hip(56)).toBeGreaterThan(hip() + 10)
  })
  it('keeps a torn leg of the lifted figure in one fold, where the body stood on its break and fallen from the height its hip hung at, whatever the frame poses, and reads a drop under nought as none when no such place is handed in', () => {
    const a = machine(), tall = { ...stood, tall: true }
    const was = (n: number): { x: number; y: number; heading: number; sag: number } => ({ x: 1660 + (n - at('52.4')) * 0.7, y: 480, heading: Math.PI, sag: n < at('52.4') ? 0 : n < at('53.3') ? -Math.min(125, (n - at('52.4')) * 2) : 56 })
    const shape = (i: number): number[] => { const [h, k, f] = a.legs[i]!.map((g) => g.getWorldPosition(new THREE.Vector3())); return [...h!.toArray(), ...k!.toArray(), ...f!.toArray()] }
    const shake = (by: number): void => a.legs.forEach((leg) => leg.forEach((g, j) => { g.position.x += by * (j + 1); g.position.z += by; g.rotation.y += by / 100 }))
    for (const [i, on] of [[0, '52.4'], [3, '53.1'], [2, '53.3']] as const) {
      const lies = [26, 40, at('54.1') - 1 - at(on)].map((f, j) => {
        a.pose()
        shake(17 * j)
        a.m.look.object.position.set(700 + 31 * j, 60 - 9 * j, 12 * j)
        tear(at(on) + f, a.m, { ...tall, x: 1660 + 40 * j, sag: was(at(on) + f).sag, stoodAt: was })
        a.held.updateMatrixWorld(true)
        return shape(i)
      })
      a.m.look.object.position.set(700, 60, 0)
      for (const l of lies.slice(1)) l.forEach((v, c) => expect(v, `${on} ${c}`).toBeCloseTo(lies[0]![c]!, 2))
      expect(Math.max(lies[0]![2]!, lies[0]![5]!, lies[0]![8]!), on).toBeLessThan(70)
      const rise = Math.max(0, -was(at(on)).sag), p = stoodLeg(i, 1, rise, Math.PI)
      expect(p.hip[2], on).toBeCloseTo(LAIN.hipZ[i]! + rise / (226 / 590), 6)
      expect(Math.hypot(p.knee[0] - p.hip[0], p.knee[1] - p.hip[1], p.knee[2] - p.hip[2]), on).toBeCloseTo(200, 3)
      a.pose()
      tear(at(on) + 1, a.m, { ...tall, stoodAt: was })
      a.held.updateMatrixWorld(true)
      const hip = a.legs[i]![0]!.getWorldPosition(new THREE.Vector3()), from = was(at(on))
      expect(Math.hypot(hip.x - (from.x - 960), hip.y - (540 - from.y)), on).toBeLessThan(400)
      expect(hip.z, on).toBeGreaterThan((LAIN.hipZ[i]! * 226) / 590 + rise - 60)
      const beat = [0, 23].map((by) => { a.pose(); shake(by); tear(at(on), a.m, { ...tall, stoodAt: was }); a.held.updateMatrixWorld(true); return shape(i) })
      beat[1]!.forEach((v, c) => expect(v, `${on} beat ${c}`).toBeCloseTo(beat[0]![c]!, 6))
    }
    const hip = (sag?: number): number => { a.pose(); tear(at('53.3') + 1, a.m, sag === undefined ? tall : { ...tall, sag }); return a.legs[2]![0]!.getWorldPosition(new THREE.Vector3()).z }
    expect(hip(-125)).toBe(hip())
    expect(hip(-125)).toBe(hip(0))
  })
})
