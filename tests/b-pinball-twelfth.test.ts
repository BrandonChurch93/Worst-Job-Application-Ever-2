import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import eleventh from '../src/scenes/pinball/take-eleventh-pipe.json'
import twelfth from '../src/scenes/pinball/take-twelfth-ramp.json'
import planEleventh from '../src/scenes/pinball/take-plan-eleventh.json'
import plan from '../src/scenes/pinball/take-plan-twelfth.json'
import pipe from '../src/scenes/pinball/take-plan-span5-pipe.json'
import ramp from '../src/scenes/pinball/take-plan-span5-ramp.json'

// the frame of the scene's last border on this lay, steel ball 1 alone
const OUT = 734
// frames the scene had before the Street was laid anew, under which no lay may fall (ruling T127 ss)
const LEAST = 694
// the frame after the triple kick: before it both lays share every name's frame; the kick is aimed anew for the landing
const SHARED = 291

type Name = { name: string; n: number; t: number; kind: string; id?: string }
type SteelLeg = { t: number; k?: string; p?: number[]; v?: number[] }
type Take = { length: number; fps: number; full: number; names: Name[]; frames: Record<string, number>; fire: { n: number; state: string }[]; steel: { id: string; t0: number; t1: number; legs: SteelLeg[] }[]; tracks: Record<string, { t: number; a: number[] }[]> }
type Plan = Record<string, { v: unknown; what: string }>
const A = eleventh as unknown as Take
const B = twelfth as unknown as Take
const P = plan as unknown as Plan
const at = (name: string, of: Take = B): Name => of.names.find((x) => x.name === name)!
const rows = P.street!.v as [string, string, unknown][]
const stops = P.stops!.v as Record<string, number>
const near = P.blowsNear!.v as string[]
const steelNames = P.steelNames!.v as Record<string, string>
const md5 = (file: string): string => createHash('md5').update(readFileSync(file)).digest('hex')

describe('the pinball take, the twelfth lay with steel ball 1', () => {
  it('leaves the eleventh lay as it was, bit for bit, and every name to the triple kick on its frame', () => {
    expect(md5('src/scenes/pinball/take-eleventh-pipe.json')).toBe('e34e0f1f288fe988ae9018cf49aae7b6')
    const before = (t: Take): unknown[] => t.names.filter((x) => x.n < SHARED).map((x) => [x.name, x.n, x.kind, x.id])
    expect(before(B)).toEqual(before(A))
  })
  it('says what every word of its plan is, and changes one word of the door\'s plan', () => {
    for (const [k, w] of Object.entries(P)) expect(w.what.length, k).toBeGreaterThan(10)
    const a = pipe as unknown as Plan
    const b = ramp as unknown as Plan
    expect(Object.keys(b)).toEqual(Object.keys(a))
    expect(Object.keys(b).filter((k) => JSON.stringify(b[k]) !== JSON.stringify(a[k]))).toEqual(['rampTurnMost'])
    expect((planEleventh as unknown as Plan).street).toBeUndefined()
  })
  it('lays the Street\'s rows in the plan\'s order, each a blow on the thing the plan names', () => {
    const from = at('streetLand').n
    const to = at(rows[rows.length - 1]![0]).n
    const names = rows.flatMap(([name, thing]) => (name === 'flipperOn' ? [[name, thing], ['click2', thing]] : [[name, thing]]))
    const blows = B.names.filter((x) => x.kind === 'blow' && x.n > from && x.n <= to)
    expect(blows.map((x) => [x.name, x.id])).toEqual(names)
  })
  it('puts every blow from the landing to the last wall on an even frame, the plan\'s frames apart but for the raised flipper\'s throw', () => {
    const from = at('streetLand').n
    const to = at(rows[rows.length - 1]![0]).n
    const blows = B.names.filter((x) => x.kind === 'blow' && x.n >= from && x.n <= to)
    blows.forEach((x, i) => {
      expect(x.n % 2, x.name).toBe(0)
      if (i && !near.includes(x.name)) expect(x.n - blows[i - 1]!.n, x.name).toBeGreaterThanOrEqual(P.blowsApart!.v as number)
    })
    for (const [name] of rows) expect(stops[name], name).toBeDefined()
  })
  it('sends steel ball 1 out of the doors on the plan\'s blow, meets him once, knocks once on the dead flipper before its click and is gone', () => {
    expect(B.steel.map((x) => x.id)).toEqual(['steel.1'])
    expect(at(steelNames.out!).n).toBe(at(P.steelOn!.v as string).n)
    const meet = at('steelHit.1')
    expect(meet.kind).toBe('blow')
    expect(at(steelNames.inlane!).n).toBeLessThan(meet.n)
    const knock = at(steelNames.knock!)
    expect(knock.n % 2).toBe(0)
    expect(knock.n).toBeGreaterThan(at('try3Land').n)
    expect(knock.n).toBeLessThan(at('click1').n)
    expect(B.names.filter((x) => x.name.startsWith(steelNames.knock!)).length).toBe(P.steelKnocksMost!.v)
    expect(at(steelNames.gone!).n).toBeGreaterThan(knock.n)
    expect(at('try3Land').id).toBe('street.flipper.left')
    expect(at('click1').id).toBe('street.flipper.left')
  })
  it('keeps the steel ball\'s one pace on the rails at or under the plan\'s most', () => {
    const rails = B.steel[0]!.legs.filter((x) => x.k === 'rail')
    expect(rails.length).toBe((P.steelRails!.v as string[]).length)
    const free = B.steel[0]!.legs.find((x) => x.v)!
    expect(Math.hypot(free.v![0]!, free.v![1]!) / B.full).toBeLessThanOrEqual(P.steelPaceMost!.v as number)
  })
  it('puts his flame out on his landing and lights it on the steel ball\'s blow', () => {
    expect(B.fire).toEqual([{ n: 0, state: 'none' }, { n: at('streetLand').n, state: 'out' }, { n: at('steelHit.1').n, state: 'lit' }])
  })
  it('carries every retired name on the border out\'s frame under its own kind, and plays none of them', () => {
    const retired = P.retired!.v as string[]
    const lost = A.names.map((x) => x.name).filter((x) => !B.names.some((o) => o.name === x))
    expect(lost).toEqual([])
    for (const name of retired) {
      expect(B.names.filter((x) => x.name === name).map((x) => [x.n, x.kind]), name).toEqual([[B.length, P.retiredKind!.v]])
      expect(B.frames[name], name).toBe(B.length)
    }
    expect(B.names.filter((x) => x.kind === P.retiredKind!.v).length).toBe(retired.length)
  })
  it('comes out no shorter than the scene was', () => {
    expect(at('out').n).toBe(OUT)
    expect(B.length).toBe(OUT)
    expect(B.length).toBeGreaterThanOrEqual(LEAST)
  })
})
