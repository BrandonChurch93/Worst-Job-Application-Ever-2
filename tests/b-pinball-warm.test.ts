import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { filmFlow, ScriptDriver, Stage } from '../src/stage/stage'
import type { DrawList, Shape } from '../src/stage/types'
import { WARM, warmEdge, warmOf } from '../src/table/real/ball/warm'

// UNIT: the scene. WAIT: the test's time (ms). FIRE: a fire written by the effects (strength, the way to it on the page, its colour).
const UNIT = 'pinball'
const WAIT = 120000
const FIRE = [0.5, 3, 4, 0, 1, 0.5, 0.15]
const shape = (v?: number[]): Shape => ({ id: WARM.id, part: 'table-lights', kind: 'box', x: 0, y: 0, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', ...(v ? { v } : {}) })

describe('the light of the ball\'s own fire on the clear ball', () => {
  it('draws nothing without the shape, at strength 0 or without a way to the fire', () => {
    expect(warmOf(undefined)).toBeNull()
    expect(warmOf(shape())).toBeNull()
    expect(warmOf(shape([0, ...FIRE.slice(1)]))).toBeNull()
    expect(warmOf(shape([-1, ...FIRE.slice(1)]))).toBeNull()
    expect(warmOf(shape([1, 0, 0, 0, 1, 0.5, 0.15]))).toBeNull()
    expect(warmEdge.trimStart().startsWith('if ( uWarm.w > 0.0 )')).toBe(true)
  })

  it('takes the way to the fire as a unit length with y up the page, and never more strength than the most', () => {
    const got = warmOf(shape(FIRE))!
    expect(got[0]).toBe(0.5)
    expect(got[1]).toBeCloseTo(0.6, 9)
    expect(got[2]).toBeCloseTo(-0.8, 9)
    expect(got[3]).toBe(0)
    expect(got.slice(4)).toEqual([1, 0.5, 0.15])
    expect(warmOf(shape([40, ...FIRE.slice(1)]))![0]).toBe(WARM.most)
    expect(WARM.most).toBeLessThanOrEqual(1)
  })

  it('is never written on the live site', () => {
    const per = stepHz / config.film.fps
    const frames = Math.floor(config.film.units.find((u) => u.id === UNIT)!.seconds * config.film.fps)
    const live = new Stage({ mode: 'live', flow: filmFlow(UNIT), pages, driver: new ScriptDriver() })
    let seen = 0
    let drawn = 0
    for (let i = 0; i < frames && !live.finished; i++) {
      live.advance(per)
      const list: DrawList = []
      live.page.draw(list)
      drawn += list.length
      if (list.some((s) => s.id === WARM.id)) seen++
    }
    expect(drawn).toBeGreaterThan(1000)
    expect(seen).toBe(0)
  }, WAIT)
})
