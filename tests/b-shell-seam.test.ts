import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { boxOf } from '../src/shell/layout'
import { homeDistance } from '../src/stage/camera'
import { BotDriver } from '../src/stage/bots'
import { BROUGHT, CLEAR, CLOSES, FIGURE_ON, MIDDLE, filmFlow, filmOptions, liveFlow, ScriptDriver, Stage, STAYS_ON, wholeFilmFlow } from '../src/stage/stage'
import type { Driver, DriverView, PageMaker, Pointer, StepIo } from '../src/stage/types'
import { ownButRide, underHand } from './under-hand'

const PER = Math.round(stepHz / 60)
const WHOLE = Math.round(config.film.units.reduce((n, u) => n + u.seconds, 0) * 60)
interface At { i: number; index: number; page: string; turning: boolean; x: number; y: number; z: number; turn: number; rides: boolean; size: number; sx: number; sy: number; fig: { sx: number; sy: number } | null }
interface Seam { from: string; to: string; last: At; first: At; jump: number; rise: number; step: number; steps: number[]; lifted: boolean; turning: At[] }

// Where a place of a page lies on the screen with its slab edge on, as it leaves.
const edgeOn = (at: { x: number; y: number; z: number } | null, scroll: number): { sx: number; sy: number } | null => {
  if (!at) return null
  const k = homeDistance() / (homeDistance() - (540 - (at.y - scroll)))
  return { sx: 960 + (at.x - 960) * k, sy: 540 + at.z * k }
}

const run = (): At[] => {
  const s = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver() })
  const rows: At[] = []
  let index = 0
  for (let i = 0; i < WHOLE; i++) {
    const f = s.frameAt(((i + 1) * PER) / stepHz)
    const a = f.cursor.rides === true && s.page.unit !== 'marketing' ? f.turn : 0
    const v = 540 - (f.cursor.y - f.scroll)
    const page = s.page.unit
    if (rows.length > 0 && rows[rows.length - 1]!.page !== page) index++
    const near = homeDistance() / (homeDistance() - f.cursor.z)
    const fig = edgeOn(s.page.stands?.() ?? null, f.scroll)
    rows.push({ fig, i, index, page, turning: s.turning, x: f.cursor.x, y: 540 - (v * Math.cos(a) - f.cursor.z * Math.sin(a)), z: v * Math.sin(a) + f.cursor.z * Math.cos(a), turn: f.turn, rides: f.cursor.rides === true, size: f.cursor.scale * near, sx: 960 + (f.cursor.x - 960) * near, sy: 540 - v * near })
  }
  return rows
}

const seams = (rows: At[]): Seam[] => {
  const out: Seam[] = []
  for (let k = 1; k < rows.length; k++) {
    const last = rows[k - 1]!
    const first = rows[k]!
    if (last.index === first.index) continue
    const half = rows.filter((r) => r.index === last.index && r.turning && r.i > last.i - 60)
    const before = rows[half[0]!.i - 1]!
    const steps = [before, ...half].slice(1).map((r, j) => Math.hypot(r.sx - [before, ...half][j]!.sx, r.sy - [before, ...half][j]!.sy))
    const lifted = !STAYS_ON.includes(last.page)
    const edge = homeDistance() / (homeDistance() - (540 - last.y))
    const jump = STAYS_ON.includes(last.page) ? Math.hypot(first.x - (960 + (last.x - 960) * edge), 540 - first.y - Math.max(BROUGHT.clear, last.z * edge)) : Math.hypot(first.sx - last.sx, first.sy - last.sy)
    const arriving = rows.filter((r) => r.index === first.index && r.turning && r.i < first.i + 60 && r.turn !== 0)
    out.push({ from: last.page, to: first.page, last, first, jump, rise: Math.abs(first.z - last.z), step: Math.max(...steps), steps, lifted, turning: [before, ...half, ...arriving] })
  }
  return out
}

