import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import { ballAt, frameOf, take, trackAt } from '../src/scenes/pinball/kit/path'

const quarter = 90
const post = take.legs.find((l) => l.st === 'door')!.c!
const offWing = (n: number): number => {
  const b = ballAt(n)
  const him = (Math.atan2(b.y - post[1]!, b.x - post[0]!) * 180) / Math.PI
  const wing = plan.doorWingAt.v + (trackAt('door', n) * 180) / Math.PI
  return (((him - wing) % quarter) + quarter) % quarter
}

describe('the pinball take, his seat in the revolving door', () => {
  it('seats him midway between two wings from the seat taken to the throw', () => {
    for (let n = frameOf('doorStrike') + plan.doorSeat.v; n < frameOf('doorThrow'); n++) expect(Math.abs(offWing(n) - quarter / 2)).toBeLessThan(0.01)
  })

  it('lets no wing pass through his middle while the door takes its seat', () => {
    let was = 0
    for (let n = frameOf('doorStrike'); n <= frameOf('doorStrike') + plan.doorSeat.v; n++) {
      const off = offWing(n)
      expect(off).toBeGreaterThan(was)
      expect(off).toBeLessThan(quarter / 2 + 0.01)
      was = off
    }
  })

  it('never turns the door backward nor slower than before, from the strike to the throw', () => {
    let was = 0
    for (let n = frameOf('doorStrike'); n < frameOf('doorThrow') - 1; n++) {
      const turned = trackAt('door', n + 1) - trackAt('door', n)
      expect(turned).toBeGreaterThanOrEqual(was - 1e-6)
      was = turned
    }
  })
})
