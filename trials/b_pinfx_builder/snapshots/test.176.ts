// The effects of the pinball scene hang on the scene's events by kind and id, never on a frame number, and they are in the film alone.
import { beforeAll, describe, expect, it } from 'vitest'
import { BALL, floorZ, table, tierAt } from '../src/table/layout'
import { TOWN, BLACKOUT, CALM, CUP, FIRE, STORM, TRACK, TRAIL, WARM, WORKS } from '../src/table/pinfx'
import { boltsOf, burning, burnsOf, BURNS, coilAt, cupsOf, CUPPED, darkAt, darksOf, DARKS, EVENTS, glassAt, lampsAt, marksOf, pinfxShapes, pinfxStep, stormOf, STORMED, townOf, TOWNS, wasAt, worksOf, type SceneEvent } from '../src/pages/step3/pinfx'
import type { Shape } from '../src/stage/types'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { prepare } from '../src/table/physics'

const ev = (second: number, kind: string, ball = 0, more: Partial<SceneEvent> = {}): SceneEvent => ({ frame: 0, second, kind, ball, ...more })

describe('the burning ball', () => {
  it('catches fire at the kick under the sign and at no other moment', () => {
    const kick = EVENTS.find((e) => e.kind === FIRE.light)!
    expect(kick).toBeDefined()
    expect(BURNS[0]![0]).toBe(0)
    expect(BURNS[0]![1]).toBe(kick.second)
    expect(burning(0, kick.second - 0.01).level).toBe(0)
    expect(burning(0, kick.second + FIRE.rise + 0.01).level).toBe(1)
    const end = EVENTS.find((e) => FIRE.out.includes(e.kind) && e.second > kick.second)!
    expect(burning(0, end.second - 0.01).level).toBe(1)
    expect(burning(0, end.second + FIRE.die + 0.01).level).toBe(0)
  })

  it('follows the events when they move: no frame number is read', () => {
    const moved = [ev(3, 'firehouse-kick'), ev(4, 'ball-launch', 2), ev(5, 'ball-gone', 2), ev(1, 'ball-launch', 1), ev(2, 'ball-gone', 1), ev(9, 'drain')]
    expect(burnsOf(moved)).toEqual([[0, 3, 9], [2, 4, 5]])
    expect(burnsOf([ev(1, 'drain')])).toEqual([])
  })

  it('leaves a mark only where a burning ball struck the floor of the table', () => {
    const moved = [ev(1, 'strike', 0, { id: 'a', x: 1, y: 30 }), ev(3, 'firehouse-kick'), ev(4, 'strike', 0, { id: 'b', x: 2, y: 31 }), ev(5, 'strike', 0, { id: 'street.highway', x: 2, y: 31 }), ev(6, 'strike', 1, { id: 'c', x: 2, y: 31 }), ev(9, 'drain')]
    expect(marksOf(moved, burnsOf(moved))).toEqual([[3, 4, 2, 31, 0]])
  })
})

describe('the join with the live site', () => {
  it('has nothing of the effects left when the scene leaves the table, so the film hands the page back as the live site has it', () => {
    const open = EVENTS.find((e) => e.kind === 'ball-open')!
    let track: number[] | undefined
    for (let step = Math.round((open.second - 0.5) * 240); step <= Math.round((open.second + 1) * 240); step++) track = pinfxStep(track, step / 240, [{ mode: 'plane', x: 3, y: 50, z: 0 }])
    for (const t of [open.second, open.second + 0.01, open.second + 1]) {
      const out: Shape[] = []
      pinfxShapes(out, track, t)
      expect(out).toEqual([])
    }
  })
})

