import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import list from '../src/pages/step3/film-events.json'
import { chaseShape, LAUNCH, launchKick, turned } from '../src/pages/step3/launch'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { table } from '../src/table/layout'
import { CHASE, chaseFronts, chaseLevel } from '../src/table/show'

const FRAME = 1 / config.film.fps
const strike = list.events.find((e) => e.kind === 'launch')!.frame
const lane = table.lamps.filter((l) => l.id.includes('.launch.lamp.') && l.tier === 2).map((l) => l.c[1])

describe('ruling on the launch: it is seen and felt', () => {
  it('runs fronts of light up the lane from before the strike, one after another', () => {
    expect(chaseFronts(-CHASE.lead - FRAME)).toEqual([])
    expect(chaseFronts(-CHASE.lead)).toEqual([0])
    expect(chaseFronts(-CHASE.lead + FRAME)[0]!).toBeCloseTo(CHASE.speed * FRAME, 9)
    expect(chaseFronts(-CHASE.lead + CHASE.gap).length).toBe(2)
    expect(chaseFronts(CHASE.till + CHASE.reach / CHASE.speed + FRAME)).toEqual([])
    expect(CHASE.lead).toBeGreaterThanOrEqual(6 * FRAME - 1e-9)
  })
  it('lights the lamp under a front the most and none a band away, and no two neighbours alike', () => {
    const since = -CHASE.lead + 2 * FRAME
    const far = chaseFronts(since)[0]!
    expect(chaseLevel(far, since)).toBeCloseTo(CHASE.level, 9)
    expect(chaseLevel(far + CHASE.band, since)).toBe(0)
    expect(chaseLevel(-0.1, since)).toBe(0)
    expect(chaseShape(-CHASE.lead - FRAME)).toBeNull()
    expect(chaseShape(0)!.v).toEqual([0])
    const apart = (CHASE.speed * CHASE.gap) / Math.abs(lane[1]! - lane[0]!)
    expect(Math.round(apart)).toBeGreaterThan(1)
    expect(CHASE.band).toBeLessThan(Math.abs(lane[1]! - lane[0]!))
  })
  it('throws the look on the strike and has it at rest within six frames', () => {
    expect(launchKick(-FRAME)).toBe(0)
    expect(Math.abs(launchKick(0))).toBe(Math.abs(LAUNCH.kick))
    for (let f = 1; f < 6; f++) expect(Math.abs(launchKick(f * FRAME))).toBeLessThan(Math.abs(LAUNCH.kick) / 2)
    expect(launchKick(6 * FRAME)).toBe(0)
  })
  it('turns the look toward the table about the lens, as far from the lens along the floor as before', () => {
    const eye = [10, 20, 300]
    const at = [10, 220, 40]
    expect(turned(eye, at, 0)).toEqual(at)
    const got = turned(eye, at, 1)
    expect(Math.hypot(got[0] - eye[0]!, got[1] - eye[1]!)).toBeCloseTo(200, 9)
    expect(got[0]).toBeLessThan(eye[0]!)
    expect((Math.atan2(eye[0]! - got[0], got[1] - eye[1]!) * 180) / Math.PI).toBeCloseTo(LAUNCH.turn, 9)
    expect(got[2]).toBeLessThan(at[2]!)
    expect(LAUNCH.turn).toBeLessThanOrEqual(45)
  })
  it('hands the film the chase from six frames before the strike, and the ball with the arrow while the strike is drawn', () => {
    const film = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const at = (f: number): ReturnType<Stage['frameAt']> => film.frameAt((f - list.first + 0.5) / config.film.fps)
    expect(at(strike - 7).list.some((s) => s.id === 'show.chase')).toBe(false)
    for (let f = strike - 6; f <= strike + 6; f++) expect(at(f).list.some((s) => s.id === 'show.chase'), `frame ${f}`).toBe(true)
    const after = at(strike + 1).list
    const ball = after.find((s) => s.id === 'ball.clear')!
    const hero = after.find((s) => s.id === 'fx.hero')!
    expect(Math.abs(hero.x - (ball.x + ball.w / 2)) + Math.abs(hero.y - (ball.y + ball.h / 2))).toBeLessThan(1e-6)
    expect(hero.v![4]).toBe(0)
  })
})
