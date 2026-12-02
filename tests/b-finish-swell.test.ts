import fs from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const TAKE = vi.hoisted(() => ({ id: 'line.boss.finish.0', file: 'line.boss.finish.0.mp3', seconds: 4.01, mime: 'audio/mpeg', words: 'I have / five years / of experience', starts: [0.1, 0.66, 1.3], peak: 1.85 }))
const SWELL = vi.hoisted(() => ({ id: 'finish-charge', bytes: 13, seconds: 3, mime: 'audio/flac' }))
vi.mock('../public/audio/index.json', async (actual) => {
  const real = (await actual()) as { default: { pack: { bytes: number }; sfx: { id: string }[]; lines: { id: string }[] } }
  const d = real.default
  return { ...real, default: { ...d, sfx: [...d.sfx.filter((s) => s.id !== SWELL.id), { ...SWELL, at: d.pack.bytes }], lines: [...d.lines.filter((l) => l.id !== TAKE.id), TAKE] } }
})

import type { Driver, DriverView, FlowEntry, Pointer } from '../src/stage/stage'

// tests/setup.ts has loaded the pages, and with them the sound index as the tree holds it, before this file is read: load them again so that the index above is the one they see.
vi.resetModules()
const { FONTS, registerFont } = await import('../src/shell/metrics')
for (const name of FONTS) registerFont(name, JSON.parse(fs.readFileSync(path.join('public', 'fonts', `${name}.json`), 'utf8')))
const { pages, preparePages } = await import('../src/pages')
await preparePages()
const { default: shipped } = await import('../public/audio/index.json')
const { config, stepHz } = await import('../src/config')
const { makeSound } = await import('../src/audio/index')
const { changeCue, cueFor, landers, landing } = await import('../src/audio/change')
const { cueOfEvent, soundsBroughtBack } = await import('../src/audio/cues')
const { LIVE } = await import('../src/audio/levels')
const { FINISH, SHOUT, looseDue } = await import('../src/boss/tune')
const { BotDriver } = await import('../src/stage/bots')
const { Stage } = await import('../src/stage/stage')

// The one swell of the finish (the Builder's order of 28 November): in the film's mix, on the live site and in the film on the site.
// No sound is made or heard here: the swell is a row of numbers on the live site and a ramp of numbers in the mix, so every claim is a time or a place in a file.

const ROW = changeCue(SWELL.id)!
// The row is silenced since note 012 update 13. Its one word brings it back, and with it everything below holds as before.
soundsBroughtBack.push(SWELL.id)
const TAIL = ROW.lands!.tail
const BODY = SWELL.seconds - TAIL
const RUN = TAKE.peak - TAKE.starts[0]!
const SHOUT_WHOLE = SHOUT.fire - SHOUT.beats[0]!
const PACK = (shipped as { pack: { bytes: number } }).pack.bytes
const AT = (shipped as { sfx: { id: string; at: number }[] }).sfx.find((s) => s.id === SWELL.id)!.at
const flow: FlowEntry[] = [{ page: 'step4' }, { page: 'step5' }]
const sw = FINISH as { onVoice: boolean }

// A gain as the browser keeps it: what was set and ramped, by its time. `value` is what it is worth now; taking back what is to come leaves it at what it is worth then.
class Param {
  private first = 1
  set: { v: number; t: number; ramp: boolean }[] = []
  constructor(private clock: () => number = () => 0) {}
  at(t: number): number {
    let v = this.first
    let from = Number.NEGATIVE_INFINITY
    for (const p of this.set) {
      if (p.t <= t) {
        v = p.v
        from = p.t
      } else {
        if (p.ramp && Number.isFinite(from)) v += ((p.v - v) * (t - from)) / (p.t - from)
        break
      }
    }
    return v
  }
  get value(): number { return this.at(this.clock()) }
  set value(v: number) { this.first = v }
  setValueAtTime(v: number, t: number) { this.set.push({ v, t, ramp: false }) }
  linearRampToValueAtTime(v: number, t: number) { this.set.push({ v, t, ramp: true }) }
  cancelScheduledValues(t: number) {
    const v = this.at(t)
    this.set = this.set.filter((p) => p.t < t)
    this.set.push({ v, t, ramp: false })
  }
  setTargetAtTime(v: number) { this.first = v }
}
class Node {
  to: Node | null = null
  connect(n: Node) { this.to = n }
}
class Gain extends Node {
  gain: Param
  constructor(clock: () => number) { super(); this.gain = new Param(clock) }
}
class Panner extends Node { pan = new Param() }
class Source extends Node {
  buffer: { id: string } | null = null
  loop = false
  playbackRate = new Param()
  started: number | null = null
  offset = 0
  stopped: number | null = null
  onended: (() => void) | null = null
  start(t: number, offset = 0) { this.started = t; this.offset = offset }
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
  createGain() { return new Gain(() => this.currentTime) }
  createStereoPanner() { return new Panner() }
  createBufferSource() { const s = new Source(); this.sources.push(s); return s }
  decodeAudioData(bytes: ArrayBuffer, ok: (b: unknown) => void) {
    ok({ id: new TextDecoder().decode(new Uint8Array(bytes)), numberOfChannels: 1 })
    return Promise.resolve()
  }
}

