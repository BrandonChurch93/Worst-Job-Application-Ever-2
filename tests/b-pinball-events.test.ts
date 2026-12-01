import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import list from '../src/pages/step3/film-events.json'
import { HIT_EVENT } from '../src/pages/step3/pace'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

const per = stepHz / config.film.fps
const run = (mode: 'film' | 'live'): Stage => {
  const stage = mode === 'film' ? new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') }) : new Stage({ mode: 'live', flow: filmFlow('pinball'), pages, driver: new ScriptDriver() })
  for (let i = 0; i < list.frames && !stage.finished; i++) stage.advance(per)
  return stage
}

describe('round 2, item 1: the list of the scene\'s events', () => {
  const film = run('film')
  const hits = film.events.filter((e) => e.page === 'step3' && e.name.startsWith(`${HIT_EVENT}:`))
  const strikes = list.events.filter((e) => e.kind === 'strike')

  it('holds every strike of the film\'s run with its frame, ball, thing and place', () => {
    expect(hits.length).toBeGreaterThan(80)
    expect(strikes.length).toBe(hits.length)
    hits.forEach((e, i) => {
      const parts = e.name.split(':')
      const row = strikes[i]!
      expect(row.frame, e.name).toBe(list.first + Math.floor(e.step / per))
      expect([row.ball, row.id, row.hard], e.name).toEqual([Number(parts[1]), parts[2], Number(parts[3])])
      expect(Math.abs(row.x! - e.x) + Math.abs(row.y! - e.y), e.name).toBeLessThan(0.02)
    })
  })

  it('names each frenzy\'s start and end, each extra ball\'s launch, the firehouse and the last shot, in the order of their frames', () => {
    const count = (kind: string): number => list.events.filter((e) => e.kind === kind).length
    expect(count('frenzy-start')).toBeGreaterThanOrEqual(2)
    expect(count('frenzy-end')).toBe(count('frenzy-start'))
    expect(count('ball-launch')).toBeGreaterThanOrEqual(3)
    expect(count('ball-gone')).toBe(count('ball-launch'))
    expect(count('firehouse-take')).toBe(1)
    expect(count('firehouse-kick')).toBe(1)
    expect(count('last-shot')).toBe(1)
    for (let i = 1; i < list.events.length; i++) expect(list.events[i]!.frame).toBeGreaterThanOrEqual(list.events[i - 1]!.frame)
    for (const e of list.events) expect(e.frame >= list.first && e.frame < list.first + list.frames, e.kind).toBe(true)
  })

  it('names its strikes in the film alone', () => {
    const live = run('live')
    expect(live.events.some((e) => e.name.startsWith(`${HIT_EVENT}:`))).toBe(false)
  })
})
