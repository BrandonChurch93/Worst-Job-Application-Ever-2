import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BREAKS, CUE, CUES, SAID, SCENE, cueAt, cueEnd, filmFrameNow, filmFrameOf, setFilmFrame, sinceCue } from '../src/boss/film/cues'
import { SLAM, STRAFE } from '../src/boss/film/breaks'

const index = JSON.parse(readFileSync('public/audio/index.json', 'utf8')) as { lines: { id: string; seconds: number; starts: number[] }[] }
const line = (i: number) => index.lines.find((l) => l.id === `line.boss.unfold.${i}`)!
const cut = JSON.parse(readFileSync('cut/CUTLIST.json', 'utf8')) as { units: { id: string; first: number; last: number }[]; lines: { id: string; first: number }[]; events: { name: string; frame: number; cue?: string }[] }

describe('the cue table of the film fight', () => {
  it('holds the scene to the boss unit of the cut list', () => {
    const boss = cut.units.find((u) => u.id === 'boss')!
    expect([SCENE.first, SCENE.last, SCENE.fps]).toEqual([boss.first, boss.last, 60])
  })
  it('keeps its cues in order and inside the scene', () => {
    for (let i = 0; i < CUES.length; i++) {
      const c = CUES[i]!
      expect(c.frame, c.name).toBeGreaterThanOrEqual(SCENE.first)
      expect(c.until ?? c.frame, c.name).toBeLessThanOrEqual(SCENE.last)
      if (i > 0) expect(c.frame, c.name).toBeGreaterThanOrEqual(CUES[i - 1]!.frame)
    }
    expect(new Set(CUES.map((c) => c.name)).size).toBe(CUES.length)
  })
  it('takes the cues that sit on words from the recorded line 7', () => {
    const at = (i: number) => cut.lines.find((l) => l.id === `line.boss.unfold.${i}`)!.first
    const starts = (i: number) => line(i).starts.map((s) => at(i) + s * 60)
    const near = (frame: number, want: number) => expect(Math.abs(frame - want)).toBeLessThanOrEqual(2.5)
    const p0 = starts(0)
    near(SAID.applicant, p0[0]!)
    near(SAID.chromeTab, p0[7]!)
    const p1 = starts(1)
    near(SAID.butThen, p1[0]!)
    near(SAID.remember, p1[1]!)
    near(SAID.loans, p1[2]!)
    const p2 = starts(2)
    near(SAID.turnBack, p2[0]!)
    near(SAID.oneMore, p2[1]!)
    for (const c of CUES) if (c.said && !c.kept && c.name !== 'ROUND1') expect(c.frame, c.name).toBe(SAID[c.said])
  })
  it('lays the blows of round one on the beats of the music, counted back from the arrow landing flat on bar 24 beat 3', () => {
    const beat = 28.5749
    const on = (frame: number, beats: number) => expect(Math.abs(frame - (CUE.HIT2 - beats * beat))).toBeLessThanOrEqual(0.5)
    on(CUE.STRAFE + STRAFE.lead, 9.25)
    on(CUE.HIT1, 3)
    on(CUE.SLAM + SLAM.rear, 0.75)
    expect([CUE.FORMED, CUE.STRAFE, CUE.SWEEP, cueEnd('SWEEP'), CUE.HIT1, CUE.SLAM, CUE.HIT2, CUE.CRAWL]).toEqual([7819, 7956, 8088, 8170, 8164, 8217, 8250, 8317])
    expect([SAID.giveUp, SAID.salary, SAID.guarantee, SAID.hand]).toEqual([7875, CUE.STRAFE, 8057, CUE.CRAWL])
  })
  it('keeps the present marks of the code within a frame of the events of the cut list', () => {
    const ev = (name: string) => cut.events.find((e) => e.frame >= SCENE.first && e.frame <= SCENE.last && e.name === name)!.frame
    const pairs: [number, string][] = [[CUE.DARK, 'checkbox'], [CUE.ARRIVAL, 'button-crack'], [CUE.FORMED, 'boss-formed'], [CUE.POWERUP, 'power-up'], [CUE.DOWN, 'power-down'], [CUE.ARMS, 'finish-arms'], [CUE.FIRE, 'finish-fire'], [CUE.GONE, 'boss-gone'], [CUE.WALK, 'finish-walk'], [CUE.PRESS, 'finish-press']]
    for (const [frame, name] of pairs) {
      expect(frame - ev(name), name).toBeGreaterThanOrEqual(0)
      expect(frame - ev(name), name).toBeLessThanOrEqual(1)
    }
    BREAKS.forEach((b, i) => expect(Math.abs(b - ev(`finish-break-${i + 1}`))).toBeLessThanOrEqual(1))
  })
  it('reads the film clock only inside the drawing of a film frame', () => {
    expect(filmFrameNow()).toBeNull()
    setFilmFrame(SCENE.first + 60.5)
    expect(filmFrameNow()).toBe(SCENE.first + 60.5)
    setFilmFrame(null)
    expect(filmFrameNow()).toBeNull()
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.ts') ? [`${dir}/${e.name}`] : []))
    const sets = files('src').filter((f) => f !== 'src/boss/film/cues.ts' && /setFilmFrame\(/.test(readFileSync(f, 'utf8')))
    expect(sets).toEqual(['src/app.ts'])
    const app = readFileSync('src/app.ts', 'utf8')
    const body = app.slice(app.indexOf('async renderFilmFrame('), app.indexOf('async filmMeets('))
    expect(app.match(/setFilmFrame\(/g)!.length).toBe(6)
    expect(body.match(/setFilmFrame\(/g)!.length).toBe(3)
    expect(body.indexOf('setFilmFrame(frameIndex + s * open * config.film.fps)')).toBeGreaterThan(0)
    expect(body.indexOf('setFilmFrame(null)')).toBeGreaterThan(body.indexOf('await this.engine.picture('))
  })
  it('counts seconds from its cues', () => {
    expect(filmFrameOf(1)).toBe(SCENE.first + 60)
    expect(sinceCue('FIRE', CUE.FIRE + 30)).toBe(0.5)
    expect(cueAt(CUE.SWEEP + 1)).toBe('SWEEP')
    expect(cueEnd('SWEEP')).toBe(8170)
    expect(cueEnd('HOLD')).toBe(CUE.MUSIC)
  })
})
