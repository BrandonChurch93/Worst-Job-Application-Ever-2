import type { Acting, Reaction } from '../../../cursor/body'
import { frame, homePose, mixPose, smooth } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { config } from '../../../config'
import { buttonWidth, RIGHT } from '../../../shell/parts'
import { CONTINUE_Y } from '../layout'
import { browseBox, FILM_SLOT, HALF_X, landing, PAPER, PAPER_REST, SLOT as SITE_SLOT, TILE, ZONE } from './layout'

// How much later than before change note 002 the film's bite and all that follows it come, in seconds: the room the beats before the bite take, with the slower start of change note 012. The tug keeps its shape and its length.
export const LATE = 2.6
// How long the film holds on "Resume received" before the page turns, in seconds: the room the narrator's line on that message takes. The unit ends half a second after the turn starts.
export const HOLD = 5.47
const TURN = config.film.units.find((u) => u.id === 'step1')!.seconds - 0.5

// Seconds of the stage: the sheet's slide in, the bite, the tug in the film, and how long the arrow stays lost, live and in the film.
export const RESUME_TIMES = { paperSlide: 0.42, bite: 0.4, tugFilm: 4.52, lost: 0.3, lostFilm: 1.1 }
// Change note 012, items 14, 16 and 17, in the film (film mode, so the cut list has the frames the picture has; the live site has none of it): the arrow is dragged to the mouth over `lostFilm` seconds and goes through the cutters in `through`, its strips coming out below in the same frames; they lie `lie` seconds before they gather, which takes `gather`. The arrow comes back whole in the tray, `off` px north of where it used to, and drags itself as far as it used to; the machine stays up `tidy` seconds after the message, until the arrow is off its tray.
export const REAL = { through: 0.5, lie: 0.14, off: 50, gather: 0.32, tidy: 1.2 }
// The beats before the bite, in seconds, in the film and on the live site, where the visitor sets the pace and each beat takes the room it needs: how long Browse stays down, the folder's way up and down, the file lit before the sheet leaves, the sheet's flight to the drop zone, how long it lies there, and the wind. The machine and its plate are up `machine` into the wind. `wait` is how long an idle visitor's folder stands open before the page picks the file itself.
export const FLOW = {
  film: { press: 0.1, pop: 0.25, shut: 0.25, lit: 0.12, fly: 0.45, lie: 0.25, wind: 0.8 },
  live: { press: 0.12, pop: 0.3, shut: 0.3, lit: 0.22, fly: 0.55, lie: 0.5, wind: 0.95 },
  machine: 0.25, wait: 0.5
}
// The wind: the sheet leaves the drop zone on a rising bend (`bend` px to the side of the straight line, `high` px over the card at the most), swinging `swing` radians `turns` times and coming to rest upright over the slot; `off` is the share of the wind that has blown before it lifts. The streaks: how many, how long each lives, how far apart they start, their speed in px a second and their heading in radians down from level.
export const WIND = { off: 0.16, bend: 70, high: 64, swing: 0.75, turns: 1.6, streaks: 10, life: 0.36, every: 0.065, speed: 1800, heading: 0.52, long: [264, 168, 312], wide: 6, z: 30, spread: 250 }

