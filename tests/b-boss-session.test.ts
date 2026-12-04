import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { stepHz } from '../src/config'
import { makeArena } from '../src/arena'
import { BREAK } from '../src/arena/wreck'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

// A picture of the film is a function of its frame alone, whatever was drawn before it in the same session (the Builder's order of 03:41Z).
// The renderer sorts see-through things by the middle of their bounding sphere, and for things drawn as instances it works that sphere out once and keeps it.
// `seen` reads the sphere as the renderer does: it asks for one only where none is there.
const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
stage.frameAt(60)
const when = (name: string): number => stage.events.find((e) => e.name === name)!.step / stepHz
const fire = when('big-fire'), beam = when('finish-beam')
const at = (t: number): NonNullable<ReturnType<typeof viewNow>> => {
  stage.frameAt(t)
  return viewNow()!
}
const seen = (root: THREE.Object3D): Map<string, number[]> => {
  const out = new Map<string, number[]>()
  root.traverse((o) => {
    const m = o as THREE.InstancedMesh
    if (!m.isInstancedMesh || !m.visible || m.count === 0) return
    if (m.boundingSphere === null) m.computeBoundingSphere()
    out.set(m.name, [...m.boundingSphere!.center.toArray(), m.boundingSphere!.radius].map((n) => Math.round(n * 1000) / 1000))
  })
  return out
}

describe('the arena drawn at one moment after another moment of the same session', () => {
  it('sorts its instanced things from where they are now, not from where they were first drawn', () => {
    const flight = fire + BREAK.fly * 0.1, rest = fire + 1
    const two = makeArena(), one = makeArena()
    two.pose(at(flight), 0)
    const flying = seen(two.object)
    two.pose(at(rest), 0)
    const after = seen(two.object)
    one.pose(at(rest), 0)
    const alone = seen(one.object)
    expect(flying.get('arena-shards')).toBeDefined()
    expect(alone.get('arena-shards')).toBeDefined()
    expect(alone.get('arena-splinters')).toBeDefined()
    expect(flying.get('arena-shards')).not.toEqual(alone.get('arena-shards'))
    expect([...after]).toEqual([...alone])
    two.dispose()
    one.dispose()
  })

  it('does so too across the finish, and back from a later moment to an earlier one', () => {
    const moments = [fire + 0.3, beam + 0.2, beam + 1.5, beam + 5.3]
    const two = makeArena()
    const views = moments.map((t) => at(t))
    expect(new Set(views.map((v) => v.time)).size).toBe(moments.length)
    const alone = views.map((v) => {
      const one = makeArena()
      one.pose(v, 0)
      const spheres = [...seen(one.object)]
      one.dispose()
      return spheres
    })
    for (const i of [0, 1, 2, 3, 3, 2, 1, 0]) {
      two.pose(views[i]!, 0)
      expect([...seen(two.object)], `at ${moments[i]!.toFixed(2)}`).toEqual(alone[i])
    }
    two.dispose()
  })
})
