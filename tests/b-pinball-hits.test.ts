import { describe, expect, it } from 'vitest'
import * as film from '../src/config'
import { config } from '../src/config'
import { cueOfEvent } from '../src/audio/cues'
import { pages } from '../src/pages'
import { attend, BALL_KIND, DOOR, HEARD, THROWN } from '../src/pages/step3/hits'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { table } from '../src/table/layout'
import { TAP } from '../src/table/physics'

const FPS = 60
const FRAMES = Math.round((config.film.units.find((u) => u.id === 'pinball')?.seconds ?? 0) * FPS)
const MANY = 200
const BALLS = 6
const KINDS = ['wall', 'guide', 'rubber', 'post', 'bumper', 'building', 'sling', 'bat', BALL_KIND, DOOR.kind]
const MET = ['wall', 'guide', 'post', 'building', 'bat', BALL_KIND]
const mine = (name: string): boolean => name.startsWith(`${HEARD.word}:`)

const run = (on: boolean): { records: string[]; hits: { name: string; step: number }[]; others: { name: string; step: number }[] } => {
  const was = HEARD.on
  HEARD.on = on
  const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const records: string[] = []
  let said = 0
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FPS
    const frame = stage.frameAt(t)
    const view = stage.page.camera?.('film', stage.pageTimeAt(t))
    const events = stage.events.slice(said).filter((e) => !mine(e.name))
    said = stage.events.length
    records.push(JSON.stringify([frame.list.filter((s) => s.id.startsWith('ball')), frame.cursor, view, events.map((e) => [e.name, e.step, e.x, e.y])]))
  }
  HEARD.on = was
  attend(false)
  return { records, hits: stage.events.filter((e) => mine(e.name)).map((e) => ({ name: e.name, step: e.step })), others: stage.events.filter((e) => !mine(e.name)).map((e) => ({ name: e.name, step: e.step })) }
}

describe('the film\'s page sends an event for each hit of a ball that has no sound of its own', () => {
  const plain = run(false)
  const heard = run(true)

  it('is off where the film gives no switch, and then the page sends none', () => {
    if ((film as { PINBALL_HITS?: boolean }).PINBALL_HITS === true) return
    expect(HEARD.on).toBe(false)
    expect(plain.hits.length).toBe(0)
    expect(TAP.on).toBeNull()
  })

  it('moves nothing: every frame\'s balls, arrow, lens and every other event are the same with it on', () => {
    expect(FRAMES).toBeGreaterThan(2000)
    let differ = 0
    for (let f = 0; f < FRAMES; f++) if (plain.records[f] !== heard.records[f]) differ++
    expect(differ).toBe(0)
    expect(heard.others).toEqual(plain.others)
  })

  it('names the kind of thing, the thing, the ball and the speed straight into it', () => {
    expect(heard.hits.length).toBeGreaterThan(MANY)
    const things = new Set([...table.segs.map((s) => s.id), ...table.posts.map((p) => p.id), ...table.bumpers.map((b) => b.id), ...table.models.map((m) => m.id), ...table.flippers.map((f) => f.id)])
    const seen = new Set<string>()
    for (const h of heard.hits) {
      const [word, kind, id, ball, speed] = h.name.split(':')
      expect(word).toBe(HEARD.word)
      expect(KINDS).toContain(kind)
      seen.add(kind!)
      expect(Number(ball)).toBeGreaterThanOrEqual(0)
      expect(Number(ball)).toBeLessThan(BALLS)
      expect(Number(speed)).toBeGreaterThanOrEqual(0)
      if (kind === BALL_KIND) expect(Number(id!.slice(id!.lastIndexOf('.') + 1))).toBeGreaterThan(Number(ball))
      else if (kind === DOOR.kind) expect(id!.endsWith(DOOR.name)).toBe(true)
      else if (kind === 'sling') expect(table.slings.some((s) => id!.startsWith(s.id))).toBe(true)
      else expect(things.has(id!), id).toBe(true)
    }
    for (const kind of MET) expect(seen.has(kind), kind).toBe(true)
  })

  it('sends none for a throw of the sim that has a sound already', () => {
    const loud = heard.others.filter((e) => THROWN[e.name] !== undefined && cueOfEvent(e.name) !== undefined)
    expect(loud.length).toBeGreaterThan(0)
    for (const h of heard.hits) expect(cueOfEvent(h.name)).toBeUndefined()
  })
}, 240000)
