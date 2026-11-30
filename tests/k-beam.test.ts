import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { setFilmFrame } from '../src/boss/film/cues'
import { pages } from '../src/pages'
import { ScriptDriver, Stage, filmFlow, filmOptions } from '../src/stage/stage'

const FPS = config.film.fps
const BEAM: readonly [number, number] = [9334, 9351]

describe('the stand-in slab of the big beam', () => {
  it('is left out of every drawing of the real film and is in the list when no film frame is set', () => {
    let first = 0
    for (const u of config.film.units) {
      if (u.id === 'boss') break
      first += Math.round(u.seconds * FPS)
    }
    const seen = (inFilm: boolean): number[] => {
      const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
      const out: number[] = []
      try {
        for (let f = BEAM[0] - 2; f <= BEAM[1] + 2; f++) {
          const end = Math.floor(((f - first) / FPS) * stepHz)
          while (stage.step < end) {
            setFilmFrame(first + ((stage.step + 1) * FPS) / stepHz)
            stage.advance(1)
          }
          setFilmFrame(inFilm ? f : null)
          if (stage.frameAt((f - first) / FPS).list.some((u) => u.id === 'big-beam')) out.push(f)
        }
      } finally {
        setFilmFrame(null)
      }
      return out
    }
    const film = seen(true)
    const plain = seen(false)
    expect(film).toEqual([])
    expect([plain[0], plain[plain.length - 1], plain.length]).toEqual([BEAM[0], BEAM[1], BEAM[1] - BEAM[0] + 1])
    const page = readFileSync('src/pages/step4/index.ts', 'utf8')
    const line = page.split('\n').find((l) => l.includes("out[i]!.id === 'big-beam'"))!
    expect(line.includes('filmFrameNow() !== null')).toBe(true)
  })
})