describe("the film's arrow across every page turn", () => {
  const all = seams(run())
  it('finds a turn after every page of the film but the last', () => {
    expect(all.length).toBe(wholeFilmFlow().length - 1)
  })

  // A page whose arrow stays on it is held to the place where it lay on the screen when its slab stood edge on, within 1 px; a lifted arrow to the largest step of 1/60 s it took in its own leaving half.
  // A page that leaves with a figure drawn in the arrow's place has its own case below: its lifted arrow is not drawn.
  for (const s of all.filter((t) => !FIGURE_ON.includes(t.from))) {
    it(`from ${s.from} to ${s.to} moves no further across the seam than in the largest step of its leaving half`, () => {
      expect(s.jump).toBeLessThanOrEqual(STAYS_ON.includes(s.from) ? 1 : s.step)
    })
  }

  // A lifted arrow stands in the room while the slab turns under it. On every frame of a turn it stands higher than the slab's body under its figure, by the numbers of src/stage/stage.ts,
  // and across the seam it is drawn on the place of the frame before, and on every frame within 2 parts in 100 of the size of the frame before: standing nearer the eye never moves it or makes it larger.
  // The careers page's arrow rides its slab into step 1 and is drawn small with it near edge on: by the Builder's ruling of 17:58 UTC, November 28, it is exempt from the rule of size.
  for (const s of all.filter((t) => t.lifted)) {
    it(`from ${s.from} to ${s.to} the lifted arrow stands clear of the slab on every frame of the turn, and is drawn as large as on the frame before`, () => {
      const frames = s.turning.slice(1)
      expect(frames.length).toBeGreaterThan(30)
      for (const r of frames) {
        expect(r.rides).toBe(false)
        const tilt = Math.abs(r.turn)
        const reach = r.turn < 0 ? CLEAR.under : CLEAR.over
        if (tilt >= CLEAR.from) expect(r.z, `frame ${r.i + 1}`).toBeGreaterThanOrEqual(Math.min(CLEAR.near, reach * Math.tan(tilt)) - 1e-6)
      }
      for (let j = 1; j < s.turning.length; j++) {
        const a = s.turning[j - 1]!
        const b = s.turning[j]!
        if (a.index !== b.index && !FIGURE_ON.includes(s.from)) expect(Math.hypot(b.sx - a.sx, b.sy - a.sy), `frame ${b.i + 1}`).toBeLessThanOrEqual(Math.max(s.step, 1))
        expect(Math.abs(b.size / a.size - 1), `frame ${b.i + 1}`).toBeLessThanOrEqual(0.02)
      }
    })
  }

  // By the Builder's ruling of about 20:38 UTC, November 28 (B4): the boss page leaves with its finish figure drawn in the arrow's place. The Decision page's arrow begins with its middle where the body of that figure lay with its slab edge on,
  // and closes on its own place, 960, 540, by the ease of CLOSES: a first step of 38 px at most, no step larger than the one before, there 14 frames after the first.
  for (const s of all.filter((t) => FIGURE_ON.includes(t.from))) {
    it(`from ${s.from} to ${s.to} the arrow begins where the body of the figure lay and closes on its own place in ${CLOSES.frames} frames`, () => {
      const from = s.last.fig!
      expect(from, 'the page says where its figure stands').not.toBeNull()
      const half = s.turning.filter((r) => r.index === s.first.index)
      expect(half[0]!.i).toBe(s.first.i)
      const mid = (r: At): { sx: number; sy: number } => ({ sx: r.sx + MIDDLE.x * r.size, sy: r.sy + MIDDLE.y * r.size })
      expect(Math.hypot(mid(s.first).sx - from.sx, mid(s.first).sy - from.sy), 'the middle of the arrow on the first arriving frame from the figure').toBeLessThanOrEqual(1)
      const steps = half.slice(1, CLOSES.frames + 1).map((r, j) => Math.hypot(r.sx - half[j]!.sx, r.sy - half[j]!.sy))
      const way = Math.hypot(960 - s.first.sx, 540 - s.first.sy)
      expect(way).toBeGreaterThan(CLOSES.first)
      expect(steps[0]!).toBeLessThanOrEqual(CLOSES.first)
      expect(steps[0]!, 'as steep as a cubic where that keeps the first step under the most').toBeCloseTo(Math.min(CLOSES.first, way * (1 - (1 - 1 / CLOSES.frames) ** 3)), 6)
      for (let j = 1; j < steps.length; j++) expect(steps[j]!, `step ${j + 1}`).toBeLessThanOrEqual(steps[j - 1]! + 1e-9)
      for (const r of half.slice(CLOSES.frames)) expect(Math.hypot(r.sx - 960, r.sy - 540), `frame ${r.i + 1}`).toBeLessThanOrEqual(0.01)
      expect(Math.hypot(half[CLOSES.frames - 1]!.sx - 960, half[CLOSES.frames - 1]!.sy - 540)).toBeLessThanOrEqual(0.1)
    })
  }

  const LEAVE = 0.5
  const make = (id: string): Stage => new Stage({ mode: 'film', flow: filmFlow(id), pages, driver: new ScriptDriver(), film: filmOptions(id) })
  const cut = config.film.units.slice(0, -1).filter((u) => Math.floor(u.seconds) > u.seconds - LEAVE && Math.floor(u.seconds) < u.seconds - 0.2)

  it('has a unit whose leaving half holds a saved state of the stage', () => {
    expect(cut.length).toBeGreaterThan(0)
  })

  for (const u of cut) {
    it(`a piece of ${u.id} that starts from the state saved inside its leaving half draws the arrow where the whole unit does`, () => {
      const whole = make(u.id)
      const times = [0.2, 0.1, 1 / 60].map((back) => u.seconds - back)
      const want = times.map((t) => whole.frameAt(t).cursor)
      const piece = make(u.id)
      piece.restore(whole.checkpoint(Math.floor(u.seconds) * stepHz))
      expect(piece.checkpointSteps()).toEqual([0, Math.floor(u.seconds) * stepHz])
      expect(times.map((t) => piece.frameAt(t).cursor)).toEqual(want)
    })
  }
})

class Seen implements Driver {
  readonly name = 'bot' as const
  at: Pointer | null = null
  constructor(private inner: BotDriver) {}
  input(view: DriverView): Pointer { return (this.at = this.inner.input(view)) }
}

describe('on the running site a hand back that a page turn finds under way', () => {
  for (const bot of ['keen', 'clumsy'] as const) {
    it(`runs on to the pointer through the leaving half: the ${bot} visit, step 1 to step 2`, () => {
      const d = new Seen(new BotDriver(bot, config.seed))
      const s = new Stage({ mode: 'live', flow: liveFlow(), pages, driver: d, seed: config.seed })
      const rows: { page: string; turning: boolean; x: number; y: number; far: number }[] = []
      for (let i = 0; i < 60 * 400 && rows.filter((r) => r.page === 'step2').length < 6; i++) {
        const f = s.frameAt(((i + 1) * PER) / stepHz)
        const y = f.cursor.y - f.scroll
        rows.push({ page: s.page.unit, turning: s.turning, x: f.cursor.x, y, far: Math.hypot(f.cursor.x - d.at!.x, y - d.at!.y) })
      }
      const seam = rows.findIndex((r) => r.page === 'step2')
      let first = seam
      while (rows[first - 1]!.turning) first--
      const step = (k: number): number => Math.hypot(rows[k]!.x - rows[k - 1]!.x, rows[k]!.y - rows[k - 1]!.y)
      expect(seam).toBeGreaterThan(first)
      expect(rows[seam - 1]!.far, 'the arrow from the pointer on the last leaving frame').toBeLessThan(1)
      const before = step(first - 1)
      if (before > 1) for (let k = first; k < first + 5; k++) expect(step(k), `frame ${k + 1}`).toBeGreaterThanOrEqual(before * 0.5)
    })
  }
})

// The keen visitor to the end of the careers page. From the step its leaving half begins the hand is `own`'s: it is given the steps since the seam, -1 before it.
class Hand implements Driver {
  readonly name = 'bot' as const
  at: Pointer | null = null
  private seam = -1
  constructor(private inner: BotDriver, private own: ((after: number, bot: Pointer) => Pointer) | null) {}
  input(view: DriverView): Pointer {
    const bot = this.inner.input(view)
    if (view.page.unit === 'step1' && this.seam < 0) this.seam = view.step
    const mine = this.own && ((view.page.unit === 'marketing' && view.turning) || this.seam >= 0)
    return (this.at = mine ? this.own!(this.seam < 0 ? -1 : view.step - this.seam, bot) : bot)
  }
}

interface Shown { step: number; page: string; turning: boolean; turn: number; sx: number; sy: number; size: number; hx: number; hy: number; hsize: number; lift: number; px: number; py: number; own: boolean; edge: { sx: number; sy: number } }
interface Told { page: string; turning: boolean; pressed: boolean; down: boolean; x: number; y: number }

