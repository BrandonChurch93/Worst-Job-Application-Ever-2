import { afterEach, describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { driftOff, hatchSteam, offCap, OFF_CAP, pushOff } from '../src/boss/look1/fx'
import { GONE, SIZE, WORDS_FILM } from '../src/boss/look1/pose'
import { viewNow } from '../src/boss/viewof'
import { bossTransform, wispShare } from '../src/boss/real/transform'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'

const BX = 0, BY = 540 - 650

describe('no smoke of the boss on the Submit button or on the words, from the end of the beam on, in the film only', () => {
  afterEach(() => { setFilmFrame(null) })

  it('knows the box of the button and the box of the words with their margin', () => {
    const [x0, x1, y0, y1] = WORDS_FILM.box
    expect(offCap(BX, BY, 1, BX, BY)).toBe(true)
    expect(offCap(BX + SIZE.button.w / 2 + 9, BY, 10, BX, BY)).toBe(true)
    expect(offCap(BX + SIZE.button.w / 2 + 11, BY, 10, BX, BY)).toBe(false)
    expect(offCap(x0 - 960 - WORDS_FILM.off - 9, 540 - y0, 10, BX, BY)).toBe(true)
    expect(offCap(x1 - 960 + WORDS_FILM.off + 11, 540 - y1, 10, BX, BY)).toBe(false)
    expect(offCap(700, -400, 40, BX, BY)).toBe(false)
  })

  it('sends the smoke of a piece beside the button away from it, and leaves a far piece its own drift', () => {
    expect(driftOff(BX + 900, BY - 300, BX, BY)).toEqual([5, OFF_CAP.pace])
    const south = driftOff(BX, BY - 60, BX, BY)
    expect(south[1]).toBeLessThan(-0.9 * OFF_CAP.pace)
    const east = driftOff(BX + 110, BY, BX, BY)
    expect(east[0]).toBeGreaterThan(0.9 * OFF_CAP.pace)
    expect(Math.abs(east[1])).toBeLessThan(0.2 * OFF_CAP.pace)
    const under = driftOff(0, 540 - WORDS_FILM.box[3] - 50, BX, BY)
    expect(under[1]).toBeLessThan(0)
  })

  it('pushes a burn on the ground off both boxes and makes it smaller, and leaves a far burn as it is', () => {
    expect(pushOff(700, -400, 200, 136, BX, BY)).toEqual([700, -400, 1])
    const [x, y, k] = pushOff(1098 - 960, 540 - 433, 210, 88, BX, BY)
    expect(k).toBeCloseTo(OFF_CAP.small, 6)
    expect(y).toBeCloseTo(540 - 433, 6)
    expect(x - (WORDS_FILM.box[1] - 960 + WORDS_FILM.off)).toBeCloseTo(210 * k * OFF_CAP.reach, 6)
    expect(offCap(x, y, 0.4 * 210 * k, BX, BY)).toBe(false)
    const [x2, y2, k2] = pushOff(BX + 20, BY - SIZE.button.h / 2 - 10, 100, 60, BX, BY)
    expect(k2).toBeLessThan(1)
    expect(x2).toBeCloseTo(BX + 20, 6)
    expect(offCap(x2, y2, 0.4 * 100 * k2, BX, BY)).toBe(false)
  })

  it('ends the steam of the hatches with the hull in the film, and leaves the live site its steam', () => {
    expect(hatchSteam(0, true)).toBe(1)
    expect(hatchSteam(GONE.hull[0], true)).toBe(1)
    expect(hatchSteam(GONE.hull[1], true)).toBe(0)
    expect(hatchSteam(1, true)).toBe(0)
    expect(hatchSteam(1, false)).toBe(1)
  })

  it('ends the two ribbons of smoke over the lying hull with the hull in the film, and leaves the live site its ribbons', () => {
    expect(wispShare(0, true)).toBe(1)
    expect(wispShare(GONE.hull[0], true)).toBe(1)
    expect(wispShare(GONE.hull[1], true)).toBe(0)
    expect(wispShare(1, true)).toBe(0)
    expect(wispShare(1, false)).toBe(1)
    const shape = { id: 'smoke-0', part: 'boss-transform', kind: 'box', role: 'bossSmoke', x: 0, y: 0, w: 8, h: 8, z0: 20, z1: 28, tone: 'light', v: [1, 0] } as never
    const wisp = bossTransform.make(shape, {} as never)
    const shown = (): number => { let k = -1; wisp.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) k = m.opacity }); return k }
    const want = [CUE.FIRE, CUE.GONE, 10106, 10166, 10250, CUE.PRESS - 1]
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const seen = new Set<number>()
    for (let step = 0; stage.page.id === 'step4' && seen.size < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || seen.has(fr)) continue
      stage.frameAt(stage.time)
      seen.add(fr)
      bossTransform.pose?.(wisp, shape, {} as never)
      expect(shown(), `frame ${fr}`).toBe(fr < CUE.GONE ? 1 : 0)
    }
    expect(seen.size).toBe(want.length)
    setFilmFrame(null)
    bossTransform.pose?.(wisp, shape, {} as never)
    expect(shown()).toBe(1)
  })

  it('draws no puff, no shade of a puff and no burn in either box from half a second after he is gone', () => {
    const want = [CUE.GONE + 30, CUE.GONE + 60, 10166, 10250, 10310, CUE.PRESS - 1]
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const seen = new Set<number>()
    const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), c = new THREE.Color()
    let puffs = 0
    for (let step = 0; stage.page.id === 'step4' && seen.size < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || seen.has(fr)) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      seen.add(fr)
      boss.object.updateMatrixWorld(true)
      boss.object.traverse((o) => {
        const im = o as THREE.InstancedMesh
        if (!im.isInstancedMesh || (im.renderOrder !== 40 && im.renderOrder !== 39)) return
        for (let i = 0; i < im.count; i++) {
          im.getMatrixAt(i, m4)
          m4.premultiply(im.matrixWorld).decompose(v, q, s)
          im.getColorAt(i, c)
          puffs++
          expect(offCap(v.x, v.y, 0.4 * Math.max(s.x, s.y), BX, BY), `frame ${fr} order ${im.renderOrder} at page ${(v.x + 960).toFixed(0)}, ${(540 - v.y).toFixed(0)} size ${s.x.toFixed(0)}`).toBe(false)
        }
      })
    }
    expect(seen.size).toBe(want.length)
    expect(puffs).toBeGreaterThan(20)
  })
})
