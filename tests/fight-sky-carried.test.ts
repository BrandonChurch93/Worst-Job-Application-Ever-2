import { createHash } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'

// The sky on the frames the cut of 53 bars carries whole from the 55-bar cut. There the sky's shape is that cut's shape on the carried frame, the drift
// of its clouds too, so the drift steps where the carried frames step. Everywhere else, and on the 55-bar cut itself, the shape is what it was.
const PLAN = '../src/scenes/fight/clock/plan.json'
const load = async (plan: 'cut55' | 'plan53' | null) => {
  vi.resetModules()
  if (plan === null) vi.doUnmock(PLAN)
  else vi.doMock(PLAN, () => ({ default: { plan } }))
  return { now: await import('../src/scenes/fight/clock/now'), sky: await import('../src/scenes/fight/kit/sky'), contract: await import('../src/scenes/fight/contract') }
}
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const CARRIED = [['n1', 114, 456], ['n3', 1829, 2742], ['n5', 4229, 4685], ['n6', 4686, 5600]] as const
const LOW = 5, DRIFT = 4

describe('the fight sky on frames carried from the 55-bar cut', () => {
  it('as committed plays the 55-bar cut with every figure of its shape equal by hash to what it was, and no frame is read as carried', async () => {
    const { now, sky, contract } = await load(null)
    expect(now.PLAN).toBe('cut55')
    const rows: string[] = []
    for (let n = 0; n < now.cut55.GRID.frames; n++) {
      const a = contract.atOf(n)
      expect(sky.carriedFrame(a), `frame ${n}`).toBe(-1)
      rows.push(JSON.stringify([n, sky.skyShape(a).v]))
    }
    expect(rows.length).toBe(5829)
    expect(md5(rows.join('\n'))).toBe('d888312582ba8ddf5d6271b7b6a78e90')
  })

  it('on the cut of 53 bars gives, on each carried span, the 55-bar cut\'s shape on the carried frame in every figure but the one read from the lens', async () => {
    const a = await load('cut55'), b = await load('plan53')
    expect(b.now.PLAN).toBe('plan53')
    const { today } = b.now.plan53, end = a.now.cut55.GRID.frames - 1
    const off: Record<string, number> = {}
    for (const [seq, first, last] of CARRIED) {
      off[seq] = 0
      for (let n = first; n <= last; n++) {
        const at = b.contract.newAtOf(n), t = today(n)
        expect(at.seq, `frame ${n}`).toBe(seq)
        expect(t, `frame ${n}`).not.toBeNull()
        const was = a.contract.atOf(Math.min(t!.frame, end))
        expect(b.sky.carriedFrame(at), `frame ${n}`).toBe(was.n)
        const x = b.sky.skyShape(at).v!, y = a.sky.skyShape(was).v!
        expect(x.length, `frame ${n}`).toBe(14)
        expect(y.length, `frame ${n}`).toBe(14)
        for (let i = 0; i < 14; i++) if (i !== LOW) expect(x[i], `figure ${i} on ${n}`).toBe(y[i])
        if (x[LOW] !== y[LOW]) { off[seq]++; expect(x[LOW], `the lens figure on ${n}`).toBe(0) }
      }
    }
    console.log(`frames whose lens figure is not the 55-bar cut's: ${JSON.stringify(off)}`)
  })

  it('on the cut of 53 bars leaves the shape of every other frame as it was, by hash', async () => {
    const { sky, contract, now } = await load('plan53')
    const rows: string[] = []
    for (let n = 0; n < now.plan53.GRID.frames; n++) {
      const a = contract.newAtOf(n)
      if (a.seq === 'n2' || a.seq === 'n4') { expect(sky.carriedFrame(a), `frame ${n}`).toBe(-1); rows.push(JSON.stringify([n, sky.skyShape(a).v])) }
    }
    expect(rows.length).toBe(2858)
    expect(md5(rows.join('\n'))).toBe('71ac8ba6852bd09e7ee981e6338b46df')
  })

  it('on the cut of 53 bars steps the drift where the carried frames step, by the frames between the two cuts there', async () => {
    const { sky, contract, now } = await load('plan53')
    const fps = now.plan53.GRID.fps
    const drift = (n: number): number => sky.skyShape(contract.newAtOf(n)).v![DRIFT]!
    const step = (n: number): number => Math.round((drift(n) - drift(n - 1)) * fps)
    expect([step(1829), step(2743), step(5143)]).toEqual([-456, 458, 230])
    for (const n of [115, 456, 457, 1828, 1830, 2742, 2744, 4229, 4686, 5142, 5144, 5599]) expect(step(n), `frame ${n}`).toBe(1)
    expect(step(5600)).toBe(0)
  })
})