// `late` holds the end of the careers page back that many steps: a made-up visit, which puts the seam on another phase of the drawn frames.
// `rows` are the drawn frames, `seam` the first of them after the seam's own step, `seat` the first of them 72 steps after it or later, where the turn has ended. `at` is the seam's own step, the first of step 1, on which its slab is edge on: it is not among the rows, also when it is a drawn frame, so that the row before `seam` is the last leaving one on every phase.
const visit = (own: ((after: number, bot: Pointer) => Pointer) | null, told?: Told[], late = 0): { rows: Shown[]; seam: number; seat: number; at: Shown; phase: number } => {
  const d = new Hand(new BotDriver('keen', config.seed), own)
  const spied: Record<string, PageMaker> = { ...pages }
  let stage: Stage | null = null
  if (late > 0) {
    spied.marketing = () => {
      const page = pages.marketing!()
      const done = page.done.bind(page)
      let since = -1
      page.done = () => {
        if (!done()) return false
        if (since < 0) since = stage!.step
        return stage!.step >= since + late
      }
      return page
    }
  }
  if (told) {
    spied.step1 = () => {
      const page = pages.step1!()
      const step = page.step.bind(page)
      page.step = (io: StepIo) => {
        told.push({ page: page.unit, turning: stage!.turning, pressed: io.pressed, down: io.pointer.down, x: io.pointer.x, y: io.pointer.y })
        step(io)
      }
      return page
    }
  }
  const s = (stage = new Stage({ mode: 'live', flow: liveFlow(), pages: spied, driver: d, seed: config.seed }))
  const D = homeDistance()
  const shown = (n: number): Shown => {
    const f = s.frameAt(n / stepHz)
    // The arrow is brought by its middle: every place of a row is the middle's.
    const mid = <T extends { x: number; y: number; scale: number }>(p: T): T => ({ ...p, x: p.x + MIDDLE.x * p.scale, y: p.y + MIDDLE.y * p.scale })
    const c = mid(f.cursor)
    const a = c.rides === true ? f.turn : 0
    const flat = 540 - (c.y - f.scroll)
    const v = flat * Math.cos(a) - c.z * Math.sin(a)
    const z = flat * Math.sin(a) + c.z * Math.cos(a)
    const k = D / (D - z)
    // The hand's own arrow of this frame: the body as it lies on its slab, turned with it.
    const b = mid(s.cursor.pose())
    const flatB = 540 - (b.y - f.scroll)
    const kb = D / (D - (flatB * Math.sin(f.turn) + b.z * Math.cos(f.turn)))
    const ke = D / (D - flat)
    return { step: n, page: s.page.unit, turning: s.turning, turn: f.turn, sx: 960 + (c.x - 960) * k, sy: 540 - v * k, size: c.scale * k, hx: 960 + (b.x - 960) * kb, hy: 540 - (flatB * Math.cos(f.turn) - b.z * Math.sin(f.turn)) * kb, hsize: b.scale * kb, lift: c.z - b.z, px: d.at!.x, py: d.at!.y, own: JSON.stringify({ ...c, z: 0 }) === JSON.stringify({ ...b, z: 0 }), edge: { sx: 960 + (c.x - 960) * ke, sy: 540 + c.z * ke } }
  }
  const rows: Shown[] = []
  let at: Shown | null = null
  let edgeOnStep = -1
  let n = 0
  while (n < 60 * stepHz && rows.filter((r) => r.page === 'step1' && !r.turning).length < 6) {
    n += at === null && s.page.unit === 'marketing' && s.turning ? 1 : PER - (n % PER)
    const r = shown(n)
    if (at === null && r.page === 'step1') {
      at = r
      edgeOnStep = n
    } else if (n % PER === 0) rows.push(r)
  }
  return { rows, seam: rows.findIndex((r) => r.page === 'step1'), seat: rows.findIndex((r) => r.step >= edgeOnStep + SEAT * PER), at: at!, phase: edgeOnStep % PER }
}

const far = (a: { sx: number; sy: number }, b: { sx: number; sy: number }): number => Math.hypot(a.sx - b.sx, a.sy - b.sy)
const stride = (rows: Shown[], k: number): number => far(rows[k]!, rows[k - 1]!)

// The careers page takes the arrow from the hand for its button, so it leaves with the arrow where the page had it. By the Builder's rulings of 20:38, 21:06, 21:29 and 23:32 UTC, November 28, and of the answers to the notes that followed:
// the arriving arrow begins with its middle where the leaving one's middle lay with its slab edge on; it is drawn as far from the hand's own arrow of each frame, as that lies on the coming slab, as the ease leaves of the gap of the first frame; in 14 frames the gap is closed and from then on it is the hand's own arrow.
// The gap's steps hold level and then land as a cubic: they never grow, the last is 1 px at most. The first step on the screen, the slab's carry counted in, is 38 px at most where the gap allows it; a larger gap has a first step of at most 1.5 times its even share.
// `own` says the drawn arrow is the body's pose, as every other turn of the running site draws it, the hop of the seat apart, which is in `lift`.
const SEAT = Math.round(0.6 * 30)
const gapStep = (rows: Shown[], k: number): number => Math.hypot(rows[k]!.sx - rows[k]!.hx - (rows[k - 1]!.sx - rows[k - 1]!.hx), rows[k]!.sy - rows[k]!.hy - (rows[k - 1]!.sy - rows[k - 1]!.hy))
const ownStride = (rows: Shown[], k: number): number => Math.hypot(rows[k]!.hx - rows[k - 1]!.hx, rows[k]!.hy - rows[k - 1]!.hy)
const closes = (rows: Shown[], seam: number, seat: number): number => {
  expect(far(rows[seam]!, rows[seam - 1]!.edge), 'the first arriving frame from the leaving place').toBeLessThanOrEqual(0.01)
  expect(Math.abs(rows[seam]!.size / rows[seam - 1]!.size - 1), 'its size across the seam').toBeLessThanOrEqual(0.02)
  // The step across the seam spans two drawn frames where the seam's own step is one of them, on which the edge on slab shows nothing: 37.155 px over the two against a leaving step of 34.634 px measured there, and 9.491, 18.855 and 28.080 px over one frame against 36.580, 35.965 and 35.315 px on the phases 1 to 3.
  const spans = (rows[seam]!.step - rows[seam - 1]!.step) / PER
  expect(stride(rows, seam), 'the step across the seam against the leaving step before it, for each drawn frame it spans').toBeLessThanOrEqual(stride(rows, seam - 1) * spans)
  expect(rows[seam + CLOSES.frames - 1]!.own, 'still on its way a frame before').toBe(false)
  for (let k = seam + CLOSES.frames; k < rows.length; k++) {
    expect(rows[k]!.own, `frame ${k + 1} is the hand's own arrow`).toBe(true)
    expect(far(rows[k]!, { sx: rows[k]!.hx, sy: rows[k]!.hy }), `frame ${k + 1}`).toBeLessThanOrEqual(1)
    expect(rows[k]!.lift, `the hop on frame ${k + 1}`).toBeGreaterThanOrEqual(0)
    if (k < seat) expect(rows[k]!.lift, `no hop before the seat, frame ${k + 1}`).toBe(0)
  }
  expect(seat - seam, 'frames from the first to the seat').toBeGreaterThanOrEqual(SEAT - 1)
  expect(seat - seam).toBeLessThanOrEqual(SEAT)
  expect(rows[seat]!.turn).toBe(0)
  expect(rows[seat - 1]!.turn).toBeLessThan(0)
  const gap = far(rows[seam]!, { sx: rows[seam]!.hx, sy: rows[seam]!.hy })
  for (let k = seam + 2; k <= seam + CLOSES.frames; k++) expect(gapStep(rows, k), `the gap's step on frame ${k + 1}`).toBeLessThanOrEqual(gapStep(rows, k - 1) + 1e-6)
  expect(gapStep(rows, seam + CLOSES.frames), "the gap's last step").toBeLessThanOrEqual(CLOSES.last + 1e-6)
  expect(gapStep(rows, seam + 1), "the gap's first step").toBeLessThanOrEqual(Math.max(CLOSES.first, (1.5 * gap) / CLOSES.frames) + 1e-6)
  expect(stride(rows, seam + CLOSES.frames) - ownStride(rows, seam + CLOSES.frames), "the glide's last step over the step of the hand's own arrow on that frame").toBeLessThanOrEqual(CLOSES.last + 1e-6)
  return gap
}

