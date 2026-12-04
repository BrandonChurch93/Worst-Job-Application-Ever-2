await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { describe, expect, it, vi } from 'vitest'
import { config, sourceFrame } from '../src/config'
import { CUE } from '../src/boss/film/cues'

const lastFrame = Math.round(config.film.units.reduce((a, u) => a + u.seconds, 0) * config.film.fps)
const holds: [number, number][] = []
for (let p = 1, from = -1; p <= lastFrame; p++) {
  const same = Math.abs(sourceFrame(p, true) - sourceFrame(p - 1, true)) < 1e-6 && sourceFrame(p, true) >= CUE.ROUND2 && sourceFrame(p, true) <= CUE.FALL
  if (same && from < 0) from = p - 1
  if (!same && from >= 0) { holds.push([from, p - 1]); from = -1 }
}

async function pose(before: number[], played: number): Promise<string> {
  vi.resetModules()
  const cfg = await import('../src/config')
  await import('../src/film/fight')
  const clock = await import('../src/film-clock')
  const cues = await import('../src/boss/film/cues')
  const act = await import('../src/boss/film/act')
  const answers = await import('../src/boss/film/answers')
  const top = await import('../src/boss/film/top')
  const barrel = await import('../src/boss/film/barrel')
  let out = ''
  for (const p of [...before, played]) {
    const file = cfg.sourceFrame(p, true)
    cues.setFilmFrame(file)
    clock.setPlayedFrame(p, cfg.ownFrame(p))
    out = JSON.stringify([act.bossPlaceAt(file), act.bossAimAt(file), answers.answeredAt(file), answers.answerSparks(file), top.leanAt(file), top.feetAt(file), top.legsAt(file), top.bladesAt(file), barrel.barrelFrom()])
    cues.setFilmFrame(null)
    clock.setPlayedFrame(null)
  }
  return out
}

describe('the boss on a frame of the film is a reckoning of that frame alone', () => {
  it('the fight has frames of the file that are held', () => {
    expect(holds.length).toBeGreaterThan(3)
  })
  it('in every held stretch a frame alone is the frame after any other frames of the session', async () => {
    for (const [from, to] of holds) {
      const mid = Math.round((from + to) / 2)
      const alone = await pose([], mid)
      for (const before of [[CUE.FORMED], [from - 40, from, from + 1], [to], [mid - 2, mid - 1], [to + 200, from]]) expect(await pose(before, mid), `played ${mid} after ${before.join(', ')}`).toBe(alone)
    }
  }, 120000)
  it('inside a hold the guns of a kept view keep the aim of the first frame of the hold, whatever frame of the hold the view was kept on', async () => {
    vi.resetModules()
    const cfg = await import('../src/config')
    await import('../src/film/fight')
    const clock = await import('../src/film-clock')
    const cues = await import('../src/boss/film/cues')
    const act = await import('../src/boss/film/act')
    const viewof = await import('../src/boss/viewof')
    const { newFight } = await import('../src/boss/fight')
    expect(viewof.AIM.follows).toBe(false)
    let mended = 0
    for (const [from, to] of holds) {
      const file = cfg.sourceFrame(from, true)
      cues.setFilmFrame(file)
      const at = (p: number): void => clock.setPlayedFrame(p, cfg.ownFrame(p))
      at(from)
      const first = act.bossAimAt(file)
      for (const began of [from, Math.round((from + to) / 2), to]) {
        at(began)
        const made = viewof.viewOf({ clock: 60, unfold: 1, fight: newFight(), base: 0, fell: -1, pressed: false, arrow: { x: 500, y: 500 } })!
        if (made.boss.guns[0].aim !== first) mended++
        viewof.setView(made)
        const seat = viewof.keepView(0, from)
        for (const p of [began, to, from]) {
          at(p)
          viewof.seatView({ v: seat })
          const now = viewof.viewNow()!
          expect(now.boss.guns[0].aim, `kept on ${began}, played ${p}`).toBe(first)
          expect(now.boss.guns[1].aim, `kept on ${began}, played ${p}`).toBe(first)
          expect(now.boss.x).toBe(made.boss.x)
        }
      }
      cues.setFilmFrame(null)
      clock.setPlayedFrame(null)
    }
    expect(mended).toBeGreaterThan(0)
  })
  it('the frame moves through a hold: the first and the last frame of a held stretch are not one pose', async () => {
    const moved = []
    for (const [from, to] of holds) if ((await pose([], from)) !== (await pose([], to))) moved.push(from)
    expect(moved.length).toBeGreaterThan(0)
  }, 120000)
})
