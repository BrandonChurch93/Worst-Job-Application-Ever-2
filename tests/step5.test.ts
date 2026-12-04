import { describe, expect, it } from 'vitest'
import { config, filmSeconds, stepHz } from '../src/config'
import { LINE_LATE, lineLateOf, VOICE_FADE_SECONDS } from '../src/audio/cues'
import { copy } from '../src/copy'
import { pages } from '../src/pages'
import { clock, makePage, secondsOf, spun } from '../src/pages/step5'
import { AT, FILM, SAID, holdAfterPress } from '../src/pages/step5/timeline'
import { layoutProblems, typeRegister, walk } from '../src/shell/layout'
import { hasWords, words } from '../src/shell/words'
import { filmFlow, filmOptions, runBot, ScriptDriver, Stage, type Driver, type DriverView, type Pointer, type Shape } from '../src/stage/stage'

const hz = stepHz
const tolerance = config.film.beatToleranceSeconds
const beats = config.film.beats.filter((b) => b.unit === 'decision')
const unitSeconds = config.film.units.find((u) => u.id === 'decision')!.seconds
const turned = FILM.leave + 0.25
const film = (): Stage => new Stage({ mode: 'film', flow: filmFlow('decision'), pages, driver: new ScriptDriver(), film: filmOptions('decision') })
const live = (driver: Driver, seed = config.seed): Stage => new Stage({ mode: 'live', flow: [{ page: 'step5' }, { page: 'marketing', variant: 'rejected' }], pages, driver, seed })
const still = (x: number, y: number): Driver => ({ name: 'bot', input: (): Pointer => ({ x, y, down: false }) })
const state = (s: Stage): string => JSON.stringify({ page: s.page.save(), cursor: s.cursor.save(), id: s.page.id, step: s.step })
const draw = (s: Stage): Shape[] => {
  const list: Shape[] = []
  s.page.draw(list)
  return list
}
const runUntilTurned = (s: Stage, maxSeconds: number): number => {
  let n = 0
  while (s.page.id === 'step5' && n < maxSeconds * hz) {
    s.advance(1)
    n++
  }
  return n / hz
}

describe('step 5, the layout', () => {
  it('is a whole page of its own, with no stub left', () => {
    const page = makePage()
    expect(page.id).toBe('step5')
    expect(page.unit).toBe('decision')
    expect(page.gags.map((g) => g.id)).toEqual(beats.map((b) => b.id))
    expect(page.gags.map((g) => g.event)).toEqual(beats.map((b) => b.event))
  })

  it('has no layout problems', () => {
    const page = makePage()
    expect(layoutProblems(page.layout, { width: page.width, height: page.height })).toEqual([])
  })

  it('names every state a node waits for, and the page reaches every one of them', () => {
    const page = makePage()
    const wanted = new Set<string>()
    walk(page.layout, (n) => {
      for (const st of n.states ?? []) wanted.add(st)
    })
    const seen = new Set<string>()
    const s = film()
    for (let i = 0; i < turned * hz; i += 6) {
      s.advance(6)
      if (s.page.id === 'step5') for (const st of s.page.states()) seen.add(st)
    }
    const shared = live({ name: 'bot', input: (v: DriverView): Pointer => {
      const link = v.page.layout.children!.find((n) => n.id === 'share')!.box
      return { x: link[0]! + link[2]! / 2, y: link[1]! + link[3]! / 2, down: v.pageTime > 7.5 && v.pageTime < 7.7 }
    } })
    shared.advance(8 * hz)
    for (const st of shared.page.states()) seen.add(st)
    expect([...wanted].filter((w) => !seen.has(w))).toEqual([])
    expect(seen.has('rest')).toBe(true)
  })

  it('keeps every drawn part on the page and every run of type readable, in every state', () => {
    const s = film()
    for (let i = 0; i < turned * hz; i += 12) {
      s.advance(12)
      if (s.page.id !== 'step5') break
      const list = draw(s)
      const ids = new Set<string>()
      for (const shape of list) {
        expect(ids.has(shape.id), shape.id).toBe(false)
        ids.add(shape.id)
        for (const k of ['x', 'y', 'w', 'h', 'z0', 'z1'] as const) expect(Number.isFinite(shape[k]), `${shape.id}.${k}`).toBe(true)
        if (shape.kind === 'text') expect(shape.type!.px).toBeGreaterThanOrEqual(config.layout.minTextPx)
      }
    }
  })

  it('draws the page at rest exactly where the layout puts it', () => {
    const s = film()
    s.advance(Math.round(7.2 * hz))
    const list = draw(s)
    const planned = new Map<string, number[]>()
    walk(s.page.layout, (n) => planned.set(n.id, n.box))
    let checked = 0
    for (const shape of list) {
      const box = planned.get(shape.id)
      if (!box || shape.rot) continue
      expect([shape.x, shape.y, shape.w, shape.h].map((v) => Number(v.toFixed(3))), shape.id).toEqual(box.map((v) => Number(v.toFixed(3))))
      checked++
    }
    expect(checked).toBeGreaterThan(30)
    for (const id of ['letter', 'metrics', 'stamp-block', 'stamp-grip', 'accept-cap', 'letter-stamp', 'share-link']) expect(list.some((x) => x.id === id), id).toBe(true)
    expect(list.some((x) => x.id === 'wait-panel')).toBe(false)
  })
})