// The seam of the careers page falls on whatever step the visit brings it to. The keen visit as it is and three made-up ones, whose careers page ends 1, 2 and 3 steps later, put it on each of the four phases of the drawn frames, and every case runs on all four.
// On the seam's own step the slab is edge on and the arrow lies in it at its own height, straight over the place it left. The first frame of the cases below is the first drawn frame after that step, 1 to 4 steps on; the seam's own step is not among their rows, also when it is drawn.
const LATE = [0, 1, 2, 3]
const named = (late: number): string => (late > 0 ? `; the careers page ended ${late} later` : '; the keen visit as it is')
describe('on the running site the arrow of a page that had taken it comes back to the hand across the turn', () => {
  it('has the seam on each of the four phases, on a drawn frame in one of the visits, and on the seam\'s own step the slab edge on and the arrow in it, at its own height, straight over the place it left', () => {
    const visits = LATE.map((late) => visit(null, undefined, late))
    expect(visits.map((v) => v.phase).sort()).toEqual([0, 1, 2, 3])
    for (const v of visits) {
      expect(v.at.turn, `phase ${v.phase}`).toBeCloseTo(-Math.PI / 2, 9)
      expect(v.at.lift, `phase ${v.phase}`).toBe(0)
      expect(Math.abs(v.at.sx - v.rows[v.seam - 1]!.edge.sx), `phase ${v.phase}`).toBeLessThanOrEqual(1)
      expect(v.rows[v.seam - 1]!.page).toBe('marketing')
    }
  })
  for (const late of LATE) {
    it(`the keen hand, still: it begins where the leaving arrow lay, the first step is 38 px at most with the carry of the slab in it, no step to the seat is larger, none grows but as the step of the hand's own arrow grows, and from 14 frames after the first it is the hand's own arrow${named(late)}`, () => {
      const { rows, seam, seat } = visit(null, undefined, late)
      const gap = closes(rows, seam, seat)
      expect(gap).toBeGreaterThan(160)
      expect(gap).toBeLessThan(180)
      expect(ownStride(rows, seam + 1), 'the carry of the slab on the first frame').toBeGreaterThan(25)
      expect(stride(rows, seam + 1), 'the first step').toBeLessThanOrEqual(CLOSES.first + 1e-6)
      expect(stride(rows, seam + 1), 'the first step').toBeGreaterThan(CLOSES.first - 0.5)
      for (let k = seam + 2; k <= seat; k++) expect(stride(rows, k), `frame ${k + 1}`).toBeLessThanOrEqual(stride(rows, k - 1) + Math.max(0, ownStride(rows, k) - ownStride(rows, k - 1)) + 1e-6)
      for (let k = seam + 2; k <= seat; k++) expect(stride(rows, k), `frame ${k + 1}`).toBeLessThanOrEqual(stride(rows, k - 1) + 0.25)
      for (let k = seam; rows[k]!.turning; k++) expect(Math.hypot(rows[k]!.px - rows[seam]!.px, rows[k]!.py - rows[seam]!.py), 'the hand is still').toBe(0)
    })

    it(`a still hand in the far corner, a gap of about 1340 px: the gap's steps never grow, the first is at most 1.5 times the even share, the last at most 1 px, the drop to the slab's first step at most 2 px, and the hand's own arrow from 14 frames after the first${named(late)}`, () => {
      const corner = { x: 2, y: 1078, down: false }
      const { rows, seam, seat } = visit(() => corner, undefined, late)
      const gap = closes(rows, seam, seat)
      expect(gap).toBeGreaterThan(1325)
      expect(gap).toBeLessThan(1350)
      expect(gapStep(rows, seam + 1)).toBeGreaterThan(gap / CLOSES.frames)
      expect(stride(rows, seam + CLOSES.frames) - stride(rows, seam + CLOSES.frames + 1), 'the drop').toBeLessThanOrEqual(2)
      for (let k = seam + 1; k <= seat; k++) expect(Math.abs(rows[k]!.size / rows[k - 1]!.size - 1), `the size on frame ${k + 1}`).toBeLessThanOrEqual(0.03)
    })

    it(`a still hand at 300, 900, a gap of about 920 px: the same bars${named(late)}`, () => {
      const { rows, seam, seat } = visit(() => ({ x: 300, y: 900, down: false }), undefined, late)
      const gap = closes(rows, seam, seat)
      expect(gap).toBeGreaterThan(905)
      expect(gap).toBeLessThan(935)
      expect(stride(rows, seam + CLOSES.frames) - stride(rows, seam + CLOSES.frames + 1), 'the drop').toBeLessThanOrEqual(2)
    })

    it(`still hands on a grid of 5 by 5 over the screen: the same bars on every one, and the first step on the screen is 38 px at most wherever the gap is under 442 px and the carry of the slab leaves room${named(late)}`, () => {
      let room = 0
      for (let y = 0; y <= 1080; y += 270) {
        for (let x = 0; x <= 1920; x += 480) {
          const at = { x: Math.min(1918, Math.max(2, x)), y: Math.min(1078, Math.max(2, y)), down: false }
          const { rows, seam, seat } = visit(() => at, undefined, late)
          const gap = closes(rows, seam, seat)
          if (gap > 442 || ownStride(rows, seam + 1) > CLOSES.first - 4) continue
          room++
          expect(stride(rows, seam + 1), `the first step with the hand at ${at.x}, ${at.y}`).toBeLessThanOrEqual(CLOSES.first + 0.5)
        }
      }
      expect(room).toBeGreaterThan(2)
    }, 120000)

    it(`a hand that moves 20 px a frame while the arrow closes: the gap's steps never grow, and from 14 frames after the first the arrow is the hand's own arrow of that frame, on every frame${named(late)}`, () => {
      const from = { x: 400, y: 800 }
      const { rows, seam, seat } = visit((after) => ({ x: from.x + 4 * Math.max(0, after), y: from.y - 3 * Math.max(0, after), down: false }), undefined, late)
      for (let k = seam + 1; k <= seam + CLOSES.frames + 12; k++) expect(Math.hypot(rows[k]!.px - rows[k - 1]!.px, rows[k]!.py - rows[k - 1]!.py), 'the hand moves').toBeCloseTo(20, 6)
      expect(far(rows[seam + 6]!, { sx: rows[seam + 6]!.hx, sy: rows[seam + 6]!.hy }), 'still on its way at 6 frames').toBeGreaterThan(20)
      for (let k = seam + CLOSES.frames + 1; k <= seam + CLOSES.frames + 12; k++) expect(far({ sx: rows[k]!.hx, sy: rows[k]!.hy }, { sx: rows[k - 1]!.hx, sy: rows[k - 1]!.hy }), 'the hand\'s own arrow moves too').toBeGreaterThan(5)
      closes(rows, seam, seat)
    })

    it(`a press made while the arrow closes is not taken where the arrow is drawn: the page is told no press through the turn, and one still held when the turn ends is told at the hand${named(late)}`, () => {
      const at = (after: number): boolean => after >= 5 * PER
      const still = { x: 960, y: 247 }
      const brief: Told[] = []
      const short = visit((after) => ({ ...still, down: at(after) && after < 9 * PER }), brief, late)
      expect(far(short.rows[short.seam + 5]!, { sx: short.rows[short.seam + 5]!.hx, sy: short.rows[short.seam + 5]!.hy }), "the arrow from the hand's own when the button goes down").toBeGreaterThan(50)
      const through = brief.filter((t) => t.turning)
      expect(through.length).toBeGreaterThanOrEqual(30 * PER)
      expect(through.some((t) => t.pressed || t.down)).toBe(false)
      expect(brief.some((t) => t.pressed)).toBe(false)
      const held: Told[] = []
      const long = visit((after) => ({ ...still, down: at(after) }), held, late)
      expect(held.filter((t) => t.turning).some((t) => t.pressed || t.down)).toBe(false)
      const first = held.find((t) => t.pressed)!
      expect(first, 'the press, once the page is seated').toBeDefined()
      expect(first.turning).toBe(false)
      expect(long.rows[long.seam]!.px).toBe(still.x)
      expect(Math.hypot(first.x - still.x, first.y - still.y), 'the press from the hand').toBeLessThanOrEqual(1)
      expect(held.filter((t) => t.down).every((t) => Math.hypot(t.x - still.x, t.y - still.y) <= 1), 'every step the button is told down, at the hand').toBe(true)
    })
  }
})

