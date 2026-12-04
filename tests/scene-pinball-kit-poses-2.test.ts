import { describe, expect, it } from 'vitest'
import { sealedFit } from '../src/cursor/fit'
import { facing, glassOf, held, knocked, passing, ride, strain, trembling, want, type Comer, type Mark } from '../src/scenes/pinball/kit/poses-2'
import { BEACH, FLIPPER2, rough, rough2, rough4, roughLow } from '../src/scenes/pinball/kit/poses-2-stand'
import { floorZ, table } from '../src/table/layout'
import { at } from '../src/scenes/pinball/clock'
import { aimed, dot, kept, len, seatPose, shown, sub, unit, type Glass, type Seat, type V3 } from '../src/scenes/pinball/kit/seat'

// A stand-in take: the ball's middle at any frame. The steel balls come at him from his right, strike at a ball's width and glance off.
const path = (n: number): V3 => [-300 + n * 4, -3300 + 40 * Math.sin(n / 20), -240]
const glassAt = (n: number): Glass => ({ at: path(n), v: sub(path(n + 0.5), path(n - 0.5)) })
const eye: V3 = [0, -4000, 500]
const lamps: Mark[] = [{ from: 0, at: [0, -3000, -288], over: 20 }, { from: 30, at: [0, -2400, -192], over: 20 }, { from: 72, at: [0, -1700, -96] }, { from: 120, at: [20, -1400, 100] }]
const comers = (n: number): Comer[] => [0, 1, 2].map((i) => ({ at: [path(n)[0] + 96 + Math.abs(100 + i * 15 - n) * 20, -3300 + Math.max(0, n - 100 - i * 15) * 12 * (i - 1), -240] as V3, from: 85 + i * 15, hit: 100 + i * 15, way: [-1, 0.3 * (i - 1), 0] as V3, hard: i === 2 ? 1 : 0.7 }))
const acts: Record<string, (n: number) => Seat> = {
  want: (n) => want(n, glassAt(n), eye, lamps),
  held: (n) => held(n, glassAt(n), eye, [20, -1400, 100]),
  ride: (n) => ride(n, glassAt(n), eye, { since: 40, from: held(n, glassAt(n), eye, [20, -1400, 100]) }),
  passing: (n) => passing(n, glassAt(n), eye, [100, -3000, -200], path, { reach: 700 }),
  strain: (n) => strain(n, glassAt(n), eye, [100, -2800, -200], n / 160),
  facing: (n) => facing(n, glassAt(n), eye, comers(n))
}
const ok = (s: Seat, g: Glass): void => {
  expect(len(s.tip)).toBeCloseTo(1, 6)
  expect(len(s.face)).toBeCloseTo(1, 6)
  expect(Math.abs(dot(s.tip, s.face))).toBeLessThan(1e-6)
  const pose = seatPose(s, g)
  expect(pose.squash).toBe(1)
  expect(pose.scale).toBe(1)
  expect(pose.feel.stretch).toBe(1)
  expect(pose.feel.tremble).toBe(0)
  expect(sealedFit(pose, 0).hold).toBe(1)
  // His middle is inside the room the seat allows.
  expect(len(sub(kept(s.shift, s.face), s.shift))).toBeLessThan(12)
}

