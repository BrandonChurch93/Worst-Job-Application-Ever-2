import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeSound, type SoundIndex } from '../src/audio/index'
import { PITCH_CENTS, cueOfEvent, filmLeavesOut, openingEvents } from '../src/audio/cues'
import { openingFrames, openingTimes } from '../src/film/opening'
import { LIVE, db } from '../src/audio/levels'

const read = (...p: string[]) => JSON.parse(readFileSync(path.join(process.cwd(), ...p), 'utf8'))
const cfg: any = read('config', 'showcase.json')
const narration: any = read('content', 'narration.json')

class Param {
  value = 1
  calls: [string, number, number][] = []
  setValueAtTime(v: number, t: number) { this.calls.push(['set', v, t]); this.value = v }
  linearRampToValueAtTime(v: number, t: number) { this.calls.push(['ramp', v, t]); this.value = v }
  cancelScheduledValues(t: number) { this.calls.push(['cancel', 0, t]) }
}
class Node {
  to: Node | null = null
  connect(n: Node) { this.to = n }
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

let made: FakeContext[] = []
let fetched: string[] = []
class FakeContext {
  currentTime = 0
  state = 'suspended'
  destination = new Node()
  gains: Gain[] = []
  sources: Source[] = []
  closed = false
  constructor() { made.push(this) }
  resume() { this.state = 'running'; return Promise.resolve() }
  suspend() { this.state = 'suspended'; return Promise.resolve() }
  close() { this.closed = true; return Promise.resolve() }
  createGain() { const g = new Gain(); this.gains.push(g); return g }
  createStereoPanner() { return new Panner() }
  createBufferSource() { const s = new Source(); this.sources.push(s); return s }
  decodeAudioData(bytes: ArrayBuffer, ok: (b: unknown) => void) {
    const id = new TextDecoder().decode(new Uint8Array(bytes))
    ok({ id, numberOfChannels: id === 'room-tone' ? 2 : 1 })
    return Promise.resolve()
  }
}

const beatId: string = Object.keys(narration.film).find((b) => narration.film[b].length >= 1 && cfg.film.beats.some((x: any) => x.id === b))!
const beat = cfg.film.beats.find((x: any) => x.id === beatId)

function fixtureSite(more: string[] = []): { index: SoundIndex; files: Map<string, Uint8Array | null> } {
  const enc = new TextEncoder()
  const short = ['dart-fire.1', 'dart-fire.2', 'dart-fire.3', 'dart-fire.4', 'button-press', 'hold-music', 'bolt-hit.1', 'bolt-hit.2', 'bolt-hit.3', 'flipper.1', 'flipper.2', 'flipper.3', 'checkbox', 'paper-strain', 'key-tap', 'ui-tick', 'ui-send', ...more]
  const parts = short.map((id) => enc.encode(id))
  const pack = new Uint8Array(parts.reduce((s, p) => s + p.length, 0))
  const sfx: SoundIndex['sfx'] = []
  let at = 0
  parts.forEach((p, i) => {
    pack.set(p, at)
    sfx.push({ id: short[i]!, at, bytes: p.length, seconds: short[i] === 'hold-music' ? 5 : 0.2, mime: 'audio/flac' })
    at += p.length
  })
  const lines = [
    ...narration.film[beatId].map((_: unknown, i: number) => `line.${beatId}.${i}`),
    'line.live.hit.0', 'line.live.hit.1', 'line.live.idle.0', 'line.live.pinball.flipper.0', 'line.live.boss.verify.0', 'line.live.tugLost.0'
  ]
  const index: SoundIndex = {
    version: 1, pack: { file: 'sfx.bin', bytes: pack.length }, sfx,
    loops: [{ id: 'room-tone', file: 'room-tone.flac', seconds: 8, mime: 'audio/flac' }, { id: 'shredder', file: 'shredder.flac', seconds: 2, mime: 'audio/flac' }],
    lines: lines.map((id) => ({ id, file: `${id}.mp3`, seconds: 1.5, mime: 'audio/mpeg' }))
  }
  const files = new Map<string, Uint8Array | null>([['sfx.bin', pack]])
  for (const f of [...index.loops, ...index.lines]) files.set(f.file, enc.encode(f.id))
  return { index, files }
}

function serve(files: Map<string, Uint8Array | null> = new Map()) {
  vi.stubGlobal('fetch', async (url: string) => {
    fetched.push(url)
    const name = url.replace('./audio/', '')
    const bytes = files.get(name)
    if (!bytes) return { ok: false, status: 404 }
    return { ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) }
  })
}

