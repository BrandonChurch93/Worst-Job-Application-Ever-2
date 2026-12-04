import { beat, config, filmUncut, stepHz } from '../config'
import { FIGHT_EXTRA, FIGHT_UNIT } from '../film/fight'
import { filmRow } from '../film/row'
import { easedOut, keptOf, SEAM_ARROW, type Kept } from '../film/seam'
import { blendPose, CursorBody, HANDOFF, type CursorPose } from '../cursor/body'
import { BotDriver, type BotName, type BotRun } from './bots'
import { homeDistance, homePose, smooth } from './camera'
import { arriveTurn, holdsTurn, leaveTurn, rattleAt, shiverAt, shiverBase, shiverDelay, shiverSeconds, SHIVER, TURN } from './turn'
import type { CameraPose, Chrome, Driver, DrawList, FieldProgress, FlowEntry, Mode, PageLogic, PageMaker, Pointer, Shape, StageEvent } from './types'

export * from './types'

export const TURN_HALF = 0.5
const dt = 1 / stepHz
const turnSteps = Math.round(TURN_HALF * stepHz)
const checkpointSteps = Math.round(config.sim.checkpointSeconds * stepHz)
const skipAfter = Math.round(config.live.skipLinkAfterSeconds * stepHz)
const armsBeat = beat(config.cursor.armsOnlyInBeat)
// A click lands where the hero is. The page is told the hero's place on the step of the press, and the place it is told then eases back to the mouse over this many seconds, so a drag that starts with the click has no jump in it.
export const CLICK_EASE_SECONDS = 0.12
// A press made with the hero farther than this from the mouse, in page units, waits for the hero. A press is always told to the page at the hero's place.
export const CLICK_NEAR = 6
// The longest a press waits for the hero, in seconds. Then the page is told it, and the release after it if the button is up by then.
export const CLICK_WAIT_SECONDS = 0.25
const waitSteps = Math.round(CLICK_WAIT_SECONDS * stepHz)

export interface StageOptions {
  mode: Mode
  flow: FlowEntry[]
  pages: Record<string, PageMaker>
  driver: Driver
  seed?: number
  // `after` names the unit of the film that ends where this one starts.
  film?: { arrive: boolean; leave: boolean; after?: string }
  // Live site only: asked each step whether the narrator still owes the page on screen a line its own way on waits for.
  waits?: (page: string) => boolean
}

type Phase = 'arrive' | 'play' | 'leave' | 'end'
// Where an arrow lay on the screen when its slab stood edge on, and its height. `hold` and `size` are there under a visitor's hand only: the steps from the seam to the first frame of 60 on which the new page shows it (a slab exactly edge on shows nothing that lies on it, so a seam that falls on a frame counts to the next), and how large it was drawn there, 1 being its size at the height of the screen. `gap` is how far from the hand's own arrow it lay on that first frame, on the screen and in size, and `level` the share of the frames its steps hold level. `mid` says the place is the middle of the arrow, or of the body of a figure the page drew in the arrow's place: the arrow's own middle is brought from it.
interface Left { sx: number; sy: number; z: number; hold?: number; size?: number; gap?: { sx: number; sy: number; size: number }; level?: number; mid?: boolean }
// The pages whose arrow, in the film, is not lifted to the hand over place when the page turns: it stays where it stands, on the button it has pressed, and goes over with its slab.
export const STAYS_ON: readonly string[] = ['marketing']
// After such a page the arrow is brought from where it lay on the screen when its slab stood edge on to the hand over place, over the first `frames` frames of 60 of the arriving half, eased out, its height likewise. `clear` is the least it keeps over the face of the arriving slab.
export const BROUGHT = { frames: 10, clear: 6 }
const broughtSteps = Math.round((BROUGHT.frames * stepHz) / 60)
const keptSteps = Math.max(1, Math.round((Math.min(SEAM_ARROW.frames, TURN_HALF * 60) * stepHz) / 60))
// Under a visitor's hand, after a page that left while the hand did not have the arrow: the arrow is drawn as far from the hand's own arrow of each frame, as that one lies on the coming slab, as the ease leaves of the gap between the two on the first frame the new page shows, over `frames` frames of 60 counted from that frame, and is the hand's own from then on. The gap's steps hold level and then fall to nothing as a cubic lands, so they never grow. The level is as high as leaves the first step on the screen, the slab's own carry of the hand's arrow counted in, at `first` px, where the gap allows that with a last step of `last` px at most; a larger gap is crossed in the same frames with the first step as small as that last step allows. A gap the plain cubic crosses with a first step under that has no level. `nearest` is the share of the way from the screen to the eye it may stand at: the view draws nothing nearer than 1500 px before the screen.
export const CLOSES = { frames: 14, first: 38, last: 1, nearest: 0.4 }
// The pages whose arrow, under a visitor's hand that has it, is carried across the turn the same way: it rides its slab, and a slab changes sides at the seam, so the place it lay on with the slab edge on is where the arrow of the coming page begins.
export const CARRIED: readonly string[] = ['step1', 'step2', 'pinball']
const closesSteps = Math.round((CLOSES.frames * stepHz) / 60)
const landing = (level: number): number => (1 + 2 * level) * (1 - level) ** 2
export const closesLevel = (gap: number, step = CLOSES.first): number => {
  const first = step > 0 ? Math.min(1, Math.max(0, ((3 * gap) / (CLOSES.frames * step) - 1) / 2)) : 1
  const least = gap / (CLOSES.last * CLOSES.frames ** 3)
  if (landing(first) >= least) return first
  let lo = 0
  let hi = first
  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) / 2
    if (landing(mid) >= least) lo = mid
    else hi = mid
  }
  return lo
}
export const closesEase = (u: number, level: number): number => {
  const w = 3 / (1 + 2 * level)
  return u <= level ? w * u : 1 - ((w * (1 - level)) / 3) * ((1 - u) / (1 - level)) ** 3
}
// The middle of the arrow as the Decision page draws it at rest, from its tip, in px at its own size: the mean place of its pixels, measured on the picture.
export const MIDDLE = { x: 19.8, y: 30.5 }
// The pages that leave with a figure of their own drawn in the arrow's place. A unit of the film that follows one asks it where that figure's body lay.
export const FIGURE_ON: readonly string[] = ['boss']
const frameSteps = Math.round(stepHz / 60)
// The film's lift is over by the last frame of 60 drawn of the leaving half, one frame before the half is out.
const liftSteps = turnSteps - Math.round(stepHz / 60)
// The film's lifted arrow stands nearer the eye, on its own line of sight, while a slab near edge on would cut through it: `under` px of figure below its tip, `over` px of slab and of what stands on it past the tip, `near` the height of the slab's near edge when edge on, `by` the room left between, `from` the tilt in radians where this starts.
export const CLEAR = { under: 60, over: 100, near: 600, by: 20, from: Math.PI / 3 }