describe('step 5, the words', () => {
  it('resolves every word it shows to a key', () => {
    const page = makePage()
    for (const r of typeRegister(page.layout)) {
      expect(hasWords(r.key), r.key).toBe(true)
      expect(/^(copy:|runtime:|data:|applicant\.)/.test(r.key), r.key).toBe(true)
    }
    const s = film()
    for (let i = 0; i < turned * hz; i += 24) {
      s.advance(24)
      if (s.page.id !== 'step5') break
      for (const shape of draw(s)) {
        if (shape.kind !== 'text') continue
        expect(hasWords(shape.words!), shape.id).toBe(true)
        if (shape.words!.startsWith('runtime:')) expect(typeof shape.text, shape.id).toBe('string')
        else expect(shape.text, shape.id).toBeUndefined()
      }
    }
  })

  it('uses all of the copy of step 5 but the closing, which is the last page footer', () => {
    const page = makePage()
    const used = new Set(typeRegister(page.layout).map((r) => r.key))
    const all: string[] = []
    const collect = (v: unknown, path: string): void => {
      if (typeof v === 'string') all.push(path)
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) collect(x, `${path}.${k}`)
    }
    collect(copy.step5, 'copy:step5')
    const made: Record<string, string> = { 'copy:step5.shareText': 'runtime:step5.shareText' }
    const missing = all.filter((k) => !used.has(k) && !(made[k] && used.has(made[k]!)) && k !== 'copy:step5.closing')
    expect(missing).toEqual([])
    expect(used.has('copy:transitions.step5')).toBe(true)
  })

  it('makes its numbers from the values in the copy', () => {
    expect(spun(words('copy:step5.wait.value'), 0)).toBe(words('copy:step5.wait.value'))
    expect(spun(words('copy:step5.wait.value'), 1)).toBe(words('copy:step5.wait.value').replace(/\d/g, '0'))
    expect(clock(secondsOf(words('copy:step5.metrics.averageTimeValue')))).toBe(words('copy:step5.metrics.averageTimeValue'))
    expect(clock(secondsOf(words('copy:step5.metrics.targetTimeValue')))).toBe(words('copy:step5.metrics.targetTimeValue'))
    expect(clock(7 * 3600)).toBe('99:59')
    expect(clock(-3)).toBe('00:00')
    const s = film()
    s.advance(Math.round(7.2 * hz))
    const list = draw(s)
    const text = (id: string): string | undefined => list.find((x) => x.id === id)?.text
    expect(text('metrics-your-value')).toBe(clock(filmSeconds()))
    expect(list.find((x) => x.id === 'metrics-average-value')?.words).toBe('copy:step5.metrics.averageTimeValue')
    expect(list.find((x) => x.id === 'metrics-target-value')?.words).toBe('copy:step5.metrics.targetTimeValue')
  })
})

