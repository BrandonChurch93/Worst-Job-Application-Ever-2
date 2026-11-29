import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { stepHz } from '../src/config'
import { WARM } from '../src/boss/tune'
import { STILL } from '../src/core/levelShadows'
import { pages } from '../src/pages'
import { real, warm } from '../src/pages/step4/real'
import { weaponsOnce } from '../src/pages/step4/real/boss-weapons'
import type { RealContext } from '../src/real/types'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { Shape } from '../src/stage/types'

// The warm-up (the Builder's rulings of 17:01Z, 18:52Z and 19:16Z): in the calm frames after the page has seated the arena, the boss and the finish figure are made out of sight,
// the program of every material of theirs is asked of the renderer a few a frame, each is then drawn on a stand-in that draws nothing, and the page is handed the things made ahead.
const WRAPPED: [string, string][] = [['boss-arena', 'arena'], ['boss-look1', 'boss-look'], ['boss-finish', 'finish-figure']]
const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
stage.frameAt(12)
const crack = stage.events.find((e) => e.name === 'button-crack')!.step / stepHz
const SEAT = 1
const card = stage.frameAt(SEAT).list.filter((s) => s.part === 'verify-card' && s.kind !== 'text')
const fight = stage.frameAt(crack + 0.05).list
const anchor = (id: string): Shape => fight.find((s) => s.id === id)!
const context = (time: number, turning = false): RealContext => ({ page: 'step4', list: card, byId: new Map(card.map((s) => [s.id, s])), time, scroll: 0, turning, width: 1920, top: 0, tall: 1080, light: () => {} })
const drawn = (o: THREE.Object3D): boolean => {
  const m = o as THREE.Mesh
  return Boolean(m.geometry && m.material) && !(o as THREE.SkinnedMesh).isSkinnedMesh && !(o as unknown as THREE.Sprite).isSprite && Object.keys(m.geometry.morphAttributes).length === 0
}
const sign = (c: THREE.Object3D): string[] => {
  const m = c as THREE.Mesh
  const many = (c as THREE.InstancedMesh).isInstancedMesh === true
  const kind = many ? 'many' : (c as unknown as THREE.Points).isPoints ? 'points' : (c as unknown as THREE.Line).isLine ? 'line' : 'mesh'
  return [m.material].flat().map((x) => [x.uuid, kind, Object.keys(m.geometry.attributes).sort().join(','), m.castShadow, m.receiveShadow, many ? (c as THREE.InstancedMesh).instanceColor !== null : false].join('|'))
}

// The card of the page and a renderer that keeps what it is asked: a program for every material new to it, two for a clear one seen from both sides, as three makes them.
function visit(hold = false) {
  const seat = real.parts['verify-card']!
  const things = card.map((s) => ({ s, o: seat.make(s, context(0)) }))
  const programs: string[] = []
  const calls: THREE.Object3D[] = []
  const madeIn: number[] = []
  const held: (() => void)[] = []
  const known = new Set<string>()
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera()
  const renderer = {
    info: { programs },
    compileAsync(o: THREE.Object3D): Promise<THREE.Object3D> {
      calls.push(o)
      for (const m of [(o as THREE.Mesh).material].flat()) {
        if (known.has(m.uuid)) continue
        known.add(m.uuid)
        programs.push(m.uuid)
        if (m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass) programs.push(m.uuid)
      }
      return hold ? new Promise((done) => { held.push(() => done(o)) }) : Promise.resolve(o)
    }
  }
  const hall = (): THREE.Object3D | undefined => things.map((x) => x.o.getObjectByName('warm-up')).find((x) => x !== undefined)
  const standing = (): THREE.Object3D[] => (hall()?.children ?? []).slice(1)
  const frame = async (time: number, turning = false, draws = true): Promise<void> => {
    const ctx = context(time, turning)
    const before = programs.length
    for (const x of things) seat.pose!(x.o, x.s, ctx)
    madeIn.push(programs.length - before)
    if (draws) for (const c of hall()?.children ?? []) (c.onBeforeRender as unknown as (r: unknown, s: unknown, c: unknown) => void)(renderer, scene, camera)
    for (let i = 0; i < 4; i++) await Promise.resolve()
  }
  const leave = async (): Promise<void> => {
    for (const x of things) seat.drop?.(x.o)
    for (let i = 0; i < 4; i++) await Promise.resolve()
  }
  return { frame, leave, hall, standing, calls, programs, madeIn, held }
}
const step = 1 / 60
// Frames from the seat until `until` holds, at most `most` of them.
async function run(v: ReturnType<typeof visit>, from: number, until: () => boolean, most = 400): Promise<number> {
  let n = 0
  while (!until() && n < most) await v.frame(from + step * n++)
  return n
}
const take = (): THREE.Object3D[] => WRAPPED.map(([name, id]) => real.parts[name]!.make(anchor(id), context(9)))
const give = (made: THREE.Object3D[]): void => WRAPPED.forEach(([name], i) => real.parts[name]!.drop?.(made[i]!))

