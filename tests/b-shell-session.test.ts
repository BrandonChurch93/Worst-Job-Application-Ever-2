import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { parts } from '../src/table/real/play'
import { parts as lights } from '../src/table/real/lights'
import { parts as frame } from '../src/table/real/frame'
import { seatOf } from '../src/table/real/frame/marquee'
import { zoneOf } from '../src/table/real/zone'
import { isAnchor } from '../src/table/real/zone'
import { LIGHT_INK_LIFT, type as inked } from '../src/shell/real/type'
import { restLook } from '../src/cursor/contract'
import { makeBody } from '../src/cursor/model/body'
import { makeEffects } from '../src/cursor/model/effects'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { Shape } from '../src/stage/types'
import type { RealContext } from '../src/real/types'

// A picture of the film is a function of its frame alone (the Builder's order of 04:13Z, after tests/b-boss-session.test.ts).
// The renderer culls and sorts a thing drawn as instances by a sphere it keeps. The table's bumpers and drop targets are culled by it, and their instances move after it is worked out.
const FILM = { first: 4758, rate: 60 }
const MOMENTS = { rest: 5300, plates: 5845, bumpers: 5870, later: 6060 }
const BURSTS = [5830, 5900, 5990, 6090]
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const at = (frame: number): RealContext => {
  const list = stage.frameAt((frame - FILM.first) / FILM.rate).list as Shape[]
  return { page: 'step3', list, byId: new Map(list.map((s) => [s.id, s])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 5976, light: () => undefined }
}
const instanced = (o: THREE.Object3D): THREE.InstancedMesh[] => {
  const out: THREE.InstancedMesh[] = []
  o.traverse((c) => {
    if ((c as THREE.InstancedMesh).isInstancedMesh) out.push(c as THREE.InstancedMesh)
  })
  return out
}
const seen = (o: THREE.Object3D, drawn = false): [string, number[]][] =>
  instanced(o).filter((m) => !drawn || (m.visible && m.count > 0)).map((m) => {
    if (m.boundingSphere === null) m.computeBoundingSphere()
    return [m.name, [...m.boundingSphere!.center.toArray(), m.boundingSphere!.radius].map((n) => Math.round(n * 1000) / 1000)]
  })
// How far the farthest instance reaches outside the sphere the renderer would cull by.
const outside = (m: THREE.InstancedMesh): number => {
  if (m.boundingSphere === null) m.computeBoundingSphere()
  if (m.geometry.boundingSphere === null) m.geometry.computeBoundingSphere()
  const mat = new THREE.Matrix4()
  let worst = -Infinity
  for (let i = 0; i < m.count; i++) {
    m.getMatrixAt(i, mat)
    const s = m.geometry.boundingSphere!.clone().applyMatrix4(mat)
    worst = Math.max(worst, s.center.distanceTo(m.boundingSphere!.center) + s.radius - m.boundingSphere!.radius)
  }
  return worst
}
const anchors = (part: string, ctx: RealContext): Shape[] => ctx.list.filter((s) => isAnchor(s) && s.part === part)

describe.each(['bumpers', 'targets'])('the table\'s %s drawn at one moment after another moment of the same session', (part) => {
  const maker = parts[part]!
  it('are culled and sorted from where their instances are now', () => {
    const rest = at(MOMENTS.rest)
    let moved = 0
    for (const frame of [MOMENTS.plates, MOMENTS.bumpers, MOMENTS.later, MOMENTS.plates]) {
      const now = at(frame)
      for (const a of anchors(part, rest)) {
        const two = maker.make(a, rest), one = maker.make(a, rest)
        maker.pose!(two, a, rest)
        const before = seen(two)
        maker.pose!(two, a, at(MOMENTS.bumpers))
        maker.pose!(two, a, now)
        maker.pose!(one, a, now)
        expect(seen(two), `${a.id} at ${frame}`).toEqual(seen(one))
        for (const m of instanced(two)) expect(outside(m), `${m.name} at ${frame}`).toBeLessThan(0.001)
        if (JSON.stringify(seen(two)) !== JSON.stringify(before)) moved++
        maker.drop?.(two)
        maker.drop?.(one)
      }
    }
    expect(moved).toBeGreaterThan(0)
  })
})

describe('the table\'s sparks, rings, coins and papers drawn at one moment after another moment of the same session', () => {
  const maker = lights['table-lights']!
  it('are sorted from where their instances are now, not from where a session first drew them', () => {
    const rest = at(MOMENTS.rest)
    let compared = 0, moved = 0
    for (const a of anchors('table-lights', rest)) {
      const two = maker.make(a, rest)
      let last = ''
      for (const frame of [...BURSTS, ...[...BURSTS].reverse()]) {
        const now = at(frame)
        const one = maker.make(a, rest)
        maker.pose!(two, a, now)
        maker.pose!(one, a, now)
        const got = seen(two, true)
        expect(got, `${a.id} at ${frame}`).toEqual(seen(one, true))
        compared += got.length
        if (got.length > 0 && last !== '' && JSON.stringify(got) !== last) moved++
        if (got.length > 0) last = JSON.stringify(got)
        maker.drop?.(one)
      }
      maker.drop?.(two)
    }
    expect(compared).toBeGreaterThan(0)
    expect(moved).toBeGreaterThan(0)
  })
})

describe('the words on a button of step 2 drawn after the button has gone grey', () => {
  const STEP2 = { first: 3264, lit: 3950, grey: [4040, 4075], labels: ['slot-stop-1-label', 'slot-stop-2-label'] }
  const film = new Stage({ mode: 'film', flow: filmFlow('step2'), pages, driver: new ScriptDriver(), film: filmOptions('step2') })
  const of = (frame: number): RealContext => {
    const f = film.frameAt((frame - STEP2.first) / FILM.rate)
    const list = f.list as Shape[]
    return { page: f.page, list, byId: new Map(list.map((s) => [s.id, s])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 5976, light: () => undefined }
  }
  const ink = (o: THREE.Object3D): number[] => Array.from((o.userData.held as { member: { data: { colour: Float32Array } } }).member.data.colour)
  it('are the ink a fresh session makes, the lift on the lit colour alone', () => {
    const lit = of(STEP2.lit)
    for (const id of STEP2.labels) {
      const first = lit.byId.get(id)!
      const key = inked.key(first, lit)
      const made = inked.make(first, lit)
      for (const frame of STEP2.grey) {
        const now = of(frame)
        const s = now.byId.get(id)!
        const held = inked.key(s, now) === key ? made : inked.make(s, now)
        const fresh = inked.make(s, now)
        expect(ink(held), `${id} at ${frame}`).toEqual(ink(fresh))
        expect(ink(made)[0]! / ink(fresh)[0]!, `${id} at ${frame}`).toBeCloseTo(LIGHT_INK_LIFT, 5)
      }
    }
  })
})

describe('the marquee built before the score\'s words are in the frame', () => {
  const SCORE = { arrives: 5317, before: 5300, after: 5560 }
  const maker = frame.marquee!
  const has = (ctx: RealContext): boolean => ctx.byId.has('marquee-score')
  const places = (o: THREE.Object3D): number[][] => {
    const out: number[][] = []
    o.traverse((c) => {
      const m = c as THREE.Mesh
      if (m.isMesh) out.push([...Array.from(m.geometry.getAttribute('position').array as Float32Array), ...m.matrix.elements])
    })
    return out
  }
  it('is the marquee built after, and is not built again when they arrive', () => {
    const before = at(SCORE.before), after = at(SCORE.after)
    expect(has(at(SCORE.arrives - 1))).toBe(false)
    expect(has(at(SCORE.arrives))).toBe(true)
    const a = anchors('marquee', before)[0]!
    expect(seatOf(zoneOf(a), before)!.elements).toEqual(seatOf(zoneOf(a), after)!.elements)
    const early = maker.make(a, before), late = maker.make(a, after)
    expect(places(early).length).toBeGreaterThan(0)
    expect(places(early)).toEqual(places(late))
    expect(maker.key(a, at(SCORE.arrives - 1))).toBe(maker.key(a, at(SCORE.arrives)))
    maker.drop?.(early)
    maker.drop?.(late)
  })
})

describe('the title printed on the marquee', () => {
  // Film frames: the first the marquee is seen in, the two the page wakes over, and one long after.
  const TITLE = { id: 'marquee-title', seen: 5292, wakes: [5316, 5317], after: 5560 }
  const maker = frame.marquee!
  it('stands from the first frame the marquee is seen, the same run of letters in the same place as after the page wakes', () => {
    const late = at(TITLE.after)
    const want = late.byId.get(TITLE.id)!
    const key = maker.key(want, late)
    expect(key).toMatch(/^title\|/)
    for (const frame of [TITLE.seen, TITLE.wakes[0]! - 1, ...TITLE.wakes]) {
      const now = at(frame)
      const s = now.byId.get(TITLE.id)
      expect(s, `at ${frame}`).toBeDefined()
      expect(s, `at ${frame}`).toEqual(want)
      expect(maker.key(s!, now), `at ${frame}`).toBe(key)
    }
  })
  it('leaves the score\'s words to the page\'s waking', () => {
    expect(at(TITLE.wakes[0]! - 1).byId.has('marquee-score')).toBe(false)
    expect(at(TITLE.wakes[1]!).byId.has('marquee-score')).toBe(true)
  })
})

describe('the cursor\'s sweat and smoke drawn at one moment after another moment of the same session', () => {
  it('are sorted from where their instances are now, not from where a session first drew them', () => {
    const body = makeBody!()
    body.apply({ ...restLook(0.7).body, time: 0.7 })
    const look = (sweat: number, x: number, time: number) => ({ ...restLook(time).effects, sweat, smoke: [{ x, y: 0.2, amount: 1 }], time })
    const two = makeEffects!(), one = makeEffects!()
    two.apply(look(0.2, -0.4, 0.7), body, 0)
    const first = seen(two.root, true)
    two.apply(look(1, 0.4, 2.9), body, 1.1)
    one.apply(look(1, 0.4, 2.9), body, 1.1)
    expect(first.length).toBe(2)
    expect(seen(two.root, true)).not.toEqual(first)
    expect(seen(two.root, true)).toEqual(seen(one.root, true))
  })
})