// The keen visitor to the end of the boss page, which leaves with its finish figure drawn in the arrow's place. `mid` is the middle of the arrow as drawn, `own` that of the hand's own arrow of the step.
// `late` holds the end of the boss page back that many steps: a made-up visit, which puts the seam on another phase of the drawn frames. A drawn frame is a step that PER divides.
// `at` is the seam's own step, the first of the Decision page, on which its slab is edge on. `early` are the steps after it up to the first drawn one, `rows` the drawn frames from that one on. `fig` is the place of the figure on the last step of the boss page.
// `is` says the drawn arrow is the hand's own, its height apart and the slide of the thing under the hand apart: by the Builder's ruling of 18:35 UTC, November 29, an arrow that lies on a thing takes the thing's whole motion on the seat, and its y is held to the view's own slide (ownButRide), and `own` is the middle of the hand's own arrow carried by that slide, so that the 1 px between the two is asked as before.
interface Stood { step: number; turn: number; rides: boolean; mid: { sx: number; sy: number }; own: { sx: number; sy: number }; is: boolean; lift: number }
interface Arrives { late: number; phase: number; fig: { sx: number; sy: number } | null; at: Stood; early: Stood[]; rows: Stood[] }
// Steps the visit is run on at a time before the boss page turns away, fewer than a turn has.
const LEAP = 48
// px, by how much a step of the arrow may grow over what the step of the hand's own arrow grows. The slab's turn on the drawn frames differs with the phase: 0.026, 0.038, 0.049 and 0.060 px measured on phases 0 to 3.
const GROWS = 0.1
// px, by how much a step of the arrow may grow in all, the growth of the hand's own arrow's step in it: 0.168, 0.193, 0.228 and 0.254 px measured on phases 0 to 3.
const GROWS_IN_ALL = 0.3
const toDecision = (late: number): Arrives => {
  let stage: Stage | null = null
  const held: Record<string, PageMaker> = { ...pages }
  held.step4 = () => {
    const page = pages.step4!()
    const done = page.done.bind(page)
    let since = -1
    page.done = () => {
      if (!done()) return false
      if (since < 0) since = stage!.step
      return stage!.step >= since + late
    }
    return page
  }
  const s = (stage = new Stage({ mode: 'live', flow: liveFlow(), pages: held, driver: new BotDriver('keen', config.seed), seed: config.seed }))
  const D = homeDistance()
  const mid = (c: { x: number; y: number; z: number; scale: number }, a: number, scroll: number): { sx: number; sy: number } => {
    const flat = 540 - (c.y + MIDDLE.y * c.scale - scroll)
    const k = D / (D - (flat * Math.sin(a) + c.z * Math.cos(a)))
    return { sx: 960 + (c.x + MIDDLE.x * c.scale - 960) * k, sy: 540 - (flat * Math.cos(a) - c.z * Math.sin(a)) * k }
  }
  const shown = (n: number): Stood => {
    const f = s.frameAt(n / stepHz)
    const b = s.cursor.pose()
    return { step: n, turn: f.turn, rides: f.cursor.rides === true, mid: mid(f.cursor, f.cursor.rides === true ? f.turn : 0, f.scroll), own: mid({ ...b, y: b.y - underHand(f, b.x, b.y).slide }, f.turn, f.scroll), is: ownButRide(f, f.cursor, b, (c, o) => JSON.stringify({ ...c, z: 0 }) === JSON.stringify({ ...o, z: 0 })), lift: f.cursor.z - b.z }
  }
  let n = 0
  let fig: { sx: number; sy: number } | null = null
  while (s.page.unit !== 'decision' && n < 4 * 60 * stepHz) {
    fig = edgeOn(s.page.stands?.() ?? null, s.page.scroll())
    n += s.page.unit === 'boss' && s.turning ? 1 : LEAP
    s.goto(n)
  }
  const at = shown(n)
  const early: Stood[] = []
  for (let k = n + 1; k % PER !== 0; k++) early.push(shown(k))
  const rows: Stood[] = []
  for (let k = n + PER - (n % PER); rows.filter((r) => r.turn === 0).length < 4; k += PER) rows.push(shown(k))
  return { late, phase: n % PER, fig, at, early, rows }
}