interface Saved {
  step: number
  index: number
  pageStep: number
  unitStep: number
  phase: Phase
  phaseStep: number
  down: boolean
  skipped: boolean
  run: number
  max: { pointer: number; flippers: number; film?: number }
  lag: { x: number; y: number; left: number }
  brought?: Left | null
  kept?: Kept | null
  late?: { raw: boolean; wait: number }
  reached: string[]
  visited: string[]
  events: number
  page: unknown
  cursor: unknown
}

// Under a visitor's hand the arrow stands on the new page while the page meets its seat. What is loose there hops and slides, and the arrow is drawn with the whole motion of what it stands on, so that nothing rises through it and its tip keeps its place on that thing.
export function hopUnder(list: DrawList, x: number, y: number, settle: number, scroll: number): { lift: number; slide: number } {
  let top: DrawList[number] | null = null
  for (const u of list) {
    if (u.kind === 'text' || u.kind === 'well' || u.kind === 'anchor' || u.pocket === true || u.z1 <= SHIVER.loose) continue
    if (x < u.x || x > u.x + u.w || y < u.y || y > u.y + u.h) continue
    if (top === null || u.z1 > top.z1) top = u
  }
  if (top === null) return { lift: 0, slide: 0 }
  const b = shiverBase(list, top)
  const t = settle - shiverDelay((b.y + b.h / 2 - scroll) / 1080)
  return { lift: shiverAt(t), slide: rattleAt(t) }
}

export interface Frame { list: DrawList; cursor: CursorPose; turn: number; scroll: number; page: string; view: CameraPose | null; cursors?: CursorPose[]; time?: number; settle?: number }

const applicant = { firstName: config.applicant.filmFirstName, lastName: config.applicant.filmLastName, email: config.applicant.filmEmail }

const left = new WeakMap<object, Map<string, Left | null>>()
const keptOnes = new WeakMap<object, Map<string, Kept>>()

export class Stage {
  step = 0
  events: StageEvent[] = []
  readonly cursor = new CursorBody()
  page!: PageLogic
  private index = 0
  private pageStep = 0
  private unitStep = 0
  private phase: Phase = 'play'
  private phaseStep = 0
  private down = false
  private skipped = false
  private run = 0
  private max = { pointer: 0, flippers: 0, film: 0 }
  private inFilm = false
  private lag = { x: 0, y: 0, left: 0 }
  private brought: Left | null = null
  private kept: Kept | null = null
  private leftOn: Left | null = null
  private late = { raw: false, wait: 0 }
  private reached = new Set<string>()
  private visited = new Set<string>()
  private made = new Map<string, PageLogic>()
  private checkpoints = new Map<number, Saved>()
  private frames = new Map<number, Frame>()
  private stamps = new Map<number, number>()
  driver: Driver

  constructor(readonly o: StageOptions) {
    this.driver = o.driver
    this.cursor.hand = o.mode === 'live'
    this.reset()
  }

  private pageOf(entry: FlowEntry): PageLogic {
    let p = this.made.get(entry.page)
    if (!p) {
      const make = this.o.pages[entry.page]
      if (!make) throw new Error(`No page called "${entry.page}"`)
      p = make()
      this.made.set(entry.page, p)
    }
    return p
  }

  private enter(index: number, arrive: boolean, hand?: { x: number; y: number }): void {
    const entry = this.o.flow[index]!
    this.index = index
    this.page = this.pageOf(entry)
    this.page.reset({ mode: this.o.mode, variant: entry.variant ?? '', applicant: this.o.mode === 'film' ? applicant : null, seed: this.o.seed ?? config.seed })
    this.pageStep = 0
    this.skipped = false
    this.lag = { x: 0, y: 0, left: 0 }
    this.late = { raw: false, wait: 0 }
    if (entry.opens !== false) this.unitStep = 0
    this.phaseStep = 0
    this.phase = arrive ? 'arrive' : 'play'
    this.visited.add(entry.page)
    // Under a visitor's hand the arrow comes in with its page where the hand is. The film's arrow is handed over at the middle.
    const at = this.cursor.hand && hand ? hand : HANDOFF
    this.brought = arrive && this.leftOn ? this.leftOn : null
    this.kept = null
    this.leftOn = null
    if (arrive) this.cursor.reset(at.x, this.page.scroll() + at.y, true)
    else this.cursor.reset(this.page.start.x, this.page.start.y)
    if (this.brought && this.cursor.hand) this.brought = { ...this.brought, size: this.brought.size ?? 1, hold: frameSteps - (this.step % frameSteps) }
  }

