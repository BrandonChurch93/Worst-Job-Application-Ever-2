import { afterEach, describe, expect, it, vi } from 'vitest'
import './setup'
import type * as THREE from 'three'

const POSES = [{ glass: 0 }, { glass: 0.5 }, { glass: 1 }, { glass: 1, burst: 0.5 }, { glass: 0, burst: 2 }]

const load = async (plan: string) => {
  vi.resetModules()
  vi.doMock('../src/scenes/fight/clock/plan.json', () => ({ default: { plan } }))
  await import('./setup')
  const three = await import('three')
  const { makeBoss } = await import('../src/boss/look1')
  const kit = await import('../src/scenes/fight/kit/machine-states')
  const { stand } = await import('../src/scenes/fight/kit/machine-stand')
  const { machineAt } = await import('../src/scenes/fight/s5-bars-033-034/machine')
  const { at } = await import('../src/scenes/fight/clock')
  const { PLAN } = await import('../src/scenes/fight/clock/now')
  const look = makeBoss(), group = new three.Group()
  group.add(look.object)
  const m = { look, states: kit.machineStates(look.object), group }
  const a = machineAt(at('33.1'))
  const leaf = look.object.getObjectByName('fight-machine-lid')!.children[0]!
  const sum = (): string => {
    const out: string[] = []
    group.updateMatrixWorld(true)
    const walk = (c: THREE.Object3D): void => {
      if (!c.visible) return
      out.push(c.matrixWorld.elements.map((v) => v.toFixed(4)).join(' '))
      const mat = (c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined
      if (mat && mat.color) out.push([mat.color.r, mat.color.g, mat.color.b, mat.opacity].map((v) => v.toFixed(5)).join(' '))
      c.children.forEach(walk)
    }
    walk(group)
    return out.join(',')
  }
  const read = (more: object, hide = -1): { shown: boolean[]; all: string } => {
    stand(m, a.stand, { ...a.states, ...more })
    const shown = leaf.children.map((c) => c.visible)
    if (hide >= 0) leaf.children[hide]!.visible = false
    const all = sum()
    leaf.children.forEach((c, i) => { c.visible = shown[i]! })
    return { shown, all }
  }
  return { PLAN, kit, read, done: () => look.dispose() }
}

describe('the glass over the button under the two plans', () => {
  afterEach(() => { vi.doUnmock('../src/scenes/fight/clock/plan.json'); vi.resetModules() })

  it('as committed the plan is the 55-bar cut and the rim shows with the other three', async () => {
    const { PLAN } = await import('../src/scenes/fight/clock/now')
    const kit = await import('../src/scenes/fight/kit/machine-states')
    expect(PLAN).toBe('cut55')
    expect(kit.lidPartsOf('cut55')).toBe(kit.LID_PARTS)
    expect(kit.lidPartsOf('plan53')).toBe(kit.LID_PARTS_53)
    expect(Object.keys(kit.LID_PARTS_53)).toEqual(Object.keys(kit.LID_PARTS))
    expect(Object.values(kit.LID_PARTS)).toEqual([true, true, true, true])
    expect(Object.values(kit.LID_PARTS_53)).toEqual([true, false, true, true])
  })

  it('under the 53-bar plan the rim alone is gone: every pose equals the 55-bar one with its rim hidden, and the 55-bar one keeps its rim', async () => {
    const old = await load('cut55')
    expect(old.PLAN).toBe('cut55')
    const whole = POSES.map((p) => old.read(p)), less = POSES.map((p) => old.read(p, 1))
    old.done()
    const now = await load('plan53')
    expect(now.PLAN).toBe('plan53')
    const got = POSES.map((p) => now.read(p))
    POSES.forEach((_, k) => {
      expect(whole[k]!.shown.slice(0, 3)).toEqual([true, true, true])
      expect(got[k]!.shown).toEqual(whole[k]!.shown.map((v, i) => (i === 1 ? false : v)))
      expect(got[k]!.all).toBe(less[k]!.all)
    })
    expect(got.slice(0, 4).every((g, k) => g.all !== whole[k]!.all)).toBe(true)
    expect(got[4]!.all).toBe(whole[4]!.all)
    const flip = now.kit.LID_PARTS_53 as { rim: boolean }
    flip.rim = true
    try { POSES.forEach((p, k) => expect(now.read(p)).toEqual(whole[k])) } finally { flip.rim = false }
    now.done()
  })
})