describe('the way the balls went', () => {
  const ball = (x: number) => ({ mode: 'plane', x, y: 40, z: 0 })
  it('keeps one row a film frame, at most TRACK.points of them, as plain numbers', () => {
    let track: number[] | undefined
    for (let step = 0; step < 400; step++) track = pinfxStep(track, step / 240, [ball(step / 240), { mode: 'none', x: 0, y: 0, z: 0 }])
    expect(track!.length).toBe(2 + TRACK.points * 7)
    expect(track!.every((v) => Number.isFinite(v))).toBe(true)
    const at = wasAt(track!, 0, 399 / 240, 0.5)!
    expect(at[0] / BALL).toBeCloseTo(399 / 240 - 0.5, 3)
    expect(wasAt(track!, 1, 399 / 240, 0.1)).toBeNull()
    expect(wasAt(track!, 0, 399 / 240, 5)).toBeNull()
  })

  it('draws nothing without a track, so nothing on the live site, where the page never keeps one', () => {
    const out: Shape[] = []
    pinfxShapes(out, undefined, BURNS[0]![1] + 1)
    expect(out).toEqual([])
  })

  it('hands the fire the way the ball came, and stops the coins while it burns', () => {
    const t = BURNS[0]![1] + 1
    let track: number[] | undefined
    for (let step = Math.round((t - 1) * 240); step <= Math.round(t * 240); step++) track = pinfxStep(track, step / 240, [ball(step / 240)])
    const coin: Shape = { id: 'fx.7', part: 'table-lights', kind: 'box', x: 0, y: 0, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [0.2, 2, 1, 7, 0] }
    const early: Shape = { ...coin, id: 'fx.6', v: [5, 2, 1, 6, 0] }
    const out: Shape[] = [coin, early]
    pinfxShapes(out, track, t)
    const fire = out.find((s) => s.id === 'pinfx.fire.0')!
    expect(fire.v!.length).toBe(5 + TRACK.points * 3)
    expect(fire.v![0]).toBe(1)
    expect(fire.v![5 + 30 * 3]! / BALL).toBeCloseTo(t - 0.5, 2)
    expect(coin.v![2]).toBe(0)
    expect(early.v![2]).toBe(1)
  })

  it('tells the file that draws the ball with the arrow where its fire lies, only while that ball burns', () => {
    const at = (t: number): Shape | undefined => {
      let track: number[] | undefined
      for (let step = Math.round((t - 1) * 240); step <= Math.round(t * 240); step++) track = pinfxStep(track, step / 240, [ball(step / 240)])
      const out: Shape[] = []
      pinfxShapes(out, track, t)
      return out.find((s) => s.id === 'pinfx.warm')
    }
    expect(at(BURNS[0]![1] - 0.5)).toBeUndefined()
    const warm = at(BURNS[0]![1] + 1)!
    expect(warm.v!.length).toBe(11)
    expect(Math.abs(warm.v![7]! - 1)).toBeLessThanOrEqual(WARM.flick + 1e-9)
    // The colour of the fire's true light: the fire's own, and white on the coils of the garage.
    const coil = coilAt(BURNS[0]![1] + 1)
    expect(warm.v!.slice(8, 11)).toEqual(WARM.lamp.map((c, k) => c + (WARM.coil[k]! - c) * coil))
    const first = EVENTS.find((e) => e.kind === FIRE.coilFrom && e.ball === 0)!.second
    expect(coilAt(first - 0.1)).toBe(0)
    expect(at(first - 0.1)!.v!.slice(8, 11)).toEqual(WARM.lamp)
    expect(coilAt(first + 0.3)).toBe(1)
    expect(at(first + 0.3)!.v!.slice(8, 11)).toEqual(WARM.coil)
    expect(warm.v![0]).toBeGreaterThan(0)
    expect(warm.v![0]).toBeLessThanOrEqual(1)
    expect(Math.hypot(warm.v![1]!, warm.v![2]!, warm.v![3]!)).toBeCloseTo(1, 5)
    // The ball of this test rolls toward larger x: its fire lies behind it and above.
    expect(warm.v![1]).toBeLessThan(0)
    expect(warm.v![3]).toBeGreaterThan(0)
    expect(warm.v!.slice(4, 7)).toEqual(WARM.colour)
  })
})