export const TUG = { stiff: 2600, damp: 36, strainPx: 9.6, lead: 0.4, shoulder: { x: 14, y: 30 }, hands: 31, rateLag: 0.07, inside: 4, least: 28, reach: { rest: 43, min: 37, max: 52, bite: 26, haul: 70 } }
// What stands round the mouth, on the live site and in the film: where the bitten sheet lies, where the strips come out and how high, where the arrow's strips pile, and the film's frame of the tug.
export interface Mouth {
  film: boolean
  SLOT: { w: number; h: number; cx: number; cy: number }
  BITE: { x: number; y: number; jerk: number; settle: number; snap: number }
  HOOD: { y: number; z: number }
  PILE: { x: number; y: number }
  FRAME: { w: number; mid: number; top: number }
}
const mouthOf = (slot: Mouth['SLOT'], film: boolean): Mouth => ({
  film,
  SLOT: slot,
  BITE: { x: slot.cx - PAPER.w / 2, y: slot.cy - PAPER.h + 11, jerk: 9, settle: 0.5, snap: 0.72 },
  HOOD: film ? { y: slot.cy + 46, z: 9 } : { y: slot.cy + 17, z: 26 },
  PILE: film ? { x: slot.cx - 20, y: slot.cy + 62 } : { x: slot.cx - 20, y: slot.cy + 60 },
  FRAME: film ? { w: 676, mid: slot.cx, top: slot.cy - 200 } : { w: 620, mid: slot.cx + 4, top: slot.cy - 205 }
})
const SITE = mouthOf(SITE_SLOT, false)
const FILM = mouthOf(FILM_SLOT, true)
// The film's place of the mouth and its timing go by the mode the page runs in; what the machine looks like goes by the film's lens, where it is drawn.
export const mouthFor = (film: boolean): Mouth => (film ? FILM : SITE)
export const BITE = SITE.BITE
export const HOOD = SITE.HOOD
export const FRINGE = { from: 0.12, step: 0.03, rate: 1.2, most: 0.34 }
export const PILE = SITE.PILE
export const SHRED = { in: 0.3, gone: 0.46, strips: 0.12, pile: 0.64, pileSeconds: 1.14, empty: 1.56, emptySeconds: 0.75, hold: 0.3, zip: 1.78, zipSeconds: 1.0, end: 2.8 }
// The film's: the strips gather as soon as they lie, so the arrow is whole while the camera is still at the machine; it stands whole and held until "Resume received" does, and that has to come before `end`, where this stage is over.
export const FILM_SHRED: typeof SHRED = { in: 0.1, gone: REAL.through, strips: 0, pile: 0, pileSeconds: REAL.through + REAL.lie, empty: REAL.through + 0.1, emptySeconds: 0.46, hold: 0.22, zip: REAL.through + REAL.lie, zipSeconds: REAL.gather, end: REAL.through + 0.8 }
export const shredFor = (film: boolean): typeof SHRED => (film ? FILM_SHRED : SHRED)
export const TRUDGE = { x: 96, y: 84, first: [0.42, 0.62] as [number, number], share: 0.42, second: [0.8, 1.02] as [number, number] }
export const END = { sag: 0.03 }
// The film's hold on the message, every time in seconds before the page turns: the arrow looks up at the message from where it dragged itself, goes up under it and sags, then trudges to Continue and presses it. `under` is where it stands under the message, as shares of the drop zone.
export const AFTER = { look: 3.35, up: [3.05, 2.45] as [number, number], under: { x: 0.52, y: 0.83 }, sag: 2.28, go: [1.7, 0.52] as [number, number], on: { x: -6, y: 2 }, press: 0.3 }
// The film before the bite, every time a second of the unit: it looks at the new field where it stands, winds up and walks to Browse files in more than a second (change note 012, item 14), a look at the ordinary field, the press; a start at the folder, a walk to the file, the pick; proud, it struts back to stand by its sheet in the drop zone and dusts itself off; the wind makes it start and it runs after the sheet. `drop` is the second the wind lets the sheet go over the slot.
export const RESUME = {
  look: 18.02, leave: 18.3, walk: [18.5, 19.6] as [number, number], on: { x: 12, y: 6 }, press: 19.85,
  see: 19.97, toFile: [20.06, 20.36] as [number, number], file: { x: -8, y: -4 }, pick: 20.5,
  proud: 20.66, back: [20.76, 21.16] as [number, number], beside: { x: 58, y: 66 }, dust: 21.2,
  gust: 21.36, chase: [21.58, 22.02] as [number, number], near: { x: -96, y: -176 },
  raise: 0, high: 0, drop: 19.52 + LATE
}
// The temper of the tug: a stamp as the sheet is caught, a wind-up before each haul, a second stamp, and nothing in the half second before the key picture. Then the big bite: a start, and it stands scared and still, pulled thin, until the sheet goes.
const temperOf = (late: number) => ({ stamps: [20.14 + late, 22.02 + late], stamp: 330, hauls: [20.2 + late, 20.9 + late, 21.66 + late, 22.46 + late], scared: 23.2 + late, back: [23.52 + late, 23.96 + late], lost: [0, 0.46] as [number, number] })
export const TEMPER = temperOf(LATE)

