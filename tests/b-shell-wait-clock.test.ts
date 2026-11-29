import { describe, expect, it } from 'vitest'
import * as engine from '../src/audio/index'
import * as stageModule from '../src/stage/stage'
import * as botsModule from '../src/stage/bots'
import * as pagesModule from '../src/pages'
import * as configModule from '../src/config'
import { LIVE } from '../src/audio/levels'
import { config, stepHz } from '../src/config'
import type { DriverView, Pointer } from '../src/stage/types'
import { visit } from '../tools/lib/sound-visit.mjs'
import shipped from '../public/audio/index.json'

interface Call { at: number; event?: { name: string; page?: string } }
interface Entry { at: number; line: string; what: string; start?: number }
interface Circle { x: number; y: number; r: number }
interface Ask { at: number; owed: boolean }
interface Run { finished: boolean; seconds: number; full: number; asked: number; ends: number; press: number | undefined; done: number; asks: Ask[]; grip: { x: number; y: number }[] }

const LINE = 'line.step2.crank.1'
const SECONDS = shipped.lines.find((l) => l.id === LINE)!.seconds
// The most of its crank the page takes in a step, in radians, and how far ahead of the grip the page's hint stands once the grip is held.
const TAKEN = 0.5
const HINT_AHEAD = 0.15

// The circle through the places of the grip, by least squares.
function circleOf(p: { x: number; y: number }[]): Circle {
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0
  for (const q of p) {
    const z = q.x * q.x + q.y * q.y
    sx += q.x; sy += q.y; sxx += q.x * q.x; syy += q.y * q.y; sxy += q.x * q.y; sxz += q.x * z; syz += q.y * z; sz += z
  }
  const m = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, p.length]]
  const v = [sxz, syz, sz]
  const det = (a: number[][]): number => a[0]![0]! * (a[1]![1]! * a[2]![2]! - a[1]![2]! * a[2]![1]!) - a[0]![1]! * (a[1]![0]! * a[2]![2]! - a[1]![2]! * a[2]![0]!) + a[0]![2]! * (a[1]![0]! * a[2]![1]! - a[1]![1]! * a[2]![0]!)
  const put = (k: number): number[][] => m.map((row, i) => row.map((x, j) => (j === k ? v[i]! : x)))
  const d = det(m)
  const a = det(put(0)) / d
  const b = det(put(1)) / d
  return { x: a / 2, y: b / 2, r: Math.sqrt(det(put(2)) / d + (a * a + b * b) / 4) }
}

// One visit of the live site through the stage and the sound engine. stop: the sound's clock stands still from so many seconds after crank-full. fast: the crank is turned as fast as the page takes it, round this circle.
async function run(bot: 'keen' | 'clumsy', o: { stop?: number; fast?: Circle } = {}): Promise<Run> {
  const asks: Ask[] = []
  const grip: { x: number; y: number }[] = []
  let real = 0
  let stopAt = Infinity
  const sound = {
    ...engine,
    makeSound: (opts: Parameters<typeof engine.makeSound>[0]) => {
      const s = engine.makeSound(opts)
      const owed = s.owed.bind(s)
      const unlock = s.unlock.bind(s)
      s.owed = (page) => {
        const v = owed(page)
        if (page === 'step2') asks.push({ at: real, owed: v })
        return v
      }
      s.unlock = async () => {
        const w = globalThis.window as unknown as { AudioContext: new () => object }
        const Base = w.AudioContext
        w.AudioContext = class extends Base {
          constructor() {
            super()
            let t = 0
            Object.defineProperty(this, 'currentTime', { get: () => t, set: (v: number) => { real = v; t = Math.min(v, stopAt) } })
          }
        }
        await unlock()
      }
      return s
    }
  }
  class Driver extends botsModule.BotDriver {
    private state: 'none' | 'at' | 'turning' = 'none'
    override input(v: DriverView): Pointer {
      if (v.page.id !== 'step2' || v.turning || v.page.gag() !== 'step2.crank') return super.input(v)
      const h = v.page.hint()
      if (!h) return super.input(v)
      const at = { x: h.x, y: h.y - v.scroll }
      if (!o.fast) {
        if (h.down) grip.push(at)
        return super.input(v)
      }
      const c = o.fast
      if (h.dodge || Math.abs(Math.hypot(at.x - c.x, at.y - c.y) - c.r) > 1.5) return super.input(v)
      if (this.state !== 'turning') {
        this.moveTo(at.x, at.y)
        if (h.down) this.state = 'turning'
        return { x: at.x, y: at.y, down: h.down }
      }
      if (!h.down) return super.input(v)
      const a = Math.atan2(at.y - c.y, at.x - c.x) - HINT_AHEAD + TAKEN + 0.1
      const to = { x: c.x + c.r * Math.cos(a), y: c.y + c.r * Math.sin(a) }
      this.moveTo(to.x, to.y)
      return { ...to, down: true }
    }
  }
  const modules: Record<string, unknown> = { '/src/audio/index.ts': sound, '/src/stage/stage.ts': stageModule, '/src/stage/bots.ts': { ...botsModule, BotDriver: Driver }, '/src/pages/index.ts': pagesModule, '/src/config.ts': configModule }
  const calls: Call[] = []
  const seen: Call[] = []
  calls.push = (x: Call) => {
    if (o.stop !== undefined && x.event?.name === 'crank-full') stopAt = x.at + o.stop
    return seen.push(x)
  }
  const v = (await visit(async (f: string) => modules[f], config, bot, config.seed, calls as never)) as { finished: boolean; seconds: number; log: Entry[] }
  const on2 = seen.filter((x) => x.event?.page === 'step2').map((x) => ({ at: x.at, name: x.event!.name }))
  const full = on2.find((e) => e.name === 'crank-full')!.at
  const said = v.log.find((e) => e.line === LINE && e.what === 'spoken')!
  return { finished: v.finished, seconds: v.seconds, full, asked: said.at, ends: said.start! + SECONDS, press: on2.find((e) => e.name === 'button-press' && e.at >= full)?.at, done: on2.filter((e) => e.name === 'field-done').pop()!.at, asks, grip }
}

