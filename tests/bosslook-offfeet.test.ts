import { describe, expect, it } from 'vitest'
import './setup'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1'
import { LEG } from '../src/boss/look1/numbers'
import { act, type Stance } from '../src/scenes/fight/kit/machine-acts'
import { OFFFEET, offFeet, offFeetAt, offFeetBore } from '../src/scenes/fight/kit/machine-offfeet'
import { type Machine } from '../src/scenes/fight/kit/machine-stand'
import { machineStates } from '../src/scenes/fight/kit/machine-states'

const CLOCK = { blow: 3000, lands: 3043, up: 3100, stands: 3114 }
const WAY = { from: { x: 800, y: 722 }, to: { x: 1250, y: 722 }, heading: Math.PI }
const second = (x: number, y: number): Stance => ({ x, y, heading: WAY.heading, stage: 1, states: { glass: 0, guard: false, core: 1, white: 1, eye: 2, burst: 5, bores: [1, 0, 0] } })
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
const parts = (m: Machine) => {
  const body = m.look.object.getObjectByName('boss-button')!.parent!, figure = body.parent!
  return { body, figure, legs: [0, 1, 2, 3].map((i) => ({ upper: figure.getObjectByName(`thigh.${i}`)!, lower: figure.getObjectByName(`shin.${i}`)!, foot: figure.getObjectByName(`foot.${i}`)! })) }
}

