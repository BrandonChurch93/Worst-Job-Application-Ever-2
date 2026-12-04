import { describe, expect, it } from 'vitest'
import './setup'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1'
import { act, type Stance } from '../src/scenes/fight/kit/machine-acts'
import { CANNON_LOOSE, cannonLoose, cannonSeat, type CannonWhere } from '../src/scenes/fight/kit/machine-cannon'
import { type Machine } from '../src/scenes/fight/kit/machine-stand'
import { machineStates } from '../src/scenes/fight/kit/machine-states'

const N = 3000
const stance = (x: number, y: number, heading: number): Stance => ({ x, y, heading, stage: 0 })
const make = (): Machine => { const look = makeBoss(); const group = new THREE.Group(); group.add(look.object); return { look, states: machineStates(look.object), group } }
const sums = (o: THREE.Object3D): string => {
  const out: number[] = []
  const walk = (c: THREE.Object3D): void => {
    if (!c.visible) return
    out.push(c.position.x, c.position.y, c.position.z, c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w, c.scale.x, c.scale.z)
    const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined
    if (m && m.color) out.push(m.color.r, m.color.g, m.color.b, m.opacity)
    c.children.forEach(walk)
  }
  walk(o)
  return out.map((v) => v.toFixed(4)).join(',')
}
const count = (o: THREE.Object3D): number => { let k = 0; o.traverse(() => { k++ }); return k }
const parts = (m: Machine) => {
  const body = m.look.object.getObjectByName('boss-button')!.parent!
  const carriage = body.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.rotation.order === 'ZYX')!
  return { body, carriage, root: carriage.children[0]! }
}
const world = (o: THREE.Object3D): THREE.Matrix4 => { o.updateWorldMatrix(true, false); return o.matrixWorld.clone() }
const on = (run: () => void): void => { CANNON_LOOSE.on = true; try { run() } finally { CANNON_LOOSE.on = false } }
const HELD: CannonWhere = { x: 1010, y: 640, z: 150, turn: 0.4, tip: 0.3, roll: 0.2 }
const FLOWN: CannonWhere = { x: 1400, y: 580, z: 260, turn: -0.2, tip: 2.4, roll: 1.1, lit: 1 }

