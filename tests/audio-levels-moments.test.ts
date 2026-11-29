import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import * as engine from '../src/audio/index'
import * as stageModule from '../src/stage/stage'
import * as botsModule from '../src/stage/bots'
import * as pagesModule from '../src/pages'
import * as configModule from '../src/config'
import { cueOfEvent, newSilent, silentEvents, spoken } from '../src/audio/cues'
import { changeCuesOf } from '../src/audio/change'
import { keyBeat, keyIndex, keyPage, standIns } from '../src/audio/standin'
import { config } from '../src/config'
import { narration } from '../src/copy'
import { visit } from '../tools/lib/sound-visit.mjs'
import { MOMENTS, heardSpans, restFor, scriptFor, shortBy } from '../tools/lib/sound-levels.mjs'

interface Entry { at: number; line: string; trigger: string; what: string; start?: number; seconds?: number }
interface Call { at: number; event?: { name: string; page?: string } }
interface Span { line: string; at: number; trigger: string; start: number; end: number }
interface Moment { name: string; page: string; line: string; event: string; waits?: boolean }
interface Visit { log: Entry[]; voices: { id: string; start: number }[]; finished: boolean; seconds: number }
type Film = Parameters<typeof standIns>[0]

const root = process.cwd()
const modules: Record<string, unknown> = { '/src/audio/index.ts': engine, '/src/stage/stage.ts': stageModule, '/src/stage/bots.ts': botsModule, '/src/pages/index.ts': pagesModule, '/src/config.ts': configModule }
const load = async (f: string) => modules[f]
const film = narration.film as NonNullable<Film>
const first = (key: string): string => (spoken[key]?.after === undefined ? key : first(spoken[key]!.after!))
const known = (name: string, page: string): boolean => cueOfEvent(name) !== undefined || newSilent.includes(name) || silentEvents.includes(name) || changeCuesOf(name, page).length > 0
const spans = heardSpans as (log: Entry[], table: typeof spoken) => Span[]
const moments = MOMENTS as Moment[]
const lengths = new Map((JSON.parse(readFileSync(path.join(root, 'public', 'audio', 'index.json'), 'utf8')) as { lines: { id: string; seconds: number }[] }).lines.map((l) => [l.id, l.seconds]))
const rest = restFor as (m: Moment, seconds: number) => { page: string; line: string; seconds: number }
const go = async (calls: Call[], pause: ReturnType<typeof rest> | null = null): Promise<Visit> => (visit as (...a: unknown[]) => Promise<Visit>)(load, config, 'keen', config.seed, calls, false, pause)
const said = (line: string, at: number, start: number, seconds: number, trigger = 'event x'): Entry => ({ at, line, trigger, what: 'spoken', start, seconds })

describe('the moments of the levels check', () => {
  it('names only lines of the script that have a kept record today, each once', () => {
    const script = standIns()
    expect(MOMENTS.length).toBeGreaterThan(0)
    expect(new Set(MOMENTS.map((m) => m.line)).size).toBe(MOMENTS.length)
    expect(new Set(MOMENTS.map((m) => m.name)).size).toBe(MOMENTS.length)
    for (const m of MOMENTS) {
      expect(m.line.startsWith('line.'), m.line).toBe(true)
      expect(script.has(m.line.slice(5)), `${m.line} is a line of the script`).toBe(true)
      expect(existsSync(path.join(root, 'audio', 'kept', `${m.line}.json`)), `${m.line} has a record in audio/kept`).toBe(true)
    }
  })

  it('names for each line the event that sets it off in the table of the engine, on the page of the line, and no event the engine does not know', () => {
    for (const m of MOMENTS) {
      const key = m.line.slice(5)
      expect(spoken[key], m.line).toBeDefined()
      expect(m.page, m.line).toBe(keyPage(key))
      expect(m.event, m.line).toBe(spoken[first(key)]!.event)
      expect(known(m.event, m.page), `${m.event} on ${m.page}`).toBe(true)
    }
    expect(known('slab-drop', 'step1')).toBe(true)
    expect(known('no-such-event', 'step1')).toBe(false)
  })

  it('says in its first line how many lines it reads and on how many pages', () => {
    const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
    const head = readFileSync(path.join(root, 'tools', 'lib', 'sound-levels.mjs'), 'utf8').split('\n')[0]!
    expect(head).toContain(`${words[MOMENTS.length]} lines`)
    expect(head).toContain(`${words[new Set(MOMENTS.map((m) => m.page)).size]} pages`)
  })

  it('gives the engine a script of the line and the parts before it, and no other line', () => {
    for (const m of MOMENTS) {
      const key = m.line.slice(5)
      const s = scriptFor(film, m.line) as { film: NonNullable<Film>; drafts: NonNullable<Film> }
      expect(Object.keys(s.film)).toEqual([keyBeat(key)])
      expect(s.drafts).toEqual({})
      const lines = standIns(s.film, s.drafts)
      expect([...lines.keys()].sort()).toEqual(Array.from({ length: keyIndex(key) + 1 }, (_, i) => `${keyBeat(key)}.${i}`).sort())
      expect(lines.get(key)!.text).toBe(standIns().get(key)!.text)
      for (let k = key; spoken[k]?.after !== undefined; k = spoken[k]!.after!) expect(lines.has(spoken[k]!.after!), `${m.line} needs ${spoken[k]!.after}`).toBe(true)
    }
    expect(standIns({}, {}).size).toBe(0)
  })
})

