import { config } from '../../../config'
import { hash01 } from '../../../core/random'
import { HAND, type Acting } from '../../../cursor/body'
import { OUTLINE, UNIT } from '../../../cursor/contract'
import { boxOf, find } from '../../../shell/layout'
import type { LayoutNode } from '../../../copy'
import { smooth } from '../../../stage/camera'
import type { DrawList, Hint, Mode, Shape, StepIo } from '../../../stage/types'
import { M, machineShapes } from '../real/machineShape'
import { SHREDS, TWIN } from '../real/shredsShape'
import { SNAP_FROM, slotShapes } from '../real/shredderShape'
import { browseBox, landing, PAPER, PAPER_LINES, PAPER_REST, PAPER_TITLE, PLATE, resumeNodes, RING, STAGE, TILE, uploadGlyph, WIN, ZONE } from './layout'
import { filmFrameNow } from '../../../boss/film/cues'
import { CINE, DRAG_LONG, FLOW, FRINGE, mouthFor, REAL, RESUME, RESUME_TIMES as TIMES, shredFor, TUG, tugCurve, tugHauls, tugReach, WIND } from './script'

export { resumeNodes, STAGE } from './layout'
export { filmCamera, planResume, type Writer } from './script'

const live = config.live
const heights = config.scale.heights
const BODY = { x: 14, y: 26 }
const STRIPS = 20
const STRIP = { paper: 42, ink: 26, wide: 2.5, every: 4, askew: 0.44 }
// How far outside Browse files and the file's tile a press still counts, in page pixels: a finger is wider than an arrow's tip.
const GRAB = 26
// The arrow stands on Browse files, not in it: this far outside the chip the ground under the arrow is already the chip's top.
const CHIP_EDGE = 4
// The beats before the bite. `field`: the drop zone as any form has it, until Browse files is pressed; `press`: the chip is down; `folder`: the window is up and waits for the file to be picked; `lit`: the file is picked;
// `fly`: the sheet is on its way to the drop zone; `lie`: it lies there; `wind`: the wind has it; `feed`: the slot has it.
type Beat = 'field' | 'press' | 'folder' | 'lit' | 'fly' | 'lie' | 'wind' | 'feed'
// The chip goes down `chip` px under a press. The window comes up out of the page `over` px past its place and settles; everything in it rides with it. The picked tile goes down `tile` px.
// The sheet flies to the drop zone `arc` px above the straight line and `high` px over the page at the most, leaning `lean` radians on the way; it lies `lie` px over the card. Before the wind lifts it the sheet shivers `shiver` radians.
const POP = { chip: 4, over: 5, tile: 1.2, arc: 54, high: 46, lean: 0.24, lie: 0.6, shiver: 0.07 }
const WINDOW = ['resume-folder', 'resume-folder-bar', 'resume-folder-knob', 'resume-folder-title', 'resume-file', 'resume-file-name']
const LIE = heights.card + 9
// On the film's machine the sheet keeps to the line of the feed while the arrow hauls from side to side: it takes this share of the arrow's lean.
const FILM_TUG = { lean: 0.28 }
// The live arrow's run after the sheet, as in the film: it starts `from` of the wind in and stands `nx`, `ny` from the slot `to` of the wind in, on a path that bends `arc` px: outrun, an arm's haul short of the film's place, so that the paper has a way to haul it in. `x` and `y` are where a visitor who follows the hint waits before the wind; while the page holds the arrow the hint is the place where it will stand, so a hand that follows finds the arrow in it at the bite. It is given back over `back` seconds at the bite, when the paper has it by the hands: one hold from the wind to the arms.
const CHASE = { on: true, from: 0.22, to: 0.8, x: -252, y: -155, arc: 16, back: 0.3, nx: -180, ny: -190 }
// The give back at the bite. A hand that waits within `near` px of where the arrow stands gets it at once. A hand left elsewhere while the page held the arrow gets it when it has moved `moved` px, or `most` seconds after the bite, and its pull comes in over `back` seconds: the arrow pulls from where it stands and is not thrown to a place the hand was left in.
const LEFT = { near: 24, moved: 14, most: 0.5, back: 0.34 }
const JAW = { tug: 14, shred: 30, lag: 0.3 }
// The film machine's cutters turn at the pace the sheet goes in on a pull, their teeth with it, and faster for the arrow. Six teeth a disc: a tooth goes less than a quarter of the way to the next in one frame of 60, so the eye never takes the turn for a stand or a turn back.
const FILM_JAW = { tug: 4, shred: 12, lag: 0.3 }
// The film's strips come out as the sheet goes in: what is out of the cover is what is in the cutters, less `inside` px on the way between them. After each pull of the machine but the first some strips tear off at the mouth (`tears`: the second of the tug, and the places across the mouth) and fall on the tray's floor within `fall` seconds, where they lie curled; each place then feeds a new strip. When the sheet's end is through, the strips slide `free` px on and lie.
const FEED = {
  inside: 7, fall: 0.36, free: [3, 12] as [number, number], freeSeconds: 0.3,
  tears: [{ at: 1.14, places: [2, 9] }, { at: 1.9, places: [5, 0, 7] }, { at: 2.7, places: [10, 3] }, { at: 3.56, places: [1, 6, 8] }]
}
// The film's loss, in seconds from the moment the sheet is gone: the sheet's end whips in and takes the hands to the nip until `let`, where they let go, the arrow yanked `yank` of the way there; it flees up and to the west to `far` (from the nip) until `fled` and is held there by the pull until `held`, shaking `shake` px on alternate frames. Then the machine has it in jerks, each `jerk` seconds long: the first takes it `slid[0]` of the way to the mouth, it claws `claw[0]` of the way back until `again`, the second takes it to `slid[1]`, its tail over the throat, where it claws `claw[1]` back. There it slips twice, at the seconds `slips`: `slip` of the way toward the nip within `slipFor` seconds, and catches itself `grip` of the way back. From `caught` it is dragged the rest of the way, its tail on the nip at the end. All the while its tail is to the mouth and its body lies on the line away from it, drawn out to `long` times its length and by `give` more on each jerk, from which it springs back; it writhes `writhe` radians at `hz`, about its tail once the pull has it, and `wild` times more over the throat. It is put where this says on every frame, not walked there at its gait, so that a jerk is a jerk. It rides `high` px over the page where its tail is over the cutters. `tail` is where its tail is from its tip.
// Where it clawed the page before each jerk it leaves two scratches, `scratch.long` px long and `scratch.apart` px apart, that fade within `scratch.fade` seconds.
const DRAG_WAS = { let: 0.12, yank: 0.2, fled: 0.38, far: { x: -150, y: -112 }, held: 0.48, jerk: 0.07, slid: [0.36, 0.8] as [number, number], claw: [0.1, 0.03] as [number, number], again: 0.7, jerkLong: 0.07, snap: 1.6, slips: [0.85, 0.95] as [number, number], slip: 0.05, slipFor: 0.035, grip: 0.012, caught: 1.035, shake: 1.3, whip: 0, whipFor: 0.05, calm: 0, tail: { x: 30.4, y: 67.8 }, axis: 0.42, low: 18, high: 40, long: 1.18, give: 0.1, writhe: 0.13, wild: 0.9, hz: 9, scratch: { long: 20, apart: 5, fade: 10 / 60, most: 1 } }
// A TRIAL with the lens of the fight: the same loss with other numbers. The second jerk is `jerkLong` seconds long and eases by `snap`; at each slip its head is whipped `whip` radians the other way and back within `whipFor` seconds; from the first slip it no longer writhes (`calm`); its scratches are `scratch.most` as dark, none while its arms are not ruled.
const DRAG_CINE: typeof DRAG_WAS = { let: 0.12, yank: 0.2, fled: 0.38, far: { x: -150, y: -112 }, held: 0.48, jerk: 0.07, slid: [0.36, 0.74] as [number, number], claw: [0.1, 0.03] as [number, number], again: 0.66, jerkLong: 0.085, snap: 1.15, slips: [0.775, 0.905] as [number, number], slip: 0.13, slipFor: 0.03, grip: 0, caught: 1.035, shake: 0.25, whip: 0, whipFor: 0.05, calm: 1, tail: { x: 30.4, y: 67.8 }, axis: 0.42, low: 18, high: 40, long: 1.18, give: 0.1, writhe: 0.065, wild: 0.9, hz: 4.5, scratch: { long: 20, apart: 5, fade: 10 / 60, most: 0 } }
// A TRIAL with the lens of the fight, in place of the jerks and slips above: the first jerk takes the arrow at `held` and the second at `again`, and from `rise` its tail is in the cutters. At the seconds `at` a blow, `blow` long, takes it `sunk` px into the cut; after each, every `teeth` seconds, a tooth takes it `jerk` px deeper and it does not come back; from `caught` it is taken to `last` px. The cutters turn `spin` times their speed on a blow, `lurch` on a tooth, `after` the frame after and `labour` between. It swings `swing` radians on a blow, its head whips `whip`, it leans by `lean` under each strain, which comes on within `out` seconds, and shivers by `shiver`.
const BITTEN = { held: 0.425, again: 0.5, rise: 30 / 60, at: [35 / 60, 49 / 60] as [number, number], blow: 2 / 60, caught: 63 / 60, sunk: [12, 28] as [number, number], last: 36, out: 5 / 60, nip: 2.5, spin: 3, spinFor: 0.1, swing: 0.09, whip: 0.08, lean: [-0.2, -0.4] as [number, number], shiver: 0.02, teeth: 4 / 60, jerk: 2.5, labour: 0.45, lurch: 2.6, after: 1.3 }
// A TRIAL of the longer drag (DRAG_LONG): three blows at `at`, each `add` px deeper within its `blow` seconds and each deeper than the one before; after each, `count` teeth `every` seconds apart take `jerk` px each, and it never comes back. Each blow throws it to a lean of its own, `lean`, the second and third across the mouth within `over` seconds from the blow's first frame: braced to the west, thrown across to the east, slammed back west and low.
// A TRIAL inside the longer drag, off until the Builder's word: what the cutters have taken of the arrow comes out under the machine in the same frame, as far out as it is deep in.
const COUNT = DRAG_LONG.count
const BITTEN_LONG = { at: [35 / 60, 67 / 60, 103 / 60], add: [8, 15, 17], count: [4, 3, 3], jerk: [1, 0.5, 0.5], every: 6 / 60, lean: [-0.2, -1.12, -0.12], over: [0, 6 / 60, 8 / 60], blow: [2 / 60, 3 / 60, 2 / 60], last: 47 }
// The pull made visible, drawn by the machine: air, dust and scraps of the sheet that run into the mouth from `from` seconds after the sheet is gone until the arrow is through. `creep` of their way they go evenly while the arrow holds out, the rest in the machine's jerks, and `on` more while the arrow is in the cutters.
const DRAFT = { from: 0.1, creep: 0.3, on: 0.8 }
// The sweat of the tug: from the second pull of the machine on.
// A TRIAL with the lens of the fight: the fists close on the sheet's two edges, `wide` px from its middle line and `up` px nearer its top, so that neither lies on a letter of the word.
const FISTS = { wide: 36, up: 6 }
const SWEAT = { from: 0.8, some: 0.45 }
// A TRIAL with the lens of the fight: at the bite the sheet is snatched `drop` px deeper in one frame, its top whipped `whip` px aside, and comes back within `ring` seconds as the arrow takes it, over the first `over` seconds.
const SNATCH = { drop: 9, whip: 0, ring: 0.03, over: 0.085, crease: 0.2 }
const EATEN = -30
const HEAP = { y: 20, spread: 34 }
const TIDY = 0.3
// After the arrow is whole again the strips under the mouth go as paper goes: each waits its own share of `wait` seconds, then drifts down the page at its own speed (px a second, reached over `ease` seconds), swaying `sway` px and turning `turn` radians to each side `hz` times a second and `lift` px off the page at the most, and grows shorter all its way until it is gone after its own share of `life` seconds. None stands still while it goes.
const FALL = { wait: 0.14, life: [0.5, 0.82] as [number, number], speed: [64, 118] as [number, number], ease: 0.08, sway: [2, 4.5] as [number, number], hz: [1.6, 2.6] as [number, number], turn: 0.42, lift: 3, thin: 1.7 }
// The cue before the take: `frames` frames of 60 before the arms come out the arrow starts back from the paper, a swing of its angle of `lean` radians at `hz` a second that would die over `whole` seconds; it is most of the way back to upright on the step the arms come out, where what is left of it is dropped. It is laid over the body's angle and moves none of its springs, so the frames from the take on are as they were.
const CUE = { frames: 6, lean: -0.45, hz: 4, whole: 0.2 }
// A nervous arrow's swallow takes 0.6 s from tip to tail. In the last `DRY` seconds before the arms come out none begins: the take would cut it off part way down the body.
const DRY = 0.62
// The live takeover: the seconds the hands travel to the bitten paper before they close on it, then the seconds over which the taut arms haul the arrow in to arm's length, and the most the held paper leans from upright, in radians, wherever the arrow stands. On the step the hands close the paper swings to the arrow and a little past (`swing`: how fast it dies and how fast it turns, a second), and the arrow is drawn long (`long`) for `jolt` seconds and thrown toward the paper at `kick` px a second. Until that step the live sheet lies as the bite left it, and from it the sheet takes its held look over `crease` seconds, in the film too, where the sheet is at the hands' place from the first frame and shows `bare` of that look until then.
const TAKE = { reach: 0.075, haul: 0.15, lean: 0.6, swing: { dies: 20, turns: 30 }, long: 1.2, jolt: 0.05, kick: 240, crease: 0.05, bare: 0.001 }
// The way in on the taut arms, live: the arrow comes in from where it stood when the hands closed to where the arms' pull and the hand's meet, over `TAKE.haul` seconds, at `first` times the even pace on the first step, falling off as the `bow`th power of the way through, so that the first frames are the fastest and the last come to a stop (with `bow` 1 the pace falls evenly, to 2 less `first`). Each step the page gives it the pace it is short of and `near` a second of the distance it is behind; a slack under `least` px is left to the spring.
const WAY = { first: 1.55, bow: 1.5, near: 120, least: 8 }
// The stop at arm's length, live: what is left of the pace is taken out on one step and the arrow thrown `back` px a second the other way; for `still` seconds the page takes `grip` of the arrow's pace out of it each step, less and less, so it stands before the hand has it on the arms again; its length is pressed from `from` to `low` over `dip` seconds and the body's spring takes it up again.
const STOP = { back: 220, still: 0.1, grip: 0.7, from: 1.24, low: 1.07, dip: 0.034 }
// The live arrow's answer to a strain of the paper. On its first step the hands on the paper are jerked `jerk` px toward the slot, so the arms tighten; from the next step the body is asked to lean back from the slot, the asking rising to `lean` radians over `rise` seconds and let go over `back`, the hands coming back as it rises. No answer begins sooner than `rest` seconds after the hands close on the paper, which leaves the arrow 12 steps after its arrival before the first one. Its size is `least` of the whole at the tug's start and grows to the whole with the tug's age over `long` seconds or the paper eaten up to `whole`, whichever is further on; `side` is how far to one side of the shoulder, in px, the hands must be for the whole lean.
const HEAVE = { jerk: 6, lean: 0.44, rise: 0.05, back: 0.3, rest: 0.615, least: 0.5, long: 9, whole: 0.6, side: 20 }
// What the cassette and the panel answer the take with, in page pixels, on `jolt`: up toward the arrow on the step the hands close, down on the step the arrow stops.
const ANSWER = { grab: -9, stop: 7 }
// How far past its rest the grabbed paper swings at its first peak, as a share of the rest: the lean is held this much short so the peak stays inside `TAKE.lean`.
const SWING_AT = Math.PI - Math.atan(TAKE.swing.dies / TAKE.swing.turns)
const SWING_PEAK = 1 - Math.exp((-SWING_AT * TAKE.swing.dies) / TAKE.swing.turns) * Math.cos(SWING_AT)
// The live loss: the last pull back in seconds and page pixels, the seconds of the skid to the slot, how much of the paper it wins back a second meanwhile, the arrow's stretch and its seconds on the frame its grip goes, then the seconds the hands ride the last of the paper into the mouth and how far that draws the arrow down after it.
const LOSS = { pull: 0.22, back: 20, gain: 0.12, skid: 0.36, long: 1.28, kick: 0.07, feed: 0.16, sink: 26 }
// The slot's answer to a contact: its seconds, and how far the cassette and the panel round it are thrown, in page pixels, at the bite, at the lost grip and where the arrow meets the slot.
const JOLT = { seconds: 0.24, bite: 12, lost: 16, meet: 24, panel: 0.75 }
// The live give-back: how short the whole arrow is pressed as it drops its pose, for how long, and the seconds over which the page lets it back to its length; the seconds from there to the release (`settle`), of which the last `hold` it stands still at its plain tilt; and the seconds over which the arrow is then eased to the mouse. From the step it is handed back the arrow is drawn up to `wake` of its length over `woke` seconds and let go.
const GIVE = { settle: 0.42, hold: 0.2, low: 0.78, press: 0.06, rise: 0.2, back: 0.44, wake: 1.12, woke: 0.034 }
// The give back on the live site. The mended arrow lies with its tip `under` px beneath the hood's lip and is drawn out to `long` over `strain` seconds before the page lets go.
// Then the cassette kicks by `kick`, the arrow is thrown back to where the pile lay inside `fall` seconds, short by `low` for `press` seconds and at its length again by `rise`, swinging `swing` radians at `hz` over `ring` seconds, and `beat` seconds after the kick, having stood, it is the visitor's again, eased over `GIVE.back`.
const CAUGHT = { under: 7, long: 1.24, strain: 0.5, kick: 22, low: 0.7, press: 0.034, rise: 0.084, fall: 0.067, swing: 0.3, hz: 12, ring: 0.084, beat: 0.4 }
// The slot closes after the tug: the hood folds and the cassette starts down at `seconds` for the whole travel, as far as `down` of it, where the cassette is still half up in its well; from there the two panels snap shut over it in `snap` seconds, three frames, each frame further than the last, the cassette going down under them, and on the step they meet the slot is gone and the tray is thrown `kick` px and comes back. The film's machine has no panels: it folds back into the page in its own time, its tray and the strips in it with it, and nothing snaps.
const SHUT = { seconds: 0.36, down: SNAP_FROM, snap: 0.05, kick: 4 }
// The film's machine comes out of the page in `up` seconds and goes back into it in `down`; what it does on the way is the machine's own (STAND).
const STANDS = { up: 0.3, down: 0.25 }
// The live loss, after the paper is in: the seconds the empty hands are shed while the arrow is thrown back from the mouth, and how far, in page pixels.
const SHED = { seconds: 0.29, back: 16, out: 0.1 }
const PANEL = ['resume-zone', 'resume-prompt', 'resume-browse', 'resume-browse-label', 'resume-received']