  reset(): void {
    this.step = 0
    this.events = []
    this.down = false
    this.run = 0
    this.max = { pointer: 0, flippers: 0, film: 0 }
    this.inFilm = false
    this.lag = { x: 0, y: 0, left: 0 }
    this.late = { raw: false, wait: 0 }
    this.reached = new Set()
    this.visited = new Set()
    this.checkpoints.clear()
    this.frames.clear()
    this.enter(0, this.o.film?.arrive ?? false)
    this.checkpoints.set(0, this.save())
  }

  get entry(): FlowEntry { return this.o.flow[this.index]! }
  get entryIndex(): number { return this.index }
  get time(): number { return this.step / stepHz }
  get pageTime(): number { return this.pageStep / stepHz }
  get turning(): boolean { return this.phase !== 'play' }
  get finished(): boolean { return this.phase === 'end' || (this.index === this.o.flow.length - 1 && this.phase === 'play' && !this.o.film?.leave && this.index > 0) }
  get skipOffered(): boolean { return this.o.mode === 'live' && this.phase === 'play' && (this.pageStep >= skipAfter || this.page.control === 'film') && this.index < this.o.flow.length - 1 && this.page.unit !== 'marketing' }
  get longestIgnored(): { pointer: number; flippers: number; film: number } { return { pointer: this.max.pointer / stepHz, flippers: this.max.flippers / stepHz, film: this.max.film / stepHz } }
  get gagsReached(): string[] { return [...this.reached] }
  get pagesVisited(): string[] { return [...this.visited] }

  private staysOn(): boolean { return this.o.mode === 'film' && STAYS_ON.includes(this.page.unit) }

  private edgeOn(c: CursorPose = this.cursor.pose()): Left {
    const k = homeDistance() / (homeDistance() - (540 - (c.y - this.page.scroll())))
    return { sx: 960 + (c.x - 960) * k, sy: 540 + c.z * k, z: c.z }
  }

  // Where a pose that lies on its slab stands in the room when the slab is at an angle: its place on the screen and its height.
  private riding(c: CursorPose, a: number): { sx: number; sy: number; z: number } {
    const flat = 540 - (c.y - this.page.scroll())
    const z = flat * Math.sin(a) + c.z * Math.cos(a)
    const k = homeDistance() / (homeDistance() - z)
    return { sx: 960 + (c.x - 960) * k, sy: 540 - (flat * Math.cos(a) - c.z * Math.sin(a)) * k, z }
  }

  // Under a visitor's hand, when the page leaves while the hand does not have the arrow: where its middle lies on the screen with its slab edge on.
  private leftLoose(): Left | null {
    const c = this.cursor
    if (!c.hand || !(c.taken || c.inBall || !c.onPage || CARRIED.includes(this.page.unit))) return null
    const pose = c.pose()
    const at = pose.inBall && pose.centred ? pose : this.middle(pose, { mid: true })
    return { ...this.edgeOn(at), size: homeDistance() / (homeDistance() - (540 - (at.y - this.page.scroll()))), mid: true }
  }

  // Where the body of a figure the page draws in the arrow's place lies on the screen with its slab edge on.
  private stood(): Left | null {
    const at = this.page.stands?.()
    if (!at) return null
    const k = homeDistance() / (homeDistance() - (540 - (at.y - this.page.scroll())))
    return { sx: 960 + (at.x - 960) * k, sy: 540 + at.z * k, z: at.z, size: k, mid: true }
  }

  private leaves(): Left | null { return this.staysOn() ? this.edgeOn() : this.stood() ?? this.leftLoose() }

  // The pose whose place is the middle of the arrow, where the arrow is brought by its middle.
  private middle(c: CursorPose, from: { mid?: boolean }): CursorPose { return from.mid ? { ...c, x: c.x + MIDDLE.x * c.scale, y: c.y + MIDDLE.y * c.scale } : c }

  // A unit of the film has a stage of its own. Where the arrow of the unit before it lay when that unit's slab stood edge on, when that unit keeps its arrow on the page or draws a figure in its place.
  private leftBefore(): Left | null {
    const after = this.o.film?.after
    if (this.o.mode !== 'film' || this.index !== 0 || !this.o.film?.arrive || after === undefined || !(STAYS_ON.includes(after) || FIGURE_ON.includes(after))) return null
    const key = `${after} ${this.o.seed ?? config.seed}`
    let known = left.get(this.o.pages)
    if (!known) left.set(this.o.pages, (known = new Map()))
    let at = known.get(key)
    if (at === undefined) {
      const before = new Stage({ mode: 'film', flow: filmFlow(after), pages: this.o.pages, driver: new ScriptDriver(), film: filmOptions(after), ...(this.o.seed === undefined ? {} : { seed: this.o.seed }) })
      at = before.leftAt()
      known.set(key, at)
    }
    return at
  }

  // Run to the end of its last leaving half: where its arrow then lies on the screen.
  leftAt(): Left | null {
    const most = Math.round((this.o.flow.reduce((t, e) => t + (e.closes ?? 0), 0) + 2 * TURN_HALF) * stepHz) + this.step
    while (this.phase !== 'end' && this.step < most) this.advance(1)
    return this.leaves()
  }

