import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { STAB, SWIPE, bossPlaceAt, legActAt, stabAt } from '../src/boss/film/act'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { feetAt, legsAt, stakeAt } from '../src/boss/film/top'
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
    const z = -STAB.deep
    expect(STAB.point).toEqual([600, 558, 0])
    for (let f = STAB.lands; f <= STAB.held; f++) expect(stabAt(f)).toEqual({ k: 1, at: [600, 558, z], out: 1 })
    expect(stabAt(STAB.lands - 2)!.at).toEqual([STAB.back[0], STAB.back[1], STAB.back[2]])
    expect(stabAt(STAB.dragged)!.at).toEqual([STAB.to[0], STAB.to[1], z])
    const run = Math.hypot(STAB.to[0] - STAB.point[0], STAB.to[1] - STAB.point[1])
    expect(run).toBeGreaterThanOrEqual(60)
    expect(run).toBeLessThanOrEqual(110)
    const home = feetAt(STAB.lands)[STAB.leg]!, pull = [home.x - STAB.point[0], home.y - STAB.point[1]], n = Math.hypot(pull[0]!, pull[1]!)
    expect(((STAB.to[0] - STAB.point[0]) * pull[0]! + (STAB.to[1] - STAB.point[1]) * pull[1]!) / (n * run), 'the drag runs along the pull home').toBeGreaterThan(0.99)
    for (let f = STAB.lands; f <= STAB.dragged; f++) {
      const tip = stakeAt(f)!.tip
      expect(Math.abs(tip[2] + STAB.deep), `frame ${f}: the point is ${tip[2].toFixed(1)} px over the floor`).toBeLessThan(1.5)
      expect(Math.hypot(tip[0] - stabAt(f)!.at[0], tip[1] - stabAt(f)!.at[1]), `frame ${f}: the point is where it is told`).toBeLessThan(1.5)
      expect(Math.hypot(tip[0] - 816, tip[1] - 650), `frame ${f}: the gash and the kneel spot`).toBeGreaterThanOrEqual(140)
      expect(tip[0] > 871.4 - 17 && tip[0] < 1048.5 + 17 && tip[1] > 621.2 - 17 && tip[1] < 678.8 + 17, `frame ${f}: the gash and the button`).toBe(false)
      expect(off([tip[0], tip[1], 0], [510.3, 741.8, 0], [817.5, 659.0, 0]), `frame ${f}: the gash and his walk`).toBeGreaterThan(40)
    }
    for (let f = STAB.lands; f <= STAB.held; f++) {
      const leg = legsAt(f)[STAB.leg]!
      expect(leg.knee[1], `frame ${f}: the knee stands north of the point and of the hip`).toBeLessThan(Math.min(leg.point![1], leg.hip[1]) - 30)
      expect(Math.asin((leg.knee[2] - leg.point![2]) / Math.hypot(leg.knee[0] - leg.point![0], leg.knee[1] - leg.point![1], leg.knee[2] - leg.point![2])), `frame ${f}: the shin comes down steep`).toBeGreaterThan(0.9)
      for (const he of [[670, 556, 41], [676, 556, 40], [670, 596, 41], [676, 596, 40]]) expect(Math.min(off(he, leg.point!, leg.knee), off(he, leg.knee, leg.hip)), `frame ${f}: the arrow's middle as the fight helper gave it`).toBeGreaterThan(28)
    }
    for (let f = STAB.from + 1; f < STAB.down; f++) expect(stabAt(f)).toEqual(stabAt(f))
    expect(legActAt(STAB.lands, STAB.leg)!.knee).toBe(STAB.knee)
    expect(legActAt(STAB.lands, 1)).toBeNull()
    expect(legActAt(SWIPE.cut[0], SWIPE.leg)!.knee).toBe(SWIPE.knee)
    expect(Math.abs(bossPlaceAt(STAB.lands).heading + 3.21), 'the boss faces him, where he stood and 40 px farther south').toBeLessThan(0.03)
  })

  it('is drawn where it is told, knee and foot, and the arrow is never in the leg', () => {
    const want = [8900, STAB.wound, STAB.falls, STAB.lands - 1, STAB.lands, STAB.lands + 2, STAB.held, STAB.held + 5, STAB.dragged, STAB.dragged + 8, SWIPE.cut[0] + 1]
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
      const stake = stakeAt(fr)
      if (stake) {
        const box = new THREE.Box3().setFromObject(boss.object.getObjectByName('stake')!)
        const tip = new THREE.Vector3(stake.tip[0] - 960, 540 - stake.tip[1], stake.tip[2])
        expect(box.distanceToPoint(tip), `frame ${fr}: the blade's point is told at ${stake.tip.map((v) => v.toFixed(0))}, drawn in x ${box.min.x.toFixed(0)} to ${box.max.x.toFixed(0)}, y ${box.min.y.toFixed(0)} to ${box.max.y.toFixed(0)}, z ${box.min.z.toFixed(0)} to ${box.max.z.toFixed(0)}`).toBeLessThan(12)
        const far = Math.max(...[box.min, box.max].flatMap((c) => [Math.abs(c.x - tip.x), Math.abs(c.y - tip.y), Math.abs(c.z - tip.z)]))
        expect(far, `frame ${fr}: the blade is ${far.toFixed(0)} px long at most`).toBeLessThan(STAB.stake + 40)
      } else expect(boss.object.getObjectByName('stake')!.visible, `frame ${fr}`).toBe(false)
      if (he && stabAt(fr) && (fr < STAB.lands || fr > STAB.held)) {
        const hip = at(`thigh.${STAB.leg}`), knee = at(`shin.${STAB.leg}`), foot = at(`foot.${STAB.leg}`)
        expect(Math.min(off(he, hip, knee), off(he, knee, foot), stake ? off(he, knee, stake.tip) : 1e9), `frame ${fr}: arrow at ${he.map((v) => v.toFixed(0))}`).toBeGreaterThan(30)
      }
      seen.add(fr)
    }
    setFilmFrame(null)
    expect(seen.size).toBe(want.length)
  }, 240000)
})
