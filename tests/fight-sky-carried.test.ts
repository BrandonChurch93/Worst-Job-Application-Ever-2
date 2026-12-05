import { createHash } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'

// The sky on the frames the cut of 53 bars carries whole from the 55-bar cut. There the sky's shape is that cut's shape on the carried frame, the drift of its
// clouds too. Beside one of those spans the drift alone runs on by the carried clock as far as the nearest cut of the lens, so its step lies on that cut. The
// seven frames before 29.1 are drawn new: there the drift runs by their own clock. Everywhere else, and on the 55-bar cut itself, the shape is what it was. One
// figure of the shape is read from the lens: on the frames that are not carried it is asked against the pose the lens cell hands on the frame and stands apart
// from the sum of the sky's own figures. It has two sums of its own, and on bar 35 it is 0 where the table of the lens has no row and 1 under the row V5-calm.
const PLAN = '../src/scenes/fight/clock/plan.json'
const load = async (plan: 'cut55' | 'plan53' | null) => {
  vi.resetModules()
  if (plan === null) vi.doUnmock(PLAN)
  else vi.doMock(PLAN, () => ({ default: { plan } }))
  return { now: await import('../src/scenes/fight/clock/now'), sky: await import('../src/scenes/fight/kit/sky'), contract: await import('../src/scenes/fight/contract') }
}
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const CARRIED = [['n1', 114, 456], ['n3', 1829, 2735], ['n5', 4229, 4685], ['n6', 4686, 5600]] as const
const LOW = 5, DRIFT = 4
// The lens cells of the sequences that are not carried, and how low a pose looks, 0 (straight down on the page) to 1 (along the floor), reckoned here
// from the pose alone; no pose is straight down.
type Pose = { eye: readonly number[]; target: readonly number[] } | null
const CELLS = import.meta.glob<{ lens?: (at: never) => Pose }>('../src/scenes/fight/n*/lens.ts')
const cellOf = async (seq: string): Promise<{ lens?: (at: never) => Pose }> => {
  const keys = Object.keys(CELLS).filter((k) => k.includes(`/${seq}-`))
  expect(keys.length, seq).toBe(1)
  return CELLS[keys[0]!]!()
}
const lowOf = (pose: Pose | undefined): number => {
  if (!pose) return 0
  const dx = pose.eye[0]! - pose.target[0]!, dy = pose.eye[1]! - pose.target[1]!, dz = pose.eye[2]! - pose.target[2]!
  const tilt = Math.acos(Math.min(1, Math.max(0, dz / Math.max(1e-6, Math.hypot(dx, dy, dz))))) * 180 / Math.PI
  const u = Math.min(1, Math.max(0, (tilt - 8) / 32))
  return u * u * (3 - 2 * u)
}
const TABLE = import.meta.glob<{ rowAt53?: (n: number) => { id: string } | null }>('../src/scenes/fight/kit/lens53.ts')
const LENT = [['n2', 1714, 1828]] as const
const WHOLE = [[0, 456], [1829, 2735], [4229, 5600]] as const, OTHER = [[457, 1828], [2743, 4228]] as const
const EARLY = [2736, 2742] as const, RING = 3
const FIGURES = ['storm', 'dark', 'flash', 'ring', 'seconds', 'stroke', 'x', 'y', 'heavy', 'hard'] as const

