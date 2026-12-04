import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import plan5 from '../src/scenes/pinball/take-plan-span5-save.json'
import * as L from '../src/table/layout'
import { ballAt, frameOf, rateAt, take } from '../src/scenes/pinball/kit/path'
import { makeSim } from '../pipeline/change002/pinball-sim.mjs'
import { span5 } from '../pipeline/change002/pinball-take-span5.mjs'
import { boutName, saveName, trackAt } from '../pipeline/change002/pinball-take-bout.mjs'


// The save (take-plan-span5-save.json: the bout's plan with its switch hqSave on, ruling T129 c part c), reckoned here by the span's own module from a
// stand-in click3 on the Street; and, once the take holds the save, the same laws read from the take.
type V = number[]
const fps = plan.fps.v
const g = plan.slope.v
const full = plan.full.v
const deg = 180 / Math.PI
const sub = (a: V, b: V): V => [a[0]! - b[0]!, a[1]! - b[1]!]
const len = (a: V): number => Math.hypot(a[0]!, a[1]!)
const unit = (a: V): V => [a[0]! / len(a), a[1]! / len(a)]
const dot = (a: V, b: V): number => a[0]! * b[0]! + a[1]! * b[1]!
const root1 = (f: (x: number) => number, lo: number, hi: number): number => {
  let a = f(lo)
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; const m = f(mid); if ((a < 0) === (m < 0)) { lo = mid; a = m } else hi = mid }
  return (lo + hi) / 2
}
const roll = (a: V, b: V, speed: number) => {
  const d = sub(b, a)
  let T = len(d) / speed
  for (let i = 0; i < 20; i++) T *= len([d[0]! / T, d[1]! / T - 0.5 * g * T]) / speed
  const v0 = [d[0]! / T, d[1]! / T - 0.5 * g * T]
  return { T, v0, v1: [v0[0]!, v0[1]! + g * T] }
}
interface Piece { t: number; a: number[] }
interface Leg { t: number; k: string; st: string; id?: string; p?: V; v?: V; acc?: V; z?: number; c?: V; r?: number; th?: { t: number; a: number[] }[] }
const S = makeSim(L, g, 0.5, fps, () => L.FLIP.rest)
const reckon = (t0: number, file = 'take-plan-span5-save.json') => {
  const legs: Leg[] = []
  const names: { name: string; t: number; kind: string; id?: string }[] = []
  const causes: { name: string; t0: number; t1: number }[] = []
  const stops: [number, number][] = []
  const P = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, (v as { v: unknown }).v]))
  const H = {
    L, S, P, g, fps, R: 0.5, legs, causes, notes: [] as unknown[],
    name: (n: string, t: number, kind: string, id?: string) => names.push({ name: n, t, kind, ...(id ? { id } : {}) }),
    roll, frame: (t: number) => Math.ceil(t * fps - 1e-6), add: (a: V, b: V, k = 1): V => [a[0]! + b[0]! * k, a[1]! + b[1]! * k], sub, len, unit,
    angle: (a: V, b: V) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * deg, root1, f3: (v: number) => Math.round(v * 1000) / 1000,
    stop: (t: number, n: number) => stops.push([t, n]),
  }
  const out = span5(H, { t: t0, p: [12, 45.25] }, file) as unknown as { tEnd: number; slung: { back: { save?: { track: Piece[]; flipper: { id: string; index: number }; end: { tDead: number; near: number } } } } }
  const when = (n: string): number => names.find((x) => x.name === n)!.t
  return { legs, names, causes, stops, out, when }
}



