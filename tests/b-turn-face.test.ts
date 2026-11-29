import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { SLAB_MARK } from '../src/core/renderer'
import { pages } from '../src/pages'
import { heldToSlab, PageView } from '../src/shell/view'
import { BotDriver } from '../src/stage/bots'
import { liveFlow, ScriptDriver, Stage, wholeFilmFlow, type Frame } from '../src/stage/stage'
import '../src/table/real'

const read = (file: string): string => fs.readFileSync(path.join(process.cwd(), file), 'utf8')
const materialsOf = (o: THREE.Object3D): THREE.Material[] => {
  const out: THREE.Material[] = []
  o.traverse((c) => {
    const held = (c as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
    if (held) out.push(...(Array.isArray(held) ? held : [held]))
  })
  return out
}
type Hook = (r: unknown, s: unknown, c: unknown, g: unknown, m: THREE.Material) => void

describe('a turning page is one slab', () => {
  const stage = new Stage({ mode: 'live', flow: liveFlow(), pages, driver: new BotDriver('keen', 1), seed: 1 })
  const rest = stage.frameAt(0)
  const window = { width: 1920, height: 1080 }
  // The scroll place of the motion pack: the four perk cards lie across the fold.
  const turning: Frame = { ...rest, turn: 0.5, scroll: 428 }
  const across = turning.list.filter((s) => s.kind !== 'well' && s.kind !== 'text' && s.y < 428 + 1080 && s.y + s.h > 428 + 1080)

  it('has things across the edge of its window at the scroll place of the pack', () => {
    expect(rest.page).toBe('marketing')
    expect(across.length).toBeGreaterThanOrEqual(4)
  })

  const meshesOf = (view: PageView): THREE.Mesh[] => {
    const out: THREE.Mesh[] = []
    view.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.visible && typeof o.userData.shape === 'string') out.push(o as THREE.Mesh)
    })
    return out
  }
  const state = (m: THREE.Material) => [m.stencilWrite, m.stencilWriteMask, m.stencilRef, m.stencilFunc]

  it('rule one: while a page turns, a thing across the edge of the window is drawn only where the slab has marked the picture, and a thing wholly inside the window is left free', () => {
    const view = new PageView()
    view.apply(turning, window)
    const ids = new Set(across.map((s) => s.id))
    const inside = new Set(turning.list.filter((s) => s.y >= 428 && s.y + s.h <= 428 + 1080 && s.x >= 0 && s.x + s.w <= 1920).map((s) => s.id))
    let cut = 0
    let free = 0
    for (const m of meshesOf(view)) {
      const id = m.userData.shape as string
      if (ids.has(id)) {
        cut++
        expect(heldToSlab(m), id).toBe(true)
        for (const x of materialsOf(m)) {
          const was = state(x)
          ;(m.onBeforeRender as unknown as Hook)(null, null, null, null, x)
          expect(state(x)).toEqual([true, 0, SLAB_MARK, THREE.EqualStencilFunc])
          ;(m.onAfterRender as unknown as Hook)(null, null, null, null, x)
          expect(state(x)).toEqual(was)
        }
      } else if (inside.has(id)) {
        free++
        expect(heldToSlab(m), id).toBe(false)
        expect(m.onBeforeRender, id).toBe(THREE.Object3D.prototype.onBeforeRender)
      }
    }
    expect(cut).toBeGreaterThanOrEqual(4)
    expect(free).toBeGreaterThan(4)
    for (const s of across) expect(meshesOf(view).some((m) => m.userData.shape === s.id), s.id).toBe(true)
  })

  it('rule two: what a part names with endsAtSlab is held to the mark while the page turns, though it lies inside the window, and the floor of the arena is so named', () => {
    const view = new PageView()
    view.apply(turning, window)
    const inside = turning.list.filter((s) => s.y >= 428 && s.y + s.h <= 428 + 1080 && s.x >= 0 && s.x + s.w <= 1920).map((s) => s.id)
    const one = meshesOf(view).find((m) => inside.includes(m.userData.shape as string))!
    expect(heldToSlab(one)).toBe(false)
    one.userData.endsAtSlab = true
    view.apply(turning, window)
    expect(heldToSlab(one)).toBe(true)
    view.apply({ ...turning, turn: 0 }, window)
    expect(heldToSlab(one)).toBe(false)
    expect(read('src/arena/ground.ts')).toMatch(/root\.name = 'arena-ground'\n\s+root\.userData\.endsAtSlab = true/)
  })

  it('has what lies flat on the floor of the arena end at the slab with the floor: the socket and its cracks, the chips and chunks, the shade and the marks on the ground, the shadows of the beam', () => {
    expect(read('src/boss/real/transform.ts')).toMatch(/function rim\(\): THREE\.Object3D \{\n.*\n\s+const root = new THREE\.Group\(\)\n\s+root\.userData\.endsAtSlab = true/)
    const fx = read('src/boss/look1/fx.ts')
    expect(fx).toMatch(/const ground = new THREE\.Group\(\)\n\s+ground\.userData\.endsAtSlab = true/)
    expect(fx).toMatch(/shade\.mesh\.userData\.endsAtSlab = true/)
    expect(fx).toMatch(/chunks\.mesh\.userData\.endsAtSlab = true/)
    expect(fx).toMatch(/marks\.mesh\.userData\.endsAtSlab = true/)
    const finish = read('src/arena/finish.ts')
    expect(finish).toMatch(/chips\.userData\.endsAtSlab = true/)
    expect(finish).toMatch(/shadows\.userData\.endsAtSlab = true/)
  })

  it('acts only while a page turns: on a page that lies flat nothing is held and no material of a part tests the mark', () => {
    const view = new PageView()
    view.apply(turning, window)
    view.apply({ ...turning, turn: 0 }, window)
    let seen = 0
    for (const m of meshesOf(view)) {
      seen++
      expect(heldToSlab(m)).toBe(false)
      for (const x of materialsOf(m)) expect(x.stencilWrite).toBe(false)
    }
    expect(seen).toBeGreaterThan(8)
  })

  it('has the slab mark its outline as it is drawn, whatever it wears, and hand the material back as it was', () => {
    const view = new PageView()
    view.apply(turning, window)
    const ground: THREE.Mesh[] = []
    view.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.userData.part === 'shell' && o.userData.shape === undefined) ground.push(o as THREE.Mesh)
    })
    expect(ground.length).toBeGreaterThanOrEqual(3)
    for (const g of ground) {
      for (const m of materialsOf(g)) {
        const was = [m.stencilWrite, m.stencilWriteMask, m.stencilRef, m.stencilFunc, m.stencilFail, m.stencilZFail, m.stencilZPass]
        ;(g.onBeforeRender as unknown as Hook)(null, null, null, null, m)
        expect([m.stencilWrite, m.stencilWriteMask, m.stencilRef, m.stencilFunc, m.stencilFail, m.stencilZFail, m.stencilZPass]).toEqual([true, 0xff, SLAB_MARK, THREE.AlwaysStencilFunc, THREE.ReplaceStencilOp, THREE.ReplaceStencilOp, THREE.ReplaceStencilOp])
        ;(g.onAfterRender as unknown as Hook)(null, null, null, null, m)
        expect([m.stencilWrite, m.stencilWriteMask, m.stencilRef, m.stencilFunc, m.stencilFail, m.stencilZFail, m.stencilZPass]).toEqual(was)
      }
    }
  })

  it('does not hold the arrow to the mark', () => {
    const view = new PageView()
    view.apply(turning, window)
    let seen = 0
    view.scene.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh || o.userData.part !== 'cursor-body') return
      for (const m of materialsOf(o)) {
        seen++
        expect(m.stencilWrite).toBe(false)
      }
    })
    expect(seen).toBeGreaterThan(0)
  })

  it('clears the mark with every sample: all of the picture for a page that lies flat, none of it for one that turns', () => {
    expect(SLAB_MARK).toBe(1)
    expect(read('src/core/renderer.ts')).toMatch(/stencil\.setClear\(turn \? 0 : SLAB_MARK\)\n\s+r\.clear\(true, true, true\)/)
    expect(read('src/core/accumulator.ts')).toMatch(/depthBuffer: depth, stencilBuffer: depth,/)
    expect(read('src/core/accumulator.ts')).toMatch(/DepthStencilFormat/)
  })
})

