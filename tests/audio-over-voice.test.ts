import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Sound } from '../src/audio/dsp'
import { frameSample, mixFilm, panGains, type MixInput } from '../src/audio/mix'
import { DUCK, OVER_VOICE, db, toDb } from '../src/audio/levels'
import { duckAt, duckSpans, overVoice } from '../src/audio/narrator'
import { eventCues } from '../src/audio/cues'
import { makeSound, type SoundIndex } from '../src/audio/index'
import { FINISH } from '../src/boss/tune'

// The fire of the finish is let through the hold-down under the shout as it begins (OVER_VOICE). Every other cue is laid as it was.

const cfg: any = JSON.parse(readFileSync(path.join(process.cwd(), 'config', 'showcase.json'), 'utf8'))
const shipped: any = JSON.parse(readFileSync(path.join(process.cwd(), 'public', 'audio', 'index.json'), 'utf8'))
const SR: number = cfg.audio.sampleRate
const FPS: number = cfg.film.fps
const LOW = db(-cfg.audio.duckDb)
const FIRE = 'finish-fire'
const OPTION = OVER_VOICE[FIRE]!

// builder: from here to the next mark this file and the file that measured the commit before the option are the same text.
function noise(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2147483648 - 1
  }
}
function burst(seconds: number, seed: number, level: number): Sound {
  const n = Math.round(seconds * SR)
  const x = new Float32Array(n)
  const r = noise(seed)
  for (let i = 0; i < n; i++) x[i] = level * r() * (1 - i / n)
  return { sampleRate: SR, channels: [x] }
}
function steady(seconds: number, seed: number, level: number, channels = 1): Sound {
  const n = Math.round(seconds * SR)
  const r = noise(seed)
  return { sampleRate: SR, channels: Array.from({ length: channels }, () => Float32Array.from({ length: n }, () => level * r())) }
}
function kit(): Map<string, Sound> {
  const m = new Map<string, Sound>()
  m.set('button-press', burst(0.3, 11, 0.5))
  for (let v = 1; v <= 4; v++) m.set(`step.${v}`, burst(0.12, 20 + v, 0.2))
  for (let v = 1; v <= 3; v++) m.set(`bolt-fire.${v}`, burst(0.4, 30 + v, 0.5))
  m.set('shredder', steady(1.5, 41, 0.1))
  m.set('room-tone', steady(2, 42, 0.004, 2))
  m.set('finish-fire', burst(2.2, 43, 0.56))
  m.set('line.t.0', steady(3, 51, 0.12))
  m.set('line.t.1', steady(1.5, 52, 0.12))
  return m
}
const film = (events: MixInput['events'], lines: MixInput['lines'], sounds = kit(), targetLufs: number = cfg.audio.filmLoudnessLufs): MixInput => ({
  sampleRate: SR, fps: FPS, seconds: 10, events, lines, sounds, sfx: cfg.audio.sfx, duckDb: cfg.audio.duckDb, holdMusicSeconds: cfg.audio.holdMusicSeconds,
  targetLufs, truePeakDb: cfg.audio.truePeakDb, standIns: new Map()
})
const FIRE_FRAME = 240
// The strides of this fixture are the ones measured before. The stride has had no sound since change note 012, item 4, so the table is given its old row for this file alone.
eventCues['step'] = 'step'
const plain: MixInput['events'] = [
  ...Array.from({ length: 8 }, (_, i) => ({ name: 'step', frame: 20 + i * 14, x: 200 + i * 200 })),
  { name: 'button-press', frame: 150, x: 700 },
  { name: 'bolt-fire', frame: 200, x: 1500 },
  { name: 'shredder', frame: 230, x: 960 },
  { name: 'bolt-fire', frame: 262, x: 400 },
  { name: 'button-press', frame: 300, x: 1200 },
  { name: 'shredder-stop', frame: 330, x: 960 },
  { name: 'step', frame: 420, x: 960 },
  { name: 'button-press', frame: 520, x: 960 }
]
const spokenLines: MixInput['lines'] = [{ id: 'line.t.0', beat: 't', frame: 130 }, { id: 'line.t.1', beat: 't', frame: 400 }]
const withFire: MixInput['events'] = [...plain, { name: 'finish-fire', frame: FIRE_FRAME, x: 960 }]
const sha = (s: Sound): string => {
  const h = createHash('sha256')
  for (const c of s.channels) h.update(new Uint8Array(c.buffer, c.byteOffset, c.byteLength))
  return h.digest('hex')
}
// builder ends

