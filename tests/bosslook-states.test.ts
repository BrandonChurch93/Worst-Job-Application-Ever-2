import { describe, expect, it } from 'vitest'
import './setup'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1'
import { filmFrameNow } from '../src/boss/film/cues'
import { at } from '../src/scenes/fight/clock'
import { CALM, LAMP, machineStates } from '../src/scenes/fight/kit/machine-states'
import { stand, type Machine } from '../src/scenes/fight/kit/machine-stand'
import { machineAt as entrance, ENTRANCE } from '../src/scenes/fight/s1-bars-005-008/machine'
import { machineAt as falseWin, FALSE_WIN } from '../src/scenes/fight/s5-bars-033-034/machine'

const make = (): Machine => { const look = makeBoss(); const group = new THREE.Group(); group.add(look.object); return { look, states: machineStates(look.object), group } }
const sums = (o: THREE.Object3D): string => {
  const out: number[] = []
  const walk = (c: THREE.Object3D): void => {
    if (!c.visible) return
    out.push(c.position.x, c.position.y, c.position.z, c.rotation.x, c.rotation.y, c.rotation.z, c.scale.x)
    const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined
    if (m && m.color) out.push(m.color.r, m.color.g, m.color.b, m.opacity)
    c.children.forEach(walk)
  }
  walk(o)
  return out.map((v) => v.toFixed(5)).join(',')
}

describe('the machine of the fight scene: states kit, s1 and s5', () => {
  it('finds every part of the old body it writes to', () => {
    const m = make()
    expect(m.states.found).toEqual({ lamps: 5, helmHalves: 2, wings: 2, deckSeams: 2, legs: 4, ember: 1 })
    m.look.dispose()
  })

  it('is a plain function of the frame: asked out of order it gives the same body in every part that shows, and the old frame is left unset', () => {
    const m = make()
    const frames = [at('7.1') + 3, at('8.1') + 9, at('9.1') - 1]
    const draw = (n: number): string => { const a = entrance(n); stand(m, a.stand, a.states); return sums(m.group) }
    const first = frames.map(draw)
    const again = [...frames].reverse().map(draw).reverse()
    expect(again).toEqual(first)
    expect(filmFrameNow()).toBeNull()
    m.look.dispose()
  })

  it('s1 starts in the socket and ends on the border of 9.1: at its stand, built, cannon locked, eye hot, glass open', () => {
    const a = entrance(0)
    expect([a.stand.x, a.stand.y]).toEqual([ENTRANCE.socket.x, ENTRANCE.socket.y])
    const z = entrance(at('9.1'))
    expect([z.stand.x, z.stand.y, z.stand.form, z.stand.turret, z.stand.rise]).toEqual([ENTRANCE.stand.x, ENTRANCE.stand.y, 1, 1, 1])
    expect(z.states.eye).toBeGreaterThan(1)
    expect(z.states.glass).toBe(0)
    expect(z.states.roar).toBe(0)
    expect(Math.abs(entrance(at('7.1')).stand.form - ENTRANCE.form.land)).toBeLessThan(0.02)
  })

  it('s5 puts the lamps out in the order of the choreography and ends on the border of 35.1', () => {
    const lit = (place: string, off = 0) => falseWin(at(place) + off).states
    expect(lit('33.1').lamps).toEqual([1, 1, 1, 1, 1])
    expect(lit('33.1', FALSE_WIN.out).lamps[LAMP.blades]).toBe(0)
    expect(lit('33.2').lamps[LAMP.knees]).toBe(1)
    expect(lit('33.2', FALSE_WIN.out).lamps[LAMP.knees]).toBe(0)
    expect(lit('33.3', FALSE_WIN.out).lamps[LAMP.hull]).toBe(0)
    expect(lit('33.4').eye).toBe(1)
    expect(lit('33.4', FALSE_WIN.out).eye).toBe(0)
    expect(lit('34.4').white).toBe(0)
    const z = lit('35.1')
    expect([z.lamps, z.eye, z.white, z.core, z.glass, z.sag, z.burst < 0]).toEqual([[0, 0, 0, 0, 0], 0, 1, 1, 1, FALSE_WIN.sag, true])
    expect(CALM.glass).toBe(0)
  })

  it('the sag lowers the deck and leaves the feet where they stand', () => {
    const m = make()
    const a = falseWin(at('33.1'))
    const foot = m.look.object.getObjectByName('foot.0')!, body = m.look.object.getObjectByName('boss-button')!.parent!
    stand(m, a.stand, { ...a.states, sag: 0 })
    const before = [body.position.z, foot.position.x, foot.position.y, foot.position.z]
    stand(m, a.stand, { ...a.states, sag: 20 })
    expect(body.position.z).toBeLessThan(before[0]!)
    expect([foot.position.x, foot.position.y, foot.position.z]).toEqual(before.slice(1))
    m.look.dispose()
  })
})