const playsOf = (ctx: FakeContext, id: string) => ctx.sources.filter((s) => s.buffer?.id === id)
const hit = (name: string, hitsCursor = false, x = 960) => ({ name, x, y: 540, hitsCursor })

let errors: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  made = []
  fetched = []
  vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout })
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.unstubAllGlobals()
  errors.mockRestore()
})

describe('before the first click', () => {
  it('makes nothing, fetches nothing and plays nothing', () => {
    serve(fixtureSite().files)
    const s = makeSound({ base: './audio/', index: fixtureSite().index })
    s.event(hit('dart-fire'), 'live')
    s.beat(beatId, 'film')
    s.trigger('idle')
    s.setVolume(0.5)
    s.setMuted(true)
    s.stop()
    s.start()
    expect(made.length).toBe(0)
    expect(fetched).toEqual([])
    expect(s.state()).toBe('locked')
    expect(s.backend()).toBe('none')
    expect(s.available()).toBe(true)
    expect(s.muted()).toBe(true)
    expect(s.volume()).toBe(0.5)
  })
})

describe('with no sound to play', () => {
  const quiet = (s: ReturnType<typeof makeSound>) => {
    expect(s.available()).toBe(false)
    expect(s.state()).toBe('silent')
    expect(s.backend()).toBe('none')
    s.event(hit('dart-fire', true), 'live')
    s.beat(beatId, 'live')
    s.trigger('idle')
    s.setMuted(false)
    s.setVolume(1)
    s.stop()
    for (const c of made) {
      expect(c.sources.length).toBe(0)
      expect(c.closed).toBe(true)
    }
    expect(errors).not.toHaveBeenCalled()
  }

  it('is silent from the start on an index that lists nothing', async () => {
    const shipped = read('public', 'audio', 'index.json')
    const empty = { ...shipped, pack: null, sfx: [], loops: [], lines: [] }
    serve()
    const s = makeSound({ base: './audio', index: empty })
    let changes = 0
    s.onChange(() => changes++)
    expect(s.available()).toBe(false)
    await expect(s.unlock()).resolves.toBeUndefined()
    quiet(s)
    expect(made.length).toBe(0)
    expect(fetched).toEqual([])
    expect(changes).toBe(0)
  })

  it('runs silent when the index names files that are not there', async () => {
    serve()
    const s = makeSound({ base: './audio', index: fixtureSite().index })
    let changes = 0
    s.onChange(() => changes++)
    expect(s.available()).toBe(true)
    await s.unlock()
    quiet(s)
    expect(changes).toBe(2)
    expect(fetched).toEqual(['./audio/sfx.bin'])
  })

  it('runs silent and throws nothing on the committed index when none of its files is there', async () => {
    serve()
    const s = makeSound({ base: './audio/' })
    await expect(s.unlock()).resolves.toBeUndefined()
    expect(() => {
      s.event(hit('dart-fire'), 'live')
      s.event(hit('bolt-hit-cursor', true), 'live')
      s.beat('marketing.stroll', 'live')
      s.beat('marketing.stroll', 'film')
      s.trigger('idle')
      s.opening(0, 1)
      s.trigger('watchFilm')
      s.stop()
      s.start()
    }).not.toThrow()
    quiet(s)
    expect(made.flatMap((ctx) => ctx.sources).length).toBe(0)
  })

  it('runs silent when the request itself fails', async () => {
    vi.stubGlobal('fetch', async () => { throw new Error('offline') })
    const s = makeSound({ base: './audio/', index: fixtureSite().index })
    await expect(s.unlock()).resolves.toBeUndefined()
    quiet(s)
  })

  it('runs silent in a browser with no way to play sound', async () => {
    vi.stubGlobal('window', { setTimeout, clearTimeout })
    serve(fixtureSite().files)
    const s = makeSound({ base: './audio/', index: fixtureSite().index })
    await s.unlock()
    quiet(s)
    expect(fetched).toEqual([])
  })
})