  // As leftBefore: the look the arrow of the unit before it left with, when that unit is one whose seam is eased.
  private keptBefore(): Kept | null {
    const after = this.o.film?.after
    if (!SEAM_ARROW.on || this.o.mode !== 'film' || this.index !== 0 || !this.o.film?.arrive || after === undefined || !SEAM_ARROW.after.includes(after)) return null
    const key = `${after} ${this.o.seed ?? config.seed}`
    let known = keptOnes.get(this.o.pages)
    if (!known) keptOnes.set(this.o.pages, (known = new Map()))
    let at = known.get(key)
    if (at === undefined) {
      const before = new Stage({ mode: 'film', flow: filmFlow(after), pages: this.o.pages, driver: new ScriptDriver(), film: filmOptions(after), ...(this.o.seed === undefined ? {} : { seed: this.o.seed }) })
      before.leftAt()
      at = keptOf(before.cursor.pose())
      known.set(key, at)
    }
    return at
  }

  private keptPose(c: CursorPose): CursorPose {
    if (this.phase !== 'arrive') return c
    const kept = this.kept ?? this.keptBefore()
    return kept ? easedOut(c, kept, this.phaseStep / keptSteps) : c
  }

  private broughtPose(c: CursorPose): CursorPose {
    const from: Left | null = this.brought ?? this.leftBefore()
    if (!from || this.phase !== 'arrive') return c
    const a = this.turnAt()
    if (from.hold !== undefined) return this.closing(c, from, a)
    if (from.mid) return this.standing(c, from)
    if (this.phaseStep >= broughtSteps && a === 0) return c
    const e = 1 - (1 - Math.min(1, this.phaseStep / broughtSteps)) ** 3
    const d = homeDistance()
    const scroll = this.page.scroll()
    const to = d / (d - c.z)
    const sx = from.sx + (960 + (c.x - 960) * to - from.sx) * e
    const sy = from.sy + (540 + (c.y - scroll - 540) * to - from.sy) * e
    let z = from.z + (c.z - from.z) * e
    const k = d / (d - z)
    let v = (540 - sy) / k
    const under = BROUGHT.clear - (z * Math.cos(a) - v * Math.sin(a))
    if (under > 0) {
      v -= under * Math.sin(a)
      z += under * Math.cos(a)
    }
    const x = 960 + ((sx - 960) * (d - z)) / d
    if (a === 0) return { ...c, x, y: scroll + 540 - v, z }
    // Until the arriving slab is seated the arrow lies in the slab's plane at that same point of the room, so that the slab's near half never covers it.
    return { ...c, x, y: scroll + 540 - (v * Math.cos(a) + z * Math.sin(a)), z: z * Math.cos(a) - v * Math.sin(a), rides: true }
  }

  // The film's arrow after a page that left with a figure in its place: it stands in the room as after every lifted turn, and its middle is brought from where the figure's body lay to its own place, by the ease and in the frames of CLOSES.
  private standing(c: CursorPose, from: Left): CursorPose {
    if (this.phaseStep >= closesSteps) return c
    const scroll = this.page.scroll()
    const k = homeDistance() / (homeDistance() - c.z)
    const to = { x: 960 + (c.x - 960) * k, y: 540 + (c.y - scroll - 540) * k }
    const at = { x: from.sx - MIDDLE.x * c.scale * k, y: from.sy - MIDDLE.y * c.scale * k }
    const e = closesEase(this.phaseStep / closesSteps, closesLevel(Math.hypot(to.x - at.x, to.y - at.y)))
    return { ...c, x: 960 + (at.x + (to.x - at.x) * e - 960) / k, y: scroll + 540 + (at.y + (to.y - at.y) * e - 540) / k }
  }

  // On the first frame the new page shows the arrow: how far the place it left lies from the hand's own arrow of that frame.
  private gapped(): void {
    const from = this.brought
    if (!from || this.phase !== 'arrive' || from.hold === undefined || this.phaseStep !== from.hold) return
    const d = homeDistance()
    const pose = this.middle(this.cursor.pose(), from)
    const to = this.riding(pose, this.turnAt())
    const gap = { sx: from.sx - to.sx, sy: from.sy - to.sy, size: from.size! - d / (d - to.z) }
    const far = Math.hypot(gap.sx, gap.sy)
    // The slab carries the hand's arrow on while the gap closes: the first step on the screen is the two together, and it is that step `first` bounds.
    const next = this.riding(pose, arriveTurn(Math.min(1, (this.phaseStep + frameSteps) / turnSteps)))
    const carry = { sx: next.sx - to.sx, sy: next.sy - to.sy }
    const along = far > 0 ? (carry.sx * gap.sx + carry.sy * gap.sy) / far : 0
    const room = CLOSES.first ** 2 - (carry.sx ** 2 + carry.sy ** 2) + along ** 2
    this.brought = { ...from, gap, level: closesLevel(far, room > 0 ? Math.min(CLOSES.first, along + Math.sqrt(room)) : 0) }
  }