describe('the machine off its feet: one function, its own switch', () => {
  it('outside its span, and on every frame with the switch off, it says no and leaves the body as the old pose set it', () => {
    const m = make()
    for (const n of [CLOCK.blow - 1, CLOCK.stands, CLOCK.stands + 40, ...(OFFFEET.on ? [] : [CLOCK.blow, CLOCK.blow + 20, CLOCK.lands, CLOCK.lands + 30, CLOCK.up, CLOCK.up + 7, CLOCK.stands - 1])]) {
      act(n, m, second(1000, 500))
      const plain = sums(m.look.object)
      act(n, m, second(1000, 500))
      expect(offFeetAt(n, CLOCK, WAY)).toBeNull()
      expect(offFeet(n, m, second(1000, 500), CLOCK, WAY)).toBe(false)
      expect(sums(m.look.object)).toBe(plain)
    }
    m.look.dispose()
  })

  it('is a plain function of the frame: asked out of order it gives the same body', () => {
    if (!OFFFEET.on) return
    const m = make()
    const shot = (n: number): string => { if (!offFeet(n, m, second(1000, 500), CLOCK, WAY)) act(n, m, second(WAY.to.x, WAY.to.y)); return sums(m.look.object) }
    const frames = [CLOCK.blow + 20, CLOCK.lands + 3, CLOCK.up + 7, CLOCK.stands + 2, CLOCK.blow]
    const first = frames.map(shot)
    expect([...frames].reverse().map(shot).reverse()).toEqual(first)
    m.look.dispose()
  })

  it('on the blow frame it still stands as the old pose has it, and it goes from the first place to the second and stays', () => {
    if (!OFFFEET.on) return
    const m = make()
    act(CLOCK.blow, m, second(WAY.from.x, WAY.from.y))
    const stood = sums(m.look.object)
    expect(offFeet(CLOCK.blow, m, second(0, 0), CLOCK, WAY)).toBe(true)
    expect(sums(m.look.object)).toBe(stood)
    expect(offFeetAt(CLOCK.blow, CLOCK, WAY)).toMatchObject({ x: WAY.from.x, y: WAY.from.y, roll: 0, off: 0 })
    for (let n = CLOCK.lands; n < CLOCK.stands; n++) expect(offFeetAt(n, CLOCK, WAY)).toMatchObject({ x: WAY.to.x, y: WAY.to.y })
    let was = WAY.from.x
    for (let n = CLOCK.blow + 1; n < CLOCK.lands; n++) { const x = offFeetAt(n, CLOCK, WAY)!.x; expect(x).toBeGreaterThan(was); was = x }
    m.look.dispose()
  })

  it('nothing is stretched and no leg comes apart: every bone keeps its length on every frame, and no foot goes under the floor', () => {
    if (!OFFFEET.on) return
    const m = make(), p = parts(m), ankle = new THREE.Vector3()
    for (let n = CLOCK.blow; n < CLOCK.stands; n++) {
      offFeet(n, m, second(0, 0), CLOCK, WAY)
      for (const l of p.legs) {
        const long = l.lower.scale.x
        expect(l.lower.position.distanceTo(l.upper.position)).toBeCloseTo(LEG.a * long, 1)
        ankle.set(0, 0, LEG.ankle).applyQuaternion(l.foot.quaternion).add(l.foot.position)
        expect(ankle.distanceTo(l.lower.position)).toBeCloseTo(LEG.b * long, 1)
        expect(l.foot.position.z).toBeGreaterThan(-1)
      }
    }
    m.look.dispose()
  })

  it('the three poses: flung it is wholly off the floor, down it lies on its side with all four feet slack on the floor, and it is back on its feet at the end', () => {
    if (!OFFFEET.on) return
    const m = make(), p = parts(m), deck = new THREE.Vector3()
    const tilt = (): number => Math.acos(Math.min(1, Math.max(-1, deck.set(0, 0, 1).applyQuaternion(p.body.quaternion).z)))
    act(CLOCK.stands, m, second(WAY.to.x, WAY.to.y))
    const rest = tilt(), stoodAt = p.legs.map((l) => l.foot.position.clone()), high = p.body.position.z
    offFeet(Math.round((CLOCK.blow + CLOCK.lands) / 2), m, second(0, 0), CLOCK, WAY)
    for (const l of p.legs) expect(l.foot.position.z).toBeGreaterThan(100)
    expect(p.body.position.z).toBeGreaterThan(high + 100)
    offFeet(CLOCK.lands + OFFFEET.bounce.frames, m, second(0, 0), CLOCK, WAY)
    expect(tilt()).toBeGreaterThan(0.85)
    expect(tilt()).toBeCloseTo(OFFFEET.lies, 0)
    expect(p.legs.filter((l) => l.foot.position.z < OFFFEET.down.z + 5).length).toBe(4)
    offFeet(CLOCK.stands - 1, m, second(0, 0), CLOCK, WAY)
    expect(Math.abs(tilt() - rest)).toBeLessThan(0.05)
    p.legs.forEach((l, i) => expect(l.foot.position.distanceTo(stoodAt[i]!)).toBeLessThan(25))
    m.look.dispose()
  })

  it('the middle bore is where the function says it is on every frame, so a beam can leave it lying', () => {
    if (!OFFFEET.on) return
    const m = make(), p = parts(m), at = new THREE.Vector3()
    const lamp = p.body.children.flatMap((g) => g.children).find((c) => (c as THREE.Mesh).isMesh && (c as THREE.Mesh).geometry.type === 'CircleGeometry' && Math.abs(c.position.y) < 1e-6 && c.position.x > 250)!
    let worst = 0, flown = 0
    for (let n = CLOCK.blow; n < CLOCK.stands; n++) {
      offFeet(n, m, second(0, 0), CLOCK, WAY)
      m.group.updateMatrixWorld(true)
      lamp.getWorldPosition(at)
      const say = offFeetBore(n, CLOCK, WAY)!
      const miss = Math.hypot(at.x + 960 - say.x, 540 - at.y - say.y, at.z - say.z)
      if (n < CLOCK.lands) flown = Math.max(flown, miss)
      else worst = Math.max(worst, miss)
    }
    expect(worst).toBeLessThan(3)
    expect(flown).toBeLessThan(5)
    expect(offFeetBore(CLOCK.stands, CLOCK, WAY)).toBeNull()
  })
})
