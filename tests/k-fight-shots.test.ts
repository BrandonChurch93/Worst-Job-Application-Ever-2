import { describe, expect, it } from 'vitest'
import { poseOf } from '../src/boss/finish/camera'
import { CUE, SCENE } from '../src/boss/film/cues'
import { ROWS, rigOf, sceneFades, sceneRow, sceneShot, south } from '../src/boss/film/shots'

const arrow = [-500, -150, 0] as [number, number, number]
const boss = [0, -110, 0] as [number, number, number]
const lenses = ROWS.flatMap((r) => [r.a, r.b].filter((l) => !!l).map((l) => ({ r, l: l! })))

describe('the shot table of the boss scene', () => {
  it('its rows are in film frames, in order, 12 frames or more each and never longer than four seconds', () => {
    expect(ROWS.length).toBeGreaterThan(20)
    ROWS.forEach((r, i) => {
      expect(Number.isInteger(r.from) && Number.isInteger(r.until)).toBe(true)
      expect(r.until - r.from).toBeGreaterThanOrEqual(12)
      expect(r.until - r.from).toBeLessThanOrEqual(4 * SCENE.fps)
      const next = ROWS[i + 1]
      if (next) expect(next.from === r.until || next.from - r.until >= 12).toBe(true)
    })
    expect(ROWS[0]!.from).toBe(CUE.ARRIVAL + 1)
    expect(ROWS[ROWS.length - 1]!.until).toBe(CUE.ARMS)
  })

  it('from the arrival to the finish the rows leave no gap, and the finish and the walk keep their own rows', () => {
    for (let f = CUE.ARRIVAL + 1; f < CUE.ARMS; f++) expect(sceneRow(f)).not.toBeNull()
    for (let f = CUE.ARMS; f <= SCENE.last; f++) expect(sceneRow(f)).toBeNull()
    expect(sceneRow(CUE.ARRIVAL)).toBeNull()
  })

  it('before the second round the page is seen straight down three times at most, each under two seconds', () => {
    const down = ROWS.filter((r) => !r.a && r.from < CUE.ROUND2)
    expect(down.length).toBeLessThanOrEqual(3)
    for (const r of down) expect(r.until - r.from).toBeLessThan(2 * SCENE.fps)
    expect(sceneShot(down[0]!.from, down[0]!.from, arrow, boss)).toBeNull()
  })

  it('a lens that does not have the boss as its subject stands under 35 degrees only in the rows the director ordered low, and never under 6', () => {
    const low = ['hit1', 'slam-ring', 'crawl', 'hold', 'remember', 'turn', 'rise', 'power-round', 'power', 'power-wide', 'change', 'change-after', 'beams', 'beams-side']
    for (const { r, l } of lenses) {
      if (l.on === 'boss') continue
      expect(l.el).toBeGreaterThanOrEqual(6)
      if (!low.includes(r.name)) expect(l.el).toBeGreaterThanOrEqual(35)
    }
    for (const name of low) expect(ROWS.some((r) => r.name === name)).toBe(true)
    expect(sceneRow(CUE.TURN + 24)!.name).toBe('rise')
    expect(sceneRow(CUE.POWERUP)!.name).toBe('fork')
  })

  it('from the turn to the second round the view is one move: each row starts with the lens the row before it ended with, and stands in front of its face', () => {
    const run = ROWS.filter((r) => r.from >= CUE.TURN && r.until <= CUE.ROUND2)
    expect(run.map((r) => r.name)).toEqual(['turn', 'rise', 'fork', 'power-round', 'power', 'power-wide'])
    expect(run[0]!.from).toBe(CUE.TURN)
    expect(run[run.length - 1]!.until).toBe(CUE.ROUND2)
    run.forEach((r, i) => {
      expect(r.b).toBeDefined()
      if (i) expect(r.a).toEqual(run[i - 1]!.b)
      for (const l of [r.a!, r.b!]) {
        expect(l.rel).toBeUndefined()
        expect(Math.abs(l.az + 90)).toBeLessThanOrEqual(35)
      }
    })
    expect(ROWS[ROWS.indexOf(run[0]!) - 1]!.b).toEqual(run[0]!.a)
  })

  it('the eye stays on the south half of the arena wherever the two fighters stand, but for the two views from behind the arrow at the three beams', () => {
    for (const a of [-170, -90, -10, 10, 90, 170, 185, 350, -350]) expect(Math.sin((south(a) * Math.PI) / 180)).toBeLessThanOrEqual(1e-9)
    expect(ROWS.filter((r) => r.a?.free || r.b?.free).map((r) => r.name)).toEqual(['beams', 'beams-side'])
    for (const { l } of lenses) if (!l.free) for (const at of [arrow, [400, 300, 0], [300, -400, 0], [-200, 380, 0]] as [number, number, number][]) {
      const rig = rigOf(l, at, boss)
      expect(poseOf(rig).eye[1]).toBeLessThanOrEqual(rig.at[1] + 1e-6)
    }
  })

  it('every step of one frame is in the same row, and a row with two lenses moves from the first to the second', () => {
    const r = ROWS.find((x) => x.name === 'eye')!
    const a = sceneShot(r.from, r.from, arrow, boss)!
    const b = sceneShot(r.until - 1, r.until - 0.001, arrow, boss)!
    expect(a.rig.tall).toBeCloseTo(r.a!.tall, 6)
    expect(b.rig.tall).toBeCloseTo(r.b!.tall, 1)
    expect(sceneShot(r.from, r.from + 0.49, arrow, boss)!.rig.tall).toBeLessThan(a.rig.tall)
    expect(sceneRow(r.until - 1)).toBe(r)
    expect(sceneRow(r.until)).not.toBe(r)
  })

  it('a pillar that stands between the lens and the arrow is faded, and one that stands clear is not', () => {
    const r = ROWS.find((x) => x.name === 'sweep')!
    const behind = [-383, 260, 0] as [number, number, number]
    const fade = sceneFades(r.from + 20, r.from + 20, behind, boss)
    expect(fade).not.toBeNull()
    expect(Object.values(fade!).every((k) => k > 0 && k <= 1)).toBe(true)
    expect(sceneFades(r.from - 10, r.from - 10, behind, boss)).toBeNull()
  })
})
