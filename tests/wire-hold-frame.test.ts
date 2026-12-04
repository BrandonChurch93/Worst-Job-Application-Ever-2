import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { pages } from '../src/pages'
import { playedFrameNow, setPlayedFrame } from '../src/film/fight'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { PageMaker } from '../src/stage/types'
import { filmLengthsOn } from './lib/film-lengths'

const seen = (maker: PageMaker, now: () => number | null): PageMaker => () => {
  const p = maker()
  const real = p.view.bind(p)
  p.view = () => {
    const f = now()
    return f === null ? real() : { eye: [0, 0, 1000 + f], target: [0, 0, 0], fov: 30 }
  }
  return p
}

describe('a kept frame of the stage and the stamp of the film', () => {
  const boss = (): Stage => new Stage({ mode: 'film', flow: filmFlow('boss'), pages: { ...pages, step4: seen(pages.step4!, playedFrameNow) }, driver: new ScriptDriver(), film: filmOptions('boss') })
  const at = (s: Stage, time: number, played: number, stamp?: number): string => {
    setPlayedFrame(played)
    try {
      return JSON.stringify(s.frameAt(time, stamp))
    } finally {
      setPlayedFrame(null)
    }
  }

  it('gives the kept frame back without a stamp, as it always did', () => {
    const s = boss()
    const first = at(s, 1, 100)
    expect(at(s, 1, 101)).toBe(first)
    expect(at(s, 1, 250)).toBe(first)
  }, 120000)

  it('makes the frame again when the stamp has moved, whatever was drawn before', () => {
    const s = boss()
    const a = at(s, 1, 100, 100)
    const b = at(s, 1, 101, 101)
    expect(b).not.toBe(a)
    expect(JSON.parse(b).view.eye[2]).toBe(1101)
    expect(at(s, 1, 101, 101)).toBe(b)
    at(s, 1 + 2 / 240, 300, 300)
    expect(at(s, 1, 100, 100)).toBe(a)
    at(s, 1.5, 300, 300)
    at(s, 0.5, 40, 40)
    expect(at(s, 1, 100, 100)).toBe(a)
    expect(at(s, 1, 101, 101)).toBe(b)
    const alone = boss()
    expect(at(alone, 1, 101, 101)).toBe(b)
    expect(at(alone, 1, 100, 100)).toBe(a)
    const part = at(s, 1 + 0.5 / 240, 101.5, 101.5)
    expect(at(boss(), 1 + 0.5 / 240, 101.5, 101.5)).toBe(part)
  }, 120000)

  it('is handed the played frame by the film where the lengths are on, and nothing where they are off', () => {
    const text = fs.readFileSync(path.resolve(__dirname, '../src/app.ts'), 'utf8')
    expect(text.match(/stage\.frameAt\(time, ([^\n]*)\)\n/)?.[1]).toBe('FIGHT_LONG && unit === FIGHT_UNIT ? playedFrameNow() ?? undefined : undefined')
  })
})

describe('a frame inside a hold of the film, the lengths on', () => {
  it('is the same drawn first, last or after a frame of another place, and is not the frame before it', async () => {
    await filmLengthsOn()
    const { config, unitStart } = await import('../src/config')
    const clock = await import('../src/film/fight')
    const stage = await import('../src/stage/stage')
    const all = (await import('../src/pages')).pages
    const fps = config.film.fps
    const first = Math.round(unitStart(clock.FIGHT_UNIT) * fps)
    const count = Math.round(config.film.units.find((u) => u.id === clock.FIGHT_UNIT)!.seconds * fps)
    const held: number[] = []
    for (let k = 1; k < count && held.length < 60; k++) if (clock.fileFilm(first + k) === clock.fileFilm(first + k - 1)) held.push(k)
    expect(held.length).toBe(60)
    expect(held[59]! - held[0]!).toBe(59)
    const make = (): InstanceType<typeof stage.Stage> => new stage.Stage({ mode: 'film', flow: stage.filmFlow(clock.FIGHT_UNIT), pages: { ...all, step4: seen(all.step4!, clock.playedFrameNow) }, driver: new stage.ScriptDriver(), film: stage.filmOptions(clock.FIGHT_UNIT) })
    const draw = (s: InstanceType<typeof stage.Stage>, k: number): string => {
      clock.setPlayedFrame(first + k)
      try {
        return JSON.stringify(s.frameAt((clock.fileFilm(first + k) - first) / fps, clock.playedFrameNow() ?? undefined))
      } finally {
        clock.setPlayedFrame(null)
      }
    }
    const early = held[5]!, late = held[40]!, other = held[0]! - 30
    const forward = make()
    const a = draw(forward, early)
    const b = draw(forward, late)
    expect(JSON.parse(a).time).toBe(JSON.parse(b).time)
    expect(b).not.toBe(a)
    expect(JSON.parse(b).view.eye[2]).toBe(1000 + first + late)
    draw(forward, other)
    expect(draw(forward, late)).toBe(b)
    expect(draw(forward, early)).toBe(a)
    const backward = make()
    expect(draw(backward, late)).toBe(b)
    expect(draw(backward, early)).toBe(a)
  }, 240000)
})