describe('where a line was heard, from the log of the narrator', () => {
  it('leaves a line that was taken back out and ends a cut line where it was cut', () => {
    const log: Entry[] = [said('line.a.0', 1, 1, 4), { at: 1.5, line: 'line.a.0', trigger: 'event y', what: 'cut', start: 1, seconds: 1.2 }, said('line.b.0', 6, 7, 2), { at: 6.5, line: 'line.b.0', trigger: 'its page was left', what: 'taken back', start: 7 }]
    expect(spans(log, {})).toEqual([{ line: 'line.a.0', at: 1, trigger: 'event x', start: 1, end: 2.2 }])
  })

  it('moves the later parts of a line that a jump ended, by what the jump took, and by the whole line when it had not begun', () => {
    const table = { 'u.0': { event: 'x', until: [], jump: ['turn'] }, 'u.1': { event: null, until: [], after: 'u.0' }, 'u.2': { event: null, until: [], after: 'u.1' } }
    const booked = [said('line.u.0', 10, 10, 8), said('line.u.1', 10, 18.3, 2, 'after line.u.0'), said('line.u.2', 10, 20.6, 1.5, 'after line.u.1')]
    const jumped = spans([...booked, { at: 10.2, line: 'line.u.0', trigger: 'event turn', what: 'cut', start: 10, seconds: 3 }], table)
    expect(jumped.map((x) => [x.line, Number(x.start.toFixed(3)), Number(x.end.toFixed(3))])).toEqual([['line.u.0', 10, 13], ['line.u.1', 13.3, 15.3], ['line.u.2', 15.6, 17.1]])
    const other = spans([...booked, { at: 10.2, line: 'line.u.0', trigger: 'event page-turn', what: 'cut', start: 10, seconds: 3 }], table)
    expect(other.map((x) => Number(x.start.toFixed(3)))).toEqual([10, 18.3, 20.6])
    const early = spans([said('line.u.0', 10, 12, 8), said('line.u.1', 10, 20.3, 2, 'after line.u.0'), { at: 10.2, line: 'line.u.0', trigger: 'event turn', what: 'cut', start: 12, seconds: 0 }], table)
    expect(early.map((x) => [x.line, Number(x.start.toFixed(3))])).toEqual([['line.u.1', 12]])
  })

  it('agrees with the voices of the keen visit, and finds every moment set off by its own event and heard there', async () => {
    const calls: Call[] = []
    const v: { log: Entry[]; voices: { id: string; start: number }[]; finished: boolean } = await visit(load, config, 'keen', config.seed, calls as never)
    expect(v.finished).toBe(true)
    const heard = spans(v.log, spoken)
    expect(heard.length).toBeGreaterThanOrEqual(MOMENTS.length)
    for (const h of heard) {
      const voice = v.voices.filter((x) => x.id === h.line).pop()
      expect(voice, h.line).toBeDefined()
      expect(Math.abs(voice!.start - h.start), `${h.line} starts where its voice does`).toBeLessThan(0.011)
    }
    for (const m of MOMENTS) {
      const on = calls.filter((x) => x.event?.name === m.event && x.event.page === m.page)
      expect(on.length, `${m.event} on ${m.page}`).toBeGreaterThanOrEqual(1)
      const h = heard.find((x) => x.line === m.line)
      expect(h, `${m.line} is heard`).toBeDefined()
      expect(on.some((x) => Math.abs(x.at - h!.at) < 0.011), `${m.line} is set off at its event`).toBe(true)
      expect(h!.start).toBeGreaterThanOrEqual(h!.at - 1e-9)
    }
    const part = v.log.find((e) => e.what === 'spoken' && e.line === 'line.boss.unfold.2')!
    const cut = v.log.some((e) => e.what === 'cut' && e.line === 'line.boss.unfold.0' && e.trigger === 'event boss-turn')
    if (cut) expect(heard.find((x) => x.line === 'line.boss.unfold.2')!.start).toBeLessThan(part.start!)
  }, 60000)
})