describe('the pinball take, the save: the door throws him at the drain and a dead Corporate flipper wakes and bats him back, twice', () => {
  const r = reckon(13)
  const post = L.holdOf('corporate.revolving').c as V
  const bats = plan5.saveBats.v
  const k0 = 2 + plan5.boutRounds.v.length
  const flip = L.table.flippers.find((f) => f.id === plan5.saveFlipper.v)!
  const sv = r.out.slung.back.save!
  const head = (L.railOf('chute.corporate')!.points as V[])[0]!.slice(0, 2)
  const tC0 = r.when(boutName('doorCatch', k0 - 1))
  const last = saveName('doorHurl', bats.length + 1)
  const legs = r.legs.filter((x) => x.t >= tC0 - 1e-12 && x.t < r.when('drainIn') - 1e-12)
  const turn = (c: Leg, u: number): number => { const [a, w, h] = c.th![0]!.a as [number, number, number]; return a + w * u + h * u * u }
  const pace = (c: Leg, u: number): number => { const [, w, h] = c.th![0]!.a as [number, number, number]; return (w + 2 * h * u) * c.r! }
  const on = (c: Leg, u: number): V => [post[0]! + c.r! * Math.cos(turn(c, u)), post[1]! + c.r! * Math.sin(turn(c, u))]
  const moving = makeSim(L, g, 0.5, fps, (i: number, time: number) => (i === flip.index ? trackAt(sv.track, time) : L.FLIP.rest))
  const bat = (i: number) => {
    const n = i + 1
    const [carry, down, up] = legs.slice(3 * i, 3 * i + 3) as [Leg, Leg, Leg]
    return { n, q: bats[i]!, carry, down, up, next: legs[3 * i + 3]!, t0: i === 0 ? tC0 : r.when(boutName('doorCatch', k0 + i - 1)), tH: r.when(saveName('doorHurl', n)), tB: r.when(saveName('saveBat', n)), tC: r.when(boutName('doorCatch', k0 + i)) }
  }
  const all = bats.map((_, i) => bat(i))

  it('is on only in its own plan, behind the bout, and names its contacts in their order: the throws and the flipper\'s waking and dying cues, the bats and the catches blows', () => {
    expect(plan5.hqBout.v).toBe(true)
    expect(plan5.hqSave.v).toBe(true)
    expect(saveName('saveBat', 1)).toBe('saveBat.1')
    expect(flip.tier).toBe(0)
    expect(legs.map((x) => x.k + ' ' + x.st)).toEqual([...bats.flatMap(() => ['carry door', 'free roll', 'free roll']), 'carry door', 'free roll'])
    const order = [boutName('doorCatch', k0 - 1), saveName('doorHurl', 1), 'flipperWake', saveName('saveBat', 1), boutName('doorCatch', k0), ...bats.slice(1).flatMap((_, j) => [saveName('doorHurl', j + 2), saveName('saveBat', j + 2), boutName('doorCatch', k0 + j + 1)]), last, 'drainIn', 'pipeIn']
    for (let i = 1; i < order.length; i++) expect(r.when(order[i]!)).toBeGreaterThan(r.when(order[i - 1]!))
    const kind = (n: string) => r.names.filter((x) => x.name === n).map((x) => x.kind + ' ' + x.id)
    for (const x of all) {
      expect(kind(saveName('doorHurl', x.n))).toEqual(['cue corporate.revolving'])
      expect(kind(saveName('saveBat', x.n))).toEqual(['blow ' + flip.id])
      expect(kind(boutName('doorCatch', k0 + x.n - 1))).toEqual(['blow corporate.revolving'])
    }
    expect(kind(last)).toEqual(['cue corporate.revolving'])
    expect(kind('flipperWake')).toEqual(['cue ' + flip.id])
    expect(kind('flipperDead')).toEqual(['cue ' + flip.id])
    // the last throw carries the save's name in place of the sling's
    expect(r.names.some((x) => x.name === 'doorSling')).toBe(false)
    // by the bout's own plan none of it is there, and that plan's span is what it was up to the last catch
    const bout = reckon(13, 'take-plan-span5-bout.json')
    expect(bout.names.some((x) => /^(doorHurl|saveBat|flipperWake|flipperDead)/.test(x.name))).toBe(false)
    expect(bout.names.some((x) => x.name === 'doorSling')).toBe(true)
    expect(bout.out.slung.back.save).toBe(undefined)
    expect(bout.legs.filter((x) => x.t < tC0 - 1e-12)).toEqual(r.legs.filter((x) => x.t < tC0 - 1e-12))
    expect(bout.stops).toEqual(r.stops.slice(0, bout.stops.length))
  })

  it('each throw: the wing takes him round, his pace rising from half or more to the full, and lets him go along its circle at the drain\'s head', () => {
    for (const x of all) {
      expect(x.carry.t).toBe(x.t0)
      expect(x.carry.c).toEqual(post)
      expect(pace(x.carry, 0)).toBeGreaterThanOrEqual(full / 2)
      expect(pace(x.carry, 0)).toBeLessThanOrEqual(full)
      expect(pace(x.carry, x.tH - x.t0)).toBeCloseTo(plan5.saveOut.v * full, 9)
      for (let j = 1; j <= 20; j++) expect(pace(x.carry, ((x.tH - x.t0) * j) / 20)).toBeGreaterThanOrEqual(pace(x.carry, ((x.tH - x.t0) * (j - 1)) / 20))
      expect(turn(x.carry, x.tH - x.t0) - turn(x.carry, 0)).toBeGreaterThan(0)
      expect(turn(x.carry, x.tH - x.t0) - turn(x.carry, 0)).toBeLessThan(2 * Math.PI)
      const th = turn(x.carry, x.tH - x.t0)
      expect(x.down.t).toBe(x.tH)
      expect(x.down.p![0]).toBeCloseTo(on(x.carry, x.tH - x.t0)[0]!, 9)
      expect(x.down.p![1]).toBeCloseTo(on(x.carry, x.tH - x.t0)[1]!, 9)
      expect(x.down.v![0]).toBeCloseTo(-Math.sin(th) * plan5.saveOut.v * full, 9)
      expect(x.down.v![1]).toBeCloseTo(Math.cos(th) * plan5.saveOut.v * full, 9)
      expect(x.down.acc).toEqual([0, g])
      // the line runs onto the drain's head
      const [vx, vy] = x.down.v as [number, number]
      const u = (-vy + Math.sqrt(vy * vy + 2 * g * (head[1]! - x.down.p![1]!))) / g
      expect(x.down.p![0]! + vx * u).toBeCloseTo(head[0]!, 6)
      expect(r.causes.find((c) => c.name === saveName('doorHurl', x.n))).toEqual({ name: saveName('doorHurl', x.n), t0: x.t0, t1: x.tH })
    }
  })

  it('each bat: with the flippers at rest that line passes between their tips; the flipper in its swing stands in it and he strikes the flipper first, on the plan\'s frame', () => {
    for (const x of all) {
      const free = S.fly(x.down.p!, x.down.v!, 0, x.tH, 0.2, null)
      expect(free === null || (plan5.outThrough.v as string[]).includes(free.th.id)).toBe(true)
      const h = moving.fly(x.down.p!, x.down.v!, 0, x.tH, 0.2, null)!
      expect(h.th.id).toBe(flip.id)
      expect(Math.abs(x.tH + h.T - x.tB)).toBeLessThan(1 / (fps * 16))
      expect((x.tB - x.t0) * fps).toBeCloseTo(x.q.batFrames, 6)
      expect(x.up.t).toBe(x.tB)
      // the flipper is the plan's degrees up its swing on the bat's moment, and swinging up
      expect(trackAt(sv.track, x.tB)).toBeCloseTo(x.q.at, 6)
      expect(trackAt(sv.track, x.tB + 1e-4)).toBeLessThan(trackAt(sv.track, x.tB))
      expect(x.q.at).toBeLessThan(L.FLIP.rest)
      expect(x.q.at).toBeGreaterThan(L.FLIP.up)
    }
  })

  it('each bat: he leaves inside the kick\'s cone off the flipper\'s face at half pace or more, faster than the face comes on, and the second bat is the harder', () => {
    const still = (a: number) => makeSim(L, g, 0.5, fps, (i: number) => (i === flip.index ? a : L.FLIP.rest))
    for (const x of all) {
      const h = still(x.q.at).fly(x.down.p!, x.down.v!, 0, x.tH, 0.2, null)!
      expect(x.up.p![0]).toBeCloseTo(h.p[0]!, 9)
      expect(x.up.p![1]).toBeCloseTo(h.p[1]!, 9)
      const off = Math.acos(dot(unit(x.up.v!), h.n)) * deg
      expect(off).toBeCloseTo(Math.abs(x.q.off), 6)
      expect(off).toBeLessThanOrEqual(plan.kickCone.v)
      expect(len(x.up.v!)).toBeGreaterThanOrEqual(full / 2)
      expect(len(x.up.v!)).toBeLessThanOrEqual(full)
      // up the table, back at the door
      expect(x.up.v![1]).toBeLessThan(0)
      // flown against the swinging flipper he is clear of it all the way to the door
      expect(moving.fly(x.up.p!, x.up.v!, 0, x.tB, x.tC - x.tB - 1 / (fps * 8), moving.thing(0, flip.id))).toBe(null)
    }
    for (let i = 1; i < all.length; i++) {
      expect(len(all[i]!.up.v!)).toBeGreaterThan(len(all[i - 1]!.up.v!))
      expect(all[i]!.q.swing).toBeLessThan(all[i - 1]!.q.swing)
    }
  })

  it('each catch: batted back he meets the door\'s circle on the plan\'s frame, part of his way against the wing\'s turning', () => {
    for (const x of all) {
      const u = x.tC - x.tB
      expect(u * fps).toBeCloseTo(x.q.catchFrames, 6)
      const at = [x.up.p![0]! + x.up.v![0]! * u, x.up.p![1]! + x.up.v![1]! * u + 0.5 * g * u * u]
      expect(x.next.t).toBe(x.tC)
      expect(len(sub(at, post))).toBeCloseTo(x.next.r!, 6)
      expect(on(x.next, 0)[0]).toBeCloseTo(at[0]!, 6)
      expect(on(x.next, 0)[1]).toBeCloseTo(at[1]!, 6)
      const th = turn(x.next, 0)
      const against = -dot(unit([x.up.v![0]!, x.up.v![1]! + g * u]), [-Math.sin(th), Math.cos(th)])
      expect(against).toBeGreaterThanOrEqual(x.q.headOn)
      expect(against).toBeGreaterThan(0.5)
    }
  })

  it('the flipper\'s own track: at rest till it wakes, up after each bat, back at rest before the next waking, up from the last bat till it falls dead on the last throw', () => {
    const t = sv.track
    expect(sv.flipper).toEqual({ id: flip.id, index: flip.index })
    expect(t[0]).toEqual({ t: 0, a: [L.FLIP.rest] })
    for (let i = 1; i < t.length; i++) expect(t[i]!.t).toBeGreaterThanOrEqual(t[i - 1]!.t)
    // no jump at any joint
    for (let i = 1; i < t.length; i++) expect(trackAt(t.slice(0, i), t[i]!.t)).toBeCloseTo(t[i]!.a[0]!, 6)
    const tWake = r.when('flipperWake')
    expect(trackAt(t, tWake - 1e-6)).toBe(L.FLIP.rest)
    expect(tWake).toBeLessThan(all[0]!.tB)
    expect(tWake).toBeGreaterThan(all[0]!.tH)
    all.forEach((x, i) => {
      expect(trackAt(t, x.tC)).toBeCloseTo(L.FLIP.up, 6)
      // its swing begins from rest, so early that it is the plan's degrees up on the bat's moment
      const tSwing = x.tB - ((x.q.at - L.FLIP.rest) / (L.FLIP.up - L.FLIP.rest)) * x.q.swing
      expect(trackAt(t, tSwing - 1e-6)).toBe(L.FLIP.rest)
      if (i === 0) expect(tSwing).toBeCloseTo(tWake, 9)
      else expect(tSwing).toBeGreaterThan(all[i - 1]!.tC)
    })
    const tH = r.when(last)
    const tDead = r.when('flipperDead')
    expect(tDead).toBeCloseTo(tH + plan5.saveDeadAfter.v / fps, 9)
    expect(sv.end.tDead).toBe(tDead)
    expect(trackAt(t, tDead - 1e-6)).toBeCloseTo(L.FLIP.up, 6)
    expect(trackAt(t, tDead + plan5.saveFall.v + 1e-6)).toBeCloseTo(L.FLIP.rest, 6)
    expect(t[t.length - 1]).toEqual({ t: tDead + plan5.saveFall.v, a: [L.FLIP.rest] })
  })

  it('keeps the clock: the first bat stands three, the first catch two, the last catch three, no other, and none on a throw; the hard blows on even frames, six frames apart or more', () => {
    const mine = [...all.flatMap((x) => [...(x.q.stop ? [[x.tB, x.q.stop]] : []), [x.tC, x.q.catchStop]])]
    expect(r.stops.slice(r.stops.length - mine.length)).toEqual(mine)
    expect(r.stops.length).toBe(2 + plan5.boutRounds.v.length + all.reduce((s, x) => s + (x.q.stop ? 2 : 1), 0))
    for (let i = 1; i < r.stops.length; i++) expect(r.stops[i]![0]!).toBeGreaterThan(r.stops[i - 1]![0]!)
    expect(bats.map((q) => q.stop ?? 0)).toEqual([3, ...bats.slice(1).map(() => 0)])
    expect(bats.map((q) => q.catchStop)).toEqual([...bats.slice(1).map(() => 2), 3])
    // a stand lies only on a blow: the throws are cues and carry none (ruling T129 n)
    expect(plan5.saveLastStop.v).toBe(0)
    // each catch stands two and lies on an even frame: so does the next bat, and the catch after it
    let stood = 2
    for (const q of bats) {
      expect((stood + q.batFrames) % 2).toBe(0)
      expect(((q.stop ?? 0) + q.catchFrames) % 2).toBe(0)
      expect(stood + q.batFrames).toBeGreaterThanOrEqual(6)
      expect((q.stop ?? 0) + q.catchFrames).toBeGreaterThanOrEqual(6)
      stood = q.catchStop
    }
    const film = 2 + bats.reduce((s, q) => s + q.batFrames + (q.stop ?? 0) + q.catchFrames + q.catchStop, 0) - 2 + 2 + plan5.saveLastFrames.v + plan5.saveLastStop.v
    expect(film).toBeLessThanOrEqual(90)
  })

  it('ends in the drain: on the last throw the flipper falls dead and he passes its tip, nothing struck, at any phase of the clock; the tower pays from the last catch; the take ends before an even frame', () => {
    for (let i = 0; i < 3; i++) {
      const q = i === 0 ? r : reckon(13 + i / (fps * 3))
      const s = q.out.slung.back.save!
      const mv = makeSim(L, g, 0.5, fps, (j: number, time: number) => (j === flip.index ? trackAt(s.track, time) : L.FLIP.rest))
      const tL = q.when(boutName('doorCatch', k0 + bats.length - 1))
      const tH = q.when(last)
      expect((tH - tL) * fps).toBeCloseTo(plan5.saveLastFrames.v, 6)
      expect(q.causes.find((x) => x.name === last)).toEqual({ name: last, t0: tL, t1: tH })
      const slung = q.legs.filter((x) => x.t < q.when('drainIn') - 1e-12).pop()!
      expect(slung.t).toBe(tH)
      expect(len(slung.v!)).toBeCloseTo(full, 9)
      expect(Math.abs(Math.atan2(slung.v![0]!, slung.v![1]!)) * deg).toBeLessThan(5)
      const hit = mv.fly(slung.p!, slung.v!, 0, tH, q.when('drainIn') - tH - 1 / (fps * 8), null)
      expect(hit === null || (plan5.outThrough.v as string[]).includes(hit.th.id)).toBe(true)
      expect(s.end.near).toBeGreaterThan(0.05)
      expect(q.when('window.1') - tL).toBeCloseTo(plan5.payAfter.v / fps, 9)
      expect(q.when('windowsRoof')).toBeLessThan(q.when('pipeIn'))
      // the plan's word for the pipe's frames more: the span finds them, and the take's end falls a hundredth of a frame before an even frame
      expect(plan5.pipeGiveMore.v).toBe('even')
      const end = q.out.tEnd * fps + plan5.pipeEvenShort.v
      expect(Math.abs(end - 2 * Math.round(end / 2))).toBeLessThan(1e-6)
    }
  }, 120000)

  // read from the take itself as soon as it holds the save
  const inTake = take.names.some((x) => x.name === saveName('saveBat', 1))
  it.skipIf(!inTake)('holds in the take: the hard blows on even frames, the take standing only on its named stands, he never under half pace between them', () => {
    const hard = all.flatMap((x) => [saveName('saveBat', x.n), boutName('doorCatch', k0 + x.n - 1)])
    for (const n of hard) expect(frameOf(n) % 2).toBe(0)
    const seq = [boutName('doorCatch', k0 - 1), ...hard]
    for (let i = 1; i < seq.length; i++) expect(frameOf(seq[i]!) - frameOf(seq[i - 1]!)).toBeGreaterThanOrEqual(6)
    const a = frameOf(boutName('doorCatch', k0 - 1)) + 2
    const z = frameOf('drainIn')
    const stands = [...all.flatMap((x) => [...Array.from({ length: x.q.stop ?? 0 }, (_, j) => frameOf(saveName('saveBat', x.n)) + j), ...Array.from({ length: x.q.catchStop }, (_, j) => frameOf(boutName('doorCatch', k0 + x.n - 1)) + j)]), ...Array.from({ length: plan5.saveLastStop.v }, (_, j) => frameOf(last) + j)]
    const still: number[] = []
    for (let n = a; n < z; n++) if (rateAt(n) === 0) still.push(n)
    expect(still).toEqual(stands)
    const moved = (n: number): number => Math.hypot(ballAt(n).x - ballAt(n - 1).x, ballAt(n).y - ballAt(n - 1).y)
    for (let n = a + 1; n <= z; n++) if (!still.includes(n - 1) && rateAt(n - 1) >= 1) expect(moved(n)).toBeGreaterThan((0.45 * full) / fps)
    expect(frameOf('out') % 2).toBe(0)
  })
})
