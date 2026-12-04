import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { Shape } from '../src/stage/types'
import { TAP } from '../src/table/physics'

const FPS = 60
const FRAMES = Math.round((config.film.units.find((u) => u.id === 'pinball')?.seconds ?? 0) * FPS)
const ball = (s: Shape): boolean => s.id.startsWith('ball')

const run = (): { records: string[]; events: number } => {
  const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const records: string[] = []
  let said = 0
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FPS
    const frame = stage.frameAt(t)
    const view = stage.page.camera?.('film', stage.pageTimeAt(t))
    const events = stage.events.slice(said)
    said = stage.events.length
    records.push(JSON.stringify([frame.list.filter(ball), frame.cursor, view, events.map((e) => [e.name, e.step, e.x, e.y])]))
  }
  return { records, events: said }
}

describe('the contact tap is a reader: it moves nothing', () => {
  it('leaves every frame of the scene as it is: each ball drawn, the arrow, the lens and every event, with the tap on and with it off', () => {
    expect(TAP.on).toBeNull()
    const plain = run()
    let taps = 0
    let touches = 0
    TAP.on = (t) => {
      taps++
      for (const list of t.touch) touches += list ? list.length : 0
    }
    const tapped = run()
    TAP.on = null
    TAP.kicks.length = 0
    expect(plain.records.length).toBe(FRAMES)
    expect(FRAMES).toBeGreaterThan(2000)
    expect(plain.events).toBeGreaterThan(100)
    expect(taps).toBeGreaterThan(1000)
    expect(touches).toBeGreaterThan(100)
    let differ = 0
    for (let f = 0; f < FRAMES; f++) if (plain.records[f] !== tapped.records[f]) differ++
    expect(differ).toBe(0)
    expect(tapped.events).toBe(plain.events)
  }, 240000)
})
