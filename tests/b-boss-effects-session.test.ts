import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { stepHz } from '../src/config'
import { makeFinish } from '../src/boss/finish/index'
import { makeBoss } from '../src/boss/look1/index'
import { finishNow, viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

// A picture of the film is a function of its frame alone, whatever was drawn before it in the same session (the Builder's orders of 03:41Z and 04:12Z).
// The renderer sorts see-through things first by their renderOrder and only then by the middle of their bounding sphere, and for things drawn as instances it works that sphere out once and keeps it.
// The sprites of the fight and the flames, marks and puffs of the finish move on every frame and keep the sphere of their first draw. That is harmless only while each holds a renderOrder no other see-through thing beside it holds, and while none is culled by that sphere. This test holds them to it.
const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
stage.frameAt(60)
const when = (name: string): number => stage.events.find((e) => e.name === name)!.step / stepHz
const fire = when('big-fire'), beam = when('finish-beam'), gone = when('boss-gone'), kneel = when('finish-kneel')
const at = (t: number): { t: number; view: NonNullable<ReturnType<typeof viewNow>>; figure: ReturnType<typeof finishNow> } => {
  stage.frameAt(t)
  return { t, view: structuredClone(viewNow()!), figure: structuredClone(finishNow()) }
}

interface Seen { path: string; order: number; many: boolean; culled: boolean; own: boolean; sphere: string }
const seen = (root: THREE.Object3D): Seen[] => {
  const out: Seen[] = []
  const walk = (o: THREE.Object3D, path: string): void => {
    if (!o.visible) return
    const m = o as THREE.InstancedMesh
    const stuff = (m as THREE.Mesh).isMesh ? (Array.isArray(m.material) ? m.material : [m.material]) : []
    if (stuff.some((x) => x.transparent) && (!m.isInstancedMesh || m.count > 0)) {
      let sphere = ''
      if (m.isInstancedMesh) {
        if (m.boundingSphere === null) m.computeBoundingSphere()
        sphere = [...m.boundingSphere!.center.toArray(), m.boundingSphere!.radius].map((n) => Math.round(n * 1000) / 1000).join()
      }
      out.push({ path, order: m.renderOrder, many: m.isInstancedMesh === true, culled: m.frustumCulled, own: m.userData.order !== undefined, sphere })
    }
    o.children.forEach((c, i) => walk(c, `${path}/${c.name || i}`))
  }
  walk(root, '')
  return out
}

// What the kept sphere of a thing drawn as instances could decide at this moment: nothing, when a thing posed at this moment alone holds the same sphere, or when no other see-through thing beside it holds its renderOrder.
const check = (used: Seen[], alone: Seen[], label: string): number => {
  let many = 0
  expect(used.map((x) => x.path), label).toEqual(alone.map((x) => x.path))
  used.forEach((x, i) => {
    if (!x.many) return
    many++
    expect(x.culled, `${label}: ${x.path} is culled by a sphere`).toBe(false)
    if (x.sphere === alone[i]!.sphere) return
    expect(x.own, `${label}: ${x.path} keeps the sphere of an earlier moment and leaves its renderOrder to the page`).toBe(true)
    expect(used.filter((y) => y !== x && y.order === x.order).map((y) => y.path), `${label}: ${x.path} keeps the sphere of an earlier moment and shares renderOrder ${x.order}`).toEqual([])
  })
  return many
}

describe('the effects of the boss drawn at one moment after another moment of the same session', () => {
  const moments = [fire - 22, fire - 16, fire - 8.3, fire - 6.2, fire - 2.2, fire + 0.85, fire + 3.9, beam - 1.7, beam + 2.1, beam + 3.3, gone + 1.3, kneel + 0.7, kneel + 3.6].map(at)

  it('are sorted the same whatever was drawn before: the sprites of the fight, through the fight and the finish and back again', () => {
    const used = makeBoss()
    let many = 0
    for (const m of [...moments, ...[...moments].reverse()]) {
      const one = makeBoss()
      used.pose(m.view, 0)
      one.pose(m.view, 0)
      many += check(seen(used.object), seen(one.object), `the boss at ${m.t.toFixed(2)} s`)
      one.dispose()
    }
    expect(many).toBeGreaterThan(40)
    used.dispose()
  })

  it('and the flames, marks and puffs of the finish', () => {
    const used = makeFinish()
    let many = 0
    for (const m of [...moments, ...[...moments].reverse()]) {
      if (!m.figure) continue
      const one = makeFinish()
      used.pose(m.figure)
      one.pose(m.figure)
      many += check(seen(used.object), seen(one.object), `the finish at ${m.t.toFixed(2)} s`)
      one.dispose()
    }
    expect(many).toBeGreaterThan(20)
    used.dispose()
  })
})
