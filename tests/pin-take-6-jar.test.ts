import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import plan from '../src/scenes/pinball/take-plan-jar.json'

// The jar's lap, tried in the take's own tool by tools/zz-pin_take_6/trial.mjs (no file of the tool is changed) on the eleventh lay: once with the word
// off, once on.
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Leg = { t: number; k: string; st?: string; p?: number[]; v?: number[] }
type Take = { length: number; fps: number; full: number; names: Name[]; clock: Span[]; legs: Leg[] }

const dir = mkdtempSync(path.join(tmpdir(), 'jar-'))
const run = (on: boolean): string => {
  const out = path.join(dir, on ? 'on.json' : 'off.json')
  const env = { ...process.env }
  for (const k of ['TAKE_STRIKER', 'TAKE_END', 'TAKE_PAY_STEPS', 'TAKE_JAR', 'TAKE_JAR_SEEK']) delete env[k]
  if (on) env.TAKE_JAR = '1'
  const r = spawnSync('node', ['tools/zz-pin_take_6/trial.mjs', 'eleventh', 'pipe', out], { env, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  return readFileSync(out, 'utf8')
}
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const offText = run(false)
const off = JSON.parse(offText) as Take
const take = JSON.parse(run(true)) as Take
const k = 2 + plan.after.v
const road = plan.road.v
const lap = [plan.names.v.kick, ...road.slice(0, -1).map((x) => x.name), plan.names.v.back + '.' + k, plan.names.v.catch + '.' + k]
const at = (name: string, of: Take = take): Name => of.names.find((x) => x.name === name)!
const row = (x: Name) => [x.name, x.kind, x.id]

describe('the jar\'s lap, behind its word, on the eleventh lay', () => {
  it('is off in its plan, and with it off the take is the lay that stands, bit for bit', () => {
    expect(plan.theJar.v).toBe(false)
    expect(md5(offText)).toBe(md5(readFileSync('src/scenes/pinball/take-eleventh-pipe.json', 'utf8')))
  })
  it('names the kick, each blow of the road on its own thing, the kick back and the catch, in the plan\'s order', () => {
    const i = take.names.findIndex((x) => x.name === plan.names.v.kick)
    expect(take.names.slice(i - 1, i + lap.length).map((x) => x.name)).toEqual([plan.names.v.fling + '.' + k, ...lap])
    expect(take.names.slice(i, i + lap.length).map((x) => x.kind)).toEqual(lap.map(() => 'blow'))
    expect(take.names.slice(i, i + lap.length).map((x) => x.id)).toEqual([plan.on.v, ...road.map((x) => x.on), 'corporate.revolving'])
    expect(new Set(road.map((x) => x.on)).size).toBe(road.length)
  })
  it('sets every blow of the lap on an even frame, four frames or more after the blow before', () => {
    const ns = lap.map((x) => at(x).n)
    for (const n of ns) expect(n % 2).toBe(0)
    for (let i = 1; i < ns.length; i++) expect(ns[i]! - ns[i - 1]!).toBeGreaterThanOrEqual(4)
  })
  it('stands the plan\'s frames on the pane\'s burst and on the catch, and nowhere else in the lap', () => {
    const a = at(lap[0]!).n, b = at(lap[lap.length - 1]!).n
    const stands = take.clock.filter((c, i) => c.r1 === 0 && c.n >= a && c.n <= b && take.clock[i + 1]!.n > c.n).map((c, i) => [c.n, take.clock[take.clock.indexOf(c) + 1]!.n - c.n])
    const pane = road.find((x) => x.stop)!
    expect(stands).toEqual([[at(pane.name).n, pane.stop], [b, plan.catchStop.v]])
  })
  it('keeps him in flight at the plan\'s least pace or faster, the clock never under nine tenths of true pace', () => {
    const t0 = at(lap[0]!).t, t1 = at(lap[lap.length - 1]!).t
    const flights = take.legs.filter((l) => l.t >= t0 - 1e-9 && l.t < t1 - 1e-9)
    expect(flights.length).toBe(lap.length - 1)
    for (const l of flights) {
      expect(l.k).toBe('free')
      expect(Math.hypot(l.v![0]!, l.v![1]!) / take.full).toBeGreaterThanOrEqual(plan.least.v)
    }
    const a = at(lap[0]!).n, b = at(lap[lap.length - 1]!).n
    for (const c of take.clock) if (c.n >= a && c.n < b && c.r1 !== 0) expect(c.r1).toBeGreaterThanOrEqual(0.9)
  })
  it('leaves every name before the lap on its frame and every name after it as it was, all later by the frames the lap adds', () => {
    const fling = plan.names.v.fling + '.' + k, caught = plan.names.v.catch + '.' + k
    const i0 = off.names.findIndex((x) => x.name === fling), i1 = take.names.findIndex((x) => x.name === fling)
    expect(take.names.slice(0, i1)).toEqual(off.names.slice(0, i0))
    const j0 = off.names.findIndex((x) => x.name === caught), j1 = take.names.findIndex((x) => x.name === caught)
    const more = take.length - off.length
    expect(more).toBeGreaterThan(0)
    expect(more % 2).toBe(0)
    expect(take.names.slice(j1).map((x) => [...row(x), x.n])).toEqual(off.names.slice(j0).map((x) => [...row(x), x.n + more]))
  })
})