describe('step 5, the film', () => {
  it('reports the event of every beat inside its beat', () => {
    const s = film()
    s.advance(Math.round(unitSeconds * hz))
    for (const b of beats) {
      const hits = s.events.filter((e) => e.name === b.event).map((e) => e.step / hz)
      expect(hits.length, b.id).toBeGreaterThan(0)
      for (const t of hits) {
        expect(t, `${b.id} ${b.event}`).toBeGreaterThanOrEqual(b.from - tolerance)
        expect(t, `${b.id} ${b.event}`).toBeLessThanOrEqual(b.to + tolerance)
      }
    }
  })

  it('plays the beats in the order the film tells them', () => {
    const s = film()
    s.advance(Math.round(unitSeconds * hz))
    const order = s.events.filter((e) => e.name !== 'step').map((e) => e.name)
    expect(order).toEqual(['hold-music', 'letter-drop', 'paper-slide', 'metrics-card', 'stamp', 'flatten', 'count-run', 'peel-up', 'button-press', 'page-turn'])
    const stamp = s.events.find((e) => e.name === 'stamp')!
    expect(stamp.hitsCursor).toBe(true)
    expect(s.pagesVisited).toEqual(['step5', 'marketing'])
    expect(s.page.id).toBe('marketing')
  })

  it('flattens the cursor under the stamp, shows it flat at the key moment and whole again before the button', () => {
    const s = film()
    const key = config.keys.find((k) => k.id === 'decision')!
    const b = beats.find((x) => x.id === key.beat)!
    const at = b.from + (b.to - b.from) * key.at
    s.advance(Math.round(at * hz))
    expect(s.cursor.pose().damage).toEqual(['flattened'])
    const press = FILM.press
    s.advance(Math.round((press - at) * hz) - 1)
    expect(s.cursor.damaged).toBe(false)
    const cap = draw(s).find((x) => x.id === 'accept-cap')!
    expect(s.cursor.x).toBeGreaterThan(cap.x)
    expect(s.cursor.x).toBeLessThan(cap.x + cap.w)
    expect(s.cursor.y).toBeGreaterThan(cap.y)
    expect(s.cursor.y).toBeLessThan(cap.y + cap.h)
  })

  it('lets the film cursor walk to the letter by itself, and holds it only while the stamp is over it or carries it', () => {
    const s = film()
    let first = -1
    let last = -1
    for (let i = 0; i < turned * hz; i++) {
      s.advance(1)
      if (s.cursor.taken) {
        if (first < 0) first = s.step
        last = s.step
      }
    }
    expect(first / hz).toBeGreaterThanOrEqual(AT.decide + AT.loom)
    expect(last / hz).toBeLessThanOrEqual(AT.decide + AT.fling[1] + 0.02)
    expect((last - first) / hz).toBeLessThan(config.live.controlTakenMaxSeconds)
  })

  it('never gives the cursor arms and never changes its size', () => {
    const s = film()
    for (let i = 0; i < unitSeconds * hz; i += 8) {
      s.advance(8)
      const pose = s.cursor.pose()
      expect(pose.arms).toBe(false)
      expect(pose.scale).toBe(1)
    }
  })

  it('is a pure function of time in its script', () => {
    const a = makePage()
    const b = makePage()
    for (let t = 0; t <= unitSeconds; t += 0.37) expect(a.script(t)).toEqual(b.script(t))
    expect(a.script(3.3)).toEqual(a.script(3.3))
  })
})

