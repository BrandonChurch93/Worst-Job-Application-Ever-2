import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { pages } from '../src/pages'
import { filmOf } from '../src/pages/step3/clock'
import { nextLeg, rampSpeed, RICOCHET, throwTo } from '../src/pages/step3/ricochet'
import { FRENZY } from '../src/pages/step3/strikes'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { GRAVITY } from '../src/table/layout'
import { WAVE, waveAt, waveLevel } from '../src/table/show'

const speeds: number[][] = []
const states: Record<string, unknown[]> = { ricochet: [], round: [] }
const AT = [32, 36, 41]
const run = (path: 'ricochet' | 'round'): { name: string; step: number }[] => {
  const was = RICOCHET.path
  RICOCHET.path = path
  const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  let last = [0, 0]
  while (!s.finished && s.time < 43) {
    s.advance(1)
    if (s.page.id !== 'step3') continue
    const p = s.page.save() as { s: unknown; m: { snap: string; balls: { x: number; y: number }[] } }
    const b = p.m.balls[0]
    if (path === 'ricochet' && b && s.time >= filmOf(FRENZY.from) && s.time < filmOf(FRENZY.to)) speeds.push([s.time, Math.hypot(b.x - last[0]!, b.y - last[1]!) * stepHz])
    if (b) last = [b.x, b.y]
    if (AT.some((t) => Math.abs(s.time - t) < 0.5 / stepHz)) states[path]!.push(JSON.parse(JSON.stringify({ s: p.s, m: { ...p.m, snap: '' }, cursor: s.cursor.save() })))
  }
  RICOCHET.path = was
  return s.events.map((e) => ({ name: e.name, step: e.step }))
}
const round = run('round')
const ricochet = run('ricochet')
const on = filmOf(FRENZY.from)
const off = filmOf(FRENZY.to)
const inFrenzy = (all: { name: string; step: number }[]): string[] => all.filter((e) => e.step / stepHz >= on && e.step / stepHz < off && e.name.startsWith('strike:')).map((e) => e.name.split(':')[1]!)

describe('order P1, item 7: the ball ricochets across the Office tier in the frenzy', () => {
  it('the switch is one word and the route is on', () => {
    expect(['ricochet', 'round']).toContain(RICOCHET.path)
    expect(RICOCHET.path).toBe('ricochet')
  })
  it('before the frenzy the film is the same on both paths', () => {
    expect(ricochet.filter((e) => e.step / stepHz < on)).toEqual(round.filter((e) => e.step / stepHz < on))
  })
  it('every event from the end of the frenzy on stays on its step', () => {
    const tail = (all: { name: string; step: number }[]) => all.filter((e) => e.step >= all.find((x) => x.name === 'frenzy-off')!.step)
    expect(tail(round).length).toBeGreaterThan(100)
    expect(tail(ricochet)).toEqual(tail(round))
  })
  it('the old path knocks two things about and the new one all three cups and both slingshots, with no fewer strikes than before', () => {
    expect(new Set(inFrenzy(round).filter((id) => id !== 'office.rail')).size).toBe(2)
    expect([...new Set(inFrenzy(ricochet))].sort()).toEqual(['office.bumper.1', 'office.bumper.2', 'office.bumper.3', 'office.rail', 'office.sling.left', 'office.sling.right'])
    expect(inFrenzy(ricochet).length).toBeGreaterThanOrEqual(31)
    expect(inFrenzy(ricochet).length).toBeGreaterThanOrEqual(inFrenzy(round).length)
  })
  it('rattles among the cups: ten strikes or more inside 0.8 s, on each side of the low cup', () => {
    const cups = ricochet.filter((e) => e.step / stepHz >= on && e.step / stepHz < off && e.name.startsWith('strike:office.bumper.')).map((e) => e.step / stepHz)
    const most = (from: number, to: number): number => Math.max(...cups.map((t) => cups.filter((u) => u >= t && u < t + 0.8 && u >= from && u < to).length))
    const half = ricochet.find((e) => e.name === 'strike:office.sling.right:3' && e.step / stepHz > on + 0.5)!.step / stepHz
    expect(most(on, half)).toBeGreaterThanOrEqual(10)
    expect(most(half, off)).toBeGreaterThanOrEqual(10)
  })
  it('stands still for four film frames on the strike that sends it across, once, and the old path never', () => {
    const held = ricochet.filter((e) => e.name === 'frenzy-hold')
    expect(held.length).toBe(1)
    expect(round.some((e) => e.name === 'frenzy-hold')).toBe(false)
    const at = held[0]!.step / stepHz
    const still = speeds.filter((x) => x[0]! > at + 1.5 / stepHz && x[0]! < at + RICOCHET.held.seconds - 1.5 / stepHz)
    expect(still.length).toBeGreaterThanOrEqual(Math.round(RICOCHET.held.seconds * stepHz) - 4)
    expect(Math.max(...still.map((x) => x[1]!))).toBe(0)
    expect(Math.round(RICOCHET.held.seconds * 60)).toBe(4)
    expect(speeds.filter((x) => x[0]! > at + RICOCHET.held.seconds + 2 / stepHz && x[0]! < at + RICOCHET.held.seconds + 0.05).every((x) => x[1]! > 30)).toBe(true)
  })
  it('crosses the tier from one slingshot to the other at least six times, and the old path never', () => {
    const crossings = (all: string[]): number => all.filter((id) => id.startsWith('office.sling')).filter((id, i, a) => i > 0 && a[i - 1] !== id).length
    expect(crossings(inFrenzy(round))).toBe(0)
    expect(crossings(inFrenzy(ricochet))).toBeGreaterThanOrEqual(6)
  })
  it('is never faster than the arrow can stay on the middle of the ball, and faster at the end than at the start', () => {
    const early = speeds.filter((x) => x[0]! >= on && x[0]! < on + 0.4).map((x) => x[1]!)
    const late = speeds.filter((x) => x[0]! >= off - 0.5 && x[0]! < off - 0.1).map((x) => x[1]!)
    expect(Math.max(...speeds.map((x) => x[1]!))).toBeLessThan(42)
    const mid = (all: number[]): number => [...all].sort((x, y) => x - y)[Math.floor(all.length / 2)]!
    expect(mid(late)).toBeGreaterThan(mid(early) + 4)
  })
  it('from 32 s on the page, the machine and the arrow are in the very state the old path leaves them in', () => {
    expect(states.ricochet).toEqual(states.round)
  })
  it('the cubicles are left as the old path leaves them', () => {
    expect(inFrenzy(ricochet).some((id) => id.startsWith('office.cubicles'))).toBe(false)
  })
})