// By the same ruling, on the running site: the Decision page's arrow begins with its middle where the body of the boss page's figure lay with its slab edge on, and closes on the hand's own arrow as the careers turn does.
// The seam falls on whatever step the visit brings it to, on a drawn frame or between two. The stage counts from the seam's own step: on that step the coming slab is exactly edge on, the arrow lies in it at its own height, straight over the figure's place, and so not on it up and down;
// from the step after to the first drawn frame, 1 to 4 steps on, the arrow lies on the figure's place; the fourteen frames are counted from that frame, and its fourteenth is the last that is not the hand's own arrow.
// So the first drawn frame of the Decision page is the seam itself when the seam falls on a drawn frame, the slab edge on; else it is the frame that first shows the arrow on the figure's place, the slab up to 3 steps of its turn from edge on.
// The visit as it is and three made-up ones, whose boss page ends 1, 2 and 3 steps later, put the seam on each of the four phases.
describe('on the running site the arrow of the Decision page comes from the figure of the boss page, on whatever step the seam falls', () => {
  const visits = [0, 1, 2, 3].map(toDecision)
  const each = (name: string, check: (v: Arrives) => void): void => {
    for (const v of visits) it(`${name}, the seam ${v.phase} steps after a drawn frame${v.late > 0 ? `, the boss page ended ${v.late} later` : ', the keen visit as it is'}`, () => check(v))
  }
  it('has the seam on each of the four phases, on a drawn frame in one of the visits', () => {
    expect(visits.map((v) => v.phase).sort()).toEqual([0, 1, 2, 3])
    expect(visits[0]!.late).toBe(0)
  })
  each('finds the figure on the last step of the boss page, and on the seam\'s own step the slab edge on and the arrow in it, at its own height, straight over the place of the figure', (v) => {
    expect(v.fig).not.toBeNull()
    expect(v.at.turn).toBeCloseTo(-Math.PI / 2, 9)
    expect(v.at.rides).toBe(true)
    expect(v.at.lift).toBe(0)
    expect(Math.abs(v.at.mid.sx - v.fig!.sx)).toBeLessThanOrEqual(1)
  })
  each('lies on the place of the figure within 1 px on every step after the seam\'s own up to the first drawn frame, and on that frame', (v) => {
    expect(v.early.length).toBe(PER - 1 - v.phase)
    expect(v.rows[0]!.step - v.at.step).toBe(PER - v.phase)
    for (const r of [...v.early, v.rows[0]!]) {
      expect(r.rides, `step ${r.step - v.at.step}`).toBe(true)
      expect(Math.hypot(r.mid.sx - v.fig!.sx, r.mid.sy - v.fig!.sy), `step ${r.step - v.at.step}`).toBeLessThanOrEqual(1)
    }
  })
  each(`is the hand's own arrow from ${CLOSES.frames} frames after the first drawn frame, through the seat and after, and lies no higher over its slab than that one before the seat`, (v) => {
    const rows = v.rows
    expect(rows[CLOSES.frames - 1]!.is).toBe(false)
    for (let k = CLOSES.frames; k < rows.length; k++) {
      expect(rows[k]!.is, `frame ${k + 1}`).toBe(true)
      expect(Math.hypot(rows[k]!.mid.sx - rows[k]!.own.sx, rows[k]!.mid.sy - rows[k]!.own.sy)).toBeLessThanOrEqual(1)
      expect(rows[k]!.lift).toBeGreaterThanOrEqual(0)
    }
    const seated = v.at.step + SEAT * PER
    for (const r of rows.filter((r) => r.step < seated)) expect(r.lift, `step ${r.step - v.at.step}`).toBe(0)
    expect(rows.find((r) => r.step >= seated)!.turn).toBe(0)
    expect(rows.filter((r) => r.step < seated).every((r) => r.turn < 0)).toBe(true)
  })
  each(`takes no step over 38 px from the first frame that shows it to the seat, none grows by more than the step of the hand's own arrow grows and ${GROWS} px, none by more than ${GROWS_IN_ALL} px in all, and the steps of the gap between the two never grow`, (v) => {
    const rows = v.rows
    const steps: number[] = []
    const own: number[] = []
    const gaps: number[] = []
    for (let k = 1; k < SEAT; k++) {
      steps.push(Math.hypot(rows[k]!.mid.sx - rows[k - 1]!.mid.sx, rows[k]!.mid.sy - rows[k - 1]!.mid.sy))
      own.push(Math.hypot(rows[k]!.own.sx - rows[k - 1]!.own.sx, rows[k]!.own.sy - rows[k - 1]!.own.sy))
      gaps.push(Math.hypot(rows[k]!.mid.sx - rows[k]!.own.sx - (rows[k - 1]!.mid.sx - rows[k - 1]!.own.sx), rows[k]!.mid.sy - rows[k]!.own.sy - (rows[k - 1]!.mid.sy - rows[k - 1]!.own.sy)))
    }
    expect(Math.max(...steps)).toBeLessThanOrEqual(CLOSES.first + 1e-6)
    for (let k = 1; k < steps.length; k++) expect(steps[k]!, `step ${k + 1}`).toBeLessThanOrEqual(steps[k - 1]! + Math.max(0, own[k]! - own[k - 1]!) + GROWS)
    for (let k = 1; k < steps.length; k++) expect(steps[k]!, `step ${k + 1}`).toBeLessThanOrEqual(steps[k - 1]! + GROWS_IN_ALL)
    for (let k = 1; k < CLOSES.frames; k++) expect(gaps[k]!, `the gap's step ${k + 1}`).toBeLessThanOrEqual(gaps[k - 1]! + 1e-6)
    expect(gaps[CLOSES.frames - 1]!).toBeLessThanOrEqual(CLOSES.last)
  })
})