describe('with sound', () => {
  const ready = async (more: string[] = []) => {
    const site = fixtureSite(more)
    serve(site.files)
    const s = makeSound({ base: './audio/', index: site.index })
    await s.unlock()
    return { s, ctx: made[0]! }
  }

  it('loads once, on the unlock, and loops the room tone under everything once the page on screen is known and is not the careers page', async () => {
    const { s, ctx } = await ready()
    await s.unlock()
    expect(playsOf(ctx, 'room-tone').length).toBe(0)
    s.page('step1')
    expect(made.length).toBe(1)
    expect(fetched.filter((u) => u.endsWith('index.json')).length).toBe(0)
    expect(fetched.filter((u) => u.endsWith('sfx.bin')).length).toBe(1)
    expect(s.available()).toBe(true)
    expect(s.state()).toBe('ready')
    expect(s.backend()).toBe('graph')
    expect(ctx.state).toBe('running')
    const tone = playsOf(ctx, 'room-tone')
    expect(tone.length).toBe(1)
    expect(tone[0]!.loop).toBe(true)
    expect(tone[0]!.stopped).toBeNull()
    s.event(hit('dart-fire'), 'film')
    expect(playsOf(ctx, 'room-tone').length).toBe(1)
  })

  it('plays nothing for a stride of the cursor, in the film and on the site', async () => {
    const { s, ctx } = await ready(['step.1', 'step.2', 'step.3', 'step.4'])
    const strides = () => ctx.sources.filter((x) => x.buffer?.id.startsWith('step.')).length
    const darts = () => ctx.sources.filter((x) => x.buffer?.id.startsWith('dart-fire.')).length
    ctx.currentTime = 1
    s.event(hit('step'), 'film')
    ctx.currentTime = 2
    s.event(hit('step'), 'live')
    ctx.currentTime = 3
    s.event(hit('dart-fire'), 'live')
    expect(strides()).toBe(0)
    expect(darts()).toBe(1)
  })

  it('plays the variants of a cue in turn with the fixed pitch offsets, never at random', async () => {
    const { s, ctx } = await ready(['slab-drop.1', 'slab-drop.2', 'slab-drop.3'])
    for (let i = 0; i < 9; i++) {
      ctx.currentTime = 1 + i * 0.3
      s.event(hit('slab-drop'), 'film')
    }
    const steps = ctx.sources.filter((x) => x.buffer?.id.startsWith('slab-drop.'))
    expect(steps.map((x) => x.buffer!.id)).toEqual(['slab-drop.1', 'slab-drop.2', 'slab-drop.3', 'slab-drop.1', 'slab-drop.2', 'slab-drop.3', 'slab-drop.1', 'slab-drop.2', 'slab-drop.3'])
    steps.forEach((x, i) => expect(x.playbackRate.value).toBeCloseTo(Math.pow(2, PITCH_CENTS[i % PITCH_CENTS.length]! / 1200), 9))
    expect(new Set(steps.map((x) => x.playbackRate.value)).size).toBe(PITCH_CENTS.length)
    steps.forEach((x, i) => expect(x.started).toBeCloseTo(1 + i * 0.3, 9))
  })

  it('plays a cue of a fast run at its recorded pitch, its variants still in turn, in the film and on the live site: note 012 update 13, point 4', async () => {
    for (const mode of ['film', 'live'] as const) {
      const { s, ctx } = await ready()
      for (let i = 0; i < 9; i++) {
        ctx.currentTime = 1 + i * 0.3
        s.event(hit('dart-fire'), mode)
      }
      const steps = ctx.sources.filter((x) => x.buffer?.id.startsWith('dart-fire.'))
      expect(steps.map((x) => x.buffer!.id), mode).toEqual(['dart-fire.1', 'dart-fire.2', 'dart-fire.3', 'dart-fire.4', 'dart-fire.1', 'dart-fire.2', 'dart-fire.3', 'dart-fire.4', 'dart-fire.1'])
      steps.forEach((x) => expect(x.playbackRate.value, mode).toBe(1))
    }
  })

  it('plays the cue of a beat event, and once when the event comes under both names', async () => {
    const { s, ctx } = await ready()
    ctx.currentTime = 2
    s.event(hit('bolt-hit'), 'film')
    s.event(hit('bolt-hit-cursor', true), 'film')
    expect(ctx.sources.filter((x) => x.buffer?.id.startsWith('bolt-hit')).map((x) => x.buffer!.id)).toEqual(['bolt-hit.1'])
    ctx.currentTime = 2.5
    s.event(hit('bolt-hit-cursor', true), 'film')
    expect(ctx.sources.filter((x) => x.buffer?.id.startsWith('bolt-hit')).map((x) => x.buffer!.id)).toEqual(['bolt-hit.1', 'bolt-hit.2'])
    s.event(hit('no-such-event'), 'film')
    s.event(hit('card-flip'), 'film')
    expect(ctx.sources.filter((x) => x.buffer?.id === 'card-flip').length).toBe(0)
  })

  it('plays each added cue on its own event and no borrowed sound with it', async () => {
    const wired = ['tug-lost', 'arms-out', 'dial-fling', 'flipper-save', 'session-expired', 'popup-close', 'skip']
    const { s, ctx } = await ready(wired)
    const short = () => ctx.sources.filter((x) => x.buffer && !x.buffer.id.startsWith('line.') && x.buffer.id !== 'room-tone').map((x) => x.buffer!.id)
    wired.forEach((name, i) => {
      ctx.currentTime = 2 + i
      s.event(hit(name), 'film')
    })
    expect(short()).toEqual(wired)
    expect(errors).not.toHaveBeenCalled()
  })

  it('plays nothing and throws nothing on an event with no cue, and on an added cue whose sound is not loaded', async () => {
    const { s, ctx } = await ready()
    s.page('step1')
    const before = ctx.sources.length
    ctx.currentTime = 2
    for (const mode of ['film', 'live'] as const) {
      for (const name of ['no-such-event', 'count-run', 'carpet-roll', 'inbox-take', 'firehouse-take', 'metrics-card', 'arms-out', 'popup-close']) {
        expect(() => s.event(hit(name), mode)).not.toThrow()
      }
    }
    expect(ctx.sources.length).toBe(before)
    expect(errors).not.toHaveBeenCalled()
  })

  it('plays the cues that wait for their events as soon as the stage names them', async () => {
    const waiting = ['carpet-roll', 'inbox-take', 'firehouse-take', 'metrics-card']
    const { s, ctx } = await ready(waiting)
    waiting.forEach((name, i) => {
      ctx.currentTime = 2 + i
      s.event(hit(name), 'live')
    })
    expect(ctx.sources.filter((x) => waiting.includes(x.buffer?.id ?? '')).map((x) => x.buffer!.id)).toEqual(waiting)
  })

  it('leaves the hold music and the fight loop out of the film: the one film-only switch', async () => {
    expect(filmLeavesOut).toEqual(['boss-loop', 'hold-music'])
    const film = await ready(['boss-loop'])
    film.ctx.currentTime = 10
    film.s.event(hit('hold-music'), 'film')
    film.s.event(hit('boss-music'), 'film')
    film.s.event(hit('button-press'), 'film')
    expect(playsOf(film.ctx, 'hold-music')).toEqual([])
    expect(playsOf(film.ctx, 'boss-loop')).toEqual([])
    expect(playsOf(film.ctx, 'button-press').length).toBe(1)
  })

  it('plays the hold music and the fight loop on the live site, where the switch does not reach', async () => {
    const live = await ready(['boss-loop'])
    live.ctx.currentTime = 10
    live.s.event(hit('hold-music'), 'live')
    live.s.event(hit('boss-music'), 'live')
    expect(playsOf(live.ctx, 'hold-music').length).toBe(1)
    expect(playsOf(live.ctx, 'boss-loop').length).toBe(1)
  })

  it('cuts the hold music dead at audio.holdMusicSeconds', async () => {
    const { s, ctx } = await ready()
    ctx.currentTime = 10
    s.event(hit('hold-music'), 'live')
    const music = playsOf(ctx, 'hold-music')[0]!
    expect(music.started).toBe(10)
    expect(music.stopped).toBeCloseTo(10 + cfg.audio.holdMusicSeconds, 9)
    expect((music.to as Gain).gain.calls).toEqual([])
  })

  it('stops a loop at its stop event and at the turn of the page', async () => {
    const { s, ctx } = await ready()
    ctx.currentTime = 50
    s.event(hit('shredder'), 'film')
    const first = playsOf(ctx, 'shredder')[0]!
    expect(first.loop).toBe(true)
    expect(first.stopped).toBeCloseTo(50 + LIVE.loopMaxSeconds, 9)
    ctx.currentTime = 52
    s.event(hit('shredder-stop'), 'film')
    expect(first.stopped).toBeCloseTo(52.03, 6)
    ctx.currentTime = 53
    s.event(hit('shredder'), 'film')
    ctx.currentTime = 54
    s.event(hit('page-turn'), 'film')
    expect(playsOf(ctx, 'shredder')[1]!.stopped).toBeCloseTo(54.03, 6)
    expect(playsOf(ctx, 'room-tone')[0]!.stopped).toBeNull()
  })

  it('mutes, sets the volume between 0 and 1, and stops', async () => {
    const { s, ctx } = await ready()
    const out = ctx.gains[0]!
    s.setVolume(0.4)
    expect(out.gain.value).toBeCloseTo(0.4, 9)
    s.setMuted(true)
    expect(out.gain.value).toBe(0)
    expect(s.muted()).toBe(true)
    s.setMuted(false)
    expect(out.gain.value).toBeCloseTo(0.4, 9)
    s.setVolume(7)
    expect(s.volume()).toBe(1)
    s.setVolume(-3)
    expect(s.volume()).toBe(0)
    s.setVolume(Number.NaN)
    expect(s.volume()).toBe(0)
    s.setVolume(1)
    ctx.currentTime = 60
    s.event(hit('button-press'), 'film')
    s.trigger('idle')
    s.stop()
    for (const x of ctx.sources) expect(x.stopped).not.toBeNull()
    ctx.currentTime = 61
    s.event(hit('button-press'), 'film')
    expect(playsOf(ctx, 'room-tone').length).toBe(2)
  })

  it('is fully silent after stop() and has the room tone back at once at start()', async () => {
    const { s, ctx } = await ready()
    s.page('step1')
    ctx.currentTime = 10
    s.stop()
    expect(playsOf(ctx, 'room-tone')[0]!.stopped).not.toBeNull()
    ctx.currentTime = 20
    s.trigger('idle')
    expect(playsOf(ctx, 'room-tone').length).toBe(1)
    s.start()
    const tone = playsOf(ctx, 'room-tone')
    expect(tone.length).toBe(2)
    expect(tone[1]!.started).toBe(20)
    expect(tone[1]!.loop).toBe(true)
    expect(tone[1]!.stopped).toBeNull()
    s.start()
    s.event(hit('dart-fire'), 'film')
    expect(playsOf(ctx, 'room-tone').length).toBe(2)
  })

  it('stopped before the first click, stays silent after it until start()', async () => {
    const site = fixtureSite()
    serve(site.files)
    const s = makeSound({ base: './audio/', index: site.index })
    s.start()
    expect(made.length).toBe(0)
    s.stop()
    await s.unlock()
    const ctx = made[0]!
    expect(s.state()).toBe('ready')
    expect(ctx.sources.length).toBe(0)
    s.start()
    expect(playsOf(ctx, 'room-tone').length).toBe(1)
  })

  it('holds its breath while the page is hidden and carries on when it is back', async () => {
    const page = { visibilityState: 'visible', heard: [] as (() => void)[], addEventListener(name: string, f: () => void) { if (name === 'visibilitychange') this.heard.push(f) } }
    vi.stubGlobal('document', page)
    const quietSite = makeSound({ base: './audio/', index: { version: 1, pack: null, sfx: [], loops: [], lines: [] } })
    await quietSite.unlock()
    expect(page.heard.length).toBe(0)
    const { s, ctx } = await ready()
    expect(page.heard.length).toBe(1)
    page.visibilityState = 'hidden'
    page.heard[0]!()
    expect(ctx.state).toBe('suspended')
    s.event(hit('button-press'), 'live')
    expect(ctx.state).toBe('suspended')
    expect(playsOf(ctx, 'room-tone')[0]!.stopped).toBeNull()
    page.visibilityState = 'visible'
    page.heard[0]!()
    expect(ctx.state).toBe('running')
  })

  it('asks the sound graph to run again at the end of a touch or a click, never while the page is hidden', async () => {
    const heard = new Map<string, () => void>()
    const page = { visibilityState: 'visible', back: null as (() => void) | null, addEventListener(_: string, f: () => void) { this.back = f } }
    vi.stubGlobal('document', page)
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout, addEventListener: (name: string, f: () => void) => heard.set(name, f) })
    const site = fixtureSite()
    serve(site.files)
    const s = makeSound({ base: './audio/', index: site.index })
    expect(heard.size).toBe(0)
    await s.unlock()
    const ctx = made[0]!
    expect([...heard.keys()].sort()).toEqual([...LIVE.wakeEvents].sort())
    for (const name of LIVE.wakeEvents) {
      ctx.state = 'suspended'
      heard.get(name)!()
      expect(ctx.state, name).toBe('running')
    }
    page.visibilityState = 'hidden'
    page.back!()
    heard.get('click')!()
    expect(ctx.state).toBe('suspended')
  })

  it('with plain audio elements stops what plays when the page is hidden', async () => {
    const page = { visibilityState: 'visible', heard: [] as (() => void)[], addEventListener(name: string, f: () => void) { if (name === 'visibilitychange') this.heard.push(f) } }
    vi.stubGlobal('document', page)
    const playing = new Set<string>()
    class El {
      src = ''
      loop = false
      volume = 1
      playbackRate = 1
      currentTime = 0
      preload = ''
      onerror: (() => void) | null = null
      private ready: (() => void) | null = null
      set oncanplaythrough(f: () => void) { this.ready = f; queueMicrotask(() => this.ready?.()) }
      play() { playing.add(this.src); return Promise.resolve() }
      pause() { playing.delete(this.src) }
    }
    let n = 0
    vi.stubGlobal('window', { setTimeout, clearTimeout })
    vi.stubGlobal('Audio', El)
    vi.stubGlobal('URL', { createObjectURL: () => `blob:${n++}`, revokeObjectURL: () => undefined })
    const site = fixtureSite()
    serve(site.files)
    const s = makeSound({ base: './audio/', index: site.index })
    await s.unlock()
    expect(s.backend()).toBe('elements')
    s.event(hit('button-press'), 'live')
    expect(playing.size).toBe(2)
    page.visibilityState = 'hidden'
    page.heard[0]!()
    expect(playing.size).toBe(0)
    page.visibilityState = 'visible'
    page.heard[0]!()
    s.event(hit('checkbox'), 'film')
    expect(playing.size).toBe(2)
  })
})

