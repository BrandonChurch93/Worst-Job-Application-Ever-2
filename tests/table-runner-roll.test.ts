import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { CursorBody } from '../src/cursor/body'
import { pages } from '../src/pages'
import { RAILS } from '../src/pages/step3/pace'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

// Seconds after the last rail shot in which nothing holds the roll: the spiral takes the ball at film second 32.4 on this take.
const FREE = 0.19
const quiet = (): void => {}
const sealed = (): CursorBody => {
  const b = new CursorBody()
  b.reset(600, 500)
  b.seal(true)
  b.turn({ x: 0.3, y: -0.4, z: 0.86, back: 10 })
  return b
}
const ride = (b: CursorBody, seconds: number, each?: () => void): void => {
  for (let i = 0; i < Math.round(seconds * stepHz); i++) {
    b.step({ x: 600 + 3 * i, y: 500 - 2 * i }, quiet, false)
    if (each) each()
  }
}

describe('the cursor in the ball', () => {
  it('does not roll while no roll is asked for', () => {
    const b = sealed()
    let far = 0
    ride(b, 2, () => (far = Math.max(far, Math.abs(b.pose().spin))))
    expect(far).toBe(0)
  })

  it('rolls to the asked turn and comes back to zero when it is let go', () => {
    const b = sealed()
    b.aim(2.2)
    ride(b, 1)
    const p = b.pose()
    expect(p.spin + p.lean).toBeGreaterThan(1.9)
    expect(p.spin + p.lean).toBeLessThan(2.5)
    b.aim(null)
    ride(b, 2)
    expect(b.pose().spin).toBe(0)
  })

  it('takes a roll at once, and lets it go at once', () => {
    const b = sealed()
    ride(b, 0.5)
    b.aim(1.2)
    expect(Math.abs(b.pose().spin - 1.2)).toBeLessThan(0.4)
    ride(b, 0.5)
    b.aim(null)
    expect(b.pose().spin).toBe(0)
  })
})

describe('the cursor out of the ball', () => {
  it('is not moved by the asking itself', () => {
    const b = new CursorBody()
    b.reset(600, 500)
    ride(b, 0.5)
    const before = b.pose().spin
    b.aim(1.2)
    expect(b.pose().spin).toBe(before)
    ride(b, 1)
    b.aim(null)
    expect(Math.abs(b.pose().spin)).toBeGreaterThan(0.3)
  })
})

describe('the rail shot of the film', () => {
  it('turns the roll to the view on the first frame of the last rail shot and lets it go on the first frame after it, until the spiral takes the ball', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const rolls: [number, number][] = []
    while (stage.time < 32.5 && !stage.finished) {
      stage.advance(1)
      if (stage.time > 29.4) rolls.push([stage.time, stage.cursor.pose().spin])
    }
    const [from, till] = [31.8, RAILS.over.till]
    const first = rolls.findIndex(([t]) => t > from + 0.002)
    expect(first).toBeGreaterThan(1)
    expect(Math.abs(rolls[first]![1] - rolls[first - 1]![1])).toBeGreaterThan(5 * Math.abs(rolls[first - 1]![1] - rolls[first - 2]![1]))
    const last = rolls.findIndex(([t]) => t > till + 0.002)
    expect(rolls[last]![1]).toBe(0)
    const inShot = rolls.filter(([t]) => t > from + 0.002 && t <= till + 0.002)
    expect(inShot.length).toBeGreaterThanOrEqual(24 * 4)
    expect(inShot.every(([, r]) => r !== 0)).toBe(true)
    const free = rolls.filter(([t]) => t > till + 0.002 && t <= till + FREE)
    expect(free.length).toBeGreaterThan(40)
    expect(free.every(([, r]) => r === 0)).toBe(true)
  })
})
