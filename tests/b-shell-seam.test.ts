import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { homeDistance } from '../src/stage/camera'
import { BotDriver } from '../src/stage/bots'
import { BROUGHT, CLEAR, CLOSES, FIGURE_ON, MIDDLE, filmFlow, filmOptions, liveFlow, ScriptDriver, Stage, STAYS_ON, wholeFilmFlow } from '../src/stage/stage'
import type { Driver, DriverView, PageMaker, Pointer, StepIo } from '../src/stage/types'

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
      expect(steps[0]!, 'as steep as a cubic where that keeps the first step under the most').toBeCloseTo(Math.min(CLOSES.first, way * (1 - (1 - 1 / CLOSES.frames) ** CLOSES.steep)), 6)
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
    it(`runs on to the pointer through the leaving half and the arrow comes in where it is: the ${bot} visit, step 1 to step 2`, () => {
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
      let largest = 0
      for (let k = first; k < seam; k++) largest = Math.max(largest, step(k))
      expect(step(seam), 'the jump across the seam').toBeLessThanOrEqual(Math.max(largest, 1))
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

interface Shown { page: string; turning: boolean; turn: number; sx: number; sy: number; size: number; hx: number; hy: number; hsize: number; lift: number; px: number; py: number; own: boolean; edge: { sx: number; sy: number } }
interface Told { page: string; turning: boolean; pressed: boolean; down: boolean; x: number; y: number }

const visit = (own: ((after: number, bot: Pointer) => Pointer) | null, told?: Told[]): { rows: Shown[]; seam: number } => {
  const d = new Hand(new BotDriver('keen', config.seed), own)
  const spied: Record<string, PageMaker> = { ...pages }
  let stage: Stage | null = null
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
  const rows: Shown[] = []
  for (let i = 0; i < 60 * 60 && rows.filter((r) => r.page === 'step1' && !r.turning).length < 6; i++) {
    const f = s.frameAt(((i + 1) * PER) / stepHz)
    const c = f.cursor
    const a = c.rides === true ? f.turn : 0
    const flat = 540 - (c.y - f.scroll)
    const v = flat * Math.cos(a) - c.z * Math.sin(a)
    const z = flat * Math.sin(a) + c.z * Math.cos(a)
    const k = D / (D - z)
    // The hand's own arrow of this frame: the body as it lies on its slab, turned with it.
    const b = s.cursor.pose()
    const flatB = 540 - (b.y - f.scroll)
    const kb = D / (D - (flatB * Math.sin(f.turn) + b.z * Math.cos(f.turn)))
    const ke = D / (D - flat)
    rows.push({ page: s.page.unit, turning: s.turning, turn: f.turn, sx: 960 + (c.x - 960) * k, sy: 540 - v * k, size: c.scale * k, hx: 960 + (b.x - 960) * kb, hy: 540 - (flatB * Math.cos(f.turn) - b.z * Math.sin(f.turn)) * kb, hsize: b.scale * kb, lift: c.z - b.z, px: d.at!.x, py: d.at!.y, own: JSON.stringify({ ...c, z: 0 }) === JSON.stringify({ ...b, z: 0 }), edge: { sx: 960 + (c.x - 960) * ke, sy: 540 + c.z * ke } })
  }
  return { rows, seam: rows.findIndex((r) => r.page === 'step1') }
}

const far = (a: { sx: number; sy: number }, b: { sx: number; sy: number }): number => Math.hypot(a.sx - b.sx, a.sy - b.sy)
const stride = (rows: Shown[], k: number): number => far(rows[k]!, rows[k - 1]!)

// The careers page takes the arrow from the hand for its button, so it leaves with the arrow where the page had it. By the Builder's rulings of 20:38 and 21:06 UTC, November 28, and of the answer to the note of 21:27:
// the arriving arrow begins where the leaving one lay with its slab edge on and closes, in 14 frames, on the hand's own arrow of each frame as it lies on the coming slab; from then on it is the hand's own arrow.
// `own` says the drawn arrow is the body's pose, as every other turn of the running site draws it, the hop of the seat apart, which is in `lift`.
const SEAT = Math.round(0.6 * 30)
const closes = (rows: Shown[], seam: number): void => {
  expect(far(rows[seam]!, rows[seam - 1]!.edge), 'the first arriving frame from the leaving place').toBeLessThanOrEqual(0.01)
  expect(Math.abs(rows[seam]!.size / rows[seam - 1]!.size - 1), 'its size across the seam').toBeLessThanOrEqual(0.02)
  expect(rows[seam + CLOSES.frames - 1]!.own, 'still on its way a frame before').toBe(false)
  for (let k = seam + CLOSES.frames; k < rows.length; k++) {
    expect(rows[k]!.own, `frame ${k + 1} is the hand's own arrow`).toBe(true)
    expect(far(rows[k]!, { sx: rows[k]!.hx, sy: rows[k]!.hy }), `frame ${k + 1}`).toBeLessThanOrEqual(1)
    expect(rows[k]!.lift, `the hop on frame ${k + 1}`).toBeGreaterThanOrEqual(0)
    if (k < seam + SEAT) expect(rows[k]!.lift, `no hop before the seat, frame ${k + 1}`).toBe(0)
  }
  expect(rows[seam + SEAT]!.turn).toBe(0)
  expect(rows[seam + SEAT - 1]!.turn).toBeLessThan(0)
}

describe('on the running site the arrow of a page that had taken it comes back to the hand across the turn', () => {
  it('the keen hand, still, 346 px from where the arrow will lie: it begins where the leaving arrow lay, no step to the seat is over 40 px or larger than the one before, and from 14 frames after the first it is the hand\'s own arrow', () => {
    const { rows, seam } = visit(null)
    const left = rows[seam - 1]!.edge
    const way = far(left, rows[seam + SEAT]!)
    expect(way).toBeGreaterThan(340)
    expect(way).toBeLessThan(352)
    closes(rows, seam)
    for (let k = seam; k <= seam + SEAT; k++) expect(stride(rows, k), `frame ${k + 1}`).toBeLessThanOrEqual(40)
    expect(stride(rows, seam + 1), 'the first step').toBeLessThanOrEqual(CLOSES.first)
    for (let k = seam + 2; k <= seam + SEAT; k++) expect(stride(rows, k), `frame ${k + 1}`).toBeLessThanOrEqual(stride(rows, k - 1) + 1e-6)
    for (let k = seam; rows[k]!.turning; k++) expect(Math.hypot(rows[k]!.px - rows[seam]!.px, rows[k]!.py - rows[seam]!.py), 'the hand is still').toBe(0)
  })

  it('a still hand in the far corner, about 1245 px: fourteen steps that are near even, none to the seat larger than the one before by more than 1.5 px, and the hand\'s own arrow from 14 frames after the first', () => {
    const corner = { x: 2, y: 1078, down: false }
    const { rows, seam } = visit(() => corner)
    const way = far(rows[seam - 1]!.edge, rows[seam + SEAT]!)
    expect(way).toBeGreaterThan(1235)
    expect(way).toBeLessThan(1255)
    closes(rows, seam)
    const steps = Array.from({ length: CLOSES.frames }, (_, n) => stride(rows, seam + 1 + n))
    const mean = steps.reduce((t, x) => t + x, 0) / steps.length
    for (const x of steps) expect(Math.abs(x - mean)).toBeLessThanOrEqual(6)
    for (let k = seam + 2; k <= seam + SEAT; k++) expect(stride(rows, k), `frame ${k + 1}`).toBeLessThanOrEqual(stride(rows, k - 1) + 1.5)
    for (let k = seam + 1; k <= seam + SEAT; k++) expect(Math.abs(rows[k]!.size / rows[k - 1]!.size - 1), `the size on frame ${k + 1}`).toBeLessThanOrEqual(0.03)
  })

  it('a still hand about 900 px away: no step to the seat is larger than the one before by more than 1.5 px, and the hand\'s own arrow from 14 frames after the first', () => {
    const { rows, seam } = visit(() => ({ x: 300, y: 900, down: false }))
    const way = far(rows[seam - 1]!.edge, rows[seam + SEAT]!)
    expect(way).toBeGreaterThan(880)
    expect(way).toBeLessThan(920)
    closes(rows, seam)
    for (let k = seam + 2; k <= seam + SEAT; k++) expect(stride(rows, k), `frame ${k + 1}`).toBeLessThanOrEqual(stride(rows, k - 1) + 1.5)
  })

  it('a hand that moves 20 px a frame while the arrow closes: from 14 frames after the first the arrow is the hand\'s own arrow of that frame, on every frame', () => {
    const from = { x: 400, y: 800 }
    const { rows, seam } = visit((after) => ({ x: from.x + 4 * Math.max(0, after), y: from.y - 3 * Math.max(0, after), down: false }))
    for (let k = seam + 1; k <= seam + CLOSES.frames + 12; k++) expect(Math.hypot(rows[k]!.px - rows[k - 1]!.px, rows[k]!.py - rows[k - 1]!.py), 'the hand moves').toBeCloseTo(20, 6)
    expect(far(rows[seam + 6]!, { sx: rows[seam + 6]!.hx, sy: rows[seam + 6]!.hy }), 'still on its way at 6 frames').toBeGreaterThan(20)
    for (let k = seam + CLOSES.frames + 1; k <= seam + CLOSES.frames + 12; k++) expect(far({ sx: rows[k]!.hx, sy: rows[k]!.hy }, { sx: rows[k - 1]!.hx, sy: rows[k - 1]!.hy }), 'the hand\'s own arrow moves too').toBeGreaterThan(5)
    closes(rows, seam)
  })

  it('a press made while the arrow closes is not taken where the arrow is drawn: the page is told no press through the turn, and one still held when the turn ends is told at the hand', () => {
    const at = (after: number): boolean => after >= 5 * PER
    const still = { x: 960, y: 247 }
    const brief: Told[] = []
    const short = visit((after) => ({ ...still, down: at(after) && after < 9 * PER }), brief)
    expect(far(short.rows[short.seam + 5]!, { sx: short.rows[short.seam + 5]!.hx, sy: short.rows[short.seam + 5]!.hy }), "the arrow from the hand's own when the button goes down").toBeGreaterThan(50)
    const through = brief.filter((t) => t.turning)
    expect(through.length).toBeGreaterThanOrEqual(30 * PER)
    expect(through.some((t) => t.pressed || t.down)).toBe(false)
    expect(brief.some((t) => t.pressed)).toBe(false)
    const held: Told[] = []
    const long = visit((after) => ({ ...still, down: at(after) }), held)
    expect(held.filter((t) => t.turning).some((t) => t.pressed || t.down)).toBe(false)
    const first = held.find((t) => t.pressed)!
    expect(first, 'the press, once the page is seated').toBeDefined()
    expect(first.turning).toBe(false)
    expect(long.rows[long.seam]!.px).toBe(still.x)
    expect(Math.hypot(first.x - still.x, first.y - still.y), 'the press from the hand').toBeLessThanOrEqual(1)
    expect(held.filter((t) => t.down).every((t) => Math.hypot(t.x - still.x, t.y - still.y) <= 1), 'every step the button is told down, at the hand').toBe(true)
  })
})

// The keen visitor to the end of the boss page, which leaves with its finish figure drawn in the arrow's place. `mid` is the middle of the arrow as drawn, `own` that of the hand's own arrow of the frame.
interface Stood { page: string; turn: number; mid: { sx: number; sy: number }; own: { sx: number; sy: number }; is: boolean; lift: number; fig: { sx: number; sy: number } | null }
const toDecision = (): { rows: Stood[]; seam: number } => {
  const s = new Stage({ mode: 'live', flow: liveFlow(), pages, driver: new BotDriver('keen', config.seed), seed: config.seed })
  const D = homeDistance()
  const rows: Stood[] = []
  const mid = (c: { x: number; y: number; z: number; scale: number }, a: number, scroll: number): { sx: number; sy: number } => {
    const flat = 540 - (c.y + MIDDLE.y * c.scale - scroll)
    const k = D / (D - (flat * Math.sin(a) + c.z * Math.cos(a)))
    return { sx: 960 + (c.x + MIDDLE.x * c.scale - 960) * k, sy: 540 - (flat * Math.cos(a) - c.z * Math.sin(a)) * k }
  }
  for (let i = 0; i < 4 * 60 * 60 && rows.filter((r) => r.page === 'decision' && r.turn === 0).length < 4; i++) {
    const f = s.frameAt(((i + 1) * PER) / stepHz)
    if (s.page.unit !== 'decision' && !(s.page.unit === 'boss' && s.turning)) continue
    const b = s.cursor.pose()
    rows.push({ page: s.page.unit, turn: f.turn, mid: mid(f.cursor, f.cursor.rides === true ? f.turn : 0, f.scroll), own: mid(b, f.turn, f.scroll), is: JSON.stringify({ ...f.cursor, z: 0 }) === JSON.stringify({ ...b, z: 0 }), lift: f.cursor.z - b.z, fig: edgeOn(s.page.stands?.() ?? null, f.scroll) })
  }
  return { rows, seam: rows.findIndex((r) => r.page === 'decision') }
}

// By the same ruling, on the running site: the Decision page's arrow begins with its middle where the body of the boss page's figure lay with its slab edge on, and closes on the hand's own arrow as the careers turn does.
// In the keen visit this seam falls on a drawn frame, so the coming slab is exactly edge on on the first arriving frame and no place on it lies under the figure's: the arrow then lies at the depth of the screen straight over that place, as the careers turn's does on such a frame.
describe('on the running site the arrow of the Decision page comes from the figure of the boss page', () => {
  const { rows, seam } = toDecision()
  it('finds the figure on the last frame of the boss page and the seam after it', () => {
    expect(seam).toBeGreaterThan(20)
    expect(rows[seam - 1]!.fig).not.toBeNull()
    expect(rows[seam]!.turn).toBeCloseTo(-Math.PI / 2, 9)
  })
  it('begins over the place of the figure within 1 px across, above it by no more than the figure stood high, and is one step of the ease from that place on the frame after', () => {
    const from = rows[seam - 1]!.fig!
    expect(Math.abs(rows[seam]!.mid.sx - from.sx)).toBeLessThanOrEqual(1)
    expect(from.sy - rows[seam]!.mid.sy).toBeGreaterThan(0)
    expect(from.sy - rows[seam]!.mid.sy).toBeLessThanOrEqual(30)
    expect(Math.hypot(rows[seam + 1]!.mid.sx - from.sx, rows[seam + 1]!.mid.sy - from.sy)).toBeLessThanOrEqual(CLOSES.first)
  })
  it(`is the hand's own arrow from ${CLOSES.frames} frames after the first, through the seat and after, and lies no higher over its slab than that one before the seat`, () => {
    expect(rows[seam + CLOSES.frames - 1]!.is).toBe(false)
    for (let k = seam + CLOSES.frames; k < rows.length; k++) {
      expect(rows[k]!.is, `frame ${k - seam + 1}`).toBe(true)
      expect(Math.hypot(rows[k]!.mid.sx - rows[k]!.own.sx, rows[k]!.mid.sy - rows[k]!.own.sy)).toBeLessThanOrEqual(1)
      expect(rows[k]!.lift).toBeGreaterThanOrEqual(0)
    }
    for (let k = seam; k < seam + SEAT; k++) expect(rows[k]!.lift, `frame ${k - seam + 1}`).toBe(0)
    expect(rows[seam + SEAT]!.turn).toBe(0)
  })
  it('takes no step over 40 px to the seat, and none larger than the one before', () => {
    const steps: number[] = []
    for (let k = seam + 1; k <= seam + SEAT; k++) steps.push(Math.hypot(rows[k]!.mid.sx - rows[k - 1]!.mid.sx, rows[k]!.mid.sy - rows[k - 1]!.mid.sy))
    expect(Math.max(...steps)).toBeLessThanOrEqual(40)
    for (let k = 1; k < steps.length; k++) expect(steps[k]!, `step ${k + 1}`).toBeLessThanOrEqual(steps[k - 1]! + 1e-6)
  })
})