// MEASURED on the commit before the option, 54a08ce1, by the builder above: the mix of the film without the fire, of the one cue under a line, and of the film with the fire.
const BEFORE = {
  plain: 'e38112bee48d293ecb02289f59e4a0b7159c916965bb1b05d226e45137bf9450',
  oneCue: 'c7b2b063ca6077b56c155a35efa06e866e1ca1d9edb10a5d9650d6ed2a342018',
  withFire: 'd855f2f106f730d50b67049033597514794b9e7a4634ebfd06e4eb31869e36c9'
}

// A film whose mastering is one gain: the level asked for is so low that no peak comes near the ceiling.
const QUIET_LUFS = -45
const at = (frame: number) => frameSample(frame, FPS, SR)
const flat = (seconds: number, level: number): Sound => ({ sampleRate: SR, channels: [new Float32Array(Math.round(seconds * SR)).fill(level)] })
const still = (seconds: number): Sound => ({ sampleRate: SR, channels: [new Float32Array(Math.round(seconds * SR))] })
// The fire is a level that does not move and a little noise, so the mix has a loudness; the voice is a file with nothing in it, which still makes a span.
function trial(lineFrame: number, lineSeconds: number, fires: number[], more: MixInput['events'] = [], holdEnd?: number) {
  const sounds = new Map<string, Sound>([[FIRE, flat(2.2, 0.5)], ['line.t.0', still(lineSeconds)], ['button-press', flat(0.3, 0.25)]])
  const r = noise(7)
  const hiss = Float32Array.from({ length: SR }, () => 0.01 * r())
  sounds.set('step.1', { sampleRate: SR, channels: [hiss] })
  const input = film([{ name: 'step', frame: 540, x: 960 }, ...fires.map((frame) => ({ name: 'finish-fire', frame, x: 960 })), ...more], [{ id: 'line.t.0', beat: 't', frame: lineFrame, ...(holdEnd !== undefined ? { holdEnd } : {}) }], sounds, QUIET_LUFS)
  const result = mixFilm(input)
  const spans = duckSpans([{ start: at(lineFrame) / SR, end: at(lineFrame) / SR + Math.min(lineSeconds, holdEnd ?? lineSeconds) }], DUCK.attackSeconds, DUCK.releaseSeconds)
  const duck = (i: number) => duckAt(i / SR, spans, LOW, DUCK.attackSeconds, DUCK.releaseSeconds)
  const scale = db(result.mastered.gainDb) * panGains(960).left
  return { result, duck, gain: (i: number, level = 0.5) => result.sound.channels[0]![i]! / (level * scale) }
}
const stretchDb = (gain: (i: number) => number, from: number, to: number): number[] => {
  const n = Math.round(0.005 * SR)
  const out: number[] = []
  for (let a = from; a + n <= to; a += n) {
    let sum = 0
    for (let i = a; i < a + n; i++) sum += gain(i) ** 2
    out.push(toDb(Math.sqrt(sum / n)))
  }
  return out
}