describe('the route', () => {
  const home = [2.45, 6.86]
  it('takes the next place when the ball has struck at the one it was sent to, and after too many strikes elsewhere', () => {
    const a = RICOCHET.route[0]!
    expect(nextLeg(0, 0, a[0]! + 0.2, a[1]!, 2, home).leg).toBe(1)
    expect(nextLeg(0, 0, a[0]! + 3, a[1]!, 2, home)).toMatchObject({ leg: 0, tries: 1 })
    expect(nextLeg(0, RICOCHET.tries, a[0]! + 3, a[1]!, 2, home)).toMatchObject({ leg: 1, tries: 0 })
  })
  it('flies the last leg home in exactly the seconds that are left', () => {
    const n = RICOCHET.route.length
    const last = RICOCHET.route[n - 1]!
    const leg = nextLeg(n - 1, 0, last[0]!, last[1]!, 0.1, home)
    expect(leg).toMatchObject({ leg: n, last: true, seconds: 0.1, to: home })
    const v = throwTo(last[0]!, last[1]!, home[0]!, home[1]!, 0.1)
    expect(last[0]! + v[0]! * 0.1).toBeCloseTo(home[0]!, 9)
    expect(last[1]! + v[1]! * 0.1 + 0.5 * GRAVITY * 0.01).toBeCloseTo(home[1]!, 9)
  })
  it('gets faster along the way and stays between its two speeds', () => {
    const speed = (leg: number, left: number): number => {
      const from = RICOCHET.route[leg - 1]!
      const l = nextLeg(leg - 1, 0, from[0]!, from[1]!, left, home)
      return (Math.hypot(l.to[0]! - from[0]!, l.to[1]! - from[1]!)) / l.seconds
    }
    expect(speed(1, 2.2)).toBeLessThan(speed(RICOCHET.route.length - 2, 0.25))
    expect(speed(1, 0.01)).toBe(RICOCHET.most)
    expect(speed(1, 99)).toBe(RICOCHET.least)
    const short = Math.hypot(RICOCHET.route[2]![0]! - RICOCHET.route[1]![0]!, RICOCHET.route[2]![1]! - RICOCHET.route[1]![1]!)
    expect(speed(2, 0.01)).toBeCloseTo(short / RICOCHET.beat, 9)
    expect(rampSpeed(0, 0, 1)).toBe(RICOCHET.speed[0])
    expect(rampSpeed(1, 0, 1)).toBe(RICOCHET.speed[1])
  })
  it('keeps clear of the cubicles and the inbox', () => {
    for (const p of RICOCHET.route) expect(RICOCHET.out.some((b) => p[0]! > b[0]! && p[1]! > b[1]! && p[0]! < b[2]! && p[1]! < b[3]!)).toBe(false)
  })
})

describe('order P1, items 1 and 3: a strike sends a wave through the lamps', () => {
  it('a lamp is dark before the front reaches it, lit under it and dark again behind it', () => {
    const far = 6
    const at = far / WAVE.speed
    expect(waveLevel(far, 0, 3)).toBe(0)
    expect(waveLevel(far, at, 3)).toBeGreaterThan(0.5)
    expect(waveLevel(far, at + (WAVE.band * 1.1) / WAVE.speed, 3)).toBe(0)
  })
  it('a soft strike reaches less far than a frenzy strike, and nothing is lit with no strike', () => {
    expect(waveLevel(WAVE.reach[1]! + 1, (WAVE.reach[1]! + 1) / WAVE.speed, 1)).toBe(0)
    expect(waveLevel(WAVE.reach[1]! + 1, (WAVE.reach[1]! + 1) / WAVE.speed, 3)).toBeGreaterThan(0)
    expect(waveAt([], 3, 3)).toBe(0)
  })
  it('of two strikes the brighter one counts', () => {
    const one = waveAt([0, 0, 0.1, 3], 3, 0)
    expect(waveAt([0, 0, 0.1, 3, 40, 40, 0.1, 3], 3, 0)).toBe(one)
    expect(one).toBeGreaterThan(0)
  })
})