describe('the fight sky on frames carried from the 55-bar cut', () => {
  it('as committed plays the 55-bar cut with every figure of its shape equal by hash to what it was, and no frame is read as carried', async () => {
    const { now, sky, contract } = await load(null)
    expect(now.PLAN).toBe('cut55')
    const rows: string[] = []
    for (let n = 0; n < now.cut55.GRID.frames; n++) {
      const a = contract.atOf(n)
      expect(sky.carriedFrame(a), `frame ${n}`).toBe(-1)
      expect(sky.driftAt(a), `frame ${n}`).toBeNull()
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
    for (let n = EARLY[0]; n <= EARLY[1]; n++) {
      const at = b.contract.newAtOf(n), was = a.contract.atOf(today(n)!.frame)
      expect(b.sky.carriedFrame(at), `frame ${n}`).toBe(-1)
      const x = b.sky.skyShape(at).v!, y = a.sky.skyShape(was).v!
      for (let i = 0; i < 14; i++) if (i !== LOW && i !== DRIFT && i !== RING) expect(x[i], `figure ${i} on ${n}`).toBe(y[i])
      expect(x[DRIFT], `frame ${n}`).toBe(n / b.now.plan53.GRID.fps)
      expect(Math.abs(x[RING]! - y[RING]!), `ring on ${n}`).toBeLessThan(0.004)
    }
    console.log(`frames whose lens figure is not the 55-bar cut's: ${JSON.stringify(off)}`)
  })

  it('on the cut of 53 bars leaves every figure of the sky\'s own on every other frame as it was, by hash, but the drift on the frames between a carried span and the nearest cut of the lens, and has the figure read from the lens as the pose of the lens cell gives it on every such frame', async () => {
    const { sky, contract, now } = await load('plan53')
    const { today, GRID, at } = now.plan53
    const cells = { n2: await cellOf('n2'), n4: await cellOf('n4') }
    const rows: string[] = [], lent: number[] = [], held: Record<'n2' | 'n4', string[]> = { n2: [], n4: [] }
    const table = Object.values(TABLE)[0], rowAt = table ? (await table()).rowAt53 : undefined
    const typed = new Set<string | null>(), bar35: number[] = []
    let asked = 0, posed = 0
    for (let n = 0; n < GRID.frames; n++) {
      const a = contract.newAtOf(n)
      if (a.seq !== 'n2' && a.seq !== 'n4') { expect(sky.driftAt(a), `frame ${n}`).toBeNull(); continue }
      expect(sky.carriedFrame(a), `frame ${n}`).toBe(-1)
      const v = [...sky.skyShape(a).v!], by = sky.driftAt(a)
      if (LENT.some(([seq, first, last]) => a.seq === seq && n >= first && n <= last)) {
        lent.push(n)
        expect(by, `frame ${n}`).toBe(today(n)!.frame / GRID.fps)
        expect(v[DRIFT], `frame ${n}`).toBe(by)
        v[DRIFT] = a.n / GRID.fps
      } else {
        expect(by, `frame ${n}`).toBeNull()
        expect(v[DRIFT], `frame ${n}`).toBe(a.n / GRID.fps)
      }
      expect(v.length, `frame ${n}`).toBe(14)
      const pose = cells[a.seq].lens?.(a as never)
      expect(v[LOW], `the lens figure on ${n}`).toBe(lowOf(pose))
      asked++
      if (pose) posed++
      if (a.seq === 'n2' || n < at('35.1') || n >= at('36.1')) held[a.seq].push(JSON.stringify([n, v[LOW]]))
      else { typed.add(rowAt?.(n)?.id ?? null); bar35.push(v[LOW]!) }
      rows.push(JSON.stringify([n, v.filter((_, i) => i !== LOW)]))
    }
    expect(rows.length).toBe(2858)
    expect(asked).toBe(2858)
    expect(lent.length).toBe(115)
    expect(md5(rows.join('\n'))).toBe('14bfcbc6080a4e28f1d9853b77980df6')
    expect([at('35.1'), at('36.1')]).toEqual([3429, 3543])
    expect([held.n2.length, held.n4.length]).toEqual([1372, 1372])
    expect(md5(held.n2.join('\n'))).toBe('727223ca856c28ae6a9eee8b138761d4')
    expect(md5(held.n4.join('\n'))).toBe('34299161af3fb1145d35e2a5f1d06bba')
    expect(bar35.length).toBe(114)
    expect([[null], ['V5-calm']]).toContainEqual([...typed])
    expect(bar35).toEqual(bar35.map(() => (typed.has(null) ? 0 : 1)))
    console.log(`frames of bars 9 to 20 and 29 to 41 whose lens cell hands a pose: ${posed} of ${asked}`)
  })

  it('on the cut of 53 bars steps the drift on the cut of the lens before the second carried span and on the cut after it, and nowhere between', async () => {
    const { sky, contract, now } = await load('plan53')
    const fps = now.plan53.GRID.fps
    expect([now.plan53.at('20.1'), now.plan53.at('21.1'), now.plan53.at('29.1'), now.plan53.at('29.3')]).toEqual([1714, 1829, 2743, 2800])
    const drift = (n: number): number => sky.skyShape(contract.newAtOf(n)).v![DRIFT]!
    const step = (n: number): number => Math.round((drift(n) - drift(n - 1)) * fps)
    expect([step(1714), step(2736), step(5143)]).toEqual([-456, 458, 230])
    for (let n = 1715; n <= 2800; n++) if (n !== 2736) expect(step(n), `frame ${n}`).toBe(1)
    for (const n of [115, 456, 457, 1713, 2801, 4229, 4686, 5142, 5144, 5599]) expect(step(n), `frame ${n}`).toBe(1)
    expect(step(5600)).toBe(0)
  })

  it('on the cut of 53 bars tells, asked with a frame alone, the 55-bar cut\'s tale of the same frame on every carried frame, figure for figure, and on every other frame its own tale as it was, by hash', async () => {
    const a = await load('cut55'), b = await load('plan53')
    const { today, acted, sequenceAt } = b.now.plan53, end = a.now.cut55.GRID.frames - 1
    let told = 0
    for (const [first, last] of WHOLE) {
      for (let i = first; i <= last; i++) {
        for (const n of [i, i + 0.375]) {
          const t = today(n)
          expect(t, `frame ${n}`).not.toBeNull()
          expect(['n1', 'n3', 'n5', 'n6'], `frame ${n}`).toContain(sequenceAt(n)?.id)
          expect(acted(n), `frame ${n}`).toBe(n)
          const x = b.sky.skyAt(n), y = a.sky.skyAt(a.now.cut55.acted(Math.min(t!.frame, end)))
          expect(Object.keys(x).sort(), `frame ${n}`).toEqual([...FIGURES].sort())
          for (const k of FIGURES) expect(x[k], `${k} on ${n}`).toBe(y[k])
          told++
        }
      }
    }
    expect(told).toBe(2 * (457 + 907 + 1372))
    for (let i = EARLY[0]; i <= EARLY[1]; i++) for (const n of [i, i + 0.375]) {
      const x = b.sky.skyAt(n), y = a.sky.skyAt(a.now.cut55.acted(today(n)!.frame))
      for (const k of FIGURES) if (k !== 'seconds' && k !== 'ring') expect(x[k], `${k} on ${n}`).toBe(y[k])
      expect(x.seconds, `frame ${n}`).toBe(n / b.now.plan53.GRID.fps)
      expect(Math.abs(x.ring - y.ring), `ring on ${n}`).toBeLessThan(0.004)
    }
    expect(today(5600)!.frame).toBe(end + 1)
    const last = a.sky.skyAt(end), past = a.sky.skyAt(end + 1)
    for (const k of FIGURES) if (k !== 'seconds') expect(past[k], k).toBe(last[k])
    const rows: string[] = []
    for (const [first, last] of OTHER) for (let n = first; n <= last; n++) rows.push(JSON.stringify([n, b.sky.skyAt(n), b.sky.skyAt(n + 0.375)]))
    expect(rows.length).toBe(2858)
    expect(md5(rows.join('\n'))).toBe('80c2f0f6c11212d13814430e99bd0c4d')
  })
})