describe('the fire under the shout in the film mix', () => {
  it('names the fire, 0.3 s at full and 0.1 s down', () => {
    expect(OVER_VOICE).toEqual({ 'finish-fire': { seconds: 0.3, easeSeconds: 0.1 } })
    expect(overVoice(0, OPTION)).toBe(1)
    expect(overVoice(0.3, OPTION)).toBe(1)
    expect(overVoice(0.35, OPTION)).toBeCloseTo(0.5, 9)
    expect(overVoice(0.4, OPTION)).toBeCloseTo(0, 9)
    expect(overVoice(2, OPTION)).toBe(0)
  })

  it('is at full for its first 0.3 s and 8 dB down from 0.4 s, with no step over 1 dB between two stretches of 5 ms', () => {
    const t = trial(120, 5, [FIRE_FRAME])
    expect(t.result.mastered.silent).toBe(false)
    const start = at(FIRE_FRAME)
    expect(t.duck(start)).toBeCloseTo(LOW, 9)
    for (let i = start; i <= start + Math.round(0.3 * SR); i++) expect(Math.abs(t.gain(i) - 1)).toBeLessThan(1e-5)
    for (let i = start + Math.round(0.4 * SR); i < start + Math.round(2.2 * SR); i++) expect(Math.abs(t.gain(i) - LOW)).toBeLessThan(1e-5)
    const levels = stretchDb(t.gain, start, start + Math.round(2.2 * SR))
    expect(levels.length).toBe(440)
    const steps = levels.slice(1).map((v, k) => Math.abs(v - levels[k]!))
    expect(Math.max(...steps)).toBeLessThan(0.7)
    expect(Math.max(...steps)).toBeGreaterThan(0.5)
    expect(levels[0]!).toBeCloseTo(0, 4)
    expect(levels[levels.length - 1]!).toBeCloseTo(-cfg.audio.duckDb, 4)
  })

  it('follows duck + (1 - duck) * w where a line begins or ends inside it', () => {
    for (const [lineFrame, seconds] of [[FIRE_FRAME + 9, 5], [FIRE_FRAME - 60, 1.2], [FIRE_FRAME + 21, 0.6]] as const) {
      const t = trial(lineFrame, seconds, [FIRE_FRAME])
      const start = at(FIRE_FRAME)
      let worst = 0
      let lowest = 1
      for (let i = start; i < start + Math.round(2.2 * SR); i++) {
        const d = t.duck(i)
        lowest = Math.min(lowest, d)
        worst = Math.max(worst, Math.abs(t.gain(i) - (d + (1 - d) * overVoice((i - start) / SR, OPTION))))
      }
      expect(worst).toBeLessThan(1e-5)
      expect(lowest).toBeCloseTo(LOW, 9)
    }
  })

  it('gives each of two fires that overlap its own way down', () => {
    const second = FIRE_FRAME + 12
    const t = trial(120, 5, [FIRE_FRAME, second])
    const a = at(FIRE_FRAME)
    const b = at(second)
    let worst = 0
    for (let i = a; i < b + Math.round(2.2 * SR); i++) {
      const d = t.duck(i)
      const one = i < a + Math.round(2.2 * SR) ? d + (1 - d) * overVoice((i - a) / SR, OPTION) : 0
      const two = i >= b ? d + (1 - d) * overVoice((i - b) / SR, OPTION) : 0
      worst = Math.max(worst, Math.abs(t.gain(i) - (one + two)))
    }
    expect(worst).toBeLessThan(2e-5)
    expect(t.gain(b + 10)).toBeCloseTo(2, 4)
    expect(t.gain(a + Math.round(0.45 * SR))).toBeCloseTo(LOW + 1, 4)
    expect(t.gain(b + Math.round(0.45 * SR))).toBeCloseTo(2 * LOW, 4)
  })

  it('is at full for its whole length with no line over it', () => {
    const t = trial(FIRE_FRAME + 300, 1, [FIRE_FRAME])
    const start = at(FIRE_FRAME)
    for (let i = start; i < start + Math.round(2.2 * SR); i++) expect(Math.abs(t.gain(i) - 1)).toBeLessThan(1e-5)
  })

  it('lays a cue without the option by the arithmetic of before, in a film that has the fire', () => {
    const press = FIRE_FRAME + 6
    const t = trial(120, 5, [FIRE_FRAME], [{ name: 'button-press', frame: press, x: 960 }])
    const a = at(FIRE_FRAME)
    const p = at(press)
    let worst = 0
    for (let i = p; i < p + Math.round(0.3 * SR); i++) {
      const d = t.duck(i)
      const fire = 0.5 * (d + (1 - d) * overVoice((i - a) / SR, OPTION))
      worst = Math.max(worst, Math.abs(t.gain(i, 1) - fire - 0.25 * d))
    }
    expect(worst).toBeLessThan(1e-5)
  })
})

