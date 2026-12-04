// scratch, unread, imported by nothing. Would replace tests/b-pinball-hits.test.ts (md5 0cbf5c98425ca8ac371c527057854f75 on wip/b_pinball_builder 6ba62627). Below this line: my machine's copy, md5 265eb63978cf52a4aab66ce5c3675720.
import { describe, expect, it } from 'vitest'
import * as film from '../src/config'
import { config } from '../src/config'
import { cueOfEvent } from '../src/audio/cues'
import { pages } from '../src/pages'
import { attend, BALL_KIND, DOOR, HEARD, THROWN } from '../src/pages/step3/hits'
import { DRAWN, partAt } from '../src/pages/step3/drawn'
import { alike, SEEN } from '../src/pages/step3/seen'
import { seenAt } from '../src/pages/step3/show'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { BALL, R, table } from '../src/table/layout'
import { TAP } from '../src/table/physics'
import type { CameraPose, Shape } from '../src/stage/types'

const FPS = 60
const FRAMES = Math.round((config.film.units.find((u) => u.id === 'pinball')?.seconds ?? 0) * FPS)
const MANY = 200
const BALLS = 6
const KINDS = ['wall', 'guide', 'rubber', 'post', 'bumper', 'building', 'sling', 'bat', BALL_KIND, DOOR.kind]
const MET = ['wall', 'guide', 'post', 'building', 'bat', BALL_KIND]
const mine = (name: string): boolean => name.startsWith(`${HEARD.word}:`)
const sight = (name: string): boolean => name.startsWith(`${SEEN.word}:`)
const FEW = 10
const PER = 4
const CLEAR = 'ball.clear'
const STEEL = 'ball.steel.'

const run = (on: boolean, kept = false): { records: string[]; hits: { name: string; step: number }[]; knocks: { name: string; step: number }[]; others: { name: string; step: number }[]; shots: { view: CameraPose | null; balls: Shape[] }[] } => {
  const was = HEARD.on
  HEARD.on = on
  if (kept) TAP.on = () => {}
  const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const records: string[] = []
  const shots: { view: CameraPose | null; balls: Shape[] }[] = []
  let said = 0
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FPS
    const frame = stage.frameAt(t)
    const view = stage.page.camera?.('film', stage.pageTimeAt(t))
    const events = stage.events.slice(said).filter((e) => !mine(e.name) && !sight(e.name))
    said = stage.events.length
    shots.push({ view: view ?? null, balls: frame.list.filter((s) => s.id.startsWith('ball')) })
    records.push(JSON.stringify([frame.list.filter((s) => s.id.startsWith('ball')), frame.cursor, view, events.map((e) => [e.name, e.step, e.x, e.y])]))
  }
  HEARD.on = was
  attend(false)
  if (kept) {
    TAP.on = null
    TAP.kicks.length = 0
  }
  const told = (pick: (name: string) => boolean): { name: string; step: number }[] => stage.events.filter((e) => pick(e.name)).map((e) => ({ name: e.name, step: e.step }))
  return { records, hits: told(mine), knocks: told(sight), others: told((name) => !mine(name) && !sight(name)), shots }
}

