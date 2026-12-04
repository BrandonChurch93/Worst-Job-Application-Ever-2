import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import type { CameraPose } from '../src/stage/types'
import { FRAME, frameLag, ringShape } from '../src/pages/step3/show'
import { BALL } from '../src/table/layout'
import { FX, overBall, thinAt } from '../src/table/real/lights/fx'
import { raised, SHOW } from '../src/table/real/lights/show'
import { HELD } from '../src/table/show'

const cam: CameraPose = { eye: [300, -700, 900], target: [120, -40, 60], fov: 32 }
const still = [10.2, 10, 0, 0, 11, 6]

describe('order P1-4: the ring of the held instant is drawn once for a film frame', () => {
  it('holds its age through the steps of one frame and moves on at the next', () => {
    const per = stepHz / config.film.fps
    const ages: number[] = []
    for (let n = 0; n < 3 * per; n++) {
      const page = 20 + (n - FRAME.behind) / stepHz
      ages.push(ringShape(still, 10.05 + n / stepHz, 40, cam, frameLag(page))!.v![0]!)
    }
    for (let f = 0; f < 3; f++) for (let i = 1; i < per; i++) expect(ages[f * per + i]).toBeCloseTo(ages[f * per]!, 9)
    expect(ages[per]! - ages[0]!).toBeCloseTo(1 / config.film.fps / HELD.seconds, 6)
  })

  it('is not born before the ball stands and is gone after its seconds', () => {
    expect(ringShape(still, 9.99, 40, cam)).toBeNull()
    expect(ringShape(still, 10 + HELD.seconds + 1 / stepHz, 40, cam)).toBeNull()
    expect(ringShape(still, 10.001, 40, cam, 0.01)!.v![0]).toBe(0)
  })
})

describe('order P1-4: a coin leaves the ball softly', () => {
  it('shrinks from whole to nothing between the two numbers, with no jump', () => {
    const eye = new THREE.Vector3(0, 0, 2000)
    const ball = new THREE.Vector3(0, 0, 0)
    const at = (gap: number): number => overBall(new THREE.Vector3(gap * BALL, 0, 0), 0, eye, ball)
    expect(at(FX.coinOff[0]! - 0.05)).toBe(0)
    expect(at(FX.coinOff[1]! + 0.05)).toBe(1)
    let last = at(FX.coinOff[0]!)
    for (let g = FX.coinOff[0]!; g <= FX.coinOff[1]!; g += 0.01) {
      const k = at(g)
      expect(k).toBeGreaterThanOrEqual(last - 1e-9)
      expect(k - last).toBeLessThan(0.05)
      last = k
    }
    expect(overBall(new THREE.Vector3(0, 0, -(FX.coinBehind[1]! + 0.1) * BALL), 0, eye, ball)).toBe(1)
  })
})

describe('order of 01:16Z: the thin band fades into its halo as the ball gains speed', () => {
  it('is whole on a standing ball, gone from the speed named on, and has no jump between', () => {
    expect(thinAt(0)).toBe(1)
    expect(thinAt(FX.rimFast)).toBe(0)
    expect(thinAt(FX.rimFast * 2)).toBe(0)
    for (let v = 0; v < FX.rimFast; v += 0.5) expect(thinAt(v) - thinAt(v + 0.5)).toBeCloseTo(0.5 / FX.rimFast, 9)
  })
})

describe('ruling of 00:20Z: a ring of light round the ball is hidden by what stands in front and not cut by the floor', () => {
  it('leaves a point over the foot where it is and lifts a lower one to the height named', () => {
    const foot = BALL / 2 - SHOW.foot * BALL
    const tall = 900
    expect(raised(0, foot, tall)).toBe(0)
    expect(raised(-foot, foot, tall)).toBe(0)
    const over = -BALL
    const t = raised(over, foot, tall)
    expect(t).toBeGreaterThan(0)
    expect(t).toBeLessThanOrEqual(SHOW.pull)
    expect(over + t * (tall - foot - over)).toBeCloseTo(-foot, 6)
  })
})