describe('the cannon as a loose piece: one function, its own switch', () => {
  it('ships switched off, and switched off or handed no place it says no and leaves the machine as the old pose set it', () => {
    expect(CANNON_LOOSE.on).toBe(false)
    const m = make()
    act(N, m, stance(1000, 500, 0.7))
    const plain = sums(m.look.object)
    expect(cannonLoose(m, HELD)).toBe(false)
    expect(sums(m.look.object)).toBe(plain)
    on(() => { expect(cannonLoose(m, null)).toBe(false) })
    expect(sums(m.look.object)).toBe(plain)
    m.look.dispose()
  })

  it('switched on it shows the old carriage at the place, height and turn handed in, whole and at the body\'s own size, wherever the machine stands', () => on(() => {
    const m = make()
    const p = parts(m)
    act(N, m, stance(1000, 500, 0.7))
    const had = count(m.look.object)
    const seen: string[] = []
    for (const s of [stance(1000, 500, 0.7), stance(700, 820, -2.1)]) for (const w of [HELD, FLOWN]) {
      act(N, m, s)
      expect(cannonLoose(m, w)).toBe(true)
      expect(p.carriage.visible).toBe(true)
      const at = new THREE.Vector3(CANNON_LOOSE.grip, 0, 0).applyMatrix4(world(p.root))
      expect(at.x).toBeCloseTo(w.x - 960, 3)
      expect(at.y).toBeCloseTo(540 - w.y, 3)
      expect(at.z).toBeCloseTo(w.z, 3)
      const size = new THREE.Vector3(), turn = new THREE.Quaternion(), spot = new THREE.Vector3(), hull = new THREE.Vector3()
      world(p.root).decompose(spot, turn, size)
      world(p.body).decompose(spot, new THREE.Quaternion(), hull)
      for (const v of [size.x, size.y, size.z]) expect(v).toBeCloseTo(hull.x, 6)
      expect(hull.y).toBeCloseTo(hull.x, 6)
      expect(hull.z).toBeCloseTo(hull.x, 6)
      const bore = new THREE.Vector3(1, 0, 0).applyQuaternion(turn), tip = w.tip ?? 0
      expect(bore.x).toBeCloseTo(Math.cos(w.turn) * Math.cos(tip), 5)
      expect(bore.y).toBeCloseTo(Math.sin(w.turn) * Math.cos(tip), 5)
      expect(bore.z).toBeCloseTo(Math.sin(tip), 5)
      const up = new THREE.Vector3(0, 0, 1).applyQuaternion(turn)
      const level = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(w.roll ?? 0, -tip, w.turn, 'ZYX')))
      expect(up.distanceTo(level)).toBeLessThan(1e-5)
      for (const c of p.root.children) if (c.type === 'Group') expect(c.position.x).toBe(0)
      expect(p.carriage.scale.toArray()).toEqual([1, 1, 1])
      expect(p.carriage.quaternion.toArray()).toEqual([0, 0, 0, 1])
      seen.push(world(p.root).elements.map((v) => v.toFixed(3)).join(','))
    }
    expect(seen[2]).toBe(seen[0])
    expect(seen[3]).toBe(seen[1])
    expect(count(m.look.object)).toBe(had)
    m.look.dispose()
  }))

  it('the hatch lies shut on the deck under it', () => on(() => {
    const m = make()
    const p = parts(m)
    const risen = { ...stance(1000, 500, 0.7), turret: 1 }
    act(N, m, risen)
    p.carriage.visible = false
    const open = sums(m.look.object)
    act(N, m, risen)
    m.states.turret.shut()
    const shut = sums(m.look.object)
    expect(shut).not.toBe(open)
    act(N, m, risen)
    cannonLoose(m, HELD)
    p.carriage.visible = false
    expect(sums(m.look.object)).toBe(shut)
    m.look.dispose()
  }))

  it('it keeps no memory: a frame drawn after others equals the same frame drawn first, and the old pose takes the carriage back whole', () => on(() => {
    const a = make(), b = make()
    act(N, a, stance(1000, 500, 0.7))
    cannonLoose(a, HELD)
    const first = sums(a.look.object)
    act(N + 9, b, stance(900, 600, 1.9))
    cannonLoose(b, FLOWN)
    act(N, b, stance(1000, 500, 0.7))
    cannonLoose(b, HELD)
    expect(sums(b.look.object)).toBe(first)
    act(N, a, { ...stance(1000, 500, 0.7), turret: 1 })
    const risen = sums(a.look.object)
    cannonLoose(a, FLOWN)
    act(N, a, { ...stance(1000, 500, 0.7), turret: 1 })
    expect(sums(a.look.object)).toBe(risen)
    a.look.dispose()
    b.look.dispose()
  }))

  it('the seat: where the standing cannon is, in the loose piece\'s own terms, so the piece leaves the hull from the very place with no jump; nothing when no cannon stands', () => {
    const m = make()
    const p = parts(m)
    act(N, m, stance(1000, 500, 0.7))
    expect(cannonSeat(m)).toBeNull()
    for (const s of [stance(1000, 500, 0.7), stance(700, 820, -2.1)]) {
      act(N, m, { ...s, turret: 1 })
      const plain = sums(m.look.object)
      const stood = world(p.root).elements.slice()
      const seat = cannonSeat(m)!
      expect(sums(m.look.object)).toBe(plain)
      expect(seat.z).toBeGreaterThan(60)
      on(() => { expect(cannonLoose(m, seat)).toBe(true) })
      world(p.root).elements.forEach((v, i) => expect(v).toBeCloseTo(stood[i]!, 3))
    }
    m.look.dispose()
  })

  it('its lamps go from the old rest to the old stood-up level by the share handed in, and no heat shows', () => on(() => {
    const m = make()
    const p = parts(m)
    act(N, m, stance(1000, 500, 0.7))
    const red = (): number[] => p.root.children.filter((c) => ((c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined)?.userData.base !== undefined).map((c) => ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).color.r)
    cannonLoose(m, { ...HELD, lit: 0 })
    const low = red()
    cannonLoose(m, { ...HELD, lit: 1 })
    const high = red()
    cannonLoose(m, { ...HELD, lit: 7 })
    expect(red()).toEqual(high)
    expect(low.length).toBe(2)
    low.forEach((v, i) => expect(high[i]!).toBeGreaterThan(v * 3))
    const heat = p.root.children.filter((c) => c.type === 'Group')[2]!.children.map((c) => (c as THREE.Mesh).material as THREE.MeshBasicMaterial).find((g) => g.transparent && g.userData.base !== undefined)!
    expect(heat.opacity).toBe(0)
    m.look.dispose()
  }))
})