// The seconds the stage waits, once it has begun, before the sheet comes in: as long as the keyboard takes to sink.
const WAIT = 0.6

type Phase = 'idle' | 'resume' | 'tug' | 'shredded' | 'received'
const GAG: Record<Phase, string> = { idle: 'step1.resume', resume: 'step1.resume', tug: 'step1.tug', shredded: 'step1.shredded', received: 'step1.shredded' }

interface State {
  mode: Mode
  seed: number
  time: number
  phase: Phase
  phaseTime: number
  paper: { on: boolean; slide: number; x: number; y: number; held: boolean; dx: number; dy: number; feed: number; fx: number; fy: number; vx: number; vy: number; z: number; rot: number }
  flow: { at: Beat; t: number; win: number; lit: boolean; plate: number; fast: boolean; cx: number; cy: number; cz: number }
  slot: number
  shut: number
  tug: { t: number; amount: number; most: number; cool: number; gx: number; gy: number; reach: number; rate: number; pull: number; vx: number; vy: number; hx: number; hy: number; slack: number; far: number; from: number; into: number; ax: number; ay: number; heave: number; size: number; held: number; px: number; py: number; kept: boolean }
  lost: number
  last: number
  fed: { x: number; y: number; z: number; turn: number; squash: number; bend: number; bit: number; sunk: number }
  lostFrom: { x: number; y: number; ux: number; uy: number }
  tip: { x: number; y: number }
  jolt: number
  joltAmp: number
  give: number
  spin: number
  turn: number
  shred: number
  emptied: number
  received: boolean
  skipped: boolean
  cleaned: boolean
  brace: number
  cx: number
  cy: number
}

// What the stage asks of the page it stands on.
export interface ResumeHost {
  // The page's one way to set how the arrow carries itself.
  act(io: StepIo, a: Acting): void
  // True once the ground of the stage is free: the keyboard is down.
  clear(): boolean
  // The form is emptied behind the stage: called every step of the emptying with the share of it that is done, 0 to 1 and a little past.
  wipe(share: number): void
}

// The stage of the resume, behind one seam. The page makes it once, puts `nodes` in its layout tree, and from then on calls:
// `reset` with the page, `begin` on the step the stage comes up, `step` every step from then on, `pose` before it draws its layout and `draw` after,
// and reads `done` (the resume is received, the arrow is on its way back to the visitor), `gag`, `states`, `ground`, `hint`.
// Events it emits: browse-press, folder-open, file-pick, paper-slide, slot-in, wind-gust, shredder, arms-out, paper-strain, tug-lost, strips-zip, resume-received, shredder-stop.
// `resume-received` is emitted once, on the step the drop zone first says the resume is received; a skip does not emit it.
export interface ResumeStage {
  nodes: LayoutNode[]
  reset(mode: Mode, seed: number): void
  begin(io: StepIo): void
  step(io: StepIo): void
  pose(over: Record<string, Partial<Shape> | null>, layout: LayoutNode): void
  draw(out: DrawList): void
  begun(): boolean
  done(): boolean
  received(): boolean
  doneFor(): number
  gag(): string
  states(): string[]
  ground(io: StepIo): number | null
  hint(blink: boolean): Hint
  skip(): void
  save(): unknown
  load(state: unknown): void
}

const lerp = (a: number, b: number, u: number): number => a + (b - a) * u
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))
const inside = (b: { x: number; y: number; w: number; h: number }, x: number, y: number, pad = 0): boolean => x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad

export function makeResume(host: ResumeHost): ResumeStage {
  const glyph = uploadGlyph()
  const act = host.act
  // The film's place and timing go by the mode the stage runs in, set at every reset and load; the machine's look goes by the film's lens as the stage was made.
  const look = filmFrameNow() !== null
  let { SLOT, BITE, HOOD, PILE, film } = mouthFor(false)
  let DRAG = DRAG_WAS
  let SHRED = shredFor(false)
  let LOST = TIMES.lostFilm
  let LONG = false
  let DEEP = 0
  const freshTug = (): State['tug'] => ({ t: 0, amount: 0, most: 0, cool: 0, gx: SLOT.cx, gy: SLOT.cy - PAPER.h, reach: TUG.reach.rest, rate: 0, pull: 0, vx: 0, vy: 0, hx: SLOT.cx, hy: SLOT.cy - PAPER.h, slack: -1, far: -1, from: 0, into: -1, ax: 0, ay: 0, heave: -1, size: 0, held: 0, px: 0, py: 0, kept: false })
  const fresh = (mode: Mode, seed: number): State => ({
    mode, seed, time: 0, phase: 'idle', phaseTime: 0,
    paper: { on: false, slide: 0, x: PAPER_REST.x, y: PAPER_REST.y, held: false, dx: 0, dy: 0, feed: -1, fx: 0, fy: 0, vx: 0, vy: 0, z: 0, rot: 0 }, flow: { at: 'field', t: 0, win: 0, lit: false, plate: 0, fast: false, cx: 0, cy: 0, cz: 0 }, slot: 0, shut: 0, tug: freshTug(),
    lost: -1, last: -1, fed: { x: 0, y: 0, z: 0, turn: 0, squash: 1, bend: 0, bit: -1, sunk: 0 }, lostFrom: { x: 0, y: 0, ux: 0, uy: -1 }, tip: { x: 0, y: 0 }, jolt: 9, joltAmp: 0, give: -1, spin: 0, turn: 0, shred: 0, emptied: -1, received: false, skipped: false, cleaned: false, brace: -1, cx: 0, cy: 0
  })
  let s = fresh('live', config.seed)
  const enter = (phase: Phase): void => {
    s.phase = phase
    s.phaseTime = 0
  }

  const paperTarget = (): { x: number; y: number } => ({ x: BITE.x, y: BITE.y })

  const chip = browseBox()
  const land = landing()
  const tile = { x: TILE.x, y: TILE.y, w: TILE.w, h: TILE.h }
  let windEnd = { x: BITE.x - 10, y: BITE.y - 58 }
  const beat = (at: Beat): void => {
    s.flow.at = at
    s.flow.t = 0
    s.flow.fast = s.mode !== 'film' && s.phaseTime >= live.skipLinkAfterSeconds
  }
  // The pace of the beats: the film's, and the film's too on the live site once the skip link is up, so a visitor who does nothing is through in time.
  const pace = (): typeof FLOW.film => (s.mode === 'film' || s.flow.fast ? FLOW.film : FLOW.live)
  let stand = { x: SLOT.cx + CHASE.x, y: SLOT.cy + CHASE.y }
  let near = { x: SLOT.cx + CHASE.nx, y: SLOT.cy + CHASE.ny }
  const tune = (mode: Mode): void => {
    ;({ SLOT, BITE, HOOD, PILE, film } = mouthFor(mode === 'film'))
    DRAG = CINE.on && film ? DRAG_CINE : DRAG_WAS
    LONG = CINE.on && film && DRAG_LONG.on
    LOST = TIMES.lostFilm + (LONG ? DRAG_LONG.frames / 60 : 0)
    SHRED = shredFor(mode === 'film')
    windEnd = { x: BITE.x - 10, y: BITE.y - 58 }
    stand = { x: SLOT.cx + CHASE.x, y: SLOT.cy + CHASE.y }
    near = { x: SLOT.cx + CHASE.nx, y: SLOT.cy + CHASE.ny }
  }
  // The live site takes the arrow for the wind: it runs after the sheet, stands short of the slot while the slot takes the sheet, and is given back at the bite.
  const chase = (io: StepIo, share: number): void => {
    const f = s.flow
    if (!CHASE.on) return
    const u = clamp((share - CHASE.from) / (CHASE.to - CHASE.from), 0, 1)
    const a = u * u
    const dx = near.x - f.cx
    const dy = near.y - f.cy
    const d = Math.hypot(dx, dy) || 1
    const bulge = CHASE.arc * Math.sin(Math.PI * a)
    io.cursor.drive(lerp(f.cx, near.x, a) + (dy / d) * bulge, lerp(f.cy, near.y, a) - (dx / d) * bulge, lerp(f.cz, heights.card + 6, a))
  }
  // How far up the window is, 0 under the page to 1 in its place, a little past 1 on the way.
  const windowUp = (): number => {
    const f = s.flow
    const flow = pace()
    if (f.at === 'folder' || f.at === 'lit') {
      const u = clamp((f.at === 'lit' ? flow.pop : f.t) / flow.pop, 0, 1)
      return 1 - (1 - u) ** 3 + (POP.over / (WIN.top + 4)) * Math.sin(Math.PI * u) * (1 - u)
    }
    if (f.at === 'fly') return 1 - smooth(f.t / flow.shut)
    return 0
  }

  const stepResume = (io: StepIo): void => {
    const p = s.paper
    const f = s.flow
    const film = s.mode === 'film'
    const flow = pace()
    const idle = !film && s.phaseTime >= live.skipLinkAfterSeconds
    f.t += io.dt
    f.win = windowUp()
    if (f.at === 'field') {
      if (!host.clear() || s.phaseTime < WAIT) return
      if ((io.pressed && (inside(chip, io.pointer.x, io.pointer.y, GRAB) || inside(ZONE, io.pointer.x, io.pointer.y))) || idle) {
        beat('press')
        io.emit('browse-press', chip.x + chip.w / 2, chip.y + chip.h / 2, false)
      }
      return
    }
    if (f.at === 'press') {
      if (f.t < flow.press) return
      beat('folder')
      p.on = true
      p.x = PAPER_REST.x
      p.y = PAPER_REST.y
      io.emit('folder-open', WIN.x + WIN.w / 2, WIN.y + WIN.h / 2, false)
      if (!film) io.cursor.react('doubleTake')
      return
    }
    if (f.at === 'folder') {
      const ready = f.t >= flow.pop * 0.6
      f.lit = ready && inside(tile, io.cursor.x, io.cursor.y, 0)
      if (ready && ((io.pressed && inside(tile, io.pointer.x, io.pointer.y, GRAB)) || (idle && f.t >= FLOW.wait))) {
        beat('lit')
        f.lit = true
        io.emit('file-pick', TILE.x + TILE.w / 2, TILE.y + TILE.h / 2, false)
      }
      return
    }
    if (f.at === 'lit') {
      if (f.t < flow.lit) return
      beat('fly')
      f.lit = false
      io.emit('paper-slide', PAPER_REST.x + PAPER.w / 2, PAPER_REST.y + PAPER.h / 2, false)
      if (!film) act(io, 'proud')
      return
    }
    if (f.at === 'fly') {
      const u = clamp(f.t / flow.fly, 0, 1)
      const e = smooth(u)
      const bulge = Math.sin(Math.PI * e)
      const wx = p.x
      const wy = p.y
      p.x = lerp(PAPER_REST.x, land.x, e)
      p.y = lerp(PAPER_REST.y, land.y, e) - POP.arc * bulge
      p.z = lerp(WIN.top + TILE.up, heights.card, e) + POP.lie + POP.high * bulge
      p.rot = -POP.lean * Math.sin(Math.PI * u) * (1 - u * 0.4)
      p.vx = (p.x - wx) / io.dt
      p.vy = (p.y - wy) / io.dt
      if (u >= 1) {
        beat('lie')
        p.x = land.x
        p.y = land.y
        p.z = heights.card + POP.lie
        p.rot = 0
        p.vx = 0
        p.vy = 0
        io.emit('slot-in', land.x + PAPER.w / 2, land.y + PAPER.h / 2, false)
        jolt(JOLT.bite / 3)
      }
      return
    }
    if (f.at === 'lie') {
      if (film ? io.time < RESUME.drop - flow.wind : f.t < flow.lie) return
      beat('wind')
      io.emit('wind-gust', land.x + PAPER.w / 2, land.y + PAPER.h / 2, false)
      if (!film) {
        if (CHASE.on) {
          io.cursor.take('wind')
          f.cx = io.cursor.x
          f.cy = io.cursor.y
          f.cz = io.cursor.z
          io.cursor.drive(f.cx, f.cy, f.cz)
        }
        io.cursor.react('startle')
      }
      return
    }
    if (f.at === 'wind') {
      const share = film ? clamp(1 - (RESUME.drop - io.time) / flow.wind, 0, 1) : clamp(f.t / flow.wind, 0, 1)
      const ahead = (film ? RESUME.drop - io.time : flow.wind - f.t) + TIMES.bite
      if (ahead > 0 && ahead <= DRY) io.cursor.dry(ahead)
      const u = clamp((share - WIND.off) / (1 - WIND.off), 0, 1)
      const e = u * u * (3 - 2 * u)
      const bulge = Math.sin(Math.PI * e)
      const dx = windEnd.x - land.x
      const dy = windEnd.y - land.y
      const d = Math.hypot(dx, dy)
      const wx = p.x
      const wy = p.y
      p.x = lerp(land.x, windEnd.x, e) + (dy / d) * WIND.bend * bulge
      p.y = lerp(land.y, windEnd.y, e) - (dx / d) * WIND.bend * bulge
      p.z = lerp(heights.card + POP.lie, LIE, e) + WIND.high * bulge
      p.rot = WIND.swing * Math.sin(Math.PI * 2 * WIND.turns * e) * (1 - e) + POP.shiver * Math.sin(share * 70) * (1 - u)
      p.vx = (p.x - wx) / io.dt
      p.vy = (p.y - wy) / io.dt
      if (!film && io.cursor.taken) chase(io, share)
      if (film ? io.time >= RESUME.drop : f.t >= flow.wind) {
        beat('feed')
        p.rot = 0
        p.z = LIE
        p.held = false
        p.feed = 0
        p.fx = p.x
        p.fy = p.y
      }
      return
    }
    if (p.feed >= 0) {
      if (!film && io.cursor.taken) chase(io, 1)
      p.feed += io.dt
      const share = p.feed / TIMES.bite
      const u = smooth(share / BITE.settle)
      const snap = clamp((share - BITE.snap) / (1 - BITE.snap), 0, 1)
      const to = paperTarget()
      const wx = p.x
      const wy = p.y
      p.x = lerp(p.fx, to.x, u)
      p.y = lerp(p.fy, to.y - BITE.jerk, u) + BITE.jerk * snap * snap
      p.vx = (p.x - wx) / io.dt
      p.vy = (p.y - wy) / io.dt
      const left = (TIMES.bite - p.feed) * 60
      if (left > 0) io.cursor.dry(left / 60)
      if (left > 0 && left <= CUE.frames && s.brace < 0) {
        s.brace = 0
        io.cursor.wobble(CUE.lean, CUE.hz, CUE.whole)
      }
      if (p.feed >= TIMES.bite) {
        s.brace = -1
        io.cursor.wobble(0, CUE.hz, io.dt)
        enter('tug')
        const here = Math.hypot(io.pointer.x - io.cursor.x, io.pointer.y - io.cursor.y) <= LEFT.near
        if (!film && io.cursor.taken && here) io.cursor.release(CHASE.back)
        s.tug = { ...freshTug(), amount: tugCurve(0), cool: 0.5, px: io.pointer.x, py: io.pointer.y, kept: !film && io.cursor.taken }
        s.lost = -1
        s.last = -1
        jolt(JOLT.bite)
        if (s.mode === 'film') grip(io)
        io.emit('shredder', SLOT.cx, SLOT.cy, false)
        io.emit('arms-out', io.cursor.x, io.cursor.y, false)
        act(io, 'angry')
      }
      return
    }
  }

  const jolt = (amp: number): void => {
    s.jolt = 0
    s.joltAmp = amp
  }
  const joltNow = (): number => (s.jolt < JOLT.seconds ? s.joltAmp * (1 - s.jolt / JOLT.seconds) ** 2 : 0)
  const holding = (): boolean => s.phase === 'tug' && (s.lost < 0 || (s.mode !== 'film' && s.lost < LOSS.skid + LOSS.feed) || (film && s.lost < DRAG.let))

  const grip = (io: StepIo): void => {
    const t = s.tug
    const sx = io.cursor.x + TUG.shoulder.x
    const sy = io.cursor.y + TUG.shoulder.y
    const dx = SLOT.cx - sx
    const dy = SLOT.cy - sy
    const d = Math.hypot(dx, dy) || 1
    const reach = Math.max(0, Math.min(t.reach, d - TUG.least))
    t.gx = sx + (dx / d) * reach
    t.gy = sy + (dy / d) * reach
  }

  const stepTug = (io: StepIo): void => {
    const t = s.tug
    const film = s.mode === 'film'
    const lens = film
    t.t += io.dt
    if (t.kept && (t.t >= LEFT.most || Math.hypot(io.pointer.x - t.px, io.pointer.y - t.py) >= LEFT.moved)) {
      t.kept = false
      io.cursor.release(LEFT.back)
    }
    const ox = t.gx
    const oy = t.gy
    grip(io)
    const since = t.t - TAKE.reach
    const closed = film || since >= 0
    t.held = since >= 0 ? Math.min(1, t.held + io.dt / (CINE.on && film ? SNATCH.crease : TAKE.crease)) : 0
    const tx = t.gx - SLOT.cx
    const ty = t.gy - SLOT.cy
    const td = Math.hypot(tx, ty) || 1
    if (!film) {
      const swung = closed ? 1 - Math.exp(-since * TAKE.swing.dies) * Math.cos(since * TAKE.swing.turns) : 0
      const lean = clamp(Math.atan2(tx, -ty), -TAKE.lean / SWING_PEAK, TAKE.lean / SWING_PEAK) * swung
      const far = lerp(PAPER.h, td, clamp(swung, 0, 1))
      t.gx = SLOT.cx + Math.sin(lean) * far
      t.gy = SLOT.cy - Math.cos(lean) * far
    }
    if (lens) {
      const lean = Math.atan2(tx, -ty) * FILM_TUG.lean
      // The sheet is never slack: its top stands off the mouth by all of it that is not in yet, so it travels as much as the cutters take and no more.
      const far = Math.max(td, TUG.least, PAPER.h * (1 - t.amount) - TUG.inside)
      t.gx = SLOT.cx + Math.sin(lean) * far
      t.gy = SLOT.cy - Math.cos(lean) * far
    }
    t.vx = (t.gx - ox) / io.dt
    t.vy = (t.gy - oy) / io.dt
    const dx = t.gx - SLOT.cx
    const dy = t.gy - SLOT.cy
    const d = Math.hypot(dx, dy) || 1
    const hands = (hold: number): void => {
      const px = -dy / d
      const py = dx / d
      const held = Math.min(d, hold)
      t.hx = SLOT.cx + (dx / d) * held
      t.hy = SLOT.cy + (dy / d) * held
      const wide = CINE.on && film ? FISTS.wide : TUG.hands
      const up = CINE.on && film ? FISTS.up : 0
      const at: [{ x: number; y: number; z: number }, { x: number; y: number; z: number }] = [{ x: t.hx + (dx / d) * up - px * wide, y: t.hy + (dy / d) * up - py * wide, z: LIE + 6 }, { x: t.hx + (dx / d) * up + px * wide, y: t.hy + (dy / d) * up + py * wide, z: LIE + 6 }]
      io.cursor.setArms(true, at)
    }
    if (s.lost >= 0) {
      s.lost += io.dt
      t.rate = 1 / TIMES.lost
      t.reach += (TUG.reach.min - t.reach) * Math.min(1, io.dt * 8)
      if (lens) {
        dragged(io, hands)
        return
      }
      if (film) {
        t.pull = 0
        t.amount = Math.min(1, t.amount + (io.dt / TIMES.lost) * 0.5)
        if (s.lost >= LOST) {
          jolt(JOLT.meet)
          s.shred = 0
          enter('shredded')
        }
        return
      }
      const u = clamp(s.lost / LOSS.skid, 0, 1)
      const e = u * (1.5 - 0.5 * u)
      const f = s.lostFrom
      const w = smooth((s.lost - LOSS.skid) / LOSS.feed)
      const off = s.lost - LOSS.skid - LOSS.feed
      const thrown = off <= 0 ? 0 : SHED.back * (off < SHED.out ? 1 - (1 - off / SHED.out) ** 2 : 1 - smooth((off - SHED.out) / (SHED.seconds - SHED.out)))
      io.cursor.drive(lerp(f.x + f.ux * LOSS.back, SLOT.cx - BODY.x, e), lerp(f.y + f.uy * LOSS.back, SLOT.cy - 70, e) + LOSS.sink * w - thrown, heights.card + 6)
      t.pull = off < 0 ? 1 : 0
      t.amount = Math.min(1, t.amount + (io.dt / LOSS.skid) * 0.5)
      if (off < 0) hands(Math.max(TUG.least, PAPER.h * (1 - t.amount) - TUG.inside) * (1 - w))
      else if (io.cursor.arms) {
        io.cursor.setArms(false)
        io.cursor.press(GIVE.low, GIVE.press)
        jolt(JOLT.lost)
      }
      if (off >= SHED.seconds) {
        jolt(JOLT.meet)
        s.shred = 0
        enter('shredded')
      }
      return
    }
    const hold = Math.max(TUG.least, PAPER.h * (1 - t.amount) - TUG.inside)
    const strain = closed ? Math.max(0, d - hold) : 0
    const load = film ? strain : closed ? Math.max(0, td - hold) : 0
    const far = Math.hypot(io.cursor.x + TUG.shoulder.x - SLOT.cx, io.cursor.y + TUG.shoulder.y - SLOT.cy)
    const coming = t.far < 0 ? 0 : (t.far - far) / io.dt
    t.far = far
    if (!film && closed && t.slack < 0) {
      t.slack = load
      t.from = far
      io.cursor.press(TAKE.long, TAKE.jolt)
      io.cursor.knock((-tx / td) * TAKE.kick, (-ty / td) * TAKE.kick, 0)
      jolt(Math.max(0, joltNow() + ANSWER.grab))
    }
    const loose = film || !closed ? 0 : t.slack * (1 - clamp(since / TAKE.haul, 0, 1)) ** 2
    const led = !film && closed && t.slack > WAY.least && s.last < 0
    if (led && since < TAKE.haul) {
      const u = since / TAKE.haul
      const rest = hold + t.reach
      const asked = Math.hypot(io.pointer.x + TUG.shoulder.x - SLOT.cx, io.pointer.y + TUG.shoulder.y - SLOT.cy)
      const whole = Math.max(0, t.from - Math.min(asked, (TUG.stiff * rest + HAND.stiff * asked) / (TUG.stiff + HAND.stiff)))
      const behind = far - (t.from - whole * (WAY.first * u - (WAY.first - 1) * u ** (WAY.bow + 1)))
      const a = Math.max(0, (whole / TAKE.haul) * (WAY.first - (WAY.first - 1) * (WAY.bow + 1) * u ** WAY.bow) + WAY.near * behind - coming)
      io.cursor.knock((-tx / td) * a, (-ty / td) * a, 0)
    } else if (led && t.into < 0) {
      const a = Math.max(0, coming) + STOP.back
      t.into = 0
      io.cursor.knock((tx / td) * a, (ty / td) * a, 0)
      jolt(joltNow() + ANSWER.stop)
    } else if (load > loose && s.last < 0) {
      const a = TUG.stiff * Math.min(load - loose, 320) * io.dt
      io.cursor.knock((-tx / td) * a, (-ty / td) * a, 0)
    }
    if (t.into >= 0 && t.into < STOP.still && s.last < 0) {
      if (t.into > 0) {
        const g = STOP.grip * (1 - t.into / STOP.still) ** 2
        io.cursor.knock(((t.ax - io.cursor.x) / io.dt) * g, ((t.ay - io.cursor.y) / io.dt) * g, 0)
      }
      t.into += io.dt
      if (t.into <= STOP.dip) io.cursor.press(lerp(STOP.from, STOP.low, smooth(t.into / STOP.dip)), io.dt)
    }
    t.ax = io.cursor.x
    t.ay = io.cursor.y
    const pull = Math.min(1, strain / TUG.strainPx)
    t.pull = pull
    const was = t.amount
    if (film) t.amount = tugCurve(t.t)
    else if (s.last >= 0) {
      s.last += io.dt
      const u = clamp(s.last / LOSS.pull, 0, 1)
      const e = 1 - (1 - u) ** 2
      const f = s.lostFrom
      io.cursor.drive(f.x + f.ux * LOSS.back * e, f.y + f.uy * LOSS.back * e, heights.card + 6)
      t.pull = Math.max(pull, e)
      t.amount = clamp(t.amount - LOSS.gain * io.dt, 0.03, 1)
    } else t.amount = clamp(t.amount + (0.11 - 0.2 * pull + Math.max(0, t.t - 5) * 0.2) * io.dt, 0.03, 1)
    t.most = Math.max(t.most, t.amount)
    t.rate += ((t.amount - was) / io.dt - t.rate) * Math.min(1, io.dt / TUG.rateLag)
    t.reach = tugReach(t.rate)
    t.cool -= io.dt
    if (pull > 0.7 && t.cool <= 0) {
      t.cool = 0.9
      io.emit('paper-strain', t.gx, t.gy, false)
      if (!film && s.last < 0) {
        t.heave = Math.min(0, since - HEAVE.rest)
        t.size = lerp(HEAVE.least, 1, clamp(Math.max(t.t / HEAVE.long, t.amount / HEAVE.whole), 0, 1)) * clamp((t.hx - io.cursor.x - TUG.shoulder.x) / HEAVE.side, -1, 1)
      }
    }
    let jerk = 0
    if (t.heave > -1) {
      const on = t.heave >= 0 && s.last < 0 && t.heave <= HEAVE.rise + HEAVE.back
      const up = smooth(t.heave / HEAVE.rise)
      io.cursor.heave(on ? -HEAVE.lean * t.size * up * (1 - smooth((t.heave - HEAVE.rise) / HEAVE.back)) : 0)
      if (on) jerk = HEAVE.jerk * Math.abs(t.size) * (1 - up)
      t.heave = on ? t.heave + io.dt : t.heave < 0 && s.last < 0 ? Math.min(0, t.heave + io.dt) : -1
    }
    hands(hold - jerk)
    if (!film && s.last < 0) act(io, t.amount > 0.7 ? 'scared' : t.amount > 0.62 ? 'nervous' : 'angry')
    if (lens) {
      wet(io, t.t >= SWEAT.from ? (CINE.on ? SWEAT.some : 1) : 0)
      if (t.t >= TIMES.tugFilm) {
        const bx = io.cursor.x + DRAG.tail.x - SLOT.cx
        const by = io.cursor.y + DRAG.tail.y - SLOT.cy
        const bd = Math.hypot(bx, by) || 1
        s.lostFrom = { x: io.cursor.x, y: io.cursor.y, ux: bx / bd, uy: by / bd }
        io.cursor.take('shredder')
        act(io, 'nervous')
        jolt(JOLT.lost)
        s.lost = 0
      }
      return
    }
    if (film) {
      if (t.t >= TIMES.tugFilm) {
        io.cursor.setArms(false)
        io.cursor.take('shredder')
        io.cursor.drive(SLOT.cx - BODY.x, SLOT.cy - 70, heights.card + 6)
        act(io, 'scared')
        jolt(JOLT.lost)
        s.lost = 0
      }
      return
    }
    if (s.last < 0 && (t.amount >= 0.9 || t.t >= 9)) {
      const bx = io.cursor.x + BODY.x - SLOT.cx
      const by = io.cursor.y + BODY.y - SLOT.cy
      const bd = Math.hypot(bx, by) || 1
      s.last = 0
      s.lostFrom = { x: io.cursor.x, y: io.cursor.y, ux: bx / bd, uy: by / bd }
      io.cursor.take('shredder')
      io.cursor.drive(io.cursor.x, io.cursor.y, heights.card + 6)
      act(io, 'scared')
    } else if (s.last >= LOSS.pull) {
      io.emit('tug-lost', SLOT.cx, SLOT.cy, true)
      io.cursor.press(LOSS.long, LOSS.kick)
      jolt(JOLT.lost)
      s.lost = 0
    }
  }

  // The share of the tail the cutters have by the seconds since the sheet was gone, in page px along its length: less than 0 while the tail's end is still `off` px from the nip.
  const sunkAt = (u: number, off: number): number => {
    const [a, b] = BITTEN.at
    const blow = (from: number): number => clamp((u - from) / BITTEN.blow, 0, 1) ** 1.6
    const every = Math.round(BITTEN.teeth * 60)
    const most = (from: number, to: number): number => Math.floor((Math.round((to - from - BITTEN.out) * 60) - 2) / every) + 1
    const kept = (from: number, to: number): number => {
      const n = Math.round((u - from - BITTEN.out) * 60) - 1
      return n < 0 ? 0 : Math.min(most(from, to), Math.floor(n / every) + 1)
    }
    const last = clamp((u - BITTEN.caught) / (LOST - BITTEN.caught), 0, 1) ** 1.8
    const first = BITTEN.jerk * most(a + BITTEN.blow, b)
    const second = BITTEN.jerk * most(b + BITTEN.blow, BITTEN.caught)
    return -off + (off + BITTEN.sunk[0]) * blow(a) + (BITTEN.sunk[1] - BITTEN.sunk[0] - first) * blow(b) + (BITTEN.last - BITTEN.sunk[1] - second) * last + BITTEN.jerk * (kept(a + BITTEN.blow, b) + kept(b + BITTEN.blow, BITTEN.caught))
  }
  const sunkLong = (u: number, off: number): number => {
    const B = BITTEN_LONG
    const every = Math.round(B.every * 60)
    return B.at.reduce((sum, from, i) => {
      const n = Math.round((u - from - BITTEN.blow - BITTEN.out) * 60) - 1
      return sum + (i ? B.add[i]! : off + B.add[0]!) * clamp((u - from) / B.blow[i]!, 0, 1) ** 1.6 + B.jerk[i]! * (n < 0 ? 0 : Math.min(B.count[i]!, Math.floor(n / every) + 1))
    }, -off)
  }
  const toothLong = (u: number): [number, number] => {
    const B = BITTEN_LONG
    const every = Math.round(B.every * 60)
    let age = -1
    let no = -1
    B.at.forEach((from, i) => {
      const n = Math.round((u - from - BITTEN.blow - BITTEN.out) * 60) - 1
      if (n < 0 || u >= (B.at[i + 1] ?? LOST) || Math.floor(n / every) >= B.count[i]!) return
      age = (n % every) / 60
      no = i * 8 + Math.floor(n / every)
    })
    return [age, no]
  }
  const swungLong = (u: number): number => {
    const B = BITTEN_LONG
    const blow = (from: number): number => clamp((u - from) / BITTEN.blow, 0, 1) ** 1.6
    const bump = (from: number): number => {
      const n = Math.round((u - from) * 60)
      return n === 1 ? 1 : n === 2 ? 0.35 : 0
    }
    const strain = (from: number): number => (u <= from ? 0 : smooth((u - from) / BITTEN.out))
    return B.at.reduce((sum, from, i) => (i ? sum + (B.lean[i]! - B.lean[i - 1]!) * smooth((u - from) / B.over[i]!) : BITTEN.swing * blow(from) + BITTEN.whip * bump(from) + B.lean[0]! * strain(from + BITTEN.blow)), 0)
  }
  // The teeth of the two strains: the seconds since the latest one took a jerk of it, and which one it was; none, -1.
  const toothAt = (u: number): [number, number] => {
    const [a, b] = BITTEN.at
    const every = Math.round(BITTEN.teeth * 60)
    let age = -1
    let no = -1
    ;[[a, b], [b, BITTEN.caught]].forEach(([from, to], span) => {
      const n = Math.round((u - from! - BITTEN.blow - BITTEN.out) * 60) - 1
      if (n < 0 || u >= to!) return
      age = (n % every) / 60
      no = span * 8 + Math.floor(n / every)
    })
    return [age, no]
  }
  // The seconds since each tooth of the two strains took its jerk; -1 before it.
  const toothAges = (u: number): number[] => {
    const [a, b] = BITTEN.at
    return [a, a + BITTEN.teeth, b, b + BITTEN.teeth].map((from) => {
      const age = u - from - BITTEN.blow - BITTEN.out - 1 / 60
      return age > -0.5 / 60 ? Math.max(0, age) : -1
    })
  }
  // How far its length is swung about the nip, away from square: it keeps `swing` of each blow, its head whips back by `whip` on a blow's first frame, and after each blow it leans away to `lean` within `out` seconds and is held there, trembling by `shiver` on alternate frames.
  const swungAt = (u: number): number => {
    const [a, b] = BITTEN.at
    const blow = (from: number): number => clamp((u - from) / BITTEN.blow, 0, 1) ** 1.6
    const bump = (from: number): number => {
      const n = Math.round((u - from) * 60)
      return n === 1 ? 1 : n === 2 ? 0.35 : 0
    }
    const strain = (from: number): number => (u <= from ? 0 : smooth((u - from) / BITTEN.out))
    const shiver = u > a + BITTEN.blow && u < BITTEN.caught ? (Math.round(u * 60) % 2 ? 1 : -1) * BITTEN.shiver * strain(a + BITTEN.blow) : 0
    return BITTEN.swing * (blow(a) + blow(b)) + BITTEN.whip * (bump(a) + bump(b)) + BITTEN.lean[0] * strain(a + BITTEN.blow) + (BITTEN.lean[1] - BITTEN.lean[0]) * strain(b + BITTEN.blow) + shiver
  }
  // The sweat is asked of the arrow where the arrow has a way to be asked; without it the film shows none.
  const wet = (io: StepIo, amount: number): void => {
    ;(io.cursor as unknown as { wet?: (amount: number) => void }).wet?.(amount)
  }
  // The share of the way from `far` to the mouth the arrow has lost, by the seconds since the sheet was gone.
  const slipped = (u: number): number => {
    const v = Math.min(u, DRAG.caught)
    const H = CINE.on && film ? BITTEN : DRAG
    const part = (from: number, to: number, at = v): number => clamp((at - from) / (to - from), 0, 1)
    if (v < H.held) return 0.03 * part(DRAG.fled, H.held)
    if (v < H.held + DRAG.jerk) return lerp(0.03, DRAG.slid[0], part(H.held, H.held + DRAG.jerk) ** 1.6)
    const claw = CINE.on && film ? 0 : DRAG.claw[0]
    if (v < H.again) return DRAG.slid[0] - claw * (1 - (1 - part(H.held + DRAG.jerk, H.again)) ** 2)
    if (v < H.again + DRAG.jerkLong) return lerp(DRAG.slid[0] - claw, DRAG.slid[1], part(H.again, H.again + DRAG.jerkLong) ** DRAG.snap)
    let at = DRAG.slid[1] - (CINE.on && film ? 0 : DRAG.claw[1]) * (1 - (1 - part(H.again + DRAG.jerkLong, DRAG.slips[0])) ** 2)
    for (const from of DRAG.slips) at += DRAG.slip * part(from, from + DRAG.slipFor) ** 1.6 - DRAG.grip * (1 - (1 - part(from + DRAG.slipFor, from + 0.085)) ** 2)
    return lerp(at, 1, part(DRAG.caught, LOST, u) ** 1.8)
  }
  // The scratches its hold leaves on the page, from the nip: each from where it held before a jerk, toward the mouth, and how dark it still is.
  const scratches = (u: number): number[] => {
    const far = { x: DRAG.far.x, y: DRAG.far.y }
    const end = { x: -DRAG.tail.x, y: -DRAG.tail.y * DRAG.long }
    const way = Math.hypot(end.x - far.x, end.y - far.y)
    const out: number[] = []
    ;[[DRAG.held, 0.03], [DRAG.again, DRAG.slid[0] - DRAG.claw[0]]].forEach(([at, from]) => {
      const done = clamp((slipped(Math.min(u, at! + DRAG.jerk)) - from!) * way / DRAG.scratch.long, 0, 1)
      const dark = u < at! ? 0 : DRAG.scratch.most * (1 - clamp((u - at! - DRAG.jerk - 0.03) / DRAG.scratch.fade, 0, 1))
      const to = from! + (done * DRAG.scratch.long) / way
      out.push(lerp(far.x, end.x, from!), -lerp(far.y, end.y, from!), lerp(far.x, end.x, to), -lerp(far.y, end.y, to), dark)
    })
    return out
  }
  // The loss on the film's machine: the hands go to the nip with the sheet's end and let go, the arrow scrambles back, slips, catches itself and is dragged in tail first.
  const dragged = (io: StepIo, hands: (hold: number) => void): void => {
    const t = s.tug
    const u = s.lost
    const f = s.lostFrom
    t.pull = 0
    t.amount = Math.min(1, t.amount + (io.dt / DRAG.let) * 0.05)
    wet(io, 1)
    if (u < DRAG.let) hands(lerp(TUG.least, 5, smooth(u / DRAG.let)))
    else if (io.cursor.arms) {
      io.cursor.setArms(false)
      jolt(JOLT.lost)
    }
    const cine = CINE.on && film
    const H = cine ? BITTEN : DRAG
    const kick = (from: number, over: number): number => {
      const k = u - from - over
      return u <= from ? 0 : k < 0 ? smooth((u - from) / over) : Math.exp(-k / 0.035) * Math.cos((k * 2 * Math.PI) / 0.14)
    }
    const long = lerp(1, DRAG.long, smooth((u - DRAG.let) / (DRAG.fled - DRAG.let))) * (1 + DRAG.give * (kick(H.held, DRAG.jerk) + (cine ? 0 : kick(H.again, DRAG.jerkLong))))
    const end = { x: SLOT.cx - DRAG.tail.x, y: SLOT.cy - DRAG.tail.y * DRAG.long }
    const yank = { x: lerp(f.x, end.x, DRAG.yank), y: lerp(f.y, end.y, DRAG.yank) }
    const far = { x: SLOT.cx + DRAG.far.x, y: SLOT.cy + DRAG.far.y }
    const part = (from: number, to: number): number => clamp((u - from) / (to - from), 0, 1)
    const shake = (Math.round(u * 60) % 2 ? 1 : -1) * DRAG.shake
    let x = 0
    let y = 0
    if (u < DRAG.let) {
      const k = smooth(part(0, DRAG.let))
      x = lerp(f.x, yank.x, k)
      y = lerp(f.y, yank.y, k)
    } else if (u < DRAG.fled) {
      const k = 1 - (1 - part(DRAG.let, DRAG.fled)) ** 2.4
      x = lerp(yank.x, far.x, k)
      y = lerp(yank.y, far.y, k)
    } else {
      const lost = slipped(u)
      const still = u < DRAG.caught ? 1 : 1 - part(DRAG.caught, LOST)
      x = lerp(far.x, end.x, lost) + shake * still
      y = lerp(far.y, end.y, lost) - shake * 0.5 * still
    }
    const bit = cine && u >= BITTEN.at[0]
    let sunk = 0
    if (bit) {
      const at = slipped(BITTEN.at[0])
      const from = { x: lerp(far.x, end.x, at), y: lerp(far.y, end.y, at) }
      const nip = { x: SLOT.cx, y: SLOT.cy + BITTEN.nip }
      const way = Math.hypot(nip.x - from.x, nip.y - from.y)
      const whole = Math.hypot(DRAG.tail.x, DRAG.tail.y) * DRAG.long
      sunk = LONG ? sunkLong(u, way - whole) : sunkAt(u, way - whole)
      if (LONG) DEEP = Math.max(0, sunk) / whole
      const out = whole - sunk
      const bearing = Math.atan2(from.x - nip.x, nip.y - from.y) - (LONG ? swungLong(u) : swungAt(u))
      x = nip.x + Math.sin(bearing) * out + shake
      y = nip.y - Math.cos(bearing) * out - shake * 0.5
    }
    // Its tail to the mouth: the turn that lays its length on the line from its tip to the nip. Once the pull has it, it writhes about its tail, which the pull holds, so that its head thrashes.
    const aim = Math.atan2(SLOT.cx - x, SLOT.cy - y)
    const whip = DRAG.slips.reduce((sum, from, i) => {
      const k = u - from
      return sum + (k <= 0 ? 0 : (i % 2 ? -1 : 1) * DRAG.whip * (k < DRAG.slipFor ? smooth(k / DRAG.slipFor) : Math.exp(-(k - DRAG.slipFor) / DRAG.whipFor)))
    }, 0)
    const writhe = DRAG.writhe * (1 + DRAG.wild * smooth((u - H.again - DRAG.jerkLong) / 0.06)) * Math.sin(u * 2 * Math.PI * DRAG.hz) * smooth((u - DRAG.let) / 0.1) * (cine ? 1 - smooth((u - H.again) / (BITTEN.at[0] - H.again)) : 1 - DRAG.calm * smooth((u - DRAG.slips[0] + 0.03) / 0.03)) + whip
    const held = smooth((u - DRAG.fled) / 0.08) * (u < DRAG.caught ? 1 : 1 - part(DRAG.caught, LOST))
    const reach = Math.hypot(DRAG.tail.x, DRAG.tail.y) * long
    x = lerp(x, x + reach * (Math.sin(aim) - Math.sin(aim - writhe)), held)
    y = lerp(y, y + reach * (Math.cos(aim) - Math.cos(aim - writhe)), held)
    const turn = DRAG.axis - aim
    io.cursor.strike(lerp(io.cursor.pose().lean, turn, smooth(u / DRAG.let)) + writhe, io.dt * 2)
    const north = SLOT.cy - (y + DRAG.tail.y * long)
    io.cursor.place(x, y, lerp(DRAG.high, DRAG.low, smooth((north - 4) / 66)))
    s.tip = { x, y }
    if (u >= DRAG.let) io.cursor.press(long, io.dt * 2)
    if (cine && u >= BITTEN.rise) {
      const p = io.cursor.pose()
      s.fed = { x: p.x, y: p.y, z: p.z, turn: -p.lean - p.spin, squash: p.squash, bend: p.bend, bit: u - BITTEN.rise, sunk }
      TWIN.pose = p
      io.cursor.setOnPage(false)
    }
    if (bit) {
      const since = Math.min(...(LONG ? BITTEN_LONG : BITTEN).at.map((from) => (u >= from ? u - from : 9)))
      const tooth = (LONG ? toothLong(u) : toothAt(u))[0]
      s.spin = FILM_JAW.shred * (since < BITTEN.blow + 1 / 120 ? BITTEN.spin : tooth === 0 ? BITTEN.lurch : tooth > 0 && tooth < 1.5 / 60 ? BITTEN.after : BITTEN.labour)
    }
    if (u >= LOST) {
      const p = io.cursor.pose()
      s.fed = { x: p.x, y: p.y, z: p.z, turn: -p.lean - p.spin, squash: p.squash, bend: p.bend, bit: -1, sunk: bit ? (LONG ? BITTEN_LONG.last : BITTEN.last) : 0 }
      if (!bit) TWIN.pose = null
      io.cursor.setOnPage(false)
      jolt(JOLT.meet)
      s.shred = 0
      enter('shredded')
    }
  }

  // The film's machine: the arrow goes through the cutters and comes out under the cover as strips in the same frames, both drawn by the machine; the strips lie, gather, and the arrow is on the page again where they stood whole.
  const stepFed = (io: StepIo): void => {
    const before = s.shred
    s.shred += io.dt
    const crossed = (at: number): boolean => before < at && s.shred >= at
    s.tug.amount = 1
    wet(io, 0)
    if (crossed(SHRED.empty)) s.emptied = 0
    if (s.emptied >= 0) {
      const u = (s.shred - SHRED.empty) / SHRED.emptySeconds
      s.emptied = u
      host.wipe(u)
      if (u >= 1 + SHRED.hold / SHRED.emptySeconds) {
        s.emptied = -1
        s.received = true
        io.emit('resume-received', ZONE.x + ZONE.w / 2, ZONE.y + ZONE.h / 2, false)
      }
    }
    if (crossed(SHRED.zip)) {
      io.cursor.place(PILE.x, PILE.y, M.dish.floor + 0.4)
      io.cursor.hurt('reassembled', SHRED.zipSeconds)
      io.emit('strips-zip', PILE.x + BODY.x, PILE.y + BODY.y, false)
    }
    if (crossed(SHRED.zip + SHREDS.whole * SHRED.zipSeconds)) io.cursor.setOnPage(true)
    if (crossed(SHRED.end)) {
      io.cursor.release()
      enter('received')
    }
  }

  const stepShredded = (io: StepIo): void => {
    if (film) {
      stepFed(io)
      return
    }
    const before = s.shred
    s.shred += io.dt
    const crossed = (at: number): boolean => before < at && s.shred >= at
    s.tug.amount = Math.min(1, s.tug.amount + io.dt / 0.25)
    if (s.shred < SHRED.gone) {
      const u = s.shred / SHRED.gone
      io.cursor.drive(SLOT.cx - BODY.x, lerp(SLOT.cy - 70 + (s.mode === 'film' ? 0 : LOSS.sink), SLOT.cy - 30, smooth(u / 0.7)), lerp(heights.card + 6, -60, smooth((u - 0.2) / 0.6)))
    }
    if (crossed(SHRED.gone)) io.cursor.setOnPage(false)
    if (crossed(SHRED.pile)) {
      io.cursor.place(PILE.x, s.mode === 'film' ? PILE.y : HOOD.y - CAUGHT.under)
      io.cursor.setOnPage(true)
      io.cursor.hurt('shredded', SHRED.pileSeconds)
    }
    if (crossed(SHRED.empty)) s.emptied = 0
    if (s.emptied >= 0) {
      const u = (s.shred - SHRED.empty) / SHRED.emptySeconds
      s.emptied = u
      host.wipe(u)
      if (u >= 1 + SHRED.hold / SHRED.emptySeconds) {
        s.emptied = -1
        s.received = true
        io.emit('resume-received', ZONE.x + ZONE.w / 2, ZONE.y + ZONE.h / 2, false)
      }
    }
    if (crossed(SHRED.zip)) {
      io.cursor.hurt('reassembled', SHRED.zipSeconds)
      io.emit('strips-zip', PILE.x + BODY.x, PILE.y + BODY.y, false)
      act(io, 'exhausted')
    }
    if (s.mode !== 'film' && crossed(SHRED.end - CAUGHT.strain)) act(io, 'plain')
    if (s.mode !== 'film' && s.shred >= SHRED.end - CAUGHT.strain && s.shred < SHRED.end) io.cursor.press(lerp(1, CAUGHT.long, smooth((s.shred - SHRED.end + CAUGHT.strain) / (CAUGHT.strain * 0.6))), io.dt)
    if (crossed(SHRED.end)) {
      if (s.mode === 'film') io.cursor.release()
      else {
        s.give = 0
        act(io, 'plain')
        jolt(CAUGHT.kick)
        io.cursor.press(CAUGHT.low, CAUGHT.press)
        io.cursor.wobble(CAUGHT.swing, CAUGHT.hz, CAUGHT.ring)
      }
      enter('received')
    }
  }

  const stepGive = (io: StepIo): void => {
    if (s.give >= 0) {
      const fell = s.give >= CAUGHT.fall
      s.give += io.dt
      if (!fell) io.cursor.place(PILE.x, lerp(PILE.y, HOOD.y - CAUGHT.under, Math.pow(1 - Math.min(1, s.give / CAUGHT.fall), 3)))
      if (s.give > CAUGHT.press && s.give < CAUGHT.rise) io.cursor.press(lerp(CAUGHT.low, 1, smooth((s.give - CAUGHT.press) / (CAUGHT.rise - CAUGHT.press))), io.dt)
      if (s.give >= CAUGHT.beat) {
        const woke = s.give - CAUGHT.beat
        if (woke < io.dt) io.cursor.release(GIVE.back)
        io.cursor.press(lerp(1, GIVE.wake, Math.min(1, (woke + io.dt) / GIVE.woke)), io.dt)
        if (woke + io.dt >= GIVE.woke) s.give = -1
      }
    }
  }

  // The wind made visible: thin pale streaks that cross the drop zone the way the sheet is carried, each born a little after the last, short at its start and its end.
  const gusts = (out: DrawList): void => {
    const flow = s.mode === 'film' ? FLOW.film : FLOW.live
    const t = s.mode === 'film' ? flow.wind - (RESUME.drop - s.time) : s.flow.t
    const ux = Math.cos(WIND.heading)
    const uy = Math.sin(WIND.heading)
    for (let i = 0; i < WIND.streaks; i++) {
      const age = (t - i * WIND.every) / WIND.life
      if (age <= 0 || age >= 1) continue
      const full = WIND.long[i % WIND.long.length]!
      const len = Math.max(24, Math.round((full * Math.sin(Math.PI * age)) / 24) * 24)
      const across = (hash01(i, 21, s.seed) - 0.5) * WIND.spread
      const along = -330 + (hash01(i, 23, s.seed) - 0.5) * 120 + WIND.speed * WIND.life * age
      const cx = land.x + PAPER.w / 2 + ux * along - uy * across
      const cy = land.y + PAPER.h / 2 + uy * along + ux * across
      const z = WIND.z + hash01(i, 25, s.seed) * 30
      out.push({ id: `resume-gust-${i}`, part: 'shell', kind: 'capsule', x: cx - len / 2, y: cy - WIND.wide / 2, w: len, h: WIND.wide, z0: z, z1: z + 1.2, rot: WIND.heading, tone: 'light' })
    }
  }

  // The seconds since the bite, through the tug, the loss, the cutters and the hold after.
  const since = (): number => (s.phase === 'tug' ? s.tug.t : s.phase === 'shredded' ? TIMES.tugFilm + LOST + s.shred : TIMES.tugFilm + LOST + SHRED.end + s.phaseTime)
  const filmStrips = (out: DrawList): void => {
    const now = since()
    const amount = s.tug.amount
    const edge = SLOT.cy - M.cover.south
    const floor = M.dish.floor + 0.4
    const free = smooth((now - TIMES.tugFilm - DRAG.let) / FEED.freeSeconds)
    let fallen = 0
    for (let place = 0; place < M.strips.count; place++) {
      const x0 = SLOT.cx + (place - (M.strips.count - 1) / 2) * M.roller.place
      let torn = 0
      FEED.tears.forEach((tear, n) => {
        if (!tear.places.includes(place)) return
        const k = fallen++
        if (now < tear.at) return
        const long = Math.max(0, tugCurve(tear.at) * PAPER.h - FEED.inside - torn)
        const lead = 1 - torn / PAPER.h
        torn += long
        if (long < 2) return
        const h = (j: number): number => hash01(k, j + 50, s.seed)
        const u = clamp((now - tear.at) / FEED.fall, 0, 1)
        const e = 1 - (1 - u) ** 3
        const turn = (h(1) < 0.5 ? -1 : 1) * (0.45 + 0.75 * h(2))
        const reach = (long / 2) * Math.abs(Math.sin(turn))
        const room = M.dish.half - M.dish.wall - 3 - reach
        const lx = SLOT.cx + clamp((x0 - SLOT.cx) * 0.7 + (h(3) - 0.5) * 30, -room, room)
        const ly = edge + 58 + n * 5 + 26 * h(4)
        out.push({ id: `strip-${M.strips.count + k}`, part: 'shredder', kind: 'box', x: lerp(x0, lx, e) - M.strips.wide / 2, y: lerp(edge + long / 2, ly, e) - long / 2, w: M.strips.wide, h: long, z0: floor + 4 * Math.sin(Math.PI * u) + 0.02 * k, z1: floor + 1 + 4 * Math.sin(Math.PI * u), rot: turn * e, tone: 'paper', v: [1, 0, place, lead, 1] })
      })
      const long = PAPER.h - torn
      const through = clamp(amount * PAPER.h - FEED.inside - torn, 0, long)
      const drift = lerp(FEED.free[0], FEED.free[1], hash01(place, 61, s.seed)) * free
      const shown = free > 0 ? lerp(through, long, free) + drift : through
      if (shown <= 0.5) continue
      const rot = (hash01(place, 7, s.seed) - 0.5) * (M.strips.askew + 0.16 * free)
      out.push({ id: `strip-${place}`, part: 'shredder', kind: 'box', x: x0 - M.strips.wide / 2, y: edge + shown - long, w: M.strips.wide, h: long, z0: lerp(HOOD.z, floor + 0.6, free), z1: lerp(HOOD.z, floor + 0.6, free) + 1, rot, tone: 'paper', v: [shown / long, 0, place, 1 - torn / PAPER.h, -1] })
    }
  }

  // The share of their way to the mouth the dust and the scraps have gone, by the seconds since the sheet was gone: evenly while the arrow holds out, in the machine's jerks with it, and on while it is in the cutters.
  const pulled = (u: number): number => {
    const part = (from: number, to: number): number => clamp((u - from) / (to - from), 0, 1)
    const H = CINE.on && film ? BITTEN : DRAG
    const jerks = DRAG.slid[0] * part(H.held, H.held + DRAG.jerk) ** 1.6 + (DRAG.slid[1] - DRAG.slid[0]) * part(H.again, H.again + DRAG.jerkLong) ** DRAG.snap + (1 - DRAG.slid[1]) * part(DRAG.caught, LOST) ** 1.8
    return DRAFT.creep * part(DRAFT.from, LOST) + (1 - DRAFT.creep) * jerks + DRAFT.on * part(LOST, LOST + SHRED.gone)
  }
  // A TRIAL: where the arrow's outline crosses the line of the cutters while they have it, in page px east of the mouth's middle: its west end and its east end; none, 0 and 0.
  const lipAt = (): [number, number] => {
    const nip = { x: SLOT.cx, y: SLOT.cy + BITTEN.nip }
    const l = Math.hypot(nip.x - s.tip.x, nip.y - s.tip.y) || 1
    const dx = (nip.x - s.tip.x) / l
    const dy = (nip.y - s.tip.y) / l
    const tl = Math.hypot(DRAG.tail.x, DRAG.tail.y)
    const at = OUTLINE.map(([ox, oy]) => {
      const along = ((ox * DRAG.tail.x + oy * DRAG.tail.y) * UNIT * DRAG.long) / tl
      const across = ((ox * DRAG.tail.y - oy * DRAG.tail.x) * UNIT) / tl
      return [s.tip.x + dx * along + dy * across, s.tip.y + dy * along - dx * across] as [number, number]
    })
    const xs: number[] = []
    at.forEach((a, i) => {
      const b = at[(i + 1) % at.length]!
      if ((a[1] - nip.y) * (b[1] - nip.y) < 0) xs.push(lerp(a[0], b[0], (nip.y - a[1]) / (b[1] - a[1])) - SLOT.cx)
    })
    return xs.length < 2 ? [0, 0] : [Math.min(...xs), Math.max(...xs)]
  }
  // The air the mouth draws in, in the film: one shape the machine draws the streaks, the dust, the scraps and the arrow's chips from.
  const drafts = (out: DrawList): void => {
    const u = s.phase === 'tug' && s.lost >= 0 ? s.lost : s.phase === 'shredded' ? LOST + s.shred : -1
    if (u < DRAFT.from || u > LOST + SHRED.gone + 0.12) return
    out.push({ id: 'shredder-air', part: 'shredder', kind: 'box', x: SLOT.cx, y: SLOT.cy, w: 1, h: 1, z0: 0, z1: 1, tone: 'paper', v: [SLOT.cx, SLOT.cy, u - DRAFT.from, LOST + (LONG ? DRAG_LONG.last.air / 60 : SHRED.gone) - DRAFT.from, pulled(u), s.seed, s.phase === 'shredded' ? s.shred : -1, LONG ? DRAG_LONG.last.in / 60 : SHRED.gone, (pulled(u) - pulled(u - 1 / 60)) * 60, s.phase === 'tug' ? s.tip.x - SLOT.cx : 9999, s.phase === 'tug' ? SLOT.cy - s.tip.y : 9999, DRAG.tail.y * DRAG.long, DRAG.scratch.apart, ...scratches(u), ...(LONG ? [-1, -1] : BITTEN.at.map((from) => (CINE.on && film && s.phase === 'tug' && u >= from ? u - from : -1))), ...toothAges(CINE.on && film && !LONG && s.phase === 'tug' ? u : -1), ...(CINE.on && film && !LONG && s.phase === 'tug' && u >= BITTEN.at[0] ? lipAt() : [0, 0])] })
  }

  const strips = (out: DrawList): void => {
    if (look) {
      if (s.slot > 0 && (s.phase === 'tug' || s.phase === 'shredded' || s.phase === 'received')) filmStrips(out)
      return
    }
    const tug = s.phase === 'tug'
    if (!tug && s.phase !== 'shredded' && s.phase !== 'received') return
    const t = tug ? 0 : s.phase === 'received' ? SHRED.end + s.phaseTime : s.shred
    const gone = s.phase === 'received' ? s.phaseTime : -1
    if (gone >= FALL.wait + FALL.life[1] || (gone >= 0 && s.skipped)) return
    let place = -1
    for (let i = 0; i < STRIPS; i++) {
      const ink = i % STRIP.every === STRIP.every - 1
      if (ink && (tug || t >= SHRED.pile)) continue
      if (!ink) place++
      if (look && !ink && place >= M.strips.count) continue
      const hang = ink ? 0 : clamp((Math.max(s.tug.most, s.tug.amount) - FRINGE.from - ((i * 7) % STRIPS) * (8 / (STRIPS - 1)) * 0.6 * FRINGE.step) * FRINGE.rate, 0, FRINGE.most)
      const fed = look && !ink ? 0.45 * clamp(Math.max(s.tug.most, s.tug.amount) * (0.9 + 0.2 * hash01(i, 13, s.seed)) - 0.03 * hash01(i, 15, s.seed), 0, 1) : hang
      const u = Math.max(fed, tug ? 0 : clamp((t - SHRED.strips - i * 0.04) / 0.3, 0, 1))
      if (u <= 0) continue
      const len = ink ? STRIP.ink : film ? PAPER.h * (0.9 + 0.2 * hash01(i, 11, s.seed)) : STRIP.paper * (0.8 + 0.4 * hash01(i, 11, s.seed))
      const out0 = clamp(u / 0.45, 0, 1)
      const fall = smooth((u - 0.45) / 0.55)
      const lane = (i - (STRIPS - 1) / 2) / ((STRIPS - 1) / 2)
      const x0 = look && !ink ? SLOT.cx + (place - (M.strips.count - 1) / 2) * M.roller.place : SLOT.cx + lane * PAPER.w * 0.47
      const y0 = HOOD.y - len / 2 + out0 * (len + 3)
      const tx = ink ? PILE.x + BODY.x + lane * 12 : SLOT.cx + lane * HEAP.spread + (hash01(i, 3, s.seed) - 0.5) * 8
      const ty = ink ? PILE.y + BODY.y + (hash01(i, 5, s.seed) - 0.5) * 6 : HOOD.y + HEAP.y + (hash01(i, 5, s.seed) - 0.5) * 12
      let x = lerp(x0, tx, fall)
      let y = lerp(y0, ty, fall)
      let z = HOOD.z * (1 - fall) + Math.sin(Math.PI * fall) * 6
      let rot = (hash01(i, 7, s.seed) - 0.5) * ((look && !ink ? M.strips.askew : STRIP.askew) * out0 + 1.1 * fall)
      let long = len
      const q = gone - FALL.wait * hash01(i, 31, s.seed)
      if (q > 0) {
        const life = lerp(FALL.life[0], FALL.life[1], hash01(i, 33, s.seed))
        if (q >= life) continue
        const k = q / life
        const on = Math.min(1, q / FALL.ease)
        const beat = 2 * Math.PI * (lerp(FALL.hz[0], FALL.hz[1], hash01(i, 37, s.seed)) * q + hash01(i, 39, s.seed))
        x += lerp(FALL.sway[0], FALL.sway[1], hash01(i, 41, s.seed)) * (Math.sin(beat) - Math.sin(2 * Math.PI * hash01(i, 39, s.seed))) * on
        y += (lerp(FALL.speed[0], FALL.speed[1], hash01(i, 35, s.seed)) * q * q) / (q + FALL.ease)
        z += FALL.lift * Math.sin(Math.PI * k)
        rot += FALL.turn * (Math.cos(beat) - Math.cos(2 * Math.PI * hash01(i, 39, s.seed))) * on
        long = len * (1 - k ** FALL.thin)
      }
      const wide = look && !ink ? M.strips.wide : STRIP.wide
      out.push({ id: `strip-${i}`, part: 'shredder', kind: 'box', x: x - wide / 2, y: y - long / 2, w: wide, h: long, z0: z + 0.4 + i * 0.06 * fall, z1: z + 1.4 + i * 0.06 * fall, rot, tone: ink ? 'dark' : 'paper', v: look && !ink ? [u, 0, place] : [u, ink ? 1 : 0] })
    }
  }

  const tugPaper = (out: DrawList): void => {
    const t = s.tug
    const bitten = CINE.on && s.phase === 'tug' && t.t < SNATCH.over
    const snatch = bitten ? Math.exp(-t.t / SNATCH.ring) * (1 - smooth(t.t / SNATCH.over)) : 0
    const dx = SLOT.cx - t.gx - SNATCH.whip * snatch
    const dy = SLOT.cy - t.gy
    const held = Math.hypot(dx, dy) || 1
    const whole = held - SNATCH.drop * snatch
    const shown = s.phase === 'shredded' ? whole * Math.max(0, 1 - smooth(s.shred / SHRED.in)) : whole
    if (shown < 4) return
    const ux = dx / held
    const uy = dy / held
    const rot = Math.atan2(dy, dx) - Math.PI / 2
    const startV = whole - shown
    const gx = bitten ? SLOT.cx - ux * whole : t.gx
    const gy = bitten ? SLOT.cy - uy * whole : t.gy
    const at = (v: number, across: number): { x: number; y: number } => ({ x: gx + ux * v - uy * across, y: gy + uy * v + ux * across })
    const c = at(startV + shown / 2, 0)
    const armed = holding()
    const reach = armed ? TUG.hands : 0
    const hx = armed ? t.hx : t.gx
    const hy = armed ? t.hy : t.gy
    const v = [LIE, 1, t.amount, armed ? t.pull : 0, hx - uy * reach, hy + ux * reach, hx + uy * reach, hy - ux * reach, t.vx, t.vy, armed ? Math.max(TAKE.bare, t.held) : 0, ...(CINE.on ? [1] : [])]
    out.push({ id: 'resume-paper', part: 'paper', kind: 'box', x: c.x - PAPER.w / 2, y: c.y - shown / 2, w: PAPER.w, h: shown, z0: LIE, z1: LIE + heights.paper, rot, tone: 'paper', moved: true, v })
    const rest = Math.max(10, PAPER.h * (1 - t.amount))
    const scale = whole / rest
    const gone = rest <= 22 || s.phase !== 'tug'
    const p = at(gone ? whole : (PAPER.top + 5) * scale, 0)
    const tz = gone ? EATEN : LIE + 0.1 + heights.paper
    out.push({ id: 'resume-paper-title', part: 'paper', kind: 'text', x: p.x - 27, y: p.y - 5, w: 54, h: 10, z0: tz, z1: tz, rot, tone: 'ink', words: 'copy:step1.resume.paperTitle', type: PAPER_TITLE, moved: true })
    PAPER_LINES.forEach((f, i) => {
      const w = (PAPER.w - PAPER.inset * 2) * (i === 3 || i === 6 ? 0.6 : 1)
      const eaten = f * PAPER.h > rest - 4 || s.phase !== 'tug'
      const q = at(eaten ? whole : f * PAPER.h * scale, -(PAPER.w - PAPER.inset * 2 - w) / 2)
      const z = eaten ? EATEN : LIE + heights.paper
      out.push({ id: `resume-paper-line-${i}`, part: 'paper', kind: 'box', x: q.x - w / 2, y: q.y - PAPER.bar / 2, w, h: PAPER.bar, z0: z, z1: z + 0.4, rot, tone: 'pocket', moved: true, v: [eaten ? 1 : 0] })
    })
  }

  return {
    nodes: resumeNodes(),
    reset(mode: Mode, seed: number) {
      tune(mode)
      s = fresh(mode, seed)
    },
    begin(io: StepIo) {
      enter('resume')
      act(io, 'proud')
    },
    step(io: StepIo) {
      s.time = io.time
      s.phaseTime += io.dt
      s.cx = io.cursor.x
      s.cy = io.cursor.y
      if (s.skipped && !s.cleaned) {
        s.cleaned = true
        if (s.slot > 0) io.emit('shredder-stop', SLOT.cx, SLOT.cy, false)
        io.cursor.setArms(false)
        io.cursor.setOnPage(true)
        io.cursor.release()
      }
      s.jolt = Math.min(9, s.jolt + io.dt)
      const eating = s.phase === 'tug' || (s.phase === 'shredded' && s.shred < (film ? SHRED.gone + 0.2 : SHRED.pile))
      const jaw = film ? FILM_JAW : JAW
      s.spin += ((eating ? (s.phase === 'tug' && s.lost < 0 ? jaw.tug : jaw.shred) : 0) - s.spin) * Math.min(1, io.dt / jaw.lag)
      s.turn += s.spin * io.dt
      const slotOpen = (s.phase === 'resume' && (s.paper.feed >= 0 || s.flow.at === 'wind')) || s.phase === 'tug' || s.phase === 'shredded' || (s.phase === 'received' && s.phaseTime < (look ? REAL.tidy : TIDY) && !s.skipped)
      const down = look ? 0 : SHUT.down
      if (slotOpen || s.slot > down) {
        s.slot = clamp(s.slot + (slotOpen ? io.dt / (look ? STANDS.up : 0.25) : -io.dt / (look ? STANDS.down : SHUT.seconds)), slotOpen ? 0 : down, 1)
        s.shut = 0
      } else if (s.slot > 0 && s.slot < down) {
        s.slot = Math.max(0, s.slot - io.dt / SHUT.seconds)
      } else if (s.slot > 0) {
        s.shut += io.dt
        if (s.shut > SHUT.snap - 1e-6) {
          s.slot = 0
          s.shut = 0
          jolt(Math.max(joltNow(), SHUT.kick))
        }
      }
      s.flow.plate = clamp(s.flow.plate + (slotOpen ? io.dt / FLOW.machine : -io.dt / SHUT.seconds), 0, 1)
      if (s.phase === 'resume') stepResume(io)
      else if (s.phase === 'tug') stepTug(io)
      else if (s.phase === 'shredded') stepShredded(io)
      else if (s.phase === 'received') stepGive(io)
    },
    pose(over, layout) {
      const f = s.flow
      if (s.phase === 'resume' && f.at === 'press') {
        over['resume-browse'] = { z0: heights.card - POP.chip, z1: heights.card + 8 - POP.chip }
        over['resume-browse-label'] = { z0: heights.card + 8 - POP.chip, z1: heights.card + 8 - POP.chip }
      }
      const sunk = (f.win - 1) * (WIN.top + 4)
      if (f.win > 0 && sunk !== 0) {
        for (const id of WINDOW) {
          const n = find(layout, id)
          const text = n.copy !== undefined
          const top = n.height ?? n.on ?? 0
          const floor = text ? top : (n.floor ?? 0)
          over[id] = { z0: floor + sunk, z1: top + sunk }
        }
      }
      if (f.win > 0 && f.at === 'lit') {
        over['resume-file'] = { z0: WIN.top + sunk - POP.tile, z1: WIN.top + TILE.up + sunk - POP.tile }
        over['resume-file-name'] = { z0: WIN.top + TILE.up + sunk - POP.tile, z1: WIN.top + TILE.up + sunk - POP.tile }
      }
      if (f.plate > 0 && f.plate < 1) {
        const down = (smooth(f.plate) - 1) * (PLATE.thick + 2)
        over['resume-shredder-plate'] = { z0: down, z1: PLATE.thick + down }
        over['resume-shredder-label'] = { z0: PLATE.thick + down, z1: PLATE.thick + down }
      }
      if (s.paper.on && s.phase === 'resume') {
        const p = s.paper
        const resting = f.at === 'folder' || f.at === 'lit' || f.at === 'press' || f.at === 'field'
        const up = resting ? WIN.top + TILE.up + POP.lie + sunk - (f.at === 'lit' ? POP.tile : 0) : p.feed >= 0 ? LIE : p.z
        const dx = p.x - PAPER_REST.x
        const dy = p.y - PAPER_REST.y
        const moved = dx !== 0 || dy !== 0 || p.rot !== 0
        const cos = Math.cos(p.rot)
        const sin = Math.sin(p.rot)
        const mx = p.x + PAPER.w / 2
        const my = p.y + PAPER.h / 2
        const turned = (b: { cx: number; cy: number; w: number; h: number }): { x: number; y: number } => {
          const ox = b.cx - (PAPER_REST.x + PAPER.w / 2)
          const oy = b.cy - (PAPER_REST.y + PAPER.h / 2)
          return { x: mx + ox * cos - oy * sin - b.w / 2, y: my + ox * sin + oy * cos - b.h / 2 }
        }
        const hx = mx - (PAPER.h / 2) * -sin
        const hy = my - (PAPER.h / 2) * cos
        over['resume-paper'] = { x: p.x, y: p.y, z0: up, z1: up + heights.paper, rot: p.rot, moved, v: [up, p.feed >= 0 ? clamp(p.feed / TIMES.bite, 0, 1) : 0, 0, 0, hx, hy, hx, hy, p.vx, p.vy, 0] }
        over['resume-paper-title'] = { ...turned(boxOf(layout, 'resume-paper-title')), z0: up + heights.paper + 0.1, z1: up + heights.paper + 0.1, rot: p.rot, moved }
        PAPER_LINES.forEach((_, i) => {
          over[`resume-paper-line-${i}`] = { ...turned(boxOf(layout, `resume-paper-line-${i}`)), z0: up + heights.paper, z1: up + heights.paper + 0.4, rot: p.rot, moved }
        })
      }
      const thrown = joltNow() * JOLT.panel
      if (thrown > 0) for (const id of PANEL) over[id] = { y: boxOf(layout, id).y + thrown, moved: true }
    },
    draw(out: DrawList) {
      if (!s.received) for (const [i, g] of glyph.entries()) out.push({ id: `resume-glyph-${i}`, part: 'shell', kind: 'box', x: g.x, y: g.y + joltNow() * JOLT.panel, w: g.w, h: g.h, z0: heights.card, z1: heights.card + 0.4, r: 1.5, rot: g.rot, tone: 'ink' })
      if (s.slot > 0) {
        const open = look ? s.slot : smooth(s.slot)
        const rate = s.phase === 'tug' ? s.tug.rate : s.phase === 'shredded' && s.shred < SHRED.pile ? 1 / TIMES.lost : 0
        const thrown = joltNow()
        const now = s.phase === 'resume' ? -1 : since()
        const lossAge = now - TIMES.tugFilm
        const torn = FEED.tears.filter((x) => x.at <= now)
        const puffNo = torn.length
        const puffAge = puffNo > 0 && now < TIMES.tugFilm ? now - torn[puffNo - 1]!.at : -1
        const surge = s.phase === 'tug' ? clamp(Math.max(0, rate) / 0.6, 0, 1) : s.phase === 'shredded' && s.shred < SHRED.gone ? 1 : 0
        const clear = s.phase === 'tug' ? clamp((Math.hypot(s.tip.x - SLOT.cx, s.tip.y - SLOT.cy) - 50) / 40, 0, 1) : s.phase === 'shredded' && s.shred < SHRED.gone + 0.1 ? 0 : 1
        const hauled = s.phase === 'tug' ? tugHauls.filter((x) => x <= s.tug.t) : []
        const taken = LONG && s.phase === 'shredded' && s.shred < SHRED.gone
        const slot = look ? machineShapes(CINE.on ? [s.shut > 0 ? -s.shut / SHUT.snap : open, s.turn, rate, 1, surge, lossAge, puffAge, puffNo, clear, s.phase === 'tug' ? s.tug.t : -1, hauled.length > 0 ? s.tug.t - hauled[hauled.length - 1]! : -1, hauled.length, s.phase === 'tug' && s.lost >= 0 ? Math.min(...(LONG ? BITTEN_LONG : BITTEN).at.map((from) => (s.lost > from + 0.5 / 60 ? s.lost - from - 1 / 60 : 9))) : taken ? s.shred : -1, (s.phase === 'tug' && s.lost >= 0) || taken ? 1 : 0, s.phase === 'tug' && s.lost >= 0 ? (LONG ? toothLong(s.lost) : toothAt(s.lost))[0] : -1, taken ? BITTEN_LONG.at.length : LONG && s.phase === 'tug' ? Math.max(0, BITTEN_LONG.at.filter((from) => s.lost > from + 0.5 / 60).length - 1) : 0] : [s.shut > 0 ? -s.shut / SHUT.snap : open, s.turn, rate]) : slotShapes([s.shut > 0 ? -s.shut / SHUT.snap : open, s.turn, rate])
        if (thrown > 0) for (const x of slot) if (x.mechanism) x.y += thrown
        out.push(...slot)
      }
      if (s.phase === 'resume' && s.flow.lit && s.flow.win > 0) {
        const z = WIN.top + (s.flow.win - 1) * (WIN.top + 4)
        out.push({ id: 'resume-file-ring', part: 'shell', kind: 'box', x: TILE.x - RING.out, y: TILE.y - RING.out, w: TILE.w + RING.out * 2, h: TILE.h + RING.out * 2, z0: z, z1: z + RING.up, r: TILE.r + RING.out, tone: 'accent' })
      }
      if (s.phase === 'resume' && s.flow.at === 'wind') gusts(out)
      if (s.phase === 'tug' || s.phase === 'shredded') tugPaper(out)
      strips(out)
      if (look) {
        drafts(out)
        if ((s.phase === 'shredded' && s.shred < SHRED.gone + 0.04) || (s.phase === 'tug' && s.fed.bit >= 0)) out.push({ id: 'shredder-arrow', part: 'shredder', kind: 'box', x: s.fed.x, y: s.fed.y, w: 1, h: 1, z0: s.fed.z, z1: s.fed.z + 1, tone: 'paper', v: [s.fed.x, s.fed.y, s.fed.z, s.fed.turn, s.fed.squash, s.fed.bend, s.phase === 'tug' ? 0 : s.shred, SHRED.gone, s.fed.bit, s.fed.sunk, LONG ? (s.phase === 'tug' ? s.lost : LOST + s.shred) : -1, LONG ? DRAG_LONG.last.in / 60 : 0] })
        if (s.phase === 'shredded' && s.shred < SHRED.zip + SHREDS.whole * SHRED.zipSeconds) out.push({ id: 'shredder-shreds', part: 'shredder', kind: 'box', x: PILE.x, y: PILE.y, w: 1, h: 1, z0: M.dish.floor, z1: M.dish.floor + 1, tone: 'paper', v: [PILE.x, PILE.y, s.shred, SHRED.gone, SHRED.zip, SHRED.zipSeconds, CINE.on && film ? 1 : 0, ...(LONG && COUNT.on ? [DEEP, 0, s.shred, DRAG_LONG.last.in / 60] : [])] })
        if (LONG && COUNT.on && s.phase === 'tug' && s.fed.bit >= 0 && DEEP > 0 && s.lost >= BITTEN_LONG.at[0]) out.push({ id: 'shredder-shreds', part: 'shredder', kind: 'box', x: PILE.x, y: PILE.y, w: 1, h: 1, z0: M.dish.floor, z1: M.dish.floor + 1, tone: 'paper', v: [PILE.x, PILE.y, 0, SHRED.gone, SHRED.zip, SHRED.zipSeconds, 1, DEEP, 1, s.lost] })
      }
    },
    begun: () => s.phase !== 'idle',
    done: () => s.phase === 'received',
    received: () => s.received,
    doneFor: () => (s.phase === 'received' ? s.phaseTime : 0),
    gag: () => (film && s.phase === 'shredded' && s.shred < SHRED.gone ? GAG.tug : GAG[s.phase]),
    states: () => [STAGE, s.received ? 'received' : 'prompt', ...(s.paper.on && s.phase === 'resume' ? ['paper'] : []), ...(s.flow.win > 0 && s.phase === 'resume' ? ['folder'] : []), ...(s.flow.plate > 0 && !look ? ['shredder'] : [])],
    ground(io: StepIo): number | null {
      if (film && s.slot > 0 && inside({ x: SLOT.cx + M.base.west, y: SLOT.cy - M.base.north, w: M.base.east - M.base.west, h: M.base.north - M.base.south }, io.cursor.x + BODY.x, io.cursor.y + BODY.y)) return M.dish.high + 1
      if (s.phase === 'resume' && s.flow.win >= 1 && inside({ x: WIN.x, y: WIN.y, w: WIN.w, h: WIN.h }, io.cursor.x + BODY.x, io.cursor.y + BODY.y)) return inside(tile, io.cursor.x + BODY.x, io.cursor.y + BODY.y) ? WIN.top + TILE.up : WIN.top
      if (!s.received && (inside(chip, io.cursor.x, io.cursor.y, CHIP_EDGE) || inside(chip, io.cursor.x + BODY.x, io.cursor.y + BODY.y, CHIP_EDGE))) return heights.card + 8 - (s.phase === 'resume' && s.flow.at === 'press' ? POP.chip : 0)
      if (inside(ZONE, io.cursor.x + BODY.x, io.cursor.y + BODY.y)) return heights.card
      return null
    },
    hint(blink: boolean): Hint {
      if (s.phase === 'idle' || s.phase === 'resume') {
        const f = s.flow
        const flow = pace()
        if (s.phase === 'idle' || f.at === 'field') return { x: chip.x + chip.w / 2, y: chip.y + chip.h / 2, down: s.phase === 'resume' && blink }
        if (f.at === 'press') return { x: chip.x + chip.w / 2, y: chip.y + chip.h / 2, down: false }
        if (f.at === 'folder') return { x: PAPER_REST.x + PAPER.w / 2 - 8, y: PAPER_REST.y + PAPER.h / 2 - 4, down: f.t >= flow.pop && blink }
        if (f.at === 'wind' || s.paper.feed >= 0) return { x: near.x, y: near.y, down: false }
        return { x: stand.x, y: stand.y, down: false }
      }
      if (s.phase === 'tug') return { x: SLOT.cx - 90, y: SLOT.cy - 260, down: false }
      return { x: PILE.x, y: PILE.y, down: false }
    },
    skip() {
      if (s.skipped) return
      s.skipped = true
      s.cleaned = false
      s.paper.on = false
      s.paper.held = false
      s.flow.win = 0
      s.flow.lit = false
      s.lost = -1
      s.last = -1
      s.give = -1
      s.emptied = -1
      s.received = true
      s.phase = 'received'
      s.phaseTime = 0
    },
    save: () => JSON.parse(JSON.stringify(s)) as unknown,
    load(state: unknown) {
      s = JSON.parse(JSON.stringify(state)) as State
      tune(s.mode)
    }
  }
}
