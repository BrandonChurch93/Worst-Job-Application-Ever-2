import type { Acting, Reaction } from '../../../cursor/body'
import { frame, homePose, mixPose, smooth } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { config } from '../../../config'
import { buttonWidth, RIGHT } from '../../../shell/parts'
import { CONTINUE_Y } from '../layout'
import { filmFrameNow } from '../../../boss/film/cues'
import { browseBox, FILM_SLOT, HALF_X, landing, PAPER, PAPER_REST, SLOT as SITE_SLOT, TILE, ZONE } from './layout'

// How much later than before change note 002 the film's bite and all that follows it come, in seconds: the room the new beats before the bite take. The tug, the loss and the strips keep their shape and their length.
export const LATE = 1.5
// How long the film holds on "Resume received" before the page turns, in seconds: the room the narrator's line on that message takes. The unit ends half a second after the turn starts.
export const HOLD = 5.5
const TURN = config.film.units.find((u) => u.id === 'step1')!.seconds - 0.5

// Seconds of the stage: the sheet's slide in, the bite, the tug in the film, and how long the arrow stays lost, live and in the film.
export const RESUME_TIMES = { paperSlide: 0.42, bite: 0.4, tugFilm: 4.52, lost: 0.3, lostFilm: 0.84 }
// Change note 012, items 14, 16 and 17, on a frame of the real film alone: the bite comes `late` seconds after the drop of the old film, the arrow is dragged to the mouth over `drag` seconds and goes through the cutters in `through`, its strips coming out below in the same frames; they lie `lie` seconds before they gather. The arrow comes back whole in the tray, `off` px north of where it used to, and drags itself as far as it used to.
export const REAL = { late: 2.6, drag: 1.1, through: 0.5, lie: 0.4, hold: 5.04, off: 50 }
const lens = (): boolean => filmFrameNow() !== null
export const lateNow = (): number => (lens() ? REAL.late : LATE)
export const lostNow = (): number => (lens() ? REAL.drag : RESUME_TIMES.lostFilm)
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
  FRAME: film ? { w: 700, mid: slot.cx, top: slot.cy - 200 } : { w: 620, mid: slot.cx + 4, top: slot.cy - 205 }
})
const SITE = mouthOf(SITE_SLOT, false)
const FILM = mouthOf(FILM_SLOT, true)
export const mouthNow = (): Mouth => (filmFrameNow() !== null ? FILM : SITE)
export const BITE = SITE.BITE
export const HOOD = SITE.HOOD
export const FRINGE = { from: 0.12, step: 0.03, rate: 1.2, most: 0.34 }
export const PILE = SITE.PILE
export const SHRED = { in: 0.3, gone: 0.46, strips: 0.12, pile: 0.64, pileSeconds: 1.14, empty: 1.56, emptySeconds: 0.75, hold: 0.3, zip: 1.78, zipSeconds: 1.0, end: 2.8 }
const REAL_SHRED: typeof SHRED = { in: 0.1, gone: REAL.through, strips: 0, pile: 0, pileSeconds: REAL.through + REAL.lie, empty: 0.66, emptySeconds: 0.75, hold: 0.3, zip: REAL.through + REAL.lie, zipSeconds: 1.0, end: REAL.through + REAL.lie + 1.02 }
export const shredNow = (): typeof SHRED => (lens() ? REAL_SHRED : SHRED)
export const TRUDGE = { x: 96, y: 84, first: [0.42, 0.62] as [number, number], share: 0.42, second: [0.8, 1.02] as [number, number] }
export const END = { sag: 0.03 }
// The film's hold on the message, every time in seconds before the page turns: the arrow looks up at the message from where it dragged itself, goes up under it and sags, then trudges to Continue and presses it. `under` is where it stands under the message, as shares of the drop zone.
export const AFTER = { look: 3.35, up: [3.05, 2.45] as [number, number], under: { x: 0.52, y: 0.83 }, sag: 2.28, go: [1.7, 0.52] as [number, number], on: { x: -6, y: 2 }, press: 0.3 }
// The film before the bite, every time a second of the unit: a wind-up where it stands, a strut to Browse files, a look at the ordinary field, the press; a start at the folder, a walk to the file, the pick; proud, it struts back to stand by its sheet in the drop zone and dusts itself off; the wind makes it start and it runs after the sheet. `drop` is the second the wind lets the sheet go over the slot.
export const RESUME = {
  look: -1, leave: 17.8, walk: [18.0, 18.5] as [number, number], on: { x: 12, y: 6 }, press: 18.75,
  see: 18.87, toFile: [18.96, 19.26] as [number, number], file: { x: -8, y: -4 }, pick: 19.4,
  proud: 19.56, back: [19.66, 20.06] as [number, number], beside: { x: 58, y: 66 }, dust: 20.1,
  gust: 20.26, chase: [20.48, 20.92] as [number, number], near: { x: -96, y: -176 },
  raise: 0, high: 0, drop: 19.52 + LATE
}
// The temper of the tug: a stamp as the sheet is caught, a wind-up before each haul, a second stamp, and nothing in the half second before the key picture. Then the big bite: a start, and it stands scared and still, pulled thin, until the sheet goes.
const temperOf = (late: number) => ({ stamps: [20.14 + late, 22.02 + late], stamp: 330, hauls: [20.2 + late, 20.9 + late, 21.66 + late, 22.46 + late], scared: 23.2 + late, back: [23.52 + late, 23.96 + late], lost: [0, 0.46] as [number, number] })
export const TEMPER = temperOf(LATE)
const TEMPER_SITE = TEMPER
const REAL_TEMPER = temperOf(REAL.late)
// The real film's start, slower: it looks at the new field where it stands, winds up, and walks to Browse files in more than a second; from the press on every beat keeps its length and comes that much later.
const REAL_RESUME: typeof RESUME = {
  ...RESUME, look: 18.02, leave: 18.3, walk: [18.5, 19.6], press: 19.85,
  see: 19.97, toFile: [20.06, 20.36], pick: 20.5,
  proud: 20.66, back: [20.76, 21.16], dust: 21.2,
  gust: 21.36, chase: [21.58, 22.02], drop: 19.52 + REAL.late
}
export const resumeNow = (): typeof RESUME => (lens() ? REAL_RESUME : RESUME)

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

