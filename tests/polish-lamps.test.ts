import crypto from 'node:crypto'
import { beforeAll, describe, expect, it } from 'vitest'
import type { RealContext } from '../src/real/types'
import type { Shape } from '../src/stage/types'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { BALL, table } from '../src/table/layout'
import { prepare } from '../src/table/physics'
import { PLATE, WINDOW } from '../src/table/real/art/index'
import { INSERT_GLOW } from '../src/table/real/art/inserts'
import { windowGeometry } from '../src/table/real/art/windows'
import { lightAt, onGlass } from '../src/table/real/ball/lamps'
import { ANSWER, answer, near } from '../src/table/real/lights/levels'
import { OVER, risen, stepOver } from '../src/table/real/lights/over'
import { zone } from '../src/table/real/zone'

// Change 002: the rows below are the new take's (the ball crosses the street's floor on another line); the rise is now read on this file's frames 6057 to 6065 and the kept state on 6060 to 6062.
// The clear ball of the film on film frames 6213 to 6229, over the white window and on to the amber one, as the tree stood before this work (308e96a1): frame, place x and y in balls, speed x and y, and the two values of its roll.
const PATH: number[][] = [
  [6213, 10.335951, 40.504219, 24.176569, 31.005978, 0, 0],
  [6214, 10.73889, 41.025322, 24.176569, 31.495968, 0, 0],
  [6215, 11.141829, 41.554592, 24.176569, 31.985958, 0, 0],
  [6216, 11.544767, 42.09203, 24.124643, 32.406197, 0, 0],
  [6217, 11.945387, 42.634491, 23.890742, 32.579019, 0, 0],
  [6218, 12.342108, 43.179813, 23.657897, 32.748495, 0, 0],
  [6219, 12.734957, 43.72794, 23.426144, 32.914674, 0, 0],
  [6220, 12.7768, 43.698715, -18.153643, -35.969124, 0, 0],
  [6221, 12.474234, 43.103565, -18.153643, -35.479134, 0, 0],
  [6222, 12.171667, 42.516586, -18.153643, -34.989143, 0, 0],
  [6223, 11.869101, 41.937771, -18.153643, -34.499153, 0, 0],
  [6224, 11.566534, 41.367126, -18.153643, -34.009163, 0, 0],
  [6225, 11.263968, 40.804646, -18.153643, -33.519173, 0, 0],
  [6226, 10.961401, 40.250328, -18.153643, -33.029182, 0, 0],
  [6227, 10.658834, 39.704182, -18.153643, -32.539192, 0, 0],
  [6228, 10.356268, 39.166199, -18.153643, -32.049202, 0, 0],
  [6229, 10.045679, 38.902637, -20.0798, 32.341545, 0, 0]
]
// The plane the ball's own shadow is drawn on, in px over the floor (src/table/real/ball/index.ts, the decal's place).
const SHADOW_PLANE = 3.4
// Every film frame's saved state of the pinball page with the windows' count left out, as one number: what `node pipeline/phase5/polish-lamps-state.mjs` gives on 308e96a1 and on this tree.
// It was 4e4de23c7807426f until merge 52 joined agent/polish-port2: the port's slower fall down the feed tube moves the saved state (film frames 4219 to 4568), the lamps do not. Written at the join by the Builder for this file's owner (r25_fix_lamps): the same script gives f02499fec9df137c on the port's tree alone at 13639b48 (no frame with a count) and on the joined tree (575 frames with a count).
// It was 48172ab9aec72201 until the trial joined agent/b-shred-fall (b97a3d5b): the rule that keeps the nervous arrow's swallow off its face now also acts on the arrow inside the ball, on 110 film frames of the pinball page between 4837 and 6893; the lamps do not move. Written at the join by the Builder from the whole suite's received value (20:53Z, November 29).
// It was 4cca4cff87f9f411 until order P1 gave the ball another path in the Office frenzy (film 20.2 to 22.5 s of the pinball unit, and the state that follows until 32 s); the lamps' rule is as it was. Written by the pinball helper from `LAMPS_WAS=1` on the merged tree.
// It was 1b8b0df60921384c until change 002 gave the film its new take (the storm of four on routes, the riot of six and the save, rulings S1 and of 15:54:43Z); the lamps' rule is as it was. Written by the pinball helper from `LAMPS_WAS=1`.
// Was b2b2bca89d4aed85 until the film's rail camera followed the ball on the straight run into the coil (3dd83a62 on agent/c8s-pinball): the arrow's saved turn toward the lens differs on film frames 6532 to 6599, nothing else in the state does.
// Was 42cba46d4994151d until the film's rail camera went over to the coil's camera in one ease and the cut onto the rail came two frames later (1ad5fb4b on agent/c8s-pinball): the arrow's saved turn toward the lens differs on film frames 6532 to 6599, nothing else in the state does.
// Was 344aa89ef447b34f until the film's view of the firehouse moved with the ball (b54881a7 on agent/c8s-pinball): the arrow's saved turn toward the lens differs on film frames 6496 to 6599, nothing else in the state does.
// Was e2affca6b8559791 until the film's view of the storm went with the ball where it is (8468b114 on agent/c8s-pinball): the arrow's saved turn toward the lens differs on film frames 6121 to 6181, nothing else in the state does.
// Was f0427d11601783a2 until the effects helper's saved state `pfx` was left out of the pin: it differed on 2519 of the film's 2520 frames between agent/c8s-pinball and the ninth join (6fbdb53f) and nothing else did, so the join was red. This value is the same on both trees. `pfx` is pinned over the same 2520 film frames by tests/pinfx.test.ts, 'the saved state of the effects', 'is the same at every film frame of the pinball scene when the take is replayed'.
// Was 39d1b718901c8081 until, in the storm only, the arrow's face turned no further than 30 degrees from the lens after a strike (the Builder's 22:08Z and 23:00Z word): the arrow's saved turn (cursor and s.face) differs on the 61 film frames 6121 to 6181, the machine on no frame, nothing else in the state does. The storm's lens is as before in this value.
const STATE = '37194788be1b2c14'
const FIRST = 4020
const FRAMES = 2520
const STEP = 1 / 240
// The film frames on which some window has a ball in reach: the only frames of the film whose pictures differ from 308e96a1.
const CHANGED = 614
// The same frames as runs, first and last of each.
const RANGES: number[][] = [[4921, 4953], [4983, 4992], [5061, 5191], [5219, 5232], [5260, 5316], [5321, 5345], [5347, 5359], [5361, 5367], [5387, 5391], [5403, 5416], [5428, 5447], [5486, 5488], [5508, 5510], [5529, 5536], [5591, 5598], [5621, 5629], [5640, 5641], [5660, 5668], [5684, 5691], [5713, 5717], [5736, 5739], [5763, 5766], [5864, 5869], [5888, 5899], [5917, 5935], [5941, 5948], [5952, 5972], [5977, 5978], [5999, 6002], [6006, 6011], [6021, 6025], [6030, 6037], [6039, 6052], [6055, 6080], [6083, 6094], [6111, 6117], [6120, 6131], [6138, 6145], [6152, 6182], [6200, 6201], [6219, 6220], [6237, 6241], [6243, 6247], [6268, 6274]]
const context = (list: Shape[]): RealContext => ({ page: 'step3', list, byId: new Map(list.map((s) => [s.id, s])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} })
const r6 = (n: number): number => Math.round(n * 1e6) / 1e6

