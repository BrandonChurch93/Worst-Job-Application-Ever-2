import { describe, expect, it } from 'vitest'
import { FIRE, beamLead, finishState, type FinishInput } from '../src/boss/finish/acting'
import fs from 'node:fs'
import * as THREE from 'three'
import { ARM, HOLD, makeArms } from '../src/cursor/act/arms'
import { POSES, jawOf, mixPose, palmsAt, reachOf, toPage } from '../src/cursor/stand/rig'

const M = { arms: 0, charge: 0.1, thrust: 3.68, fire: 4.13, end: 6.26 }
const at = (time: number): FinishInput => ({ time, arrow: { x: 520, y: 500 }, marks: M, target: { x: 960, y: 650 }, charge: Math.min(1, Math.max(0, (time - M.charge) / (M.fire - M.charge - 0.3))), shot: 1 })

describe('the two hands of the standing arrow as one jaw', () => {
  it('is a cage at the hip in the charge and an open jaw toward the target at the fire', () => {
    for (const p of [POSES.charge0, POSES.charge1, POSES.coil]) {
      expect(p.jaw).toBe(1)
      expect(p.gape!).toBeLessThan(1)
      expect(Math.cos(p.bear!)).toBeLessThan(-0.7)
      expect((p.hands[0][0] + p.hands[1][0]) / 2).toBeLessThan(p.hip[0] - 20)
      expect(p.hands[0][1]).toBeGreaterThan(p.hands[1][1])
    }
    for (const p of [POSES.aim, POSES.fire, POSES.fireOver]) {
      expect(p.jaw).toBe(1)
      expect(p.gape!).toBeGreaterThan(1.3)
      expect(p.bear).toBe(0)
      expect(p.hands[0][1]).toBeGreaterThan(p.hands[1][1])
    }
  })

  it('has no jaw in the poses that are not the charge or the fire, and mixes into one', () => {
    for (const p of [POSES.lying, POSES.ready, POSES.power, POSES.spent, POSES.knees, POSES.fistUp, POSES.blow]) expect((p as { jaw?: number }).jaw ?? 0).toBe(0)
    const half = mixPose(POSES.ready, POSES.charge1, 0.5)
    expect(half.jaw).toBeCloseTo(0.5, 9)
    expect(half.gape).toBeCloseTo(POSES.charge1.gape!, 9)
    expect(half.bear).toBeCloseTo(POSES.charge1.bear!, 9)
  })

  it('keeps the hands joined from the deep charge through the thrust to the end of the beam, in one turn', () => {
    let last = Infinity
    for (let t = 2.2; t <= M.end - 0.1; t += 1 / 60) {
      const p = finishState(at(t)).pose
      expect(p.jaw ?? 0).toBeGreaterThan(0.999)
      if (t >= M.thrust && t <= M.fire) {
        expect(p.bear!).toBeLessThanOrEqual(Math.max(last, 2.8) + 1e-9)
        last = Math.min(last, p.bear!)
      }
    }
    expect(finishState(at(M.fire + 0.4)).pose.bear).toBeCloseTo(0, 6)
    expect(finishState(at(M.fire + 0.4)).pose.gape!).toBeGreaterThan(1.3)
  })

  it('pulls both arms straight within three frames of the thrust and keeps them straight while the beam burns', () => {
    const taut = (t: number): number => finishState(at(t)).pose.taut ?? 0
    let first = -1
    let full = -1
    for (let f = 0; f < 40 && full < 0; f++) {
      const k = taut(M.thrust + f / 60)
      if (k > 0 && first < 0) first = f
      if (k > 0.999) full = f
    }
    expect(first).toBeGreaterThanOrEqual(0)
    expect(full - first).toBeLessThanOrEqual(3)
    for (let t = M.thrust + full / 60; t <= M.end; t += 1 / 60) expect(taut(t)).toBeGreaterThan(0.999)
    expect(taut(M.charge + 2)).toBe(0)
    expect(taut(M.end + 0.6)).toBe(0)
    for (const p of [POSES.lying, POSES.ready, POSES.power, POSES.charge1, POSES.coil, POSES.spent, POSES.knees]) expect((p as { taut?: number }).taut ?? 0).toBe(0)
  })

  it('thrusts the arms out long: the near arm at its rest length from the thrust to the end of the beam, never over 1.1 of it, but while the recoil throws the body back from the palms, which stay: then both arms give, for under a quarter of a second', () => {
    const near: number[] = []
    const far: number[] = []
    const thrown: [number, number][] = []
    const leaves = M.fire + beamLead(M.thrust, M.fire)
    for (let t = M.thrust + 12 / 60; t <= M.end; t += 1 / 120) {
      const r = reachOf(finishState(at(t)).pose)
      if (t > leaves && t < leaves + FIRE.hold[1]) thrown.push(r)
      else { far.push(r[0]); near.push(r[1]) }
    }
    expect(Math.max(...thrown.map((r) => r[1]))).toBeGreaterThan(1.2 * ARM.rest)
    expect(Math.max(...thrown.map((r) => r[1]))).toBeLessThan(1.36 * ARM.rest)
    expect(Math.max(...thrown.map((r) => r[0]))).toBeLessThan(1.78 * ARM.rest)
    expect(thrown.filter((r) => r[1] > 1.1 * ARM.rest).length / 120).toBeLessThan(0.25)
    expect(Math.min(...near)).toBeGreaterThanOrEqual(38)
    expect(Math.max(...near)).toBeLessThanOrEqual(ARM.rest)
    expect(Math.max(...near)).toBeLessThan(1.1 * ARM.rest)
    expect(Math.min(...far)).toBeGreaterThan(Math.max(...near))
    expect(Math.max(...far)).toBeLessThan(63)
    expect(reachOf(POSES.charge1)[1]).toBeLessThan(ARM.rest)
  })

  it('says in one place where the hands are and which way the palms face: back at the hip in the charge, at the target at the fire', () => {
    expect(palmsAt(POSES.ready)).toBeNull()
    const charge = finishState(at(2.5))
    const c = palmsAt(charge.pose)!
    expect(c.face.x).toBeLessThan(-0.7)
    expect(Math.hypot(c.face.x, c.face.y, c.face.z)).toBeCloseTo(1, 9)
    expect(Math.hypot(charge.fx.ball!.x - c.x, charge.fx.ball!.y - c.y, charge.fx.ball!.z - c.z)).toBeLessThan(6)
    for (const dt of [0.1, 0.5, 1.2, 2]) {
      const fire = finishState(at(M.fire + dt))
      const f = palmsAt(fire.pose)!
      expect(f.face).toEqual({ x: 1, y: 0, z: 0 })
      const h = fire.pose.hands
      const mid = toPage(fire.pose, (h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2, (h[0][2] + h[1][2]) / 2)
      expect(f.x).toBeCloseTo(mid.x, 9)
      expect(f.y).toBeCloseTo(mid.y, 9)
      expect(f.z).toBeCloseTo(mid.z, 9)
      const b = fire.fx.beam!
      expect(b.x - f.x).toBeGreaterThan(0)
      expect(Math.hypot(b.x - f.x, b.y - f.y, b.z - f.z)).toBeLessThan(26)
    }
  })

  it('never draws the warm part of the outline on the arms, the hands and the legs: their shell has its own stuff, and its warm share is set to nothing', () => {
    const text = fs.readFileSync('src/cursor/stand/figure.ts', 'utf8')
    expect(text).toContain('const limb = of !== shoes')
    expect(text).toContain('limbMat.uniforms.uK!.value = 0')
    expect(text.match(/limbMat\.uniforms\.uK!\.value = /g)!.length).toBe(1)
    expect(text).toContain('const on = (r.limb ? lit : warm + lit) > 0.004')
  })

  it('keeps the cold rim on the rubber thin and only on the side turned to the light, and no flame of the charge over the arms once the beam burns and the eye is behind', () => {
    const text = fs.readFileSync('src/cursor/stand/figure.ts', 'utf8')
    expect(text).toContain('round: 0, most: 2.4 / 1080')
    expect(text).toContain('at.xyz += normalize(n) * min(uWide, most);')
    expect(fs.readFileSync('src/boss/finish/fx.ts', 'utf8')).toContain('flames.visible = glow.visible && out > 0.06 && !(fx.beam && fx.lens && backOf(p, fx.lens.eye))')
  })

  it('holds the hands as looked up: curled round the ball in the charge; at the fire open as a jaw, the upper fingers up, the lower down, both bent as claws as much as in the charge, both palms square to the target', () => {
    for (const p of [POSES.charge0, POSES.charge1]) expect(jawOf(p)!.claw).toBeCloseTo(1, 9)
    const fire = jawOf(POSES.fire)!
    expect(fire.claw).toBeCloseTo(1, 9)
    expect(fire.along[0][1]).toBeGreaterThan(0.95)
    expect(fire.along[1][0]).toBeLessThan(0.3)
    expect(fire.along[1][1]).toBeLessThan(-0.95)
    for (const v of [...fire.back, ...fire.along]) expect(Math.abs(v[2])).toBeLessThan(1e-9)
    expect(Math.hypot(fire.wrists[0][0] - fire.wrists[1][0], fire.wrists[0][1] - fire.wrists[1][1], fire.wrists[0][2] - fire.wrists[1][2])).toBeLessThanOrEqual(3)
    expect(fire.back[0][0]).toBeLessThan(-0.7)
    expect(fire.face).toEqual([1, 0, 0])
    const cage = jawOf(POSES.charge1)!
    expect(cage.along[1][1]).toBeCloseTo(-cage.along[0][1], 9)
  })

  it('gives a turned hand four fingers and a thumb, and leaves a hand that is not turned as it was: its fourth finger is nothing', () => {
    const scales = (turned: boolean): { fingers: number[]; palm: THREE.Vector3 } => {
      const arms = makeArms!()
      const one = { along: [0, 1, 0] as [number, number, number], back: [0, 0, 1] as [number, number, number], share: 1, claw: 0 }
      arms.turned = turned ? [one, one] : [null, null]
      arms.apply([new THREE.Vector3(-10, 0, 0), new THREE.Vector3(10, 0, 0)], [new THREE.Vector3(-40, 20, 5), new THREE.Vector3(40, 20, 5)], { grip: [0, 0], strain: 0, time: 0 })
      const meshes = arms.root.children.filter((c) => (c as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh[]
      const joints = meshes.find((m) => m.count === 20)!
      const palms = meshes.find((m) => m.count === 2)!
      const m = new THREE.Matrix4()
      const size = new THREE.Vector3()
      const fingers = [0, 2, 4, 6, 8].map((k) => { joints.getMatrixAt(k, m); return size.setFromMatrixScale(m).y })
      palms.getMatrixAt(0, m)
      const palm = new THREE.Vector3().setFromMatrixScale(m)
      arms.dispose()
      return { fingers, palm }
    }
    const plain = scales(false)
    const glove = scales(true)
    expect(plain.fingers[4]).toBe(0)
    expect(plain.fingers[1]! / plain.fingers[0]!).toBeCloseTo(1.1, 6)
    expect(plain.fingers[3]! / plain.fingers[0]!).toBeCloseTo(0.8, 6)
    expect(plain.palm.x).toBeCloseTo(plain.palm.z, 6)
    for (const k of [0, 1, 2, 4]) expect(glove.fingers[k]! / plain.fingers[0]!).toBeGreaterThan(1.04)
    expect(glove.palm.z / glove.palm.x).toBeLessThan(0.5)
  })

  it('holds the fingers close together and bent as if round a ball in the charge, keeps each hand an open claw up to the aim, and makes it a cupped claw once the jaw opens past the aim, its fingers hooked and the tips of the outer two bent toward the middle, by numbers of the hold alone: a turned hand that is given no hold is the glove as it was', () => {
    expect(jawOf(POSES.charge0)!.hold).toBe(0)
    expect(jawOf(POSES.charge1)!.hold).toBe(0)
    expect(jawOf(POSES.fire)!.hold).toBe(1)
    expect(jawOf(POSES.fireOver)!.hold).toBe(1)
    for (const pose of [POSES.ready, POSES.power, POSES.spent, POSES.knees, POSES.fistUp]) expect(jawOf(pose)).toBeNull()
    const hand = (hold: number | undefined): { roots: THREE.Vector3[]; tips: THREE.Vector3[]; long: number; thick: number; palm: number } => {
      const arms = makeArms!()
      const one = { along: [0, 1, 0] as [number, number, number], back: [0, 0, 1] as [number, number, number], share: 1, claw: 1, ...(hold === undefined ? {} : { hold }) }
      arms.turned = [one, one]
      arms.apply([new THREE.Vector3(-10, 0, 0), new THREE.Vector3(10, 0, 0)], [new THREE.Vector3(-40, 20, 5), new THREE.Vector3(40, 20, 5)], { grip: [0, 0], strain: 0, time: 0 })
      const meshes = arms.root.children.filter((c) => (c as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh[]
      const joints = meshes.find((m) => m.count === 20)!
      const palms = meshes.find((m) => m.count === 2)!
      const m = new THREE.Matrix4()
      const size = new THREE.Vector3()
      const way = (k: number): THREE.Vector3 => { joints.getMatrixAt(k, m); return new THREE.Vector3().setFromMatrixColumn(m, 1).normalize() }
      joints.getMatrixAt(0, m)
      size.setFromMatrixScale(m)
      const long = size.y
      const thick = size.x
      palms.getMatrixAt(0, m)
      const palm = size.setFromMatrixScale(m).y
      const out = { roots: [0, 2, 4, 8].map(way), tips: [1, 3, 5, 9].map(way), long, thick, palm }
      arms.dispose()
      return out
    }
    const widest = (v: THREE.Vector3[]): number => Math.max(...v.map((a) => Math.max(...v.map((b) => a.angleTo(b)))))
    const glove = hand(undefined)
    const cage = hand(0)
    const claw = hand(1)
    const front = hand(0.8)
    expect(widest(glove.roots)).toBeGreaterThan(0.3)
    expect(glove.roots[0]!.y).toBeGreaterThan(0.75)
    expect(widest(cage.roots)).toBeLessThan(1e-6)
    expect(cage.roots[0]!.y).toBeLessThan(glove.roots[0]!.y - 0.05)
    expect(cage.roots[0]!.y).toBeGreaterThan(0.5)
    expect(cage.long).toBeCloseTo(glove.long, 5)
    expect(cage.palm).toBeCloseTo(glove.palm, 5)
    expect(jawOf(POSES.aim)!.hold).toBeLessThan(HOLD.from[0]!)
    expect(HOLD.from[1]!).toBeLessThan(1)
    for (const [k, r] of front.roots.entries()) expect(r.x * glove.roots[k]!.x).toBeGreaterThan(0)
    for (const t of front.tips) expect(Math.abs(t.x)).toBeLessThan(0.1)
    for (const [k, t] of front.tips.entries()) expect(t.angleTo(front.roots[k]!)).toBeLessThan(1.2)
    expect(widest(claw.roots)).toBeLessThan(widest(glove.roots) * 0.5)
    for (const [k, r] of claw.roots.entries()) expect(r.x * glove.roots[k]!.x).toBeLessThan(0)
    for (const r of claw.roots) expect(Math.acos(r.y)).toBeGreaterThan(1.2)
    for (const [k, t] of claw.tips.entries()) expect(t.angleTo(claw.roots[k]!)).toBeGreaterThan(1.5)
    for (const t of claw.tips) expect(t.y).toBeLessThan(0)
    for (const t of cage.tips) expect(Math.abs(t.x)).toBeLessThan(1e-6)
    for (const [k, t] of claw.tips.entries()) expect(t.x * glove.roots[k]!.x).toBeLessThan(0)
    expect(Math.abs(claw.tips[0]!.x)).toBeGreaterThan(0.4)
    expect(Math.abs(claw.tips[2]!.x)).toBeGreaterThan(0.4)
    expect(Math.abs(claw.tips[1]!.x)).toBeLessThan(Math.abs(claw.tips[0]!.x))
    expect(Math.abs(claw.tips[3]!.x)).toBeLessThan(Math.abs(claw.tips[2]!.x))
    expect(claw.palm / glove.palm).toBeGreaterThan(1.2)
    expect(claw.long / claw.palm).toBeGreaterThan((glove.long / glove.palm) * 1.25)
    expect(claw.thick / claw.palm).toBeLessThan(glove.thick / glove.palm)
  })
})