describe('step 5, the live site', () => {
  it('ends by itself with a pointer that never moves', () => {
    for (const at of [[960, 540], [40, 40], [700, 640]] as const) {
      const s = live(still(at[0], at[1]))
      const took = runUntilTurned(s, 60)
      expect(s.page.id, `${at}`).toBe('marketing')
      expect(took).toBeLessThan(2 + 4 + config.live.skipLinkAfterSeconds + 3)
      expect(s.events.filter((e) => e.name === 'button-press').length).toBe(1)
      expect(s.longestIgnored.pointer).toBeLessThanOrEqual(config.live.controlTakenMaxSeconds)
      expect(s.gagsReached).toEqual(expect.arrayContaining(beats.map((b) => b.id)))
      expect(s.events.find((e) => e.name === 'stamp')!.hitsCursor, `${at}`).toBe(true)
      expect(s.events.filter((e) => e.name === 'flatten').length).toBe(1)
      expect(s.events.filter((e) => e.name === 'peel-up').length).toBe(1)
    }
  })

  it('ends by itself with a pointer that does the wrong thing', () => {
    const wrong: Driver = { name: 'bot', input: (v: DriverView): Pointer => ({ x: 300 + 500 * Math.abs(Math.sin(v.step / 97)), y: 420 + 300 * Math.abs(Math.cos(v.step / 61)), down: Math.floor(v.step / 30) % 2 === 0 }) }
    const s = live(wrong)
    runUntilTurned(s, 60)
    expect(s.page.id).toBe('marketing')
    expect(s.events.filter((e) => e.name === 'stamp').length).toBe(1)
    expect(s.events.find((e) => e.name === 'stamp')!.hitsCursor).toBe(true)
    expect(s.longestIgnored.pointer).toBeLessThanOrEqual(config.live.controlTakenMaxSeconds)
  })

  it('waits for the press of the button and takes it as soon as the button is up', () => {
    const page = makePage()
    const cap = page.layout.children!.find((n) => n.id === 'accept')!.children![0]!.box
    const keen: Driver = { name: 'bot', input: (v: DriverView): Pointer => ({ x: cap[0]! + cap[2]! / 2, y: cap[1]! + cap[3]! / 2, down: Math.floor(v.step / 24) % 2 === 0 }) }
    const s = live(keen)
    const took = runUntilTurned(s, 60)
    const press = s.events.find((e) => e.name === 'button-press')!
    expect(press.step / hz).toBeGreaterThanOrEqual(7)
    expect(press.step / hz).toBeLessThan(7.3)
    // Was: turned inside 8.5 s. The narrator's line on the stamp is being said at that press (its first phrase), so by the ruling of change 002 the page holds until that phrase has ended and the gap, then turns.
    const hit = s.events.find((e) => e.name === 'stamp')!.step / hz
    const due = hit + SAID[1] + config.audio.lineGapSeconds
    expect(holdAfterPress(press.step / hz - hit)).toBeCloseTo(due - press.step / hz, 2)
    // Without pauses that phrase ends 0.15 s after the button is up, so the hold is the least there is (AT.hold) when the phrase's end and the gap come sooner.
    // On the live site the line begins lineLateOf after the hit (src/audio/cues.ts), and the phrase ends that much later.
    const turns = Math.max(due + lineLateOf('decision.letter.0', 'live'), press.step / hz + AT.hold)
    expect(took).toBeGreaterThanOrEqual(turns)
    expect(took).toBeLessThan(turns + 0.6)
    expect(s.events.find((e) => e.name === 'page-turn')!.step / hz).toBeGreaterThanOrEqual(turns - 0.01)
    expect(s.events.find((e) => e.name === 'page-turn')!.step / hz).toBeLessThan(turns + 0.05)
    expect(s.longestIgnored.pointer).toBeLessThanOrEqual(config.live.controlTakenMaxSeconds)
    // While the page holds, the button is down and control is not taken. Was: the same press, looked at 1 s later. Without pauses the first phrase ends 0.15 s after the button is up, so the press is made as the fourth phrase starts (a hold of 1.55 s) and looked at 1 s later.
    // The fourth phrase starts lineLateOf later on the live site, with the voice.
    const late = hit + lineLateOf('decision.letter.0', 'live') + SAID[3] + 0.02
    const held = live({ name: 'bot', input: (v: DriverView): Pointer => ({ x: cap[0]! + cap[2]! / 2, y: cap[1]! + cap[3]! / 2, down: v.pageTime >= late && Math.floor(v.step / 24) % 2 === 0 }) })
    while (!held.events.some((e) => e.name === 'button-press') && held.step < 20 * hz) held.advance(1)
    expect(held.step / hz).toBeLessThan(late + 0.25)
    expect(holdAfterPress(held.step / hz - hit)).toBeGreaterThan(1.2)
    held.advance(Math.round(1 * hz))
    expect(held.page.id).toBe('step5')
    expect(held.page.gag!()).toBe('decision.reset')
    expect(held.page.done()).toBe(false)
    expect(held.page.ignoring!()).toBe(false)
    expect(held.cursor.taken).toBe(false)
    expect(s.events.find((e) => e.name === 'stamp')!.hitsCursor).toBe(true)
  })

  it('turns as before when the button is pressed after the narrator\'s line has ended', () => {
    const page = makePage()
    const cap = page.layout.children!.find((n) => n.id === 'accept')!.children![0]!.box
    const from = AT.decide + AT.slam[1] + SAID[5] + 0.5
    const patient: Driver = { name: 'bot', input: (v: DriverView): Pointer => ({ x: cap[0]! + cap[2]! / 2, y: cap[1]! + cap[3]! / 2, down: v.pageTime >= from && Math.floor(v.step / 24) % 2 === 0 }) }
    const s = live(patient)
    runUntilTurned(s, 60)
    const press = s.events.find((e) => e.name === 'button-press')!
    const turn = s.events.find((e) => e.name === 'page-turn')!
    expect(press.step / hz).toBeGreaterThanOrEqual(from)
    expect(press.step / hz).toBeLessThan(from + 0.25)
    expect((turn.step - press.step) / hz).toBeGreaterThanOrEqual(AT.hold - 0.01)
    expect((turn.step - press.step) / hz).toBeLessThan(AT.hold + 0.05)
  })

  it('hands the cursor on whole, however early the button is pressed after the stamp', () => {
    const page = makePage()
    const cap = page.layout.children!.find((n) => n.id === 'accept')!.children![0]!.box
    const spot = page.script(AT.decide + AT.hang[1])
    const hasty: Driver = { name: 'bot', input: (v: DriverView): Pointer => (v.pageTime < 5.4 ? { x: spot.x, y: spot.y, down: false } : { x: cap[0]! + cap[2]! / 2, y: cap[1]! + cap[3]! / 2, down: Math.floor(v.step / 24) % 2 === 0 }) }
    const s = live(hasty)
    let longest = 0
    let run = 0
    while (s.page.id === 'step5' && !s.page.done() && s.step < 30 * hz) {
      s.advance(1)
      run = s.cursor.damaged ? run + 1 : 0
      longest = Math.max(longest, run)
    }
    expect(s.events.find((e) => e.name === 'stamp')!.hitsCursor).toBe(true)
    expect(s.events.some((e) => e.name === 'peel-up')).toBe(true)
    // Was: done inside 7.6 s. The press is under the line's first phrase, so the page now holds to that phrase's end and the gap (the ruling of change 002); the arrow is whole long before.
    expect(s.step / hz).toBeLessThan(Math.max(AT.decide + AT.slam[1] + lineLateOf('decision.letter.0', 'live') + SAID[1] + config.audio.lineGapSeconds, s.events.find((e) => e.name === 'button-press')!.step / hz + AT.hold) + 0.05)
    expect(s.cursor.damaged).toBe(false)
    expect(longest / hz).toBeLessThanOrEqual(config.cursor.damageHealSeconds)
    const skipped = live(still(spot.x, spot.y))
    skipped.advance(Math.round((AT.decide + AT.slam[1] + 0.1) * hz))
    expect(skipped.cursor.damaged).toBe(true)
    skipped.page.skip()
    while (!skipped.page.done() && skipped.step < 30 * hz) skipped.advance(1)
    expect(skipped.cursor.damaged).toBe(false)
    expect(skipped.cursor.taken).toBe(false)
  })

  it('does nothing when the button is pressed before it is there', () => {
    const page = makePage()
    const cap = page.layout.children!.find((n) => n.id === 'accept')!.children![0]!.box
    const early: Driver = { name: 'bot', input: (v: DriverView): Pointer => ({ x: cap[0]! + cap[2]! / 2, y: cap[1]! + cap[3]! / 2, down: v.pageTime < 6.5 && Math.floor(v.step / 24) % 2 === 0 }) }
    const s = live(early)
    s.advance(10 * hz)
    expect(s.page.id).toBe('step5')
    expect(s.events.some((e) => e.name === 'button-press')).toBe(false)
  })

  it('plays its ending when the step is skipped, from any gag', () => {
    for (const at of [0.5, 2.2, 3, 4.4, 6.5, 12]) {
      const s = live(still(600, 600))
      s.advance(Math.round(at * hz))
      s.page.skip()
      const took = runUntilTurned(s, 5)
      expect(s.page.id, `${at}`).toBe('marketing')
      expect(took).toBeLessThan(1.5)
      expect(s.events.filter((e) => e.name === 'button-press').length).toBe(1)
      expect(s.cursor.taken).toBe(false)
    }
  })

  it('rejects every visitor: the letter and its stamp are there before the page can end', () => {
    const s = live(still(1400, 900))
    while (!s.page.done() && s.step < 60 * hz) s.advance(1)
    const ids = new Set(draw(s).map((x) => x.id))
    for (const id of ['letter', 'letter-title', 'letter-body', 'letter-closing', 'letter-stamp', 'metrics', 'accept-cap']) expect(ids.has(id), id).toBe(true)
  })

  it('hints at what a capable visitor would do, and offers no way out of the stamp', () => {
    const s = live(still(960, 900))
    s.advance(Math.round(3 * hz))
    const hint = s.page.hint()!
    expect(hint.dodge).toBeUndefined()
    expect(hint.down).toBe(false)
    s.advance(Math.round(5 * hz))
    let pressed = false
    for (let i = 0; i < hz; i++) {
      s.advance(1)
      if (s.page.hint()?.down) pressed = true
    }
    expect(pressed).toBe(true)
  })

  it('lets every bot finish, and the keen bot reach every gag', () => {
    const flow = [{ page: 'step5' }, { page: 'marketing', variant: 'rejected' }]
    for (const bot of config.live.bots as ('keen' | 'clumsy' | 'random' | 'skipper')[]) {
      for (let i = 0; i < config.live.botSeeds; i++) {
        const r = runBot(pages, bot, config.seed + i, flow, 90)
        expect(r.finished, `${bot} ${i}`).toBe(true)
        expect(r.ignoredPointer, `${bot} ${i}`).toBeLessThanOrEqual(config.live.controlTakenMaxSeconds)
        if (bot === 'keen') expect(r.gags).toEqual(expect.arrayContaining(beats.map((b) => b.id)))
      }
    }
  })
})