describe('everything else in the film mix', () => {
  it('a cue without the option under a line is equal sample for sample to before', () => {
    const result = mixFilm(film([{ name: 'button-press', frame: 150, x: 700 }], [{ id: 'line.t.0', beat: 't', frame: 130 }]))
    expect(result.placed.filter((p) => p.kind === 'cue').map((p) => p.id)).toEqual(['button-press'])
    expect(sha(result.sound)).toBe(BEFORE.oneCue)
  })

  it('a film without the fire is equal sample for sample to before', () => {
    const result = mixFilm(film(plain, spokenLines))
    expect(result.placed.some((p) => p.id === FIRE)).toBe(false)
    expect(result.placed.filter((p) => p.kind === 'cue').length).toBe(15)
    expect(result.placed.filter((p) => p.kind === 'line').length).toBe(2)
    expect(sha(result.sound)).toBe(BEFORE.plain)
  })

  it('a film with the fire differs from before, and is equal to before once the option is taken out', () => {
    const now = mixFilm(film(withFire, spokenLines))
    expect(now.placed.some((p) => p.id === FIRE)).toBe(true)
    expect(sha(now.sound)).not.toBe(BEFORE.withFire)
    delete OVER_VOICE[FIRE]
    try {
      expect(sha(mixFilm(film(withFire, spokenLines)).sound)).toBe(BEFORE.withFire)
    } finally {
      OVER_VOICE[FIRE] = OPTION
    }
  })
})

// A sound graph that keeps what is set on each gain and can say what the gain is at a time.
let clock = 0
class Param {
  private base = 1
  events: { kind: 'set' | 'ramp'; v: number; t: number }[] = []
  get value() { return this.at(clock) }
  set value(v: number) { this.base = v }
  private put(e: { kind: 'set' | 'ramp'; v: number; t: number }) {
    let k = this.events.length
    while (k > 0 && this.events[k - 1]!.t > e.t) k--
    this.events.splice(k, 0, e)
  }
  setValueAtTime(v: number, t: number) { this.put({ kind: 'set', v, t }) }
  linearRampToValueAtTime(v: number, t: number) { this.put({ kind: 'ramp', v, t }) }
  cancelScheduledValues(t: number) {
    const held = this.at(t)
    this.events = this.events.filter((e) => e.t < t)
    this.put({ kind: 'set', v: held, t })
  }
  at(t: number): number {
    let last = { v: this.base, t: -Infinity }
    for (const e of this.events) {
      if (e.t <= t) last = e
      else return e.kind === 'ramp' && Number.isFinite(last.t) ? last.v + ((e.v - last.v) * (t - last.t)) / (e.t - last.t) : last.v
    }
    return last.v
  }
}
class Node {
  to: Node[] = []
  connect(n: Node) { this.to.push(n) }
}
class Gain extends Node { gain = new Param() }
class Panner extends Node { pan = new Param() }
class Source extends Node {
  buffer: { id: string } | null = null
  loop = false
  playbackRate = new Param()
  started: number | null = null
  offset = 0
  onended: (() => void) | null = null
  start(t: number, offset = 0) { this.started = t; this.offset = offset }
  stop() { return undefined }
}
let made: FakeContext[] = []
class FakeContext {
  get currentTime() { return clock }
  state = 'suspended'
  destination = new Node()
  gains: Gain[] = []
  sources: Source[] = []
  constructor() { made.push(this) }
  resume() { this.state = 'running'; return Promise.resolve() }
  suspend() { this.state = 'suspended'; return Promise.resolve() }
  close() { return Promise.resolve() }
  createGain() { const g = new Gain(); this.gains.push(g); return g }
  createStereoPanner() { return new Panner() }
  createBufferSource() { const s = new Source(); this.sources.push(s); return s }
  decodeAudioData(bytes: ArrayBuffer, ok: (b: unknown) => void) {
    ok({ id: new TextDecoder().decode(new Uint8Array(bytes)), numberOfChannels: 1 })
    return Promise.resolve()
  }
}

