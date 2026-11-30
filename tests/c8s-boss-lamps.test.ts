import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { lookKit } from '../src/boss/look1/kit'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { STATE, stateAt } from '../src/boss/film/act'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'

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
      if (!dying) continue
      const left = fr >= CUE.DOWN ? STATE.dead.low : Math.min(1, stateAt(fr).lit)
      expect(kit.warm.color.r / lit.r, `frame ${fr}`).toBeCloseTo(STATE.dead.warm + (1 - STATE.dead.warm) * left, 5)
      if (fr === 9546 || fr > CUE.DOWN) expect(kit.warm.color.r / lit.r, `frame ${fr}`).toBeLessThan(0.08)
      if (fr === 9536) expect(kit.warm.color.r / lit.r, `frame ${fr}`).toBeGreaterThan(0.5)
    }
    expect([...seen].sort((a, b) => a - b)).toEqual(want)
  }, 240000)
})
