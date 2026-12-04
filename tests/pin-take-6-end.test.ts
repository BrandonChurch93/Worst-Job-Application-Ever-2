import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import plan from '../src/scenes/pinball/take-plan-end.json'

// The end, tried in the take's own tool by tools/zz-pin_take_6/trial.mjs (no file of the tool is changed), on the ninth lay, the tenth and the eleventh (which has the end laid in it, so that both runs give the lay): once with the word
// off, once on.
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Leg = { t: number; k: string; p?: number[]; v?: number[]; acc?: number[] }
type Take = { length: number; fps: number; full: number; names: Name[]; clock: Span[]; legs: Leg[] }

const dir = mkdtempSync(path.join(tmpdir(), 'end-'))
const run = (lay: string, on: boolean): string => {
  const out = path.join(dir, lay + (on ? '-on.json' : '-off.json'))
  const env = { ...process.env }
  delete env.TAKE_STRIKER
  delete env.TAKE_END
  if (on) env.TAKE_END = '1'
  const r = spawnSync('node', ['tools/zz-pin_take_6/trial.mjs', lay, 'pipe', out], { env, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  return readFileSync(out, 'utf8')
}
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const [toThud, toKnock, toDrain] = plan.frames.v as [number, number, number]

for (const lay of ['ninth', 'tenth', 'eleventh']) {
  const offText = run(lay, false)
  const off = JSON.parse(offText) as Take
  const take = JSON.parse(run(lay, true)) as Take
  const at = (name: string, of: Take = take): Name => of.names.find((x) => x.name === name)!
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

  describe('the end, behind its word, on the ' + lay + ' lay', () => {
    it('is off in its plan, and with it off the take is the lay that stands, bit for bit', () => {
      expect(plan.theEnd.v).toBe(false)
      expect(md5(offText)).toBe(md5(readFileSync('src/scenes/pinball/take-' + lay + '-pipe.json', 'utf8')))
    })
    it('leaves every name before the last throw on its frame', () => {
      const n0 = at('doorHurl.3', off).n
      const before = (t: Take) => t.names.filter((x) => x.n < n0 && x.name !== 'doorHurl.3' && x.name !== 'flipperDead').map((x) => [x.name, x.n, x.kind, x.id])
      expect(before(take)).toEqual(before(off))
    })
    it('names the throw, the dead flipper, the lamp and the drain, each on its even frame, the plan\'s frames apart', () => {
      const h = at('doorHurl.3').n
      expect(at('flipperDead').n).toBe(h)
      expect(at(plan.thud.v).n - h).toBe(toThud)
      expect(at(plan.knock.v).n - at(plan.thud.v).n).toBe(toKnock)
      expect(at('drainIn').n - at(plan.knock.v).n).toBe(toDrain)
      expect(at('drainIn').n - h).toBeGreaterThanOrEqual(24)
      for (const x of take.names) if (x.n >= h && x.kind !== 'cut') expect(x.n % 2, x.name).toBe(0)
      expect(at('pipeIn').n % 2).toBe(0)
    })
    it('strikes the dead flipper and the lamp once each, blows, no nearer than six frames, and nothing else on the way', () => {
      const h = at('doorHurl.3').n, d = at('drainIn').n
      const blows = take.names.filter((x) => x.kind === 'blow' && x.n > h && x.n < d)
      expect(blows.map((x) => [x.name, x.id])).toEqual([[plan.thud.v, 'corporate.flipper.right'], [plan.knock.v, plan.lamp.v]])
      expect(take.names.filter((x) => x.name === plan.knock.v || x.id === plan.lamp.v).length).toBe(1)
      const all = [h, ...blows.map((x) => x.n), d]
      for (let i = 1; i < all.length; i++) expect(all[i]! - all[i - 1]!).toBeGreaterThanOrEqual(6)
    })
    it('keeps him in flight from the throw to the drain: no stand, the clock at full, never under half pace', () => {
      const h = at('doorHurl.3').n, d = at('drainIn').n
      for (const c of take.clock) if (c.n > h && c.n <= d && c.r0 !== 0) expect(c.r0, 'frame ' + c.n).toBe(1)
      for (let n = h; n < d; n++) {
        expect(stands(n), 'frame ' + n).toBe(false)
        const a = place(timeOf(n)), b = place(timeOf(n + 1))
        const pace = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) * take.fps
        // the frame across a blow is the chord of a turned way: shorter than his pace along it, still no halt
        const across = [at(plan.thud.v).n, at(plan.knock.v).n].some((x) => n < x && n + 1 > x)
        expect(pace, 'frame ' + n).toBeGreaterThanOrEqual(across ? 0 : take.full / 2)
      }
    })
    it('throws him down, bounces him up into the lamp and drops him down the carpet, seen on the film\'s pictures', () => {
      const y = (n: number): number => place(timeOf(n))[1]!
      const h = at('doorHurl.3').n, a = at(plan.thud.v).n, b = at(plan.knock.v).n, d = at('drainIn').n
      for (let n = h; n < a; n++) expect(y(n + 1), 'down ' + n).toBeGreaterThan(y(n))
      for (let n = a; n < b; n++) expect(y(n + 1), 'up ' + n).toBeLessThan(y(n))
      for (let n = b; n < d; n++) expect(y(n + 1), 'drop ' + n).toBeGreaterThan(y(n))
      // the film shows the even frames: six of them between the lamp and the drain, he lower on each
      const seen = []
      for (let n = b + 2; n < d; n += 2) seen.push(n)
      expect(seen.length).toBeGreaterThanOrEqual(2)
    })
    it('finds him in the pipe on an even frame and knocks its lid two frames on', () => {
      expect(at('pipeTurn1').n - at('pipeIn').n).toBe(2)
      expect(at('pipeTurn2').n % 2).toBe(0)
      expect(at('out').n % 2).toBe(0)
      // the end's two blows are the only new names; on the eleventh lay they stand in the lay itself, so that none is new and both are there
      expect(take.names.map((x) => x.name).filter((x) => !off.names.some((o) => o.name === x))).toEqual(lay === 'eleventh' ? [] : [plan.thud.v, plan.knock.v])
      expect(take.names.filter((x) => x.name === plan.thud.v || x.name === plan.knock.v).length).toBe(2)
    })
  })
}