describe('the landing of every page turn of the film', () => {
  const PER = Math.round(stepHz / 60)
  const whole = Math.round(config.film.units.reduce((n, u) => n + u.seconds, 0) * 60)
  const s = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver() })
  const rows: { i: number; unit: string; turning: boolean; turn: number; settle: number | undefined }[] = []
  for (let i = 0; i < whole; i++) {
    const f = s.frameAt(((i + 1) * PER) / stepHz)
    if (s.turning || f.settle !== undefined) rows.push({ i, unit: s.page.unit, turning: s.turning, turn: f.turn, settle: f.settle })
  }

  it('has six turns, each as long as it was: sixty frames', () => {
    const runs: number[] = []
    let last = -9
    for (const r of rows.filter((x) => x.turning)) {
      if (r.i !== last + 1) runs.push(0)
      runs[runs.length - 1]!++
      last = r.i
    }
    expect(runs).toEqual([60, 60, 60, 60, 60, 60])
  })

  it('stops the slab on the frame of the contact for good: no frame from the seat on is off flat', () => {
    const seated = rows.filter((r) => r.settle !== undefined && r.settle >= 0)
    expect(seated.length).toBeGreaterThan(6 * 12)
    expect(seated.filter((r) => r.turn !== 0).map((r) => r.i)).toEqual([])
  })

  it('still closes on the seat from far off: the frame before the contact is more than seven degrees open', () => {
    const before = rows.filter((r, k) => r.settle !== undefined && r.settle < 0 && rows[k + 1]?.settle !== undefined && rows[k + 1]!.settle! >= 0)
    expect(before.length).toBe(6)
    for (const r of before.slice(0, 5)) expect(Math.abs(r.turn)).toBeGreaterThan((7 * Math.PI) / 180)
  })
})