async function ready() {
  const enc = new TextEncoder()
  vi.stubGlobal('fetch', async (url: string) => {
    const name = url.replace('./audio/', '')
    if (name === 'sfx.bin') {
      const pack = new Uint8Array(AT + SWELL.bytes)
      pack.set(enc.encode(SWELL.id), AT)
      return { ok: true, arrayBuffer: async () => pack.buffer }
    }
    const bytes = enc.encode(name.replace(/\.(mp3|flac)$/, ''))
    return { ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) }
  })
  const sound = makeSound({ base: './audio/' })
  await sound.unlock()
  return { sound, ctx: contexts[contexts.length - 1]! }
}

interface Swell { start: number; offset: number; stopped: number | null; fadeIn: number; out: { from: number; to: number } | null }
interface Told { press: number | null; gather: number[]; loose: number[]; charges: number; blast: number; heard: number; swells: Swell[]; voices: Sounding[] }

// The level of the swell as filed for the first hearing (c1 of 28 November), in dB by stretches of 0.05 s from its start, as MEASURED on the file. The file is not in this tree,
// so the level of what the live site plays is worked out here from these numbers: each voice's place in the file, times its gain, the voices added as powers.
const C1 = [-38.9, -36.6, -37.3, -37.7, -36.6, -36.6, -35.7, -35.7, -34.8, -34.9, -34.7, -34.6, -33.7, -33.7, -33.3, -32.9, -32.7, -32.1, -31.7, -31.6, -32.3, -30.8, -30.5, -30.3, -30.5, -30.1, -29.4, -29.2, -29.2, -28.4,
  -28.5, -28.4, -27.6, -28.1, -27.3, -27.0, -26.5, -26.4, -26.3, -26.2, -26.0, -25.4, -24.7, -24.9, -25.0, -24.9, -24.2, -23.8, -23.9, -23.7, -23.5, -23.3, -22.8, -22.7, -22.5, -22.5, -22.7, -24.5, -30.3, -44.3]
const C1_TOP = Math.max(...C1)
const fileDb = (pos: number): number => {
  const k = Math.min(C1.length - 1, Math.max(0, pos / 0.05 - 0.5))
  const a = Math.floor(k)
  const b = Math.min(C1.length - 1, a + 1)
  return C1[a]! + (C1[b]! - C1[a]!) * (k - a)
}
interface Sounding { started: number; offset: number; stopped: number | null; gain: (t: number) => number }
const powerAt = (voices: Sounding[], t: number): number => voices.reduce((sum, v) => {
  const pos = v.offset + t - v.started
  if (t < v.started || (v.stopped !== null && t >= v.stopped) || pos >= SWELL.seconds) return sum
  return sum + (v.gain(t) * 10 ** (fileDb(pos) / 20)) ** 2
}, 0)
// The level in dB over a stretch, read every 0.001 s.
const levelOver = (voices: Sounding[], from: number, to: number): number => {
  let sum = 0
  let n = 0
  for (let t = from + 0.0005; t < to; t += 0.001, n++) sum += powerAt(voices, t)
  return 10 * Math.log10(Math.max(1e-12, sum / Math.max(1, n)))
}
// The longest time in a row, in s, that stretches of 0.05 s, taken every 0.01 s, lie under a level.
const longestUnder = (voices: Sounding[], from: number, to: number, db: number): number => {
  let run = 0
  let worst = 0
  for (let t = from; t + 0.05 <= to + 1e-9; t += 0.01) {
    run = levelOver(voices, t, t + 0.05) < db ? run + 0.01 : 0
    worst = Math.max(worst, run)
  }
  return Math.round(worst * 1000) / 1000
}
// The stretches of 0.05 s that end on `to`, back to `from`: the level of each, the first in time first.
const stretches = (voices: Sounding[], from: number, to: number): number[] => {
  const out: number[] = []
  for (let b = to; b - 0.05 >= from - 1e-9; b -= 0.05) out.unshift(levelOver(voices, b - 0.05, b))
  return out
}
const falls = (levels: number[]): number => Math.max(0, ...levels.slice(1).map((l, k) => levels[k]! - l))
// Where in its file the voice that is furthest on stands at a time, of those that sound at more than a tenth of their gain.
const placeAt = (voices: Sounding[], t: number): number => Math.max(-1, ...voices.filter((v) => t >= v.started && (v.stopped === null || t < v.stopped) && v.gain(t) > 0.1).map((v) => v.offset + t - v.started))
const lastSound = (voices: Sounding[], from: number): number => {
  let last = -1
  for (let t = from; t < from + 1; t += 0.001) if (powerAt(voices, t) > 0) last = t
  return last
}


