import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as engine from '../src/audio/index'
import { makeSound, type SoundIndex } from '../src/audio/index'
import * as stageModule from '../src/stage/stage'
import * as botsModule from '../src/stage/bots'
import * as pagesModule from '../src/pages'
import * as configModule from '../src/config'
import { changeCue, changeCues } from '../src/audio/change'
import type { Sound } from '../src/audio/dsp'
import { LATE, burstAfterPowerUp, lateOf } from '../src/audio/late'
import { mixFilm, type FilmEvent } from '../src/audio/mix'
import { powerPlan } from '../src/boss/finish/acting'
import { finishNow } from '../src/boss/viewof'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { visit } from '../tools/lib/sound-visit.mjs'

// The kept power-up sound is moved, not changed (the Builder's ruling of 02:04Z, 29 November): it starts so that its 0.60 s point,
// where its bell and its ping begin, falls on the burst of the figure, on the live site and in the film's mix alike.

const root = process.cwd()
const index: { sfx: { id: string; seconds: number }[]; lines: { id: string; seconds: number; starts?: number[] }[] } = JSON.parse(readFileSync(path.join(root, 'public', 'audio', 'index.json'), 'utf8'))
const cut: { fps: number; events: { name: string; frame: number; x: number; page: string }[]; lines: { id: string; first: number; seconds: number }[] } = JSON.parse(readFileSync(path.join(root, 'cut', 'CUTLIST.json'), 'utf8'))
const LINE = 'line.boss.unfold.2'
const line = index.lines.find((l) => l.id === LINE)!
const POINT = 0.6
// The film lays the kept take of the line, the site says the file of public/audio/index.json. They are one take when their lengths are one.
const filmLine = cut.lines.find((l) => l.id === LINE)!
const oneTake = Math.abs(filmLine.seconds - line.seconds) <= 0.011
const CLEAR = 0.1
const FPS = config.film.fps
const SR = 48000

// A sound of the kept file's length that is silent but for one sample at the point.
const click = (seconds: number, at: number): Sound => {
  const x = new Float32Array(Math.round(seconds * SR))
  x[Math.round(at * SR)] = 0.5
  return { sampleRate: SR, channels: [x] }
}
const mixOf = (events: FilmEvent[], seconds: number) =>
  mixFilm({ sampleRate: SR, fps: FPS, seconds, events, lines: [], sounds: new Map([['power-up', click(index.sfx.find((s) => s.id === 'power-up')?.seconds ?? 0.762, POINT)]]), sfx: [], duckDb: config.audio.duckDb, holdMusicSeconds: config.audio.holdMusicSeconds, targetLufs: config.audio.filmLoudnessLufs, truePeakDb: config.audio.truePeakDb, standIns: new Map() })
const loudestAt = (s: Sound): number => {
  const x = s.channels[0]!
  let at = 0
  for (let i = 1; i < x.length; i++) if (Math.abs(x[i]!) > Math.abs(x[at]!)) at = i
  return at / s.sampleRate
}