describe('the opening of film A on the site', () => {
  const FPS: number = cfg.film.fps
  const end = openingFrames() / FPS
  const t = openingTimes()
  const laid = openingEvents({ prompt: cfg.intro.prompt, charsPerSecond: cfg.intro.charsPerSecond, levelOpens: t.levelOpens, levelPicks: t.levelPicks, sendPressed: t.held, linesDone: t.lines.map((l) => l.done) }, FPS)
  const ready = async () => {
    const site = fixtureSite()
    serve(site.files)
    const s = makeSound({ base: './audio/', index: site.index })
    return { s, unlock: async () => { await s.unlock(); return made[0]! } }
  }
  const run = (s: ReturnType<typeof makeSound>, ctx: FakeContext, from: number, to: number) => {
    for (let f = Math.round(from * FPS); f < Math.round(to * FPS); f++) {
      ctx.currentTime = (f + 1) / FPS
      s.opening(f / FPS, (f + 1) / FPS)
    }
  }

  it('plays the sounds the film A mix lays over the opening, each in the frame the mix lays it in', async () => {
    const { s, unlock } = await ready()
    const ctx = await unlock()
    s.stop()
    s.opening(0, 0)
    s.start()
    const first = ctx.sources.filter((x) => x.buffer?.id !== 'room-tone')
    expect(first.length).toBeGreaterThan(1)
    expect(first.every((x) => x.started! < LIVE.aheadSeconds)).toBe(true)
    run(s, ctx, 0, end)
    const heard = ctx.sources.filter((x) => x.buffer?.id !== 'room-tone').map((x) => ({ name: x.buffer!.id, frame: Math.round(x.started! * FPS) }))
    expect(heard).toEqual(laid.map((e) => ({ name: cueOfEvent(e.name), frame: e.frame })).sort((a, b) => a.frame - b.frame))
    expect(heard.length).toBe(cfg.intro.prompt.length + 3 + cfg.intro.steps.length)
  })

  it('plays every sound once and on its time when the page draws only two frames a second', async () => {
    const { s, unlock } = await ready()
    const ctx = await unlock()
    s.stop()
    s.opening(0, 0)
    s.start()
    for (let at = 0; at < end; at += 0.2) {
      ctx.currentTime = at + 0.2
      s.opening(at, at + 0.2)
    }
    const heard = ctx.sources.filter((x) => x.buffer?.id !== 'room-tone').map((x) => ({ name: x.buffer!.id, frame: Math.round(x.started! * FPS) }))
    expect(heard).toEqual(laid.map((e) => ({ name: cueOfEvent(e.name), frame: e.frame })).sort((a, b) => a.frame - b.frame))
  })

  it('takes back the sounds set ahead when the film is paused', async () => {
    const { s, unlock } = await ready()
    const ctx = await unlock()
    s.stop()
    s.opening(0, 0)
    s.start()
    const set = ctx.sources.filter((x) => x.buffer?.id !== 'room-tone')
    expect(set.length).toBeGreaterThan(1)
    s.stop()
    expect(set.every((x) => x.stopped !== null)).toBe(true)
    s.opening(0, 0)
    s.start()
    expect(ctx.sources.filter((x) => x.buffer?.id !== 'room-tone').length).toBe(set.length * 2)
  })

  it('keeps the room tone out until the opening is over, as the mix does', async () => {
    const { s, unlock } = await ready()
    s.opening(0, 1 / FPS)
    const ctx = await unlock()
    expect(playsOf(ctx, 'room-tone').length).toBe(0)
    s.start()
    run(s, ctx, 1 / FPS, end - 1 / FPS)
    expect(playsOf(ctx, 'room-tone').length).toBe(0)
    s.opening(end - 1 / FPS, end)
    expect(playsOf(ctx, 'room-tone').length).toBe(1)
    expect(playsOf(ctx, 'room-tone')[0]!.stopped).toBeNull()
  })

  it('cuts a running tone when the film is sent back into the opening, and stays out of it through a pause', async () => {
    const { s, unlock } = await ready()
    const ctx = await unlock()
    s.page('step1')
    expect(playsOf(ctx, 'room-tone').length).toBe(1)
    s.stop()
    s.opening(2, 2)
    s.start()
    expect(playsOf(ctx, 'room-tone').length).toBe(1)
    s.stop()
    s.opening(end + 1, end + 1)
    s.start()
    expect(playsOf(ctx, 'room-tone').length).toBe(2)
    s.opening(1, 1 + 1 / FPS)
    expect(playsOf(ctx, 'room-tone')[1]!.stopped).not.toBeNull()
    s.stop()
    s.start()
    expect(playsOf(ctx, 'room-tone').length).toBe(3)
  })

  it('does nothing before the first click', async () => {
    const { s } = await ready()
    s.opening(0, 1)
    expect(made.length).toBe(0)
    expect(fetched.length).toBe(0)
  })
})