const TUG_CURVE: [number, number, number, number][] = [
  [0, 0.125, 0.2, 4], [0.3, 0.15, 0.14, 0], [0.8, 0.11, 0.28, 25], [1.05, 0.26, -0.12, 5], [1.55, 0.22, 0.42, 22], [1.8, 0.37, 0.06, 0], [2.3, 0.33, 0.52, 24],
  [2.6, 0.48, 0.16, 1], [2.95, 0.455, 0.47, 17], [3.2, 0.44, 0.47, 18], [3.48, 0.6, 0.1, 5], [3.62, 0.61, 0.1, 22], [3.9, 0.655, 0.12, 20], [4.2, 0.63, 0.13, 25], [4.52, 0.95, 0, 3]
]

function tugAt(t: number, column: 1 | 2 | 3): number {
  if (t <= 0) return TUG_CURVE[0]![column]
  for (let i = 1; i < TUG_CURVE.length; i++) {
    const a = TUG_CURVE[i - 1]!
    const b = TUG_CURVE[i]!
    if (t <= b[0]) return a[column] + (b[column] - a[column]) * smooth((t - a[0]) / (b[0] - a[0]))
  }
  return TUG_CURVE[TUG_CURVE.length - 1]![column]
}

export const tugCurve = (t: number): number => tugAt(t, 1)

// A TRIAL: the seconds of the tug at which the machine starts a haul, read off the curve.
export const tugHauls: number[] = TUG_CURVE.filter((k, i) => i + 1 < TUG_CURVE.length && TUG_CURVE[i + 1]![1] - k[1] > 0.1).map((k) => k[0])

export const tugReach = (rate: number): number => Math.min(TUG.reach.max, Math.max(TUG.reach.min, TUG.reach.rest + rate * (rate > 0 ? TUG.reach.bite : TUG.reach.haul)))

function tugPoint(tau: number): { x: number; y: number } {
  const { SLOT } = FILM
  const amount = tugCurve(tau)
  const reach = tugReach((tugCurve(tau + 0.03) - tugCurve(tau - 0.03)) / 0.06)
  const lean = tugAt(tau, 2)
  const strain = (tugAt(tau, 3) + 4 * Math.sin(tau * 23)) * TUG.lead
  const far = Math.max(TUG.least, PAPER.h * (1 - amount) - TUG.inside) + strain * (1 + TUG.stiff / 480) + reach
  return { x: SLOT.cx - Math.sin(lean) * far - TUG.shoulder.x, y: SLOT.cy - Math.cos(lean) * far - TUG.shoulder.y }
}

// The sheet is no longer carried in the film, so nothing raises it. Kept for the page's script, which hands it on.
export const raised = (_time: number): number => 0

type Ease = 'smooth' | 'line' | 'in' | 'out' | 'snap' | 'stomp'
export interface MoveOptions { arc?: number; side?: number; ease?: Ease; hop?: boolean }
// What the page's script hands a stage to write its part of the film with: a move of the pointer from where it is, a cue for the body, a press held from one second to another, and the first second that is still free.
export interface Writer {
  to(t0: number, t1: number, x: number, y: number, o?: MoveOptions): void
  cue(at: number, c: { act?: Acting; react?: Reaction; hop?: number }): void
  hold(from: number, to: number): void
  free(): number
}

