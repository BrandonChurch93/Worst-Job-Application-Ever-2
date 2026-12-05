import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import plan from '../src/scenes/pinball/take-plan-plates.json'
import jar from '../src/scenes/pinball/take-plan-jar.json'

// The plates' lap, tried in the take's own tool by tools/zz-pin_take_6/trial.mjs (no file of the tool is changed) on the eleventh lay: with no word,
// with the jar's word alone, and with both (the plates' lap, then the jar's: the lap the bout would lay after the plates' cannot follow its catch).
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Leg = { t: number; k: string; st?: string; p?: number[]; v?: number[]; c?: number[]; th?: { t: number; a: number[] }[] }
type Take = { length: number; fps: number; full: number; names: Name[]; clock: Span[]; legs: Leg[] }

const dir = mkdtempSync(path.join(tmpdir(), 'plates-'))
const run = (words: string[]): string => {
  const out = path.join(dir, (words.join('-') || 'off') + '.json')
  const env = { ...process.env }
  for (const k of ['TAKE_STRIKER', 'TAKE_END', 'TAKE_PAY_STEPS', 'TAKE_JAR', 'TAKE_JAR_SEEK', 'TAKE_PLATES', 'TAKE_PLATES_SEEK']) delete env[k]
  for (const w of words) env[w] = '1'
  const r = spawnSync('node', ['tools/zz-pin_take_6/trial.mjs', 'eleventh', 'pipe', out], { env, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  return readFileSync(out, 'utf8')
}
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const offText = run([])
const before = JSON.parse(run(['TAKE_JAR'])) as Take
const take = JSON.parse(run(['TAKE_PLATES', 'TAKE_JAR'])) as Take
const k = plan.lap.v
const road = plan.road.v
const fling = plan.names.v.fling + '.' + k, caught = plan.names.v.catch + '.' + k
const lap = [...road.map((x) => x.name), caught]
const at = (name: string, of: Take = take): Name => of.names.find((x) => x.name === name)!
const row = (x: Name) => [x.name, x.kind, x.id]
const door = take.legs.find((l) => l.k === 'carry' && l.st === 'door')!.c!

describe('the plates\' lap, behind its word, on the eleventh lay', () => {
  it('is off in its plan, and with it off the take is the lay that stands, bit for bit', () => {
    expect(plan.thePlates.v).toBe(false)
    expect(jar.theJar.v).toBe(false)
    expect(md5(offText)).toBe(md5(readFileSync('src/scenes/pinball/take-eleventh-pipe.json', 'utf8')))
  })
  it('names the letting go, the plate that falls, the wire\'s end and the catch, each blow on its own thing, in the plan\'s order', () => {
    const i = take.names.findIndex((x) => x.name === fling)
    expect(take.names.slice(i, i + 1 + lap.length).map(row)).toEqual([[fling, 'cue', 'corporate.revolving'], ...road.map((x) => [x.name, 'blow', x.on]), [caught, 'blow', 'corporate.revolving']])
    expect(new Set(road.map((x) => x.on)).size).toBe(road.length)
    expect(road[0]!.on).toMatch(/^corporate\.boardroom\.drop\.[1-5]$/)
  })
  it('sets every blow of the lap on an even frame, four frames or more after the blow before, and the plate\'s blow the plan\'s frames after the catch before', () => {
    const last = take.names[take.names.findIndex((x) => x.name === fling) - 1]!
    expect(last.kind).toBe('blow')
    const ns = [last.n, ...lap.map((x) => at(x).n)]
    for (const n of ns) expect(n % 2).toBe(0)
    for (let i = 1; i < ns.length; i++) expect(ns[i]! - ns[i - 1]!).toBeGreaterThanOrEqual(4)
    const stood = take.clock.filter((c) => c.n >= last.n && c.r1 === 0).length ? take.clock.find((c) => c.n > last.n && c.r1 !== 0)!.n - last.n : 0
    expect(plan.plateFrames.v).toContain(ns[1]! - last.n - stood)
  })
  it('stands the plan\'s frames on the plate and on the catch, and nowhere else in the lap', () => {
    const a = at(lap[0]!).n, b = at(caught).n
    const stands = take.clock.filter((c, i) => c.r1 === 0 && c.n >= a && c.n <= b && take.clock[i + 1]!.n > c.n).map((c) => [c.n, take.clock[take.clock.indexOf(c) + 1]!.n - c.n])
    expect(stands).toEqual([[a, road[0]!.stop], [b, plan.catchStop.v]])
  })
  it('lets him go no harder than the plan\'s most, halves his pace on the plate, and keeps him at the plan\'s least pace or faster', () => {
    const t0 = at(fling).t, t1 = at(caught).t
    const flights = take.legs.filter((l) => l.t >= t0 - 1e-9 && l.t < t1 - 1e-9)
    expect(flights.map((l) => l.k)).toEqual(['free', 'free', 'free'])
    const pace = (l: Leg) => Math.hypot(l.v![0]!, l.v![1]!) / take.full
    expect(pace(flights[0]!)).toBeCloseTo(plan.out.v, 6)
    expect(plan.out.v).toBeLessThanOrEqual(plan.most.v)
    for (const l of flights.slice(1)) expect(pace(l)).toBeGreaterThanOrEqual(plan.least.v)
    // on the plate he has his pace at the letting go and what the fall has added; he leaves with the plan's part of it
    const g = 8, T = at(lap[0]!).t - t0
    const vIn = Math.hypot(flights[0]!.v![0]!, flights[0]!.v![1]! + g * T)
    expect(pace(flights[1]!) * take.full).toBeCloseTo(vIn * road[0]!.keep, 4)
  })
  it('lets him go and catches him on the door\'s down-table side, the wing meeting him head on', () => {
    const t0 = at(fling).t, t1 = at(caught).t
    const out = take.legs.find((l) => l.k === 'free' && Math.abs(l.t - t0) < 1e-6)!
    expect(out.p![1]! - door[1]!).toBeGreaterThan(0)
    expect(out.v![0]!).toBeLessThan(0)
    expect(out.v![1]!).toBeLessThan(0)
    const carry = take.legs.find((l) => l.k === 'carry' && l.st === 'door' && Math.abs(l.t - t1) < 1e-6)!
    const th = carry.th![0]!.a[0]!
    expect(Math.sin(th)).toBeGreaterThan(0)
    const home = take.legs.filter((l) => l.k === 'free' && l.t < t1 - 1e-9).pop()!
    const T = t1 - home.t, v = [home.v![0]!, home.v![1]! + 8 * T]
    const against = -(v[0]! * -Math.sin(th) + v[1]! * Math.cos(th)) / Math.hypot(v[0]!, v[1]!)
    expect(against).toBeGreaterThanOrEqual(plan.headOn.v)
  })
  it('runs the clock at nine tenths of true pace or faster through the lap, save between the plate and the wire\'s end, where it may fall to eight tenths', () => {
    const a = at(fling).n, p = at(lap[0]!).n, w = at(lap[1]!).n, b = at(caught).n
    for (const c of take.clock) if (c.n >= a && c.n < b && c.r1 !== 0) expect(c.r1).toBeGreaterThanOrEqual(c.n >= p && c.n < w ? 0.8 : 0.9)
  })
  it('leaves every name before the lap on its frame, and the jar\'s lap and all after it as they were without the plates, every blow later by the same frames', () => {
    const i0 = before.names.findIndex((x) => x.name === fling), i1 = take.names.findIndex((x) => x.name === fling)
    expect(take.names.slice(0, i1)).toEqual(before.names.slice(0, i0))
    const j0 = before.names.findIndex((x) => x.name === caught), j1 = take.names.findIndex((x) => x.name === caught)
    const more = take.length - before.length
    expect(more % 2).toBe(0)
    // (the letting go of the lap after it is a cue inside the door, and the wing's way to it from this catch is not the way from the other)
    const next = jar.names.v.fling + '.' + (k + 1)
    expect(take.names.slice(j1).map((x) => [...row(x), x.name === next ? 0 : x.n])).toEqual(before.names.slice(j0).map((x) => [...row(x), x.name === next ? 0 : x.n + more]))
    expect(Math.abs(at(next).n - at(next, before).n - more)).toBeLessThanOrEqual(2)
    expect(take.names.some((x) => x.name === jar.names.v.kick)).toBe(true)
  })
})
