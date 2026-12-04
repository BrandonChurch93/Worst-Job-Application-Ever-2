// SCRATCH, UNREAD (order 715, December 4), imported by nothing, laid by nobody. It would replace tests/scene-pinball-kit-poses-2.test.ts, md5 b45de98e0064ae79f208dd1fb47c1067. The test that goes with poses-2.a67.scratch.ts (31 tests pass with both laid). Below this one line the file is byte for byte the scratch file of md5 1f117953a4e8e8474996df871966bd3e.
import { describe, expect, it, vi } from 'vitest'
import { sealedFit } from '../src/cursor/fit'
import { builtThrow, facing, glassOf, held, hunting, knocked, passing, pinned, pinnedJolt, pinnedRock, pinnedShove, ride, shoveAt, shoveRise, SHOVE_MOST, strain, trembling, want, type Comer, type Mark } from '../src/scenes/pinball/kit/poses-2'
import { AIM, BEACH, CALL, CALLED, FALL, FLIPPER2, GLANCE, HOUSE, leafFoot, LOCK, ROAD, rough, rough2, rough3, rough4, roughLow, STEEL } from '../src/scenes/pinball/kit/poses-2-stand'
import { BALL, floorZ, table } from '../src/table/layout'
import { at, has, span } from '../src/scenes/pinball/clock'
import { ballAt } from '../src/scenes/pinball/kit/path'
import { add, aimed, cross as cross3, dot, kept, len, mul, seatPose, shown, sub, unit, type Glass, type Seat, type V3 } from '../src/scenes/pinball/kit/seat'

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

  it('pinned under the leaf, asked BETWEEN two whole frames (the film may ask a fraction of a frame): a whole seat of full size on every tenth of a frame, and a jolt that is a number', () => {
    const g: Glass = { at: [-480, -3490, -240], v: [0, 0, 0] }
    const foot: V3 = [-480, -3445, -192], into: V3 = [-50, 0, 0], lensEye: V3 = [-400, -3950, -90]
    for (const [struck, land] of [[473, 473], [473, 476]] as const) {
      for (let i = 4700; i <= 5050; i++) {
        const n = i / 10
        const s = pinned(n, g, lensEye, foot, [484, 491, 498], { from: land, struck, until: 499, into })
        ok(s, g)
        for (const v of [...s.tip, ...s.face, ...s.shift, ...pinnedJolt(n, g, foot, [484, 491, 498], { from: land, struck, until: 498, into })]) expect(Number.isFinite(v)).toBe(true)
      }
    }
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
      // A steel ball's hardest blow throws his tip 63 degrees on its own frame (half of 2.2 radians): that one is a blow, and it is in the picture on four frames.
      expect(most, name).toBeLessThan(name === 'facing' ? 1.3 : name === 'ride' ? 0.6 : 0.2)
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
  it('on the take, sequence 1 (every frame of it) and the stand of acts 6 and 7: full size, the same asked twice, and no frame turns his tip more than a blow can', () => {
    const turn = (a: Seat, b: Seat): number => (Math.acos(Math.max(-1, Math.min(1, dot(a.tip, b.tip)))) * 180) / Math.PI
    let most = 0
    const catchN = at('cupCatch'), fired = at('launch')
    for (let n = 0; n < span('s01').until; n++) {
      const a = rough(n)
      expect(a.cursor.squash).toBe(1)
      expect(a.cursor.scale).toBe(1)
      expect(a.cursor.onPage).toBe(true)
      expect(rough(n).seat).toEqual(a.seat)
      most = Math.max(most, turn(a.seat, rough(n + 1).seat))
      // In the cup he does not take his heading from the spring's bobbing, and fired he is point first at once.
      if (n < catchN + 20 || (n >= fired && n < fired + 10)) expect(turn(a.seat, rough(n + 1).seat)).toBeLessThan(20)
    }
    expect(most).toBeLessThan(60)
    let most4 = 0
    for (let n = STEEL.from; n < STEEL.until; n++) {
      const a = rough4(n)
      expect(a.cursor.squash).toBe(1)
      expect(a.cursor.scale).toBe(1)
      // A blow's own frame may throw him further in one frame (the law for every blow: seven tenths of the throw on the name's frame); a bank that turns his
      // flight right round brings his point round with it inside its four held frames.
      if (!STEEL.hits.includes(n + 1) && !(ROAD && n + 1 === ROAD.sign) && !CALLED.some((b) => n + 1 >= b && n + 1 <= b + 3)) most4 = Math.max(most4, turn(a.seat, rough4(n + 1).seat))
      else expect(turn(a.seat, rough4(n + 1).seat)).toBeLessThan(125)
    }
    expect(most4).toBeLessThan(75)
  })
  it("acts 6 and 7 on the take's own road, where it has the one steel ball: his tip is on it as it comes and its blow throws him and holds four frames; stopped dead he watches it home, then rides point first; knocked on by a glancing blow (ruling T98) his point leads his fall and finds the flipper", () => {
    if (!ROAD) return
    const deg = (a: V3, b: V3): number => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    // What the lens sees: the angle between his tip and a way, both laid flat against the picture.
    const seen = (n: number, way: V3): number => {
      const r = rough4(n)
      const look = unit(sub(r.glass.at, r.lens.eye as V3))
      const flat = (v: V3): V3 => sub(v, [look[0] * dot(v, look), look[1] * dot(v, look), look[2] * dot(v, look)])
      return deg(flat(r.seat.tip), flat(way))
    }
    const steel = (n: number): V3 => {
      const b = rough4(n).list.find((x) => x.id === 'ball.steel.1')!
      return [b.x! - 960 + b.w! / 2, 540 - b.y! - b.h! / 2, (b.z0! + b.z1!) / 2]
    }
    // From seven frames after the doors bang until the frame before the blow his tip is on the steel ball, through the slingshot's kick.
    for (let n = ROAD.doors + 7; n < ROAD.hit; n++) expect(seen(n, sub(steel(n), rough4(n).glass.at))).toBeLessThan(12)
    // The blow came along the steel ball's way; it throws his tip off that line on its own frame and the three after, dying, and he is back on it before the ball is home.
    const came = sub(steel(ROAD.hit - 2), steel(ROAD.hit - 1))
    const off = (n: number): number => seen(n, came)
    expect(off(ROAD.hit)).toBeGreaterThan(50)
    expect(off(ROAD.hit + 1)).toBeGreaterThan(off(ROAD.hit))
    expect(off(ROAD.hit + 3)).toBeGreaterThan(30)
    if (!GLANCE) {
      // THE TAKE STOPS HIM DEAD (ruling T81 b): the throw dies, he is back on the line the steel ball came by before it is home, and watches it home.
      expect(off(ROAD.hit + 3)).toBeLessThan(off(ROAD.hit + 1))
      expect(off(ROAD.home - 1)).toBeLessThan(15)
      // Home, he comes round point first down the Street as he rolls.
      expect(deg(rough4(ROAD.home + 14).seat.tip, rough4(ROAD.home + 14).glass.v)).toBeLessThan(40)
    } else {
      // THE GLANCING BLOW (ruling T98 a, c: the stand after the blow and the watch home are given up). The blow throws his point off the way he falls on the three
      // frames after its own, dying; within the frames its throw rings on, his point is on his fall, and it LEADS HIS FALL on every frame from there until it
      // comes onto the flipper.
      const fall = (n: number): number => seen(n, rough4(n).glass.v)
      const land = GLANCE.land
      expect(land).toBeGreaterThan(ROAD.hit + 3 + FALL.ring + FALL.find)
      expect(fall(ROAD.hit + 1)).toBeGreaterThan(45)
      expect(fall(ROAD.hit + 3)).toBeGreaterThan(30)
      expect(fall(ROAD.hit + 3)).toBeLessThan(fall(ROAD.hit + 1))
      for (let n = ROAD.hit + 3 + FALL.ring; n < land - FALL.find; n++) expect(fall(n), `frame ${n}`).toBeLessThan(10)
      // He does not watch the steel ball home: from the end of the blow's four frames his point is well off the line it came by, on every frame.
      for (let n = ROAD.hit + 4; n < land; n++) expect(off(n), `frame ${n}`).toBeGreaterThan(40)
      // No turn that is not under a blow: once the throw has rung out his point turns by a few degrees a frame at most, the last frames onto the flipper too.
      for (let n = ROAD.hit + 3 + FALL.ring; n < land; n++) expect(deg(rough4(n).seat.tip, rough4(n + 1).seat.tip), `frame ${n}`).toBeLessThan(8)
      // He finds the flipper: on the frame he lands his point is on the place under him where he touches it, and stays on it while he lies there.
      const touch = (n: number): V3 => sub(add(rough4(land).glass.at, mul(unit(rough4(land - 1).glass.v), 48)), rough4(n).glass.at)
      for (let n = land; n < STEEL.until; n++) expect(seen(n, touch(n)), `frame ${n}`).toBeLessThan(6)
      // The stand ends before the flip (another act's), where the clock names it.
      if (has('click2')) expect(STEEL.until).toBeLessThanOrEqual(at('click2'))
    }
    // The called shot (ruling T91 A point 4), where the take has it: on the legs up his point leads his flight; a bank knocks it off on its own frame and the three
    // after; from the last bank it locks on the sign and is on it, as the lens sees it, until he rams it.
    if (AIM !== null && LOCK !== null) {
      const sign = rough4(ROAD.sign).glass.at
      const dir = unit(rough4(ROAD.sign - 1).glass.v)
      const mark: V3 = [sign[0] + dir[0] * 48, sign[1] + dir[1] * 48, sign[2] + dir[2] * 48]
      const legs = [AIM, ...CALLED]
      legs.forEach((from, i) => {
        if (from === LOCK) return
        for (let n = from + 5; n < legs[i + 1]!; n++) expect(seen(n, rough4(n).glass.v)).toBeLessThan(15)
        if (i > 0) expect(seen(from + 1, rough4(from + 1).glass.v)).toBeGreaterThan(25)
      })
      for (let n = LOCK + CALL.over; n < ROAD.sign; n++) expect(seen(n, sub(mark, rough4(n).glass.at))).toBeLessThan(8)
    }
    // Any frame alone, and a fraction of a frame (the film's open shutter asks between whole frames), gives a whole seat.
    for (let n = STEEL.from; n < STEEL.until; n += 0.3) {
      const a = rough4(n).seat
      for (const v of [...a.tip, ...a.face, ...a.shift]) expect(Number.isFinite(v)).toBe(true)
    }
  })
  it('he is never edge on to the lens whose eye he is given: from above or level at the door, sequence 1 and the stand of acts 6 and 7 show over half of his flat side on every frame', () => {
    let least = 1
    for (let n = 0; n <= span('s01').until; n++) {
      for (const r of [rough(n), roughLow(n)]) least = Math.min(least, shown(r.seat, r.glass, r.lens.eye as V3))
    }
    for (let n = STEEL.from; n <= STEEL.until; n++) least = Math.min(least, shown(rough4(n).seat, rough4(n).glass, rough4(n).lens.eye as V3))
    expect(least).toBeGreaterThan(0.5)
    // Given the eye of another lens, he may be: the eye is the caller's to hand in, frame by frame.
    const r = roughLow(at('doorTurn1') - 3)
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
  it('act 7 on three comers in one file, ten frames apart: three looks and three knocks, never a spin (he does not go back to his rest between them)', () => {
    const deg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    // He stands and his rest is DOWN the table; the three come from UP the table, a little to one side, each on from 3 frames after the blow before it.
    const g: Glass = { at: [0, -3000, -240], v: [0, 0, 0] }
    const rest = aimed(g, eye, [0, -4000, -240])
    const hits = [20, 30, 40]
    const file = (n: number): Comer[] => hits.map((hit, i) => ({ at: [-40 - 30 * i, -3000 + 96 + Math.max(0, hit - Math.max(n, 12)) * 30, -240] as V3, from: i === 0 ? 12 : hits[i - 1]! + 3, hit, way: [0, -1, 0] as V3, hard: 0.6, ...(i > 0 ? { round: 1 as const } : {}) }))
    const seat = (n: number): Seat => facing(n, g, eye, file(n), { rest })
    let most = 0
    for (let n = 19; n < 40; n++) {
      // From the first look to the last blow his tip is never turned to his rest behind him.
      expect(deg(seat(n).tip, rest.tip)).toBeGreaterThan(60)
      most = Math.max(most, deg(seat(n).tip, seat(n + 1).tip))
    }
    expect(most).toBeLessThan(60)
    // On each blow's frame he is on the comer; two frames later he has been knocked off it.
    for (const [i, hit] of hits.entries()) {
      expect(deg(seat(hit - 1).tip, sub(file(hit - 1)[i]!.at, g.at))).toBeLessThan(25)
      expect(deg(seat(hit + 2).tip, seat(hit - 1).tip)).toBeGreaterThan(8)
    }
    // And he lets the last one go: his rest again.
    expect(deg(seat(40 + 30).tip, rest.tip)).toBeLessThan(5)
  })
  it('act 6 after a blow: his heading does not look back past the blow that turned him', () => {
    // He comes down, is kicked on frame 50 and goes up as fast as he came.
    const kicked = (n: number): V3 => [0, n < 50 ? -3000 - n * 10 : -3500 + (n - 50) * 10, -240]
    const deg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    const g = (n: number): Glass => ({ at: kicked(n), v: sub(kicked(n + 1), kicked(n)) })
    const up = aimed(g(50), eye, [0, -1000, -240])
    for (let n = 50; n < 60; n++) expect(deg(ride(n, g(n), eye, { since: 50, from: up, path: kicked }).tip, [0, 1, 0])).toBeLessThan(20)
  })
  // The leaf's quick blows (ruling T97 b): every thump but the last.
  const QUICK_BLOWS: readonly number[] = HOUSE.thumps.slice(0, -1)
  it('pinned under the firehouse door, on the take: he fights the leaf on every frame of the hold; each blow is in him on two frames running, and harder than the last', () => {
    const deg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    const off = (n: number): number => deg(rough3(n).seat.tip, sub(leafFoot(rough3(n).glass), rough3(n).glass.at))
    // The plate's blow (houseSlam), the leaf's landing (houseLeaf; the slam's own frame while the clock does not name it) and every thump after it.
    const blows = [...new Set([HOUSE.from, HOUSE.land, ...HOUSE.thumps])].sort((a, b) => a - b)
    expect(blows.length).toBeGreaterThan(1)
    let last = 0
    for (const b of blows) {
      const next = blows.find((x) => x > b) ?? HOUSE.until
      // Thrown off the leaf on the blow's own frame and on the next (the film shows every second frame).
      // (A blow on the last frame of the hold has only its own frame here: the next is the kick's, the caller's act.)
      expect(off(b)).toBeGreaterThan(20)
      if (b + 1 >= HOUSE.until) continue
      // THE LAW FOR EVERY BLOW (T48 point 6 made exact): his answer holds on the name's frame and the three after it, dying (where the next blow does not
      // fall inside those frames: the leaf lands on the plate's third). THE ONE LEAVE (ruling T97 b): under the leaf's thumps but the last (the take's
      // houseThump.1 and houseThump.2) the throw is held on the blow's frame and the next, one of the film's pictures, and he is back up against the leaf after.
      const kept = QUICK_BLOWS.includes(b) ? 1 : 3
      for (let t = 1; t <= kept && b + t < HOUSE.until; t++) expect(off(b + t)).toBeGreaterThan(20)
      if (kept === 3 && b + 3 < Math.min(next, HOUSE.until)) expect(off(b + 3)).toBeLessThan(off(b + 1))
      if (kept === 1 && b + 2 < Math.min(next, HOUSE.until)) expect(off(b + 2)).toBeLessThan(off(b + 1))
      // The leaf's thumps grow.
      if (HOUSE.thumps.includes(b)) { expect(Math.max(off(b), off(b + 1))).toBeGreaterThan(last); last = Math.max(off(b), off(b + 1)) }
    }
    // He works his tip back onto the leaf before the next blow: it is on the leaf's foot but for the shake of his strain (ruling T75 a).
    for (const b of HOUSE.thumps) expect(off(b - 1)).toBeLessThan(36)
    let least = 1
    for (let n = HOUSE.from; n < HOUSE.until; n++) {
      const a = rough3(n)
      expect(a.cursor.squash).toBe(1)
      expect(a.cursor.scale).toBe(1)
      expect(rough3(n).seat).toEqual(a.seat)
      least = Math.min(least, shown(a.seat, a.glass, a.lens.eye as V3))
      // Never the same picture twice: no frame of the hold has his tip where another frame has it, and none follows the last without a turn.
      for (let m = n + 1; m < HOUSE.until; m++) expect(deg(a.seat.tip, rough3(m).seat.tip) + len(sub(a.seat.shift, rough3(m).seat.shift))).toBeGreaterThan(0.3)
      // A blow throws him far on its own frame (seven tenths of its throw); between blows no frame turns him as a blow does.
      // (A quick blow's throw lets him go in one frame, ruling T97 b: he is back up against the leaf on the second frame after it.)
      if (n + 1 < HOUSE.until) expect(deg(a.seat.tip, rough3(n + 1).seat.tip)).toBeLessThan(blows.includes(n + 1) || QUICK_BLOWS.includes(n - 1) ? 125 : 75)
    }
    expect(least).toBeGreaterThan(0.5)
  })

  it('between the leaf\'s blows his point is up against the leaf and SHAKES (ruling T75 a): to the other side on every second frame, no two frames of a lift alike, harder on each lift', () => {
    // His tip's angle about the lens's line, from the leaf's foot: + to one side, - to the other, degrees.
    const side = (n: number): number => {
      const f = rough3(n), eyeTo = unit(sub(f.lens.eye as V3, f.glass.at)), foot = unit(sub(leafFoot(f.glass), f.glass.at))
      const flat = (v: V3): V3 => unit(sub(v, [eyeTo[0] * dot(v, eyeTo), eyeTo[1] * dot(v, eyeTo), eyeTo[2] * dot(v, eyeTo)]))
      const a = flat(f.seat.tip), b = flat(foot)
      const c: V3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
      return (Math.atan2(dot(c, eyeTo), dot(a, b)) * 180) / Math.PI
    }
    const blows = [HOUSE.land, ...HOUSE.thumps].filter((b) => b < HOUSE.until)
    let widest = 0, lifts = 0
    blows.forEach((b, i) => {
      const next = blows[i + 1] ?? HOUSE.until
      // The lift: from the frame a blow's throw lets him go (the fourth after the blow; the second after the leaf's quick thumps, ruling T97 b: the true
      // firehouse's blows come 8 frames apart, so the film has three pictures of such a lift and he must be straining in all three) to the frame before the next.
      const lift: number[] = []
      for (let n = b + (QUICK_BLOWS.includes(b) ? 2 : 4); n < next; n++) lift.push(n)
      if (QUICK_BLOWS.includes(b) && next - b >= 8) expect(lift.filter((n) => n % 2 === 0).length).toBeGreaterThanOrEqual(3)
      if (lift.length < 3) return
      lifts++
      // Up against the leaf: never thrown off it as a blow throws him; and never still: every frame of the lift turns him by 5 degrees or more from the last.
      for (const n of lift) expect(Math.abs(side(n))).toBeLessThan(45)
      for (const n of lift.slice(1)) expect(Math.abs(side(n) - side(n - 1))).toBeGreaterThan(5)
      // No two frames of a lift alike.
      for (const n of lift) for (const m of lift) if (m > n) expect(Math.abs(side(n) - side(m))).toBeGreaterThan(1.5)
      // On the film's own frames (every other frame of the scene) he is on the other side in each picture, far out.
      const shownFrames = lift.filter((n) => n % 2 === 0)
      for (const n of shownFrames) expect(Math.abs(side(n))).toBeGreaterThan(8)
      for (const n of shownFrames.slice(1)) expect(Math.sign(side(n))).toBe(-Math.sign(side(n - 2)))
      // The film's first picture of a lift has him on the side the blow threw him to: he comes back onto the leaf without crossing it.
      if (shownFrames.length) expect(Math.sign(side(shownFrames[0]!))).toBe(Math.sign(side(b + 1)))
      // Harder on each lift.
      const wide = Math.max(...shownFrames.map((n) => Math.abs(side(n))))
      expect(wide).toBeGreaterThan(widest + 1.5)
      widest = wide
    })
    expect(lifts).toBeGreaterThan(1)
  })
  it('the plate\'s blow and the leaf\'s landing apart (rulings T70, T75 b): struck on one frame, the leaf lands three after; each throws him on its frame and the three after; on the landing his glass gives a tenth of his ball, straight away from the leaf, and comes back', () => {
    const g: Glass = { at: [-480, -3490, -240], v: [0, 0, 0] }
    const foot: V3 = [-480, -3445, -192], into: V3 = [-50, 0, 0], lensEye: V3 = [-400, -3950, -90]
    const struck = 473, land = 476, thumps = [484, 491, 498], until = 499, out = 498
    const deg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    const seat = (n: number): Seat => pinned(n, g, lensEye, foot, thumps, { from: land, struck, until, into })
    const off = (n: number): number => deg(seat(n).tip, sub(foot, g.at))
    // The plate throws him on its own frame and the three after; the landing on its own and the three after; then he is back up on the leaf.
    for (let n = struck; n <= land + 3; n++) expect(off(n)).toBeGreaterThan(20)
    for (let n = land + 5; n < thumps[0]!; n++) expect(off(n)).toBeLessThan(36)
    for (let n = struck; n < until; n++) { ok(seat(n), g); expect(seat(n)).toEqual(seat(n)) }
    // His glass: nothing before the plate's blow; on the plate on its frame; sprung back off it on the next, never into it.
    const j = (n: number): V3 => pinnedJolt(n, g, foot, thumps, { from: land, struck, until: out, into })
    const way = unit([into[0], into[1], 0]), away = unit([g.at[0] - foot[0], g.at[1] - foot[1], 0])
    expect(len(j(struck - 1))).toBe(0)
    expect(len(j(struck))).toBe(0)
    expect(dot(j(struck + 1), way)).toBeLessThan(-8)
    // THE GIVE: on the landing's frame a tenth of his ball straight away from the leaf's foot, along the floor; still there, dying, on the three frames after; gone
    // by seven frames after, before the first thump.
    const give = (n: number): number => dot(j(n), away)
    expect(give(land - 1)).toBeLessThan(1e-9)
    expect(give(land)).toBeCloseTo(BALL / 10, 6)
    expect(give(land + 1)).toBeLessThan(give(land))
    expect(give(land + 3)).toBeGreaterThan(BALL / 25)
    expect(give(land + 3)).toBeLessThan(give(land + 1))
    expect(len(j(land + 7))).toBe(0)
    for (let n = struck; n < until + 4; n++) {
      expect(j(n)[2]).toBe(0)
      expect(len(j(n))).toBeLessThan(BALL / 5)
      expect(dot(j(n), way)).toBeLessThanOrEqual(1e-9)
      expect(dot(j(n), away)).toBeGreaterThanOrEqual(-1e-9)
      if (n >= out) expect(len(j(n))).toBe(0)
    }
  })

  it('his glass jolts under each of the leaf\'s blows: on the blow\'s frame and the next, along the floor, harder each time, and is back on the take\'s place before the next', () => {
    const taken = (n: number): Glass => glassOf(ballAt(n))
    // As the stand and the sequence's cell call it: the plate's blow on houseSlam, the leaf's landing on houseLeaf (the slam's frame while the clock has no such name).
    const off = (n: number): V3 => pinnedJolt(n, taken(n), leafFoot(taken(n)), HOUSE.thumps, { from: HOUSE.land, struck: HOUSE.from, until: HOUSE.out, into: HOUSE.into })
    const leafOnly = (n: number): V3 => pinnedJolt(n, taken(n), leafFoot(taken(n)), HOUSE.thumps, { from: HOUSE.land, until: HOUSE.out })
    const apart = HOUSE.land > HOUSE.from
    let last = 0
    // THE ONE LEAVE (T64 a): only while the take holds him at rest: no blow on houseOut or after it jolts his glass, and nothing is added from houseOut on.
    for (let n = HOUSE.out; n < HOUSE.out + 12; n++) expect(len(off(n))).toBe(0)
    for (let n = HOUSE.from - 12; n < HOUSE.from; n++) expect(len(off(n))).toBe(0)
    for (const b of [HOUSE.land, ...HOUSE.thumps].filter((b) => b < HOUSE.out)) {
      // Back on the take's place on the frame before every blow (but the landing where it falls inside the plate's own frames).
      if (!(apart && b === HOUSE.land)) expect(len(off(b - 1))).toBe(0)
      expect(len(off(b))).toBeGreaterThan(8)
      expect(len(off(b + 1))).toBeGreaterThan(6)
      // The law for every blow: still in the picture on the third frame after the blow's own, and dying.
      expect(len(leafOnly(b + 3))).toBeGreaterThan(3.5)
      expect(len(leafOnly(b + 3))).toBeLessThan(len(leafOnly(b + 1)))
      expect(len(leafOnly(b))).toBeGreaterThan(last)
      last = len(leafOnly(b))
      // Along the floor: nothing of it into the floor or off it.
      expect(off(b)[2]).toBe(0)
      // Never more than a fifth of his ball: a jolt, not a move of the ball.
      expect(len(off(b))).toBeLessThan(BALL / 5)
    }
    // THE GIVE (T75 b): on the landing's frame the leaf drives his glass a tenth of his ball straight away from its foot.
    const away = sub(taken(HOUSE.land).at, leafFoot(taken(HOUSE.land)))
    expect(dot(leafOnly(HOUSE.land), unit([away[0], away[1], 0]))).toBeCloseTo(BALL / 10, 6)
    // THE PLATE (T59 f): on the slam's own frame his glass is at the plate (nothing of the jolt along his way, little against it); on the next it has sprung back
    // off it, against the way he came, and it is never driven INTO the plate on any frame.
    const way = unit([HOUSE.into[0], HOUSE.into[1], 0])
    expect(len(way)).toBeGreaterThan(0.99)
    expect(dot(off(HOUSE.from), way)).toBeLessThanOrEqual(1e-9)
    expect(dot(off(HOUSE.from), way)).toBeGreaterThan(-6)
    expect(dot(off(HOUSE.from + 1), way)).toBeLessThan(-8)
    expect(dot(off(HOUSE.from + 1), way)).toBeLessThan(dot(off(HOUSE.from), way) - 6)
    expect(dot(off(HOUSE.from + 3), way)).toBeLessThan(-3.5)
    // Never into the plate and never into the leaf, on any frame of the hold; and back on the take's place the frame before each blow.
    for (let n = HOUSE.from; n < HOUSE.out; n++) {
      expect(dot(off(n), way)).toBeLessThanOrEqual(1e-9)
      const leafward = sub(leafFoot(taken(n)), taken(n).at)
      expect(dot(off(n), unit([leafward[0], leafward[1], 0]))).toBeLessThanOrEqual(1e-9)
      expect(len(off(n))).toBeLessThan(BALL / 5)
    }
    for (const b of HOUSE.thumps) expect(len(off(b - 1))).toBe(0)
    // The stand's glass is the take's place and the jolt, and nothing else; outside the hold it is the take's.
    for (let n = HOUSE.from - 3; n < HOUSE.until + 3; n++) {
      const d = sub(rough3(n).glass.at, taken(n).at)
      const want = n >= HOUSE.from && n < HOUSE.out ? off(n) : ([0, 0, 0] as V3)
      expect(len(sub(d, want))).toBeLessThan(1e-9)
    }
  })
  it('the rock of his glass between the leaf\'s blows (ruling T97 c): none unless handed in; at most 4 pixels, away from the leaf and off the plate, home under a held throw and on the frame before each blow, harder on each lift', () => {
    const taken = (n: number): Glass => glassOf(ballAt(n))
    const args = (n: number) => [n, taken(n), leafFoot(taken(n)), HOUSE.thumps] as const
    const rock = (n: number, push?: number): V3 => pinnedRock(...args(n), { from: HOUSE.land, until: HOUSE.out, into: HOUSE.into, push })
    const beats = [HOUSE.land, ...HOUSE.thumps]
    const way = unit([HOUSE.into[0], HOUSE.into[1], 0])
    let last = 0, lifts = 0
    for (let n = HOUSE.from - 3; n < HOUSE.until + 3; n += 0.5) {
      // Not handed in: nothing, and the jolt is what it was.
      expect(rock(n)).toEqual([0, 0, 0])
      expect(pinnedJolt(...args(n), { from: HOUSE.land, struck: HOUSE.from, until: HOUSE.out, into: HOUSE.into, push: 0 })).toEqual(pinnedJolt(...args(n), { from: HOUSE.land, struck: HOUSE.from, until: HOUSE.out, into: HOUSE.into }))
      // Handed in, even far too much: never over 4 pixels, along the floor, never toward the leaf's foot, never into the plate.
      const r = rock(n, 40)
      expect(len(r)).toBeLessThanOrEqual(4 + 1e-9)
      expect(r[2]).toBe(0)
      const away = sub(taken(n).at, leafFoot(taken(n)))
      expect(dot(r, unit([away[0], away[1], 0]))).toBeGreaterThanOrEqual(0)
      expect(dot(r, way)).toBeLessThanOrEqual(1e-9)
      if (n < HOUSE.land || n >= HOUSE.out) expect(len(r)).toBe(0)
    }
    beats.slice(0, -1).forEach((b, i) => {
      const next = beats[i + 1]!
      const kept = QUICK_BLOWS.includes(b) ? 1 : 3
      // Home while the blow's throw is held and on the frame before the next blow.
      for (let n = b; n <= b + kept; n++) expect(len(rock(n, 4))).toBe(0)
      expect(len(rock(next - 1, 4))).toBe(0)
      let most = 0
      for (let n = b; n < next; n++) most = Math.max(most, len(rock(n, 4)))
      if (next - b - kept < 2) return
      // Each lift pushes harder than the last; out on one of the film's pictures and home on its next.
      expect(most).toBeGreaterThan(last + 0.5)
      last = most
      lifts++
      const shown = [...Array(next - b).keys()].map((k) => b + k).filter((n) => n % 2 === 0 && n > b + kept)
      for (const n of shown.slice(1)) expect(Math.abs(len(rock(n, 4)) - len(rock(n - 2, 4)))).toBeGreaterThan(1.5)
    })
    expect(lifts).toBeGreaterThan(1)
    expect(last).toBeCloseTo(4, 6)
  })
  it('the rock is behind its own switch (T97 c): with holdRock off nothing is added, whatever is handed in', async () => {
    vi.resetModules()
    vi.doMock('../src/scenes/pinball/switches', () => ({ holdRock: false }))
    const off = await import('../src/scenes/pinball/kit/poses-2')
    for (let n = HOUSE.from - 3; n < HOUSE.until + 3; n++) {
      const taken = off.glassOf(ballAt(n))
      expect(off.pinnedRock(n, taken, leafFoot(taken), HOUSE.thumps, { from: HOUSE.land, until: HOUSE.out, into: HOUSE.into, push: 4 })).toEqual([0, 0, 0])
    }
    vi.doUnmock('../src/scenes/pinball/switches')
  })
  it('the shove against the leaf between its blows (ruling T112 a): one number 0 to 1 for three hands; none on a blow\'s frame or while its throw is held; its top on the frame before the next blow', () => {
    const shove = (n: number): number => shoveAt(n, HOUSE.thumps, { from: HOUSE.land, until: HOUSE.out })
    const beats = [HOUSE.land, ...HOUSE.thumps]
    for (let n = HOUSE.from - 3; n < HOUSE.until + 3; n += 0.5) {
      expect(shove(n)).toBeGreaterThanOrEqual(0)
      expect(shove(n)).toBeLessThanOrEqual(1)
      if (n < HOUSE.land || n >= HOUSE.out) expect(shove(n)).toBe(0)
    }
    let shoves = 0
    beats.slice(0, -1).forEach((b, i) => {
      const next = beats[i + 1]!
      const kept = QUICK_BLOWS.includes(b) ? 1 : 3
      for (let n = b; n <= b + kept; n++) expect(shove(n)).toBe(0)
      if (next - 1 <= b + kept) return
      shoves++
      // Up on every frame from the first free one to the top, the frame before the blow; then the leaf comes down: nothing on the blow's own frame.
      for (let n = b + kept + 1; n < next; n++) expect(shove(n)).toBeGreaterThan(shove(n - 1) + 0.01)
      expect(shove(next - 1)).toBeCloseTo(1, 9)
      expect(shove(next)).toBe(0)
      // Seen by the film (it shows the scene's even frames): at least one of its pictures has him well up, and in a long stretch two that differ.
      const seen = [...Array(next - b).keys()].map((k) => b + k).filter((n) => n % 2 === 0 && n > b + kept)
      expect(Math.max(...seen.map(shove))).toBeGreaterThan(0.6)
      if (seen.length > 2) expect(shove(seen[seen.length - 1]!) - shove(seen[0]!)).toBeGreaterThan(0.5)
    })
    expect(shoves).toBeGreaterThan(1)
  })
  it('his glass under the shove (ruling T112 a): none unless handed in; straight up and off the plate, never into the floor or the plate; higher on each shove, each top a tenth of his ball and over (T112 j); with the jolt under a fifth of his ball; under it no rock and the jolt home on the fourth frame after its blow', () => {
    const taken = (n: number): Glass => glassOf(ballAt(n))
    const args = (n: number) => [n, taken(n), leafFoot(taken(n)), HOUSE.thumps] as const
    const opts = { from: HOUSE.land, until: HOUSE.out, into: HOUSE.into }
    const up = (n: number, shove?: number): V3 => pinnedShove(...args(n), { ...opts, shove })
    const way = unit([HOUSE.into[0], HOUSE.into[1], 0])
    const beats = [HOUSE.land, ...HOUSE.thumps]
    for (let n = HOUSE.from - 3; n < HOUSE.until + 3; n += 0.5) {
      // Not handed in: nothing, and the jolt is what it was.
      expect(up(n)).toEqual([0, 0, 0])
      expect(pinnedJolt(...args(n), { ...opts, struck: HOUSE.from, shove: 0 })).toEqual(pinnedJolt(...args(n), { ...opts, struck: HOUSE.from }))
      // Handed in, even far too much: never over the kit's most, never down, never toward the plate; in step with the one number.
      const s = up(n, 400)
      expect(s[2]).toBeLessThanOrEqual(SHOVE_MOST + 1e-9)
      expect(s[2]).toBeGreaterThanOrEqual(0)
      expect(dot(s, way)).toBeLessThanOrEqual(1e-9)
      expect(len([s[0], s[1], 0])).toBeLessThanOrEqual(0.25 * s[2] + 1e-9)
      expect(s[2] > 0).toBe(shoveAt(n, HOUSE.thumps, opts) > 0)
      // What the leaf gives by is his glass's own rise.
      expect(shoveRise(n, HOUSE.thumps, { ...opts, shove: 400 })).toBe(s[2])
      expect(shoveRise(n, HOUSE.thumps, opts)).toBe(0)
      // The whole leave of his glass, the blows' jolt, the rock and the shove together: under a fifth of his ball (T64 a's measure).
      expect(len(pinnedJolt(...args(n), { ...opts, struck: HOUSE.from, push: 4, shove: 400 }))).toBeLessThan(BALL / 5)
      // What is added to the jolt is the shove and nothing else; under a shove the jolt is home on the fourth frame after its blow and the rock is not added
      // (T112 j: between the blows nothing moves but his shove and the leaf).
      const d = sub(pinnedJolt(...args(n), { ...opts, struck: HOUSE.from, shove: 16 }), pinnedJolt(...args(n), { ...opts, struck: HOUSE.from, ring: 4 }))
      expect(len(sub(d, up(n, 16)))).toBeLessThan(1e-9)
      expect(pinnedJolt(...args(n), { ...opts, struck: HOUSE.from, push: 4, shove: 16 })).toEqual(pinnedJolt(...args(n), { ...opts, struck: HOUSE.from, shove: 16 }))
      const since = n - Math.max(...[HOUSE.from, ...beats].filter((b) => b <= n), -1e9)
      if (since >= 4) expect(len(sub(pinnedJolt(...args(n), { ...opts, struck: HOUSE.from, shove: 16 }), up(n, 16)))).toBeLessThan(1e-9)
    }
    expect(SHOVE_MOST).toBeLessThan(BALL / 5)
    // Higher on each shove (three fifths, four fifths, the whole of what is handed in, with three stretches), the top on the frame before the blow, on the take's place on the blow's own frame.
    let last = 0
    beats.slice(0, -1).forEach((b, i) => {
      const next = beats[i + 1]!
      if (next - 1 <= b + (QUICK_BLOWS.includes(b) ? 1 : 3)) return
      const top = up(next - 1, 16)[2]
      expect(top).toBeCloseTo(Math.min(16, SHOVE_MOST) * (0.6 + (0.4 * i) / (beats.length - 2)), 6)
      // With the most handed in every top is a tenth of his ball and over (T112 j).
      expect(up(next - 1, 400)[2]).toBeGreaterThanOrEqual(BALL / 10)
      expect(top).toBeGreaterThan(last + 1)
      last = top
      expect(up(next, 16)).toEqual([0, 0, 0])
    })
    expect(last).toBeCloseTo(Math.min(16, SHOVE_MOST), 6)
  })
  it('his point under the shove (rulings T112 a, T112 j): without it handed in his seat is what it was; with it he comes up into the shove from the side the blow threw him to, up to about 46 degrees off the leaf\'s foot as it begins and onto it as it tops; no two of the film\'s pictures of a shove alike; a turn only', () => {
    const deg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    const eye = rough3(HOUSE.land).lens.eye as V3
    const seat = (n: number, shove?: number): Seat => { const g = glassOf(ballAt(n)); return pinned(n, g, eye, leafFoot(g), HOUSE.thumps, { from: HOUSE.land, struck: HOUSE.from, until: HOUSE.until, into: HOUSE.into, shove }) }
    const offLeaf = (n: number, shove?: number): number => { const g = glassOf(ballAt(n)); return deg(seat(n, shove).tip, sub(leafFoot(g), g.at)) }
    const at = (n: number): number => shoveAt(n, HOUSE.thumps, { from: HOUSE.land })
    for (let n = HOUSE.from; n < HOUSE.until; n++) {
      expect(seat(n, 0)).toEqual(seat(n))
      const a = seat(n), b = seat(n, 16)
      // A turn only: his place in the glass is the same with and without the shove.
      expect(len(sub(a.shift, b.shift))).toBeLessThan(1e-9)
      // Where no shove lifts him (a blow's own frame and the frames its throw is held) his seat is what it was; but for the stretch from the leaf's
      // landing to its first blow, where the fight starts at once (the next test).
      if (at(n) === 0 && !(n >= HOUSE.land && n < HOUSE.thumps[0]!)) expect(b).toEqual(a)
    }
    const beats = [HOUSE.land, ...HOUSE.thumps]
    let shoves = 0
    beats.slice(0, -1).forEach((b, i) => {
      const frames = Array.from({ length: beats[i + 1]! - b }, (_, j) => b + j).filter((n) => at(n) > 0)
      if (frames.length < 4) return
      shoves++
      // Far off the leaf's foot as the shove begins, close under it at its top.
      expect(offLeaf(frames[0]!, 16)).toBeGreaterThan(18)
      expect(offLeaf(frames[frames.length - 1]!, 16)).toBeLessThan(5)
      expect(offLeaf(frames[0]!, 16)).toBeGreaterThan(offLeaf(frames[frames.length - 1]!, 16) + 10)
      // The film shows the scene's even frames: each of its pictures of the shove has his point at another angle, by 10 degrees and over.
      const shown = frames.filter((n) => n % 2 === 0)
      for (const n of shown.slice(1)) expect(deg(seat(n, 16).tip, seat(n - 2, 16).tip)).toBeGreaterThan(10)
    })
    expect(shoves).toBeGreaterThan(1)
  })
  it('the fight starts at once (the director, 10:05 AM MT December 4): under a shove his point is UP into the leaf from its landing to its first blow, no tumble; under 30 degrees off its foot on the landing\'s frame, nearer on every frame, on it on the frame before the blow; the film\'s pictures of it not alike; a turn only; the plate\'s blow before it as it was', () => {
    const deg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
    const eye = rough3(HOUSE.land).lens.eye as V3
    const seat = (n: number, shove?: number): Seat => { const g = glassOf(ballAt(n)); return pinned(n, g, eye, leafFoot(g), HOUSE.thumps, { from: HOUSE.land, struck: HOUSE.from, until: HOUSE.until, into: HOUSE.into, shove }) }
    const offLeaf = (n: number, shove?: number): number => { const g = glassOf(ballAt(n)); return deg(seat(n, shove).tip, sub(leafFoot(g), g.at)) }
    const first = HOUSE.thumps[0]!
    expect(first - HOUSE.land).toBeGreaterThan(3)
    // Without the shove the landing throws his point far off the leaf's foot (the tumble the critic read); with it he is never 30 degrees off it.
    expect(Math.max(...Array.from({ length: first - HOUSE.land }, (_, j) => offLeaf(HOUSE.land + j)))).toBeGreaterThan(60)
    for (let n = HOUSE.land; n < first; n++) {
      expect(offLeaf(n, 16)).toBeLessThan(30)
      if (n > HOUSE.land) expect(offLeaf(n, 16)).toBeLessThan(offLeaf(n - 1, 16))
      // No frame of it turns him far from the one before: steady.
      if (n > HOUSE.land) expect(deg(seat(n, 16).tip, seat(n - 1, 16).tip)).toBeLessThan(12)
      // The film shows the scene's even frames: no two of its pictures of the stretch alike.
      if (n - 2 >= HOUSE.land && n % 2 === 0) expect(deg(seat(n, 16).tip, seat(n - 2, 16).tip)).toBeGreaterThan(8)
      expect(len(sub(seat(n, 16).shift, seat(n).shift))).toBeLessThan(1e-9)
    }
    expect(offLeaf(HOUSE.land, 16)).toBeGreaterThan(20)
    expect(offLeaf(first - 1, 16)).toBeLessThan(5)
    // Before the landing (the plate's blow and the frames after it) and from the first blow on, nothing of this is done.
    for (let n = HOUSE.from; n < HOUSE.land; n++) expect(seat(n, 16)).toEqual(seat(n))
    expect(seat(first, 16)).toEqual(seat(first))
  })
  it('the shove is behind its own switch (T112 a): with holdShove off nothing is added and his point is what it was, whatever is handed in', async () => {
    vi.resetModules()
    vi.doMock('../src/scenes/pinball/switches', () => ({ holdShove: false, holdJolt: true, holdRock: true }))
    const off = await import('../src/scenes/pinball/kit/poses-2')
    const eye = rough3(HOUSE.land).lens.eye as V3
    for (let n = HOUSE.from - 3; n < HOUSE.until + 3; n++) {
      const taken = off.glassOf(ballAt(n))
      const o = { from: HOUSE.land, until: HOUSE.out, into: HOUSE.into }
      expect(off.pinnedShove(n, taken, leafFoot(taken), HOUSE.thumps, { ...o, shove: 16 })).toEqual([0, 0, 0])
      expect(off.pinnedJolt(n, taken, leafFoot(taken), HOUSE.thumps, { ...o, struck: HOUSE.from, shove: 16 })).toEqual(off.pinnedJolt(n, taken, leafFoot(taken), HOUSE.thumps, { ...o, struck: HOUSE.from }))
      if (n >= HOUSE.from && n < HOUSE.until) expect(off.pinned(n, taken, eye, leafFoot(taken), HOUSE.thumps, { ...o, until: HOUSE.until, struck: HOUSE.from, shove: 16 })).toEqual(off.pinned(n, taken, eye, leafFoot(taken), HOUSE.thumps, { ...o, until: HOUSE.until, struck: HOUSE.from }))
    }
    vi.doUnmock('../src/scenes/pinball/switches')
  })
  it('the jolt is behind its own switch (T64 a): with holdJolt off his glass is on the take\'s place on every frame, and his act is still there', async () => {
    vi.resetModules()
    vi.doMock('../src/scenes/pinball/switches', () => ({ holdJolt: false }))
    const off = await import('../src/scenes/pinball/kit/poses-2')
    for (let n = HOUSE.from - 3; n < HOUSE.until + 3; n++) {
      const taken = off.glassOf(ballAt(n))
      expect(off.pinnedJolt(n, taken, leafFoot(taken), HOUSE.thumps, { from: HOUSE.from, until: HOUSE.out, into: HOUSE.into })).toEqual([0, 0, 0])
      const seat = off.pinned(n, taken, [taken.at[0] + 300, taken.at[1] - 900, taken.at[2] + 350], leafFoot(taken), HOUSE.thumps, { from: HOUSE.from, until: HOUSE.until, into: HOUSE.into })
      expect(len(seat.tip)).toBeCloseTo(1, 6)
    }
    vi.doUnmock('../src/scenes/pinball/switches')
  })
  it('a BUILT throw (T116 a (1)): thrown over two film pictures, held dying, once past his line and then still; no frame is a cut of his pose', () => {
    // The share of the throw by the frames since the blow: half and more on the blow's frame, growing to whole on `build`, never whole in one frame.
    const k = (t: number): number => builtThrow(t, 2, 3, 10)
    expect(k(-1)).toBe(0)
    expect(k(0)).toBeGreaterThan(0.4)
    expect(k(0)).toBeLessThan(0.6)
    expect(k(1)).toBeGreaterThan(k(0))
    expect(k(2)).toBeCloseTo(1, 9)
    // The law of every blow: still held on the name's frame and the three after, dying.
    expect(k(3)).toBeLessThan(k(2))
    expect(k(3)).toBeGreaterThan(0.7)
    // Once past his line: the sign changes once, the far side is `past` of the throw at the most, and he is dead on his line from `hold + ring` on.
    let flips = 0, least = 0
    for (let t = 3; t <= 16; t += 0.05) { if (Math.sign(k(t)) < 0 && Math.sign(k(t - 0.05)) > 0) flips++; if (Math.sign(k(t)) > 0 && Math.sign(k(t - 0.05)) < 0) flips++; least = Math.min(least, k(t)) }
    expect(flips).toBe(1)
    expect(least).toBeLessThan(-0.15)
    expect(least).toBeGreaterThan(-0.19)
    for (let t = 13; t < 40; t++) expect(k(t)).toBe(0)
    // No step of one frame is more than the blow's own first: the film's every second frame never shows the throw whole from nothing.
    for (let t = 0; t <= 14; t++) expect(Math.abs(k(t + 1) - k(t))).toBeLessThanOrEqual(k(0) + 1e-9)
    // THE SETTLE IS SPREAD (ruling T123: "over four frames or more, no snap in one"): after the hold no frame takes a quarter of the throw, no picture of the
    // film (every second frame) half of it; he is four frames and more on the way back to his line and it is never one jump.
    for (let t = 3; t <= 14; t++) expect(Math.abs(k(t + 1) - k(t))).toBeLessThan(0.25)
    for (let t = 2; t <= 14; t++) expect(Math.abs(k(t + 2) - k(t))).toBeLessThan(0.5)
    expect([4, 5, 6, 7].every((t) => k(t) > 0 && k(t) < k(t - 1))).toBe(true)
    // A shorter ring is the same shape, quicker.
    expect(builtThrow(3 + 8 * 0.625, 2, 3, 8)).toBeCloseTo(-0.18, 9)
    expect(builtThrow(11, 2, 3, 8)).toBe(0)
    // In `knocked` and in `facing`: the same shape on his point, a turn and a press to the glass only, and nothing of it is left afterwards.
    const g = glassAt(100), s = aimed(g, eye, [0, 0, 0])
    const off = (t: number): number => { const a = knocked(s, 100 + t, [{ n: 100, way: [1, 0, 0], turn: 1, build: 2 }], { hold: 3, ring: 10, swing: 2.2 }); ok(a, g); return Math.acos(Math.max(-1, Math.min(1, dot(a.tip, s.tip)))) }
    expect(off(0)).toBeCloseTo(2.2 * k(0), 6)
    expect(off(2)).toBeCloseTo(2.2, 6)
    expect(off(6)).toBeCloseTo(2.2 * Math.abs(k(6)), 6)
    expect(knocked(s, 113, [{ n: 100, way: [1, 0, 0], turn: 1, build: 2 }], { hold: 3, ring: 10 })).toEqual(s)
    // His press to the glass never goes to the other side of it when his point swings past his line.
    for (let t = 0; t <= 13; t++) expect(dot(knocked(s, 100 + t, [{ n: 100, way: [1, 0, 0], build: 2 }], { hold: 3, ring: 10 }).shift, [1, 0, 0])).toBeGreaterThanOrEqual(0)
    // A blow with no `build` is what it was.
    expect(knocked(s, 102, [{ n: 100, way: [1, 0, 0] }], { hold: 3 })).toEqual(knocked(s, 102, [{ n: 100, way: [1, 0, 0], build: undefined }], { hold: 3 }))
    const one = (n: number, build?: number): Comer[] => [{ at: [path(n)[0] + 300, -3300, -240], from: 85, hit: 100, way: [-1, 0, 0], ...(build === undefined ? {} : { build }) }]
    const turnOf = (a: Seat, b: Seat): number => Math.acos(Math.max(-1, Math.min(1, dot(a.tip, b.tip))))
    const f = (n: number, build?: number): Seat => facing(n, glassAt(100), eye, one(100, build), { hold: 3, ring: 6, back: 4, rest: s })
    // On the blow's frame he is thrown half; without `build` the old shape throws him seven tenths.
    expect(turnOf(f(100, 2), f(99, 2))).toBeLessThan(turnOf(f(100), f(99)))
    expect(turnOf(f(102, 2), f(99, 2))).toBeGreaterThan(turnOf(f(100, 2), f(99, 2)))
    expect(f(125, 2)).toEqual(s)
  })
  it('he hunts in the fall (T116 a (2)): a few degrees to each side of his line, no two film pictures alike, nothing on its first and last frame, a turn only', () => {
    const g = glassAt(60), s = aimed(g, eye, [0, -2000, 0])
    const o = { from: 50, until: 58, wide: 0.14, beat: 8 }
    expect(hunting(s, 50, o)).toBe(s)
    expect(hunting(s, 58, o)).toBe(s)
    expect(hunting(s, 40, o)).toBe(s)
    let left = 0, right = 0, most = 0
    for (let n = 51; n < 58; n++) {
      const h = hunting(s, n, o)
      ok(h, g)
      expect(h.face).toEqual(s.face)
      const a = Math.atan2(dot(cross3(s.tip, h.tip), s.face), dot(s.tip, h.tip))
      if (a > 0.03) left++
      if (a < -0.03) right++
      most = Math.max(most, Math.abs(a))
    }
    // To both sides, and never more than the width asked.
    expect(left).toBeGreaterThan(0)
    expect(right).toBeGreaterThan(0)
    expect(most).toBeLessThanOrEqual(0.14)
    expect(most).toBeGreaterThan(0.06)
    // The film's pictures (every second frame) are not one pose.
    expect(hunting(s, 52, o).tip).not.toEqual(hunting(s, 54, o).tip)
    expect(hunting(s, 54, o).tip).not.toEqual(hunting(s, 56, o).tip)
  })
  it('coming round from a seat, `soft`: slow at both ends, so a half turn under a blow is not a snap of one frame; the ends are the same', () => {
    const from = held(40, glassAt(40), eye, [20, -1400, 100])
    const r = (n: number, soft: boolean): Seat => ride(n, glassAt(40), eye, { since: 40, from, over: 6, soft })
    expect(r(40, true)).toEqual(from)
    expect(r(46, true)).toEqual(r(46, false))
    const turnOf = (a: Seat, b: Seat): number => Math.acos(Math.max(-1, Math.min(1, dot(a.tip, b.tip))))
    // The first frame of the turn: soft is a small part of it, the old shape nearly half.
    expect(turnOf(r(41, true), from)).toBeLessThan(0.5 * turnOf(r(41, false), from))
  })
})
