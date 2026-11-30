import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { BREAKS } from '../src/boss/look1/pose'
import { DOWN, UNIT_SECONDS } from '../src/pages/step4/script'
import { CAMERA, SHOUT, SHOUT_RULE, shoutOf } from '../src/boss/tune'

// The blast's end is a number of its own: no camera time moves it, so the five breaks, the boss gone and the scene's length stay where they were laid.

const root = process.cwd()
const text = (...p: string[]): string => readFileSync(path.join(root, ...p), 'utf8')
const FPS = 60
const BLAST = SHOUT.gone - SHOUT.fire

describe('the end of the blast', () => {
  it('is a number of its own with the value it had, and the shout does not read the camera', () => {
    expect(SHOUT_RULE.least).toBe(3.43)
    const tune = text('src', 'boss', 'tune.ts')
    const body = tune.slice(tune.indexOf('export function shoutOf'), tune.indexOf('let marks: ShoutMarks'))
    expect(body.length).toBeGreaterThan(200)
    expect(body).not.toContain('CAMERA.rise')
    expect(body).not.toContain('CAMERA.hold')
    expect(body).not.toContain('CAMERA.turn')
    expect(shoutOf({ starts: [0, 0.6, 4.2], seconds: 5.5 }).gone).toBeCloseTo(4.2 + 3.43, 6)
    expect(CAMERA.rise.length).toBe(2)
  })

  it('leaves the fire, the end of the blast and the scene as long as they were', () => {
    expect(SHOUT.fire).toBe(2.85)
    expect(SHOUT.gone).toBe(6.315)
    expect(BLAST).toBeCloseTo(3.465, 9)
    expect(BREAKS).toEqual([0.46, 0.56, 0.66, 0.76, 0.86])
    expect(DOWN).toBe(38.81)
    expect(UNIT_SECONDS).toBe(52.7)
  })

  it('leaves the five breaks and the boss gone on their film frames', () => {
    const list = JSON.parse(text('cut', 'CUTLIST.json')) as { frameCount: number; seconds: number; events: { name: string; frame: number }[] }
    const at = (name: string): number => list.events.find((e) => e.name === name)!.frame
    const fire = at('finish-fire')
    const breaks = BREAKS.map((_, n) => at(`finish-break-${n + 1}`))
    expect(fire).toBe(9837)
    expect(breaks).toEqual([9936, 9957, 9977, 9997, 10017])
    expect(at('boss-gone')).toBe(10045)
    expect(list.frameCount).toBe(11331)
    expect(list.seconds).toBe(188.85)
    expect(at('boss-gone') - fire).toBe(Math.ceil(BLAST * FPS - 1e-6))
    const fits: number[] = []
    for (let i = 0; i <= 300; i++) {
      const lag = i / 1000
      if (BREAKS.every((b, n) => Math.ceil((lag + b * (BLAST - lag)) * FPS - 1e-6) === breaks[n]! - fire)) fits.push(lag)
    }
    expect(fits.length).toBeGreaterThan(0)
  })
})