describe('the beats of the plan', () => {
  it('puts the lamps out at the second fall and at every riot-blackout, and slams them back in a wave down the tier', () => {
    const moved = [ev(2, 'tier-fall'), ev(5, 'tier-fall'), ev(9, 'riot-blackout'), ev(12, 'riot-blackout')]
    const darks = darksOf(moved)
    expect(darks.map((d) => [d[0], d[1]])).toEqual([[5, 5 + BLACKOUT.spans[0]!.seconds], [9, 9 + BLACKOUT.spans[1]!.seconds], [12, 12 + BLACKOUT.spans[1]!.seconds]])
    expect(lampsAt(2.1, 0.5, darks)).toEqual([1, 0])
    expect(lampsAt(5.1, 0.5, darks)).toEqual([0, 0])
    expect(darkAt(5.1, darks)).toBe(1)
    const end = 5 + BLACKOUT.spans[0]!.seconds
    expect(lampsAt(end + 0.001, 0, darks)[0]).toBe(1)
    expect(lampsAt(end + 0.001, 0.99, darks)[0]).toBe(0)
    expect(lampsAt(end + BLACKOUT.wave + 0.001, 0.99, darks)[0]).toBe(1)
    expect(lampsAt(end + BLACKOUT.wave + BLACKOUT.back + 0.01, 0.99, darks)).toEqual([1, 0])
  })

  it('takes the lamps of the draw list down in a blackout and leaves the website level alone', () => {
    const d = DARKS[0]!
    expect(d).toBeDefined()
    const t = (d[0]! + d[1]!) / 2
    let track: number[] | undefined
    for (let step = Math.round((t - 0.2) * 240); step <= Math.round(t * 240); step++) track = pinfxStep(track, step / 240, [{ mode: 'plane', x: 3, y: 45, z: 0 }])
    const anchor: Shape = { id: 'whole.table-lights.street', part: 'table-lights', kind: 'anchor', x: 0, y: 0, w: 1920, h: 100, z0: 0, z1: 0, tone: 'dark', v: [1, 0.7, 0, 1, 0.35] }
    const lamp: Shape = { id: 'lamp.x', part: 'table-lights', kind: 'box', x: 0, y: 45 * BALL, w: 4, h: 4, z0: 0, z1: 0, tone: 'light', v: [1] }
    const out: Shape[] = [anchor, lamp]
    pinfxShapes(out, track, t)
    expect(anchor.v).toEqual([0, 0.7, 0, 0, 0])
    expect(lamp.v).toEqual([0])
    expect(out.find((s) => s.id === 'pinfx.dark')!.v).toEqual([1])
    expect(out.some((s) => s.id.startsWith('pinfx.sparks.'))).toBe(true)
    // The ball glows as a coal while the lamps are out: smoke and glow, no flame.
    const coal = out.find((s) => s.id === 'pinfx.fire.0')!
    expect(coal.v![0]).toBe(0)
    expect(coal.v![4]).toBeGreaterThan(0)
  })

  it('sets a building alight at the first strike of a burning ball on it, never before, and has every roof out before the scene leaves the table', () => {
    const moved = [ev(1, 'strike', 0, { id: 'street.firehouse.roof', x: 5, y: 39 }), ev(3, 'firehouse-kick'), ev(4, 'ball-launch', 2), ev(5, 'strike', 2, { id: 'street.garage', x: 15, y: 43 }), ev(6, 'strike', 0, { id: 'street.firehouse.roof', x: 5, y: 39 }), ev(7, 'strike', 0, { id: 'street.garage', x: 15, y: 43 }), ev(9, 'drain', 0, { x: 10, y: 49 }), ev(9.2, 'strike', 0, { id: 'street.police.roof', x: 15, y: 39 })]
    const town = townOf(moved, burnsOf(moved))
    expect(town.map((t) => t[0])).toEqual([6, 5])
    expect(town.every((t) => t[1]! > 9 && t[1]! < 9 + 0.5)).toBe(true)
    expect(townOf([ev(1, 'strike', 0, { id: 'street.garage', x: 15, y: 43 })], [])).toEqual([])
    // The rail carries no strikes after the kick: the burning ball passing through the garage's spiral sets it alight, a ball that does not burn does not.
    const rode = [ev(1, 'spiral'), ev(3, 'firehouse-kick'), ev(4, 'spiral'), ev(9, 'drain', 0, { x: 10, y: 49 })]
    expect(townOf(rode, burnsOf(rode)).map((t) => t[0])).toEqual([4])
    const open = EVENTS.find((e) => e.kind === 'ball-open')!
    for (const t of TOWNS) {
      expect(t[0]!).toBeGreaterThanOrEqual(BURNS[0]![1])
      expect(t[1]! + TOWN.die).toBeLessThan(open.second)
    }
  })

  it('keeps the glass of the ball with the arrow clear at the stand, hung on the save and on no frame number', () => {
    const saves = EVENTS.filter((e) => e.kind === CALM.at).map((e) => e.second)
    expect(saves.length).toBeGreaterThan(0)
    const [before, after, ease] = CALM.glass as [number, number, number]
    for (const c of saves) {
      // Whole from `before` film frames ahead of the save to `after` frames past it, nothing `ease` frames outside both ends.
      for (let f = -before; f <= after; f++) expect(glassAt(c + f / 60)).toBeCloseTo(1, 6)
      expect(glassAt(c - (before + ease / 2) / 60)).toBeCloseTo(0.5, 6)
      expect(glassAt(c + (after + ease / 2) / 60)).toBeCloseTo(0.5, 6)
      expect(glassAt(c - (before + ease) / 60 - 0.001)).toBe(0)
      expect(glassAt(c + (after + ease) / 60 + 0.001)).toBe(0)
    }
    // At most a quarter of anything is seen through the glass, and nowhere else in the scene is the glass kept clear.
    expect(CALM.through).toBeLessThanOrEqual(0.25)
    expect(glassAt(BURNS[0]![1] + 0.5)).toBe(0)
    // The page hands it over as the second number of the shape of the stand.
    const t = saves[0]! + 2 / 60
    let track: number[] | undefined
    for (let step = Math.round((t - 0.2) * 240); step <= Math.round(t * 240); step++) track = pinfxStep(track, step / 240, [{ mode: 'plane', x: step / 240, y: 40, z: 0 }])
    const out: Shape[] = []
    pinfxShapes(out, track, t)
    expect(out.find((s) => s.id === 'pinfx.calm')!.v![1]).toBe(1)
  })

  it('makes the flash of a steel ball that bursts short and small: full for two film frames at most, dead soon after, never wider than the cap', () => {
    expect(WORKS.burst[0]).toBeLessThanOrEqual(2)
    expect(WORKS.burst[0]! + WORKS.burst[1]!).toBeLessThanOrEqual(6)
    expect(WORKS.heart).toBeLessThan(WORKS.glow)
    // The white-hot heart is no wider in the picture than about the ball with the arrow at the stand (0.82 of half the frame's height across there).
    expect(WORKS.most8[0]).toBeLessThanOrEqual(0.82)
    expect(WORKS.heartColour.every((c, i) => c >= WORKS.glowColour[i]!)).toBe(true)
  })

  it('reads the storm, its bolts and the fireworks off the events', () => {
    const moved = [ev(2, 'inbox-take', 0, { x: 14, y: 30 }), ev(2.2, 'ball-launch', 1), ev(3, 'strike', 1, { id: 'office.bumper.2', x: 1, y: 1 }), ev(6, 'ball-gone', 1), ev(10, 'firehouse-kick'), ev(11, 'ball-launch', 2), ev(13, 'ball-gone', 2, { x: 4, y: 44 })]
    for (let i = 0; i < 25; i++) moved.push(ev(10.5 + i * 0.1, 'strike', 0, { id: 'street.top', x: 5, y: 44, tier: 2 }))
    moved.push(ev(20, 'drain'))
    const storm = stormOf(moved)!
    expect(storm).toEqual([2, 6, 14, 30])
    const bolts = boltsOf(moved, storm)
    expect(bolts.length).toBe(Math.ceil((6 - 2) / STORM.every) + 1)
    expect(bolts.every((b) => b[1] !== b[2] && b[0]! > 2 - STORM.every && b[0]! < 6 + STORM.every)).toBe(true)
    expect(bolts[bolts.length - 1]!.slice(0, 2)).toEqual([3, 1])
    const works = worksOf(moved, burnsOf(moved))
    // Over the roofs: none before the riot, and no more than `WORKS.most` in it however many strikes there are.
    expect(works.filter((w) => w[6] === 0).length).toBe(0)
    const riot = [...moved, ev(10.45, 'riot-blackout')]
    for (let i = 0; i < 10; i++) riot.push(ev(13.5 + i * 0.1, 'strike', 0, { id: 'street.top', x: 5, y: 44, tier: 2 }))
    const roofs = worksOf(riot, burnsOf(riot)).filter((w) => w[6] === 0)
    expect(roofs.length).toBe(Math.min(WORKS.most, Math.floor(35 / WORKS.tenth)))
    expect(roofs.every((w) => w[0]! >= 10.45)).toBe(true)
    expect(works.filter((w) => w[6] === 1).map((w) => [w[0], w[1], w[2]])).toEqual([[13, 4, 44]])
    expect(stormOf([ev(1, 'firehouse-kick'), ev(2, 'ball-launch', 1)])).toBeNull()
    expect(STORMED).not.toBeNull()
  })

  it('makes a cup answer every hit in the storm, away from the ball, and no bolt for every hit of a rattling ball', () => {
    const cups = table.bumpers.filter((b) => b.id.startsWith(STORM.cups))
    const cup = cups[1]!
    const moved = [ev(2, 'inbox-take', 0, { x: 14, y: 30 }), ev(2.2, 'ball-launch', 1), ev(1.5, 'strike', 0, { id: cup.id, x: cup.c[0] - 1.25, y: cup.c[1], hard: 3 }), ev(6, 'ball-gone', 1), ev(6.4, 'tier-fall'), ev(7, 'strike', 0, { id: cup.id, x: cup.c[0], y: cup.c[1] + 1.25 }), ev(10, 'firehouse-kick'), ev(20, 'drain')]
    // Five hits of one ball in a rattle, 0.03 s apart, and one on something that is no cup.
    for (let i = 0; i < 5; i++) moved.push(ev(3 + i * 0.03, 'strike', 0, { id: cup.id, x: cup.c[0], y: cup.c[1] - 1.25, hard: 3 }))
    moved.push(ev(3.5, 'strike', 0, { id: 'office.sling.right', x: 1, y: 1 }))
    moved.sort((p, q) => p.second - q.second)
    const storm = stormOf(moved)!
    const hits = cupsOf(moved, storm)
    // Every hit on a cup in the storm, none before it and none after the fall to the next tier.
    expect(hits.length).toBe(5)
    expect(hits.every((h) => h[0]! >= 3 && h[0]! < 3.2 && h[1] === 1 && h[4] === 3)).toBe(true)
    // The ball came from above the cup on the page, so the coffee goes down the page.
    expect(hits.every((h) => Math.abs(h[2]!) < 1e-9 && Math.abs(h[3]! - 1) < 1e-9)).toBe(true)
    const timed = Math.ceil((storm[1]! - storm[0]!) / STORM.every)
    expect(boltsOf(moved, storm).length).toBe(timed + Math.ceil((4 * 0.03 + 1e-9) / STORM.apart))
    expect(cupsOf(moved, null)).toEqual([])
    // On the film's own list: as many answers as there are strikes on the cups in the storm, read by kind and id.
    const until = EVENTS.find((e) => e.kind === CUP.until && e.second > STORMED![0]!)?.second ?? STORMED![1]!
    expect(CUPPED.length).toBe(EVENTS.filter((e) => e.kind === 'strike' && (e.id ?? '').startsWith(STORM.cups) && e.second >= STORMED![0]! && e.second <= until).length)
    expect(CUPPED.length).toBeGreaterThan(0)
    const out: Shape[] = []
    pinfxShapes(out, [0, 0, 0], CUPPED[0]![0]! + CUP.life / 2)
    expect(out.some((s) => s.id === `pinfx.cup.${CUPPED[0]![5]!}`)).toBe(true)
    // The shape carries the cup's hop (how high, how long up) so the coffee leaves the rim where the rim is.
    const shape = out.find((s) => s.id === `pinfx.cup.${CUPPED[0]![5]!}`)!
    expect(shape.v![6]).toBeGreaterThan(0)
    expect(shape.v![7]).toBeGreaterThan(0)
    const late: Shape[] = []
    pinfxShapes(late, [0, 0, 0], CUPPED[CUPPED.length - 1]![0]! + CUP.life + 0.01)
    expect(late.some((s) => s.id.startsWith('pinfx.cup.'))).toBe(false)
  })

  it('scorches a trail where a burning ball rolls on the floor, and keeps at most TRAIL.points of it', () => {
    const from = BURNS[0]![1]
    const roll = (z: number, seconds: number): number[] => {
      let track: number[] | undefined
      for (let step = Math.round((from - 0.1) * 240); step <= Math.round((from + seconds) * 240); step++) {
        const t = step / 240
        track = pinfxStep(track, t, [{ mode: 'plane', x: 3 + ((t - from) * 8) % 12, y: 45, z }])
      }
      return track!
    }
    const floor = floorZ(tierAt(45))
    // In the air over the floor: no trail. On it: a point every TRAIL.gap of the way, none from before the ball was lit.
    expect(roll(floor + 1, 1)[1]).toBe(0)
    const on = roll(floor, 1)
    expect(on[1]).toBeGreaterThan(8 / TRAIL.gap * 0.6)
    expect(on[1]).toBeLessThanOrEqual(8 / TRAIL.gap + 1)
    expect(on[2]).toBeGreaterThanOrEqual(from)
    const out: Shape[] = []
    pinfxShapes(out, on, from + 1)
    const trail = out.find((s) => s.id === 'pinfx.trail')!
    expect(trail.v![1]).toBe(on[1])
    expect(trail.v!.length).toBe(2 + on[1]! * 6)
    expect(roll(floor, 12)[1]).toBeLessThanOrEqual(TRAIL.points)
  })
})