describe('the power-up sound laid so that its bell falls on the burst', () => {
  it('is the one cue that is laid late, by the burst less its 0.60 s point, and its row and its kept file are as they were', () => {
    expect(Object.keys(LATE)).toEqual(['power-up'])
    expect(LATE['power-up']!.point).toBe(POINT)
    expect(lateOf('power-up')).toBeCloseTo(burstAfterPowerUp() - POINT, 9)
    expect(lateOf('power-up')).toBeGreaterThan(1)
    expect(lateOf('power-up')).toBeLessThan(1.1)
    for (const r of changeCues) if (r.id !== 'power-up') expect(lateOf(r.id), r.id).toBe(0)
    expect(lateOf(undefined)).toBe(0)
    expect(changeCue('power-up')).toMatchObject({ seconds: 0.8, class: 'mechanism', events: ['power-up'], made: true })
    const record = JSON.parse(readFileSync(path.join(root, 'audio', 'kept', 'power-up.json'), 'utf8'))
    expect(record.sha256).toBe('5b5a8bfc9e26053224d4b9631fdea8116fe7dd36f4663685eb0975c89b51a98b')
    const wav = path.join(root, 'audio', 'kept', 'power-up.wav')
    let bytes: Buffer | null = null
    try {
      bytes = readFileSync(wav)
    } catch {
      bytes = null
    }
    if (bytes) expect(createHash('sha256').update(bytes).digest('hex')).toBe(record.sha256)
  })

  it('takes the burst from the page: in the film the figure the page draws bursts as long after the event as the sound side reckons, to a step', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const seen = () => stage.events.find((e) => e.name === 'power-up')
    while (stage.page.id === 'step4' && !seen() && stage.time < 200) stage.advance(1)
    const e = seen()!
    expect(e).toBeDefined()
    stage.frameAt(stage.time)
    const f = finishNow()!
    expect(f.power).toBeTruthy()
    const burst = stage.time + f.power!.at + powerPlan(f.power!).end - f.time
    expect(Math.abs(burst - e.step / stepHz - burstAfterPowerUp())).toBeLessThanOrEqual(1 / stepHz + 1e-6)
  })

  it('in the film\'s mix starts the burst less 0.60 s after its event, so that the point is on the burst within a frame, and after the end of the file the site says and 0.1 s', () => {
    const e = cut.events.find((x) => x.name === 'power-up' && x.page === 'step4')!
    const said = cut.lines.find((l) => l.id === LINE)!
    expect(e).toBeDefined()
    expect(said).toBeDefined()
    // The film's own frames of the line and of the event, counted from a second before the line so that the mix is short.
    const zero = said.first - FPS
    const at = e.frame - zero
    const r = mixOf([{ name: e.name, frame: at, x: e.x, page: e.page }], at / FPS + 4)
    const laid = r.placed.filter((p) => p.kind === 'cue')
    expect(laid.length).toBe(1)
    const start = laid[0]!.sample / SR
    expect(laid[0]).toMatchObject({ event: 'power-up', cue: 'power-up', id: 'power-up', frame: Math.floor(start * FPS) })
    expect(start).toBeCloseTo(at / FPS + lateOf('power-up'), 4)
    const burst = at / FPS + burstAfterPowerUp()
    expect(Math.abs(loudestAt(r.sound) - burst)).toBeLessThan(0.5 / FPS)
    expect(start).toBeGreaterThanOrEqual((said.first - zero) / FPS + line.seconds + CLEAR)
  })

  const filmStart = (): number => (cut.events.find((x) => x.name === 'power-up' && x.page === 'step4')!.frame - filmLine.first) / FPS + lateOf('power-up')

  it.skipIf(!oneTake)('in the film starts after the end of the take the film lays and 0.1 s', () => {
    expect(filmStart()).toBeGreaterThanOrEqual(filmLine.seconds + CLEAR)
  })

  it.runIf(!oneTake)('while the film lays a longer take of the line than the site says, does not hold the 0.1 s after the line there: it starts in the take\'s pause, 0.1 s and more after the phrase before', () => {
    const record: { seconds: number; measured: { hitsAt: { start: number; end: number }[] } } = JSON.parse(readFileSync(path.join(root, 'audio', 'kept', `${LINE}.json`), 'utf8'))
    expect(record.seconds).toBeCloseTo(filmLine.seconds, 2)
    expect(filmLine.seconds).toBeGreaterThan(line.seconds)
    const start = filmStart()
    expect(start).toBeLessThan(filmLine.seconds)
    const before = record.measured.hitsAt.filter((h) => h.start < start)
    expect(before.length).toBeGreaterThan(0)
    expect(start).toBeGreaterThanOrEqual(Math.max(...before.map((h) => h.end)) + CLEAR)
  })

  it('never starts before the end of the kept line and 0.1 s, by the kept line\'s own times', () => {
    expect(line.starts!.length).toBe(2)
    expect(lateOf('power-up')).toBeGreaterThanOrEqual(line.seconds - line.starts![1]! + CLEAR)
  })

  it('on the live site starts the burst less 0.60 s after its event, once, after the line\'s end and 0.1 s, on the keen and the clumsy visit', async () => {
    const modules: Record<string, unknown> = { '/src/audio/index.ts': engine, '/src/stage/stage.ts': stageModule, '/src/stage/bots.ts': botsModule, '/src/pages/index.ts': pagesModule, '/src/config.ts': configModule }
    for (const bot of ['keen', 'clumsy']) {
      const calls: { at: number; event?: { name: string; page?: string } }[] = []
      const started: { id: string; asked: number; start: number; stop: number | null }[] = []
      await visit(async (f: string) => modules[f], config, bot, config.seed, calls as never, false, null, started as never)
      const events = calls.filter((x) => x.event?.name === 'power-up' && x.event.page === 'step4')
      const sounds = started.filter((x) => x.id === 'power-up')
      expect(events.length, bot).toBe(1)
      expect(sounds.length, bot).toBe(1)
      expect(sounds[0]!.asked, bot).toBeCloseTo(events[0]!.at, 6)
      expect(sounds[0]!.start, bot).toBeCloseTo(events[0]!.at + lateOf('power-up'), 6)
      expect(sounds[0]!.stop, bot).toBeNull()
      const said = started.filter((x) => x.id === LINE && (x.stop === null || x.stop > x.start))
      expect(said.length, bot).toBe(1)
      expect(sounds[0]!.start, bot).toBeGreaterThanOrEqual(said[0]!.start + line.seconds + CLEAR)
    }
  })
})