// By the Builder's ruling of 03:19 UTC, November 29, on change note 002 B9: under a hand that has the arrow, step 1 and step 2 leave with the arrow riding its slab, and a slab changes sides at the seam, so the arrow went up to 262 px over the screen between two frames. The place it lay on with its slab edge on is now where the arrow of the coming page begins, and it closes on the hand's own arrow as after the careers page.
// The seam is put on the four phases by ending the page 0 to 3 steps later. A row is a drawn frame; the seam's own step is kept apart, as it is a drawn frame in one visit of the four.
// `own` says the drawn arrow is the hand's own, its height apart and the slide of the thing under the hand apart, held to the view's own slide as for the Decision page above (ownButRide).
interface Drawn { step: number; page: string; turning: boolean; turn: number; rides: boolean; sx: number; sy: number; lift: number; cap: number; z: number; x: number; y: number; own: boolean; edge: { sx: number; sy: number } }
interface Across { late: number; phase: number; at: Drawn; left: Drawn; before: Drawn; leaving: Drawn[]; arriving: Drawn[]; after: Drawn[]; cap: { x: number; y: number; w: number; h: number } }
const OVER = 1.5
// The least height of the arrow over the face while its tip is over the cap of Continue: half the 12 px it stands at on the pressed cap.
const CAP = 6
const across = (bot: 'keen' | 'clumsy' | 'random' | 'skipper', unit: 'step1' | 'step2' | 'pinball', late: number): Across => {
  const id = unit === 'pinball' ? 'step3' : unit
  let stage: Stage | null = null
  const held: Record<string, PageMaker> = { ...pages }
  let cap = { x: 0, y: 0, w: 0, h: 0 }
  held[id] = () => {
    const page = pages[id]!()
    cap = boxOf(page.layout, unit === 'pinball' ? 'go-cap' : 'continue-cap')
    const done = page.done.bind(page)
    let since = -1
    page.done = () => {
      if (!done()) return false
      if (since < 0) since = stage!.step
      return stage!.step >= since + late
    }
    return page
  }
  const s = (stage = new Stage({ mode: 'live', flow: liveFlow(), pages: held, driver: new BotDriver(bot, config.seed), seed: config.seed }))
  const D = homeDistance()
  const shown = (n: number): Drawn => {
    const f = s.frameAt(n / stepHz)
    const c = f.cursor
    const b = s.cursor.pose()
    const a = c.rides === true ? f.turn : 0
    const flat = 540 - (c.y + MIDDLE.y * c.scale - f.scroll)
    const k = D / (D - (flat * Math.sin(a) + c.z * Math.cos(a)))
    const ke = D / (D - (540 - (b.y + MIDDLE.y * b.scale - f.scroll)))
    return { step: n, page: s.page.unit, turning: s.turning, turn: f.turn, rides: c.rides === true, sx: 960 + (c.x + MIDDLE.x * c.scale - 960) * k, sy: 540 - (flat * Math.cos(a) - c.z * Math.sin(a)) * k, lift: c.z - b.z, cap: underHand(f, b.x, b.y).lift, z: c.z, x: c.x, y: c.y, own: ownButRide(f, c, b, (d, o) => JSON.stringify({ ...d, z: 0, rides: true }) === JSON.stringify({ ...o, z: 0, rides: true })), edge: { sx: 960 + (b.x + MIDDLE.x * b.scale - 960) * ke, sy: 540 + b.z * ke } }
  }
  const rows: Drawn[] = []
  let at: Drawn | null = null
  let left: Drawn | null = null
  let last: Drawn | null = null
  let n = 0
  while (n < 400 * stepHz && !(at && rows.length > 4 && rows.slice(-4).every((r) => r.step > at!.step && !r.turning))) {
    n += at === null && s.page.unit === unit && s.turning ? 1 : PER - (n % PER)
    const r = shown(n)
    if (at === null && last?.page === unit && r.page !== unit) {
      at = r
      left = last
    } else if (n % PER === 0 && (r.page === unit || at)) rows.push(r)
    last = r
  }
  const seam = rows.findIndex((r) => r.step > at!.step)
  let first = seam
  while (rows[first - 1]!.turning) first--
  const arriving = rows.slice(seam).filter((r) => r.turning)
  return { late, phase: at!.step % PER, at: at!, left: left!, before: rows[first - 1]!, leaving: rows.slice(first, seam), arriving, after: rows.slice(seam + arriving.length), cap }
}