// The asks of the page are told the sound's time of the loop before, so an ask stands up to this long after its time.
const LOOP = Math.round(stepHz / 60) / stepHz
const heldSteps = (r: Run): number => r.asks.filter((a) => a.owed).length
const most = Math.round((SECONDS + LIVE.owedOverSeconds) * stepHz)

describe('change note 004, item 3: Continue on step 2 and a sound clock that stands still', () => {
  it('with the clock running Continue is not to be pressed before line 4b has ended, and the bound is never what ends the wait', async () => {
    const keen = await run('keen')
    const runs = { keen, clumsy: await run('clumsy'), fastest: await run('keen', { fast: circleOf(keen.grip) }) }
    expect(runs.fastest.full).toBeLessThan(keen.full - 0.5)
    for (const [name, r] of Object.entries(runs)) {
      expect(r.finished, name).toBe(true)
      expect(r.asked, name).toBeCloseTo(r.full, 2)
      const during = r.asks.filter((a) => a.at >= r.asked && a.at < r.ends - 1e-9)
      expect(during.length, name).toBeGreaterThan((r.ends - r.asked - 2 * LOOP) * stepHz)
      expect(during.every((a) => a.owed), name).toBe(true)
      expect(r.asks.filter((a) => a.owed && (a.at < r.asked - LOOP || a.at >= r.ends)), name).toEqual([])
      expect(heldSteps(r), name).toBeLessThanOrEqual(Math.ceil((r.ends - r.asked) * stepHz) + Math.round(LOOP * stepHz))
      expect(heldSteps(r), name).toBeLessThan(most)
      expect(r.press, name).toBeDefined()
      expect(r.press!, name).toBeGreaterThanOrEqual(r.ends)
    }
  }, 240000)

  it('with the clock stopped 0.5 s after crank-full the line is owed for its seconds and LIVE.owedOverSeconds of the page, Continue is pressed and both bots finish the visit', async () => {
    for (const bot of ['keen', 'clumsy'] as const) {
      const r = await run(bot, { stop: 0.5 })
      expect(heldSteps(r), bot).toBe(most)
      const last = r.asks.filter((a) => a.owed).pop()!.at
      expect(last, bot).toBeLessThanOrEqual(r.full + SECONDS + LIVE.owedOverSeconds + LOOP)
      expect(r.press, bot).toBeDefined()
      expect(r.press!, bot).toBeGreaterThanOrEqual(Math.max(r.done, last))
      expect(r.press!, bot).toBeLessThan(Math.max(r.done, r.full + SECONDS + LIVE.owedOverSeconds) + config.live.skipLinkAfterSeconds)
      expect(r.finished, bot).toBe(true)
    }
  }, 240000)
})