const swellsOf = (ctx: FakeContext, after: (t: number) => number): Swell[] => ctx.sources.filter((x) => x.buffer?.id === SWELL.id).map((x) => {
  const g = (x.to as Gain).gain.set
  const up = g.findIndex((p) => p.ramp && p.v === 1)
  const down = g.findIndex((p) => p.ramp && p.v === 0)
  return {
    start: after(x.started!),
    offset: x.offset,
    stopped: x.stopped === null ? null : after(x.stopped),
    fadeIn: up > 0 ? g[up]!.t - g[up - 1]!.t : 0,
    out: down > 0 ? { from: after(g[down - 1]!.t), to: after(g[down]!.t) } : null
  }
})

// One visit of the live site: the pack's keen visitor fights the boss, then `down` is the button, by the seconds after the arms. `frame`: the steps of the stage in one picture of the site,
// after which its events reach the sound code, as src/main.ts sends them. Every time told is in seconds after the arms, on the sound's clock where it is a sound's.
async function visit(down: (u: number) => boolean, frame = 1): Promise<Told> {
  const { sound, ctx } = await ready()
  const bot = new BotDriver('keen', config.seed)
  let arms = -1
  let press: number | null = null
  const driver: Driver = {
    name: 'bot',
    input(v: DriverView): Pointer {
      if (v.page.gag() !== 'boss.collapse' && v.page.gag() !== 'boss.finish') return bot.input(v)
      const on = arms >= 0 && down((stage.step - arms) / stepHz)
      if (on && press === null) press = (stage.step - arms) / stepHz
      return { x: v.cursor.x, y: v.cursor.y, down: on }
    }
  }
  const stage = new Stage({ mode: 'live', flow, pages, driver, seed: config.seed })
  let sent = 0
  let gags = 0
  let heard = -1
  let fire = -1
  while (stage.page.id === 'step4' && stage.time < 140 && (fire < 0 || stage.step < fire + stepHz)) {
    stage.advance(1)
    for (const e of stage.events) if (e.name === 'finish-arms' && arms < 0) arms = e.step
    for (const e of stage.events) if (e.name === 'finish-fire' && fire < 0) fire = e.step
    if (stage.step % frame !== 0) continue
    ctx.currentTime = stage.step / stepHz
    sound.page(stage.page.id)
    for (; sent < stage.events.length; sent++) {
      if (stage.events[sent]!.name === 'finish-fire') heard = ctx.currentTime
      sound.event(stage.events[sent]!, 'live')
    }
    const reached = stage.gagsReached
    for (; gags < reached.length; gags++) sound.beat(reached[gags]!, 'live')
  }
  const after = (t: number): number => Math.round((t - arms / stepHz) * 10000) / 10000
  return {
    press,
    gather: stage.events.filter((e) => e.name === 'finish-gather').map((e) => after(e.step / stepHz)),
    loose: stage.events.filter((e) => e.name === 'finish-loose').map((e) => after(e.step / stepHz)),
    charges: stage.events.filter((e) => e.name === 'finish-charge').length,
    blast: after(fire / stepHz),
    heard: after(heard),
    swells: swellsOf(ctx, after),
    voices: ctx.sources.filter((x) => x.buffer?.id === SWELL.id).map((x) => ({ started: x.started! - arms / stepHz, offset: x.offset, stopped: x.stopped === null ? null : x.stopped - arms / stepHz, gain: (t: number) => (x.to as Gain).gain.at(t + arms / stepHz) }))
  }
}