// The Builder's rulings of 29 November: on the live site the narrator's line on the stamp begins a moment after the hit (LINE_LATE of src/audio/cues.ts, the one place the number stands).
// The page counts its hold from the voice's start. The film is not changed.
describe('step 5, the line that begins after the stamp on the live site', () => {
  const KEY = 'decision.letter.0'
  const gap = config.audio.lineGapSeconds
  const frame = 1 / config.film.fps
  const at = (s: Stage, name: string): number => s.events.find((e) => e.name === name)!.step
  const capOf = (): number[] => makePage().layout.children!.find((n) => n.id === 'accept')!.children![0]!.box
  const presser = (from: number): Driver => {
    const cap = capOf()
    return { name: 'bot', input: (v: DriverView): Pointer => ({ x: cap[0]! + cap[2]! / 2, y: cap[1]! + cap[3]! / 2, down: v.pageTime >= from && Math.floor(v.step / 24) % 2 === 0 }) }
  }
  const withNumber = <T>(n: number, run: () => T): T => {
    const was = LINE_LATE[KEY]!
    LINE_LATE[KEY] = n
    try {
      return run()
    } finally {
      LINE_LATE[KEY] = was
    }
  }
  // The seconds from the end of the phrase being said at the press (by the voice's clock) to the page turn.
  const gapAfter = (sinceHit: number, turnAfterHit: number, late: number): number => {
    const said = Math.max(0, sinceHit - late)
    return turnAfterHit - late - SAID.find((x, i) => i > 0 && x > said)!
  }

  it('cannot be pressed before the voice has started: the button takes its first press long after the hit', () => {
    const s = live(presser(0))
    runUntilTurned(s, 60)
    expect((at(s, 'button-press') - at(s, 'stamp')) / hz).toBeGreaterThan(1)
    expect((at(s, 'button-press') - at(s, 'stamp')) / hz).toBeGreaterThan(LINE_LATE[KEY]!)
  })

  // The page as it stands takes no press so soon after the hit, so the hit is set by hand, in the page's saved state, to lie that long before the press. The press and the turn are the page's own.
  const pressedAfter = (sinceHit: number): { since: number; turn: number } => {
    const s = live(presser(0))
    const back = Math.round(sinceHit * hz)
    while (s.page.id === 'step5' && !s.events.some((e) => e.name === 'button-press') && s.step < 60 * hz) {
      const state = s.page.save!() as { n: number; hit: number; stamped: boolean }
      if (state.stamped) s.page.load!({ ...state, hit: state.n - back })
      s.advance(1)
    }
    const hit = (s.page.save!() as { hit: number }).hit
    const press = at(s, 'button-press')
    runUntilTurned(s, 60)
    return { since: (press - hit) / hz, turn: (at(s, 'page-turn') - hit) / hz }
  }

  for (const sinceHit of [0, 0.05, 0.09]) {
    it(`holds a press ${sinceHit.toFixed(2)} s after the hit, before the voice has started, to the end of the first phrase and the whole gap, as it holds a later press`, () => {
      const late = lineLateOf(KEY, 'live')
      expect(sinceHit).toBeLessThan(late)
      const early = pressedAfter(sinceHit)
      expect(early.since).toBeCloseTo(Math.round(sinceHit * hz) / hz, 9)
      const later = pressedAfter(late + 0.5)
      const a = gapAfter(early.since, early.turn, late)
      const b = gapAfter(later.since, later.turn, late)
      expect(a).toBeGreaterThanOrEqual(gap - 1e-9)
      expect(a).toBeLessThanOrEqual(gap + frame)
      expect(Math.abs(a - b)).toBeLessThanOrEqual(frame)
    })
  }

  it('turns one gap after the phrase the voice is in, for a press in each of its phrases', () => {
    const late = lineLateOf(KEY, 'live')
    for (let i = 0; i < 5; i++) {
      const since = late + SAID[i]! + 0.02
      if (SAID[i + 1]! - SAID[i]! - 0.02 <= VOICE_FADE_SECONDS) continue
      const got = pressedAfter(since)
      const g = gapAfter(got.since, got.turn, late)
      expect(g, `phrase ${i}`).toBeGreaterThanOrEqual(gap - 1e-9)
      expect(g, `phrase ${i}`).toBeLessThanOrEqual(gap + frame)
    }
  })

  // The call of 14bfb68b was holdAfterPress(press - hit, the voice's fade); the page turned one step after that hold.
  it('with the number at 0 turns exactly as it did before the number was there, for a press at any moment', () => {
    withNumber(0, () => {
      expect(lineLateOf(KEY, 'live')).toBe(0)
      let n = 0
      for (let from = 0; from <= 14; from += 0.25) {
        const s = live(presser(from))
        runUntilTurned(s, 60)
        const hit = at(s, 'stamp')
        const press = at(s, 'button-press')
        expect(at(s, 'page-turn') - press, `pressed from ${from} s`).toBe(Math.ceil(holdAfterPress((press - hit) / hz, VOICE_FADE_SECONDS) * hz - 1e-6) + 1)
        n++
      }
      expect(n).toBe(57)
    })
  })

  it('in the film presses and turns on the same steps whatever the number is, on FILM.press and one hold after it', () => {
    const run = (): number[] => {
      const s = film()
      s.advance(Math.round(unitSeconds * hz))
      return [at(s, 'stamp'), at(s, 'button-press'), at(s, 'page-turn')]
    }
    const as = run()
    expect(withNumber(0, run)).toEqual(as)
    expect(withNumber(1, run)).toEqual(as)
    expect(as[0]).toBe(Math.round(FILM.flat * hz))
    expect(as[1]).toBe(Math.round(FILM.press * hz))
    expect(as[2]! - as[1]!).toBe(Math.round(AT.hold * hz) + 1)
    expect(lineLateOf(KEY, 'film')).toBe(0)
  })
})