// The film of the stage, every time a second of the unit. It answers the seconds of the drop, the bite and the loss.
export function planResume(w: Writer): { drop: number; bite: number; lost: number } {
  // step1.resume: a wind-up, a strut to Browse files, the press, a start at the folder, the pick of the file, a proud strut back to the sheet, a start at the wind, a run after the sheet
  const { SLOT, PILE } = FILM
  const SHRED = FILM_SHRED
  const lostFor = RESUME_TIMES.lostFilm + (CINE.on && DRAG_LONG.on ? DRAG_LONG.frames / 60 : 0)
  const land = landing()
  const chip = browseBox()
  const browse = { x: chip.x + chip.w / 2 + RESUME.on.x, y: chip.y + chip.h / 2 + RESUME.on.y }
  const file = { x: PAPER_REST.x + PAPER.w / 2 + RESUME.file.x, y: PAPER_REST.y + PAPER.h / 2 + RESUME.file.y }
  if (RESUME.look >= 0) w.cue(RESUME.look, { react: 'doubleTake' })
  w.cue(RESUME.leave, { react: 'anticipate' })
  w.cue(RESUME.leave + 0.02, { act: 'confident' })
  w.to(RESUME.walk[0], RESUME.walk[1], browse.x, browse.y, { arc: -34 })
  w.cue(RESUME.press - 0.03, { react: 'tap' })
  w.hold(RESUME.press, RESUME.press + 0.09)
  w.cue(RESUME.see, { react: 'doubleTake' })
  w.to(RESUME.toFile[0], RESUME.toFile[1], file.x, file.y, { arc: 30 })
  w.cue(RESUME.pick - 0.03, { react: 'tap' })
  w.hold(RESUME.pick, RESUME.pick + 0.09)
  w.cue(RESUME.proud, { act: 'proud' })
  w.to(RESUME.back[0], RESUME.back[1], land.x + PAPER.w + RESUME.beside.x, land.y + RESUME.beside.y, { arc: 44 })
  w.cue(RESUME.dust, { react: 'dustOff' })
  w.cue(RESUME.gust, { react: 'startle' })
  w.cue(RESUME.gust + 0.04, { act: 'nervous' })
  w.to(RESUME.chase[0], RESUME.chase[1], SLOT.cx + RESUME.near.x, SLOT.cy + RESUME.near.y, { arc: 16, ease: 'in' })

  // step1.tug: the paper's curve places the pointer, so the body leans, loses ground and wins a little of it back
  const bite = RESUME.drop + RESUME_TIMES.bite
  const lost = bite + RESUME_TIMES.tugFilm
  const over = tugPoint(0)
  w.to(RESUME.drop + 0.03, bite - 0.05, over.x, over.y, { arc: 10, ease: 'out' })
  for (let at = bite + 0.15; at < lost; at += 0.05) {
    const p = tugPoint(at - bite)
    w.to(Math.max(w.free(), at - 0.05), at, p.x, p.y, { ease: 'line' })
  }
  for (const at of TEMPER.stamps) {
    w.cue(at, { hop: TEMPER.stamp })
    w.cue(at + 0.02, { react: 'tap' })
  }
  for (const at of TEMPER.hauls) w.cue(at, { react: 'anticipate' })
  w.cue(TEMPER.scared, { react: 'startle' })
  for (const at of TEMPER.back) w.cue(at, { react: 'rear' })
  w.cue(TEMPER.scared + 0.02, { act: 'scared' })
  w.cue(lost + TEMPER.lost[0], { react: 'recoil' })
  w.cue(lost + TEMPER.lost[1], { react: 'cower' })

  // step1.shredded: where it comes back together. It sags at what the form says and stays an arrow, then drags itself off the slot in two pulls with a stop between, bent and low
  const whole = lost + lostFor + SHRED.end
  w.to(lost + 0.1, lost + 0.2, PILE.x, PILE.y, { ease: 'out' })
  w.cue(whole + END.sag, { act: 'exhausted' })
  const pull = (t0: number, t1: number, x: number, y: number, o: MoveOptions): boolean => {
    if (t0 < w.free() || t1 >= TURN) return false
    w.to(t0, t1, x, y, o)
    return true
  }
  const off = TRUDGE.y + REAL.off
  pull(whole + TRUDGE.first[0], whole + TRUDGE.first[1], PILE.x + TRUDGE.x * TRUDGE.share, PILE.y + off * TRUDGE.share, { ease: 'out' })
  pull(whole + TRUDGE.second[0], whole + TRUDGE.second[1], PILE.x + TRUDGE.x, PILE.y + off, { ease: 'out' })
  // The hold on the message: every move that has its room before the page turns is made, so a shorter unit only loses the last of them.
  const turn = lost + lostFor + SHRED.empty + SHRED.emptySeconds + SHRED.hold + HOLD
  if (turn - AFTER.look > w.free() && turn - AFTER.look < TURN) w.cue(turn - AFTER.look, { react: 'doubleTake' })
  if (pull(turn - AFTER.up[0], turn - AFTER.up[1], ZONE.x + ZONE.w * AFTER.under.x, ZONE.y + ZONE.h * AFTER.under.y, { ease: 'out', arc: 8 })) w.cue(turn - AFTER.sag, { react: 'cower' })
  const wide = buttonWidth('copy:step1.continue')
  if (pull(turn - AFTER.go[0], turn - AFTER.go[1], RIGHT - wide / 2 + AFTER.on.x, CONTINUE_Y + 5 + config.scale.sizes.button / 2 + AFTER.on.y, { ease: 'smooth', arc: -18 }) && turn - AFTER.press + 0.09 < TURN) {
    w.cue(turn - AFTER.press - 0.03, { react: 'tap' })
    w.hold(turn - AFTER.press, turn - AFTER.press + 0.09)
  }
  return { drop: RESUME.drop, bite, lost }
}

