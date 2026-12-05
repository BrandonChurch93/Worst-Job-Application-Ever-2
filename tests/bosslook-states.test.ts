import { describe, expect, it } from 'vitest'
import './setup'
import * as THREE from 'three'
import { ARMOUR } from '../src/boss/look1/armour'
import { makeBoss } from '../src/boss/look1'
import { lookKit } from '../src/boss/look1/kit'
import { BTN } from '../src/boss/look1/numbers'
import { K } from '../src/boss/look1/pose'
import { filmFrameNow } from '../src/boss/film/cues'
import { GRID, at } from '../src/scenes/fight/clock'
import { BARE, CALM, CARDS, DEATH, EYE_OUT, FOLD, FORELEGS, LAMP, LEFT_FORELEG, LID, LID_PARTS, LID_SHOWN, PRESS, TELL, bareAt, cardsOf, darkOf, eyeDarkOf, foldOf, lineOf, machineStates, notched, shutOf, told } from '../src/scenes/fight/kit/machine-states'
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
    expect(m.states.found).toEqual({ lamps: 5, helmHalves: 2, wings: 2, deckSeams: 2, legs: 4, ember: 1, sparks: 30 })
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

  it('s1 starts in the socket and ends on the border of 9.1: at its stand, built, turret in, eye hot, glass open', () => {
    const a = entrance(0)
    expect([a.stand.x, a.stand.y]).toEqual([ENTRANCE.socket.x, ENTRANCE.socket.y])
    const z = entrance(at('9.1'))
    expect([z.stand.x, z.stand.y, z.stand.form, z.stand.turret, z.stand.rise]).toEqual([ENTRANCE.stand.x, ENTRANCE.stand.y, 1, 0, 1])
    expect(z.states.eye).toBeGreaterThan(1)
    expect(z.states.glass).toBe(0)
    expect(z.states.roar).toBe(0)
    expect(Math.abs(entrance(at('7.1')).stand.form - ENTRANCE.form.land)).toBeLessThan(0.02)
  })

  it('s5 puts the lamps out in the order of the choreography and ends on the border of 35.1', () => {
    const lit = (place: string, off = 0) => falseWin(at(place) + off).states
    expect(lit('33.1').lamps).toEqual([1, 1, 1, 1, 1])
    expect(lit('33.1', FALSE_WIN.gasp.length + 1).lamps[LAMP.blades]).toBe(0)
    expect(lit('33.2').lamps[LAMP.knees]).toBe(1)
    expect(lit('33.2', FALSE_WIN.gasp.length + 1).lamps[LAMP.knees]).toBe(0)
    expect(lit('33.3', FALSE_WIN.gasp.length + 1).lamps[LAMP.hull]).toBe(0)
    expect(lit('33.3').eye).toBe(1)
    expect(lit('33.3', FALSE_WIN.gasp.length + 1).eye).toBe(0)
    expect(lit('33.3', FALSE_WIN.gasp.length + 1).floor).toBe(1)
    expect(lit('33.3', 1).seam).toBe(FALSE_WIN.seam)
    expect(lit('34.4').white).toBe(0)
    const z = lit('35.1')
    expect([z.floor, z.seam]).toEqual([0, 1])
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
  it('the button keeps its own colour under the shut glass, the cap gives under a press, and the old chips show only when asked', () => {
    const m = make()
    const a = falseWin(at('33.1'))
    const button = m.look.object.getObjectByName('boss-button')!
    const face = (button.children[0] as THREE.Mesh).material as THREE.MeshPhysicalMaterial
    const read = (more: object): number[] => { stand(m, a.stand, { ...a.states, ...more }); return [face.color.r, face.color.g, face.color.b, face.emissive.r, face.emissive.g, face.emissive.b, button.position.z, face.clearcoat, face.specularIntensity, face.envMapIntensity] }
    const open = read({ glass: 0 })
    expect(read({ glass: 1 })).toEqual(open)
    const pressed = read({ glass: 0, press: 1 })
    expect(pressed[6]).toBeCloseTo(open[6]! - PRESS.deep, 6)
    expect(pressed.slice(0, 6)).toEqual(open.slice(0, 6))
    expect(read({ glass: 0 })).toEqual(open)
    const bare = read({ glass: 0, bare: 1 })
    expect(bare.slice(3, 6).map((v) => Number(v.toFixed(6)))).toEqual([...BARE.own])
    expect(bare.slice(0, 3)).toEqual([0, 0, 0])
    expect(bare.slice(7)).toEqual([0, 0, 0])
    expect(bare[6]).toBe(open[6])
    expect(read({ glass: 0 })).toEqual(open)
    const panes: THREE.Mesh[] = []
    button.parent!.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && (me.material as THREE.Material).transparent && (me.material as THREE.MeshBasicMaterial).opacity === LID.clear) panes.push(me) })
    expect(panes.length).toBe(1)
    expect(LID.clear).toBeLessThanOrEqual(0.05)
    const chips = m.look.object.getObjectByName('boss-look1-fx')!.children[1]!
    const e = entrance(at('6.4'))
    stand(m, e.stand, e.states)
    expect([e.states.chips, chips.visible]).toEqual([true, true])
    stand(m, e.stand, { ...e.states, chips: false })
    expect(chips.visible).toBe(false)
    expect(entrance(at('7.1')).states.chips).toBe(false)
    m.look.dispose()
  })
  it('the glass over the button has a switch of its own: on, it stands open at rest, lies shut when asked and is flung from either on the burst; off, it shows on no frame and nothing else changes', () => {
    const m = make()
    const a = falseWin(at('33.1'))
    const lid = m.look.object.getObjectByName('fight-machine-lid')!
    const tilt = (more: object): [boolean, number] => { stand(m, a.stand, { ...a.states, ...more }); return [lid.visible, lid.rotation.x] }
    expect(LID_SHOWN.on).toBe(true)
    expect(tilt({ glass: 0 })).toEqual([true, -LID.side * LID.open])
    expect(tilt({ glass: 1 })[0]).toBe(true)
    expect(Math.abs(tilt({ glass: 1 })[1])).toBe(0)
    const open = tilt({ glass: 0, burst: 0 }), shut = tilt({ glass: 1, burst: 0 })
    expect(open).toEqual([true, -LID.side * LID.open])
    expect(Math.abs(shut[1])).toBe(0)
    expect(tilt({ glass: 0, burst: 0.5 })[0]).toBe(true)
    expect(tilt({ glass: 0, burst: 0.5 })[1]).not.toBe(open[1])
    expect(tilt({ glass: 0, burst: 2 })[0]).toBe(false)
    const hide = (): string => { lid.visible = false; return sums(m.look.object) }
    stand(m, a.stand, { ...a.states, glass: 1 })
    const rest = hide()
    const flip = LID_SHOWN as { on: boolean }
    flip.on = false
    try {
      for (const more of [{ glass: 0 }, { glass: 1 }, { glass: 0.5 }, { glass: 0, burst: 0 }, { glass: 1, burst: 0.5 }]) expect(tilt(more)[0]).toBe(false)
      stand(m, a.stand, { ...a.states, glass: 1 })
      expect(sums(m.look.object)).toBe(rest)
    } finally { flip.on = true }
    expect(tilt({ glass: 0 })).toEqual([true, -LID.side * LID.open])
  })

  it('the glass over the button is four things, each with a switch of its own: all four on as shipped, the pane, the rim and the streak show whenever the lid shows and the glint only while the lid swings; one turned off alone hides that one thing on every frame and changes nothing else', () => {
    const m = make()
    const a = falseWin(at('33.1'))
    const lid = m.look.object.getObjectByName('fight-machine-lid')!
    const leaf = lid.children[0]!
    expect(leaf.children.length).toBe(4)
    const names = ['pane', 'rim', 'streak', 'glint'] as const
    expect(Object.keys(LID_PARTS)).toEqual([...names])
    expect(Object.values(LID_PARTS)).toEqual([true, true, true, true])
    const poses = [{ glass: 0 }, { glass: 0.5 }, { glass: 1 }, { glass: 0.5, burst: 0 }, { glass: 1, burst: 0.5 }, { glass: 0, burst: 2 }]
    const read = (more: object): { lid: boolean; shown: boolean[]; all: string; less: string[] } => {
      stand(m, a.stand, { ...a.states, ...more })
      const shown = leaf.children.map((c) => c.visible)
      const less = leaf.children.map((c, i) => { c.visible = false; const sum = sums(m.look.object); c.visible = shown[i]!; return sum })
      return { lid: lid.visible, shown, all: sums(m.look.object), less }
    }
    const whole = poses.map(read)
    expect(whole.map((w) => w.lid)).toEqual([true, true, true, true, true, false])
    expect(whole.map((w) => w.shown)).toEqual([[true, true, true, false], [true, true, true, true], [true, true, true, false], [true, true, true, false], [true, true, true, false], [true, true, true, false]])
    const flip = LID_PARTS as Record<(typeof names)[number], boolean>
    names.forEach((name, i) => {
      flip[name] = false
      try {
        poses.forEach((more, k) => {
          const got = read(more), was = whole[k]!
          expect(got.lid).toBe(was.lid)
          expect(got.shown).toEqual(was.shown.map((v, j) => (j === i ? false : v)))
          expect(got.all).toBe(was.less[i])
          if (was.shown[i] && was.lid) expect(got.all).not.toBe(was.all)
        })
      } finally { flip[name] = true }
    })
    poses.forEach((more, k) => { const got = read(more); expect(got.shown).toEqual(whole[k]!.shown); expect(got.all).toBe(whole[k]!.all) })
  })

  it('a stance can ask that the lid thrown off by the burst is not shown: asked, the lid is hidden from the first frame of the burst and every other part stands as it did; not asked, or with no burst, nothing differs', () => {
    const m = make()
    const a = falseWin(at('33.1'))
    const lid = m.look.object.getObjectByName('fight-machine-lid')!
    const read = (more: object, hide = false): { lid: boolean; all: string } => {
      stand(m, a.stand, { ...a.states, ...more })
      const shown = lid.visible
      if (hide) lid.visible = false
      const all = sums(m.look.object)
      lid.visible = shown
      return { lid: shown, all }
    }
    for (const guard of [false, true]) for (const glass of [0, 0.5, 1]) {
      for (const burst of [-1, 0, 1 / 60, 0.5, 1.2]) {
        const was = read({ glass, burst, guard })
        expect(was.lid).toBe(true)
        expect(read({ glass, burst, guard, lidFlies: true })).toEqual(was)
        const got = read({ glass, burst, guard, lidFlies: false })
        if (burst < 0) expect(got).toEqual(was)
        else {
          expect(got.lid).toBe(false)
          expect(got.all).toBe(read({ glass, burst, guard }, true).all)
          expect(got.all).not.toBe(was.all)
        }
      }
      for (const burst of [1.3, 2, 20]) {
        const was = read({ glass, burst, guard })
        expect(was.lid).toBe(false)
        expect(read({ glass, burst, guard, lidFlies: false })).toEqual(was)
      }
    }
    m.look.dispose()
  })

  it('the rim round the shut glass stands low: a sight ten degrees over the plate, from any side, reaches every edge of the letters past it; the pane keeps its top, the rim ends under it', () => {
    const m = make()
    const a = falseWin(at('33.1'))
    stand(m, a.stand, { ...a.states, glass: 1 })
    m.group.updateMatrixWorld(true)
    const cap = m.look.object.getObjectByName('boss-button')!
    const leaf = m.look.object.getObjectByName('fight-machine-lid')!.children[0]!
    const [pane, rim] = leaf.children as THREE.Mesh[]
    const word = cap.children.find((c) => (c as THREE.Mesh).isMesh && c.position.z > BTN.tall) as THREE.Mesh
    word.geometry.computeBoundingBox()
    const b = word.geometry.boundingBox!
    const edge: THREE.Vector3[] = []
    for (let i = 0; i <= 12; i++) for (const y of [b.min.y, b.max.y]) edge.push(word.localToWorld(new THREE.Vector3(b.min.x + ((b.max.x - b.min.x) * i) / 12, y, 0)))
    for (let i = 1; i < 4; i++) for (const x of [b.min.x, b.max.x]) edge.push(word.localToWorld(new THREE.Vector3(x, b.min.y + ((b.max.y - b.min.y) * i) / 4, 0)))
    const ray = new THREE.Raycaster()
    const behind = (degrees: number): number => {
      const el = (degrees * Math.PI) / 180
      return edge.filter((p) => {
        for (let az = 0; az < 360; az += 10) {
          const d = new THREE.Vector3(Math.cos(el) * Math.cos((az * Math.PI) / 180), Math.cos(el) * Math.sin((az * Math.PI) / 180), Math.sin(el)).transformDirection(cap.matrixWorld)
          ray.far = 1500
          ray.set(p, d)
          if (ray.intersectObject(rim, false).length) return true
          ray.set(p.clone().addScaledVector(d, 1500), d.clone().negate())
          if (ray.intersectObject(rim, false).length) return true
        }
        return false
      }).length
    }
    expect(edge.length).toBe(32)
    expect(behind(10)).toBe(0)
    expect(behind(20)).toBe(0)
    const over = (me: THREE.Mesh, on: THREE.Object3D, z: number): number => { me.geometry.computeBoundingBox(); return cap.worldToLocal(me.localToWorld(new THREE.Vector3(0, 0, me.geometry.boundingBox!.max.z))).z - cap.worldToLocal(on.localToWorld(new THREE.Vector3(0, 0, z))).z }
    expect(over(pane, cap, BTN.tall)).toBeCloseTo(LID.gap + LID.thick, 5)
    expect(over(rim, word, 0)).toBeCloseTo(LID.gap + LID.rimTall - 1 - (word.position.z - BTN.tall), 5)
    expect(over(rim, word, 0) * K).toBeCloseTo(3.64, 2)
    expect(over(rim, cap, BTN.tall)).toBeLessThan(over(pane, cap, BTN.tall))
    m.look.dispose()
  })

  it('the turret is inside at rest and out only in bar 8: hatch shut on 7.2+, flat by 8.3+, in again at 9.1', () => {
    const t = (place: string, off = 0): number => entrance(at(place) + off).stand.turret
    expect(t('7.2+')).toBe(0)
    expect(t('7.4')).toBe(0)
    expect(t('8.1')).toBeLessThan(0.01)
    expect(t('7.2')).toBeGreaterThan(0.1)
    expect(t('7.2')).toBeLessThan(0.14)
    expect(t('8.3+')).toBe(1)
    expect(t('8.4')).toBe(1)
    expect(t('9.1', -1)).toBe(0)
    expect(t('9.1')).toBe(0)
  })
  it('the roar of 8.1 is the kit\'s own on the standing body: open on the hit, held to 8.3+, shut before the turret sinks, and the shut hatch is the calm one', () => {
    const r = (place: string, off = 0): number => entrance(at(place) + off).states.roar
    expect(r('8.1', -ENTRANCE.roar.lead - 1)).toBe(0)
    expect(r('8.1')).toBeGreaterThan(0.5)
    expect(r('8.1', ENTRANCE.roar.in - ENTRANCE.roar.lead)).toBe(1)
    expect(r('8.3+', -1)).toBe(1)
    expect(r('8.4')).toBe(0)
    expect(r('7.4')).toBe(0)
    for (const place of ['7.4', '8.1', '8.2+', '8.4', '9.1']) { const a = entrance(at(place)).stand; expect([a.x, a.y, a.heading]).toEqual([ENTRANCE.stand.x, ENTRANCE.stand.y, ENTRANCE.stand.heading]) }
    expect(entrance(at('9.1')).states.eye).toBe(ENTRANCE.roar.hot)
    const m = make()
    const fx = m.look.object.getObjectByName('boss-look1-fx')!
    const hatch = m.look.object.getObjectByName('boss-button')!.parent!.children.find((c) => c.type === 'Group' && c.children.some((w) => (w as THREE.Mesh).name === '' && (w as THREE.Mesh).material === lookKit().hatch))!
    const flat = entrance(at('8.4'))
    stand(m, flat.stand, flat.states)
    const lie = (): string => [hatch, ...hatch.children].map((c) => [...c.position.toArray(), c.rotation.x, c.rotation.y, c.rotation.z].map((v) => v.toFixed(4)).join(',')).join(';')
    const open = lie()
    m.states.turret.shut()
    const shut = lie()
    expect(shut).not.toBe(open)
    const b = entrance(at('7.4'))
    stand(m, b.stand, b.states)
    expect(fx.visible).toBe(true)
    expect(lie()).toBe(shut)
    expect(filmFrameNow()).toBeNull()
    m.look.dispose()
  })
  it('the bare face is on through the fight from 5.1, off on the three spans of the cannon, and on where the button lies', () => {
    const on = BARE.whole ? 1 : 0
    expect(bareAt(at('5.1') - 1)).toBe(0)
    expect([at('5.1'), at('7.1'), at('10.1'), at('20.1'), at('34.1'), at('46.1'), at('55.3'), at('55.4')].map(bareAt)).toEqual([on, on, on, on, on, on, 1, 1])
    for (const [a, b] of BARE.not) for (let n = at(a); n <= at(b); n++) expect(bareAt(n)).toBe(0)
    expect(bareAt(at('8.1') - BARE.blend)).toBe(on)
    expect(bareAt(at('9.1') + BARE.blend)).toBe(on)
    expect(entrance(at('8.2')).states.bare).toBe(0)
    expect(falseWin(at('34.1')).states.bare).toBe(on)
  })
  it('the lights of the machine go out over six frames from 53.3 and are untouched before it', () => {
    const since = (n: number): number => (n - at(DEATH.from)) / GRID.fps
    const full = DEATH.on ? 1 : 0
    const beat = DEATH.strike ? DEATH.late.at : DEATH.at, span = DEATH.strike ? DEATH.late.lamps[1] : DEATH.over
    expect(darkOf(-1)).toBe(0)
    expect(darkOf(since(at('35.1')))).toBe(0)
    expect(darkOf(since(at(beat)))).toBe(0)
    expect(darkOf(since(at(beat) + span / 2))).toBeCloseTo(full / 2, 6)
    expect(darkOf(since(at(beat) + span))).toBeCloseTo(full, 6)
    expect(darkOf(since(at('55.4')))).toBe(full)
    const shut = EYE_OUT.on && !(DEATH.on && DEATH.strike) ? 1 : 0
    const last = DEATH.on && DEATH.strike ? 1 : 0
    expect(eyeDarkOf(since(at(DEATH.late.at) + DEATH.late.eye[0]))).toBe(0)
    expect(eyeDarkOf(since(at(DEATH.late.at) + DEATH.late.eye[1]))).toBeCloseTo(last, 6)
    expect(shutOf(-1)).toBe(0)
    expect(shutOf(since(at(EYE_OUT.by) - EYE_OUT.over))).toBe(0)
    expect(shutOf(since(at(EYE_OUT.by)))).toBeCloseTo(shut, 6)
  })
  it('the strike is one number: lamps out over six frames from it, then the eye, evenly over the next six', () => {
    const struck = DEATH.on && DEATH.strike
    const [l0, l1] = DEATH.late.lamps, [e0, e1] = DEATH.late.eye
    expect([l0, l1 - l0, e0 - l1, e1 - e0]).toEqual([0, 6, 0, 6])
    expect(at(DEATH.late.at) + 7004).toBe(12576)
    for (const any of [-1, 0, 90]) {
      if (!struck) {
        for (const k of [-5, 0, 3, 9, 40]) expect([darkOf(any, k), eyeDarkOf(any, k)]).toEqual([darkOf(any), 0])
        continue
      }
      expect([darkOf(any, -1), darkOf(any, l0), eyeDarkOf(any, l1), eyeDarkOf(any, e0)]).toEqual([0, 0, 0, 0])
      expect(darkOf(any, (l0 + l1) / 2)).toBeCloseTo(0.5, 6)
      expect([darkOf(any, l1), darkOf(any, l1 + 40), eyeDarkOf(any, e1), eyeDarkOf(any, e1 + 40)]).toEqual([1, 1, 1, 1])
      for (let k = 1; k <= e1 - e0; k++) expect(eyeDarkOf(any, e0 + k) - eyeDarkOf(any, e0 + k - 1)).toBeCloseTo(1 / (e1 - e0), 6)
    }
    const k = at(DEATH.late.at) - at(DEATH.from)
    if (struck) expect([darkOf((k + l1 / 2) / GRID.fps), eyeDarkOf((k + (e0 + e1) / 2) / GRID.fps)]).toEqual([darkOf(-1, l1 / 2), eyeDarkOf(-1, (e0 + e1) / 2)])
  })
  it('the red line of the eye goes out with the eye on the strike, a sixth a frame, and is as it was while the eye lives', () => {
    const [e0, e1] = DEATH.late.eye, span = e1 - e0
    for (const eye of [1, 2]) {
      for (let k = 1; k <= span; k++) expect(lineOf(1 - k / span, eye, k / span)).toBeCloseTo(1 - k / span, 6)
      expect(lineOf(0, eye, 1)).toBe(0)
      for (const lids of [1, 0.75, 0.5, 0.25, 0]) expect(lineOf(lids, eye, 0)).toBe(EYE_OUT.line ? Math.min(1, lids * eye) : 1)
    }
  })
  it('the old glow and bar cards go out with the lamps on the strike and are given back from 54.1, and nothing else of the old effects is touched', () => {
    const struck = DEATH.on && DEATH.strike
    const [l0, l1] = DEATH.late.lamps
    const back = at(DEATH.late.back) - at(DEATH.late.at)
    expect(at(DEATH.late.back) + 7004).toBe(12605)
    expect(back).toBe(29)
    for (const any of [-1, 0, 90]) {
      if (!struck) { for (const k of [-5, 0, 3, 9, 28, 29, 200]) expect(cardsOf(any, k)).toBe(1); continue }
      expect([cardsOf(any, -40), cardsOf(any, l0), cardsOf(any, back), cardsOf(any, back + 200)]).toEqual([1, 1, 1, 1])
      for (let k = l0; k <= back - 1; k++) expect(cardsOf(any, k)).toBeCloseTo(1 - darkOf(any, k), 6)
      expect([cardsOf(any, l1), cardsOf(any, back - 1)]).toEqual([0, 0])
    }
    const since = (n: number): number => (n - at(DEATH.from)) / GRID.fps
    for (const n of [at('35.1'), at('51.3'), at(DEATH.late.at), at(DEATH.late.back), at('55.4')]) expect(cardsOf(since(n))).toBe(1)
    expect(cardsOf(since(at(DEATH.late.at) + l1))).toBe(struck ? 0 : 1)
    const m = make()
    const fx = m.look.object.getObjectByName('boss-look1-fx')!
    const all = fx.children.filter((c) => (c as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh[]
    const mine = CARDS.map((order) => all.filter((c) => c.renderOrder === order))
    expect(mine.map((x) => x.length)).toEqual([1, 1])
    expect(mine.map((x) => (x[0]!.material as THREE.MeshBasicMaterial).blending)).toEqual([THREE.AdditiveBlending, THREE.AdditiveBlending])
    const paint = (): void => { for (const c of all) { c.count = 2; c.setColorAt(0, new THREE.Color(0.5, 0.25, 1)); c.setColorAt(1, new THREE.Color(1, 0.5, 0.75)) } }
    const read = (): number[][] => all.map((c) => Array.from((c.instanceColor!.array as Float32Array).slice(0, 9)))
    paint()
    const clean = read()
    for (const k of [-3, 0, 3, 6, 20, 28, 29, 300]) {
      paint()
      m.states.set({ ...CALM, burst: 0, struck: k })
      const lit = cardsOf(0, k)
      const got = read()
      all.forEach((c, i) => {
        const dim = CARDS.includes(c.renderOrder as 50 | 52) ? lit : 1
        clean[i]!.forEach((v, j) => expect(got[i]![j]).toBeCloseTo(j < 6 ? v * dim : v, 6))
      })
    }
  })
  it('one crown blade folds up for the death row only: eased in over the six frames before 53.3, full on it, held, let go on 54.1, and no other body turns, moves or grows', () => {
    const since = (n: number): number => (n - at(DEATH.from)) / GRID.fps
    const a = at(FOLD.from), b = at(FOLD.until)
    expect([a + 7004, b + 7004, FOLD.over, FOLD.up, FOLD.blade]).toEqual([12548, 12605, 6, 25, 0])
    expect(a - FOLD.over + 7004).toBe(12542)
    for (const n of [at('5.1'), at('35.1'), a - FOLD.over - 1, a - FOLD.over, b, b + 1, at('55.4'), at('55.4') + 400]) expect(foldOf(since(n))).toBe(0)
    expect(foldOf(-1)).toBe(0)
    for (let n = a - FOLD.over; n < b; n++) {
      const now = foldOf(since(n)), next = foldOf(since(n + 1))
      if (!FOLD.on) { expect(now).toBe(0); continue }
      if (n + 1 < b) expect(next).toBeGreaterThanOrEqual(now)
      if (n >= a) expect(now).toBeCloseTo(FOLD.up, 9)
      if (n > a - FOLD.over && n < a) expect(now > 0 && now < FOLD.up).toBe(true)
      if (n + 1 <= a) expect(next - now).toBeLessThanOrEqual(FOLD.up * 1.5 / FOLD.over + 1e-9)
    }
    const m = make()
    const c = ARMOUR.helm.crown[FOLD.blade]!
    const groups: THREE.Object3D[] = []
    m.look.object.traverse((o) => { groups.push(o) })
    const blade = groups.filter((g) => g.type === 'Group' && Math.abs(g.position.x - c.at[0]) < 1e-6 && Math.abs(g.position.y - c.at[1]) < 1e-6 && Math.abs(g.position.z - c.at[2]) < 1e-6)
    expect(blade.length).toBe(1)
    const kept = groups.map((g) => ({ q: g.quaternion.clone(), p: g.position.clone(), s: g.scale.clone() }))
    const tipUp = (g: THREE.Object3D): number => new THREE.Vector3(0, 1, 0).applyQuaternion(g.quaternion).z
    const rest = tipUp(blade[0]!)
    for (const n of [a - 30, a - FOLD.over, a - 3, a, a + 20, b - 1, b, b + 30]) {
      groups.forEach((g, i) => { g.quaternion.copy(kept[i]!.q); g.position.copy(kept[i]!.p); g.scale.copy(kept[i]!.s) })
      m.states.set({ ...CALM, burst: since(n), sag: 0 })
      const deg = foldOf(since(n))
      expect((blade[0]!.quaternion.angleTo(kept[groups.indexOf(blade[0]!)]!.q) * 180) / Math.PI).toBeCloseTo(deg, 4)
      if (deg > 0) expect(tipUp(blade[0]!)).toBeGreaterThan(rest)
      expect(blade[0]!.position.equals(kept[groups.indexOf(blade[0]!)]!.p) && blade[0]!.scale.equals(kept[groups.indexOf(blade[0]!)]!.s)).toBe(true)
      const spikes = groups.filter((g) => (g as THREE.Mesh).isMesh && (g as THREE.Mesh).geometry.type === 'IcosahedronGeometry').map((g) => g.parent!.parent!).filter((g) => g !== blade[0])
      expect(spikes.length).toBeGreaterThan(10)
      for (const g of spikes) expect(g.quaternion.angleTo(kept[groups.indexOf(g)]!.q)).toBeCloseTo(0, 6)
    }
  })
  it('the tell lifts one leg\'s greave and knee lamps and the eye through the wait and gives them back on the frame of contact, and no other lamp or body is touched', () => {
    const from = at('31.1'), contact = at('31.3')
    for (const n of [from - 40, from - 1, contact, contact + 1, contact + 40]) expect(told(CALM, [0], n, from, contact)).toBe(CALM)
    if (!TELL.on) {
      for (let n = from; n < contact; n++) expect(told(CALM, [0], n, from, contact)).toBe(CALM)
      const m = make()
      const a = entrance(at('8.3')), b = { ...a.states, tell: { legs: [0], level: 3 } }
      stand(m, a.stand, a.states)
      const plain = sums(m.group)
      stand(m, a.stand, b)
      expect(sums(m.group)).toBe(plain)
      m.look.dispose()
      return
    }
    expect(told(CALM, [0], from, from, contact).tell).toEqual({ legs: [0], level: 1 })
    expect(told(CALM, [0], from, from, contact).eye).toBe(CALM.eye)
    expect(told(CALM, [2], contact - 1, from, contact).tell).toEqual({ legs: [2], level: TELL.lamps })
    expect(told(CALM, [2], contact - 1, from, contact).eye).toBeCloseTo(CALM.eye * TELL.eye, 9)
    expect(told({ glass: 1 }, [0, 1], contact - 1, from, contact)).toEqual({ glass: 1, eye: CALM.eye * TELL.eye, tell: { legs: [0, 1], level: TELL.lamps } })
    for (let n = from; n + 1 < contact; n++) {
      const now = told(CALM, [1], n, from, contact), next = told(CALM, [1], n + 1, from, contact)
      expect(next.tell!.level).toBeGreaterThanOrEqual(now.tell!.level)
      expect(next.eye).toBeGreaterThanOrEqual(now.eye)
      expect({ ...now, eye: CALM.eye, tell: undefined }).toEqual({ ...CALM, tell: undefined })
    }
    const m = make()
    const a = entrance(at('8.3'))
    const lit: { leg: number; knee: boolean; mesh: THREE.Mesh }[] = []
    const kneeR = ARMOUR.kneeSeam.r
    m.look.object.traverse((o) => {
      const me = o as THREE.Mesh
      if (!me.isMesh || !(me.material as THREE.MeshBasicMaterial).isMeshBasicMaterial) return
      const knee = me.geometry.type === 'TorusGeometry' && (me.geometry as THREE.TorusGeometry).parameters.radius === kneeR
      if (!knee && me.geometry.type !== 'BoxGeometry') return
      for (let q: THREE.Object3D | null = me; q; q = q.parent) { const hit = /^(thigh|shin)\.(\d+)$/.exec(q.name); if (hit) { lit.push({ leg: Number(hit[2]), knee, mesh: me }); break } }
    })
    expect([lit.filter((l) => l.knee).length, lit.filter((l) => !l.knee).length]).toEqual([8, 24])
    const red = (l: { mesh: THREE.Mesh }): number => (l.mesh.material as THREE.MeshBasicMaterial).color.r
    stand(m, a.stand, a.states)
    const plain = sums(m.group)
    const rest = lit.map(red)
    for (const leg of [0, 1, 2, 3]) {
      stand(m, a.stand, { ...a.states, tell: { legs: [leg], level: 2 } })
      lit.forEach((l, i) => expect(red(l) / rest[i]!).toBeCloseTo(l.leg === leg ? 2 : 1, 6))
      const programs = new Set(lit.map((l) => String((l.mesh.material as THREE.MeshBasicMaterial).customProgramCacheKey())))
      expect(programs.size).toBeLessThanOrEqual(2)
    }
    stand(m, a.stand, { ...a.states, tell: { legs: [0, 1], level: 2 } })
    lit.forEach((l, i) => expect(red(l) / rest[i]!).toBeCloseTo(l.leg < 2 ? 2 : 1, 6))
    stand(m, a.stand, { ...a.states, tell: { legs: [1], level: 1 } })
    expect(sums(m.group)).toBe(plain)
    stand(m, a.stand, a.states)
    expect(sums(m.group)).toBe(plain)
    m.look.dispose()
  })

  it('a long wind is told in notches: the lamps and the eye step up a share on each notch within four frames, hold between, never fall before contact, and are given back on the frame of contact', () => {
    const notches = [at('18.2+'), at('18.3'), at('18.4')], contact = at('20.2+')
    expect(FORELEGS).toEqual([0, 1])
    expect(LEFT_FORELEG).toEqual([0])
    for (const n of [notches[0]! - 30, notches[0]! - 1, contact, contact + 1]) expect(notched(CALM, LEFT_FORELEG, n, notches, contact)).toBe(CALM)
    expect(notched(CALM, LEFT_FORELEG, notches[1]!, [], contact)).toBe(CALM)
    if (!TELL.on) {
      for (let n = notches[0]!; n < contact; n++) expect(notched(CALM, LEFT_FORELEG, n, notches, contact)).toBe(CALM)
      return
    }
    notches.forEach((from, i) => {
      const next = notches[i + 1] ?? contact
      expect(next - from).toBeGreaterThan(TELL.notch)
      const on = notched(CALM, LEFT_FORELEG, from, notches, contact), full = notched(CALM, LEFT_FORELEG, from + TELL.notch - 1, notches, contact)
      expect(on.tell!.level).toBeGreaterThan(1 + ((TELL.lamps - 1) * i) / 3)
      expect(full.tell!.level).toBeCloseTo(1 + ((TELL.lamps - 1) * (i + 1)) / 3, 9)
      expect(full.eye).toBeCloseTo(CALM.eye * (1 + ((TELL.eye - 1) * (i + 1)) / 3), 9)
      for (let n = from + TELL.notch - 1; n < next; n++) expect(notched(CALM, LEFT_FORELEG, n, notches, contact)).toEqual(full)
    })
    for (let n = notches[0]!; n + 1 < contact; n++) expect(notched(CALM, [0], n + 1, notches, contact).tell!.level).toBeGreaterThanOrEqual(notched(CALM, [0], n, notches, contact).tell!.level)
    expect(notched({ glass: 1 }, FORELEGS, contact - 1, notches, contact)).toEqual({ glass: 1, eye: CALM.eye * TELL.eye, tell: { legs: FORELEGS, level: TELL.lamps } })
    expect(notched(CALM, [0], contact - 1, [notches[0]!], contact)).toEqual(told(CALM, [0], contact - 1, notches[0]!, contact))
  })
  it('a lift is a sag below zero: the body rises, no foot sinks, a far lift takes the feet off the floor, and the false win never asks for one', () => {
    const m = make()
    const a = falseWin(at('33.1'))
    const foot = m.look.object.getObjectByName('foot.0')!, body = m.look.object.getObjectByName('boss-button')!.parent!
    stand(m, a.stand, { ...a.states, sag: 0 })
    const before = [body.position.z, foot.position.x, foot.position.y, foot.position.z]
    stand(m, a.stand, { ...a.states, sag: -20 })
    expect(body.position.z).toBeGreaterThan(before[0]!)
    expect([foot.position.x, foot.position.y]).toEqual(before.slice(1, 3))
    expect(foot.position.z).toBeGreaterThanOrEqual(before[3]!)
    stand(m, a.stand, { ...a.states, sag: -125 })
    expect(foot.position.z).toBeGreaterThan(before[3]! + 20)
    stand(m, a.stand, { ...a.states, sag: 0 })
    expect([body.position.z, foot.position.x, foot.position.y, foot.position.z]).toEqual(before)
    stand(m, a.stand, { ...a.states, sag: -125 })
    const all: number[] = []
    m.look.object.traverse((c) => { all.push(c.position.x, c.position.y, c.position.z, c.rotation.x, c.rotation.y, c.rotation.z) })
    expect(all.every(Number.isFinite)).toBe(true)
    for (let n = at('33.1'); n < at('35.1'); n++) expect(falseWin(n).states.sag).toBeGreaterThanOrEqual(0)
    m.look.dispose()
  })
})
