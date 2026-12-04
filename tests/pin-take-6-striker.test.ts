import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import plan from '../src/scenes/pinball/take-plan-striker.json'

// The high striker, tried in the take's own tool by tools/zz-pin_take_6/trial.mjs (no file of the tool is changed), on the ninth lay: once with the word
// off, once on.
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Leg = { t: number; k: string; p?: number[]; v?: number[]; acc?: number[] }
type Take = { length: number; fps: number; full: number; names: Name[]; clock: Span[]; legs: Leg[]; tracks: Record<string, { t: number }[]> }

const dir = mkdtempSync(path.join(tmpdir(), 'striker-'))
const run = (on: boolean): string => {
  const out = path.join(dir, on ? 'on.json' : 'off.json')
  const env = { ...process.env }
  delete env.TAKE_STRIKER
  delete env.TAKE_END
  if (on) env.TAKE_STRIKER = '1'
  const r = spawnSync('node', ['tools/zz-pin_take_6/trial.mjs', 'ninth', 'pipe', out], { env, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  return readFileSync(out, 'utf8')
}
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const off = run(false)
const take = JSON.parse(run(true)) as Take
const at = (name: string): Name => take.names.find((x) => x.name === name)!
// the unit's own blows and cues, in the order they must fall, as frames after the stand (the first bat)
const LIST: [string, string, number][] = [
  ['bat.1', 'blow', 0], ['striker.sling', 'blow', 14], ['bat.2', 'blow', 24], ['striker.police', 'blow', 38], ['bat.3', 'blow', 54],
  ['striker.spinner', 'cue', 70], ['striker.roofGraze', 'cue', 72], ['striker.top', 'blow', 74], ['striker.spinnerBack', 'cue', 82], ['striker.land', 'blow', 94], ['click2', 'blow', 96],
]
// the moment of a frame by the take's clock, and where he is at a moment
const timeOf = (n: number): number => {
  let c = take.clock[0]!
  for (const x of take.clock) if (x.n <= n) c = x
  return c.t + ((n - c.n) * c.r0) / take.fps
}
const stands = (n: number): boolean => timeOf(n + 1) - timeOf(n) < 1e-9
const place = (t: number): number[] => {
  let q = take.legs.find((x) => x.k === 'free' && x.p)!
  for (const x of take.legs) if (x.k === 'free' && x.p && x.t <= t + 1e-9 && x.t >= q.t) q = x
  const d = t - q.t
  return [q.p![0]! + q.v![0]! * d + 0.5 * q.acc![0]! * d * d, q.p![1]! + q.v![1]! * d + 0.5 * q.acc![1]! * d * d]
}

describe('the high striker, behind its word', () => {
  it('is off in its plan, and with it off the take is the take that stands, bit for bit', () => {
    expect(plan.highStriker.v).toBe(false)
    expect(md5(off)).toBe(md5(readFileSync('src/scenes/pinball/take-ninth-pipe.json', 'utf8')))
  })
  it('names every blow and cue, each on its frame after the stand, the blows on even frames', () => {
    const n0 = at('bat.1').n
    for (const [name, kind, after] of LIST) {
      expect(at(name), name).toBeDefined()
      expect(at(name).kind, name).toBe(kind)
      expect(at(name).n - n0, name).toBe(after)
      if (kind === 'blow') expect(at(name).n % 2, name).toBe(0)
    }
    expect(take.names.some((x) => /bell/i.test(x.name))).toBe(false)
  })
  it('strikes each thing once but the flippers, each round\'s top higher on the Street than the last', () => {
    const blows = LIST.filter((x) => x[1] === 'blow' && x[0].startsWith('striker.') && x[0] !== 'striker.land').map((x) => at(x[0]))
    expect(new Set(blows.map((x) => x.id)).size).toBe(blows.length)
    const tops = ['striker.sling', 'striker.police', 'striker.top'].map((x) => place(at(x).t)[1]!)
    expect(tops[1]!).toBeLessThan(tops[0]!)
    expect(tops[2]!).toBeLessThan(tops[1]!)
  })
  it('keeps the hard blows the plan\'s frames apart, but the click that ends the run down the flipper', () => {
    const hard = LIST.filter((x) => x[1] === 'blow').map((x) => at(x[0]))
    for (let i = 1; i < hard.length; i++) {
      if (hard[i]!.name === 'click2') continue
      expect(hard[i]!.n - hard[i - 1]!.n, hard[i]!.name).toBeGreaterThanOrEqual(plan.blowsApart.v)
    }
  })
  it('grazes the roof guide: a cue, no stand on it', () => {
    const g = at('striker.roofGraze')
    expect(g.kind).toBe('cue')
    expect(stands(g.n)).toBe(false)
    expect(stands(g.n - 1)).toBe(false)
  })
  it('runs the clock at full between its stands, and changes it on a blow only', () => {
    const n0 = at('bat.1').n, n1 = at('click2').n
    const hard = new Set(LIST.filter((x) => x[1] === 'blow').map((x) => at(x[0]).n))
    const stood = [...hard].flatMap((n) => [n, n + 1, n + 2, n + 3])
    for (const c of take.clock) {
      if (c.n < n0 || c.n > n1) continue
      if (c.r0 === 0) expect(hard.has(c.n), 'stand at ' + c.n).toBe(true)
      else {
        expect(c.r0, 'frame ' + c.n).toBe(1)
        expect(stood.includes(c.n), 'change at ' + c.n).toBe(true)
      }
    }
  })
  it('never shows him under half pace but where a blow holds him', () => {
    for (let n = at('bat.1').n; n < at('click2').n; n++) {
      if (stands(n)) continue
      const a = place(timeOf(n)), b = place(timeOf(n + 1))
      expect(Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) * take.fps, 'frame ' + n).toBeGreaterThanOrEqual(take.full / 2)
    }
  })
  it('stands two frames on each bat and three on the top wall', () => {
    for (const b of ['bat.1', 'bat.2', 'bat.3']) expect([0, 1, 2].map((k) => stands(at(b).n + k)), b).toEqual([true, true, false])
    expect([0, 1, 2, 3].map((k) => stands(at('striker.top').n + k))).toEqual([true, true, true, false])
  })
  it('bats him with both flippers of the Street', () => {
    expect(at('bat.2').id).toBe('street.flipper.right')
    expect(at('bat.3').id).toBe('street.flipper.left')
    expect(take.tracks['flipper.4']!.length).toBeGreaterThan(1)
  })
})
