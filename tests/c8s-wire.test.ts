import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { config, stepHz, unitStart } from '../src/config'
import { setFilmFrame } from '../src/boss/film/cues'
import { fightEventCounts, fightEvents } from '../src/boss/fight/events'
import { cueOfEvent } from '../src/audio/cues'
import { makeCut } from '../src/film/cut'
import { FIGHT_BEFORE } from '../src/film/fight'
import { pages } from '../src/pages'
import * as step4 from '../src/pages/step4'
import { bridge } from '../src/pages/step4/video/bridge'
import manifest from '../src/pages/step4/video/manifest.json'
import { liveMarksNow, setLiveMarks } from '../src/pages/step4/marks'
import { filmed } from '../src/pages/step4/video/page'
import states from '../src/pages/step4/video/states.json'
import { makeLayout } from '../src/pages/step4/layout'
import { BOSS_PLAY, BOSS_VIDEO } from '../src/pages/step4/video/table'
import { LAST } from '../src/boss/tune'
import { words } from '../src/shell/words'
import type { VideoPlayer } from '../src/video/player'
import { standClock } from '../src/video/stand'
import { BotDriver, type BotName } from '../src/stage/bots'
import { filmFlow, filmOptions, liveFlow, ScriptDriver, Stage, type Driver, type DriverView, type Pointer } from '../src/stage/stage'

const STEP4 = liveFlow().findIndex((f) => f.page === 'step4')
const LIMIT = config.live.botMaxSeconds * stepHz
const fps = config.film.fps
const per = stepHz / fps
const first = Math.round(unitStart(BOSS_VIDEO.unit) * fps)
const plain = (o: unknown): unknown => JSON.parse(JSON.stringify(o))
const withFilm = { ...pages, step4: () => filmed(step4.makePage()) }

class Presser implements Driver {
  readonly name = 'bot' as const
  private bot: BotDriver
  constructor(bot: BotName, seed: number, private skipAt = -1) {
    this.bot = new BotDriver(bot, seed)
  }
  input(v: DriverView): Pointer {
    const p = this.bot.input(v)
    if (this.skipAt >= 0 && v.page.id === 'step4' && v.skipOffered && v.pageTime >= this.skipAt) p.skip = true
    return p
  }
}

interface Watch { stage: Stage; done: boolean; filmSteps: number; unoffered: number; standSteps: number; named: string | null; names: string[]; steps: number }

// A visitor who ticks the box and then does nothing more.
class Ticker implements Driver {
  readonly name = 'bot' as const
  private bot = new BotDriver('keen', config.seed)
  private ticked = false
  private last: Pointer | null = null
  input(v: DriverView): Pointer {
    this.ticked = this.ticked || v.page.control === 'film'
    if (!this.ticked || !this.last) this.last = this.bot.input(v)
    return this.ticked ? { x: this.last.x, y: this.last.y, down: false } : this.last
  }
}

function live(way: 'live' | 'stand', bot: BotName | 'ticker', skipAt = -1): Watch {
  BOSS_VIDEO.handBack = way
  const stage = new Stage({ mode: 'live', flow: liveFlow().slice(STEP4), pages: withFilm, driver: bot === 'ticker' ? new Ticker() : new Presser(bot, config.seed, skipAt), seed: config.seed })
  const w: Watch = { stage, done: false, filmSteps: 0, unoffered: 0, standSteps: 0, named: null, names: [], steps: 0 }
  let seen = false
  while (stage.entryIndex === 0 && stage.step < LIMIT) {
    stage.advance(1)
    if (stage.entryIndex !== 0) break
    seen = seen || stage.events.some((e) => e.name === 'video-in')
    if (stage.page.control === 'film' && !stage.page.done()) w.filmSteps++
    if (stage.page.control === 'film' && !stage.page.done() && !stage.skipOffered) w.unoffered++
    const b = stage.page.button?.() ?? null
    if (seen && b) {
      w.standSteps++
      w.named = b.name
    }
  }
  w.steps = stage.step
  w.done = stage.entryIndex > 0
  w.names = stage.events.filter((e) => e.page === 'step4').map((e) => e.name)
  return w
}

afterEach(() => {
  bridge.player = null
  bridge.went = null
  BOSS_VIDEO.handBack = 'stand'
})