// Where the swell's body ends on the sound's clock: its start and what is left of its body from where it starts in its file.
const top = (s: Swell): number => s.start + BODY - s.offset
const say = (name: string, t: Told): void => {
  const s = t.swells[0]
  console.info(`MEASURED ${name}: press ${t.press ?? 'none'}, blast ${t.blast}, heard ${t.heard}, mark for the swell at ${JSON.stringify(t.gather)}, ${t.charges} charge marks; ${t.swells.length} swell(s)${s ? `: starts ${s.start}, ${Math.round(s.offset * 1000) / 1000} s into its file, comes in over ${Math.round(s.fadeIn * 1000) / 1000} s, body ends ${Math.round(top(s) * 10000) / 10000} (${Math.round((top(s) - t.heard) * 10000) / 10000} s from the fire as heard), goes out ${s.out ? `${s.out.from} to ${s.out.to}` : 'never'}, stopped ${s.stopped}` : ''}`)
}

// What the live site was told to play, for the bench that lays the real file under it: each voice's start, place in the file, end, and its gain as it was set.
const told = (name: string, t: Told, ctx: { sources: Source[] }[] = contexts): void => {
  const c = ctx[ctx.length - 1]!
  const zero = c.sources.filter((x) => x.buffer?.id === SWELL.id)
  const shift = zero.length ? zero[0]!.started! - t.voices[0]!.started : 0
  console.info(`SCHEDULE ${JSON.stringify({ name, press: t.press, gather: t.gather, loose: t.loose, fire: t.blast, heard: t.heard, voices: zero.map((x) => ({ started: x.started! - shift, offset: x.offset, stopped: x.stopped === null ? null : x.stopped - shift, gain: (x.to as Gain).gain.set.map((p) => ({ v: p.v, t: p.t - shift, ramp: p.ramp })) })) })}`)
}
// The entry of a swell that starts into itself: how far its first 0.02 s lie under the file's top, and the largest fall from one stretch of 0.05 s to the next before the fire,
// beside the largest fall of the file itself, played plain, over the same stretches.
const entry = (t: Told): { under: number; fall: number; own: number; plain: number } => {
  const s = t.swells[0]!
  const plain: Sounding[] = [{ started: s.start, offset: s.offset, stopped: null, gain: () => 1 }]
  return { under: C1_TOP - levelOver(t.voices, s.start, s.start + 0.02), fall: falls(stretches(t.voices, s.start, t.heard)), own: falls(stretches(plain, s.start, t.heard)), plain: C1_TOP - levelOver(plain, s.start, s.start + 0.02) }
}

describe('the row of the swell', () => {
  it('lands on the fire, from the arms, with a tail, and is played by no charge mark', () => {
    expect(landers.map((r) => r.id)).toEqual([SWELL.id])
    expect(ROW.lands).toEqual({ on: 'finish-fire', from: 'finish-arms', tail: 0.2 })
    expect(ROW.events).toEqual([])
    expect(ROW.silenced!.events).toEqual(['finish-gather'])
    expect(ROW.seconds).toBe(3)
    expect(cueOfEvent('finish-charge')).toBeUndefined()
    expect(cueFor('finish-charge', 'step4', () => true)).toBeUndefined()
    expect(cueFor('finish-gather', 'step4', () => true)).toBe(SWELL.id)
    expect(cueFor('finish-gather', 'step4', () => false)).toBeUndefined()
  })

  it('plays on nothing while it is silenced, and on its event again by the one word', () => {
    soundsBroughtBack.length = 0
    try {
      expect(cueFor('finish-gather', 'step4', () => true)).toBeUndefined()
    } finally {
      soundsBroughtBack.push(SWELL.id)
    }
    expect(cueFor('finish-gather', 'step4', () => true)).toBe(SWELL.id)
  })

  it('waits when there is room to spare and starts into itself when there is not, so that the body ends on the event either way', () => {
    expect(landing(3, 0.2, 4)).toEqual({ wait: expect.closeTo(1.2, 9), skip: 0 })
    expect(landing(3, 0.2, 2.8)).toEqual({ wait: 0, skip: 0 })
    expect(landing(3, 0.2, 1.75)).toEqual({ wait: 0, skip: expect.closeTo(1.05, 9) })
    expect(landing(3, 0.2, 0)).toEqual({ wait: 0, skip: expect.closeTo(2.8, 9) })
    for (const room of [0.3, 1.55, 2.79, 2.8, 2.81, 6]) {
      const f = landing(3, 0.2, room)
      expect(f.wait + (2.8 - f.skip)).toBeCloseTo(room, 9)
    }
  })
})