  // Under a hand: the arrow closes on the hand's own arrow of this step, which lies on the coming slab. Its place on the screen is that arrow's and what the ease leaves of the gap, and it lies where the line of sight through that place meets the plane the hand's arrow lies in, as high over the slab as that one, drawn as large as the ease says.
  private closing(c: CursorPose, from: Left, a: number): CursorPose {
    if (this.phaseStep >= from.hold! + closesSteps) return c
    const d = homeDistance()
    const to = this.riding(this.middle(c, from), a)
    const gap = from.gap ?? { sx: from.sx - to.sx, sy: from.sy - to.sy, size: from.size! - d / (d - to.z) }
    const left = 1 - closesEase(Math.max(0, (this.phaseStep - from.hold!) / closesSteps), from.level ?? 0)
    const sx = to.sx + gap.sx * left
    const sy = to.sy + gap.sy * left
    const size = d / (d - to.z) + gap.size * left
    const up = 540 - sy
    const meets = (d * Math.cos(a) - c.z) / (d * Math.cos(a) + up * Math.sin(a))
    if (meets >= 1 - CLOSES.nearest) {
      const v = up * meets
      const z = d * (1 - meets)
      const scale = c.scale * size * meets
      const m = from.mid ? scale : 0
      return { ...c, x: 960 + (sx - 960) * meets - MIDDLE.x * m, y: this.page.scroll() + 540 - (v * Math.cos(a) + z * Math.sin(a)) - MIDDLE.y * m, scale, rides: true }
    }
    // A slab edge on, or within a degree of it, has no such place before the eye, or one too near it: the arrow then lies in that plane at the depth of the screen, straight over the place.
    const m = from.mid ? c.scale * size : 0
    return { ...c, x: sx - MIDDLE.x * m, y: this.page.scroll() + 540 + c.z / Math.tan(a) - MIDDLE.y * m, scale: c.scale * size, rides: true }
  }

  // An arrow that stands in the room while its new page comes in says so, and the view brings the room's lights round to it: they stay with a slab that comes in, so a face that stood still under them went grey.
  private overPose(c: CursorPose): CursorPose {
    return this.phase === 'arrive' && c.rides !== true ? { ...c, over: true } : c
  }

  private clearPose(c: CursorPose): CursorPose {
    if (this.o.mode !== 'film' || c.rides === true || (this.phase !== 'leave' && this.phase !== 'arrive')) return c
    const a = this.turnAt()
    if (Math.abs(a) < CLEAR.from) return c
    const need = Math.min(CLEAR.near, (a < 0 ? CLEAR.under : CLEAR.over) * Math.tan(Math.abs(a))) + CLEAR.by
    if (need <= c.z) return c
    const scroll = this.page.scroll()
    const k = (homeDistance() - need) / (homeDistance() - c.z)
    return { ...c, x: 960 + (c.x - 960) * k, y: scroll + 540 + (c.y - scroll - 540) * k, z: need, scale: c.scale * k }
  }

  private turnAt(): number {
    const u = Math.min(1, this.phaseStep / turnSteps)
    if (this.phase === 'arrive') return arriveTurn(u)
    if (this.phase === 'leave') return leaveTurn(u)
    if (this.phase === 'end') return Math.PI / 2
    return 0
  }

  private settledFor(): number | undefined {
    const seat = TURN.seat * turnSteps
    if (this.phase === 'arrive') return (this.phaseStep - seat) / stepHz
    if (this.phase !== 'play' || this.pageStep - this.phaseStep !== turnSteps) return undefined
    const t = (this.phaseStep + turnSteps - seat) / stepHz
    return t < shiverSeconds ? t : undefined
  }

  private one(): void {
    const page = this.page
    const scroll = page.scroll()
    const raw = this.driver.input({ step: this.step, time: this.time, pageStep: this.pageStep, pageTime: this.pageTime, page, scroll, cursor: this.cursor, turning: this.turning, skipOffered: this.skipOffered })
    const playing = this.phase === 'play'
    const pointer: Pointer = { ...raw, y: raw.y + scroll, down: playing && raw.down }
    if (!playing) {
      pointer.flipLeft = false
      pointer.flipRight = false
      delete pointer.key
      delete pointer.skip
    }
    const emit = (name: string, x: number, y: number, hitsCursor = false) => {
      this.events.push({ name, step: this.step, page: page.id, x, y, hitsCursor })
    }
    if (pointer.skip && this.skipOffered && !this.skipped) {
      this.skipped = true
      emit('skip', pointer.x, pointer.y)
      page.skip()
    }
    if (this.phase !== 'end') {
      const down = this.o.mode === 'live' ? this.told(pointer) : pointer.down
      const pressed = down && !this.down
      page.step({ step: this.pageStep, time: this.pageTime, elapsed: this.time, dt, pointer: this.o.mode === 'live' ? this.landed({ ...pointer, down }, pressed) : pointer, pressed, released: !down && this.down, cursor: this.cursor, emit, mode: this.o.mode, ...(this.o.mode === 'live' && this.o.waits?.(this.page.id) ? { wait: true } : {}) })
      const gag = page.gag()
      if (gag) this.reached.add(gag)
      const inBeat = this.o.mode === 'live' || (this.index === 0 && this.pageTime >= armsBeat.from && this.pageTime < armsBeat.to)
      this.cursor.step(pointer, emit, (gag === config.cursor.armsOnlyInBeat && inBeat) || page.arms?.() === true)
      this.down = down
    } else this.down = pointer.down
    const ignored = !playing || page.ignoring() || page.control === 'film' || (page.control === 'pointer' && this.cursor.taken && page.led?.() !== true)
    if (ignored && this.phase !== 'end') {
      const key = page.control
      this.run = (key === 'film') === this.inFilm ? this.run + 1 : 1
      this.inFilm = key === 'film'
      if (this.run > this.max[key]) this.max[key] = this.run
    } else this.run = 0
    this.pageStep++
    this.unitStep++
    this.phaseStep++
    this.step++
    this.gapped()
    this.advancePhase(emit, raw)
  }

