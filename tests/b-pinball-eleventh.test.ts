import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import tenth from '../src/scenes/pinball/take-tenth-pipe.json'
import eleventh from '../src/scenes/pinball/take-eleventh-pipe.json'
import planTenth from '../src/scenes/pinball/take-plan-tenth.json'
import plan from '../src/scenes/pinball/take-plan-eleventh.json'
import endOff from '../src/scenes/pinball/take-plan-end.json'
import end from '../src/scenes/pinball/take-plan-end-eleventh.json'

// frames between two blows on him under which they would read as one
const APART = 6
// frames from the last throw to the drain that the lengthened end must fill at the least
const LONG = 24
// the frame of the scene's last border on this lay
const OUT = 796
// part of full pace under which he would crawl
const HALF = 0.5

type Leg = { t: number; k: string; p?: number[]; v?: number[]; acc?: number[] }
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Take = { length: number; fps: number; full: number; legs: Leg[]; names: Name[]; clock: Span[] }
type Plan = Record<string, { v: unknown; what: string }>
const A = tenth as unknown as Take
const B = eleventh as unknown as Take
const at = (name: string, of: Take = B): Name => of.names.find((x) => x.name === name)!
const timeOf = (n: number): number => {
  let c = B.clock[0]!
  for (const x of B.clock) if (x.n <= n) c = x
  return c.t + ((n - c.n) * c.r0) / B.fps
}
const place = (t: number): number[] => {
  let q = B.legs.find((x) => x.k === 'free' && x.p)!
  for (const x of B.legs) if (x.k === 'free' && x.p && x.t <= t + 1e-9 && x.t >= q.t) q = x
  const d = t - q.t
  return [q.p![0]! + q.v![0]! * d + 0.5 * q.acc![0]! * d * d, q.p![1]! + q.v![1]! * d + 0.5 * q.acc![1]! * d * d]
}
const [toThud, toKnock, toDrain] = end.frames.v as [number, number, number]
const thud = end.thud.v
const knock = end.knock.v
const md5 = (file: string): string => createHash('md5').update(readFileSync(file)).digest('hex')

describe('the pinball take, the eleventh lay', () => {
  it('adds one word to the tenth lay\'s plan, the name of its own end plan, and changes no other', () => {
    const a = planTenth as unknown as Plan
    const b = plan as unknown as Plan
    expect(Object.keys(b).filter((k) => JSON.stringify(b[k]) !== JSON.stringify(a[k]))).toEqual(['endPlan'])
    expect(a.endPlan).toBeUndefined()
    expect(b.endPlan!.v).toBe('take-plan-end-eleventh.json')
  })
  it('turns the end\'s word on in its own copy only, with the end\'s numbers as they were found', () => {
    const off = endOff as unknown as Plan
    const on = end as unknown as Plan
    expect(off.theEnd!.v).toBe(false)
    expect(on.theEnd!.v).toBe(true)
    expect(Object.keys(on).filter((k) => JSON.stringify(on[k]!.v) !== JSON.stringify(off[k]!.v))).toEqual(['theEnd'])
    expect(Object.keys(on)).toEqual(Object.keys(off))
  })
  it('leaves the tenth lay as it was, bit for bit', () => {
    expect(md5('src/scenes/pinball/take-tenth-pipe.json')).toBe('58575ec5c02e1daf573656be22cf7a5b')
  })
  it('leaves every name before the last throw on its frame', () => {
    const n0 = at('doorHurl.3', A).n
    const before = (t: Take): unknown[] => t.names.filter((x) => x.n < n0 && x.name !== 'doorHurl.3' && x.name !== 'flipperDead').map((x) => [x.name, x.n, x.kind, x.id])
    expect(before(B)).toEqual(before(A))
  })
  it('names the throw, the dead flipper, the lamp and the drain, each on its even frame, the plan\'s frames apart', () => {
    const h = at('doorHurl.3').n
    expect(at('flipperDead').n).toBe(h)
    expect(at(thud).n - h).toBe(toThud)
    expect(at(knock).n - at(thud).n).toBe(toKnock)
    expect(at('drainIn').n - at(knock).n).toBe(toDrain)
    expect(at('drainIn').n - h).toBeGreaterThanOrEqual(LONG)
    for (const x of B.names) if (x.n >= h && x.kind !== 'cut') expect(x.n % 2, x.name).toBe(0)
    expect(at('out').n).toBe(OUT)
    expect(B.length).toBe(OUT)
  })
  it('strikes the dead flipper and the lamp once each, blows, no nearer than six frames, and nothing else on the way', () => {
    const h = at('doorHurl.3').n
    const d = at('drainIn').n
    const blows = B.names.filter((x) => x.kind === 'blow' && x.n > h && x.n < d)
    expect(blows.map((x) => [x.name, x.id])).toEqual([[thud, 'corporate.flipper.right'], [knock, end.lamp.v]])
    expect(B.names.filter((x) => x.name === knock || x.id === end.lamp.v).length).toBe(1)
    const all = [h, ...blows.map((x) => x.n), d]
    for (let i = 1; i < all.length; i++) expect(all[i]! - all[i - 1]!).toBeGreaterThanOrEqual(APART)
  })
  it('keeps him in flight from the throw to the drain: no stand, the clock at full, never under half pace', () => {
    const h = at('doorHurl.3').n
    const d = at('drainIn').n
    for (const c of B.clock) if (c.n > h && c.n <= d && c.r0 !== 0) expect(c.r0, 'frame ' + c.n).toBe(1)
    for (let n = h; n < d; n++) {
      expect(timeOf(n + 1) - timeOf(n), 'frame ' + n).toBeGreaterThan(1e-9)
      const a = place(timeOf(n))
      const b = place(timeOf(n + 1))
      const pace = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) * B.fps
      const across = [at(thud).n, at(knock).n].some((x) => n < x && n + 1 > x)
      expect(pace, 'frame ' + n).toBeGreaterThanOrEqual(across ? 0 : B.full * HALF)
    }
  })
  it('throws him down, sends him up into the lamp and drops him down the carpet', () => {
    const y = (n: number): number => place(timeOf(n))[1]!
    const h = at('doorHurl.3').n
    const a = at(thud).n
    const b = at(knock).n
    const d = at('drainIn').n
    for (let n = h; n < a; n++) expect(y(n + 1), 'down ' + n).toBeGreaterThan(y(n))
    for (let n = a; n < b; n++) expect(y(n + 1), 'up ' + n).toBeLessThan(y(n))
    for (let n = b; n < d; n++) expect(y(n + 1), 'drop ' + n).toBeGreaterThan(y(n))
  })
  it('finds him in the pipe on an even frame, knocks its lid two frames on, and adds two names to the tenth lay\'s and no other', () => {
    expect(at('pipeIn').n % 2).toBe(0)
    expect(at('pipeTurn1').n - at('pipeIn').n).toBe(2)
    expect(at('pipeTurn2').n % 2).toBe(0)
    expect(B.names.map((x) => x.name).filter((x) => !A.names.some((o) => o.name === x))).toEqual([thud, knock])
    expect(A.names.map((x) => x.name).filter((x) => !B.names.some((o) => o.name === x))).toEqual([])
  })
})
