import { describe, expect, it } from 'vitest'
import before from '../src/scenes/pinball/take-sill-backhand.json'
import backhand from '../src/scenes/pinball/take-turns-backhand.json'
import bout from '../src/scenes/pinball/take-turns-bout.json'
import save from '../src/scenes/pinball/take-turns-save.json'
import planBefore from '../src/scenes/pinball/take-plan-sill.json'
import plan from '../src/scenes/pinball/take-plan-turns.json'
import { curve, type Piece } from '../src/scenes/pinball/kit/path'

// his radius in balls
const R = 0.5
// samples along each carry and each piece of the door's track
const SAMPLES = 12
// radians within which the wing stands where the plan puts it: the take writes its numbers to a millionth
const WING = 2e-4
// seconds within which a frame's moment counts as a blow's own
const WRITTEN = 2e-6
// most frames the names after the Office's triple kick may come later than in the lay before
const LATER = 2

type Leg = { t: number; k: string; st: string; r?: number; th?: Piece[] }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Take = { frames: Record<string, number>; fps: number; clock: Span[]; legs: Leg[]; names: { name: string; n: number; t: number; kind: string }[]; tracks: Record<string, Piece[]> }
const takes: [string, Take, number][] = [['backhand', backhand as unknown as Take, 2], ['bout', bout as unknown as Take, 6], ['save', save as unknown as Take, 8]]
const quarter = Math.PI / 2
const timeAt = (take: Take, n: number): number => {
  let c = take.clock[0]!
  for (const x of take.clock) if (x.n <= n) c = x
  return c.t + (c.r1 * (n - c.n)) / take.fps
}
const named = (take: Take, name: string) => take.names.find((x) => x.name === name)!
const carries = (take: Take) => {
  const from = timeAt(take, take.frames.s05!)
  return take.legs.map((l, i) => ({ l, end: take.legs[i + 1]?.t ?? l.t })).filter((x) => x.l.k === 'carry' && x.l.st === 'door' && x.l.t > from)
}

describe('the pinball take, the lay of the door\'s turns', () => {
  it('adds one switch and one zero stop to the lay of the hammer\'s bounce and changes nothing else', () => {
    const a = planBefore as Record<string, { v: unknown }>
    const b = plan as Record<string, { v: unknown }>
    expect(Object.keys(b).filter((k) => !(k in a))).toEqual(['doorFollow'])
    expect(Object.keys(a).filter((k) => JSON.stringify(a[k]!.v) !== JSON.stringify(b[k]!.v))).toEqual(['stops'])
    const { tripleKick, ...rest } = plan.stops.v
    expect(tripleKick).toBe(0)
    expect(rest).toEqual(planBefore.stops.v)
  })

  it('sets the Office\'s triple kick on a film picture and moves the names after it by two frames at most, every later hard touch still on an even frame', () => {
    const e = named(backhand as unknown as Take, 'tripleKick')
    expect(e.n % 2).toBe(0)
    expect(Math.abs(timeAt(backhand as unknown as Take, e.n) - e.t)).toBeLessThan(WRITTEN)
    const at = backhand.frames as Record<string, number>
    let lag = 0
    for (const x of before.names) {
      const d = at[x.name]! - x.n
      expect(d, x.name).toBeGreaterThanOrEqual(lag)
      expect(d, x.name).toBeLessThanOrEqual(LATER)
      lag = d
    }
    expect(at.gapBatted).toBe(before.frames.gapBatted)
    expect(at.streetLand! - before.frames.streetLand).toBe(LATER)
    for (const name of Object.keys(plan.stops.v)) {
      if ((plan.stopsFree.v as string[]).includes(name)) continue
      const x = named(backhand as unknown as Take, name)
      expect(x.n % 2, name).toBe(0)
      expect(Math.abs(timeAt(backhand as unknown as Take, x.n) - x.t), name).toBeLessThan(WRITTEN)
    }
    for (const [, take] of takes) expect(take.frames.out! % 2).toBe(0)
  })

  it.each(takes)('keeps a wing of the door behind his middle through every carry of span 5, with the %s', (_, take, count) => {
    const list = carries(take)
    expect(list.length).toBe(count)
    const door = take.tracks.door!
    for (const { l, end } of list) {
      const behind = Math.asin(R / l.r!) + (plan.doorWingAt.v * Math.PI) / 180
      for (let j = 0; j <= SAMPLES; j++) {
        const t = l.t + ((end - l.t) * j) / SAMPLES
        const off = curve(door, t)[0] - curve(l.th!, t)[0] + behind
        expect(Math.abs(off - quarter * Math.round(off / quarter))).toBeLessThan(WING)
      }
    }
  })

  it.each(takes)('turns the door on in one sense from s05 to the end and breaks its track nowhere, with the %s', (_, take) => {
    const from = timeAt(take, take.frames.s05!)
    const door = take.tracks.door!.filter((p) => p.t >= from - WRITTEN)
    door.forEach((p, i) => {
      const end = door[i + 1]?.t ?? p.t + 1
      for (let j = 0; j <= SAMPLES; j++) expect(curve(door, p.t + ((end - p.t) * j) / SAMPLES - (j === SAMPLES ? 1e-9 : 0))[1]).toBeGreaterThanOrEqual(-1e-6)
      if (i > 0) {
        expect(Math.abs(curve(door, p.t - 1e-9)[0] - curve(door, p.t)[0])).toBeLessThan(WING)
        expect(Math.abs(curve(door, p.t - 1e-9)[1] - curve(door, p.t)[1])).toBeLessThan(1e-3)
      }
    })
  })

  it('swings the Corporate flipper of the save by the span\'s own track and leaves it at rest in the other takes', () => {
    const rest = (bout.tracks as unknown as Record<string, Piece[]>)['flipper.1']!
    expect(rest.length).toBe(1)
    const track = (save.tracks as unknown as Record<string, Piece[]>)['flipper.1']!
    expect(track.length).toBeGreaterThan(1)
    const s = save as unknown as Take
    expect(curve(track, named(s, 'flipperWake').t - 1e-6)[0]).toBe(rest[0]!.a[0])
    for (const name of ['saveBat.1', 'saveBat.2']) expect(curve(track, named(s, name).t)[0]).toBeLessThan(rest[0]!.a[0]!)
    expect(curve(track, timeAt(s, s.frames.out!))[0]).toBe(rest[0]!.a[0])
    expect(s.frames.doorSling).toBeUndefined()
    expect((bout.frames as Record<string, number>).doorSling).toBeTypeOf('number')
  })
})