describe('step 5, save and load', () => {
  const N = Math.round(15 * hz)

  it('continues exactly after load(save()), in the film', () => {
    const a = film()
    a.advance(N)
    for (const cut of [0.3, 2.2, 2.6, 4.31, 5.2, 6.4, 9.35, 10.5, 12.2, 13.5]) {
      const b = film()
      b.advance(Math.round(cut * hz))
      const page = JSON.parse(JSON.stringify(b.page.save()))
      const cursor = b.cursor.save()
      b.page.reset({ mode: 'film', variant: '', applicant: null, seed: config.seed })
      b.page.load(page)
      b.cursor.load(cursor)
      b.advance(N - b.step)
      expect(state(b), `${cut}`).toBe(state(a))
      expect(b.events, `${cut}`).toEqual(a.events)
    }
  })

  it('gives the same frames by seeking as by playing', () => {
    const a = film()
    const b = film()
    b.seek(15)
    for (const t of [9.4, 7.2, 4.35, 2.5, 0.2, 4.35, 8.8, 13.5, 10.5, 12.2]) {
      const fresh = film()
      fresh.advance(Math.round(t * hz))
      b.seek(t)
      expect(state(b), `${t}`).toBe(state(fresh))
      expect(JSON.stringify(draw(b)), `${t}`).toBe(JSON.stringify(draw(fresh)))
      expect(JSON.stringify(b.frameAt(t)), `${t}`).toBe(JSON.stringify(a.frameAt(t)))
    }
  })

  it('continues exactly after load(save()), on the live site', () => {
    const drive = (): Driver => ({ name: 'bot', input: (v: DriverView): Pointer => ({ x: 500 + 400 * Math.sin(v.step / 131), y: 640 + 200 * Math.cos(v.step / 77), down: Math.floor(v.step / 45) % 3 === 0 }) })
    const a = live(drive())
    a.advance(30 * hz)
    for (const cut of [1, 4.4, 8, 26.3]) {
      const b = live(drive())
      b.advance(Math.round(cut * hz))
      const page = JSON.parse(JSON.stringify(b.page.save()))
      const cursor = b.cursor.save()
      b.page.reset({ mode: 'live', variant: '', applicant: null, seed: config.seed })
      b.page.load(page)
      b.cursor.load(cursor)
      b.advance(30 * hz - b.step)
      expect(state(b), `${cut}`).toBe(state(a))
    }
  })
})