// The film camera in the tug: one straight move in, one still frame, one straight move out. Until the wind it is at home, where the drop zone and the folder are both whole in the picture. The eye goes down one line from home to the frame with one ease on all of it and looks straight down the whole way, so one point of the page keeps its place on the screen. The frame holds the drop zone's lower rim, the slot, the machine, the whole cursor with its arms and where the pile lands, and stands still from before the first bite until the pile is down.
const TUG_EDGE = HALF_X - 16
const tugFrame = (): { x: number; y: number; w: number; h: number } => {
  const f = FILM.FRAME
  return { x: Math.min(TUG_EDGE - f.w, f.mid - f.w / 2), y: f.top, w: f.w, h: (f.w * 9) / 16 }
}
// It starts in as the wind starts and stands before the bite; `key` is the second of the kit's still and is not moved. It starts out when the arrow is whole again and is home before the message shows.
export const CAMERA = { in: [21.38, 22.3] as [number, number], key: 24.125, out: [29.13, 29.43] as [number, number] }
const glide = (t: number): number => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * u * (u * (u * 6 - 15) + 10)
}

export const CINE = { on: false }
// A TRIAL of a longer drag, inside CINE only and off until the Builder's word: the cutters have the arrow `frames` frames longer, three blows for two, and every frame after it is that much later. While it lasts the lens nears the mouth by `near` of its distance in one eased move and its aim goes `sink` px south and `east` px east.
export const DRAG_LONG = { on: false, frames: 72, near: 0.16, sink: 50, east: 36, first: 24, low: 5, last: { in: 10, air: 16, held: 12, late: 10, took: [[0, 0], [2, 0.2], [4, 0.23], [5.1, 0.46], [7, 0.48], [8.1, 0.56], [9.95, 0.565], [10, 1]] as [number, number][], up: [2, 0.5] as [number, number], jerk: [0.16, 2, 0.9] as [number, number, number] }, count: { on: false, tilt: [48, 52] as [number, number], far: 0.1, low: 42, near: 0.04, sink: 92 } }
// The last pull, in three stages one can see: the share of what is left of him the cutters have by the frames since it began. A third and held by his arms, two thirds, the last of him, gone.
export const lastTook = (frames: number): number => {
  const keys = DRAG_LONG.last.took
  if (frames <= 0) return 0
  for (let i = 1; i < keys.length; i++) {
    const [at, far] = keys[i]!
    const [was, from] = keys[i - 1]!
    if (frames <= at) return from + (far - from) * (1 - (1 - (frames - was) / (at - was)) ** 2)
  }
  return 1
}
// How far he is tipped up in the last pull, 0 to 1: `up[1]` of it within `up[0]` frames, the rest as the cutters take him.
export const lastUp = (frames: number): number => {
  const [within, share] = DRAG_LONG.last.up
  const first = share * Math.min(1, Math.max(0, frames / within))
  return first + (1 - first) * lastTook(frames)
}
// As the cutters catch him he jerks about the nip: radians to the east, from `jerk[1]` frames on, one swing in two frames and dying.
export const lastJerk = (frames: number): number => {
  const [far, from, die] = DRAG_LONG.last.jerk
  const since = frames - from
  return since <= 0 || since > 4 ? 0 : far * Math.exp(-since * die) * Math.sin(Math.PI * since)
}
// A TRIAL, off until the Builder's word: the lens of the fight. Through the wind, from frame `wind`, it comes down in one eased move to a near view of the mouth from the south, its aim trailing the arrow north by `trail` and its eye standing back by `widen` on the way; it creeps for `creep` frames from the bite and eases back to a held view by frame `high`, changes its framing on each haul of the machine within `whip` frames and drifts in between, is knocked back at the loss within `knock` frames, glides after the arrow to the frame `fled` and on to the brink of the mouth by `back`, is knocked down with the first blow within `knock` frames and stands on the machine while the arrow is dragged, then holds the mouth and the tray through the cutters and goes home as the film's own does.
// Each framing: tilt off straight down, degrees; the eye's turn east of south, degrees; its distance; where it looks, from the mouth, east and north, and how high; the angle of view; the roll; and 1 where up in the picture is up from the page, not page north. While the arrow is dragged the lens stands on the machine and nears it by no more than 1 less `still`.
const MOUTH = { x: FILM_SLOT.cx - 960, y: 540 - FILM_SLOT.cy }
const VIEWS: Record<string, number[]> = {
  pre: [44, 6, 342, 0, 52, 10, 22, 0],
  hold: [44, 6, 388, 0, 60.5, 10, 22, 0],
  first: [36, 0, 250, 0, 70, 10, 22, 0],
  round: [44, 350, 330, -30, 70, 14, 22, 0],
  wide: [58, 350, 320, -40, 40, 14, 22, 0],
  near: [50, 14, 215, 6, 30, 16, 24, 0],
  last: [62, 14, 250, 4, 44, 16, 22, 0],
  bite: [20, 0, 420, -8, 56, 14, 22, 0],
  land: [42, 8, 262, -24, 66, 14, 26, 0],
  fled: [44, 8, 250, -62, 58, 14, 26, 0],
  brink: [44, 8, 318, -24, 73, 14, 26, 0],
  drag: [44, 8, 318, -24, 54, 14, 26, 0]
}
const CINE_AT = { wind: 2419, bite: 2491, creep: 5, crept: 0.003, high: 2512, fall: 15, whip: 8, knock: 2, hauls: [2525, 2579, 2633, 2688, 2742], loss: 2762, fled: 2784, back: 2798, into: 2832, tray: 2858, down: 3, drift: 0.975, still: 0.99, trail: [2436, 64, 0.85], widen: [2446, 0.65, 1.2], soft: 1.5 }
type Raw = { eye: number[]; target: number[]; up: number[]; fov: number }
const rawOf = (v: number[], push = 1): Raw => {
  const tilt = (v[0]! * Math.PI) / 180
  const az = (v[1]! * Math.PI) / 180
  const roll = (v[7]! * Math.PI) / 180
  const d = v[2]! * push
  const t = [MOUTH.x + v[3]!, MOUTH.y + v[4]!, v[5]!]
  return { eye: [t[0]! + d * Math.sin(tilt) * Math.sin(az), t[1]! - d * Math.sin(tilt) * Math.cos(az), t[2]! + d * Math.cos(tilt)], target: t, up: v[8] ? [0, 0, 1] : [Math.sin(roll), Math.cos(roll), 0], fov: v[6]! }
}
const rawPose = (p: CameraPose): Raw => ({ eye: [...p.eye], target: [...p.target], up: [...(p.up ?? [0, 1, 0])], fov: p.fov })
const second = (frame: number): number => (frame - 1140) / 60
function cineCamera(at: number): CameraPose {
  const c = CINE_AT
  const more = DRAG_LONG.on ? DRAG_LONG.frames / 60 : 0
  const from = second(c.back + c.knock)
  const span = second(c.into) - from
  const time = at <= from ? at : at >= from + span + more ? at - more : from + ((at - from) * span) / (span + more)
  const tray = c.tray + (DRAG_LONG.on ? DRAG_LONG.last.late : 0)
  if (time <= second(c.wind) || time >= second(tray)) return ownCamera(time)
  const own = rawOf(VIEWS.pre!)
  const first = rawOf(VIEWS.first!)
  if (time <= second(c.bite)) {
    const from = rawPose(ownCamera(time))
    const k = glide((time - second(c.wind)) / (second(c.bite) - second(c.wind)))
    const near = (p: number[], q: number[]): number[] => p.map((n, j) => n + (q[j]! - n) * k)
    const hump = ([at, , bend]: number[]): number => {
      const x = (time - second(at!)) / (second(c.bite) - second(at!))
      return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x ** bend!) ** c.soft
    }
    const north = c.trail[1]! * hump(c.trail)
    const back = 1 + c.widen[1]! * hump(c.widen)
    const target = near(from.target, own.target).map((n, j) => (j === 1 ? n + north : n))
    const eye = near(from.eye, own.eye).map((n, j) => target[j]! + ((j === 1 ? n + north : n) - target[j]!) * back)
    return { eye: eye as [number, number, number], target: target as [number, number, number], up: near(from.up, own.up) as [number, number, number], fov: from.fov + (own.fov - from.fov) * k }
  }
  const part = (p: number[], q: number[]): number[] => p.map((n, j) => n + (q[j]! - n) * c.crept)
  const crept: Raw = { eye: part(own.eye, first.eye), target: part(own.target, first.target), up: part(own.up, first.up), fov: own.fov + (first.fov - own.fov) * c.crept }
  const keys: { at: number; raw: Raw; ease: number }[] = [{ at: c.bite, raw: own, ease: 0 }, { at: c.bite + c.creep, raw: crept, ease: 1 }, { at: c.high, raw: rawOf(VIEWS.hold!), ease: 3 }]
  const order = ['pre', 'round', 'wide', 'near', 'last', 'bite']
  c.hauls.forEach((haul, i) => {
    keys.push({ at: haul, raw: rawOf(VIEWS[i ? order[i]! : 'hold']!, c.drift), ease: 1 })
    keys.push({ at: haul + c.whip, raw: rawOf(VIEWS[order[i + 1]!]!), ease: 2 })
  })
  keys.push({ at: c.loss + 1, raw: rawOf(VIEWS.bite!, c.drift), ease: 1 })
  keys.push({ at: c.loss + 1 + c.knock, raw: rawOf(VIEWS.land!), ease: 2 })
  keys.push({ at: c.fled, raw: rawOf(VIEWS.fled!), ease: 0 })
  keys.push({ at: c.back, raw: rawOf(VIEWS.brink!), ease: 0 })
  const tally = DRAG_LONG.count
  const opened = tally.on ? VIEWS.drag!.map((n, j) => (j === 0 ? tally.tilt[0] : j === 2 ? n * (1 + tally.far) : j === 3 ? n + DRAG_LONG.first : j === 4 ? n - tally.low : n)) : VIEWS.drag!.map((n, j) => (j === 3 ? n + DRAG_LONG.first : j === 4 ? n - DRAG_LONG.low : n))
  keys.push({ at: c.back + c.knock, raw: rawOf(DRAG_LONG.on ? opened : VIEWS.drag!), ease: 2 })
  const sunk = tally.on ? VIEWS.drag!.map((n, j) => (j === 0 ? tally.tilt[1] : j === 2 ? n * (1 - tally.near) : j === 4 ? n - tally.sink : j === 3 ? n + DRAG_LONG.east : n)) : VIEWS.drag!.map((n, j) => (j === 2 ? n * (1 - DRAG_LONG.near) : j === 4 ? n - DRAG_LONG.sink : j === 3 ? n + DRAG_LONG.east : n))
  keys.push(DRAG_LONG.on ? { at: c.into, raw: rawOf(sunk), ease: 3 } : { at: c.into, raw: rawOf(VIEWS.drag!, c.still), ease: 1 })
  if (DRAG_LONG.on) keys.push({ at: c.into + DRAG_LONG.last.held, raw: rawOf(sunk), ease: 1 })
  keys.push({ at: tray, raw: rawPose(ownCamera(second(tray))), ease: c.down })
  let i = 1
  while (i < keys.length - 1 && time > second(keys[i]!.at)) i++
  const a = keys[i - 1]!
  const b = keys[i]!
  const x = Math.min(1, Math.max(0, (time - second(a.at)) / (second(b.at) - second(a.at))))
  const u = b.ease === 1 ? x : b.ease === 2 ? 1 - (1 - x) ** 3 : b.ease === 3 ? x * x * (3 - 2 * x) : glide(x)
  const mix = (p: number[], q: number[]): number[] => p.map((n, j) => n + (q[j]! - n) * u)
  const eye = mix(a.raw.eye, b.raw.eye)
  const target = mix(a.raw.target, b.raw.target)
  const up = mix(a.raw.up, b.raw.up)
  return { eye: eye as [number, number, number], target: target as [number, number, number], up: up as [number, number, number], fov: a.raw.fov + (b.raw.fov - a.raw.fov) * u }
}

export function filmCamera(time: number): CameraPose {
  return CINE.on ? cineCamera(time) : ownCamera(time)
}

function ownCamera(time: number): CameraPose {

  const home = homePose(0)
  if (time <= CAMERA.in[0] || time >= CAMERA.out[1]) return home
  const u = glide((time - CAMERA.in[0]) / (CAMERA.in[1] - CAMERA.in[0])) * (1 - glide((time - CAMERA.out[0]) / (CAMERA.out[1] - CAMERA.out[0])))
  return mixPose(home, frame(tugFrame()), u)
}
