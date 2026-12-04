import { describe, expect, it } from 'vitest'
import { CUE, SCENE } from '../src/boss/film/cues'
import { arrowAt } from '../src/boss/film/path'
import { CATCH, LEFT, THROW3, makeScript } from '../src/pages/step4/script'
import type { Step4Layout } from '../src/pages/step4/layout'

const script = makeScript({ checkbox: { cx: 700, cy: 400 } } as Step4Layout)
const at = (frame: number): number => (frame - SCENE.first) / SCENE.fps
const BOSS = { x: 960, y: 650 }
const place = (p: { x: number; y: number }): { x: number; y: number } => ({ x: p.x, y: p.y })
const told = (frame: number): { x: number; y: number } => place(script.directed(at(frame)))
const turn = (p: { x: number; y: number }): number => ((Math.atan2(p.y - BOSS.y, p.x - BOSS.x) * 180) / Math.PI + 360) % 360

describe('the director\'s path of the arrow in the film', () => {
  it('is, as the script tells it, the script\'s own path up to the forming of the boss and again from the second round\'s first stand, but for the first dash, which passes below the boss and not behind it', () => {
    for (let f = SCENE.first; f < CUE.FORMED; f += 7) expect(script.directed(at(f))).toEqual(script.pointer(at(f)))
    for (let f = CUE.SPEAR; f <= SCENE.last; f += 7) if ((f < 8938 || f > 8958) && (f < 9044 || f > 9277)) expect(place(script.directed(at(f)))).toEqual(place(script.pointer(at(f))))
    for (let f = 8938; f <= 8958; f++) expect(told(f).y).toBeGreaterThanOrEqual(script.pointer(at(f)).y)
    expect(told(8948).y).toBeGreaterThan(BOSS.y + 100)
  })

  it('has the arrow on the right of the boss for the strafe and behind the last pillar on the right before the sweep', () => {
    for (let f = 7975; f <= CUE.SWEEP; f++) expect(arrowAt(f)!.x).toBeGreaterThan(1380)
    expect(arrowAt(CUE.SWEEP)!.x).toBeGreaterThan(1802)
  })

  it('runs clockwise round the boss through the sweep and is at the place of the catch 12 frames before HIT1', () => {
    let was = turn(arrowAt(CUE.SWEEP + 1)!)
    for (let f = CUE.SWEEP + 2; f <= CUE.HIT1 - 12; f++) {
      const now = turn(arrowAt(f)!)
      expect(now).toBeGreaterThan(was)
      was = now
    }
    expect(arrowAt(CUE.HIT1 - 12)).toEqual({ x: CATCH.x, y: CATCH.y })
  })

  it('stands at the place of the power-up from the frame the acting track lets go to the end of the power-up, with no jump', () => {
    for (let f = CUE.TURN + 24; f <= CUE.POWERUP + 60; f++) expect(arrowAt(f)).toEqual({ x: LEFT.x, y: LEFT.y })
    for (let f = CUE.FORMED + 1; f < CUE.ROUND2; f++) {
      const a = arrowAt(f - 1)!
      const b = arrowAt(f)!
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(60)
    }
    expect(arrowAt(CUE.FORMED - 1)).toBeNull()
  })

  it('is told by the script to stand where the third hit takes the arrow from 6 frames before HIT3 and at the foot of the fifth pillar from the strike to the frame it is given back', () => {
    for (let f = CUE.HIT3 - 6; f <= CUE.HIT3; f++) expect(told(f)).toEqual({ ...THROW3.from })
    for (let f = CUE.HIT3 + 18; f <= 9188; f++) expect(told(f)).toEqual({ ...THROW3.foot })
  })
})