  private told(pointer: Pointer): boolean {
    const c = this.cursor
    const late = this.late
    const fresh = pointer.down && !late.raw
    late.raw = pointer.down
    const free = this.page.control === 'pointer' && !c.taken && !c.inAir && c.onPage
    const near = Math.hypot(c.x - pointer.x, c.y - pointer.y) <= CLICK_NEAR
    if (late.wait > 0) {
      if (!free) {
        late.wait = 0
        return pointer.down
      }
      late.wait--
      if (!near && late.wait > 0) return false
      late.wait = 0
      return true
    }
    if (fresh && free && !near) {
      late.wait = waitSteps
      return false
    }
    return pointer.down
  }

  private landed(pointer: Pointer, pressed: boolean): Pointer {
    const c = this.cursor
    if (pressed && this.page.control === 'pointer' && !c.taken && !c.inAir && c.onPage) this.lag = { x: c.x - pointer.x, y: c.y - pointer.y, left: 1 }
    else if (this.lag.left > 0) this.lag.left = Math.max(0, this.lag.left - dt / CLICK_EASE_SECONDS)
    if (this.lag.left <= 0) return pointer
    return { ...pointer, x: pointer.x + this.lag.x * this.lag.left, y: pointer.y + this.lag.y * this.lag.left }
  }

  private advancePhase(emit: (name: string, x: number, y: number) => void, hand: { x: number; y: number }): void {
    const last = this.index === this.o.flow.length - 1
    const film = this.o.film
    if (this.phase === 'arrive' && this.phaseStep >= turnSteps) {
      this.phase = 'play'
      this.phaseStep = 0
      this.cursor.land()
      return
    }
    if (this.phase === 'play') {
      const closes = this.o.mode === 'film' ? this.entry.closes : undefined
      const forced = closes !== undefined && (!last || film?.leave === true) && this.unitStep >= Math.round((closes - TURN_HALF) * stepHz)
      const free = closes === undefined && !last && this.page.done()
      if (forced || free) {
        if (!forced && holdsTurn(this, this.o.flow[this.index + 1]?.page, () => this.cursor.react('tap'))) return
        this.phase = 'leave'
        this.phaseStep = 0
        const y = this.page.scroll() + HANDOFF.y
        if (!this.staysOn()) this.cursor.lift(HANDOFF.x, y, this.o.mode === 'film' ? liftSteps : undefined)
        emit('page-turn', HANDOFF.x, y)
      }
      return
    }
    if (this.phase === 'leave' && this.phaseStep >= turnSteps) {
      if (last) {
        this.phase = 'end'
        this.phaseStep = 0
      } else {
        this.leftOn = this.leaves()
        const kept = this.o.mode === 'film' && SEAM_ARROW.on && SEAM_ARROW.after.includes(this.page.unit) ? keptOf(this.cursor.pose()) : null
        this.enter(this.index + 1, true, hand)
        this.kept = kept
      }
    }
  }

  private save(): Saved {
    return {
      step: this.step, index: this.index, pageStep: this.pageStep, unitStep: this.unitStep, phase: this.phase, phaseStep: this.phaseStep, down: this.down, skipped: this.skipped, run: this.run, max: this.max.film ? { ...this.max } : { pointer: this.max.pointer, flippers: this.max.flippers }, lag: { ...this.lag }, ...(this.brought ? { brought: { ...this.brought } } : {}), ...(this.kept ? { kept: { ...this.kept, feel: { ...this.kept.feel } } } : {}), late: { ...this.late },
      reached: [...this.reached], visited: [...this.visited], events: this.events.length, page: JSON.parse(JSON.stringify(this.page.save() ?? null)), cursor: this.cursor.save()
    }
  }

  private load(s: Saved): void {
    this.step = s.step
    this.index = s.index
    this.page = this.pageOf(this.o.flow[s.index]!)
    const entry = this.o.flow[s.index]!
    this.page.reset({ mode: this.o.mode, variant: entry.variant ?? '', applicant: this.o.mode === 'film' ? applicant : null, seed: this.o.seed ?? config.seed })
    this.page.load(JSON.parse(JSON.stringify(s.page)))
    this.cursor.load(s.cursor)
    this.pageStep = s.pageStep
    this.unitStep = s.unitStep
    this.phase = s.phase
    this.phaseStep = s.phaseStep
    this.down = s.down
    this.skipped = s.skipped
    this.run = s.run
    this.max = { film: 0, ...s.max }
    this.lag = { ...(s.lag ?? { x: 0, y: 0, left: 0 }) }
    this.brought = s.brought ? { ...s.brought } : null
    this.kept = s.kept ? { ...s.kept, feel: { ...s.kept.feel } } : null
    this.late = { ...(s.late ?? { raw: s.down, wait: 0 }) }
    this.reached = new Set(s.reached)
    this.visited = new Set(s.visited)
    this.events.length = s.events
  }

  checkpoint(step: number): unknown {
    return this.checkpoints.get(step)
  }

  checkpointSteps(): number[] {
    return [...this.checkpoints.keys()].sort((a, b) => a - b)
  }

  restore(saved: unknown): void {
    const s = saved as Saved
    this.checkpoints.set(s.step, s)
  }

  advance(steps: number): void {
    for (let i = 0; i < steps; i++) {
      this.one()
      if (this.step % checkpointSteps === 0 && !this.checkpoints.has(this.step)) this.checkpoints.set(this.step, this.save())
    }
  }