// The Builder's question of 29 November: the levels check said the shout was cut. Nothing cuts it: the engine leaves out the silence at the front of its file, so that its voice starts with the press.
describe('a line heard for less than its file', () => {
  const short = shortBy as (heard: number, file: number, lead: number, wasCut: boolean) => { cut: boolean; skipsFrontMs: number }

  it('is whole when nothing is missing, skips silence at the front when no more than its lead-in is missing and nothing cut it, and is cut otherwise', () => {
    expect(short(4, 4, 0.1, false)).toEqual({ cut: false, skipsFrontMs: 0 })
    expect(short(3.99, 4, 0, false)).toEqual({ cut: false, skipsFrontMs: 0 })
    expect(short(3.946, 4, 0.1, false)).toEqual({ cut: false, skipsFrontMs: 54 })
    expect(short(3.9, 4, 0.1, false)).toEqual({ cut: false, skipsFrontMs: 100 })
    expect(short(3.946, 4, 0.1, true)).toEqual({ cut: true, skipsFrontMs: 0 })
    expect(short(3.946, 4, 0.03, false)).toEqual({ cut: true, skipsFrontMs: 0 })
    expect(short(1.2, 4, 0.1, false)).toEqual({ cut: true, skipsFrontMs: 0 })
  })

  it('on the keen visit says of the shout that it skips its silent lead-in, by the engine\'s own number, and of no other line', async () => {
    const rows = (JSON.parse(readFileSync(path.join(root, 'public', 'audio', 'index.json'), 'utf8')) as { lines: { id: string; seconds: number; starts?: number[] }[] }).lines
    const v = await go([])
    const log = v.log as (Entry & { why?: string })[]
    const read = spans(log, spoken).map((x) => {
      const row = rows.find((l) => l.id === x.line)!
      return { line: x.line, ...short(x.end - x.start, row.seconds, row.starts?.[0] ?? 0, log.some((e) => e.what === 'cut' && e.line === x.line)) }
    })
    const skipping = read.filter((r) => r.skipsFrontMs > 0)
    const told = log.filter((e) => e.what === 'spoken' && /into its file/.test(e.why ?? ''))
    expect(told.length).toBe(1)
    expect(skipping.map((r) => r.line)).toEqual([told[0]!.line])
    expect(skipping[0]!.cut).toBe(false)
    const skipped = Number(/, ([0-9.]+) s into its file/.exec(told[0]!.why!)![1])
    expect(skipped).toBeGreaterThan(0.011)
    expect(skipping[0]!.skipsFrontMs).toBe(Math.round(skipped * 1000))
    expect(skipped).toBeLessThanOrEqual(rows.find((l) => l.id === told[0]!.line)!.starts![0]! + 1e-6)
    for (const r of read.filter((x) => x.cut)) expect(log.some((e) => e.what === 'cut' && e.line === r.line), r.line).toBe(true)
  })
})

describe('a moment that waits for its line', () => {
  it('rests on the page of its line for the whole of it and for nothing else', () => {
    const waits = moments.filter((m) => m.waits)
    expect(waits.map((m) => m.line)).toEqual(['line.decision.letter.0'])
    for (const m of waits) {
      expect(lengths.get(m.line), m.line).toBeGreaterThan(0)
      expect(rest(m, lengths.get(m.line)!)).toEqual({ page: m.page, line: m.line, seconds: lengths.get(m.line)! })
    }
  })

  it('is heard whole in the visit that waits and cut short by the keen bot, and waits only where the keen bot cuts', async () => {
    const calls: Call[] = []
    const v = await go(calls)
    const heard = spans(v.log, spoken)
    const lengthIn = (list: Span[], line: string): number => { const h = list.find((x) => x.line === line)!; return h.end - h.start }
    for (const m of moments) {
      const whole = lengthIn(heard, m.line) >= lengths.get(m.line)! - 0.011
      expect(whole, `${m.line} in the keen visit`).toBe(m.waits !== true)
    }
    for (const m of moments.filter((x) => x.waits)) {
      const mine: Call[] = []
      const w = await go(mine, rest(m, lengths.get(m.line)!))
      expect(w.finished, m.line).toBe(true)
      const there = spans(w.log, spoken)
      expect(Math.abs(lengthIn(there, m.line) - lengths.get(m.line)!), `${m.line} in the visit that waits`).toBeLessThan(0.011)
      expect(w.log.some((e) => e.line === m.line && (e.what === 'cut' || e.what === 'taken back'))).toBe(false)
      expect(w.seconds).toBeGreaterThan(v.seconds)
      const booked = there.find((x) => x.line === m.line)!.at
      const before = (list: Call[]): string => JSON.stringify(list.filter((x) => x.at < booked - 1e-9))
      expect(heard.find((x) => x.line === m.line)!.at).toBeCloseTo(booked, 6)
      expect(before(mine)).toBe(before(calls))
      expect(mine.filter((x) => x.event?.name === m.event && x.event.page === m.page).length).toBeGreaterThanOrEqual(1)
    }
  }, 120000)
})
