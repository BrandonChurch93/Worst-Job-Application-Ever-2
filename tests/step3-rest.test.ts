import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { REST, restOf } from '../src/pages/step3/rest'
import { filmFlow, filmOptions, ScriptDriver, Stage, type Driver, type Pointer } from '../src/stage/stage'

// TRIAL (Orders PV6 and PV7): the first screen of step 3 while it waits. The setting, the button by pointer and by key, and the film, whose hand does not press.
const PORT = { x: 1627, y: 520 }
const BUTTON = { x: 300, y: 520 }
const CORNER = { x: 10, y: 1070 }
type Hand = (t: number, taken: boolean) => Partial<Pointer> & { x: number; y: number }

const run = (hand: Hand, until = 30): { names: string[]; at: (name: string) => number; longest: number; sealed: number; offered: { before: string | null; after: string | null } } => {
  let taken = false
  const driver: Driver = { name: 'bot', input: (v) => ({ down: false, ...hand(v.pageTime, taken) }) } as Driver
  const stage = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver, seed: config.seed })
  const offered = { before: null as string | null, after: null as string | null }
  let sealed = -1
  while (stage.entryIndex === 0 && stage.time < until && sealed < 0) {
    stage.advance(1)
    if (!taken && stage.events.some((e) => e.name === 'vacuum-on')) {
      taken = true
      offered.after = stage.page.button?.()?.name ?? null
    }
    if (!taken && stage.time >= 0.8) offered.before = stage.page.button?.()?.name ?? null
    if (taken && stage.page.control !== 'pointer') sealed = stage.time
  }
  const names = stage.events.map((e) => e.name)
  return { names, at: (name) => (stage.events.find((e) => e.name === name)?.step ?? -stepHz) / stepHz, longest: stage.longestIgnored.pointer, sealed, offered }
}

describe('the rest of step 3 is a setting with three values', () => {
  it('is b, and the address may ask for was, a or b', () => {
    expect(REST.page).toBe('b')
    expect(restOf(null)).toBe('b')
    expect(restOf('?rest=was')).toBe('was')
    expect(restOf('?mode=live&rest=a')).toBe('a')
    expect(restOf('?rest=b')).toBe('b')
    expect(restOf('?rest=none')).toBe(REST.page)
  })
})

describe('the button of step 3, live', () => {
  it('is offered by name while the page waits, and the port takes a still arrow by itself with no press', () => {
    const r = run(() => CORNER)
    expect(r.offered.before).toBe('Begin assessment')
    expect(r.offered.after).toBeNull()
    expect(r.names).not.toContain('button-press')
    expect(r.at('vacuum-on')).toBeGreaterThan(4)
  })

  it('starts the port at once when pressed with the pointer', () => {
    const r = run((t) => (t >= 1 && t < 1.05 ? { ...BUTTON, down: true } : BUTTON))
    expect(r.names.filter((n) => n === 'button-press')).toHaveLength(1)
    expect(r.at('button-press')).toBeCloseTo(1, 1)
    expect(r.at('vacuum-on')).toBeCloseTo(1, 1)
  })

  it('starts the port at once with Enter and with Space, wherever the arrow stands', () => {
    for (const key of ['Enter', ' ']) {
      const r = run((t) => (t >= 1 && t < 1 + 1.5 / stepHz ? { ...CORNER, key } : CORNER))
      expect(r.names.filter((n) => n === 'button-press')).toHaveLength(1)
      expect(r.at('vacuum-on')).toBeCloseTo(1, 1)
    }
  })

  it('keeps a press made while the page still arrives', () => {
    const r = run((t) => (t >= 0.3 && t < 0.35 ? { ...BUTTON, down: true } : BUTTON))
    expect(r.names.filter((n) => n === 'button-press')).toHaveLength(1)
    expect(r.at('vacuum-on')).toBeGreaterThanOrEqual(0.69)
    expect(r.at('vacuum-on')).toBeLessThan(0.8)
  })

  it('does not count a press beside the button', () => {
    const r = run((t) => (t >= 1 && t < 1.05 ? { x: 300, y: 800, down: true } : { x: 300, y: 800 }))
    expect(r.names).not.toContain('button-press')
    expect(r.at('vacuum-on')).toBeGreaterThan(2)
  })

  it('hands the control back inside live.controlTakenMaxSeconds against a hand that pulls away all the time, pressed or not', () => {
    const saw = (press: number): Hand => {
      let p = { ...BUTTON }
      return (t, taken) => {
        if (press >= 0 && t >= press && t < press + 0.05) return { ...BUTTON, down: true }
        if (!taken) return BUTTON
        const d = Math.hypot(p.x - PORT.x, p.y - PORT.y) || 1
        const ux = (p.x - PORT.x) / d
        const uy = (p.y - PORT.y) / d
        let x = p.x + (ux * 260) / stepHz
        let y = p.y + (uy * 260) / stepHz
        if (x < 2 || x > 1918 || y < 2 || y > 1078) {
          x = PORT.x + ux * 60
          y = PORT.y + uy * 60
        }
        p = { x, y }
        return p
      }
    }
    for (const press of [-1, 1]) {
      const r = run(saw(press))
      expect(r.sealed).toBeGreaterThan(0)
      expect(r.sealed - r.at('vacuum-on')).toBeLessThan(config.live.controlTakenMaxSeconds)
      expect(r.longest).toBeLessThan(config.live.controlTakenMaxSeconds)
    }
  })
})

describe('the button of step 3, in the film', () => {
  it('is not pressed and offers no control: the arrow is taken at 0.7 s as before', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    let offered = false
    while (stage.time < 2) {
      stage.advance(1)
      if (stage.page.button?.()) offered = true
    }
    const names = stage.events.map((e) => e.name)
    expect(names).not.toContain('button-press')
    expect(offered).toBe(false)
    expect(stage.events.find((e) => e.name === 'vacuum-on')!.step / stepHz).toBeCloseTo(0.7, 1)
  })
})
