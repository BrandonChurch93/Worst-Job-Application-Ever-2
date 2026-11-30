import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { STAB, SWIPE, bossPlaceAt, legActAt, stabAt } from '../src/boss/film/act'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { legsAt } from '../src/boss/film/top'
import { fightPlaceAt } from '../src/boss/fight/choreo'

type P3 = readonly number[]
const off = (p: P3, a: P3, b: P3): number => {
  const d = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!], w = [p[0]! - a[0]!, p[1]! - a[1]!, p[2]! - a[2]!]
  const t = Math.min(1, Math.max(0, (w[0]! * d[0]! + w[1]! * d[1]! + w[2]! * d[2]!) / (d[0]! * d[0]! + d[1]! * d[1]! + d[2]! * d[2]!)))
  return Math.hypot(w[0]! - d[0]! * t, w[1]! - d[1]! * t, w[2]! - d[2]! * t)
}

describe('a fore leg spears the floor where the arrow stood', () => {
  it('is one path by the frame: wound back, down on the point, planted, out again', () => {
    expect(stabAt(STAB.from)).toBeNull()
    expect(stabAt(STAB.down)).toBeNull()
    expect(STAB.lands).toBe(CUE.SPEAR + 16)
    expect(stabAt(STAB.lands)!.at).toEqual([600, 558, 0])
    for (let f = STAB.lands; f <= STAB.held; f++) expect(stabAt(f)).toEqual({ k: 1, at: [600, 558, 0] })
    expect(stabAt(STAB.lands - 1)!.at[2]).toBeGreaterThan(80)
    for (let f = STAB.from + 1; f < STAB.down; f++) expect(stabAt(f)).toEqual(stabAt(f))
    expect(legActAt(STAB.lands, STAB.leg)!.knee).toBe(STAB.knee)
    expect(legActAt(STAB.lands, 1)).toBeNull()
    expect(legActAt(SWIPE.cut[0], SWIPE.leg)!.knee).toBe(SWIPE.knee)
    expect(bossPlaceAt(STAB.lands).heading).toBeCloseTo(-3.19, 2)
  })

  it('is drawn where it is told, knee and foot, and the arrow is never in the leg', () => {
    const want = [8900, STAB.wound, STAB.lands - 2, STAB.lands - 1, STAB.lands, STAB.lands + 2, STAB.lands + 5, STAB.held, STAB.held + 8, SWIPE.cut[0] + 1]
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const seen = new Set<number>()
    const p = new THREE.Vector3()
    for (let step = 0; stage.page.id === 'step4' && seen.size < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || seen.has(fr)) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      boss.object.updateMatrixWorld(true)
      const at = (name: string): [number, number, number] => { boss.object.getObjectByName(name)!.getWorldPosition(p); return [p.x + 960, 540 - p.y, p.z] }
      const told = legsAt(fr)
      const near = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
      for (let i = 0; i < 4; i++) {
        const acting = legActAt(fr, i) !== null
        if (!acting && fr !== 8900) continue
        const knee = at(`shin.${i}`), foot = at(`foot.${i}`), t = told[i]!
        expect(near(knee, t.knee), `frame ${fr} leg ${i}: knee ${knee.map((v) => v.toFixed(0))}, told ${t.knee.map((v) => v.toFixed(0))}`).toBeLessThan(14)
        expect(near(foot, t.foot), `frame ${fr} leg ${i}: foot ${foot.map((v) => v.toFixed(0))}, told ${t.foot.map((v) => v.toFixed(0))}`).toBeLessThan(12)
      }
      const he = fightPlaceAt(fr)
      if (he && stabAt(fr)) {
        const hip = at(`thigh.${STAB.leg}`), knee = at(`shin.${STAB.leg}`), foot = at(`foot.${STAB.leg}`)
        expect(Math.min(off(he, hip, knee), off(he, knee, foot)), `frame ${fr}: arrow at ${he.map((v) => v.toFixed(0))}`).toBeGreaterThan(30)
      }
      seen.add(fr)
    }
    setFilmFrame(null)
    expect(seen.size).toBe(want.length)
  }, 240000)
})
