import { describe, expect, it } from 'vitest'
import eighth from '../src/scenes/pinball/take-round-pipe.json'
import ninth from '../src/scenes/pinball/take-ninth-pipe.json'
import back from '../src/scenes/pinball/take-back-pipe.json'
import planEighth from '../src/scenes/pinball/take-plan-round.json'
import plan from '../src/scenes/pinball/take-plan-ninth.json'
import planBack from '../src/scenes/pinball/take-plan-back.json'
import planStriker from '../src/scenes/pinball/take-plan-striker.json'

// frames the whole take stands on the headquarters' first strike in the ninth lay
const STAND = 2
// frames by which every name after that strike's first fling comes earlier than in the eighth lay
const EARLIER = 2
// frames the way back to the start adds to the eighth lay
const ADDED = 82
// the leaps of time in the way back to the start
const LEAPS = 2

type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Take = { frames: Record<string, number>; length: number; clock: Span[]; names: Name[]; leaps?: { name: string; n: number }[] }
type Plan = Record<string, { v: unknown; what: string }>
const A = eighth as unknown as Take
const B = ninth as unknown as Take
const C = back as unknown as Take
const at = (take: Take, name: string): number => take.names.find((x) => x.name === name)!.n
const stand = (take: Take, name: string): number => {
  const n = at(take, name)
  const i = take.clock.findIndex((c) => c.n === n && c.r1 === 0)
  return take.clock[i + 1]!.n - n
}

describe('the pinball take, the ninth lay', () => {
  it('changes three words of the eighth lay\'s plan and no other', () => {
    const a = planEighth as unknown as Plan
    const b = plan as unknown as Plan
    const changed = Object.keys(b).filter((k) => JSON.stringify(b[k]) !== JSON.stringify(a[k]))
    expect(changed.sort()).toEqual(['backToStart', 'lampsWith', 'stops'])
    const sa = a.stops!.v as Record<string, number>
    const sb = b.stops!.v as Record<string, number>
    expect(Object.keys(sb).filter((k) => sb[k] !== sa[k])).toEqual(['hqStrike'])
    expect(sb.hqStrike).toBe(STAND)
  })

  it('puts the lamps out on the second click, the steel ball\'s whole return before it', () => {
    expect(at(B, 'lampsOut')).toBe(at(B, 'click2'))
    for (const k of ['kickBack.2', 'steelHit.1.2', 'kickUp', 'topStrike', 'steelGone.1', 'flipperOn']) expect(at(B, k)).toBeLessThan(at(B, 'lampsOut'))
    expect(at(A, 'lampsOut')).toBeLessThan(at(A, 'kickBack.2'))
  })

  it('stands two frames on the first strike, so that the door\'s first fling falls on an even frame with no change of the clock', () => {
    expect(stand(B, 'hqStrike')).toBe(STAND)
    expect(at(B, 'doorFling') % 2).toBe(0)
    const from = B.clock.findIndex((c) => c.n === at(B, 'hqStrike') && c.r1 === 0)
    const until = B.clock.findIndex((c) => c.n === at(B, 'doorCatch') && c.r1 === 0)
    for (const c of B.clock.slice(from + 1, until)) expect(c.r1).toBe(1)
  })

  it('moves no other name before that fling and every name after it by the one frame count', () => {
    expect(B.names.map((x) => x.name)).toEqual(A.names.map((x) => x.name).filter((k) => k !== 'lampsOut').flatMap((k) => (k === 'click2' ? [k, 'lampsOut'] : [k])))
    for (const x of B.names) {
      if (x.name === 'lampsOut' || x.name === 'doorFling') continue
      expect(x.n - at(A, x.name), x.name).toBe(x.n > at(B, 'doorFling') ? -EARLIER : 0)
    }
    expect(B.length).toBe(A.length - EARLIER)
  })

  it('leaves no hard blow on an odd frame from the Street on', () => {
    const odd = B.names.filter((x) => x.kind === 'blow' && x.n % 2 === 1 && x.n >= at(B, 's03')).map((x) => x.name)
    expect(odd).toEqual([])
  })

  it('holds both new words off: the high striker in its own plan, the way back to the start empty', () => {
    expect((planStriker as unknown as Plan).highStriker!.v).toBe(false)
    expect((plan as unknown as Plan).backToStart!.v).toBeNull()
    expect((planEighth as unknown as Plan).backToStart).toBeUndefined()
    for (const take of [A, B]) {
      expect(take.leaps).toBeUndefined()
      expect(take.names.some((x) => x.name.startsWith('bat.') || x.name.startsWith('striker.') || x.name === 'doorStrike.2')).toBe(false)
    }
  })

  it('lays the way back to the start as a scratch take beside the eighth lay, every later name later by one count', () => {
    const b = planBack as unknown as Plan
    const a = planEighth as unknown as Plan
    expect(Object.keys(b).filter((k) => JSON.stringify(b[k]) !== JSON.stringify(a[k])).sort()).toEqual(['backToStart', 'stops'])
    expect(C.length).toBe(A.length + ADDED)
    expect(C.leaps!.length).toBe(LEAPS)
    const fresh = C.names.filter((x) => !A.names.some((y) => y.name === x.name)).map((x) => x.name)
    expect(fresh).toContain('doorStrike.2')
    for (const x of C.names) {
      if (fresh.includes(x.name)) continue
      expect(x.n - at(A, x.name), x.name).toBe(x.n > at(C, 'doorStrike') ? ADDED : 0)
    }
    for (const k of fresh) expect(at(C, k)).toBeGreaterThan(at(C, 'doorStrike'))
    for (const k of fresh) expect(at(C, k)).toBeLessThanOrEqual(at(C, 'doorStrike.2'))
  })
})