describe('the swell on the live site', () => {
  beforeEach(() => {
    contexts = []
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    sw.onVoice = true
  })
  const PIC = 1 / 60

  it('is in the sound index of this file with its kept length, and the switch is on', () => {
    expect((shipped as { sfx: { id: string; seconds: number }[] }).sfx.filter((s) => s.id === SWELL.id).map((s) => s.seconds)).toEqual([SWELL.seconds])
    expect(FINISH.onVoice).toBe(true)
    expect(PACK).toBeGreaterThan(0)
  })

  it.each([
    ['a hold of 3 s from 2.0 s', (u: number) => u >= 2 && u < 5],
    ['a hold of 0.6 s from 2.0 s', (u: number) => u >= 2 && u < 2.6],
    ['a hold from 0.2 s that is never let go', (u: number) => u >= 0.2]
  ])('hold, %s: starts once with the hold, that far into itself that its body ends on the fire, and goes out in no more than 0.05 s as the fire sounds', async (name, down) => {
    const t = await visit(down)
    say(name, t)
    expect(t.gather.length).toBe(1)
    expect(t.gather[0]!).toBeGreaterThan(t.press!)
    expect(t.gather[0]! - t.press!).toBeLessThan(0.35)
    expect(t.swells.length).toBe(1)
    const s = t.swells[0]!
    expect(s.start).toBeCloseTo(t.gather[0]! + 1 / stepHz, 3)
    expect(s.offset).toBeGreaterThan(0)
    expect(s.offset).toBeCloseTo(BODY - (t.blast - t.gather[0]!), 2)
    expect(Math.abs(top(s) - t.heard)).toBeLessThanOrEqual(PIC)
    expect(s.fadeIn).toBeCloseTo(LIVE.landInSeconds, 6)
    expect(s.out!.from).toBeCloseTo(t.heard, 6)
    expect(s.out!.to - s.out!.from).toBeLessThanOrEqual(0.05 + 1e-9)
    expect(s.out!.to - s.out!.from).toBeGreaterThan(0)
    expect(s.stopped).toBeCloseTo(s.out!.to, 6)
    expect(s.start + SWELL.seconds - s.offset).toBeGreaterThanOrEqual(t.heard)
    told(name, t)
    const e = entry(t)
    console.info(`WORKED OUT ${name}, from the level of c1 by stretches of 0.05 s: played plain the first 0.02 s after the entry lie ${e.plain.toFixed(1)} dB under the file's top; with the entry of ${LIVE.landInSeconds} s they lie ${e.under.toFixed(1)} dB under; largest fall from one stretch of 0.05 s to the next before the fire ${e.fall.toFixed(2)} dB, the file's own over the same stretches ${e.own.toFixed(2)} dB`)
    expect(e.under).toBeGreaterThanOrEqual(20)
    expect(e.fall).toBeLessThanOrEqual(e.own + 1e-3)
  }, 60000)

  it.each([
    ['a plain click at 2.0 s', (u: number) => u >= 2 && u < 2 + 2 / stepHz],
    ['a plain click at 0.2 s', (u: number) => u >= 0.2 && u < 0.2 + 2 / stepHz],
    ['a press of 0.1 s at 2.0 s', (u: number) => u >= 2 && u < 2.1]
  ])('click, %s: no swell at all, and the charge mark of the press makes no sound', async (name, down) => {
    const t = await visit(down)
    say(name, t)
    expect(t.press).not.toBeNull()
    expect(t.charges).toBeGreaterThanOrEqual(1)
    expect(t.gather).toEqual([])
    expect(t.swells).toEqual([])
  }, 60000)

  it('nobody presses: starts once with the page\'s own press, its body ends on the fire 6 s after the arms, and it sounds without a break until the fire does', async () => {
    const t = await visit(() => false)
    say('no press', t)
    expect(t.press).toBeNull()
    expect(t.blast).toBeCloseTo(FINISH.alone, 2)
    expect(t.gather.length).toBe(1)
    expect(t.gather[0]!).toBeCloseTo(SHOUT.arms + FINISH.alone - RUN, 2)
    expect(t.swells.length).toBe(1)
    const s = t.swells[0]!
    expect(s.start).toBeCloseTo(t.gather[0]! + 1 / stepHz, 3)
    expect(s.offset).toBeCloseTo(BODY - RUN, 2)
    expect(Math.abs(top(s) - t.heard)).toBeLessThanOrEqual(PIC)
    expect(s.start + SWELL.seconds - s.offset).toBeGreaterThanOrEqual(t.heard)
    expect(s.out!.from).toBeCloseTo(t.heard, 6)
    expect(s.stopped! - t.heard).toBeLessThanOrEqual(0.05 + 1e-9)
    expect(s.stopped!).toBeGreaterThanOrEqual(t.heard)
    expect(s.fadeIn).toBeCloseTo(LIVE.landInSeconds, 6)
    told('no press', t)
    const e = entry(t)
    console.info(`WORKED OUT no press, from the level of c1 by stretches of 0.05 s: played plain the first 0.02 s after the entry lie ${e.plain.toFixed(1)} dB under the file's top; with the entry of ${LIVE.landInSeconds} s they lie ${e.under.toFixed(1)} dB under; largest fall from one stretch of 0.05 s to the next before the fire ${e.fall.toFixed(2)} dB, the file's own over the same stretches ${e.own.toFixed(2)} dB`)
    expect(e.under).toBeGreaterThanOrEqual(20)
    expect(e.fall).toBeLessThanOrEqual(e.own + 1e-3)
    expect(longestUnder(t.voices, s.start + LIVE.landInSeconds, t.heard, -40)).toBe(0)
  }, 60000)

  it('comes in from nothing wherever in the file it starts: with the entry of LIVE.landInSeconds the first 0.02 s lie 20 dB or more under the top of a file of one level', () => {
    const first = Math.sqrt((0.02 / LIVE.landInSeconds) ** 2 / 3)
    expect(-20 * Math.log10(first)).toBeGreaterThanOrEqual(20)
  })

  it('holds with the pictures of the site, 60 and 30 a second: the body ends within one picture of the fire as the sound code hears it', async () => {
    for (const frame of [stepHz / 60, stepHz / 30]) {
      const t = await visit((u) => u >= 2.003 && u < 4, frame)
      say(`a hold from 2.003 s, ${stepHz / frame} pictures a second`, t)
      expect(t.swells.length).toBe(1)
      expect(Math.abs(top(t.swells[0]!) - t.heard)).toBeLessThanOrEqual(frame / stepHz)
      expect(t.swells[0]!.stopped! - t.heard).toBeLessThanOrEqual(0.05 + 1e-9)
      const alone = await visit(() => false, frame)
      say(`no press, ${stepHz / frame} pictures a second`, alone)
      expect(alone.swells.length).toBe(1)
      expect(Math.abs(top(alone.swells[0]!) - alone.heard)).toBeLessThanOrEqual(frame / stepHz)
    }
  }, 120000)
})