const SHOUT = shipped.lines.find((l: { id: string }) => l.id === 'line.boss.finish.0') as SoundIndex['lines'][number]
// The shipped row may carry the mark or not. A test that needs a row without it, or with it at a known place, takes its own.
const BARE: SoundIndex['lines'][number] = (() => {
  const row = { ...SHOUT }
  delete row.holdEnd
  return row
})()
const MARK = 3.21
const MARKED: SoundIndex['lines'][number] = { ...BARE, holdEnd: MARK }
async function site(row: SoundIndex['lines'][number] = SHOUT) {
  const enc = new TextEncoder()
  const ids = [FIRE, 'button-press']
  const parts = ids.map((id) => enc.encode(id))
  const pack = new Uint8Array(parts.reduce((s, p) => s + p.length, 0))
  const sfx: SoundIndex['sfx'] = []
  let offset = 0
  parts.forEach((p, i) => {
    pack.set(p, offset)
    sfx.push({ id: ids[i]!, at: offset, bytes: p.length, seconds: ids[i] === FIRE ? 2.2 : 0.3, mime: 'audio/flac' })
    offset += p.length
  })
  const index: SoundIndex = { version: 1, pack: { file: 'sfx.bin', bytes: pack.length }, sfx, loops: [], lines: [row] }
  vi.stubGlobal('fetch', async (url: string) => {
    const name = url.replace('./audio/', '')
    const bytes = name === 'sfx.bin' ? pack : name === SHOUT.file ? enc.encode(SHOUT.id) : null
    if (!bytes) return { ok: false, status: 404 }
    return { ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) }
  })
  const s = makeSound({ base: './audio/', index })
  await s.unlock()
  const ctx = made[made.length - 1]!
  const [out, fx] = [ctx.gains[0]!, ctx.gains[1]!]
  const before = ctx.gains.length
  const playOf = (id: string) => {
    const src = ctx.sources.filter((x) => x.buffer?.id === id).pop()!
    const own = src.to[0] as Gain
    const pan = own.to[0] as Panner
    return { src, own, pan }
  }
  const event = (name: string, t: number, step?: number) => {
    clock = t
    s.event({ name, x: 960, y: 540, hitsCursor: false, page: 'step4', ...(step !== undefined ? { step } : {}) }, 'live')
  }
  // What reaches the sum of a sound that is 1 behind its own gain and its panner: the way past the bus and the way through it.
  const reaches = (pan: Panner, t: number): number => pan.to.reduce((sum, n) => {
    const g = n as Gain
    if (g === fx) return sum + fx.gain.at(t)
    const next = g.to[0]
    return sum + g.gain.at(t) * (next === fx ? fx.gain.at(t) : next === out ? 1 : 0)
  }, 0)
  return { s, ctx, out, fx, before, playOf, event, reaches }
}