  goto(step: number): void {
    if (step < this.step) {
      let best = 0
      for (const k of this.checkpoints.keys()) if (k <= step && k > best) best = k
      this.load(this.checkpoints.get(best)!)
      for (const k of [...this.frames.keys()]) if (k > best) this.frames.delete(k)
    } else {
      let best = -1
      for (const k of this.checkpoints.keys()) if (k <= step && k > this.step && k > best) best = k
      if (best > 0) this.load(this.checkpoints.get(best)!)
    }
    this.advance(step - this.step)
  }

  private snap(): Frame {
    const hit = this.frames.get(this.step)
    if (hit) return hit
    const list: DrawList = []
    if (this.phase !== 'end') {
      this.page.draw(list)
      if (this.o.mode === 'film') filmRow(list, this.page.unit)
      railFields(list, this.page.fields?.() ?? null)
      slideHeader(list, this.page.chrome?.() ?? null)
    }
    const made: Frame = { list, cursor: this.phase === 'leave' && this.staysOn() ? { ...this.cursor.pose(), rides: true } : this.overPose(this.clearPose(this.broughtPose(this.keptPose(this.cursor.pose())))), turn: this.turnAt(), scroll: this.page.scroll(), page: this.page.id, view: this.page.view(), time: this.step / stepHz }
    const settle = this.settledFor()
    if (settle !== undefined) {
      made.settle = settle
      if (this.cursor.hand) {
        const hop = hopUnder(list, made.cursor.x, made.cursor.y, settle, made.scroll)
        made.cursor = { ...made.cursor, y: made.cursor.y - hop.slide, z: made.cursor.z + hop.lift }
      }
    }
    this.frames.set(this.step, made)
    if (this.frames.size > 12) {
      const oldest = Math.min(...this.frames.keys())
      this.frames.delete(oldest)
    }
    return made
  }

  // `stamp` is the film's played frame, given only where the film holds the page still while its own frames go on (the film's lengths). A kept frame is made again
  // once the stamp has moved, where the stage stands on its step or the stamp is a whole frame away, so the page is asked for its view and its drawing on every frame of a hold,
  // whatever was drawn before. Without a stamp nothing here differs.
  frameAt(time: number, stamp?: number): Frame {
    const s = Math.max(0, time) * stepHz
    const n = Math.floor(s + 1e-7)
    const alpha = Math.min(1, Math.max(0, s - n))
    if (stamp !== undefined && this.frames.has(n)) {
      const kept = this.stamps.get(n)
      if (kept !== stamp && (this.step === n || kept === undefined || Math.abs(stamp - kept) >= 1)) this.frames.delete(n)
    }
    let a = this.frames.get(n)
    if (!a) {
      this.goto(n)
      a = this.snap()
      if (stamp !== undefined) {
        for (const k of [...this.stamps.keys()]) if (!this.frames.has(k)) this.stamps.delete(k)
        this.stamps.set(n, stamp)
      }
    }
    if (alpha < 1e-6) return a
    let b = this.frames.get(n + 1)
    if (!b) {
      this.goto(n + 1)
      b = this.snap()
    }
    return blendFrames(a, b, alpha)
  }

  pageTimeAt(time: number): number {
    return this.o.flow.length === 1 ? time : this.pageTime
  }

  seek(time: number): void {
    this.goto(Math.floor(Math.max(0, time) * stepHz + 1e-7))
  }

  eventsBetween(fromStep: number, toStep: number): StageEvent[] {
    return this.events.filter((e) => e.step >= fromStep && e.step < toStep)
  }

  hash(): string {
    let h = 0x811c9dc5
    const text = JSON.stringify({ page: this.page.save(), cursor: this.cursor.save(), step: this.step, index: this.index, phase: this.phase })
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i)
      h = Math.imul(h, 0x01000193)
    }
    return (h >>> 0).toString(16).padStart(8, '0')
  }
}

// What a page reports of its fields is handed to the maker of the header's rail as the rail's own numbers: [done, total].
const isHeaderRail = (s: Shape): boolean => s.id === 'progress-rail' && s.role === 'progressRail'

export function railFields(list: DrawList, fields: FieldProgress | null): void {
  if (!fields || !(fields.total > 0)) return
  for (const s of list) if (isHeaderRail(s)) s.v = [fields.done, fields.total]
}

// The shapes of the header: the title, the step rail with its buttons and numerals, and the rule under them.
export const isHeader = (id: string): boolean => id === 'header-title' || id === 'header-rule' || id.startsWith('progress-')
// How far up the header travels to be off the screen, in page pixels: its rule at 162, the rule's height and the shadow under it.
export const HEADER_OUT = 240

export function slideHeader(list: DrawList, chrome: Chrome | null): void {
  if (!chrome) return
  const out = (1 - Math.min(1, Math.max(0, chrome.header))) * HEADER_OUT
  if (!(out > 0)) return
  for (let i = 0; i < list.length; i++) {
    const s = list[i]!
    if (isHeader(s.id)) list[i] = { ...s, y: s.y - out, moved: true }
  }
}

const NUMBERS = ['x', 'y', 'w', 'h', 'z0', 'z1', 'rot', 'turnX', 'turnY', 'r'] as const