describe('the switch of the boss film', () => {
  it('is off, and off is the fight as it was: no video is prepared and no step is reported as film', () => {
    expect(step4.LIVE.bossFilm).toBe(false)
    expect(step4.prepare).toBeUndefined()
    const stage = new Stage({ mode: 'live', flow: liveFlow().slice(STEP4), pages, driver: new BotDriver('keen', config.seed), seed: config.seed })
    let film = 0
    while (stage.entryIndex === 0 && stage.step < LIMIT) {
      stage.advance(1)
      if (stage.entryIndex === 0 && stage.page.control === 'film') film++
    }
    expect(stage.entryIndex).toBe(1)
    expect(film).toBe(0)
    expect(stage.events.some((e) => e.name === 'video-in')).toBe(false)
  })

  it('sends none of the fight\'s events of the film on the live site', () => {
    const stage = new Stage({ mode: 'live', flow: liveFlow().slice(STEP4), pages, driver: new BotDriver('keen', config.seed), seed: config.seed })
    while (stage.entryIndex === 0 && stage.step < LIMIT) stage.advance(1)
    expect(stage.entryIndex).toBe(1)
    expect(stage.events.filter((e) => e.name.startsWith('fight-'))).toEqual([])
  })

  it('is one plain value in the file of the import it guards, so that a build with it off carries none of the film path', () => {
    const text = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'step4', 'index.ts'), 'utf8')
    expect(text.match(/const BOSS_FILM: boolean = (true|false)\n/g)).toEqual(['const BOSS_FILM: boolean = false\n'])
    expect(text).toMatch(/export const prepare = BOSS_FILM \? async/)
    expect(text.match(/import\('\.\/video\//g)?.length).toBe(2)
    expect(text).not.toMatch(/^import (?!type )[^\n]*'\.\/video\//m)
  })

  it('keeps the pieces of the video out of the repo, as step 3 does', () => {
    expect(fs.readFileSync(path.join(__dirname, '..', 'src', 'pages', 'step4', 'video', '.gitignore'), 'utf8')).toContain('boss.*.part')
  })
})

describe('the record of the boss video is of the scene as it is built now', () => {
  const stage = new Stage({ mode: 'film', flow: filmFlow(BOSS_VIDEO.unit), pages, driver: new ScriptDriver(), film: filmOptions(BOSS_VIDEO.unit) })
  const at: Record<number, { hash: string; page: unknown; cursor: unknown }> = {}
  for (let f = first; f < first + Math.round(config.film.units.find((u) => u.id === BOSS_VIDEO.unit)!.seconds * fps); f++) {
    if (f === BOSS_VIDEO.joinFrame || f === BOSS_VIDEO.standFrame) at[f] = { hash: stage.hash(), page: plain(stage.page.save()), cursor: plain(stage.cursor.save()) }
    setFilmFrame(f)
    stage.advance(per)
  }
  setFilmFrame(null)
  const step = (name: string): number => stage.events.find((e) => e.name === name)!.step

  it('carries the state and the hash of the film at the join in and at the hand-back', () => {
    expect([manifest.from.frame, manifest.stand.frame, manifest.turn.frame, manifest.last.frame]).toEqual([BOSS_VIDEO.joinFrame, BOSS_VIDEO.standFrame, BOSS_VIDEO.turnFrame, BOSS_VIDEO.lastFrame])
    expect(at[BOSS_VIDEO.joinFrame]!.hash).toBe(manifest.from.hash)
    expect(at[BOSS_VIDEO.standFrame]!.hash).toBe(manifest.stand.hash)
    expect(at[BOSS_VIDEO.joinFrame]!.page).toEqual(states.from.page)
    expect(at[BOSS_VIDEO.joinFrame]!.cursor).toEqual(states.from.cursor)
    expect(at[BOSS_VIDEO.standFrame]!.page).toEqual(states.stand.page)
    expect(at[BOSS_VIDEO.standFrame]!.cursor).toEqual(states.stand.cursor)
  })

  // The film as it is played, the film-only lengths on: its events from the cut list, each with the step of its unit it is played on.
  const cut = makeCut(pages).list
  const unit = cut.units.find((u) => u.id === BOSS_VIDEO.unit)!
  const film = cut.events.filter((e) => e.unit === BOSS_VIDEO.unit).map((e) => ({ ...e, at: Math.round(e.seconds * stepHz) - unit.first * per }))

  it('carries the events of the film from the join in to its page turn', () => {
    const between = film.filter((e) => e.at >= manifest.from.step && e.name !== 'page-turn')
    const px = (n: number): number => Math.round(n * 100) / 100
    expect(manifest.events.map((e) => [e.name, e.at + manifest.from.step, px(e.x), px(e.y)])).toEqual(between.map((e) => [e.name, e.at, px(e.x), px(e.y)]))
  })

  it('sends the fight\'s events of round two once each, as many as the fight\'s list has, each on the first step of its film frame, and none of them has a sound', () => {
    const sent = film.filter((e) => e.name.startsWith('fight-'))
    expect(sent.map((e) => [e.name, e.at, e.x, e.y])).toEqual(fightEvents().map((e) => [e.name, (e.frame + FIGHT_BEFORE - first) * per, e.x, e.y]))
    expect(sent.length).toBe(fightEvents().length)
    const counts: Record<string, number> = {}
    for (const e of sent) counts[e.name] = (counts[e.name] ?? 0) + 1
    expect(counts).toEqual(Object.fromEntries(Object.entries(fightEventCounts()).filter(([, n]) => n > 0)))
    expect(manifest.events.filter((e) => e.name.startsWith('fight-')).length).toBe(fightEvents().length)
    for (const name of Object.keys(fightEventCounts())) expect(cueOfEvent(name)).toBeUndefined()
  })

  it('joins after the film ticks the box and hands back after the body is gone, before the arrow walks to the button', () => {
    expect(manifest.from.step).toBeGreaterThan(step('checkbox'))
    expect(manifest.from.step - step('checkbox')).toBeLessThanOrEqual(2 * per)
    expect(manifest.stand.step).toBeGreaterThan(step('boss-gone'))
    expect(manifest.stand.step).toBeLessThan(step('finish-walk'))
    expect(manifest.turn.step).toBe(step('page-turn'))
    expect((manifest.stand.step - manifest.from.step) / stepHz).toBeLessThanOrEqual(config.live.boss.maxSeconds)
  })

  it('names files the table names, in pieces the host takes', () => {
    for (const f of manifest.files as { file: string; parts: string[]; bytes: number; width: number; fps: number }[]) {
      const row = BOSS_VIDEO.files.find((x) => x.file === f.file)!
      expect([f.width, f.fps]).toEqual([row.width, row.fps])
      expect(f.bytes / f.parts.length).toBeLessThanOrEqual(config.host.maxFileMb * 1048576)
    }
  })
})

describe('step 4 with the fight as a video, the video standing for the press', () => {
  const keen = live('stand', 'keen')

  it('plays from the tick to the hand-back as the film, the skip link offered all the way, then waits for the press', () => {
    expect(keen.done).toBe(true)
    expect(keen.unoffered).toBe(0)
    expect(keen.standSteps).toBeGreaterThan(0)
    expect(keen.named).toBe('Submit')
    const play = manifest.stand.step - manifest.from.step
    const run = manifest.turn.step - manifest.stand.step
    expect(Math.abs(keen.filmSteps - (play + run))).toBeLessThanOrEqual(4)
  })

  it('sounds the film: its events in its order, between the tick and the page turn', () => {
    const a = keen.names.indexOf('video-in')
    expect(keen.names[a - 1]).toBe('checkbox')
    expect(keen.names.slice(a + 1).filter((n) => n !== 'page-turn')).toEqual(manifest.events.map((e) => e.name))
    expect(keen.names.filter((n) => n === 'page-turn')).toHaveLength(1)
    expect(keen.names).not.toContain('video-out')
  })

  it('lands on the hand-back when the skip link is pressed, and the press is still the visitor\'s', () => {
    const skipped = live('stand', 'keen', 6)
    expect(skipped.done).toBe(true)
    expect(skipped.standSteps).toBeGreaterThan(0)
    expect(skipped.names).not.toContain('boss-gone')
    expect(skipped.steps).toBeLessThan(keen.steps)
  })

  it('presses for a visitor who never does', () => {
    const idle = live('stand', 'ticker')
    expect(idle.done).toBe(true)
    expect(idle.standSteps).toBeGreaterThanOrEqual(LAST.alone * stepHz - 2)
    expect(idle.standSteps).toBeLessThanOrEqual(LAST.alone * stepHz + 2)
  })
})

describe('the wait at the hand-back', () => {
  // A player that plays as fast as the page steps and stands when told; the seconds it has stood are the test's to say, as the wall's clock is the player's.
  const fake = (): VideoPlayer & { t: number; wall: number; state: 'idle' | 'playing' | 'standing' } => {
    const p = {
      t: 0, wall: 0, state: 'idle' as 'idle' | 'playing' | 'standing',
      ready: () => true, enter: () => { p.state = 'playing' }, clock: () => p.t, over: () => false, gone: () => true, leave: () => undefined,
      standing: () => p.state === 'standing', stand: () => { p.state = 'standing' }, go: () => { p.state = 'playing' }, beat: () => undefined,
      stood: () => (p.state === 'standing' ? p.wall : 0)
    }
    return p
  }
  const toStand = (): { stage: Stage; p: ReturnType<typeof fake> } => {
    const p = fake()
    bridge.player = p
    const stage = new Stage({ mode: 'live', flow: liveFlow().slice(STEP4), pages: withFilm, driver: new Ticker(), seed: config.seed })
    while (p.state !== 'standing' && stage.step < LIMIT) {
      stage.advance(1)
      if (p.state === 'playing') p.t += 1 / stepHz
    }
    return { stage, p }
  }

  it('goes on by itself after 6 s of the wall, however little the page has stepped', () => {
    const { stage, p } = toStand()
    expect(p.state).toBe('standing')
    p.wall = LAST.alone - 0.1
    stage.advance(1)
    expect(p.state).toBe('standing')
    expect(bridge.went).toBe(null)
    p.wall = LAST.alone
    stage.advance(1)
    expect(p.state).toBe('playing')
    expect(bridge.went).toBe('alone')
  })

  it('does not go on before 6 s of the wall, however much the page has stepped', () => {
    const { stage, p } = toStand()
    p.wall = LAST.alone - 0.1
    stage.advance(Math.round(5 * LAST.alone * stepHz))
    expect(p.state).toBe('standing')
    expect(bridge.went).toBe(null)
    expect(stage.page.button?.()?.name).toBe(words('copy:step4.submit'))
  })

  it('goes on within one picture after 6 s on a machine that draws 60 pictures a second', () => {
    const { stage, p } = toStand()
    const count = standClock()
    const hz = 60
    count.start(0, false)
    let k = 0
    while (p.state === 'standing' && k < 20 * hz) {
      k++
      p.wall = count.seconds((k * 1000) / hz)
      stage.advance(stepHz / hz)
    }
    expect(bridge.went).toBe('alone')
    expect(k / hz).toBeGreaterThanOrEqual(LAST.alone)
    expect(k / hz - LAST.alone).toBeLessThanOrEqual(1 / hz + 1e-9)
  })
})

describe('the count of the seconds a video has stood', () => {
  it('counts the wall while the page is seen, stands still while it is hidden and goes on from where it stood', () => {
    const c = standClock()
    c.start(10000, false)
    expect(c.seconds(14000)).toBeCloseTo(4, 9)
    c.hide(14000)
    expect(c.seconds(60000)).toBeCloseTo(4, 9)
    c.show(60000)
    expect(c.seconds(60000)).toBeCloseTo(4, 9)
    expect(c.seconds(61900)).toBeLessThan(LAST.alone)
    expect(c.seconds(62000)).toBeCloseTo(LAST.alone, 9)
  })

  it('counts nothing for a video that comes to its stand while the page is hidden, until the page is seen', () => {
    const c = standClock()
    c.hide(500)
    c.start(1000, true)
    expect(c.seconds(90000)).toBe(0)
    c.show(90000)
    expect(c.seconds(93000)).toBeCloseTo(3, 9)
    c.start(100000, false)
    expect(c.seconds(101000)).toBeCloseTo(1, 9)
  })
})

describe('the join in of the boss video', () => {
  // A visitor who rests on a place of the tick row and then presses there.
  class Clicker implements Driver {
    readonly name = 'bot' as const
    constructor(private x: number, private y: number) {}
    input(v: DriverView): Pointer {
      return { x: this.x, y: this.y, down: v.pageTime >= 1.5 && v.pageTime < 1.6 }
    }
  }
  const row = makeLayout().checkRow
  const gapAt = (x: number, y: number): { gap: number; start: number; steps: number } => {
    const stage = new Stage({ mode: 'live', flow: liveFlow().slice(STEP4), pages: withFilm, driver: new Clicker(x, y), seed: config.seed })
    const to = states.from.cursor
    let was = stage.cursor.pose()
    let start = -1
    let ticked = -1
    while (!stage.events.some((e) => e.name === 'video-in') && stage.step < 20 * stepHz) {
      was = stage.cursor.pose()
      stage.advance(1)
      if (ticked < 0 && stage.events.some((e) => e.name === 'checkbox')) {
        ticked = stage.step
        start = Math.hypot(was.x - to.x, was.y - to.y)
      }
    }
    return { gap: Math.hypot(was.x - to.x, was.y - to.y), start, steps: stage.step - ticked }
  }

  it('brings the arrow onto the film\'s arrow before the video is faded in, from either end of the tick row', () => {
    const left = gapAt(row.x + 2, row.y + row.h / 2)
    const right = gapAt(row.x + row.w - 2, row.y + row.h / 2)
    console.log(`join in, the arrow: tick row ${row.x},${row.y} ${row.w}x${row.h}; left end ${left.start.toFixed(2)} px away at the tick, ${left.gap.toFixed(3)} px at the fade's start, ${left.steps} steps later; right end ${right.start.toFixed(2)} px, ${right.gap.toFixed(3)} px, ${right.steps} steps`)
    expect(left.gap).toBeLessThan(2)
    expect(right.gap).toBeLessThan(2)
    expect(right.start).toBeGreaterThan(20)
    expect(left.steps).toBeLessThanOrEqual(Math.round(BOSS_PLAY.ease * stepHz) + 2)
  })
})

describe('step 4 with the fight as a video, handed back to the page', () => {
  it('gives the page to the visitor on the frame of the hand-back, and the visitor presses the button', () => {
    const keen = live('live', 'keen')
    expect(keen.done).toBe(true)
    expect(keen.unoffered).toBe(0)
    expect(keen.names).toContain('video-out')
    const out = keen.names.indexOf('video-out')
    expect(keen.names.slice(out)).toContain('button-press')
    expect(Math.abs(keen.filmSteps - (manifest.stand.step - manifest.from.step))).toBeLessThanOrEqual(4)
  })
})

describe('the lens of the finish where no film frame is set', () => {
  afterEach(() => setLiveMarks(false))

  it('is the film\'s, as the film played in the browser has it, and the live site\'s only for a still that asks by its own word', () => {
    expect(liveMarksNow()).toBe(false)
    const eye = (word: boolean): number[] => {
      const stage = new Stage({ mode: 'film', flow: filmFlow(BOSS_VIDEO.unit), pages, driver: new ScriptDriver(), film: filmOptions(BOSS_VIDEO.unit) })
      while (!stage.events.some((e) => e.name === 'finish-arms') && stage.time < 200) stage.advance(per)
      for (let n = 0; n < 10; n++) stage.advance(per)
      setLiveMarks(word)
      const at = [...(stage.frameAt(stage.time).view?.eye ?? [])]
      setLiveMarks(false)
      return at
    }
    const film = eye(false)
    const live = eye(true)
    expect(film.length).toBe(3)
    expect(Math.hypot(live[0]! - film[0]!, live[1]! - film[1]!, live[2]! - film[2]!)).toBeGreaterThan(100)
    expect(eye(false)).toEqual(film)
  })

  it('has its word from the still tool alone, off unless asked', () => {
    const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(path.join(dir, d.name)) : [path.join(dir, d.name)]))
    const sets = files('src').filter((f) => /\.ts$/.test(f) && fs.readFileSync(f, 'utf8').includes('setLiveMarks(')).sort()
    expect(sets).toEqual(['src/app.ts'])
    const gives = files('tools').filter((f) => /\.mjs$/.test(f) && /marks: (a\.marks|'live')/.test(fs.readFileSync(f, 'utf8'))).sort()
    expect(gives).toEqual(['tools/still.mjs'])
    expect(fs.readFileSync('tools/still.mjs', 'utf8')).toContain("marks: a.marks === 'live' ? 'live' : null")
    expect(fs.readFileSync('src/app.ts', 'utf8')).toContain("setLiveMarks(spec.marks === 'live')")
  })
})
