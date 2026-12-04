import './setup'
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { at } from '../src/scenes/fight/clock'
import { atOf } from '../src/scenes/fight/contract'
import { SHED, act, pointOf, type Stance } from '../src/scenes/fight/kit/machine-acts'
import { ROUND_ONE, bound53, parts, roundOne } from '../src/scenes/fight/kit/machine-beating'
import { machineStates } from '../src/scenes/fight/kit/machine-states'

const figure = () => {
  const look = makeBoss(), group = new THREE.Group(), room = new THREE.Group()
  room.add(group); group.add(look.object)
  return { m: { look, states: machineStates(look.object), group }, room, look, group }
}
const v = new THREE.Vector3()
const boxOf = (o: THREE.Object3D): { x: number; y: number; low: number; top: number } => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9
  o.traverse((k) => {
    const mesh = k as THREE.Mesh, p = mesh.isMesh ? mesh.geometry.getAttribute('position') : null
    if (!p) return
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p as THREE.BufferAttribute, i).applyMatrix4(mesh.matrixWorld)
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z)
    }
  })
  return { x: (x0 + x1) / 2 + 960, y: 540 - (y0 + y1) / 2, low: z0, top: z1 }
}

describe('the beating, round one: the machine of bars 9 to 12', () => {
  const one = roundOne(), S = ROUND_ONE.slam, hit = at(S.lands)
  const f = figure()
  const footAt = (n: number, name = 'foot.1'): ReturnType<typeof boxOf> => {
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
    one.pose(n, f.m as never)
    f.room.updateMatrixWorld(true)
    return boxOf(f.look.object.getObjectByName(name)!)
  }
  it('it stands at home through the press and on the stand of the slam from the beat the foot waits', () => {
    const home = one.stand(at(ROUND_ONE.press.dips))
    expect(home.x).toBe(ROUND_ONE.home.x); expect(home.y).toBe(ROUND_ONE.home.y)
    for (let n = at('10.1'); n <= at('11.4+'); n++) { const s = one.stand(n); expect(Math.hypot(s.x - S.stand.x, s.y - S.stand.y)).toBeLessThan(1e-9); expect((s.heading * 180) / Math.PI).toBeCloseTo(S.heading) }
  })
  it('the slam foot waits high, is last in the air on the beat of contact and on the floor on the place the frame after', () => {
    const rows: string[] = []
    for (let n = hit - 3; n <= hit + 3; n++) { const b = footAt(n); rows.push(`${n}: middle (${b.x.toFixed(0)},${b.y.toFixed(0)}) underside ${b.low.toFixed(0)}`) }
    console.log(`PRINT slam, contact ${hit}, his place (${S.on.x},${S.on.y}): ${rows.join('; ')}`)
    for (let n = at('10.1'); n < hit; n++) { const b = footAt(n); expect(b.low).toBeGreaterThan(100); expect(Math.hypot(b.x - S.on.x, b.y - S.on.y)).toBeLessThan(70) }
    const on = footAt(hit), after = footAt(hit + 1)
    expect(on.low).toBeGreaterThan(60); expect(on.low).toBeLessThan(100)
    expect(after.low).toBeLessThan(3)
    expect(Math.hypot(after.x - S.on.x, after.y - S.on.y)).toBeLessThan(14)
    for (let n = hit + 1; n < at(S.lifts[0]); n++) expect(footAt(n).low).toBeLessThan(3)
    for (let n = at(S.lifts[1]); n <= at(S.sets[0]); n += 7) expect(footAt(n).low).toBeGreaterThan(100)
    expect(footAt(at(S.sets[1])).low).toBeLessThan(3)
    for (const n of [at('10.1'), hit - 1, hit, hit + 1, at(S.lifts[0]), at(S.lifts[1]), at('11.2')]) for (const name of ['foot.0', 'foot.2', 'foot.3']) expect(footAt(n, name).low).toBeLessThan(3)
  })
  it('no foot stands in the plate of a pillar from the stand of the slam to the shot', () => {
    const plates = [[185, 372], [577, 352], [157, 712], [563, 925], [1384, 352], [1775, 373], [1397, 722], [1802, 712]] as const
    const w = new THREE.Vector3()
    for (let n = at(S.walks[1]); n <= at(ROUND_ONE.cannon.up); n += 3) {
      footAt(n)
      for (const name of ['foot.0', 'foot.1', 'foot.2', 'foot.3']) {
        f.look.object.getObjectByName(name)!.getWorldPosition(w)
        for (const [px, py] of plates) expect(Math.max(Math.abs(w.x + 960 - px), Math.abs(540 - w.y - py))).toBeGreaterThan(38 + 20)
      }
    }
  })
  it('each rocket leaves the back on its beat, its nose is on its place on its contact and its own light is out before it', () => {
    const R = ROUND_ONE.rockets
    R.shots.forEach((shot, i) => {
      const lands = at(shot.lands), leaves = at(shot.leaves), pod = pointOf(one.stand(leaves), R.pod[0], R.pod[1], R.pod[2])
      const first = one.nose(i, leaves)!, last = one.nose(i, lands)!
      expect(Math.hypot(first.x - pod.x, first.y - pod.y, first.z - pod.z)).toBeLessThan(1e-9)
      expect(Math.hypot(last.x - shot.on.x, last.y - shot.on.y, last.z - (shot.on.z ?? 0))).toBeLessThan(1e-9)
      expect(one.nose(i, lands + 1)).toBeNull()
      const rows: string[] = []
      for (let n = lands - 3; n <= lands; n++) { const p = one.nose(i, n)!; rows.push(`${n}: (${p.x.toFixed(0)},${p.y.toFixed(0)}) ${p.z.toFixed(0)} up`) }
      console.log(`PRINT rocket ${i + 1}, contact ${lands}: ${rows.join('; ')}; none after`)
      const lit = (n: number): number => { const p = one.nose(i, n)!; return one.fire(n).filter((x) => x.kind === 'glow' && Math.hypot(x.at.x - p.x, x.at.y - p.y, x.at.z - p.z) < 1e-6).length }
      expect(lit(lands - R.dark - 1)).toBe(1)
      for (let n = lands - R.dark; n <= lands; n++) expect(lit(n)).toBe(0)
    })
    for (let n = at('9.1'); n < at(R.shots[0]!.leaves); n++) expect(one.fire(n).length).toBe(0)
    for (let n = at(R.shots[2]!.lands) + 1; n <= at('13.1'); n++) expect(one.fire(n).length).toBe(0)
    for (let n = at('9.1'); n <= at('13.1'); n++) expect(one.fire(n).filter((x) => x.kind === 'ring' || x.kind === 'ball').length).toBe(0)
  })
  it('it walks down the line of the cannon, turns onto it in steps with the hatch shut, then the cannon comes up', () => {
    const T = ROUND_ONE.turn, deg = (n: number): number => (one.stand(n).heading * 180) / Math.PI
    expect(deg(at(T.from))).toBeCloseTo(ROUND_ONE.slam.heading, 1)
    expect(deg(at(T.until))).toBeCloseTo(T.heading, 1)
    const end = one.stand(at(T.walks[1]))
    expect(Math.hypot(end.x - T.to.x, end.y - T.to.y)).toBeLessThan(1e-6)
    const line = (Math.atan2(352 - T.to.y, 577 - T.to.x) * 180) / Math.PI + 360
    expect(Math.abs(line - T.heading)).toBeLessThan(0.6)
    let still = 0
    for (let n = at(T.from); n < at(T.until); n++) if (one.stand(n + 1).heading === one.stand(n).heading) still++
    expect(still).toBeGreaterThanOrEqual(T.steps - 1)
    for (let n = at('9.1'); n < at(ROUND_ONE.cannon.opens); n++) { expect(one.stance(n).turret).toBe(0); expect(one.stance(n).big).toBeNull() }
    expect(one.stance(at(ROUND_ONE.cannon.up)).turret).toBeCloseTo(1, 2)
    expect(one.stance(at(ROUND_ONE.cannon.fires) - 1).big!.firedAt).toBeNull()
  })
  it('the lamps of the legs and the eye rise through the wait and are at rest from the strike', () => {
    const lamp = (n: number): number => one.stance(n).states!.lamps![0]!
    expect(lamp(at(S.rises))).toBeCloseTo(1, 2)
    expect(lamp(hit - 1)).toBeGreaterThan(lamp(hit - 30))
    expect(lamp(hit)).toBeCloseTo(ROUND_ONE.tell.lamps, 1)
    expect(lamp(hit + 1)).toBe(1)
    expect(one.stance(hit + 1).states!.eye).toBe(1)
  })
  it('the cannon fires on its beat: the body is thrown back along the gun on that frame and is home again, the feet give under 10, and no bar of its own is asked', () => {
    const C = ROUND_ONE.cannon, shot = at(C.fires), body = f.look.object.getObjectByName('boss-button')!.parent!
    const gun = body.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.type === 'Group' && c.children[0]!.rotation.order === 'ZYX')!
    const seen = (n: number): { fore: number; up: number; hull: number; feet: number[][] } => {
      f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
      one.pose(n, f.m as never)
      f.room.updateMatrixWorld(true)
      const s = one.stand(n), c = Math.cos(s.heading), k = Math.sin(s.heading)
      const along = (p: THREE.Vector3): number => (p.x + 960 - s.x) * c + (540 - p.y - s.y) * k
      let far = -1e9
      const pts: [number, number][] = []
      gun.traverse((o) => {
        const mesh = o as THREE.Mesh, p = mesh.isMesh ? mesh.geometry.getAttribute('position') : null
        if (!p) return
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p as THREE.BufferAttribute, i).applyMatrix4(mesh.matrixWorld); const a = along(v); pts.push([a, v.z]); far = Math.max(far, a) }
      })
      const tip = pts.filter((q) => q[0] > far - 2).map((q) => q[1])
      const feet = [0, 1, 2, 3].map((i) => { f.look.object.getObjectByName(`foot.${i}`)!.getWorldPosition(v); return [v.x, v.y, v.z] })
      return { fore: far, up: (Math.min(...tip) + Math.max(...tip)) / 2, hull: along(body.getWorldPosition(new THREE.Vector3())), feet }
    }
    const before = seen(shot - 1), on = seen(shot), after = seen(shot + 30)
    expect(one.muzzle(shot - 1)).toBeNull()
    expect(before.hull - on.hull).toBeGreaterThan(20)
    expect(Math.abs(after.hull - before.hull)).toBeLessThan(1)
    for (let n = shot; n <= shot + 40; n++) {
      const now = seen(n), s = one.stand(n), m = one.muzzle(n)!
      const fore = (m.x - s.x) * Math.cos(s.heading) + (m.y - s.y) * Math.sin(s.heading)
      expect(Math.abs(fore - now.fore), `the mouth along the gun on ${n}`).toBeLessThan(2.5)
      expect(Math.abs(m.z! - now.up), `the mouth's height on ${n}`).toBeLessThan(n === shot ? 4.5 : 2.5)
      for (let i = 0; i < 4; i++) expect(Math.hypot(now.feet[i]![0]! - before.feet[i]![0]!, now.feet[i]![1]! - before.feet[i]![1]!, now.feet[i]![2]! - before.feet[i]![2]!), `foot ${i} on ${n}`).toBeLessThan(10)
      const big = one.stance(n).big!
      expect(Math.hypot(big.x1 - big.x0, big.y1 - big.y0)).toBeLessThan(1)
      expect(big.firedAt).not.toBeNull()
    }
    expect(one.stance(shot - 1).big!.firedAt).toBeNull()
    expect(one.stand(shot + 20)).toEqual(one.stand(shot - 1))
  })
  it('its own two parts draw it with no folder asked: the hull stands where the function says and the fire shows only while a rocket flies', () => {
    const list: Parameters<typeof one.draw>[1] = []
    one.draw(atOf(at('11.1') + 4), list)
    expect(list.map((x) => x.part)).toEqual(Object.keys(parts))
    expect(one.parts).toBe(parts)
    const ctx = { light: () => undefined } as never
    const [hullShape, fireShape] = list as [typeof list[number], typeof list[number]]
    const hullPart = parts[hullShape.part!]!, firePart = parts[fireShape.part!]!
    const o = hullPart.make(hullShape, ctx), fl = firePart.make(fireShape, ctx)
    hullPart.pose!(o, hullShape, ctx); firePart.pose!(fl, fireShape, ctx)
    o.updateMatrixWorld(true)
    const w = new THREE.Vector3(), m = o.userData.machine as { look: { object: THREE.Object3D } }
    m.look.object.getObjectByName('foot.0')!.getWorldPosition(w)
    const own = new THREE.Vector3()
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0); one.pose(at('11.1') + 4, f.m as never); f.room.updateMatrixWorld(true)
    f.look.object.getObjectByName('foot.0')!.getWorldPosition(own)
    expect(w.distanceTo(own)).toBeLessThan(1e-6)
    expect(fl.children.filter((k) => k.visible).length).toBeGreaterThan(0)
    const still: typeof list = []
    one.draw(atOf(at('10.3')), still)
    firePart.pose!(fl, still[1]!, ctx)
    expect(fl.children.filter((k) => k.visible).length).toBe(0)
    hullPart.drop?.(o); firePart.drop?.(fl)
  })
  it('any pose of the new count is drawn on the same body: the part poses by the pose whose draw came last, and with no fire given none shows', () => {
    const calls: number[] = []
    const other = bound53((n, m) => { calls.push(n); act(n, m, { x: 700, y: 500, heading: 0 }) })
    const list: Parameters<typeof one.draw>[1] = []
    other(atOf(1234), list)
    expect(list.map((x) => x.part)).toEqual(Object.keys(parts))
    const ctx = { light: () => undefined } as never
    const hullPart = parts[list[0]!.part!]!, firePart = parts[list[1]!.part!]!
    const o = hullPart.make(list[0]!, ctx), fl = firePart.make(list[1]!, ctx)
    hullPart.pose!(o, list[0]!, ctx); firePart.pose!(fl, list[1]!, ctx)
    expect(calls).toEqual([1234])
    expect(fl.children.filter((k) => k.visible).length).toBe(0)
    const back: typeof list = []
    one.draw(atOf(at('11.1') + 4), back)
    hullPart.pose!(o, back[0]!, ctx)
    expect(calls).toEqual([1234])
    hullPart.drop?.(o); firePart.drop?.(fl)
  })
})

