import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { SLAB_MARK } from '../src/core/renderer'
import { pages } from '../src/pages'
import { PageView } from '../src/shell/view'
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

  it('draws what stands on the page only where the slab has marked the picture, the things across the edge too', () => {
    const view = new PageView()
    view.apply(turning, window)
    const drawn = new Map<string, THREE.Object3D>()
    view.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.visible && typeof o.userData.shape === 'string') drawn.set(o.userData.shape as string, o)
    })
    for (const s of across) expect(drawn.has(s.id), s.id).toBe(true)
    let held = 0
    view.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || typeof m.userData.shape !== 'string') return
      for (const x of materialsOf(m)) {
        held++
        expect(x.stencilWrite, m.userData.shape as string).toBe(true)
        expect(x.stencilFunc).toBe(THREE.EqualStencilFunc)
        expect(x.stencilRef).toBe(SLAB_MARK)
        expect(x.stencilWriteMask).toBe(0)
      }
    })
    expect(held).toBeGreaterThan(across.length)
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
