import { describe, expect, it } from 'vitest'
import { poseOf } from '../src/boss/finish/camera'
import { CUE, SCENE } from '../src/boss/film/cues'
import { wordPale } from '../src/boss/film/screen'
import { ROWS, SKY_ROWS, filmLens, horizonIn, rigOf, sceneFades, sceneRow, sceneShot, south, NORTH_TRY } from '../src/boss/film/shots'

const arrow = [-500, -150, 0] as [number, number, number]
const boss = [0, -110, 0] as [number, number, number]
const lenses = ROWS.flatMap((r) => [r.a, r.b].filter((l) => !!l).map((l) => ({ r, l: l! })))

describe('the shot table of the boss scene', () => {
  it('its rows are in film frames, in order, 12 frames or more each but for the six frames of the button at the slam, and never longer than four seconds', () => {
    expect(ROWS.length).toBeGreaterThan(20)
    ROWS.forEach((r, i) => {
      expect(Number.isInteger(r.from) && Number.isInteger(r.until)).toBe(true)
      expect(r.until - r.from).toBeGreaterThanOrEqual(r.name === 'slam-button' ? 6 : 12)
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

  it('a lens that does not have the boss as its subject stands under 35 degrees only in the rows the director ordered low, and never under 2', () => {
    const low = ['behind-arrow', 'hit1', 'slam-ring', 'lies', 'lies-near', 'beaten', 'turn', 'rise', 'power', 'power-near', 'power-wide', 'facing', 'split', 'shield', 'spear', 'back', NORTH_TRY ? 'rocket-north' : 'rocket', 'rocket-near', 'change', 'flurry', 'uppercut', 'heel', 'hooks', 'dropkick', 'lands', 'slide', 'crown', 'landed', 'beams', 'beams-run', 'beams-west', 'brow', 'leap', 'volley', 'blasts', 'rapid', 'both', 'fall', 'leap-west', 'leap-south']
    for (const { r, l } of lenses) {
      if (l.on === 'boss') continue
      expect(l.el).toBeGreaterThanOrEqual(2)
      if (!low.includes(r.name)) expect(l.el).toBeGreaterThanOrEqual(35)
    }
    for (const name of low) expect(ROWS.some((r) => r.name === name)).toBe(true)
    expect(sceneRow(CUE.TURN + 24)!.name).toBe('rise')
    expect(sceneRow(CUE.POWERUP)!.name).toBe('power')
  })

  it('the button on the hull has its two looks: six frames up to the strike of the slam, and the roar from the second stage on, a shot of the boss alone of under 40 frames', () => {
    const slam = ROWS.find((r) => r.name === 'slam-button')!
    expect([slam.from, slam.until]).toEqual([CUE.SLAM + 7, CUE.SLAM + 13])
    const roar = ROWS.find((r) => r.name === 'roar')!
    expect(roar.from).toBe(CUE.STAGE2)
    expect(roar.until - roar.from).toBeLessThan(40)
    for (const r of [slam, roar]) expect(r.a!.on).toBe('boss')
  })

  it('the sky is told the lens of a frame, and at its four cues the horizon is in the picture below the health bar', () => {
    expect(filmLens(CUE.ARMS + 10)).toBeNull()
    const at = { SLAM: CUE.SLAM, STAGE2: ROWS.find((r) => r.name === SKY_ROWS.STAGE2)!.from, BEAMS3: CUE.BEAMS3, FALL: CUE.FALL }
    expect(at.STAGE2 - CUE.STAGE2).toBeLessThan(40)
    for (const k of ['SLAM', 'STAGE2', 'BEAMS3', 'FALL'] as const) {
      const l = filmLens(at[k])!
      expect(l.row).toBe(SKY_ROWS[k])
      const h = horizonIn(l)
      expect(h).not.toBeNull()
      expect(h!).toBeGreaterThan(0.1)
      expect(h!).toBeLessThan(0.9)
    }
    expect(horizonIn({ row: '', eye: [0, -500, 500], target: [0, 0, 0], up: [0, 0.7071, 0.7071], fov: 40 })).toBeNull()
    expect(horizonIn({ row: '', eye: [0, -500, 0], target: [0, 0, 0], up: [0, 0, 1], fov: 40 })).toBeCloseTo(0.5, 6)
  })

  it('from the turn to the second round the view is one move: each row starts with the lens the row before it ended with, and until the two are framed together it stands within 35 degrees of the line down the page', () => {
    const run = ROWS.filter((r) => r.from >= CUE.TURN && r.until <= CUE.ROUND2)
    expect(run.map((r) => r.name)).toEqual(['turn', 'rise', 'power', 'power-near', 'power-wide', 'facing'])
    expect(run[0]!.from).toBe(CUE.TURN)
    expect(run[run.length - 1]!.until).toBe(CUE.ROUND2)
    run.forEach((r, i) => {
      expect(r.b).toBeDefined()
      if (i) expect(r.a).toEqual(run[i - 1]!.b)
      for (const l of [r.a!, r.b!]) {
        expect(l.rel).toBeUndefined()
        if (r.until <= 8830) expect(Math.abs(l.az + 90)).toBeLessThanOrEqual(35)
      }
    })
    expect(ROWS[ROWS.indexOf(run[0]!) - 1]!.b).toEqual(run[0]!.a)
  })

  it('the eye stays on the south half of the arena wherever the two fighters stand, but for the views from behind the arrow at the slam and the three beams, and the one beside the boss at its roar', () => {
    for (const a of [-170, -90, -10, 10, 90, 170, 185, 350, -350]) expect(Math.sin((south(a) * Math.PI) / 180)).toBeLessThanOrEqual(1e-9)
    expect(ROWS.filter((r) => r.a?.free || r.b?.free).map((r) => r.name)).toEqual(NORTH_TRY ? ['slam-ring', 'rocket-north', 'roar', 'leap-west'] : ['slam-ring', 'roar', 'leap-west'])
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

  it('pillar.0 and pillar.3 are not drawn in the whole hit1 row, where the shake would knock them into the left and the right frame edge', () => {
    const r = ROWS.find((x) => x.name === 'hit1')!
    expect(r.a!.out).toEqual(['pillar.0', 'pillar.3'])
    for (const id of r.a!.out!) {
      for (let f = r.from; f < r.until; f++) expect(sceneFades(f, f, arrow, boss)?.[id]).toBe(1)
      expect(sceneFades(r.from - 1, r.from - 1, arrow, boss)?.[id] ?? 0).toBeLessThan(1)
      expect(sceneFades(r.until, r.until, arrow, boss)?.[id] ?? 0).toBeLessThan(1)
    }
  })
})

describe('the word over the health bar in the film', () => {
  it('is ink while the room has light and pale in the dark room, and turns between the two without a step', () => {
    expect(wordPale(0.35)).toBe(0)
    expect(wordPale(0.3)).toBe(0)
    expect(wordPale(0.07)).toBe(1)
    let last = 0
    for (let d = 0.3; d >= 0.12; d -= 0.01) {
      const k = wordPale(d)
      expect(k).toBeGreaterThanOrEqual(last)
      expect(k - last).toBeLessThan(0.1)
      last = k
    }
  })

  it('a row without ease moves at an even pace as before, and the two rows of the lying stretch are one move that starts and ends at rest', () => {
    const before = filmLens(8290)!
    expect(before.row).toBe('hit2')
    ;[-602.3846687943606, -20.002916476106776, 300.24346543154763].forEach((v, i) => expect(before.eye[i]).toBeCloseTo(v, 6))
    for (const r of ROWS) {
      if (!r.a || !r.b || r.a.ease) continue
      const at = (k: number) => sceneShot(r.from, r.from + (r.until - r.from) * k, arrow, boss)!.rig
      const [a, m, b] = [at(0), at(0.25), at(1)]
      expect(m.el).toBeCloseTo(a.el + (b.el - a.el) * 0.25, 6)
      expect(m.fov).toBeCloseTo(a.fov + (b.fov - a.fov) * 0.25, 6)
      if (!r.a.span && !r.b.span) expect(Math.log(m.tall)).toBeCloseTo(Math.log(a.tall) + (Math.log(b.tall) - Math.log(a.tall)) * 0.25, 6)
    }
    const [lies, near] = [ROWS.find((x) => x.name === 'lies')!, ROWS.find((x) => x.name === 'lies-near')!]
    expect(lies.until).toBe(near.from)
    expect([lies.a!.ease![0], near.a!.ease![1]]).toEqual([0, 1])
    expect(lies.a!.ease![1]).toBe(near.a!.ease![0])
    expect(lies.a!.ease![1]).toBeCloseTo((lies.until - lies.from) / (near.until - lies.from), 3)
    const el = (f: number) => sceneShot(Math.min(near.until - 1, Math.floor(f)), f, arrow, boss)!.rig.el
    const pace = (f: number) => Math.abs(el(f + 1) - el(f))
    expect(Math.abs(el(lies.until - 1e-6) - el(near.from))).toBeLessThan(1e-4)
    expect(Math.abs(pace(near.from - 1) - pace(near.from))).toBeLessThan(pace(near.from) * 0.1)
    const most = Math.max(...Array.from({ length: near.until - lies.from - 1 }, (_, i) => pace(lies.from + i)))
    expect(pace(lies.from)).toBeLessThan(most * 0.05)
    expect(pace(near.until - 1.001)).toBeLessThan(most * 0.05)
  })
})
