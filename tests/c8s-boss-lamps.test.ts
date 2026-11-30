import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { lookKit } from '../src/boss/look1/kit'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { STATE, stateAt } from '../src/boss/film/act'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { barrelDroopAt, barrelPointAt } from '../src/boss/film/top'

describe('the orange lines die with the lamps, in the film only', () => {
  it('wears the live orange until HIT3 and the dying orange after it, dark when the lamps are out', () => {
    const want = [8900, CUE.HIT3 - 1, 9536, 9546, CUE.DOWN + 10]
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const kit = lookKit()
    const lit = kit.orange.color.clone()
    const count = (mat: THREE.Material): number => { let n = 0; boss.object.traverse((c) => { if (c instanceof THREE.Mesh && c.material === mat) n++ }); return n }
    const all = count(kit.orange)
    expect(all).toBeGreaterThan(8)
    expect(count(kit.warm)).toBe(0)
    const seen = new Set<number>()
    for (let step = 0; stage.page.id === 'step4' && seen.size < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || seen.has(fr)) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      seen.add(fr)
      const dying = fr >= CUE.HIT3
      expect(count(kit.orange) + count(kit.warm), `frame ${fr}`).toBe(all)
      expect(count(dying ? kit.orange : kit.warm), `frame ${fr}`).toBe(0)
      expect(kit.orange.color.equals(lit), `frame ${fr}: the live orange is never touched`).toBe(true)
      if (fr === 9536 || fr === 9546) {
        boss.object.updateMatrixWorld(true)
        const solid: THREE.Object3D[] = []
        boss.object.traverseVisible((o) => {
          const m = o as THREE.Mesh
          if (!m.isMesh || m.userData.wound) return
          const mat = m.material as THREE.Material
          if (mat.blending === THREE.AdditiveBlending || (mat.transparent && mat.opacity < 0.9)) return
          mat.side = THREE.DoubleSide
          solid.push(o)
        })
        const ray = new THREE.Raycaster()
        const drawn = (x: number, y: number): number => { ray.set(new THREE.Vector3(x - 960, 540 - y, 3000), new THREE.Vector3(0, 0, -1)); return ray.intersectObjects(solid, false)[0]?.point.z ?? -1 }
        expect(barrelDroopAt(fr)).toBeCloseTo(fr === 9546 ? STATE.dead.droop : 0, 5)
        for (const [fwd, up] of [[-120, 189], [-40, 186], [0, 186], [30, 186]] as const) {
          const q = barrelPointAt(fr, fwd, 0, up), is = drawn(q[0], q[1])
          expect(Math.abs(q[2] - is), `frame ${fr} forward ${fwd}: the barrel is told at ${q[2].toFixed(0)}, drawn at ${is.toFixed(0)}`).toBeLessThanOrEqual(14)
        }
      }
      if (!dying) continue
      const left = fr >= CUE.DOWN ? STATE.dead.low : Math.min(1, stateAt(fr).lit)
      expect(kit.warm.color.r / lit.r, `frame ${fr}`).toBeCloseTo(STATE.dead.warm + (1 - STATE.dead.warm) * left, 5)
      if (fr === 9546 || fr > CUE.DOWN) expect(kit.warm.color.r / lit.r, `frame ${fr}`).toBeLessThan(0.08)
      if (fr === 9536) expect(kit.warm.color.r / lit.r, `frame ${fr}`).toBeGreaterThan(0.5)
    }
    expect([...seen].sort((a, b) => a - b)).toEqual(want)
  }, 240000)
  it('lies dead after the blast whichever frame is drawn first: no live orange, no lit lamp on the torn barrel', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const kit = lookKit()
    let done = false
    for (let step = 0; stage.page.id === 'step4' && !done; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (fr !== 10106) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      done = true
      let live = 0, lit = 0
      boss.object.traverse((c) => { if (c instanceof THREE.Mesh && c.material === kit.orange) live++ })
      boss.object.traverseVisible((c) => {
        const mat = (c as THREE.Mesh).material as THREE.MeshBasicMaterial
        if ((c as THREE.Mesh).isMesh && mat.isMeshBasicMaterial && mat.vertexColors && mat.userData.base) lit = Math.max(lit, mat.color.r, mat.color.g, mat.color.b)
      })
      expect(live, 'meshes in the live orange at 10106').toBe(0)
      expect(lit, 'the lamp in the breech at 10106').toBeLessThan(0.2)
      expect(Math.max(kit.warm.color.r, kit.warm.color.g, kit.warm.color.b)).toBeLessThan(0.1)
    }
    setFilmFrame(null)
    expect(done).toBe(true)
  }, 240000)
})