describe('the pinball kit: the arrow\'s aim (acts 1, 2, 3, 6, 7)', () => {
  it('every act, on every frame and on fractions of a frame, is a whole seat of full size inside the glass', () => {
    for (const act of Object.values(acts)) for (let n = -5; n <= 160; n += 0.5) ok(act(n), glassAt(n))
  })

  it('any frame can be drawn alone: the same frame asked twice, in any order, is the same seat', () => {
    for (const act of Object.values(acts)) {
      const forward = [3, 47, 101, 133].map((n) => JSON.stringify(act(n)))
      const back = [133, 101, 47, 3].map((n) => JSON.stringify(act(n))).reverse()
      expect(back).toEqual(forward)
    }
  })

  it('no act jumps: from one frame to the next his tip turns by less than a quarter turn, and by little while he only looks', () => {
    for (const [name, act] of Object.entries(acts)) {
      let most = 0
      for (let n = 0; n < 160; n++) most = Math.max(most, Math.acos(Math.min(1, dot(act(n).tip, act(n + 1).tip))))
      expect(most, name).toBeLessThan(name === 'facing' ? 0.9 : name === 'ride' ? 0.6 : 0.2)
    }
  })

  it('act 1: his tip is on each mark when its time is up, set toward the top by frame 72 plus its ease, and stays on the gold', () => {
    const on = (n: number, at: V3): number => dot(want(n, glassAt(n), eye, lamps, { alive: 0 }).tip, aimed(glassAt(n), eye, at).tip)
    expect(on(20, lamps[0]!.at)).toBeGreaterThan(0.9999)
    expect(on(90, lamps[2]!.at)).toBeGreaterThan(0.9999)
    for (let n = 138; n < 400; n += 7) expect(on(n, lamps[3]!.at)).toBeGreaterThan(0.9999)
    // Held, he is not dead: the breath turns him, by less than a degree and a half.
    const a = want(200, glassAt(200), eye, lamps).tip
    const b = want(224, glassAt(224), eye, lamps, { alive: 0 }).tip
    expect(dot(a, unit(a))).toBeCloseTo(1, 9)
    expect(Math.acos(Math.min(1, dot(want(224, glassAt(224), eye, lamps).tip, b)))).toBeLessThan(0.026)
  })

  it('act 6: he rides tip forward along his heading where the lens sees his length', () => {
    const g: Glass = { at: [0, -3300, -240], v: [8, 3, 0] }
    const s = ride(10, g, [0, -3300, 900])
    expect(dot(s.tip, unit(g.v))).toBeGreaterThan(0.9999)
    expect(len(ride(10, { at: g.at, v: [0, 0, 0] }, [0, -3300, 900]).tip)).toBeCloseTo(1, 9)
  })

  it('act 2: far from the thing he rides point first; near it his tip is drawn to it and trails behind the true line', () => {
    const thing: V3 = [100, -3000, -200]
    const far = passing(-200, glassAt(-200), eye, thing, path, { reach: 700 })
    expect(dot(far.tip, ride(-200, glassAt(-200), eye).tip)).toBeGreaterThan(0.9999)
    const n = 100
    const near = passing(n, glassAt(n), eye, thing, path, { reach: 700 })
    const true_ = aimed(glassAt(n), eye, thing)
    const then = aimed(glassAt(n - 9), eye, thing)
    expect(dot(near.tip, then.tip)).toBeGreaterThan(dot(near.tip, true_.tip))
  })

  it('act 3: his tip stays within a few degrees of the lobby at full strain, and trembles', () => {
    const at: V3 = [100, -2800, -200]
    let least = 1
    const seen = new Set<string>()
    for (let n = 0; n < 60; n++) {
      const s = strain(n, glassAt(n), eye, at, 1)
      least = Math.min(least, dot(s.tip, aimed(glassAt(n), eye, at).tip))
      seen.add(dot(s.tip, aimed(glassAt(n), eye, at).tip).toFixed(4))
    }
    expect(least).toBeGreaterThan(Math.cos(0.2))
    expect(seen.size).toBeGreaterThan(10)
    expect(trembling(aimed(glassAt(0), eye, at), 5, 0)).toEqual(aimed(glassAt(0), eye, at))
  })

  it('act 7: he is on each steel ball as it strikes, is thrown off line by the blow, and is still again after it', () => {
    for (let i = 0; i < 3; i++) {
      const hit = 100 + i * 15
      const before = facing(hit - 0.01, glassAt(hit), eye, comers(hit))
      expect(dot(before.tip, aimed(glassAt(hit), eye, comers(hit)[i]!.at).tip)).toBeGreaterThan(0.98)
      const after = facing(hit + 2, glassAt(hit + 2), eye, comers(hit + 2))
      expect(Math.acos(dot(after.tip, aimed(glassAt(hit + 2), eye, comers(hit + 2)[i]!.at).tip))).toBeGreaterThan(0.25)
      expect(len(after.shift)).toBeGreaterThan(3)
    }
    // A comer from dead behind him, told which way round to come: he comes round that way on every frame and never jumps.
    const behind = (n: number): Comer[] => [{ at: [path(n)[0] - 96 - Math.abs(100 - n) * 20, path(n)[1] + 0.5 * (n - 90), -240], from: 88, hit: 100, way: [1, 0, 0], round: 1 }]
    let most = 0
    for (let n = 80; n < 99.5; n += 0.25) most = Math.max(most, Math.acos(Math.min(1, dot(facing(n, glassAt(n), eye, behind(n)).tip, facing(n + 0.25, glassAt(n + 0.25), eye, behind(n + 0.25)).tip))))
    expect(most).toBeLessThan(0.25)
    const s = aimed(glassAt(0), eye, [0, 0, 0])
    expect(knocked(s, 500, [{ n: 100, way: [1, 0, 0] }])).toEqual(s)
    expect(knocked(s, 99, [{ n: 100, way: [1, 0, 0] }])).toEqual(s)
  })
  it('on the take, sequence 1 (every frame, 0 to 288) and the stand of acts 6 and 7: full size, the same asked twice, and no frame turns his tip more than a blow can', () => {
    const turn = (a: Seat, b: Seat): number => (Math.acos(Math.max(-1, Math.min(1, dot(a.tip, b.tip)))) * 180) / Math.PI
    let most = 0
    for (let n = 0; n < 288; n++) {
      const a = rough(n)
      expect(a.cursor.squash).toBe(1)
      expect(a.cursor.scale).toBe(1)
      expect(a.cursor.onPage).toBe(true)
      expect(rough(n).seat).toEqual(a.seat)
      most = Math.max(most, turn(a.seat, rough(n + 1).seat))
      // In the cup he does not take his heading from the spring's bobbing, and fired he is point first at once.
      if (n < 34 || (n >= 150 && n < 160)) expect(turn(a.seat, rough(n + 1).seat)).toBeLessThan(20)
    }
    expect(most).toBeLessThan(60)
    let most4 = 0
    for (let n = 0; n < 78; n++) {
      const a = rough4(n)
      expect(a.cursor.squash).toBe(1)
      expect(a.cursor.scale).toBe(1)
      most4 = Math.max(most4, turn(a.seat, rough4(n + 1).seat))
    }
    expect(most4).toBeLessThan(75)
  })
  it('he is never edge on to the lens whose eye he is given: from above or level at the door, sequence 1 and the stand of acts 6 and 7 show over half of his flat side on every frame', () => {
    let least = 1
    for (let n = 0; n <= 288; n++) {
      for (const r of [rough(n), roughLow(n)]) least = Math.min(least, shown(r.seat, r.glass, r.lens.eye as V3))
    }
    for (let n = 0; n <= 78; n++) least = Math.min(least, shown(rough4(n).seat, rough4(n).glass, rough4(n).lens.eye as V3))
    expect(least).toBeGreaterThan(0.5)
    // Given the eye of another lens, he may be: the eye is the caller's to hand in, frame by frame.
    const r = roughLow(250)
    expect(shown(aimed(r.glass, [r.glass.at[0], r.glass.at[1], r.glass.at[2] + 5000], [r.glass.at[0] + 500, r.glass.at[1], r.glass.at[2]]), r.glass, r.lens.eye as V3)).toBeLessThan(0.2)
  })
  it('act 2 again, the swing back (T33, point 5): his point comes onto the flipper he knocks, is square on it at the knock and stays back on it as he falls; full size, no jump, never edge on', () => {
    const kick = at('tripleKick'), knock = at('try2Pass'), cut = at('slingCrack')
    const off = (n: number) => (Math.acos(Math.min(1, dot(rough2(n).seat.tip, unit(sub(FLIPPER2, rough2(n).glass.at))))) * 180) / Math.PI
    expect(off(kick)).toBeGreaterThan(20)
    expect(off(knock)).toBeLessThan(12)
    for (let n = knock; n < cut; n++) expect(off(n)).toBeLessThan(20)
    // No wobble: from the kick to the knock no frame takes his tip off the flipper again (within 5 degrees), and none turns it over 45 degrees.
    for (let n = kick; n < knock; n++) {
      expect(off(n + 1)).toBeLessThan(off(n) + 5)
      expect(off(n) - off(n + 1)).toBeLessThan(45)
    }
    // Behind him: as he falls, his tip is against his own way.
    for (let n = knock + 3; n < cut; n++) expect(dot(rough2(n).seat.tip, unit(rough2(n).glass.v))).toBeLessThan(-0.5)
    const turn = (a: Seat, b: Seat): number => (Math.acos(Math.max(-1, Math.min(1, dot(a.tip, b.tip)))) * 180) / Math.PI
    let most = 0
    let least = 1
    for (let n = kick - 3; n < cut; n++) {
      const a = rough2(n)
      expect(a.cursor.squash).toBe(1)
      expect(a.cursor.scale).toBe(1)
      expect(rough2(n).seat).toEqual(a.seat)
      if (n + 1 < cut) most = Math.max(most, turn(a.seat, rough2(n + 1).seat))
      least = Math.min(least, shown(a.seat, a.glass, a.lens.eye as V3))
    }
    expect(most).toBeLessThan(45)
    expect(least).toBeGreaterThan(0.5)
  })
  it('act 2 at the beach, on the take: his tip is on the beach while it is beside him and he is carried round it, and he is point first again after', () => {
    const beach = table.models.find((m) => m.id === 'corporate.beach')!
    const B = glassOf({ x: beach.box[0] + beach.box[2] / 2, y: beach.box[1] + beach.box[3] / 2, z: floorZ(0) + 0.2, vx: 0, vy: 0, vz: 0 }).at
    const deg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    const abreast = at('arc') - 3
    const last = at('arc') + BEACH.hold
    for (let n = abreast - 6; n <= last; n++) expect(deg(rough(n).seat.tip, sub(B, rough(n).glass.at))).toBeLessThan(25)
    // Carried past: on the last frame the beach is whole in the picture it is behind him and his tip with it.
    expect(deg(rough(last).seat.tip, rough(last).glass.v)).toBeGreaterThan(90)
    // He never points at a thing the viewer cannot see (T38, point 1): he lets go from that frame, without a flick, and is on his own way again when the time is up.
    for (let n = last; n < last + BEACH.over; n++) expect(deg(rough(n).seat.tip, rough(n + 1).seat.tip)).toBeLessThan(30)
    expect(deg(rough(last + BEACH.over).seat.tip, rough(last + BEACH.over).glass.v)).toBeLessThan(15)
  })
})
