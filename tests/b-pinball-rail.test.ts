import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import { RAILS } from '../src/pages/step3/pace'
import { seenAt } from '../src/pages/step3/show'
import { filmFlow, filmOptions, ScriptDriver, Stage, type Frame } from '../src/stage/stage'
import { TRACK } from '../src/table/pinfx'

// The shot from over the rail, ruled at 17:10Z of November 30: the coins of the rail are gone (tests/b-pinball.test.ts), so the burning ball and its tail must be what the shot shows.
// `from`: the second of the scene the shot is cut in at. `first`: the film frame the scene starts on. `key`: the film frame ruled to lie inside the shot. `frames`: the least the shot lasts.
// `points`: how many of the tail's places must lie inside the picture. `balls`: how long the tail inside the picture must be, in balls. `fire`: where the tail's places start in the fire's numbers, and how many numbers a place takes.
const SHOT = { from: 31.8, first: 4758, key: 6678, frames: 24, points: 45, balls: 4, fire: [5, 3] }
const fps = config.film.fps
const frames: { film: number; frame: Frame }[] = (() => {
  const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const out: { film: number; frame: Frame }[] = []
  for (let f = Math.round(SHOT.from * fps); f < Math.round(RAILS.over.till * fps); f++) out.push({ film: SHOT.first + f, frame: s.frameAt(f / fps) })
  return out
})()

describe('the shot from over the rail holds the burning ball and its tail', () => {
  it('lasts 24 frames or more and holds the ruled frame', () => {
    expect(frames.length).toBeGreaterThanOrEqual(SHOT.frames)
    expect(frames.some((x) => x.film === SHOT.key)).toBe(true)
  })

  it('shows the clear ball whole and burning on every frame', () => {
    for (const { film, frame } of frames) {
      const ball = frame.list.find((s) => s.id === 'ball.clear')
      const fire = frame.list.find((s) => s.id === 'pinfx.fire.0')
      expect(ball, `frame ${film}`).toBeDefined()
      expect(fire, `frame ${film}`).toBeDefined()
      expect(frame.view, `frame ${film}`).not.toBeNull()
      expect(fire!.v![0], `frame ${film}`).toBe(1)
      const [scale, edge] = seenAt(frame.view!, ball!.x + ball!.w / 2, ball!.y + ball!.h / 2, ball!.z0 + ball!.w / 2)
      expect(edge, `frame ${film}`).toBeGreaterThan((scale * ball!.w) / 2)
    }
  })

  it('shows its tail: most of the way the ball came lies inside the picture, four balls long or more', () => {
    for (const { film, frame } of frames) {
      const v = frame.list.find((s) => s.id === 'pinfx.fire.0')!.v!
      const at = (j: number): [number, number, number] => [v[SHOT.fire[0]! + j * SHOT.fire[1]!]!, v[SHOT.fire[0]! + j * SHOT.fire[1]! + 1]!, v[SHOT.fire[0]! + j * SHOT.fire[1]! + 2]!]
      const head = at(0)
      let inside = 0
      let long = 0
      for (let j = 1; j < TRACK.points; j++) {
        const p = at(j)
        if (seenAt(frame.view!, p[0], p[1], p[2])[1] <= 0) continue
        inside += 1
        long = Math.max(long, Math.hypot(p[0] - head[0], p[1] - head[1], p[2] - head[2]))
      }
      expect(inside, `frame ${film}`).toBeGreaterThanOrEqual(SHOT.points)
      expect(long / config.table.ballPx, `frame ${film}`).toBeGreaterThanOrEqual(SHOT.balls)
    }
  })

  it('pays no coin while the ball burns there', () => {
    for (const { film, frame } of frames) for (const s of frame.list) if (/^fx\.\d+$/.test(s.id)) expect(s.v![2], `frame ${film} ${s.id}`).toBe(0)
  })
})