describe('the audio code', () => {
  // The table of cues and the script read with the index (cues.ts, standin.ts) hold nothing that plays sound: a page or a film module may import those two, and nothing else of src/audio.
  it('is imported by no module outside src/audio, so capture mode never loads it: only the table of cues and the script with its index are, and those two import nothing else of src/audio', () => {
    const bad: string[] = []
    const walk = (dir: string) => {
      for (const f of readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, f.name)
        if (f.isDirectory()) {
          if (path.relative(process.cwd(), p) !== path.join('src', 'audio')) walk(p)
        } else if (/\.(ts|js)$/.test(f.name)) {
          const text = readFileSync(p, 'utf8')
          for (const m of text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]*\/audio(?:\/[\w-]+)?)['"]/g)) {
            const target = m[1]!
            const dynamic = /import\s*\(\s*['"]/.test(m[0])
            if (target.endsWith('/audio/cues') || target.endsWith('/audio/standin')) continue
            if (dynamic && path.relative(process.cwd(), p) === path.join('src', 'main.ts')) continue
            bad.push(`${path.relative(process.cwd(), p)} imports ${target}`)
          }
        }
      }
    }
    walk(path.join(process.cwd(), 'src'))
    expect(bad).toEqual([])
    for (const f of ['cues.ts', 'standin.ts']) {
      const text = readFileSync(path.join(process.cwd(), 'src', 'audio', f), 'utf8')
      const own = [...text.matchAll(/(?:from|import)\s*\(?\s*['"](\.\/[^'"]+)['"]/g)].map((m) => m[1]!)
      expect(own.filter((x) => x !== './cues' && x !== './standin'), f).toEqual([])
      expect(/AudioContext|new Audio\b|decodeAudioData/.test(text), f).toBe(false)
    }
  })

  it('uses no random number and no clock of its own', () => {
    for (const f of readdirSync(path.join(process.cwd(), 'src', 'audio')).filter((x) => x.endsWith('.ts'))) {
      const text = readFileSync(path.join(process.cwd(), 'src', 'audio', f), 'utf8')
      expect(/Math\.random|Date\.now|performance\.now/.test(text), f).toBe(false)
    }
  })
})