// The path with the switch off is the one approved in words: hold to charge, let go to fire, a plain click fires a smaller blast, it fires by itself after 6 seconds.
// Nobody knows when the button will be let go, so the swell starts whole and holds its top. Once the button is let go the blast is `looseDue` away.
describe('the swell on the live site with FINISH.onVoice off', () => {
  beforeEach(() => {
    contexts = []
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
    sw.onVoice = false
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    sw.onVoice = true
  })
  const TOP = LIVE.landTopSeconds

  it.each([
    ['a hold of 1 s from 2.0 s', (u: number) => u >= 2 && u < 3, 0],
    ['a hold of 3 s from 2.0 s', (u: number) => u >= 2 && u < 5, 0],
    ['a hold from 2.0 s until the page fires by itself', (u: number) => u >= 2, 0.01],
    ['a hold from 0.5 s to 5.0 s, which the page ends by itself', (u: number) => u >= 0.5 && u < 5, 0.01],
    ['nobody presses, the page presses and fires by itself', () => false, 0]
  ] as [string, (u: number) => boolean, number][])('%s: no silence from the swell\'s start to the fire, the end of its body on the fire within 0.05 s, the crossing on letting go in even power, and out in no more than 0.05 s', async (name, down, held) => {
    const t = await visit(down)
    told(`switch off, ${name}`, t)
    expect(t.gather.length).toBe(1)
    expect(t.loose.length).toBe(1)
    expect(t.blast).toBeCloseTo(looseDue(t.loose[0]!), 2)
    expect(t.voices.length).toBeGreaterThanOrEqual(1)
    const start = Math.min(...t.voices.map((v) => v.started))
    expect(start).toBeCloseTo(t.gather[0]! + 1 / stepHz, 3)
    expect(t.voices[0]!.offset).toBe(0)
    const quiet = longestUnder(t.voices, start, t.heard, -40)
    const place = placeAt(t.voices, t.heard - 1e-6)
    const last = lastSound(t.voices, t.heard)
    const lands = t.voices.filter((v) => Math.abs(v.started - (t.loose[0]! + 1 / stepHz)) < 0.01)
    const tops = t.voices.filter((v) => Math.abs(v.offset - (BODY - TOP)) < 1e-9 && v.started < t.loose[0]!)
    console.info(`WORKED OUT switch off, ${name}: press ${t.press ?? 'none'}, mark for the swell ${t.gather[0]}, let go ${t.loose[0]}, fire ${t.blast}, heard ${t.heard}; ${t.voices.length} voices told, swell starts ${Math.round(start * 10000) / 10000}; the top was held ${tops.length} times before the button was let go; longest time under -40 dB from its start to the fire ${quiet} s; at the fire it stands ${Math.round(place * 1000) / 1000} s into its file (body ${BODY} s), ${Math.round((BODY - place) * 1000) / 1000} s from the body's end; last sound ${Math.round((last - t.heard) * 1000) / 1000} s after the fire`)
    expect(quiet).toBe(0)
    expect(Math.abs(BODY - place)).toBeLessThanOrEqual(0.05)
    expect(lands.length).toBe(1)
    expect(lands[0]!.offset).toBeCloseTo(BODY - (t.blast - t.loose[0]!), 2)
    expect(tops.length > 0).toBe(held > 0)
    if (held > 0) expect(t.loose[0]! - (start + BODY)).toBeGreaterThanOrEqual(held)
    else expect(t.loose[0]!).toBeLessThan(start + BODY)
    expect(t.loose[0]! - (start + BODY)).toBeLessThan(0.05)
    if (t.press !== null) expect(t.loose[0]! - t.press).toBeLessThanOrEqual(SHOUT_WHOLE + FINISH.late + 2 / stepHz)
    const go = lands[0]!.started
    const mid = go + LIVE.landInSeconds / 2
    expect(lands[0]!.gain(mid)).toBeCloseTo(Math.SQRT1_2, 6)
    expect(lands[0]!.gain(go + LIVE.landInSeconds)).toBeCloseTo(1, 6)
    const before = t.voices.filter((v) => v !== lands[0] && v.started <= go && v.gain(go) > 0)
    expect(before.length).toBeGreaterThanOrEqual(1)
    for (const v of before) expect(v.gain(mid) / v.gain(go)).toBeCloseTo(Math.SQRT1_2, 6)
    for (const v of before) expect(v.gain(go + LIVE.landInSeconds)).toBeCloseTo(0, 6)
    expect(lands[0]!.gain(mid) ** 2 + before.reduce((a, v) => a + (v.gain(mid) / v.gain(go)) ** 2, 0) / before.length).toBeCloseTo(1, 6)
    expect(last - t.heard).toBeLessThanOrEqual(0.05 + 1e-3)
    expect(last).toBeGreaterThanOrEqual(t.heard)
    for (const v of t.voices) expect(v.stopped).not.toBeNull()
    for (const v of t.voices) expect(v.stopped!).toBeLessThanOrEqual(Math.max(t.heard + 0.05, v.started) + 1e-3)
  }, 60000)

  it('holds its top for as long as no word of the button comes: the body once, then its last LIVE.landTopSeconds again and again, each crossed into the next in even power, until the fire', async () => {
    const { sound, ctx } = await ready()
    const t0 = 10
    const send = (name: string, at: number) => {
      ctx.currentTime = t0 + at
      sound.event({ name, x: 550, y: 650, hitsCursor: false, page: 'step4', step: Math.round(at * stepHz) }, 'live')
    }
    sound.page('step4')
    send('finish-arms', 0)
    send('finish-charge', 0.5)
    send('finish-gather', 1)
    const fire = 6.3
    send('finish-fire', fire)
    const voices: Sounding[] = ctx.sources.filter((x) => x.buffer?.id === SWELL.id).map((x) => ({ started: x.started! - t0, offset: x.offset, stopped: x.stopped === null ? null : x.stopped - t0, gain: (t: number) => (x.to as Gain).gain.at(t + t0) }))
    const tops = voices.filter((v) => v.offset > 0)
    const quiet = longestUnder(voices, 1, fire, -40)
    const low = Math.min(...stretches(voices, 1 + BODY, fire))
    const place = placeAt(voices, fire - 1e-6)
    const last = lastSound(voices, fire)
    console.info(`WORKED OUT switch off, no word of the button, the swell from 1 s and the fire at ${fire} s after the arms: ${voices.length} voices told, the top held ${tops.filter((v) => v.started < fire).length} times before the fire; longest time under -40 dB ${quiet} s; lowest stretch of 0.05 s while the top is held ${low.toFixed(1)} dB, the file's top ${C1_TOP} dB; at the fire it stands ${Math.round(place * 1000) / 1000} s into its file; last sound ${Math.round((last - fire) * 1000) / 1000} s after the fire`)
    console.info(`SCHEDULE ${JSON.stringify({ name: 'switch off, no word of the button', press: null, gather: [1], loose: [], fire, heard: fire, voices: ctx.sources.filter((x) => x.buffer?.id === SWELL.id).map((x) => ({ started: x.started! - t0, offset: x.offset, stopped: x.stopped === null ? null : x.stopped - t0, gain: (x.to as Gain).gain.set.map((p) => ({ v: p.v, t: p.t - t0, ramp: p.ramp })) })) })}`)
    expect(voices[0]).toMatchObject({ started: 1, offset: 0 })
    expect(tops.every((v) => Math.abs(v.offset - (BODY - TOP)) < 1e-9)).toBe(true)
    tops.forEach((v, k) => expect(v.started).toBeCloseTo(1 + BODY - LIVE.landCrossSeconds + k * (TOP - LIVE.landCrossSeconds), 6))
    expect(tops.filter((v) => v.started < fire).length).toBeGreaterThanOrEqual(8)
    expect(quiet).toBe(0)
    expect(low).toBeGreaterThan(C1_TOP - 2)
    const CROSS = LIVE.landCrossSeconds
    for (let k = 0; k + 1 < tops.length && tops[k + 1]!.started + CROSS < fire; k++) {
      const a = tops[k]!
      const b = tops[k + 1]!
      for (const part of [0.25, 0.5, 0.75]) expect(a.gain(b.started + CROSS * part) ** 2 + b.gain(b.started + CROSS * part) ** 2).toBeCloseTo(1, 2)
      expect(a.gain(b.started + CROSS / 2)).toBeCloseTo(Math.SQRT1_2, 6)
    }
    expect(place).toBeGreaterThanOrEqual(BODY - TOP - 1e-6)
    expect(place).toBeLessThanOrEqual(BODY + 1e-6)
    expect(last - fire).toBeLessThanOrEqual(0.05 + 1e-3)
    expect(Math.max(...voices.map((v) => v.started)) - t0).toBeLessThan(FINISH.alone + FINISH.late + 2)
  })

  it('a plain click starts no swell', async () => {
    const click = await visit((u) => u >= 2 && u < 2 + 2 / stepHz)
    say('switch off, a plain click at 2.0 s', click)
    expect(click.gather).toEqual([])
    expect(click.swells).toEqual([])
  }, 60000)
})

