import { afterEach, describe, expect, it } from 'vitest'
import './setup'
import { createHash } from 'node:crypto'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1'
import { lookKit } from '../src/boss/look1/kit'
import { plan53 } from '../src/scenes/fight/clock/now'
import { act } from '../src/scenes/fight/kit/machine-acts'
import { evenStance } from '../src/scenes/fight/kit/machine-even'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import { BARE, CAP_TRIAL, capTrialAt, machineStates } from '../src/scenes/fight/kit/machine-states'

const CLOCK = { at: plan53.at, today: plan53.today }
const SPAN = plan53.span('n4')
const HANDED = '657cd5e29051db3747ce857704583b47778ac84b30e399c7761b06cb6f7b07a3'
const handed = (strip: boolean): string => {
  const h = createHash('sha256')
  for (let n = SPAN.from; n < SPAN.until; n++) {
    const s = evenStance(CLOCK, n)
    if (strip) { const { bare: _b, word: _w, ...rest } = s.states ?? {}; h.update(JSON.stringify({ ...s, states: rest })) } else h.update(JSON.stringify(s))
  }
  return h.digest('hex')
}
const make = (): Machine => { const look = makeBoss(), group = new THREE.Group(); group.add(look.object); return { look, states: machineStates(look.object), group } }
const wordOf = (m: Machine): THREE.MeshBasicMaterial => {
  const button = m.look.object.getObjectByName('boss-button')!
  const is = (c: THREE.Object3D): boolean => { const k = (c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; return !!k && k.type === 'MeshBasicMaterial' && k.vertexColors === true }
  let w = button.children.find(is) as THREE.Mesh | undefined
  if (!w) { w = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); button.add(w) }
  return w.material as THREE.MeshBasicMaterial
}
const read = (n: number, m: Machine): { places: string; face: number[]; lit: number[]; word: number[] } => {
  const word = wordOf(m)
  act(plan53.today(n)?.frame ?? n, m, evenStance(CLOCK, n))
  m.group.updateMatrixWorld(true)
  const places: string[] = []
  m.group.traverse((c) => { places.push(`${c.visible ? 1 : 0} ${c.matrixWorld.elements.map((v) => v.toFixed(4)).join(' ')}`) })
  const b = lookKit().button
  return { places: places.join(','), face: [b.color.r, b.color.g, b.color.b], lit: [b.emissive.r, b.emissive.g, b.emissive.b], word: [word.color.r, word.color.g, word.color.b] }
}

describe('the cap of the even fight: one trial behind one switch', () => {
  afterEach(() => { CAP_TRIAL.on = false })

  it('is off as committed, and off it gives nothing on any frame', () => {
    expect(CAP_TRIAL.on).toBe(false)
    for (let n = SPAN.from - 2; n < SPAN.until + 2; n++) expect(capTrialAt(n)).toEqual({})
  })

  it('off, the even fight hands the kit on every frame of its span what it handed before the switch was built', () => {
    expect(SPAN.until - SPAN.from).toBe(plan53.SEQUENCES.find((q) => q.id === 'n4')!.frames)
    expect(handed(false)).toBe(HANDED)
  })

  it('on, it gives the share and the term on every frame of the span and nothing on any other frame of the scene', () => {
    CAP_TRIAL.on = true
    const first = plan53.span('n0').from, last = plan53.span('n6').until
    for (let n = first; n < last; n++) expect(capTrialAt(n)).toEqual(n >= SPAN.from && n < SPAN.until ? { bare: 0.75, word: [0.82, 0.75, 0.74] } : {})
  })

  it('on, the even fight hands the share and the term and, those two left out, what it hands off', () => {
    CAP_TRIAL.on = true
    for (const n of [SPAN.from, (SPAN.from + SPAN.until) >> 1, SPAN.until - 1]) expect(evenStance(CLOCK, n).states).toMatchObject({ bare: 0.75, word: [0.82, 0.75, 0.74] })
    expect(handed(false)).not.toBe(HANDED)
    expect(handed(true)).toBe(HANDED)
  })

  it('on, the face is lit by the share and the word takes the term; no part moves; off again, both are as before', () => {
    const m = make()
    for (const n of [SPAN.from, (SPAN.from + SPAN.until) >> 1, SPAN.until - 1]) {
      const off = read(n, m)
      expect(off.word).toEqual([1, 1, 1])
      CAP_TRIAL.on = true
      const on = read(n, m)
      CAP_TRIAL.on = false
      expect(on.places).toBe(off.places)
      expect(on.word).toEqual([0.82, 0.75, 0.74])
      for (let i = 0; i < 3; i++) {
        expect(on.lit[i]).toBeCloseTo(off.lit[i]! * 0.25 + BARE.own[i]! * 0.75, 9)
        expect(on.face[i]).toBeCloseTo(off.face[i]! * 0.25, 9)
      }
      expect(read(n, m)).toEqual(off)
    }
    m.look.dispose()
  })
})