export const tugReach = (rate: number): number => Math.min(TUG.reach.max, Math.max(TUG.reach.min, TUG.reach.rest + rate * (rate > 0 ? TUG.reach.bite : TUG.reach.haul)))

function tugPoint(tau: number): { x: number; y: number } {
  const { SLOT } = mouthNow()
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
  const { SLOT, PILE } = mouthNow()
  const RESUME = resumeNow()
  const TEMPER = lens() ? REAL_TEMPER : TEMPER_SITE
  const SHRED = shredNow()
  const lostFor = lostNow()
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
  const off = TRUDGE.y + (lens() ? REAL.off : 0)
  pull(whole + TRUDGE.first[0], whole + TRUDGE.first[1], PILE.x + TRUDGE.x * TRUDGE.share, PILE.y + off * TRUDGE.share, { ease: 'out' })
  pull(whole + TRUDGE.second[0], whole + TRUDGE.second[1], PILE.x + TRUDGE.x, PILE.y + off, { ease: 'out' })
  // The hold on the message: every move that has its room before the page turns is made, so a shorter unit only loses the last of them.
  const turn = lost + lostFor + SHRED.empty + SHRED.emptySeconds + SHRED.hold + (lens() ? REAL.hold : HOLD)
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
  const f = mouthNow().FRAME
  return { x: Math.min(TUG_EDGE - f.w, f.mid - f.w / 2), y: f.top, w: f.w, h: (f.w * 9) / 16 }
}
// It starts in as the wind starts and stands before the bite; `key` is the second of the kit's still and is not moved.
export const CAMERA = { in: [20.28, 21.2] as [number, number], key: 23.025, out: [26.2 + LATE, 26.8 + LATE] as [number, number] }
const CAMERA_SITE = CAMERA
const REAL_CAMERA: typeof CAMERA = { in: [21.38, 22.3], key: CAMERA.key + REAL.late - LATE, out: [28.9, 29.5] }
const glide = (t: number): number => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * u * (u * (u * 6 - 15) + 10)
}

export function filmCamera(time: number): CameraPose {
  const home = homePose(0)
  const CAMERA = lens() ? REAL_CAMERA : CAMERA_SITE
  if (time <= CAMERA.in[0] || time >= CAMERA.out[1]) return home
  const u = glide((time - CAMERA.in[0]) / (CAMERA.in[1] - CAMERA.in[0])) * (1 - glide((time - CAMERA.out[0]) / (CAMERA.out[1] - CAMERA.out[0])))
  return mixPose(home, frame(tugFrame()), u)
}