describe('the fire under the shout on the live site', () => {
  beforeEach(() => {
    made = []
    clock = 0
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('goes two ways whose gains sum to 1 at every moment, and a cue without the option makes no second connection', async () => {
    const { ctx, out, fx, before, playOf, event } = await site()
    event('finish-fire', 20)
    const fire = playOf(FIRE)
    expect(fire.src.started).toBe(20)
    expect(fire.own.to.length).toBe(1)
    expect(fire.pan.to.length).toBe(2)
    const [past, under] = fire.pan.to as [Gain, Gain]
    expect(past.to).toEqual([out])
    expect(under.to).toEqual([fx])
    expect(ctx.gains.length).toBe(before + 3)
    expect(past.gain.events).toEqual([{ kind: 'set', v: 1, t: 20 }, { kind: 'set', v: 1, t: 20.3 }, { kind: 'ramp', v: 0, t: 20.3 + 0.1 }])
    expect(under.gain.events).toEqual([{ kind: 'set', v: 0, t: 20 }, { kind: 'set', v: 0, t: 20.3 }, { kind: 'ramp', v: 1, t: 20.3 + 0.1 }])
    const moments = [...past.gain.events, ...under.gain.events].map((e) => e.t)
    for (let t = 20; t <= 22.2; t += 0.001) moments.push(t)
    for (const t of moments) {
      expect(past.gain.at(t) + under.gain.at(t)).toBeCloseTo(1, 12)
      expect(past.gain.at(t)).toBeCloseTo(overVoice(t - 20, OPTION), 9)
    }
    event('button-press', 23)
    const press = playOf('button-press')
    expect(press.own.to.length).toBe(1)
    expect(press.pan.to).toEqual([fx])
    expect(ctx.gains.length).toBe(before + 4)
  })

  it('before the press, where the shout has no voice, plays at full throughout as it did', async () => {
    expect(FINISH.onVoice).toBe(true)
    const { ctx, fx, playOf, event, reaches, s } = await site()
    event('finish-arms', 10, 0)
    expect(s.log().some((l) => l.line === SHOUT.id)).toBe(false)
    event('finish-fire', 13, 180)
    expect(ctx.sources.some((x) => x.buffer?.id === SHOUT.id)).toBe(false)
    expect(s.log().filter((l) => l.line === SHOUT.id).map((l) => l.what)).toEqual(['dropped'])
    const fire = playOf(FIRE)
    expect(fire.src.started).toBe(13)
    for (let t = 9; t <= 16; t += 0.001) expect(fx.gain.at(t)).toBe(1)
    for (let t = 13; t <= 15.2; t += 0.001) expect(reaches(fire.pan, t)).toBeCloseTo(1, 12)
  })

  it.each([['a row without the mark', BARE], ['a row with the mark, where the hold-down lets go at it', MARKED]] as const)('after the press, under the shout, follows the law of the film mix: %s', async (_, row) => {
    expect('holdEnd' in BARE).toBe(false)
    const { ctx, fx, playOf, event, reaches, s } = await site(row)
    event('finish-arms', 10, 0)
    event('finish-charge', 10.5, 30)
    const voice = ctx.sources.find((x) => x.buffer?.id === SHOUT.id)!
    expect(voice.started).not.toBeNull()
    const said = s.log().find((l) => l.line === SHOUT.id && l.what === 'spoken')!
    const span = { from: said.start!, to: row.holdEnd !== undefined ? voice.started! - voice.offset + row.holdEnd : said.start! + said.seconds! }
    const fireAt = span.from + 1.5
    if (row.holdEnd !== undefined) {
      expect(span.to).toBeLessThan(said.start! + said.seconds!)
      expect(span.to).toBeGreaterThan(fireAt + 0.4)
      expect(span.to + DUCK.releaseSeconds).toBeLessThan(fireAt + 2.2)
      expect(fx.gain.at(span.to + DUCK.releaseSeconds / 2)).toBeCloseTo(LOW + (1 - LOW) / 2, 9)
      expect(fx.gain.at(fireAt + 2.2)).toBeCloseTo(1, 9)
    } else expect(fx.gain.at(fireAt + 2.2)).toBeCloseTo(LOW, 9)
    event('finish-fire', fireAt, 150)
    const fire = playOf(FIRE)
    expect(fire.src.started).toBeCloseTo(fireAt, 9)
    expect(fx.gain.at(fireAt)).toBeCloseTo(LOW, 9)
    let lowest = 1
    for (let t = fireAt; t <= fireAt + 2.2; t += 0.001) {
      const d = duckAt(t, [span], LOW, DUCK.attackSeconds, DUCK.releaseSeconds)
      expect(fx.gain.at(t)).toBeCloseTo(d, 9)
      expect(reaches(fire.pan, t)).toBeCloseTo(d + (1 - d) * overVoice(t - fireAt, OPTION), 9)
      lowest = Math.min(lowest, reaches(fire.pan, t))
    }
    expect(reaches(fire.pan, fireAt + 0.3)).toBeCloseTo(1, 9)
    expect(reaches(fire.pan, fireAt + 0.4)).toBeCloseTo(LOW, 9)
    expect(lowest).toBeCloseTo(LOW, 9)
    event('button-press', fireAt + 0.1)
    expect(reaches(playOf('button-press').pan, fireAt + 0.1)).toBeCloseTo(LOW, 9)
  })
})

describe('the fire under a line with plain audio elements', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  async function plain(row?: SoundIndex['lines'][number]) {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] })
    const els = new Map<string, El>()
    class El {
      src = ''
      loop = false
      volume = 1
      playbackRate = 1
      currentTime = 0
      preload = ''
      onerror: (() => void) | null = null
      set oncanplaythrough(f: () => void) { queueMicrotask(f) }
      play() { return Promise.resolve() }
      pause() { return undefined }
    }
    const names: string[] = []
    vi.stubGlobal('window', { setTimeout, clearTimeout })
    vi.stubGlobal('Audio', class extends El { constructor() { super(); els.set(`el${els.size}`, this) } })
    vi.stubGlobal('URL', { createObjectURL: (b: Blob) => { names.push(String(b.size)); return `blob:${names.length - 1}` }, revokeObjectURL: () => undefined })
    const { s } = await site(row)
    expect(s.backend()).toBe('elements')
    const event = (name: string, step?: number) => s.event({ name, x: 960, y: 540, hitsCursor: false, page: 'step4', ...(step !== undefined ? { step } : {}) }, 'live')
    const el = (id: string) => [...els.values()][[FIRE, 'button-press', SHOUT.id].indexOf(id)]!
    return { s, event, el }
  }

  it('keeps its own volume for 0.3 s and then steps to where the effects are held', async () => {
    const { event, el } = await plain()
    event('finish-arms', 0)
    event('finish-charge', 30)
    await vi.advanceTimersByTimeAsync(1500)
    event('button-press')
    expect(el('button-press').volume).toBeCloseTo(LOW, 9)
    event('finish-fire', 150)
    expect(el(FIRE).volume).toBe(1)
    await vi.advanceTimersByTimeAsync(290)
    expect(el(FIRE).volume).toBe(1)
    expect(el('button-press').volume).toBeCloseTo(LOW, 9)
    await vi.advanceTimersByTimeAsync(20)
    expect(el(FIRE).volume).toBeCloseTo(LOW, 9)
  })

  it('steps the effects back to full at the mark of the line\'s row, and at the end of the file where the row has no mark', async () => {
    for (const hold of [MARK, undefined]) {
      const { s, event, el } = await plain(hold !== undefined ? MARKED : BARE)
      event('finish-arms', 0)
      event('finish-charge', 30)
      const said = s.log().find((l) => l.line === SHOUT.id && l.what === 'spoken')!
      const skip = SHOUT.seconds - said.seconds!
      const lets = (hold ?? SHOUT.seconds) - skip
      await vi.advanceTimersByTimeAsync(Math.round((lets - 0.05) * 1000))
      event('button-press')
      expect(el('button-press').volume, String(hold)).toBeCloseTo(LOW, 9)
      await vi.advanceTimersByTimeAsync(100)
      expect(el('button-press').volume, String(hold)).toBe(1)
      vi.unstubAllGlobals()
      vi.useRealTimers()
    }
  })
})