export function blendFrames(a: Frame, b: Frame, t: number): Frame {
  if (a.page !== b.page) return t < 0.5 ? a : b
  const before = new Map<string, Shape>()
  for (const s of a.list) before.set(s.id, s)
  const list = b.list.map((s) => {
    const p = before.get(s.id)
    if (!p) return s
    const out: Shape = { ...s }
    for (const k of NUMBERS) {
      const u = p[k]
      const v = s[k]
      if (typeof u === 'number' && typeof v === 'number' && u !== v) out[k] = u + (v - u) * t
    }
    if (p.v && s.v && p.v.length === s.v.length) out.v = s.v.map((v, i) => p.v![i]! + (v - p.v![i]!) * t)
    return out
  })
  const view = a.view && b.view ? { ...b.view, eye: b.view.eye.map((v, i) => a.view!.eye[i]! + (v - a.view!.eye[i]!) * t) as [number, number, number], target: b.view.target.map((v, i) => a.view!.target[i]! + (v - a.view!.target[i]!) * t) as [number, number, number], fov: a.view.fov + (b.view.fov - a.view.fov) * t } : b.view
  const out: Frame = { list, cursor: blendPose(a.cursor, b.cursor, t), turn: a.turn + (b.turn - a.turn) * t, scroll: a.scroll + (b.scroll - a.scroll) * t, page: b.page, view, time: (a.time ?? 0) + ((b.time ?? 0) - (a.time ?? 0)) * t }
  const settle = a.settle !== undefined && b.settle !== undefined ? a.settle + (b.settle - a.settle) * t : b.settle
  if (settle !== undefined) out.settle = settle
  return out
}

export const liveView = (f: Frame): CameraPose => f.view ?? homePose(f.scroll)

export class ScriptDriver implements Driver {
  readonly name = 'script' as const
  input(v: { pageTime: number; page: PageLogic }): Pointer {
    return v.page.script(v.pageTime)
  }
}

export class MouseDriver implements Driver {
  readonly name = 'mouse' as const
  pointer: Pointer = { x: 960, y: 540, down: false }
  private once: Partial<Pointer> = {}
  private keys: string[] = []
  // What happened between two steps. Keys wait in line, one a step, so two keys pressed within one drawn frame both arrive.
  pulse(p: Partial<Pointer>): void {
    const { key, wheel, ...rest } = p
    if (key !== undefined) this.keys.push(key)
    if (wheel !== undefined) this.once.wheel = (this.once.wheel ?? 0) + wheel
    Object.assign(this.once, rest)
  }
  input(): Pointer {
    const out = { ...this.pointer, ...this.once }
    this.once = {}
    const key = this.keys.shift()
    if (key !== undefined) out.key = key
    return out
  }
}

export class StillDriver implements Driver {
  readonly name = 'script' as const
  constructor(private at: { x: number; y: number }) {}
  input(): Pointer {
    return { x: this.at.x, y: this.at.y, down: false }
  }
}

const UNIT_PAGES: Record<string, FlowEntry[]> = {
  marketing: [{ page: 'marketing' }],
  step1: [{ page: 'step1' }],
  step2: [{ page: 'step2' }],
  pinball: [{ page: 'step3' }],
  boss: [{ page: 'step4' }],
  decision: [{ page: 'step5' }, { page: 'marketing', variant: 'rejected' }]
}

export function filmFlow(unit: string): FlowEntry[] {
  const flow = UNIT_PAGES[unit]
  const entry = config.film.units.find((u) => u.id === unit)
  if (!flow || !entry) throw new Error(`No page called "${unit}"`)
  const seconds = unit === FIGHT_UNIT ? entry.seconds - FIGHT_EXTRA / config.film.fps : filmUncut.units.find((u) => u.id === unit)!.seconds
  return flow.map((f, i) => ({ ...f, opens: i === 0, ...(i === flow.length - 1 ? { closes: seconds } : {}) }))
}

export const wholeFilmFlow = (): FlowEntry[] => config.film.units.flatMap((u) => filmFlow(u.id))

export function runBot(pages: Record<string, PageMaker>, bot: BotName, seed: number, flow: FlowEntry[] = liveFlow(), maxSeconds: number = config.live.botMaxSeconds): BotRun {
  const stage = new Stage({ mode: 'live', flow, pages, driver: new BotDriver(bot, seed), seed })
  const limit = Math.round(maxSeconds * stepHz)
  const pageSeconds: Record<string, number> = {}
  let seen = 0
  while (!stage.finished && stage.step < limit) {
    stage.advance(24)
    const name = `${stage.page.id}${seen >= flow.length - 1 ? ' again' : ''}`
    if (stage.entryIndex > seen) seen = stage.entryIndex
    pageSeconds[name] = (pageSeconds[name] ?? 0) + 0.1
  }
  const ignored = stage.longestIgnored
  return {
    bot, seed, finished: stage.finished, seconds: stage.time, ignoredPointer: ignored.pointer, ignoredFlippers: ignored.flippers, ignoredFilm: ignored.film, gags: stage.gagsReached, pages: stage.pagesVisited, pageSeconds,
    skips: stage.events.filter((e) => e.name === 'skip').length, stuckOn: stage.finished ? null : stage.page.id
  }
}

export const liveFlow = (): FlowEntry[] => [{ page: 'marketing' }, { page: 'step1' }, { page: 'step2' }, { page: 'step3' }, { page: 'step4' }, { page: 'step5' }, { page: 'marketing', variant: 'rejected' }]

export function filmOptions(unit: string): { arrive: boolean; leave: boolean; after?: string } {
  const units = config.film.units
  const i = units.findIndex((u) => u.id === unit)
  if (i < 0) throw new Error(`No page called "${unit}" in film.units`)
  return { arrive: i > 0, leave: i < units.length - 1, ...(i > 0 ? { after: units[i - 1]!.id } : {}) }
}