describe('the film\'s page sends an event for each hit of a ball that has no sound of its own', () => {
  const plain = run(false)
  const heard = run(true)
  const beside = run(true, true)

  it('is off where the film gives no switch, and then the page sends none', () => {
    if ((film as { PINBALL_HITS?: boolean }).PINBALL_HITS === true) return
    expect(HEARD.on).toBe(false)
    expect(plain.hits.length).toBe(0)
    expect(plain.knocks.length).toBe(0)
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

  it('sends a knock the eye reads and the hits lack as an event of its own sort, named like a hit with the step of its throw', () => {
    expect(heard.knocks.length).toBeGreaterThan(FEW)
    expect(heard.knocks.length).toBeLessThan(heard.hits.length)
    for (const k of heard.knocks) {
      const [word, kind, , ball, speed, step] = k.name.split(':')
      expect(word).toBe(SEEN.word)
      expect(KINDS).toContain(kind)
      expect(Number(ball)).toBeGreaterThanOrEqual(0)
      expect(Number(ball)).toBeLessThan(BALLS)
      expect(Number(speed)).toBeGreaterThan(0)
      expect(k.step - Number(step)).toBe(SEEN.wait)
      expect(cueOfEvent(k.name)).toBeUndefined()
    }
    expect(heard.knocks.some((k) => k.name.split(':')[1] === BALL_KIND)).toBe(true)
    expect(SEEN.wait).toBe(Math.max(SEEN.pair, SEEN.thing))
  })

  it('sends no knock of a ball that is outside the film\'s picture at its throw', () => {
    for (const k of heard.knocks) {
      const [, , , ball, , step] = k.name.split(':')
      const at = Math.floor((Number(step) + 1) / PER)
      const inside = [at, at + 1].some((f) => {
        const shot = heard.shots[f]
        const b = shot?.balls.find((s) => s.id === (ball === '0' ? CLEAR : STEEL + ball))
        return shot?.view && b ? seenAt(shot.view, b.x + b.w / 2, b.y + b.h / 2, ((b.z0 ?? 0) + (b.z1 ?? b.z0 ?? 0)) / 2)[1] > 0 : false
      })
      expect(inside, k.name).toBe(true)
    }
  })

  it('names one knock for the drawn trestle the run has no body for, where the clear ball is thrown beside its leg', () => {
    const bodies = new Set([...table.segs.map((s) => s.id), ...table.posts.map((p) => p.id), ...table.bumpers.map((b) => b.id), ...table.models.map((m) => m.id), ...table.flippers.map((f) => f.id)])
    for (const p of DRAWN.list) expect(bodies.has(p.id), p.id).toBe(false)
    const told = heard.knocks.filter((k) => DRAWN.list.some((p) => p.id === k.name.split(':')[2]))
    expect(told.length).toBe(DRAWN.list.length)
    for (const k of told) {
      const [, kind, id, ball, , step] = k.name.split(':')
      const part = DRAWN.list.findIndex((p) => p.id === id)
      expect(kind).toBe(DRAWN.list[part]!.kind)
      expect(Number(ball)).toBe(DRAWN.ball)
      const shot = heard.shots[Math.floor((Number(step) + 1) / PER)]!
      const b = shot.balls.find((s) => s.id === CLEAR)!
      const at = partAt(DRAWN.ball, (b.x + b.w / 2) / BALL, (b.y + b.h / 2) / BALL, R)
      expect(at.part).toBe(part)
      expect(at.gap).toBeLessThanOrEqual(DRAWN.near)
    }
    expect(partAt(DRAWN.ball + 1, DRAWN.list[0]!.at[0]![0]!, DRAWN.list[0]!.at[0]![1]!, R).part).toBe(-1)
  })

  it('reads each throw once where a reader set before the page leaves the list of throws as it is', () => {
    expect(beside.knocks).toEqual(heard.knocks)
    expect(beside.hits).toEqual(heard.hits)
    expect(beside.others).toEqual(heard.others)
  })

  it('doubles no hit: no hit of the same ball on the same thing within the steps before or after the throw, and no second knock of them', () => {
    for (const k of heard.knocks) {
      const [, kind, id, ball, , step] = k.name.split(':')
      const span = kind === BALL_KIND ? SEEN.pair : SEEN.thing
      const same = (name: string): boolean => name.split(':')[3] === ball && alike(name.split(':')[2]!, id!)
      expect(heard.hits.filter((h) => same(h.name) && Math.abs(h.step - Number(step)) <= span), k.name).toEqual([])
      expect(heard.knocks.filter((o) => o !== k && same(o.name) && Math.abs(Number(o.name.split(':')[5]) - Number(step)) <= span), k.name).toEqual([])
    }
  })
}, 240000)