describe('the swell in the film on the site', () => {
  beforeEach(() => {
    contexts = []
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
  })
  afterEach(() => vi.unstubAllGlobals())

  // The film's page lets the blast go `SHOUT.fire` after the arms (tests/b-finish-swell-film.test.ts holds the cut list to that with the tree's own index).
  // Here the marks are sent as the film sends them, a picture at a time, with the marks of the sound index of this file.
  it('starts at the arms so that its body ends on the fire within one picture, once, the charge marks play nothing, and its tail runs on under the fire', async () => {
    const { sound, ctx } = await ready()
    const fps = config.film.fps
    const t0 = 10
    const marks = [{ name: 'finish-arms', at: SHOUT.arms }, ...SHOUT.beats.map((b) => ({ name: 'finish-charge', at: b })), { name: 'finish-fire', at: SHOUT.fire }]
    let fire = -1
    sound.page('step4')
    for (const m of marks) {
      ctx.currentTime = t0 + Math.ceil((m.at - SHOUT.arms) * fps - 1e-9) / fps
      if (m.name === 'finish-fire') fire = ctx.currentTime - t0
      sound.event({ name: m.name, x: 550, y: 650, hitsCursor: false, page: 'step4', step: Math.round(m.at * stepHz) }, 'film')
    }
    ctx.currentTime += 1
    const swells = swellsOf(ctx, (t) => Math.round((t - t0) * 10000) / 10000)
    console.info(`MEASURED film on the site: the fire ${Math.round((SHOUT.fire - SHOUT.arms) * 1000) / 1000} s after the arms by SHOUT, heard ${Math.round(fire * 10000) / 10000} s after; ${swells.length} swell(s): ${JSON.stringify(swells)}`)
    expect(swells.length).toBe(1)
    const s = swells[0]!
    expect(Math.abs(top(s) - fire)).toBeLessThanOrEqual(1 / fps)
    expect(s.start).toBeCloseTo(Math.max(0, SHOUT.fire - SHOUT.arms - BODY), 4)
    expect(s.offset).toBeCloseTo(Math.max(0, BODY - (SHOUT.fire - SHOUT.arms)), 4)
    expect(s.stopped).toBeNull()
    expect(s.out).toBeNull()
    expect(ctx.sources.filter((x) => x.buffer?.id === SWELL.id).length).toBe(1)
  })
})