interface Seen { film: number; id: string; gap: number; v: number[]; today: number; now: number; state: boolean }

describe('a ball over a window in the floor', () => {
  let stage: Stage
  const seen: Seen[] = []
  const quiet: number[] = []
  beforeAll(async () => {
    await prepare()
    stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    for (let f = 0; f < FRAMES; f++) {
      const frame = stage.frameAt(f / 60)
      const ctx = context(frame.list)
      const state = (stage['save']() as { page: { s: { over?: Record<string, number> } } }).page.s.over
      const balls = frame.list.filter((s) => s.id.startsWith('ball.'))
      let any = false
      for (const n of table.inserts) {
        const w = ctx.byId.get(`insert.${n.id}`)
        if (!w) continue
        let gap = 9
        for (const b of balls) if (Math.abs(b.z0 - w.z0) <= 0.6 * b.w) gap = Math.min(gap, (Math.hypot(b.x + b.w / 2 - (w.x + w.w / 2), b.y + b.h / 2 - (w.y + w.h / 2)) - w.w / 2 - b.w / 2) / b.w)
        if (gap < ANSWER.reach) any = true
        seen.push({ film: FIRST + f, id: n.id, gap, v: w.v ?? [], today: near(ctx, `insert.${n.id}`, ANSWER.reach, 0.8), now: answer(ctx, `insert.${n.id}`), state: state !== undefined && `insert.${n.id}` in state })
      }
      if (!any && state === undefined) quiet.push(FIRST + f)
    }
  }, 240000)

  it('stands no higher than it stood: the glass 0.85 to 1.30 px over the floor the ball rolls on, under the plane of the ball\'s shadow', () => {
    const { geometry } = windowGeometry(zone('street'), WINDOW)
    const at = geometry.getAttribute('position')
    let low = 9
    let high = -9
    for (let i = 0; i < at.count; i++) {
      low = Math.min(low, at.getZ(i))
      high = Math.max(high, at.getZ(i))
    }
    expect(PLATE.z).toBe(0.5)
    expect(PLATE.z + WINDOW.lift + low).toBeCloseTo(0.85, 6)
    expect(PLATE.z + WINDOW.lift + high).toBeCloseTo(1.3, 6)
    expect(PLATE.z + WINDOW.lift + high).toBeLessThan(BALL / 60)
    expect(PLATE.z + WINDOW.lift + high).toBeLessThan(SHADOW_PLANE)
  })

  it('steps the machine and the page as before on every frame of the film: the saved state without the count is the same', () => {
    const h = crypto.createHash('sha256')
    const fresh = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    for (let f = 0; f < FRAMES; f++) {
      fresh.seek(f / 60)
      const saved = fresh['save']() as { page: { s: Record<string, unknown> } }
      // `lit` is the memory of the film's limiter on a window's rise (the level each lit window showed on the last four steps). It belongs to the count and is left out with it, so the pin still says the rest of the state is as it was.
      // `pfx` is the effects helper's own saved state (smoke, steam, fire); his own tests pin it. It is left out so that this pin holds through his changes.
      const { over: _count, lit: _lit, pfx: _effects, ...rest } = saved.page.s
      h.update(JSON.stringify({ ...saved, page: { ...saved.page, s: rest } }))
    }
    const state = h.digest('hex').slice(0, 16)
    if (process.env.LAMPS_WAS) console.log('STATE', state)
    expect(state).toBe(STATE)
  }, 240000)

  it('draws a frame from a kept state as it draws it stepped from the start, in the middle of a rise', () => {
    const fresh = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const straight = [6060, 6061, 6062].map((f) => JSON.stringify(fresh.frameAt((f - FIRST) / 60).list))
    const hashes = [6060, 6061, 6062].map((f) => {
      fresh.seek((f - FIRST) / 60)
      return fresh.hash()
    })
    const back = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    back.seek((6061 - FIRST) / 60)
    const kept = back['save']()
    back.seek((6400 - FIRST) / 60)
    const other = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    other.restore(kept)
    other.seek((6062 - FIRST) / 60)
    expect(JSON.stringify(other.frameAt((6062 - FIRST) / 60).list)).toBe(straight[2])
    expect(other.hash()).toBe(hashes[2])
    for (const [i, f] of [6062, 6060, 6061].entries()) {
      expect(JSON.stringify(back.frameAt((f - FIRST) / 60).list)).toBe(straight[[2, 0, 1][i]!])
      back.seek((f - FIRST) / 60)
      expect(back.hash()).toBe(hashes[[2, 0, 1][i]!])
    }
    expect((kept as { page: { s: { over?: Record<string, number> } } }).page.s.over).toEqual({ 'insert.street.insert.3': 0.5 })
  }, 240000)

  it('leaves the ball its place, its speed and its roll across the white window and the amber one', () => {
    const got = PATH.map((row) => {
      stage.seek((row[0]! - FIRST) / 60)
      const { s, m } = (stage['save']() as { page: { s: { roll: number[] }; m: { balls: { x: number; y: number; vx: number; vy: number }[] } } }).page
      const b = m.balls[0]!
      return [row[0], r6(b.x), r6(b.y), r6(b.vx), r6(b.vy), r6(s.roll[0]!), r6(s.roll[1]!)]
    })
    if (process.env.LAMPS_WAS) console.log('PATH', JSON.stringify(got))
    expect(got).toEqual(PATH)
  })

  it('brings the brighter light up over four frames from the frame the middle of the ball is over the glass', () => {
    const white = seen.filter((x) => x.id === 'street.insert.3' && x.film >= 6057 && x.film <= 6065)
    expect(white.map((x) => x.v[1])).toEqual([0, 0, 0, 0.25, 0.5, 0.75, 1, 1, 1])
    expect(white.find((x) => x.gap <= -0.5)!.film).toBe(6060)
    const up = white.map((x) => x.now)
    for (let i = 3; i <= 6; i++) expect(up[i]!).toBeGreaterThan(up[i - 1]!)
    expect(up[2]!).toBeLessThan(0.06)
    expect(up[6]!).toBeGreaterThan(0.95)
    expect(risen(0)).toBe(0)
    expect(risen(1)).toBe(1)
    expect(Math.round(OVER.rise * 60)).toBeGreaterThanOrEqual(3)
    expect(Math.round(OVER.rise * 60)).toBeLessThanOrEqual(5)
  })

  it('never takes more than two fifths of the way up in one frame, on any frame of the film and for a ball that crosses in one frame', () => {
    let most = 0
    for (const n of table.inserts) {
      const rows = seen.filter((x) => x.id === n.id)
      for (let i = 1; i < rows.length; i++) most = Math.max(most, rows[i]!.now - rows[i - 1]!.now)
    }
    expect(most).toBeGreaterThan(0.1)
    expect(most).toBeLessThan(0.4)
    let k: number | undefined
    for (let i = 0; i < 4; i++) k = stepOver(k, -0.6, ANSWER.reach, STEP)
    expect(k).toBeCloseTo(0.25, 9)
    expect(risen(k!)).toBeLessThan(0.16)
    for (let i = 0; i < 4; i++) k = stepOver(k, 0.3, ANSWER.reach, STEP)
    expect(k).toBeCloseTo(0.25, 9)
    expect(stepOver(k, ANSWER.reach, ANSWER.reach, STEP)).toBeUndefined()
  })

  it('is never brighter than the place of the ball alone made it, and still rises under a ball', () => {
    for (const x of seen) expect(x.now).toBeLessThanOrEqual(x.today + 1e-12)
    expect(Math.max(...seen.map((x) => x.now))).toBeGreaterThan(0.95)
    expect(INSERT_GLOW.hit).toBe(1)
    expect(ANSWER.reach).toBe(0.55)
  })

  it('draws and saves what it did with no ball in reach of a window', () => {
    for (const x of seen) {
      if (x.gap >= ANSWER.reach) {
        expect(x.v.length).toBe(1)
        expect(x.state).toBe(false)
        expect(x.now).toBe(0)
        expect(x.today).toBe(0)
      } else {
        expect(x.v.length).toBe(2)
        expect(x.state).toBe(true)
      }
    }
    const changed = new Set(seen.filter((x) => x.gap < ANSWER.reach).map((x) => x.film))
    const runs: number[][] = []
    for (const f of [...changed].sort((p, q) => p - q)) {
      const last = runs[runs.length - 1]
      if (last && last[1] === f - 1) last[1] = f
      else runs.push([f, f])
    }
    if (process.env.LAMPS_WAS) console.log('RANGES', changed.size, JSON.stringify(runs))
    if (process.env.LAMPS_WAS) console.log('SEEN', JSON.stringify(seen.filter((x) => x.gap < ANSWER.reach).map((x) => [x.film, x.id, r6(x.gap), x.v[1], r6(x.now)])))
    expect(changed.size).toBe(CHANGED)
    expect(runs).toEqual(RANGES)
    expect(quiet.length).toBe(FRAMES - changed.size)
    const shapes = (dx: number, v: number[]): Shape[] => {
      const n = table.inserts.find((q) => q.id === 'street.insert.3')!
      const R = n.r * BALL
      const f = -4 * BALL
      const win = { id: `insert.${n.id}`, part: 'table-lights', kind: 'disc', x: n.c[0] * BALL - R, y: n.c[1] * BALL - R, w: 2 * R, h: 2 * R, z0: f, z1: f + 3, tone: 'light', v } as Shape
      const ball = { id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: n.c[0] * BALL + dx - BALL / 2, y: n.c[1] * BALL - BALL / 2, w: BALL, h: BALL, z0: f, z1: f + BALL, tone: 'glass' } as Shape
      const lights = { id: 'whole.table-lights.street', part: 'table-lights', kind: 'anchor', x: 0, y: 0, w: 1, h: 1, z0: 0, z1: 0, tone: 'dark', v: [1, 0.18, 0, 0, 0] } as Shape
      return [lights, win, ball]
    }
    const far = shapes(4 * BALL, [1])
    const light = lightAt(far[2]!, context(far))
    for (const l of light.lamps) expect(l.amount).toBe(l.rank)
    expect(onGlass(table.inserts[0]!.r * BALL + BALL / 2)).toBe(0)
    expect(onGlass(table.inserts[0]!.r * BALL)).toBe(1)
    const on = shapes(0, [1, 1])
    const under = lightAt(on[2]!, context(on)).lamps.filter((l) => l.window)
    expect(under.length).toBeGreaterThan(0)
    const nearest = under.reduce((p, q) => (Math.hypot(q.x, q.y) < Math.hypot(p.x, p.y) ? q : p))
    expect(Math.hypot(nearest.x, nearest.y)).toBeLessThan(1)
    expect(nearest.amount).toBeCloseTo(nearest.rank! * (1 - OVER.wall), 9)
    expect(nearest.shine).toBeCloseTo(0.9 * (1 - OVER.show), 9)
  })
})