// The hold-down under a line lets go at the holdEnd of the line's row; a row without it holds the effects down to the end of the file, as before.
describe('where the hold-down under a line lets go', () => {
  beforeEach(() => {
    made = []
    clock = 0
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('in the film mix: the effects are down to the mark and back at full 0.3 s after it, where before they came back 0.3 s after the file', () => {
    const lineAt = at(130) / SR
    const fireAt = at(180)
    const from = fireAt + Math.round(0.4 * SR)
    const to = fireAt + Math.round(2.2 * SR)
    const marked = trial(130, 3, [180], [], 1.5)
    const whole = trial(130, 3, [180])
    const mark = Math.round((lineAt + 1.5) * SR)
    const end = Math.round((lineAt + 3) * SR)
    for (let i = from; i < to; i += 48) {
      expect(marked.gain(i)).toBeCloseTo(marked.duck(i), 5)
      expect(whole.gain(i)).toBeCloseTo(whole.duck(i), 5)
    }
    expect(marked.gain(mark - 1)).toBeCloseTo(LOW, 5)
    expect(marked.gain(mark + Math.round(0.15 * SR))).toBeCloseTo(LOW + (1 - LOW) / 2, 3)
    for (let i = mark + Math.round(0.3 * SR); i < to; i += 48) expect(marked.gain(i)).toBeCloseTo(1, 5)
    for (let i = from; i < end && i < to; i += 48) expect(whole.gain(i)).toBeCloseTo(LOW, 5)
  })

  it('in the film mix: a line without the mark, and one whose mark is not before the end of its file, are equal sample for sample to before', () => {
    const cue: MixInput['events'] = [{ name: 'button-press', frame: 150, x: 700 }]
    const line = { id: 'line.t.0', beat: 't', frame: 130 }
    expect(sha(mixFilm(film(cue, [line])).sound)).toBe(BEFORE.oneCue)
    expect(sha(mixFilm(film(cue, [{ ...line, holdEnd: 3 }])).sound)).toBe(BEFORE.oneCue)
    expect(sha(mixFilm(film(cue, [{ ...line, holdEnd: 7 }])).sound)).toBe(BEFORE.oneCue)
    expect(sha(mixFilm(film(cue, [{ ...line, holdEnd: 0.1 }])).sound)).not.toBe(BEFORE.oneCue)
  })

  it('on the live site: the bus of the effects is down to the mark of the shout and back at 1 within 0.3 s after it', async () => {
    const hold = 3.21
    const { ctx, fx, event } = await site({ ...SHOUT, holdEnd: hold })
    event('finish-arms', 10, 0)
    event('finish-charge', 10.5, 30)
    const voice = ctx.sources.find((x) => x.buffer?.id === SHOUT.id)!
    const mark = voice.started! - voice.offset + hold
    const fileEnd = voice.started! - voice.offset + SHOUT.seconds
    expect(fileEnd - mark).toBeCloseTo(SHOUT.seconds - hold, 9)
    const span = { from: voice.started!, to: mark }
    for (let t = voice.started! + DUCK.attackSeconds; t <= fileEnd + 1; t += 0.001) expect(fx.gain.at(t)).toBeCloseTo(duckAt(t, [span], LOW, DUCK.attackSeconds, DUCK.releaseSeconds), 9)
    expect(fx.gain.at(mark)).toBeCloseTo(LOW, 9)
    expect(fx.gain.at(mark + 0.15)).toBeCloseTo(LOW + (1 - LOW) / 2, 9)
    for (let t = mark + DUCK.releaseSeconds; t <= fileEnd + 1; t += 0.001) expect(fx.gain.at(t)).toBeCloseTo(1, 12)
  })

  it('on the live site: a line asked for while the bus comes back does not start the way back again', async () => {
    const hold = 3.21
    const { ctx, fx, event, s } = await site({ ...SHOUT, holdEnd: hold })
    event('finish-arms', 10, 0)
    event('finish-charge', 10.5, 30)
    const voice = ctx.sources.find((x) => x.buffer?.id === SHOUT.id)!
    const mark = voice.started! - voice.offset + hold
    const sets = fx.gain.events.length
    event('checkbox', mark + 0.1)
    expect(s.log().some((l) => l.line === 'line.boss.verify.0')).toBe(true)
    expect(fx.gain.events.some((e) => e.kind === 'set' && Math.abs(e.t - (mark + 0.1)) < 1e-9)).toBe(true)
    expect(fx.gain.events.length).not.toBe(sets)
    expect(fx.gain.at(mark + 0.2)).toBeCloseTo(LOW + ((1 - LOW) * 2) / 3, 9)
    expect(fx.gain.at(mark + DUCK.releaseSeconds)).toBeCloseTo(1, 9)
    for (let t = mark + DUCK.releaseSeconds; t <= mark + 3; t += 0.001) expect(fx.gain.at(t)).toBeCloseTo(1, 9)
  })

  it('on the live site: a row without the mark holds the effects down to the end of the file, as before', async () => {
    const { ctx, fx, event } = await site(BARE)
    event('finish-arms', 10, 0)
    event('finish-charge', 10.5, 30)
    const voice = ctx.sources.find((x) => x.buffer?.id === SHOUT.id)!
    const fileEnd = voice.started! - voice.offset + SHOUT.seconds
    expect(fx.gain.at(fileEnd)).toBeCloseTo(LOW, 9)
    expect(fx.gain.at(fileEnd + DUCK.releaseSeconds)).toBeCloseTo(1, 12)
    expect(fx.gain.at(fileEnd + DUCK.releaseSeconds / 2)).toBeCloseTo(LOW + (1 - LOW) / 2, 9)
  })
})