class Param {
  value = 1
  setValueAtTime(v: number) { this.value = v }
  linearRampToValueAtTime(v: number) { this.value = v }
  cancelScheduledValues() { /* nothing to cancel */ }
}
class Node {
  connect() { /* nothing to join */ }
}
class Gain extends Node { gain = new Param() }
class Panner extends Node { pan = new Param() }
class Source extends Node {
  buffer: { id: string } | null = null
  loop = false
  playbackRate = new Param()
  started: number | null = null
  stopped: number | null = null
  onended: (() => void) | null = null
  start(t: number) { this.started = t }
  stop(t: number) { this.stopped = t }
}
let contexts: FakeContext[] = []
class FakeContext {
  currentTime = 0
  state = 'suspended'
  destination = new Node()
  sources: Source[] = []
  constructor() { contexts.push(this) }
  resume() { this.state = 'running'; return Promise.resolve() }
  suspend() { this.state = 'suspended'; return Promise.resolve() }
  close() { return Promise.resolve() }
  createGain() { return new Gain() }
  createStereoPanner() { return new Panner() }
  createBufferSource() { const s = new Source(); this.sources.push(s); return s }
  decodeAudioData(bytes: ArrayBuffer, ok: (b: unknown) => void) {
    ok({ id: new TextDecoder().decode(new Uint8Array(bytes)), numberOfChannels: 1 })
    return Promise.resolve()
  }
}

describe('the power-up sound while it waits for its start on the site', () => {
  beforeEach(() => {
    contexts = []
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
  })
  afterEach(() => vi.unstubAllGlobals())

  const site = async () => {
    const pack = new TextEncoder().encode('power-up')
    const made: SoundIndex = { version: 1, pack: { file: 'sfx.bin', bytes: pack.length }, sfx: [{ id: 'power-up', at: 0, bytes: pack.length, seconds: 0.762, mime: 'audio/flac' }], loops: [], lines: [] }
    vi.stubGlobal('fetch', async (url: string) => (url.endsWith('sfx.bin') ? { ok: true, arrayBuffer: async () => pack.buffer.slice(pack.byteOffset, pack.byteOffset + pack.length) } : { ok: false, status: 404 }))
    const s = makeSound({ base: './audio/', index: made })
    await s.unlock()
    const ctx = contexts[0]!
    const send = (name: string) => s.event({ name, x: 960, y: 540, hitsCursor: false, page: 'step4' }, 'live')
    const mine = () => ctx.sources.filter((x) => x.buffer?.id === 'power-up')
    return { ctx, send, mine }
  }

  for (const leave of ['skip', 'page-turn']) {
    it(`is taken back by a ${leave} that comes before it has begun, and is left to ring by one that comes after`, async () => {
      const early = await site()
      early.ctx.currentTime = 5
      early.send('power-up')
      expect(early.mine().map((x) => [x.started, x.stopped])).toEqual([[5 + lateOf('power-up'), null]])
      early.ctx.currentTime = 5.5
      early.send(leave)
      expect(early.mine().map((x) => x.stopped)).toEqual([5.5])
      early.ctx.currentTime = 9
      early.send('power-up')
      expect(early.mine().map((x) => x.started)).toEqual([5 + lateOf('power-up'), 9 + lateOf('power-up')])
      vi.unstubAllGlobals()
      contexts = []
      vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
      const begun = await site()
      begun.ctx.currentTime = 5
      begun.send('power-up')
      begun.ctx.currentTime = 5 + lateOf('power-up') + 0.2
      begun.send(leave)
      expect(begun.mine().map((x) => x.stopped)).toEqual([null])
    })
  }
})
