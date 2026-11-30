import { afterEach, describe, expect, it } from 'vitest'
import { PLACE2, TURNS, beamAims, bossAimAt, bossGaitAt, bossPlaceAt, bossStandAt, bossTurnAt } from '../src/boss/film/act'
import { CUE, SCENE, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { MARK } from '../src/boss/look1/marks'
import { newFight } from '../src/boss/fight'
import { viewNow, viewOf } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

const FRAMES = [CUE.ROUND2, 8897, CUE.SPEAR, 8966, CUE.ROCKETS, CUE.HIT3, CUE.STAGE2, 9165, 9200, 9249, CUE.GALLOP, CUE.BEAMS3, CUE.VOLLEY, 9550, CUE.FALL - 1] as const

describe('in the film the boss of round two stands where one table of the frame says', () => {
  afterEach(() => { setFilmFrame(null) })

  it('the view of the page gives the place, the heading, the guns and the gait of the table at fifteen frames, whatever the played fight holds', () => {
    const one = newFight()
    const other = { ...newFight(), x: 1023, y: 493, face: 0.1, walked: 4321, speed: { x: 90, y: -40 }, look: { x: 300, y: 900 } }
    for (const frame of FRAMES) {
      const at = bossStandAt(frame), gait = bossGaitAt(frame)
      for (const [fight, arrow] of [[one, { x: 500, y: 500 }], [other, { x: 1500, y: 200 }]] as const) {
        const v = viewOf({ clock: 60, film: frame, unfold: 1, fight, base: 0, fell: -1, pressed: false, arrow })!
        expect([v.boss.x, v.boss.y, v.boss.heading], `frame ${frame}`).toEqual([at.x, at.y, at.heading])
        expect([v.boss.walked, v.boss.vx, v.boss.vy]).toEqual([gait.walked, gait.vx, gait.vy])
        expect(v.boss.guns.map((g) => g.aim)).toEqual([bossAimAt(frame), bossAimAt(frame)])
        expect(bossPlaceAt(frame)).toEqual(at)
      }
    }
  })

  it('before round two and on the live site the view is the played fight as it was', () => {
    const fight = { ...newFight(), x: 1023, y: 493, face: 0.1 }
    for (const film of [CUE.ROUND2 - 1, null]) {
      const v = viewOf({ clock: 60, film, unfold: 1, fight, base: 0, fell: -1, pressed: false, arrow: { x: 500, y: 500 } })!
      expect([v.boss.x, v.boss.y, v.boss.heading]).toEqual([1023, 493, 0.1])
    }
  })

  it('the gait is the length of the way of the table and stands still where the table stands', () => {
    expect(bossGaitAt(CUE.ROUND2).walked).toBe(0)
    const all = bossGaitAt(CUE.FALL)
    expect(all.walked).toBeCloseTo(Math.hypot(960 - 882, 548 - 545) + Math.hypot(882 - 829, 545 - 544), 6)
    expect([all.vx, all.vy]).toEqual([0, 0])
    expect(PLACE2[PLACE2.length - 1]![0]).toBe(CUE.FALL)
  })

  it('he turns to the arrow of round two no faster than the rate save in the wheel from the second beam to the third, and holds the three headings the fight asked for', () => {
    const aims = beamAims()
    expect(aims.length).toBe(3)
    const fast: number[] = []
    for (let f = CUE.ROUND2; f < CUE.FALL; f++) {
      const step = Math.abs(bossTurnAt(f + 1) - bossTurnAt(f))
      expect(step, `frame ${f}`).toBeLessThanOrEqual(0.15)
      if (step > TURNS.rate + 1e-9) fast.push(f)
    }
    for (const f of fast) expect((f >= aims[1]!.frame + TURNS.fire && f < aims[2]!.frame - TURNS.lead) || (f >= 9420 && f < 9458), `fast at ${f}`).toBe(true)
    for (const aim of aims) for (let f = aim.frame - TURNS.lead; f <= aim.frame + MARK.beams.pass; f++) {
      expect(Math.cos(bossTurnAt(f) - aim.angle), `beam of ${aim.frame} at ${f}`).toBeCloseTo(1, 9)
      expect(Math.sin(bossTurnAt(f) - aim.angle), `beam of ${aim.frame} at ${f}`).toBeCloseTo(0, 9)
    }
    expect(TURNS.fire).toBe(MARK.beams.pass)
    const cuts = FILM_BREAKS.filter((b) => b.cue === 'BEAMS3')
    for (const cut of cuts) {
      const at = bossPlaceAt(cut.frame), off = Math.atan2(cut.y - at.y, cut.x - at.x) - at.heading
      expect(Math.abs(Math.cos(off)), `${cut.arena} lies along the bore`).toBeGreaterThan(0.98)
    }
    expect(bossTurnAt(CUE.ROUND2)).toBe(TURNS.from)
    for (const [from, to, at] of TURNS.holds) {
      const first = bossTurnAt(from)
      for (let f = from; f <= to; f++) expect(bossTurnAt(f)).toBe(first)
      if (at !== null) expect(Math.sin(first - at)).toBeCloseTo(0, 9)
      if (at !== null) expect(Math.cos(first - at)).toBeCloseTo(1, 9)
    }
    expect(bossTurnAt(CUE.PRESS)).toBe(bossTurnAt(CUE.FALL))
    for (const f of [8900, 9100, 9400]) expect(Math.abs(bossAimAt(f) - bossTurnAt(f))).toBeLessThanOrEqual(TURNS.guns)
  })

  it('the film as it is played gives the table at every frame it draws from round two to the fall, at least twelve of them', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    let seen = 0
    for (let step = 0; stage.page.id === 'step4' && SCENE.first + stage.time * SCENE.fps < CUE.FALL + 4; step++) {
      setFilmFrame(SCENE.first + Math.round(stage.time * SCENE.fps))
      stage.advance(1 / SCENE.fps)
      if (stage.page.id !== 'step4' || step % 149 !== 0) continue
      stage.frameAt(stage.time)
      const f = filmFrameNow(), v = viewNow()
      if (f === null || v === null || f < CUE.ROUND2 || f >= CUE.FALL) continue
      const at = bossStandAt(f)
      expect([v.boss.x, v.boss.y, v.boss.heading], `frame ${f}`).toEqual([at.x, at.y, at.heading])
      seen++
    }
    expect(seen).toBeGreaterThanOrEqual(12)
  })
})
