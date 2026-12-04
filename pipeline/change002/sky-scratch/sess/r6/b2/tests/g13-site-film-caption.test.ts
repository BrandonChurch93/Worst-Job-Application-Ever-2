import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeSound, type SoundIndex } from '../src/audio/index'
import { config } from '../src/config'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { CAPTION, CAREERS_TOP, careersCaptionLow, makeCaption } from '../src/ui/said'

// Order G13c, point 4: the site's own film mode lays the careers captions where the exported film does.
// The test plays the site's film over line 1 as src/main.ts does: at each picture it tells the sound the unit and the film's scroll (filmPicture: sound.filmPage),
// the beat books the line, and the page's own panel (makeCaption) shows the phrases on the sound's clock. Nothing here is a sound: the clock and the nodes are stand-ins.
class Param {
  value = 1
  setValueAtTime(v: number) { this.value = v }
  linearRampToValueAtTime(v: number) { this.value = v }
  cancelScheduledValues() { return undefined }
  setTargetAtTime(v: number) { this.value = v }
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
  onended: (() => void) | null = null
  start() { return undefined }
  stop() { return undefined }
}
let contexts: FakeContext[] = []
class FakeContext {
  currentTime = 0
  state = 'suspended'
  destination = new Node()
  constructor() { contexts.push(this) }
  resume() { this.state = 'running'; return Promise.resolve() }
  suspend() { this.state = 'suspended'; return Promise.resolve() }
  close() { return Promise.resolve() }
  createGain() { return new Gain() }
  createStereoPanner() { return new Panner() }
  createBufferSource() { return new Source() }
  decodeAudioData(bytes: ArrayBuffer, ok: (b: unknown) => void) {
    ok({ id: new TextDecoder().decode(new Uint8Array(bytes)), numberOfChannels: 1 })
    return Promise.resolve()
  }
}
// The frames on which the eight phrases of the voice text of line 1 begin in the site's film mode, and the last frame of the last, as the film's list held them
// while it showed the same eight phrases. Row 91: the exported film now takes version 20's texts and its breaks from the laid recording's word times (content/film-screen.json, film only), so it is not compared here; the live site is untouched.
const FIRSTS = [8, 70, 97, 170, 230, 280, 337, 394]
const LAST = 467
// The index of the test holds the room tone and line 1 as the build's index names it (its length and the start of each phrase); the bytes behind them are stand-ins.
const shipped = JSON.parse(readFileSync(path.resolve(__dirname, '../public/audio/index.json'), 'utf8')) as { lines: { id: string }[] }
const index = { version: 1, pack: { file: 'sfx.bin', bytes: 0 }, sfx: [], loops: [{ id: 'room-tone', file: 'room-tone.flac', seconds: 2, mime: 'audio/flac' }], lines: shipped.lines.filter((l) => l.id === 'line.marketing.stroll.0') } as unknown as SoundIndex
const fps = config.film.fps

describe('the careers captions in the site\'s own film mode', () => {
  let frames: (() => void)[] = []
  const el: any = { style: {}, dataset: {}, textContent: '' }
  beforeEach(() => {
    contexts = []
    frames = []
    vi.stubGlobal('document', { body: { append: () => undefined }, createElement: () => el, querySelector: () => null, addEventListener: () => undefined, removeEventListener: () => undefined, hidden: false, visibilityState: 'visible' })
    vi.stubGlobal('window', { AudioContext: FakeContext, setTimeout, clearTimeout, innerWidth: 1920, innerHeight: 1080, requestAnimationFrame: (fn: () => void) => { frames.push(fn); return frames.length } })
    const enc = new TextEncoder()
    vi.stubGlobal('fetch', async (url: string) => {
      const name = url.replace('./audio/', '')
      if (name === 'sfx.bin') return { ok: false, status: 404 }
      const bytes = enc.encode(name.replace(/\.(mp3|flac)$/, ''))
      return { ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) }
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('lays each of the eight phrases of line 1 at the place of the film\'s scroll on the frame it begins, the upper place for the four begun at the top of the page, and holds it while the phrase stands', async () => {
    const film = new Stage({ mode: 'film', flow: filmFlow('marketing'), pages, driver: new ScriptDriver(), film: filmOptions('marketing') })
    const s = makeSound({ base: './audio/', index, caption: makeCaption })
    await s.unlock()
    const ctx = contexts[contexts.length - 1]!
    ctx.currentTime = 50
    s.start()
    const seen = new Map<string, { place: number; first: number; moved: boolean }>()
    for (let f = 0; f <= LAST + 30; f++) {
      const T = f / fps
      ctx.currentTime = 50 + T
      s.filmPage('marketing', film.frameAt(T).scroll)
      if (f === 0) s.beat('marketing.stroll', 'film')
      const tick = frames.shift()
      if (!tick) continue
      tick()
      if (el.style.display !== 'block') continue
      const said = s.said()
      const on = said.lines.find((l) => l.start <= said.now && said.now < l.end)!
      const place = 1080 - parseFloat(el.style.bottom)
      const was = seen.get(on.words)
      if (!was) seen.set(on.words, { place, first: f, moved: false })
      else if (was.place !== place) was.moved = true
    }
    console.info(`MEASURED the site's film mode: ${[...seen].map(([w, x]) => `"${w}" from frame ${x.first} at ${x.place}`).join('; ')}`)
    expect(seen.size).toBe(FIRSTS.length)
    ;[...seen].forEach(([words, got], i) => {
      expect(got.place, words).toBe(i < 4 ? CAREERS_TOP.low : CAPTION.low)
      expect(got.place, words).toBe(careersCaptionLow(film.frameAt(got.first / fps).scroll))
      expect(got.moved, words).toBe(false)
      expect(Math.abs(got.first - FIRSTS[i]!), words).toBeLessThanOrEqual(2)
    })
  })

  it('tells the panel the place of the page on any other unit, and no longer the last place of a live visit', async () => {
    const told: (number | undefined)[] = []
    const s = makeSound({ base: './audio/', index, caption: () => ({ wake: () => undefined, place: (y) => { told.push(y) }, log: () => [] }) })
    await s.unlock()
    s.page('step1', CAPTION.lowOn['step1.keys'])
    s.start()
    s.filmPage('marketing', 0)
    s.beat('marketing.stroll', 'film')
    expect(told[told.length - 1]).toBe(CAREERS_TOP.low)
    s.filmPage('marketing', 400)
    expect(told[told.length - 1]).toBe(CAPTION.low)
    s.filmPage('decision', 0)
    expect(told[told.length - 1]).toBeUndefined()
  })

  it('is told from the film path of src/main.ts at each picture of the film', () => {
    const main = readFileSync(path.resolve(__dirname, '../src/main.ts'), 'utf8')
    expect(main).toContain('    const f = app.filmFrame(unit, time)\n    sound?.filmPage(unit, f.frame.scroll)\n')
  })
})