describe('on the running site the arrow under a hand that has it is carried across the turns of step 1 and step 2, on whatever step the seam falls', () => {
  for (const bot of ['keen', 'clumsy'] as const) {
    for (const unit of ['step1', 'step2'] as const) {
      const visits = LATE.map((late) => across(bot, unit, late))
      const name = `the ${bot} visit, ${unit} to the next page`
      const told: Record<string, unknown> = {}
      it(`${name}: the seam falls on each of the four phases, and on its own step the coming slab is edge on with the arrow in it at its own height, straight over the place it left`, () => {
        expect(visits.map((v) => v.phase).sort()).toEqual([0, 1, 2, 3])
        for (const v of visits) {
          expect(v.at.turn, `phase ${v.phase}`).toBeCloseTo(-Math.PI / 2, 9)
          expect(v.at.rides, `phase ${v.phase}`).toBe(true)
          expect(v.at.lift, `phase ${v.phase}`).toBe(0)
          expect(Math.abs(v.at.sx - v.left.edge.sx), `phase ${v.phase}`).toBeLessThanOrEqual(1)
        }
      })
      for (const v of visits) {
        const steps = (rows: Drawn[], from: Drawn): number[] => rows.map((r, k) => far(r, k ? rows[k - 1]! : from))
        const largest = Math.max(...steps(v.leaving, v.before))
        const last = v.leaving[v.leaving.length - 1]!
        const drawnOn = v.phase === 0
        it(`${name}, phase ${v.phase}: the arrow begins where it lay with its slab edge on, the step across the seam is no larger than the largest step of the leaving half for each drawn frame it spans, and no step of the arriving half is over ${OVER} times that step`, () => {
          const begins = v.arriving[0]!
          expect(far(begins, v.left.edge)).toBeLessThanOrEqual(0.01)
          const spans = (begins.step - last.step) / PER
          expect(spans).toBe(drawnOn ? 2 : 1)
          expect(far(begins, last)).toBeLessThanOrEqual(largest * spans)
          const coming = steps(v.arriving, begins).slice(1)
          expect(Math.max(...coming)).toBeLessThanOrEqual(OVER * largest)
          if (drawnOn) expect(far(begins, v.at)).toBeLessThanOrEqual(OVER * largest)
          told[`phase ${v.phase}`] = { seam: v.at.step, across: far(begins, last), largest, most: Math.max(...coming), ...(drawnOn ? { onto: far(v.at, last), off: far(begins, v.at) } : {}) }
        })
        it(`${name}, phase ${v.phase}: through the leaving half the arrow is the hand's own, riding its slab, on the cap of Continue wherever its tip is over it; through the arriving half it rides the coming slab over its face, as high as the hand's own arrow; from ${CLOSES.frames} frames after the first it is the hand's own arrow`, () => {
          const over = (r: Drawn): boolean => r.x >= v.cap.x && r.x <= v.cap.x + v.cap.w && r.y >= v.cap.y && r.y <= v.cap.y + v.cap.h
          expect(v.before.own).toBe(true)
          for (const r of v.leaving) {
            expect(r.own, `step ${r.step}`).toBe(true)
            expect(r.rides, `step ${r.step}`).toBe(true)
            expect(r.z, `step ${r.step}`).toBeGreaterThan(over(r) ? CAP : 0)
          }
          expect(over(last)).toBe(true)
          for (const r of [v.at, ...v.arriving]) {
            expect(r.rides, `step ${r.step}`).toBe(true)
            // The arrow stands as high as the hand's own arrow on the thing the hand lies on. Steps 1 and 2 have one action row, so a hand that pressed Continue on step 1 lies on the cap of step 2's Continue
            // as step 2 comes in, and that cap hops on the seat: the arrow is then as high over the hand's own as the cap is off the page on that frame (underHand, worked out as the view draws the cap).
            // Where nothing loose lies under the hand that is 0, and 0 is asked to the bit as before; over a cap the two are the same number but for the last bits of two sums, and 1e-9 px holds that.
            if (r.cap === 0) expect(r.lift, `step ${r.step}`).toBe(0)
            else expect(Math.abs(r.lift - r.cap), `step ${r.step}`).toBeLessThan(1e-9)
            expect(r.z, `step ${r.step}`).toBeGreaterThan(0)
          }
          expect(v.arriving[CLOSES.frames - 1]!.own).toBe(false)
          for (const r of [...v.arriving.slice(CLOSES.frames), ...v.after]) expect(r.own, `step ${r.step}`).toBe(true)
          expect(v.after.length).toBe(4)
        })
      }
      it(`${name}: says what it measured`, () => {
        console.log(`carried across, ${bot}, ${unit}`, JSON.stringify(told))
        expect(Object.keys(told).length).toBe(4)
      })
    }
  }
})

// By the Builder's order of 03:50 UTC, November 29: step 3 leaves to the boss page the same way. The keen and the clumsy visit see the page's film out and press Continue on its result card; the random and the skipper visit leave it by the skip. The skipper's jump was under its largest leaving step before, and has to stay there.
describe('on the running site the arrow under a hand that has it is carried across the turn of step 3 to the boss page, on whatever step the seam falls', () => {
  for (const bot of ['keen', 'clumsy', 'random', 'skipper'] as const) {
    const visits = LATE.map((late) => across(bot, 'pinball', late))
    const name = `the ${bot} visit, step 3 to the boss page`
    const told: Record<string, unknown> = {}
    it(`${name}: the seam falls on each of the four phases, and on its own step the coming slab is edge on with the arrow in it at its own height`, () => {
      expect(visits.map((v) => v.phase).sort()).toEqual([0, 1, 2, 3])
      for (const v of visits) {
        expect(v.at.page, `phase ${v.phase}`).toBe('boss')
        expect(v.at.turn, `phase ${v.phase}`).toBeCloseTo(-Math.PI / 2, 9)
        expect(v.at.rides, `phase ${v.phase}`).toBe(true)
        expect(v.at.lift, `phase ${v.phase}`).toBe(0)
      }
    })
    for (const v of visits) {
      const steps = (rows: Drawn[], from: Drawn): number[] => rows.map((r, k) => far(r, k ? rows[k - 1]! : from))
      const largest = Math.max(...steps(v.leaving, v.before))
      const last = v.leaving[v.leaving.length - 1]!
      const drawnOn = v.phase === 0
      it(`${name}, phase ${v.phase}: the arrow begins where it lay with its slab edge on, and the step across the seam is no larger than the largest step of the leaving half${bot === 'skipper' ? '' : ' for each drawn frame it spans'}`, () => {
        const begins = v.arriving[0]!
        expect(far(begins, v.left.edge)).toBeLessThanOrEqual(0.01)
        const spans = (begins.step - last.step) / PER
        expect(spans).toBe(drawnOn ? 2 : 1)
        const next = bot === 'skipper' && drawnOn ? v.at : begins
        expect(far(next, last)).toBeLessThanOrEqual(bot === 'skipper' ? largest : largest * spans)
        told[`phase ${v.phase}`] = { seam: v.at.step, across: far(begins, last), largest, ...(drawnOn ? { onto: far(v.at, last), off: far(begins, v.at) } : {}) }
      })
      it(`${name}, phase ${v.phase}: through the leaving half the arrow is the hand's own, riding its slab; through the arriving half it rides the coming slab over its face, as high as the hand's own arrow; from ${CLOSES.frames} frames after the first it is the hand's own arrow`, () => {
        expect(v.before.own).toBe(true)
        expect(v.leaving.length).toBe(30)
        for (const r of v.leaving) {
          expect(r.own, `step ${r.step}`).toBe(true)
          expect(r.rides, `step ${r.step}`).toBe(true)
        }
        for (const r of [v.at, ...v.arriving]) {
          expect(r.rides, `step ${r.step}`).toBe(true)
          expect(r.lift, `step ${r.step}`).toBe(0)
          expect(r.z, `step ${r.step}`).toBeGreaterThan(0)
        }
        expect(v.arriving[CLOSES.frames - 1]!.own).toBe(false)
        for (const r of [...v.arriving.slice(CLOSES.frames), ...v.after]) expect(r.own, `step ${r.step}`).toBe(true)
      })
    }
    it(`${name}: says what it measured`, () => {
      console.log(`carried across, ${bot}, step 3`, JSON.stringify(told))
      expect(Object.keys(told).length).toBe(4)
    })
  }
})