// The page's saved state holds one thing of the effects: `pfx`, the way the balls went (made from the film's time and the machine's balls alone, so it moves when a route moves and not when a flame is redrawn). The pinball scene's own state pins leave it out (tests/polish-ball.test.ts, tests/polish-lamps.test.ts); it is pinned here.
// The pinball take replayed alone, 2520 film frames, which are the film's frames PINNED.first to PINNED.first + 2519: `all` folds `pfx` as it is saved after every film frame, `each` is the fold of `pfx` alone every three seconds (after the film frames 179, 359, ... 2519 of the take).
const PINNED = { first: 4758, frames: 2520, all: 'd0e3c169', each: ['d0681257', '1f36ea3b', '0e355bc0', '7e5e02d8', '58a12f9a', '0fdc294b', 'dbe6667d', '4e30603e', '5937cde5', 'f9a6d235', '24de2779', '197b3a3d', '47e934d2', '05742d62'] }
const fold = (text: string, h = 0x811c9dc5): number => {
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}
const hex = (h: number): string => h.toString(16).padStart(8, '0')

describe('the saved state of the effects', () => {
  beforeAll(async () => {
    await prepare()
  })

  it('is the same at every film frame of the pinball scene when the take is replayed', () => {
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const each: string[] = []
    let all = 0x811c9dc5
    let frames = 0
    let kept = 0
    while (frames < PINNED.frames && !s.finished) {
      s.advance(4)
      frames++
      const saved = s['save']() as { page: { s: { pfx?: number[] } } }
      const text = JSON.stringify(saved.page.s.pfx ?? null)
      if (saved.page.s.pfx) kept++
      all = fold(text, all)
      if (frames % 180 === 0) each.push(hex(fold(text)))
    }
    if (process.env.PINFX_WAS) console.log('PINFX', JSON.stringify({ frames, kept, all: hex(all), each }))
    expect(frames).toBe(PINNED.frames)
    expect(kept).toBe(PINNED.frames)
    expect(hex(all)).toBe(PINNED.all)
    expect(each).toEqual(PINNED.each)
  }, 120000)
})
