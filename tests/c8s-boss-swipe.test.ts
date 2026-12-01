import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { SWIPE, bossPlaceAt, swipeAt } from '../src/boss/film/act'
import { SCENE, setFilmFrame } from '../src/boss/film/cues'
import { BODY, leanAt, legsAt } from '../src/boss/film/top'
import { K } from '../src/boss/look1/pose'
import { fightPlaceAt } from '../src/boss/fight/choreo'

describe('the north fore leg sweeps its blade before the face', () => {
  it('is one path by the frame: wound back, through the nose line on the cut, down again', () => {
    expect(swipeAt(SWIPE.from)).toBeNull()
    expect(swipeAt(SWIPE.down)).toBeNull()
    const end = swipeAt(SWIPE.cut[1])!
    expect(end.k).toBe(1)
    expect(Math.hypot(end.at[0] - 1090, end.at[1] - 544)).toBeLessThan(6)
    for (let f = SWIPE.cut[0]; f < SWIPE.down + 20; f++) for (const p of [legsAt(f)[SWIPE.leg]!.hip, legsAt(f)[SWIPE.leg]!.knee, legsAt(f)[SWIPE.leg]!.foot]) expect(p[1], `frame ${f}: the leg stays north of him`).toBeLessThanOrEqual(SWIPE.south)
    for (let f = SWIPE.cut[0]; f <= SWIPE.cut[1]; f++) { const z = swipeAt(f)!.at[2]; expect(z).toBeGreaterThanOrEqual(150); expect(z).toBeLessThanOrEqual(210) }
    for (let f = SWIPE.from + 1; f < SWIPE.down; f++) {
      const now = swipeAt(f)!, next = swipeAt(f + 1)
      expect(swipeAt(f)).toEqual(now)
      if (next) expect(Math.hypot(next.at[0] - now.at[0], next.at[1] - now.at[1], next.at[2] - now.at[2]), `step at ${f}`).toBeLessThan(60)
    }
    expect(bossPlaceAt(SWIPE.cut[0]).heading).toBeCloseTo(0, 3)
  })

  it('is drawn where it is told, the leg clear of the helm, the arrow never in it', () => {
    const want = [SWIPE.wound, SWIPE.cut[0], SWIPE.cut[0] + 1, SWIPE.cut[0] + 2, SWIPE.cut[1], SWIPE.cut[1] + 2, SWIPE.past]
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
      const foot = at(`foot.${SWIPE.leg}`), told = swipeAt(fr)!.at
      expect(Math.hypot(foot[0] - told[0], foot[1] - told[1], foot[2] - told[2]), `frame ${fr}: foot ${foot.map((v) => v.toFixed(0))}, told ${told.map((v) => v.toFixed(0))}`).toBeLessThan(12)
      const hip = at(`thigh.${SWIPE.leg}`), knee = at(`shin.${SWIPE.leg}`)
      const L = leanAt(fr), c = Math.cos(L.heading), s = Math.sin(L.heading)
      for (const [a, b] of [[hip, knee], [knee, foot]] as const) for (let t = 0; t <= 1; t += 0.05) {
        const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
        const dx = q[0]! - L.x, dy = q[1]! - L.y, ahead = dx * c + dy * s, left = dx * s - dy * c
        const inHelm = ahead > BODY.helm[0] * K && ahead < BODY.helm[1] * K + 26 && Math.abs(left) < BODY.helm[3] * K && q[2]! > (BODY.helm[4] + BODY.risen) * K
        expect(inHelm, `frame ${fr}: the leg at ${ahead.toFixed(0)} ahead, ${left.toFixed(0)} left, ${q[2]!.toFixed(0)} up is in the helm`).toBe(false)
      }
      const he = fightPlaceAt(fr)
      if (he) expect(Math.hypot(he[0] - foot[0], he[1] - foot[1], he[2] - foot[2]), `frame ${fr}: arrow at ${he.map((v) => v.toFixed(0))}`).toBeGreaterThan(30)
      seen.add(fr)
    }
    setFilmFrame(null)
    expect(seen.size).toBe(want.length)
  })
})