describe('the kit: what the machine has lost, said by the cell as numbers', () => {
  const f = figure()
  const early = at('9.1'), late = at('40.1')
  const gun = (): THREE.Object3D => {
    const body = f.look.object.getObjectByName('boss-button')!.parent!
    return body.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.type === 'Group' && c.children[0]!.rotation.order === 'ZYX')!
  }
  const shown = (o: THREE.Object3D): boolean => { let k: THREE.Object3D | null = o; while (k) { if (!k.visible) return false; k = k.parent } return true }
  const print = (n: number, s: Stance): string => {
    f.group.position.set(0, 0, 0); f.group.rotation.set(0, 0, 0)
    act(n, f.m as never, s)
    f.room.updateMatrixWorld(true)
    const out: string[] = []
    f.look.object.traverse((o) => { out.push(`${o.matrixWorld.elements.map((e) => e.toFixed(4)).join(',')}${shown(o) ? 1 : 0}`) })
    return out.join(';')
  }
  const stance = (state: NonNullable<Stance['state']>): Stance => ({ x: 960, y: 540, heading: Math.PI, turret: 1, state })
  const whole = { frame: early, shed: null, carriage: true, shut: false, bare: 0 } as const
  it('with the numbers given the frame handed in changes nothing: the same picture early and late', () => {
    expect(print(late, stance(whole))).toBe(print(early, stance(whole)))
    expect(print(late, stance({ ...whole, bare: 1 }))).toBe(print(early, stance({ ...whole, bare: 1 })))
    expect(print(late, stance(whole))).not.toBe(print(late, { x: 960, y: 540, heading: Math.PI, turret: 1 }))
  })
  it('the carriage is on or gone, the turret shut or not, and the cap bare by its number, as said', () => {
    print(late, stance(whole))
    expect(shown(gun())).toBe(true)
    print(early, stance({ ...whole, carriage: false }))
    expect(shown(gun())).toBe(false)
    print(early, stance({ ...whole, shut: true }))
    expect(shown(gun())).toBe(false)
    const glow = (n: number, bare: number): string => {
      print(n, stance({ ...whole, bare }))
      const out: string[] = []
      f.look.object.getObjectByName('boss-button')!.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (mesh.isMesh) for (const k of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) { const e = (k as THREE.MeshStandardMaterial).emissive; if (e) out.push(e.toArray().map((c) => c.toFixed(4)).join(',')) }
      })
      return out.join(';')
    }
    expect(glow(early, 1)).not.toBe(glow(early, 0))
    expect(glow(late, 1)).toBe(glow(early, 1))
    expect(glow(late, 0)).toBe(glow(early, 0))
  })
  it('the knee plate sits on the leg or lies where it was thrown, as said', () => {
    const plate = (state: NonNullable<Stance['state']>, n: number): string => {
      print(n, stance(state))
      const leg = f.look.object.getObjectByName(SHED.leg)!, out: string[] = []
      leg.traverse((o) => { o.getWorldPosition(v); out.push(`${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`) })
      return out.join(';')
    }
    const on = plate(whole, early), to = pointOf({ x: 960, y: 540, heading: Math.PI }, 200, 150, 0)
    expect(plate(whole, late)).toBe(on)
    const off = plate({ ...whole, shed: { since: SHED.flight, to } }, early)
    expect(off).not.toBe(on)
    expect(plate({ ...whole, shed: { since: SHED.flight, to } }, late)).toBe(off)
    expect(plate(whole, early)).toBe(on)
  })
})