describe('the warm-up of the boss page', () => {
  it('makes nothing while the page turns nor for WARM.after seconds after it has seated, then one thing a frame, and the page is handed those very things', async () => {
    const v = visit()
    for (let n = 0; n < 5; n++) await v.frame(n * step, true)
    expect(warm.state().ahead).toEqual([false, false, false])
    const seated = 5 * step
    let n = 0
    for (; n * step < WARM.after; n++) {
      await v.frame(seated + n * step)
      expect(warm.state().ahead, `frame ${n}`).toEqual([false, false, false])
    }
    expect(v.calls.length).toBe(0)
    for (let k = 0; k < 3; k++) {
      await v.frame(seated + (n + k) * step)
      expect(warm.state().ahead, `thing ${k}`).toEqual([0, 1, 2].map((i) => i <= k))
      expect(v.calls.length, `thing ${k}`).toBe(0)
    }
    await run(v, 2, () => warm.state().done)
    expect(warm.state().done).toBe(true)
    const asked = new Set(v.calls.flatMap((c) => [(c as THREE.Mesh).material].flat().map((m) => m.uuid)))
    const made = take()
    expect(warm.state().ahead).toEqual([false, false, false])
    made.forEach((o, i) => {
      let all = 0
      o.traverse((c) => { if (drawn(c)) for (const m of [(c as THREE.Mesh).material].flat()) { all++; expect(asked.has(m.uuid), `${WRAPPED[i]![0]} ${c.name}`).toBe(true) } })
      expect(all, WRAPPED[i]![0]).toBeGreaterThan(0)
    })
    const once = made[0]!.userData.once as THREE.Object3D[]
    expect(once.length).toBe(weaponsOnce.make().length)
    for (const w of once) w.traverse((c) => { if (drawn(c)) for (const m of [(c as THREE.Mesh).material].flat()) expect(asked.has(m.uuid), `weapons ${c.name}`).toBe(true) })
    give(made)
    await v.leave()
  })

  it('asks the renderer for at most WARM.most less WARM.spare programs a frame, each on a stand-in true to its thing that draws nothing: the same attributes, the same kind, the same shadow flags', async () => {
    const v = visit()
    await run(v, 0, () => warm.state().done)
    expect(v.programs.length).toBeGreaterThan(40)
    const mine = WARM.most - WARM.spare
    expect(WARM.spare).toBeGreaterThanOrEqual(2)
    expect(mine).toBeGreaterThanOrEqual(2)
    expect(Math.max(...v.madeIn)).toBeLessThanOrEqual(mine)
    expect(Math.max(...v.madeIn)).toBeGreaterThanOrEqual(mine - 1)
    expect(v.madeIn.filter((x) => x > 0).length).toBeLessThanOrEqual(Math.ceil(v.programs.length / (mine - 1)))
    for (const c of v.calls) {
      const t = c as THREE.Mesh
      expect(t.geometry.drawRange.count).toBe(0)
      expect(t.frustumCulled).toBe(false)
      expect(t.geometry.index).toBeNull()
    }
    const stood = new Set(v.calls.flatMap(sign))
    const whole = v.calls.map((c) => `${sign(c).join()}|${c.layers.mask}|${(c as THREE.Mesh).customDepthMaterial?.uuid ?? ''}`)
    expect(new Set(whole).size).toBe(whole.length)
    const made = take()
    let hidden = 0
    made.forEach((o, i) => o.traverse((c) => {
      if (!drawn(c)) return
      if (!c.visible) hidden++
      for (const one of sign(c)) expect(stood.has(one), `${WRAPPED[i]![0]} ${c.name} ${one}`).toBe(true)
    }))
    expect(hidden).toBeGreaterThan(0)
    give(made)
    await v.leave()
  })

  it('draws no stand-in before every program is ready, then WARM.show more a frame, each for WARM.frames drawn frames, and leaves nothing in the scene', async () => {
    expect(WARM.frames).toBeGreaterThan(STILL.holdFrames)
    const v = visit(true)
    const n = await run(v, 0, () => warm.state().queued === 0 && warm.state().ahead.every(Boolean))
    for (let k = 0; k < 5; k++) await v.frame((n + k) * step)
    expect(v.standing().length).toBe(0)
    expect(warm.state().waiting).toBe(v.calls.length)
    for (const done of v.held) done()
    const seen = new Map<THREE.Object3D, number>()
    let at = n + 5
    let most = 0
    let last = 0
    for (; !warm.state().done && at < n + 400; at++) {
      await v.frame(at * step)
      const now = v.standing()
      most = Math.max(most, now.filter((c) => !seen.has(c)).length)
      for (const c of now) seen.set(c, (seen.get(c) ?? 0) + 1)
      last = at
    }
    expect(warm.state().done).toBe(true)
    expect(seen.size).toBe(v.calls.length)
    expect(most).toBe(WARM.show)
    for (const [c, times] of seen) expect(times, c.name).toBe(WARM.frames)
    expect(v.hall()).toBeUndefined()
    await v.frame((last + 1) * step)
    expect(v.hall()).toBeUndefined()
    give(take())
    await v.leave()
  })

  it('waits for drawn frames: a stand-in that is in the scene of a picture at rest, which is not drawn, stays', async () => {
    const v = visit()
    await run(v, 0, () => v.standing().length > 0)
    const first = v.standing()[0]!
    for (let k = 0; k < WARM.frames + 4; k++) await v.frame(3 + k * step, false, false)
    expect(v.standing().includes(first)).toBe(true)
    await run(v, 4, () => warm.state().done)
    expect(warm.state().done).toBe(true)
    give(take())
    await v.leave()
  })

  it('lets go of all it made when the page is left before the press, as much as when the page is played to its end, and starts anew on the next visit', async () => {
    const count = async (early: boolean): Promise<number[]> => {
      const v = visit()
      await run(v, 0, () => (early ? warm.state().asked > 0 && warm.state().queued > 0 : warm.state().done))
      const materials = new Set(v.calls.flatMap((c) => [(c as THREE.Mesh).material].flat()))
      let gone = 0
      let stood = 0
      for (const m of materials) m.addEventListener('dispose', () => { gone++ })
      for (const c of v.calls) (c as THREE.Mesh).geometry.addEventListener('dispose', () => { stood++ })
      const all = v.calls.length
      if (early) {
        expect(warm.state().ahead).toEqual([true, true, true])
        await v.leave()
      } else {
        const made = take()
        await v.leave()
        give(made)
      }
      expect(stood, early ? 'left early' : 'played').toBe(early ? all : 0)
      expect(warm.state()).toEqual({ ahead: [false, false, false], making: false, queued: 0, asked: 0, waiting: 0, shown: 0, frames: 0, done: false })
      return [gone, materials.size]
    }
    const played = await count(false)
    const left = await count(true)
    expect(played[0]).toBeGreaterThan(20)
    expect(left[0]! / left[1]!).toBeGreaterThan(0.9 * (played[0]! / played[1]!))
    const v = visit()
    await run(v, 0, () => warm.state().done)
    expect(warm.state().done).toBe(true)
    give(take())
    await v.leave()
  })

  it('keeps what it made while the box of the card is made anew at its tick, and makes a thing at the press that was not made ahead, with its stand-ins', async () => {
    const seat = real.parts['verify-card']!
    const v = visit()
    await run(v, 0, () => warm.state().ahead.every(Boolean))
    const box = card.find((s) => s.id === 'verify-box')!
    const o = seat.make(box, context(1))
    seat.drop?.(o)
    for (let i = 0; i < 4; i++) await Promise.resolve()
    expect(warm.state().ahead).toEqual([true, true, true])
    give(take())
    await v.leave()

    const w = visit()
    await w.frame(0)
    const arena = real.parts['boss-arena']!.make(anchor('arena'), context(9))
    expect(warm.state().queued).toBeGreaterThan(20)
    expect((arena.userData.once as THREE.Object3D[]).length).toBe(weaponsOnce.make().length)
    await run(w, 1, () => warm.state().done)
    expect(warm.state().ahead).toEqual([false, true, true])
    real.parts['boss-arena']!.drop?.(arena)
    await w.leave()
  })

  it('makes a part as before when no page has seated, and lets its weapons go with it', () => {
    for (const [name, id] of WRAPPED) {
      const part = real.parts[name]!
      const o = part.make(anchor(id), context(9))
      expect(warm.state().queued, name).toBe(0)
      const once = o.userData.once as THREE.Object3D[]
      let rings = 0, ringsGone = 0
      for (const x of once) {
        const ring = x.getObjectByName('ring') as THREE.Mesh | undefined
        if (!ring) continue
        rings++
        ;(ring.material as THREE.Material).addEventListener('dispose', () => { ringsGone++ })
      }
      expect(name === 'boss-arena' ? rings : 1, name).toBe(1)
      part.drop?.(o)
      expect(ringsGone, name).toBe(rings)
      expect((o.userData.once as THREE.Object3D[]).length, name).toBe(0)
    }
  })
})
