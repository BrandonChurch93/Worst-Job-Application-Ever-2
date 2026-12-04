import { config, stepHz } from '../../config'
import { hash01 } from '../../core/random'
import type { Acting } from '../../cursor/body'
import { setArrowOneSample } from '../../film-sharp'
import { boxOf, drawLayout } from '../../shell/layout'
import { block } from '../../shell/metrics'
import { SCREEN_H, TYPE } from '../../shell/parts'
import { homeDistance, smooth } from '../../stage/camera'
import type { CameraPose, DrawList, Emit, GagInfo, Hint, Mode, PageContext, PageLogic, Pointer, Shape, StepIo } from '../../stage/types'
import { captionLow, KEYS_PLACE } from '../../ui/said'
import { CAP_TOP, DECK, DECK_TOP, hatchCentre, homePlaces, keyAt, onDeck, seatIndex, seats, SINK, TIP, tipOf, TRAVEL, typed } from './keyboard'
import { buildLayout, FIELDS, SLAB, STAGES, stageState, type FieldName } from './layout'
import { makeResume } from './resume'
import { filmCamera, makePlan, makePlanSolo, ONE, pointerAt, soloCamera, SHRED, START, SWAP, TIMES, type Plan } from './script'
import { SOLO, soloDraft, soloNow, soloOneSample } from './solo'
import { BLAST, Turrets, TURRET, type TurretsState } from './turrets'

// The film's one-field step 1 hands its answer in to the arrow's one sample (src/film-sharp.ts): the frames soloOneSample names are drawn from the shutter's first sample, the frames he is thrown
// (film frames 1672 to 1697 of the file's count, which is the count the film hands in) from its last. With the trial off soloOneSample is false on every frame, and the film as it stands keeps the open shutter.
setArrowOneSample((frame) => (soloOneSample(frame) ? (frame >= 1672 && frame < 1698 ? 'last' : 'first') : false))

const live = config.live
const heights = config.scale.heights
const WELL = -(CAP_TOP + 12)
const MAX_CHARS = 26
const BODY = { x: 14, y: 26 }
const DROP = CAP_TOP + 8
const SWING = 0.12
const SHAKE = { seconds: 0.25, px: 5.5, reach: 460, hop: 15 }
// The stem a blown cap leaves in its well: a square post `side` px across (`bit`: the mark by which the slabs' maker knows it, its `POST_BIT`)
const POST = { side: 13, bit: -2 }
// The marks by which the slabs' maker knows the lip of deck metal bent up at a torn well and the bare stem of a shallow one (its `LIP_BIT` and `BARE_BIT`), and a thin pale edge of the deck's metal (`RIM_BIT`)
const WELL_BITS = { lip: -3, bare: -4, rim: -5 }
const RATTLE = { seconds: 0.22, px: 2.4 }
const NEAR = 130
const SINGE = 0.2
const WIPE: FieldName[] = ['email', 'name']
const HOME = homePlaces()
const SLAB_FALL = { seconds: 0.3, high: 1200, thrown: 0.3, amp: 1.05, sight: 0.6, fps: 60 }
const SLAB_SUNK = 3
const GO_EDGE = 6
const SLAB_SHADOW = { from: 0.3, to: 1.12, dark: 0.8 }
const BITS = { speed: [240, 640], up: [820, 1500], pull: 4200, turn: 7, thick: 10, shard: 0.34, bias: 0.55 }
const CRACKS_WAS = { count: 6, parts: 3, long: [46, 96], bend: 0.55, wide: [5, 2], grow: 0.09 }
const SLAB_LAND = TIMES.slabHang + TIMES.slabFall
const SLAB_HOP = { high: 34, reach: 280, seconds: 0.16, speed: 6000, wide: 90 }
const SLAB_GAP = 8
const SLAB_CLEAR = 14
const SLAB_OUT = { every: 0.13, pop: 0.07, up: 100, pull: 30, wait: 0.09, fly: 0.15, far: 1900, spring: 0.16 }
const PRESS = 0.24
const HOLD = 0.1
const DOWN = { seconds: 0.02, first: 0.5 }
const TAP = { seconds: 0.2, hold: 0.05, depth: 1, shake: 0.22 }
const STRIKE = { seconds: 1.5, id: 90000, z: 96, over: 1.46 }
// The key under an arrow a bolt hits: it stays down `held` seconds, is back at its full height a third of the way from there to `back`, goes `pop` px over its seat and is still at `back`.
// How the caps round a bolt's hit are thrown on the live site: px at the strike, falling to nothing at reach, held out for hold seconds so the frame of the hit shows all of it, then dying over tau, one swing a period, over by seconds.
const JAR = { px: 7.5, reach: 300, fall: 1.3, hold: 0.03, tau: 0.025, period: 0.08, seconds: 0.2 }
const THUD = { seconds: 0.17, hold: 0.085, shake: 0.7, hop: 9, reach: 260, toss: 0.1, speed: 6000, held: 0.05, back: 0.2, pop: 2 }
const PULSE = { hold: 0.05, fade: 0.3 }
const LEGEND_CLEAR = 0

type Phase = 'rest' | 'keyboard' | 'name' | 'email' | 'slabs' | 'resume'
const GAG: Record<Exclude<Phase, 'resume'>, string> = { rest: 'step1.keyboard', keyboard: 'step1.keyboard', name: 'step1.firstName', email: 'step1.email', slabs: 'step1.email' }
const FIELD_OF: Partial<Record<Phase, FieldName>> = { rest: 'name', keyboard: 'name', name: 'name', email: 'email', slabs: 'email' }
// The film's one-field step 1 (change note 012): the Email field is the only typed field, from the first frame.
const FIELD_SOLO: Partial<Record<Phase, FieldName>> = { rest: 'email', keyboard: 'email', email: 'email', slabs: 'email' }
const SEAT_AT = SOLO.rise.climb / SOLO.rise.seconds
// The one slab's seat: a bite out of the deck every `every` px round its edge, `long` px long and `root` px wide at the root; a dent line `dent` px below it in `dentParts` parts; the caps next to it that crack; and the crushed pieces that lie wedged along its edge, `chip` px across.
// Of the caps driven down, `split` are broken in two (a gap right through the cap and its legend) and `corner` have lost a corner, `leg` px along each side. A piece: how far along the slab's long side, which side, its size, whether it lies flat, and whether it is caught under the slab's edge.
// The pit's edge is uneven: the dark gap round the slab is `edge` px wider here and there, in runs `run` px long.
const SEAT = { dent: 9, dentParts: 7, cracked: ['4', '6', 'x', 'v'], split: ['6', 'v'], corner: ['4', 'x'], leg: [27, 33], sunk: ['4', '6', 'x', 'v'], lean: 0.12, edge: [3, 20], run: [38, 104],
  pieces: [[0.16, 1, 13, 0, 0], [0.74, 1, 22, 0, 0], [0.41, -1, 17, 0, 0], [0.9, -1, 11, 0, 0], [0.05, -1, 8, 1, 0], [0.27, 1, 24, 1, 1], [0.6, -1, 25, 0, 1], [0.52, 1, 8, 1, 0], [0.68, -1, 7, 1, 0], [0.94, 1, 16, 1, 1], [0.29, -1, 12, 1, 0]] as [number, number, number, number, number][] }
// The width of the bare plate a turret stands in, at each end of the deck: no cap or shard comes to rest on it
const PLATE = 212
// The plates the page breaks into round the deck (film px at 1920). Each: the px it is lifted (under 0: sunk) and its corners in order; the corners on the deck's rim are where the splits of the deck's frame come out (MEASURED at 858, 934 and 1274 on the upper rim).
// `line` is the width of a break at a corner, `wide` its width at the two corners of `wideAt`; a side over `stepOver` px steps aside by `step` px once; `chips` is the share of sides that carry a chip of `chip` px, `most` chips at most; a break reaches `pace` px a part of the cracks' growth; `runs` are the thin cracks that run on: each starts `run` px wide, ends `hair` px wide and is broken once by a gap of `gap` px with a chip beside it.
const PLATES = {
  line: [2, 3.8], wide: 9, hair: 0.7, stepOver: 58, step: [3, 6], chips: 0.5, chip: [4, 11], chipLift: 2.5, most: 14, pace: 120, split: 9, run: 3, gap: 9, clear: 20,
  wideAt: [[1012, 528], [1506, 560]],
  plates: [
    { lift: 7, points: [[858, 728], [786, 650], [806, 506], [1012, 528], [934, 728]] },
    { lift: -5, points: [[934, 728], [1012, 528], [1090, 640], [1064, 728]] },
    { lift: 3, points: [[858, 728], [786, 650], [796, 728]] },
    { lift: 6, points: [[1330, 728], [1346, 596], [1506, 560], [1560, 728]] },
    { lift: -4, points: [[1560, 728], [1506, 560], [1636, 690]] },
    { lift: 6, points: [[128, 831], [128, 776], [52, 744], [20, 850]] },
    { lift: -4, points: [[128, 831], [20, 850], [128, 906]] },
    { lift: -6, points: [[1792, 975], [1792, 900], [1850, 872], [1902, 930], [1880, 1010]] },
    { lift: 4, points: [[1792, 975], [1880, 1010], [1792, 1040]] }
  ] as { lift: number; points: number[][] }[],
  runs: [
    [[786, 650], [768, 622], [740, 612]],
    [[1506, 560], [1544, 528], [1616, 520], [1660, 506]],
    [[1636, 690], [1694, 672], [1752, 694]],
    [[52, 744], [34, 708]]
  ]
}
// Every break of the ground as a line from one point to the next: no thrown cap comes to rest within `clear` px of one (it lies whole on one plate or on the unbroken page)
const BREAKS: [number, number, number, number][] = [
  ...PLATES.plates.flatMap((q) => q.points.map((a, k) => [a[0]!, a[1]!, q.points[(k + 1) % q.points.length]![0]!, q.points[(k + 1) % q.points.length]![1]!] as [number, number, number, number])),
  ...PLATES.runs.flatMap((r) => r.slice(1).map((b, k) => [r[k]![0]!, r[k]![1]!, b[0]!, b[1]!] as [number, number, number, number]))
]
export const offBreak = (x: number, y: number): number => Math.min(...BREAKS.map(([ax, ay, bx, by]) => {
  const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1), 0, 1)
  return Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t)
}))
const CRACKS_SOLO = { count: 7, parts: 4, long: [52, 112], bend: 0.62, wide: [9, 1.6], grow: 0.06, far: 460, twigs: 0.95, twig: 0.6, hair: 0.7, apart: 90, root: 15, rim: [8, 30], main: [-64, -38, -15.4, 8, 188], wedge: { at: [0, 2], turn: [0.62, -0.56], long: 0.92, lift: [6, 5] } }

interface State {
  mode: Mode
  seed: number
  time: number
  phase: Phase
  phaseTime: number
  stage: number
  stageTime: number
  fields: { done: number; total: number }
  board: number
  boardUp: boolean
  values: Record<FieldName, string>
  queue: { key: number; wait: number; click: number }[]
  held: string
  click: number
  keyDown: Record<string, number>
  drum: number
  shock: number
  slabs: { t: number; x: number; y: number; base: number; landed: boolean; since: number }[]
  slabDue: { t: number; x: number; y: number; base: number }[]
  slabClear: number
  broken: { key: number; t: number; ux: number; uy: number; x: number; y: number }[]
  // One field: the caps a blast knocked off their keys (SOLO.pops): `t` the seconds since
  popped: { key: number; t: number; to: [number, number]; air: number; high: number; turn: number; well?: 'torn' | 'bare' }[]
  // One field: the caps a blast left knocked askew in their seats (SOLO.dents)
  dented: { key: number; sunk: number; lean: [number, number]; push: [number, number] }[]
  craters: { x: number; y: number; t: number }[]
  accepted: boolean
  slow: number
  slowFired: boolean
  realFired: boolean
  singe: number
  armed: boolean
  seat: number
  shake: number
  shakeAt: { x: number; y: number }
  struckAt: { x: number; y: number }
  shakeAmp: number
  thud: number
  thudKey: number
  thudLean: { x: number; y: number }
  caret: number
  glow: number
  pressed: number
  skipped: boolean
  cleaned: boolean
  done: boolean
  solo: boolean
  fixing: boolean
  blown: number
  loose: { key: number; lean: [number, number]; hop: number; push: [number, number]; sunk: number }[]
  jolts: [number, number][]
  cue: number
  cx: number
  cy: number
  acted: Acting | null
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))
const spring = (e: number, hold: number, total: number): number => {
  if (e < 0 || e >= total) return 0
  if (e < hold) return 1
  const t = (e - hold) / (total - hold)
  return Math.cos(t * Math.PI * 1.5) * (1 - t) ** 1.5
}
// A key let go: held at the bottom for `HOLD`, it springs up through its rest height to `over` of its travel past it inside `up` seconds, two frames, and is back at rest `settle` seconds after that, never crossing its rest height again.
const RELEASE = { up: 0.034, over: 0.45, settle: 0.084 }
const release = (e: number): number => {
  if (e < 0 || e >= PRESS) return 0
  const t = e - HOLD
  if (t <= 0) return 1
  if (t < RELEASE.up) return 1 - (1 + RELEASE.over) * (t / RELEASE.up)
  return t < RELEASE.up + RELEASE.settle ? -RELEASE.over * (1 - (t - RELEASE.up) / RELEASE.settle) ** 2 : 0
}
const stroke = (e: number): number => (e >= 0 && e < DOWN.seconds ? DOWN.first + (1 - DOWN.first) * (e / DOWN.seconds) : release(e))
// The ground a pressed cap gives the arrow that stands on it: it comes up on the slower spring, so a cap let go does not toss the arrow.
const footing = (e: number): number => (e >= 0 && e < DOWN.seconds ? DOWN.first + (1 - DOWN.first) * (e / DOWN.seconds) : spring(e, HOLD, PRESS))
const jarOf = (t: number): number => (t < 0 || t > JAR.seconds ? 0 : t < JAR.hold ? 1 : Math.exp(-(t - JAR.hold) / JAR.tau) * Math.cos(((t - JAR.hold) / JAR.period) * Math.PI * 2))
const inside = (b: { x: number; y: number; w: number; h: number }, x: number, y: number, pad = 0): boolean => x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad

// Broken bits thrown from a place: each flies out and up with its shadow under it, lands with one small skip and lies; most go after a moment, a few stay and fade. `from` is where the bursts stand, each with the px its bits start along and across it, the way it throws (degrees, 0 to the right, -90 up the page), the width of its fan and its share of the bits. Nothing here is drawn over the words or the three keys of the fix: a bit that would land there is left out.
interface BitsTune { count: number; out: number[]; high: number[]; air: number[]; lie: number; stay: number; fade: number; size: number[]; grey: number[] }
interface BitsFrom { x: number; y: number; along: number; across: number; way: number; fan: number; share: number }
let bitsClear: { x: number; y: number; w: number; h: number }[] = []
function throwBits(out: Shape[], name: string, since: number, G: BitsTune, from: BitsFrom[], salt: number, floor = 0): void {
  let i = 0
  from.forEach((burst, n) => {
    const many = Math.round(G.count * burst.share)
    for (let k = 0; k < many; k++, i++) {
      const h = (j: number): number => hash01(i, j, salt + n)
      const wait = 0.025 * h(2)
      const t = since - wait
      if (t <= 0) continue
      const air = G.air[0]! + (G.air[1]! - G.air[0]!) * h(3)
      const far = G.out[0]! + (G.out[1]! - G.out[0]!) * h(4)
      const high = (G.high[0]! + (G.high[1]! - G.high[0]!) * h(5)) * (0.5 + far / G.out[1]!)
      // A few large bits and many small ones round them
      const size = G.size[0]! + (G.size[1]! - G.size[0]!) * h(7) ** 2
      const stays = h(16) < G.stay
      const gone = wait + air * 1.4 + G.lie + 0.02 * h(11) + (stays ? G.fade : 0)
      const left = 1 - clamp((since - gone) / (stays ? G.fade : 0.034), 0, 1)
      if (left <= 0.01) continue
      const turn = ((burst.way + (h(1) - 0.5) * burst.fan) * Math.PI) / 180
      const u = Math.min(1, t / air)
      const skip = clamp((t - air) / (air * 0.4), 0, 1)
      const x0 = burst.x + (h(12) - 0.5) * burst.along
      const y0 = burst.y + (h(13) - 0.5) * burst.across
      if (bitsClear.some((r) => inside(r, x0 + Math.cos(turn) * far, y0 + Math.sin(turn) * far, 10))) continue
      const out1 = far * (0.88 * u + 0.12 * skip)
      const z = u < 1 ? high * 4 * u * (1 - u) : high * 0.16 * 4 * skip * (1 - skip)
      const spin = (h(10) - 0.5) * 34 * Math.min(t, air * 1.4)
      // Past the edge of the deck a bit falls to the page
      const x = x0 + Math.cos(turn) * out1
      const y = y0 + Math.sin(turn) * out1
      const base = floor > 0 && x >= DECK.x && x <= DECK.x + DECK.w && y >= DECK.y && y <= DECK.y + DECK.h ? floor : 0
      out.push({ id: `${name}-${i}`, part: 'turrets', kind: 'box', x: x - size / 2, y: y - size / 2, w: size, h: size, z0: base + 0.8 + z, z1: base + 0.8 + z + 0.6 + size * 0.3, tone: 'raised', v: [left, h(9) * Math.PI * 2 + spin, Math.floor(h(14) * 6), G.grey[0]! + (G.grey[1]! - G.grey[0]!) * h(15), base] })
    }
  })
}

// A low ring of pale dust round a box: soft puffs every `every` px along its four edges that swell to `high` px, drift outward and are gone after `seconds`.
function puffRing(out: Shape[], name: string, since: number, P: { seconds: number; high: number; every: number; tone: number; strong: number; out?: number; rough?: number }, box: { x: number; y: number; w: number; h: number }, salt: number, floor = 0): void {
  const u = since / P.seconds
  if (u <= 0 || u >= 1) return
  // It is there at once and thins as it spreads
  const strong = P.strong * Math.min(1, u * 6) * (1 - u)
  const edges: [number, number, number, number, number, number][] = [[box.x, box.y, 1, 0, 0, -1], [box.x, box.y + box.h, 1, 0, 0, 1], [box.x, box.y, 0, 1, -1, 0], [box.x + box.w, box.y, 0, 1, 1, 0]]
  let i = 0
  for (const [ex, ey, ax, ay, nx, ny] of edges) {
    const long = ax ? box.w : box.h
    const many = Math.max(2, Math.round(long / P.every))
    for (let k = 0; k < many; k++, i++) {
      const at = ((k + 0.2 + 0.6 * hash01(i, 1, salt)) / many) * long
      // `rough`: a burst of unlike puffs thrown unlike ways, and no even band
      const rough = P.rough ?? 0
      const size = P.high * (0.7 + 0.6 * hash01(i, 2, salt)) * (0.45 + 0.75 * u) * (1 + rough * (hash01(i, 5, salt) * 1.4 - 0.7))
      const off = size * (P.out ?? 0.3) + P.high * 0.5 * u + P.high * rough * (hash01(i, 6, salt) - 0.35)
      const x = ex + ax * at + nx * off
      const y = ey + ay * at + ny * off
      if (bitsClear.some((r) => inside(r, x, y, size * 0.7))) continue
      const wide = size * (1.7 + 0.8 * hash01(i, 3, salt))
      const lies = floor > 0 && x >= DECK.x && x <= DECK.x + DECK.w && y >= DECK.y && y <= DECK.y + DECK.h ? floor : 0
      out.push({ id: `${name}-${i}`, part: 'turrets', kind: 'box', x: x - (ax ? wide : size) / 2, y: y - (ax ? size : wide) / 2, w: ax ? wide : size, h: ax ? size : wide, z0: lies + 1.2, z1: lies + 1.2, tone: 'raised', v: [strong * (0.7 + 0.3 * hash01(i, 4, salt)), 0, P.tone] })
    }
  }
}


export function makePage(): PageLogic {
  const layout = buildLayout()
  const beats = config.film.beats.filter((b) => b.unit === 'step1')
  const gags: GagInfo[] = beats.map((b) => ({ id: b.id, event: (b as { event?: string }).event ?? null }))
  const pockets = Object.fromEntries(FIELDS.map((f) => [f, boxOf(layout, `${f}-pocket`)])) as Record<FieldName, ReturnType<typeof boxOf>>
  const values = Object.fromEntries(FIELDS.map((f) => [f, boxOf(layout, `${f}-value`)])) as Record<FieldName, ReturnType<typeof boxOf>>
  const slabHome = boxOf(layout, 'email-slab')
  const slabLabel = boxOf(layout, 'email-slab-label')
  const go = boxOf(layout, 'continue-cap')
  const hatchY = [boxOf(layout, 'hatch-0').y, boxOf(layout, 'hatch-1').y]
  const noteBox = boxOf(layout, 'keyboard-note')
  // One field: every legend as the page draws it at rest, kept so a thrown cap can carry its own (a legend is its key's child in the page and goes when the key goes)
  const legendShapes = new Map<string, Shape>()
  {
    const all: Shape[] = []
    drawLayout(all as DrawList, layout, { states: ['rest', 'keyboard', 'note'] })
    for (const q of all) if (/^key-.+-legend$/.test(q.id)) legendShapes.set(q.id, q)
  }
  // One field: what no crack of the ground and no thrown cap may come to lie on: the small line of words over the deck and the Email field.
  const wordsClear = [{ x: noteBox.x - 12, y: noteBox.y - 12, w: noteBox.w + 24, h: noteBox.h + 24 }, { x: pockets.email.x - 10, y: pockets.email.y - 40, w: pockets.email.w + 20, h: pockets.email.h + 56 }]
  bitsClear = [...wordsClear, ...seats.filter((k) => SOLO.keep.includes(k.name)).map((k) => ({ x: k.x, y: k.y, w: k.w, h: k.h }))]
  const hatches: [{ x: number; y: number }, { x: number; y: number }] = [hatchCentre(0), hatchCentre(1)]
  const lift = (board: number, up = s.boardUp): number => {
    const u = clamp((board - 0.25) / 0.75, 0, 1)
    if (!up) return -DROP * (1 - u) ** 2
    if (s.solo) {
      // The heavy rise: a climb that begins as the leaves part, slow off the mark and slowing again as it tops out over the page; a short hang; a fall into its seat that only gathers speed; and one short ring under it.
      const R = SOLO.rise
      const t = board * R.seconds
      if (t < R.top) {
        const c = t / R.top
        const g = c ** 1.25
        return -R.deep + (R.deep + R.proud) * g * g * (3 - 2 * g)
      }
      if (t < R.top + R.hang) return R.proud
      if (t < R.climb) {
        const f = (t - R.top - R.hang) / (R.climb - R.top - R.hang)
        return R.proud * (1 - f ** R.fall)
      }
      const e = t - R.climb
      const left = R.seconds - R.climb
      return -R.over * Math.sin((e / left) * Math.PI * 2 * R.ring) * (1 - e / left) ** 2
    }
    if (u < 0.8) return -DROP * (1 - (1 + SWING) * smooth(u / 0.8))
    return DROP * SWING * (1 - ((u - 0.8) / 0.2) ** 2)
  }
  const surface = (x: number, y: number): number => (onDeck(x, y) ? (keyAt(HOME, x, y) >= 0 ? CAP_TOP : DECK_TOP) : 0)
  const turrets = new Turrets(hatches, DECK_TOP, live.step1.hitsBeforeTurretsOverheat, surface, BLAST)
  const film = config.applicant
  let plan: Plan = makePlan(film.filmFirstName, film.filmEmail)
  let planSolo: Plan = makePlanSolo(film.filmEmail)
  const fieldOf = (phase: Phase): FieldName | undefined => (s.solo ? FIELD_SOLO : FIELD_OF)[phase]
  const landAt = (): number => (s.solo ? SOLO.slab.hang + TIMES.slabFall : SLAB_LAND)
  const slabCount = (): number => (s.solo ? 1 : TIMES.slabCount)
  // The film's one-field step 1 starts on the Email stage, with two fields to count: Email and the resume.
  const startSolo = (): void => {
    s.solo = true
    s.stage = 1
    s.stageTime = SWAP.in
    s.fields = { done: 0, total: STAGES.length - 1 }
    turrets.solo()
    // The written shots, in seconds of the unit, each on the middle of its key or on its place on the deck
    turrets.script(SOLO.shots.map((q) => {
      const seat = typeof q.on === 'string' ? seats[seatIndex[q.on]!]! : null
      const x = seat ? seat.cx : (q.on as [number, number])[0]
      const y = seat ? seat.cy : (q.on as [number, number])[1]
      // The blast's speed is a draft with its own switch: at the config's own speed each blast bursts on its written frame still and is fired the earlier for it
      const slow = soloDraft().blast === 520 ? turrets.flightTo(q.from, x, y) : 0
      return { fire: slow > 0 ? q.lands / 60 - slow : q.fire / 60, lands: q.lands / 60, from: q.from, x, y, lock: q.lock === undefined ? SOLO.sight.lock : q.lock / 60, ...(q.hit ? { hit: true } : {}) }
    }))
  }
  const names: Record<FieldName, string[]> = { name: ['p', 'e', 'r'], email: ['a', 'at', 'b'] }

  const fresh = (mode: Mode, seed: number): State => ({
    mode, seed, time: 0, phase: 'rest', phaseTime: 0, stage: 0, stageTime: SWAP.in, fields: { done: 0, total: STAGES.length }, board: 0, boardUp: false, values: { name: '', email: '' },
    queue: [], held: '', click: 0, keyDown: {}, drum: 0, shock: 0, slabs: [], slabDue: [], slabClear: -1, broken: [], popped: [], dented: [], craters: [], accepted: false, slow: 0, slowFired: false, realFired: false,
    singe: 0, armed: false, seat: 9, shake: 9, shakeAt: { x: 0, y: 0 }, struckAt: { x: 0, y: 0 }, shakeAmp: 1, thud: 9, thudKey: -1, thudLean: { x: 0, y: 1 }, caret: 9, glow: 9,
    pressed: -1, skipped: false, cleaned: false, done: false, solo: false, fixing: false, blown: 0, loose: [], jolts: [], cue: 0, cx: START.x, cy: START.y, acted: null
  })
  let s = fresh('live', config.seed)

  const enter = (phase: Phase): void => {
    s.phase = phase
    s.phaseTime = 0
    s.slow = 0
    s.queue = []
  }
  const act = (io: StepIo, a: Acting): void => {
    if (s.acted === a) return
    s.acted = a
    io.cursor.act(a)
  }
  const stageTo = (stage: number): void => {
    s.stage = stage
    s.stageTime = 0
    s.fields.done = s.solo ? stage - 1 : stage
  }
  const shows = (stage: number): boolean => (s.stage === stage && s.stageTime >= SWAP.in) || (s.stage === stage + 1 && s.stageTime < SWAP.out)
  const resume = makeResume({
    act: (io, a) => act(io, a),
    clear: () => s.board <= 0,
    wipe(share) {
      s.accepted = false
      WIPE.forEach((f, i) => {
        const left = 1 - clamp(share * WIPE.length - i, 0, 1)
        s.values[f] = s.values[f].slice(0, Math.ceil(s.values[f].length * left))
      })
    }
  })
  const openKeyboard = (io: StepIo): void => {
    s.boardUp = true
    io.emit('keyboard-rise', DECK.x + DECK.w / 2, DECK.y + DECK.h / 2, false)
    enter('keyboard')
  }
  const advance = (io: StepIo): void => {
    if (s.phase === 'name') {
      turrets.retract()
      stageTo(1)
      io.emit('field-done', pockets.name.cx, pockets.name.cy, false)
      enter('email')
      act(io, 'plain')
    } else if (s.phase === 'email' && s.fixing) {
      finish(io)
    } else if (s.phase === 'email') {
      enter('slabs')
      if (!s.solo) act(io, 'proud')
    }
  }
  // The Email field is done: the keyboard goes down, the slabs are taken away, and the resume stage comes up.
  const finish = (io: StepIo): void => {
    s.accepted = true
    s.boardUp = false
    turrets.retract()
    stageTo(2)
    io.emit('field-done', pockets.email.cx, pockets.email.cy, false)
    // One field: the slab is not taken away as a field's slab is. It stays where it fell and goes down with the wrecked deck.
    if (s.solo) s.fixing = false
    enter('resume')
    resume.begin(io)
  }
  const strike = (io: StepIo, key: number, click: number): void => {
    const name = seats[key]!.name
    io.emit('key-press', seats[key]!.cx, seats[key]!.cy, false)
    s.keyDown[name] = PRESS
    s.held = s.mode === 'live' && io.pointer.down && click === s.click ? name : ''
    const field = fieldOf(s.phase)
    if (!field || s.phase === 'keyboard' || s.phase === 'slabs') return
    const value = s.values[field]
    if (name === 'backspace') {
      s.values[field] = value.slice(0, -1)
      return
    }
    if (name === 'enter' || name === 'tab') {
      if (value.length >= live.step1.minChars) advance(io)
      return
    }
    const ch = typed(name)
    if (ch === null || value.length >= MAX_CHARS) return
    s.glow = 0
    s.values[field] = value + (field === 'name' && (value.length === 0 || value.endsWith(' ')) ? ch.toUpperCase() : ch)
  }
  const stepKeys = (io: StepIo): void => {
    const typing = s.phase === 'name' || s.phase === 'email'
    if (io.pressed) s.click++
    if (s.held !== '' && !(io.pointer.down && (typing || s.phase === 'slabs'))) s.held = ''
    for (const k of Object.keys(s.keyDown)) {
      s.keyDown[k] = Math.max(s.keyDown[k]! - io.dt, k === s.held ? PRESS - HOLD : 0)
      if (s.keyDown[k]! <= 0) delete s.keyDown[k]
    }
    if (s.drum > 0) s.drum = Math.max(0, s.drum - io.dt)
    if (io.pressed && s.board >= 1 && (typing || s.phase === 'slabs')) {
      const key = keyAt(HOME, io.pointer.x, io.pointer.y)
      if (key >= 0 && s.queue.length < 4) s.queue.push({ key, wait: TIMES.pressWait, click: s.click })
    }
    for (const q of s.queue) q.wait -= io.dt
    const head = s.queue[0]
    if (head) {
      if (head.wait <= 0 || inside(seats[head.key]!, io.cursor.x, io.cursor.y)) {
        s.queue.shift()
        strike(io, head.key, head.click)
      }
    }
    if (typing && s.mode === 'live') {
      const field = fieldOf(s.phase)!
      if (s.values[field].length < live.step1.minChars) s.slow += io.dt
      if (!s.slowFired && s.slow >= live.slowTypingSeconds) {
        s.slowFired = true
        s.drum = 0.8
        io.emit('slow-typing', pockets[field].cx, pockets[field].cy, false)
      }
      if (s.phaseTime >= live.skipLinkAfterSeconds) advance(io)
    }
  }

  const stepTurrets = (io: StepIo): void => {
    if (s.solo ? s.phase === 'email' && !s.fixing && !s.armed && s.time >= SOLO.turret.sense : s.phase === 'name' && !s.armed && s.phaseTime >= TIMES.turretDelay) {
      s.armed = true
      io.emit('candidate-sensed', (turrets.at[0].x + turrets.at[1].x) / 2, turrets.at[0].y, false)
      turrets.raise(io.emit)
    }
    const body = { x: io.cursor.x + BODY.x, y: io.cursor.y + BODY.y }
    const under = s.solo ? s.phase === 'email' && !s.fixing : s.phase === 'name'
    const exposed = under && io.cursor.onPage && !io.cursor.taken && s.shock <= 0
    const emit: Emit = (name, x, y, hit) => {
      io.emit(name, x, y, hit)
      if (name === 'bolt-hit' && !hit && s.shock <= 0 && s.acted !== 'proud' && Math.hypot(x - body.x, y - body.y) < NEAR) io.cursor.react('flinch')
      const last = SOLO.shots[SOLO.shots.length - 1]!.on
      if (name === 'bolt-hit' && !hit && s.solo && typeof last !== 'string' && Math.hypot(x - last[0], y - last[1]) < 3) io.cursor.shy(x, y)
      // One field: a blast that bursts on a cap written in SOLO.pops knocks it off its key
      const pop = s.solo && name === 'bolt-hit' && !hit ? SOLO.pops.find((q) => Math.hypot(x - q.on[0], y - q.on[1]) < 3) : undefined
      const popKey = pop ? seats.findIndex((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) : -1
      if (pop && popKey >= 0 && !s.popped.some((q) => q.key === popKey)) s.popped.push({ key: popKey, t: 0, to: pop.to, air: pop.air, high: pop.high, turn: pop.turn, well: pop.well })
      // One field: a blast that bursts on a cap written in SOLO.dents leaves it knocked askew in its seat, and it stays so (the deck takes the fire: Builder, December 2, 4:08 PM MT)
      const dentKey = s.solo && name === 'bolt-hit' && !hit ? seats.findIndex((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) : -1
      const dent = dentKey >= 0 ? SOLO.dents.find((q) => q.key === seats[dentKey]!.name) : undefined
      if (dent && !s.dented.some((q) => q.key === dentKey)) s.dented.push({ key: dentKey, sunk: dent.sunk, lean: dent.lean, push: dent.push })
      if ((name === 'bolt-hit' || (s.solo && name === 'bolt-fire')) && !hit && s.shake >= SHAKE.seconds && onDeck(x, y)) {
        s.shake = 0
        s.shakeAmp = TAP.shake
        s.shakeAt = { x, y }
      }
    }
    if (s.mode === 'live' && s.held !== '') turrets.wait(io.dt)
    const hits = turrets.step(io.dt, body, exposed, emit, s.time)
    for (const h of hits) {
      io.emit('bolt-hit-cursor', h.x, h.y, true)
      io.emit('sizzle', h.x, h.y, true)
      io.cursor.hurt('burn')
      // The film's one-field step 1 asks the body for its own throw (the arc, the turn, the bounce, the slide and the lying are the body's), level along the key row, away from the gun that fired
      // One field: a level throw to the side away from the gun
      if (s.solo) io.cursor.knock(h.dx >= 0 ? 900 : -900, 0, 380)
      else io.cursor.knock(h.dx * 900, h.dy * 900, 380)
      io.cursor.react('recoil')
      act(io, 'shocked')
      s.shock = 0.9
      // One field: a draft with its own switch (SOLO.drafts.letter): the letter is not burned out of the field (the struck key is charred and is not pressed again)
      if (!s.solo || soloDraft().letter === 'burned') s.singe = SINGE
      s.queue = []
      s.held = ''
      s.thud = 0
      s.thudKey = keyAt(HOME, body.x, body.y)
      s.thudLean = { x: -h.dx, y: -h.dy }
      s.shake = 0
      s.shakeAmp = THUD.shake
      s.shakeAt = { x: body.x, y: body.y }
      s.struckAt = { x: body.x, y: body.y }
      s.glow = 0
      s.caret = 0
    }
    if (s.singe > 0) {
      s.singe -= io.dt
      if (s.singe <= 0) {
        const burnt = s.solo ? 'email' : 'name'
        s.values[burnt] = s.values[burnt].slice(0, -1)
        s.glow = 0
      }
    }
    if (s.shock > 0) {
      s.shock -= io.dt
      if (s.shock <= 0 && under) act(io, s.solo ? 'scared' : 'nervous')
    }
  }

  const slabAim = (io: StepIo): { x: number; y: number; base: number } => {
    if (s.solo) return { x: SOLO.slab.x, y: SOLO.slab.y, base: DECK_TOP + SLAB_SUNK + TRAVEL }
    const all = [...s.slabs, ...s.slabDue]
    const x = clamp(io.cursor.x + BODY.x - SLAB.w / 2, DECK.x + SLAB_GAP, DECK.x + DECK.w - SLAB.w - SLAB_GAP)
    const y = clamp(io.cursor.y + BODY.y - SLAB.h / 2, DECK.y + SLAB_GAP, DECK.y + DECK.h - SLAB.h - SLAB_GAP)
    const x0 = DECK.x + SLAB_GAP
    const x1 = DECK.x + DECK.w - SLAB.w - SLAB_GAP
    const y0 = DECK.y + SLAB_GAP
    const y1 = DECK.y + DECK.h - SLAB.h - SLAB_GAP
    const free = (px: number, py: number): boolean => all.every((b) => px >= b.x + SLAB.w + SLAB_CLEAR || px + SLAB.w + SLAB_CLEAR <= b.x || py >= b.y + SLAB.h + SLAB_CLEAR || py + SLAB.h + SLAB_CLEAR <= b.y)
    if (free(x, y)) return { x, y, base: DECK_TOP + SLAB_SUNK + TRAVEL }
    let best = { x, y, far: Infinity }
    const xs = [x, x0, x1, ...all.flatMap((b) => [b.x - SLAB.w - SLAB_CLEAR, b.x + SLAB.w + SLAB_CLEAR])]
    const ys = [y, y0, y1, ...all.flatMap((b) => [b.y - SLAB.h - SLAB_CLEAR, b.y + SLAB.h + SLAB_CLEAR])]
    for (const px of xs) for (const py of ys) {
      if (px < x0 || px > x1 || py < y0 || py > y1 || !free(px, py)) continue
      const far = Math.hypot(px - x, py - y)
      if (far < best.far) best = { x: px, y: py, far }
    }
    return { x: best.x, y: best.y, base: DECK_TOP + SLAB_SUNK + TRAVEL }
  }

  const slabGone = (TIMES.slabCount - 1) * SLAB_OUT.every + SLAB_OUT.wait + SLAB_OUT.fly
  const stepSlabs = (io: StepIo): void => {
    for (const d of s.slabDue) d.t += io.dt
    while (s.slabDue.length && s.slabDue[0]!.t >= landAt() - SLAB_FALL.seconds - 1.5 * io.dt) s.slabs.push({ ...s.slabDue.shift()!, landed: false, since: 0 })
    s.slabs.forEach((b, n) => {
      b.t += io.dt
      if (b.landed) b.since += io.dt
      // One field: the slab comes down on a blast that is in the air under it
      if (s.solo && !b.landed && b.t >= landAt() - 2.5 / SLAB_FALL.fps) turrets.crush({ x: b.x, y: b.y, w: SLAB.w, h: SLAB.h }, 40)
      if (b.landed || b.t < landAt()) return
      b.landed = true
      const under = inside({ x: b.x, y: b.y, w: SLAB.w, h: SLAB.h }, io.cursor.x + BODY.x, io.cursor.y + BODY.y)
      // One field: where the caps thrown so far come down, so that no two come down in a heap
      const downAt: { x: number; y: number }[] = []
      io.emit('slab-drop', b.x + SLAB.w / 2, b.y + SLAB.h / 2, under)
      const cx = b.x + SLAB.w / 2
      const cy = b.y + SLAB.h / 2
      let broke = 0
      seats.forEach((seat, key) => {
        if (s.solo && SOLO.keep.includes(seat.name)) return
        const off = Math.hypot(Math.max(b.x - seat.x - seat.w, 0, seat.x - b.x - SLAB.w), Math.max(b.y - seat.y - seat.h, 0, seat.y - b.y - SLAB.h))
        if (s.solo && off > 0 && off <= SOLO.slab.loose && !s.loose.some((k) => k.key === key)) {
          const far = 1 - off / SOLO.slab.loose
          const ax = seat.cx - cx
          const ay = seat.cy - cy
          const al = Math.hypot(ax, ay) || 1
          // A wide cap leans about its long side only: its legend is long, and a lean along it would lift one end of the cap over the flat legend
          // It is shoved out of its row, away from the slab, as well as tipped
          const shove = Math.min(6, (2 + 5 * hash01(key, 8, 63)) * far)
          // (a cap driven down is tipped toward the slab by seven degrees and more)
          const driven = SEAT.sunk.includes(seat.name)
          const tip = driven ? -(SEAT.lean + 0.05 * hash01(key, 5, 63)) : (0.06 + 0.1 * far) * (0.6 + 0.8 * hash01(key, 5, 63))
          s.loose.push({ key, lean: [(ay / al) * tip, seat.w > 80 ? 0 : (ax / al) * (driven ? -0.05 : (0.06 + 0.1 * far) * (0.6 + 0.8 * hash01(key, 6, 63)))], hop: SEAT.sunk.includes(seat.name) ? 0 : 1.4 + 2.6 * far * hash01(key, 7, 63), push: [seat.w > 80 ? 0 : (ax / al) * shove, (ay / al) * shove], sunk: SEAT.sunk.includes(seat.name) ? 0.75 + 0.25 * hash01(key, 9, 63) : 0 })
        }
        if (s.broken.some((k) => k.key === key) || s.popped.some((k) => k.key === key) || !(seat.x < b.x + SLAB.w && seat.x + seat.w > b.x && seat.y < b.y + SLAB.h && seat.y + seat.h > b.y)) return
        const dx = seat.cx - cx + (hash01(key, n, 61) - 0.5) * 60
        const dy = (seat.cy - cy) * 2.4 - BITS.bias * 100 + (hash01(key, n, 62) - 0.5) * 60
        const d = Math.hypot(dx, dy) || 1
        const ux = dx / d
        const uy = dy / d
        const px = clamp(seat.cx, b.x, b.x + SLAB.w)
        const py = clamp(seat.cy, b.y, b.y + SLAB.h)
        const out = Math.min(ux > 0 ? (b.x + SLAB.w - px) / ux : ux < 0 ? (b.x - px) / ux : Infinity, uy > 0 ? (b.y + SLAB.h - py) / uy : uy < 0 ? (b.y - py) / uy : Infinity)
        if (s.solo) {
          // One field: one cap that the slab caught by its edge is not thrown: it stays crushed under that edge, snapped and tipped up
          const under = (Math.min(seat.x + seat.w, b.x + SLAB.w) - Math.max(seat.x, b.x)) / seat.w
          const deep = (Math.min(seat.y + seat.h, b.y + SLAB.h) - Math.max(seat.y, b.y)) / seat.h
          if (under > 0.15 && under < 0.45 && deep > 0.5 && seat.w < 110 && !s.broken.some((k) => k.ux === 0 && k.uy === 0)) {
            s.broken.push({ key, t: 0, ux: 0, uy: 0, x: seat.cx + (seat.cx > cx ? -12 : 12), y: seat.cy })
            broke++
            return
          }
          // One field: a cap is thrown so that it comes down clear of the keys that must stay whole, of the slab and of the words
          // It comes out from under the slab's edge, clear of it: no cap is ever over the slab's words
          // (its middle starts a cap's half and 10 px more outside the slab's box, whichever way it leaves)
          const lead = Math.max(58, Math.min(Math.abs(ux) > 1e-6 ? (seat.w / 2 + 10) / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-6 ? (seat.h / 2 + 10) / Math.abs(uy) : Infinity))
          const from = { x: px + ux * (out + lead), y: py + uy * (out + lead) }
          // (in the air it stays off the slab's rim by its own half width)
          const rimClear = seat.w / 2 + 6
          const slabBox = { x: b.x, y: b.y, w: SLAB.w, h: SLAB.h }
          const arrowLies = { x: ONE.clear.x - 60, y: ONE.clear.y - 60, w: 190, h: 200 }
          const up = BITS.up[0]! + (BITS.up[1]! - BITS.up[0]!) * hash01(key, 0, 81)
          const air = (2 * up) / BITS.pull
          const speed = BITS.speed[0]! + (BITS.speed[1]! - BITS.speed[0]!) * hash01(key, 0, 82)
          const half = Math.hypot(seat.w, seat.h) / 2 + 8
          const keepOut = [...wordsClear, { x: b.x, y: b.y, w: SLAB.w, h: SLAB.h }, ...turrets.at.map((t) => ({ x: (t.x < 960 ? DECK.x : DECK.x + DECK.w - PLATE) - 18, y: DECK.y - 18, w: PLATE + 36, h: DECK.h + 36 })), ...seats.filter((k) => SOLO.keep.includes(k.name)).map((k) => ({ x: k.x, y: k.y, w: k.w, h: k.h })),
            // nor on the arrow, who stands where he typed, nor where he lies after his leap clear of the slab
            { x: io.cursor.x - 64, y: io.cursor.y - 64, w: 128, h: 128 }, { x: ONE.clear.x - 60, y: ONE.clear.y - 60, w: 190, h: 200 }]
          // Nor does it come to rest over the legend of a key that still stands: on the deck that leaves it the space bar, and the page
          const stands = seats.filter((q) => q.name !== 'space' && !(q.x < b.x + SLAB.w && q.x + q.w > b.x && q.y < b.y + SLAB.h && q.y + q.h > b.y))
          const bare = (qx: number, qy: number): boolean => keepOut.every((r) => !inside(r, qx, qy, half)) && offBreak(qx, qy) > Math.hypot(seat.w, seat.h) / 2 + PLATES.clear && qx > 60 && qx < 1860 && qy < 1040 && downAt.every((q) => Math.hypot(q.x - qx, q.y - qy) > 118)
          const clear = (qx: number, qy: number): boolean => bare(qx, qy) && stands.every((q) => Math.abs(q.cx - qx) > Math.min(q.w / 2, 44) + 52 || Math.abs(q.cy - qy) > 50)
          let best: { ux: number; uy: number; far: number } | null = null
          // First a place clear of everything; failing that, one clear of all but the legends of standing keys. A cap is never thrown where it has not been found clear of the words, the slab, the three keys and the turrets.
          // The nearest to the way it was thrown comes first: every tenth of a turn, at 14 lengths of throw
          const ways: { turn: number; far: number; cost: number }[] = []
          for (let a = -17; a <= 18; a++) for (const far of [1, 1.2, 0.85, 1.45, 0.7, 1.75, 0.55, 2.1, 0.42, 2.5, 0.32, 3, 0.24, 3.6, 4.3, 5.1]) ways.push({ turn: (a * Math.PI) / 18, far, cost: Math.abs(a) / 6 + Math.abs(Math.log(far)) })
          ways.sort((p, q) => p.cost - q.cost || p.turn - q.turn || p.far - q.far)
          search: for (const ok of [clear, bare]) for (const { turn, far } of ways) {
            const vx = ux * Math.cos(turn) - uy * Math.sin(turn)
            const vy = ux * Math.sin(turn) + uy * Math.cos(turn)
            // Nor does it fly over the page's words or the slab's on its way
            // (in the air it is small and turning: it keeps a cap's half height from the words and stays off the slab's face)
            // (nor over the arrow where he lies: he is never hidden)
            const over = [0.03, 0.06, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].some((f) => (f < 0.1 && inside(slabBox, from.x + vx * speed * far * air * f, from.y + vy * speed * far * air * f, seat.h / 2 + 4)) || wordsClear.some((r) => inside(r, from.x + vx * speed * far * air * f, from.y + vy * speed * far * air * f, 36)) || (f > 0.1 && inside(slabBox, from.x + vx * speed * far * air * f, from.y + vy * speed * far * air * f, rimClear)) || inside(arrowLies, from.x + vx * speed * far * air * f, from.y + vy * speed * far * air * f, 44))
            if (!over && ok(from.x + vx * speed * far * air, from.y + vy * speed * far * air)) {
              best = { ux: vx, uy: vy, far }
              break search
            }
          }
          // No place at all: it stays under the slab's edge, crushed
          if (!best) {
            s.broken.push({ key, t: 0, ux: 0, uy: 0, x: seat.cx, y: seat.cy })
            broke++
            return
          }
          downAt.push({ x: from.x + best.ux * best.far * speed * air, y: from.y + best.uy * best.far * speed * air })
          s.broken.push({ key, t: 0, ux: best.ux * best.far, uy: best.uy * best.far, x: from.x, y: from.y })
        } else s.broken.push({ key, t: 0, ux, uy, x: px + ux * out, y: py + uy * out })
        broke++
      })
      s.craters.push({ x: b.x, y: b.y, t: 0 })
      if (s.solo) {
        s.jolts.push([s.time, SOLO.lens.jolt.slab])
        turrets.crush({ x: b.x, y: b.y, w: SLAB.w, h: SLAB.h }, 40)
      }
      if (broke) io.emit('keys-break', cx, cy, false)
      io.emit('page-crack', cx, cy, false)
      s.shake = 0
      s.shakeAmp = SLAB_FALL.amp
      s.shakeAt = { x: b.x + SLAB.w / 2, y: b.y + SLAB.h / 2 }
      s.caret = 0
      s.glow = 0
      if (under) {
        io.cursor.hurt('flattened')
        io.cursor.react('flinch')
      } else {
        if (!io.cursor.inAir) io.cursor.knock(0, 0, 170)
        io.cursor.react(s.mode === 'live' && n === 0 ? 'jump' : 'flinch')
      }
      // One field: scared it is pale stone, and on the cracked page it must be the first thing found: struck with shock it keeps its white and its black outline
      act(io, s.solo ? 'shocked' : n === 2 ? 'angry' : 'scared')
    })
    if (s.solo) {
      // The one slab: its shock blows up both turrets, the near one first, and after it has lain a moment the keys that are left may be used again. It stays where it fell.
      const b = s.slabs[0]
      if (b && b.landed) {
        const near: 0 | 1 = Math.abs(turrets.at[0].x - (b.x + SLAB.w / 2)) <= Math.abs(turrets.at[1].x - (b.x + SLAB.w / 2)) ? 0 : 1
        const order: (0 | 1)[] = [near, near === 0 ? 1 : 0]
        while (s.blown < 2 && b.since >= SOLO.slab.blow[s.blown]!) {
          const i = order[s.blown++]!
          turrets.blow(i, io.emit)
          s.jolts.push([s.time, SOLO.lens.jolt.blow])
        }
        if (b.since >= SOLO.slab.lie && s.blown >= 2) {
          s.fixing = true
          enter('email')
        }
        return
      }
    }
    if (s.slabClear >= 0) {
      s.slabClear += io.dt
      if (s.slabClear < TIMES.slabLift) return
      finish(io)
      return
    }
    const sent = s.slabs.length + s.slabDue.length
    if (sent < slabCount()) {
      if (s.phaseTime >= (s.solo ? SOLO.slab.first : TIMES.slabFirst) + sent * TIMES.slabEvery) {
        const due = { t: 0, ...slabAim(io) }
        s.slabDue.push(due)
        io.emit('slab-shadow', due.x + SLAB.w / 2, due.y + SLAB.h / 2, false)
      }
      return
    }
    if (!s.solo && s.slabs.length === TIMES.slabCount && s.slabs[s.slabs.length - 1]!.t >= SLAB_LAND + TIMES.slabLie) s.slabClear = 0
  }

  const stepContinue = (io: StepIo): void => {
    if (s.pressed < 0) {
      const auto = s.mode === 'live' && resume.doneFor() + SHRED.end >= live.skipLinkAfterSeconds
      if (s.board <= 0 && ((io.pressed && inside(go, io.pointer.x, io.pointer.y)) || auto)) {
        s.pressed = 0
        io.emit('button-press', go.cx, go.cy, false)
      }
      return
    }
    s.pressed += io.dt
    if (s.pressed >= 0.3 && !io.cursor.damaged) s.done = true
  }

  const ground = (io: StepIo): number => {
    const stage = shows(2) ? resume.ground(io) : null
    if (stage !== null) return stage
    if (s.board <= 0 && (inside(go, io.cursor.x, io.cursor.y, GO_EDGE) || inside(go, io.cursor.x + BODY.x, io.cursor.y + BODY.y, GO_EDGE))) return heights.button - (s.pressed >= 0 ? TRAVEL : 0)
    if (s.board <= 0 || !onDeck(io.cursor.x, io.cursor.y)) return 0
    const key = keyAt(HOME, io.cursor.x, io.cursor.y)
    const down = key >= 0 ? s.keyDown[seats[key]!.name] : undefined
    const top = key >= 0 ? CAP_TOP - (down ? TRAVEL * Math.max(0, footing(PRESS - down)) : 0) : DECK_TOP
    return Math.max(0, top + lift(s.board))
  }

  const stateList = (): string[] => {
    const out = ['rest']
    if (!s.solo && (s.stage === 0 || shows(0))) out.push(stageState('name'))
    if (shows(1)) out.push(stageState('email'))
    if (shows(1) && s.accepted) out.push('accepted')
    if (shows(2)) out.push(...resume.states())
    if (s.board > 0) out.push('keyboard', 'note')
    else out.push('closed')
    if (s.slabs.length) out.push('slab')
    return out
  }

  return {
    id: 'step1', unit: 'step1', width: 1920, height: SCREEN_H, layout, gags, start: START, control: 'pointer',
    reset(ctx: PageContext) {
      turrets.reset()
      s = fresh(ctx.mode, ctx.seed)
      resume.reset(ctx.mode, ctx.seed)
      const a = ctx.applicant ?? { firstName: film.filmFirstName, email: film.filmEmail }
      plan = makePlan(a.firstName, a.email)
      planSolo = makePlanSolo(a.email)
      if (ctx.mode === 'film' && soloNow(true)) startSolo()
    },
    step(io: StepIo) {
      s.time = io.time
      s.phaseTime += io.dt
      s.cx = io.cursor.x
      s.cy = io.cursor.y
      s.stageTime += io.dt
      if (s.skipped && !s.cleaned) {
        s.cleaned = true
        s.pressed = 0
      }
      if (s.time < io.dt * 2) act(io, 'confident')
      if (s.mode === 'film' && !s.solo && s.time < io.dt * 1.5 && soloNow(true)) startSolo()
      if (s.mode === 'film') {
        const cues = (s.solo ? planSolo : plan).cues
        while (s.cue < cues.length && cues[s.cue]!.at <= s.time) {
          const c = cues[s.cue++]!
          if (c.act) act(io, c.act)
          if (c.react) io.cursor.react(c.react)
          if (c.hop && !io.cursor.taken) io.cursor.knock(0, 0, c.hop)
        }
      }
      if (io.pointer.key !== undefined && s.mode === 'live' && !s.skipped) {
        if (!s.realFired) {
          s.realFired = true
          io.emit('real-keyboard', DECK.x + DECK.w / 2, DECK.y + DECK.h / 2, false)
          io.cursor.react('doubleTake')
        }
        s.drum = 0.8
        if (s.phase === 'rest') openKeyboard(io)
      }
      const boardWas = s.board
      s.board = clamp(s.board + ((s.boardUp ? 1 : -1) * io.dt) / (s.boardUp ? (s.solo ? SOLO.rise.seconds : TIMES.riseSeconds) : TIMES.sinkSeconds), 0, 1)
      if (s.boardUp && !s.solo && boardWas < 1 && s.board >= 1) s.seat = 0
      if (s.boardUp && s.solo && boardWas < SEAT_AT && s.board >= SEAT_AT) {
        s.seat = 0
        s.shake = 0
        s.shakeAmp = SOLO.rise.shake
        s.shakeAt = { x: DECK.x + DECK.w / 2, y: DECK.y + DECK.h / 2 }
        io.emit('keyboard-seat', DECK.x + DECK.w / 2, DECK.y + DECK.h / 2, false)
        s.jolts.push([s.time, SOLO.lens.jolt.seat])
      }
      s.seat = Math.min(9, s.seat + io.dt)
      s.shake = Math.min(9, s.shake + io.dt)
      s.thud = Math.min(9, s.thud + io.dt)
      s.caret = Math.min(9, s.caret + io.dt)
      s.glow = Math.min(9, s.glow + io.dt)
      if (s.phase === 'rest') {
        const onField = inside(pockets[fieldOf('rest')!], io.pointer.x, io.pointer.y)
        if ((io.pressed && onField) || (s.mode === 'live' && s.phaseTime >= live.skipLinkAfterSeconds)) openKeyboard(io)
      } else if (s.phase === 'keyboard') {
        if (s.board >= 1) {
          enter(s.solo ? 'email' : 'name')
          if (s.mode === 'live') act(io, 'plain')
        }
      }
      stepKeys(io)
      stepTurrets(io)
      if (s.slabClear >= 0 && s.phase !== 'slabs') {
        s.slabClear += io.dt
        if (s.slabClear >= slabGone) {
          s.slabs = []
          s.slabDue = []
          s.slabClear = -1
        }
      }
      // One field: the slab went down with the deck; once the deck is under the page it is gone with it
      if (s.solo && s.accepted && s.board <= 0 && s.slabs.length) {
        s.slabs = []
        s.slabDue = []
      }
      for (const k of s.broken) k.t += io.dt
      for (const k of s.popped) k.t += io.dt
      for (const c of s.craters) c.t += io.dt
      if (s.phase === 'slabs') stepSlabs(io)
      else if (s.solo && s.fixing && s.slabClear < 0) for (const b of s.slabs) {
        b.t += io.dt
        b.since += io.dt
      }
      else if (s.phase === 'resume') {
        resume.step(io)
        if (resume.done()) {
          s.fields.done = s.fields.total
          stepContinue(io)
        }
      }
      io.cursor.setGround(ground(io))
    },
    save: () => JSON.parse(JSON.stringify({ ...s, turrets: turrets.s, resume: resume.save() })) as unknown,
    load(state) {
      const { turrets: t, resume: r, ...rest } = JSON.parse(JSON.stringify(state)) as State & { turrets: TurretsState; resume: unknown }
      s = rest
      turrets.load(t)
      resume.load(r)
    },
    draw(out: DrawList) {
      const over: Record<string, Partial<Shape> | null> = {}
      const carried: Record<string, Partial<Shape>> = {}
      // One field: the slab drives the deck down into its well: deep on the frame of the hit, back up with one ring, and left a little lower than it stood
      const struck = s.solo && s.slabs[0]?.landed ? s.slabs[0].since : -1
      const dip = struck < 0 ? 0 : SOLO.slab.dip.rest + (SOLO.slab.dip.deep - SOLO.slab.dip.rest) * Math.exp(-struck / SOLO.slab.dip.tau) * Math.cos(struck * SOLO.slab.dip.hz * Math.PI * 2)
      const off = lift(s.board) - (s.board > 0 ? dip : 0)
      // The scene's end: the deck goes down with all that lies on it, and what lies on the page beside it is drawn in after it
      const leaving = s.solo && s.accepted ? smooth(clamp((1 - s.board) / 0.6, 0, 1)) : 0
      // One field: where a thrown cap is and how it is turned (over its long axis, over its short axis, and round on the deck). Every fourth cap snaps in two; the others stay whole and carry their legend.
      const capAt = (k: { key: number; t: number; ux: number; uy: number; x: number; y: number }, part: number): { x: number; y: number; z: number; a: number; b: number; c: number; air: number; t: number; snapped: boolean; crushed: number } => {
        const h = (salt: number): number => hash01(k.key, part, salt)
        const up = BITS.up[0]! + (BITS.up[1]! - BITS.up[0]!) * h(81)
        const air = (2 * up) / BITS.pull
        const t = Math.min(Math.max(0, k.t - SOLO.slab.crush), air)
        if (k.ux === 0 && k.uy === 0) {
          const side = k.x < seats[k.key]!.cx ? 1 : -1
          return { x: k.x, y: k.y, z: DECK_TOP + off + 1, a: 0.1, b: -side * 0.4, c: side * 0.1, air, t, snapped: true, crushed: side }
        }
        const speed = BITS.speed[0]! + (BITS.speed[1]! - BITS.speed[0]!) * h(82)
        const fx = k.x + k.ux * speed * t
        const fy = k.y + k.uy * speed * t
        const x = fx + (clamp(fx, DECK.x + 70, DECK.x + DECK.w - 70) - fx) * leaving
        const y = fy + (clamp(fy, DECK.y + 50, DECK.y + DECK.h - 50) - fy) * leaving
        const rest = s.board > 0 && x >= DECK.x && x <= DECK.x + DECK.w && y >= DECK.y && y <= DECK.y + DECK.h ? CAP_TOP + 1 + off : 0.5
        const z = t >= air ? rest : Math.max(rest, CAP_TOP + up * t - (BITS.pull / 2) * t * t)
        return { x, y, z, a: 2 * Math.PI * (t / air), b: (h(86) - 0.5) * 2 * Math.PI * (t / air) * (t < air ? 1 : 0), c: (h(85) - 0.5) * BITS.turn * t, air, t, snapped: s.broken.indexOf(k as (typeof s.broken)[number]) % 4 === 1, crushed: 0 }
      }
      // One field: where a cap that a blast knocked off is: one low arc from its key to its place, one turn over its long axis, down face up
      const popAt = (k: (typeof s.popped)[number]): ReturnType<typeof capAt> => {
        const seat = seats[k.key]!
        const u = clamp(k.t / k.air, 0, 1)
        const fx = seat.cx + (k.to[0] - seat.cx) * u
        const fy = seat.cy + (k.to[1] - seat.cy) * u
        const x = fx + (clamp(fx, DECK.x + 70, DECK.x + DECK.w - 70) - fx) * leaving
        const y = fy + (clamp(fy, DECK.y + 50, DECK.y + DECK.h - 50) - fy) * leaving
        const rest = s.board > 0 && x >= DECK.x && x <= DECK.x + DECK.w && y >= DECK.y && y <= DECK.y + DECK.h ? CAP_TOP + 1 + off : 0.5
        const z = u >= 1 ? rest : rest * u + (DECK_TOP + off) * (1 - u) + 4 * k.high * u * (1 - u)
        return { x, y, z, a: 2 * Math.PI * u, b: (hash01(k.key, 0, 86) - 0.5) * 2 * Math.PI * u * (u < 1 ? 1 : 0), c: k.turn * u, air: k.air, t: k.t, snapped: false, crushed: 0 }
      }
      let strikeTop = CAP_TOP + off
      if (s.board > 0) {
        // One field: the floor of the well is the lift the deck stands on, so it comes up with the deck and the walls of the well shorten as it climbs; while the deck stands over the page the lift fills the hole to the page; seated, the well is as it stands
        const well = s.solo ? (off > 2 ? -1 : Math.min(WELL, off + WELL)) : WELL
        // One field: the well is open to its full size from the first step and two leaves of the page, meeting along the middle of the deck, draw back under the page; as it stood, the mouth opens from its lower edge.
        const parted = s.solo ? smooth((s.board * SOLO.rise.seconds) / SOLO.rise.open) : 1
        const h = s.solo ? DECK.h : DECK.h * smooth(s.board / 0.3)
        const mouth = DECK.y + DECK.h - h
        if (s.solo && s.boardUp) {
          // The work light of the well: on as the leaves part
          const M = SOLO.rise.lamp
          // It rides the lift `gap` px over the deck, so the deck is lit all the way up and the page round the hole takes a little of it; it burns full while the deck is deep, dims as it nears the page and is out `clear` px under its seat, so the seated deck has the page's light alone
          const lit = Math.min(1, parted * 40) * smooth(clamp((-M.clear - off) / M.fade, 0, 1))
          const at = off + M.gap
          if (lit > 0.01) out.push({ id: 'well-lamp', part: 'turrets', kind: 'disc', x: DECK.x, y: DECK.y, w: DECK.w, h: DECK.h, z0: at, z1: at, tone: 'light', v: [lit * M.power, M.reach, ...M.share, M.fill] })
        }
        if (s.solo && s.boardUp && DECK_TOP + off < -SOLO.rise.rail.under - 4) {
          // The guide rails of the lift: bright bars up the walls of the well, the deck running between them. Only what stands over the deck is seen.
          const A = SOLO.rise.rail
          const z0 = DECK_TOP + off - 2
          const z1 = -A.under
          for (let i = 1; i <= A.count; i++) out.push({ id: `rail-${i}`, part: 'turrets', kind: 'box', x: DECK.x + (DECK.w * i) / (A.count + 1) - A.wide / 2, y: DECK.y + DECK.h - A.off, w: A.wide, h: A.off, z0, z1, tone: 'raised' })
          // The lining of the well: plates of the deck's own metal on the two end walls and the far wall, so the well is a machined shaft and its two ends stand alike
          out.push({ id: 'rail-l0', part: 'turrets', kind: 'box', x: DECK.x, y: DECK.y, w: A.skin, h: DECK.h, z0, z1, tone: 'raised', v: [A.tone[0]] })
          out.push({ id: 'rail-l1', part: 'turrets', kind: 'box', x: DECK.x + DECK.w - A.skin, y: DECK.y, w: A.skin, h: DECK.h, z0, z1, tone: 'raised', v: [A.tone[1]] })
          out.push({ id: 'rail-l2', part: 'turrets', kind: 'box', x: DECK.x, y: DECK.y + DECK.h - A.skin, w: DECK.w, h: A.skin, z0, z1, tone: 'raised', v: [A.tone[2]] })
          for (const [i, side] of [[0, 0], [1, 0], [2, 1], [3, 1]] as const) out.push({ id: `rail-e${i}`, part: 'turrets', kind: 'box', x: side === 0 ? DECK.x : DECK.x + DECK.w - A.off, y: DECK.y + DECK.h * (i % 2 === 0 ? 0.34 : 0.72) - A.wide / 2, w: A.off, h: A.wide, z0, z1, tone: 'raised' })
        }
        if (s.solo && s.boardUp && parted < 1) {
          const L = SOLO.rise.leaf
          const gone = (DECK.h / 2) * parted
          for (const side of [0, 1]) out.push({ id: `leaf-${side}`, part: 'turrets', kind: 'box', x: DECK.x, y: side === 0 ? DECK.y - gone : DECK.y + DECK.h / 2 + gone, w: DECK.w, h: DECK.h / 2, z0: -L.under - L.thick, z1: -L.under, tone: 'page', v: [side === 0 ? -1 : 1, L.lip] })
        }
        // While the film's deck stands over the page it covers its hole, so the page is drawn whole under it
        if (h >= 2 && !(s.solo && off > 2)) out.push({ id: 'keyboard-well', part: 'keyboard', kind: 'well', x: DECK.x, y: mouth, w: DECK.w, h, z0: well, z1: 0, tone: 'dark' })
        const shakes = s.shakeAmp === THUD.shake ? THUD.seconds : SHAKE.seconds
        const hit = s.shake < shakes ? 1 - s.shake / shakes : 0
        // One field: on the hit the caps jump on their bed and the deck's plate stands (moved, it bares the dark of its well along its top edge)
        // (the caps answer as a ripple from the contact, counted in whole film frames from the hit so that no cap moves inside a frame)
        // (the frame of the hit is the written one: a film frame is drawn from samples of its first half, and the hit falls between them, so the caps are put on the frame's count, not on the hit's own step, and each letter is drawn once)
        const tick = s.solo ? Math.floor(s.time * 60 + 0.25 + 1e-3) - (SOLO.shots.find((h) => h.hit)?.lands ?? -99) : -1
        const rippling = s.solo && tick >= 0 && tick < SOLO.hit.ripple.swing.length + 3
        const struckSeat = rippling ? [...seats.values()].find((k) => k.name === SOLO.hit.key) : undefined
        const shake = (s.solo && s.shakeAmp === THUD.shake) || rippling ? 0 : hit * hit * SHAKE.px * s.shakeAmp * Math.cos(s.shake * 58)
        const shaken = Math.abs(shake) > 0.01
        over['keyboard-deck'] = { y: DECK.y + shake, z0: well, z1: DECK_TOP + off, ...(shaken ? { moved: true } : {}), v: [s.board, Math.max(0, off), shake] }
        for (const side of [0, 1]) over[`hatch-${side}`] = { y: hatchY[side]! + shake, z0: DECK_TOP + off, z1: DECK_TOP + 0.6 + off, ...(shaken ? { moved: true } : {}) }
        const scorches = turrets.s.scorches
        const onSite = s.mode === 'live'
        const jarred = onSite && s.shakeAmp === THUD.shake && s.thud < JAR.seconds
        const gone = new Set([...s.broken, ...s.popped].map((k) => k.key))
        seats.forEach((seat, key) => {
          if (gone.has(key)) {
            over[`key-${seat.name}`] = null
            if (seat.name !== 'space') over[`key-${seat.name}-legend`] = null
            const k = s.solo ? s.broken.find((c) => c.key === key) : undefined
            const blown = s.solo ? s.popped.find((c) => c.key === key) : undefined
            if ((k || blown) && seat.name !== 'space') {
              // One field: a thrown cap carries its legend: it rides the cap's face through every turn and is not drawn while the face is turned from the lens
              const q = k ? capAt(k, 0) : popAt(blown!)
              const face = Math.cos(q.a) * Math.cos(q.b)
              if (!q.snapped && face > 0.25) {
                const home = boxOf(layout, `key-${seat.name}`)
                const label = boxOf(layout, `key-${seat.name}-legend`)
                const high = CAP_TOP - DECK_TOP
                const dx = label.x + label.w / 2 - (home.x + home.w / 2)
                const dy = -(label.y + label.h / 2 - (home.y + home.h / 2))
                const dz = high / 2 + 0.6
                const x1 = dx * Math.cos(q.c) + dy * Math.sin(q.c)
                const y1 = -dx * Math.sin(q.c) + dy * Math.cos(q.c)
                const x2 = x1 * Math.cos(q.b) + dz * Math.sin(q.b)
                const z2 = -x1 * Math.sin(q.b) + dz * Math.cos(q.b)
                const y3 = y1 * Math.cos(q.a) - z2 * Math.sin(q.a)
                const z3 = y1 * Math.sin(q.a) + z2 * Math.cos(q.a)
                carried[`key-${seat.name}-legend`] = { x: q.x + x2 - label.w / 2, y: q.y - y3 - label.h / 2, z0: q.z + high / 2 + z3, z1: q.z + high / 2 + z3, turnX: q.a, turnY: q.b, rot: q.c, moved: true }
              }
            }
            return
          }
          let jx = 0
          let jy = 0
          if (rippling && struckSeat) {
            const R = SOLO.hit.ripple
            const rx = seat.cx - struckSeat.cx
            const ry = seat.cy - struckSeat.cy
            const rd = Math.hypot(rx, ry)
            const ring = rd < R.near ? 0 : rd < R.near * 2 ? 1 : 2
            const px = ring === 0 ? R.px[0] : ring === 1 ? R.px[1] : rd < R.far ? R.px[1] + ((2 - R.px[1]) * (rd - R.near * 2)) / (R.far - R.near * 2) : 2 * Math.exp(-(rd - R.far) / R.far)
            // (all of them on the frame of the hit, less the further out: a jolt, not a ring that travels)
            const swing = R.swing[tick] ?? 0
            // (the struck key itself does not slide: it goes down)
            if (seat !== struckSeat && rd > 1) {
              jx = (rx / rd) * px * swing
              jy = (ry / rd) * px * swing
            }
          }
          const at = { x: seat.x + jx, y: seat.y + shake + jy }
          const down = s.keyDown[seat.name]
          const far = Math.hypot(at.x + seat.w / 2 - s.shakeAt.x, at.y + seat.h / 2 - s.shakeAt.y)
          let thrown = false
          if (jarred && far < JAR.reach) {
            const push = JAR.px * (1 - far / JAR.reach) ** JAR.fall * jarOf(s.thud)
            const ux = far > 1 ? (at.x + seat.w / 2 - s.shakeAt.x) / far : -s.thudLean.x
            const uy = far > 1 ? (at.y + seat.h / 2 - s.shakeAt.y) / far : -s.thudLean.y
            at.x += ux * push
            at.y += uy * push
            thrown = Math.abs(push) > 0.01
          }
          const knocked = s.solo ? s.loose.find((k) => k.key === key) : undefined
          if (knocked) {
            at.x += knocked.push[0]
            at.y += knocked.push[1]
            thrown = true
          }
          // One field: a cap a blast knocked askew lies pushed aside in its seat, so that its dark well shows beside it
          const dent = s.solo ? s.dented.find((k) => k.key === key) : undefined
          if (dent) {
            at.x += dent.push[0]
            at.y += dent.push[1]
            thrown = true
          }
          let pin = 0
          s.slabs.forEach((b, n) => {
            if (!b.landed || !(at.x < b.x + SLAB.w && at.x + seat.w > b.x && at.y < b.y + SLAB.h && at.y + seat.h > b.y)) return
            const e = s.slabClear < 0 ? -1 : s.slabClear - n * SLAB_OUT.every
            pin = Math.max(pin, e < 0 ? 1 : spring(e, 0, SLAB_OUT.spring))
          })
          const pinned = pin !== 0
          const edge = Math.hypot(Math.max(0, Math.abs(at.x + seat.w / 2 - s.shakeAt.x) - SLAB.w / 2), Math.max(0, Math.abs(at.y + seat.h / 2 - s.shakeAt.y) - SLAB.h / 2))
          const toss = clamp((s.shake - edge / SLAB_HOP.speed) / SLAB_HOP.seconds, 0, 1)
          const kick = pinned || down ? 0 : s.shakeAmp === SLAB_FALL.amp ? (edge < SLAB_HOP.reach ? SLAB_HOP.high * Math.min(1, SLAB_HOP.wide / seat.w) * (1 - edge / SLAB_HOP.reach) ** 1.5 * 4 * toss * (1 - toss) : 0) : s.shakeAmp === THUD.shake ? (far < THUD.reach && key !== s.thudKey ? (s.solo ? SOLO.hit.hop : THUD.hop) * Math.min(1, SLAB_HOP.wide / seat.w) * (1 - far / THUD.reach) * Math.sin(Math.PI * clamp((s.shake - far / THUD.speed) / THUD.toss, 0, 1)) : 0) : far < SHAKE.reach ? SHAKE.hop * s.shakeAmp * (1 - far / SHAKE.reach) * Math.sin(Math.PI * clamp((s.shake - far / 2600) / 0.2, 0, 1)) : 0
          const wait = s.solo ? (Math.abs(seat.cx - (DECK.x + DECK.w / 2)) / (DECK.w / 2)) * SOLO.rise.wave : 0.08 * hash01(key, 4, 17)
          const rattle = down ? 0 : s.solo ? (s.seat < RATTLE.seconds + SOLO.rise.wave ? SOLO.rise.rattle * (0.55 + 0.45 * hash01(key, 2, 17)) * Math.sin(Math.PI * clamp((s.seat - wait) / RATTLE.seconds, 0, 1)) : 0) : s.seat < RATTLE.seconds ? RATTLE.px * hash01(key, 2, 17) * Math.sin(Math.PI * clamp((s.seat - wait) / (RATTLE.seconds - 0.08), 0, 1)) : 0
          const askew = s.solo ? s.loose.find((k) => k.key === key) : undefined
          const sprung = !onSite && !down && !pinned && key === s.thudKey ? spring(s.thud, THUD.held, THUD.back) : 0
          const hop = kick + rattle + THUD.pop * 4 * Math.max(0, -sprung) + (askew && !down ? askew.hop : 0)
          const wave = s.drum > 0 ? Math.max(0, Math.sin((0.8 - s.drum) * 14 - (seat.cx - DECK.x) / 160)) * TRAVEL : 0
          let heat = 0
          let tap = 0
          let charred = false
          for (const c of scorches) {
            // (a cap that jumps on the hit keeps its own burns: the jump is taken out, or a neighbour would take the struck key's burn for a frame)
            if ((c.wait ?? 0) > 0 || c.x < at.x - jx - 8 || c.x > at.x - jx + seat.w + 8 || c.y < at.y - jy - 8 || c.y > at.y - jy + seat.h + 8) continue
            if (c.hit) charred = true
            if (c.drop) continue
            heat = Math.max(heat, c.left / TURRET.scorchSeconds)
            const age = TURRET.scorchSeconds - c.left
            if (age < TAP.seconds) tap = TAP.depth * spring(age, TAP.hold, TAP.seconds)
          }
          const struck = down ? stroke(PRESS - down) : pinned ? 0 : sprung
          const held = pinned ? pin : struck !== 0 ? struck : tap
          const sunk = clamp(held, -0.25, 1)
          // One field: the key the hit fell on stays down in its bed, tipped, from the frame after the hit
          // (and a cap a blast knocked askew stays down in its bed, tipped its own way)
          const bent: { sunk: number; lean: number[] } | null = s.solo && charred && !down && tick !== 0 ? SOLO.hit : dent && !down ? dent : null
          const press = sunk * TRAVEL + wave + (askew && !down ? askew.sunk * TRAVEL : 0) + (bent ? bent.sunk * TRAVEL : 0)
          const top = CAP_TOP + off + hop - press
          if (key === s.thudKey) strikeTop = Math.max(strikeTop, top)
          const away = shaken || jx !== 0 || jy !== 0 || thrown
          const seen = top > 0 || at.y >= mouth + LEGEND_CLEAR
          const depth = clamp(press / TRAVEL, 0, 1)
          const lean = pinned ? 0 : down ? TIP.press * clamp(struck, -1, 1) : key === s.thudKey && !onSite ? TIP.rad * tipOf(s.thud) : 0
          // One field, the fix: a pressed key is seen to go down as it is on the site a visitor plays
          // One field, the seat: two neighbours of the slab on each long side are driven down into the deck and stay there, tipped
          const driven = askew && !down ? askew.sunk : bent ? bent.sunk : 0
          const sinks = onSite || (s.solo && (s.fixing || driven > 0))
          const sink = sinks && down && !pinned ? clamp(struck, -1, 1) : driven
          const tipX = lean * (down ? 0 : s.thudLean.x) * Math.min(1, SLAB_HOP.wide / seat.w) + (askew && !down ? askew.lean[1] * Math.min(1, SLAB_HOP.wide / seat.w) : bent ? bent.lean[1] : 0)
          const tipY = lean * (down ? 1 : s.thudLean.y) + (askew && !down ? askew.lean[0] : bent ? bent.lean[0] : 0)
          over[`key-${seat.name}`] = { x: at.x, y: at.y, z0: DECK_TOP + off + hop, z1: top, mechanism: top >= heights.machineMinTop, moved: away, ...(down ? { tone: 'pocket' as const } : {}), v: [depth, hop, 0, heat, tipY, tipX, ...(sinks ? [sink] : []), ...(dent && sinks ? [1] : [])] }
          const legend = boxOf(layout, `key-${seat.name}`)
          const label = seat.name === 'space' ? null : boxOf(layout, `key-${seat.name}-legend`)
          if (label) over[`key-${seat.name}-legend`] = !seen ? null : { x: label.x + (at.x - legend.x) - TIP.lever * tipX + SINK.x * sink, y: label.y + (at.y - legend.y) - TIP.lever * tipY + SINK.y * sink, z0: top, z1: top, moved: away }
        })
      }
      const per = stepHz / SLAB_FALL.fps
      const late = ((Math.round(((s.time * SLAB_FALL.fps) % 1) * per) + 1) % per) / stepHz
      const slabAt = (b: { t: number; x: number; y: number; base: number; landed?: boolean }, n: number): { x: number; y: number; z: number } => {
        const land = landAt()
        const u = clamp((b.t - (b.t < land ? late : 0) - land + SLAB_FALL.seconds) / SLAB_FALL.seconds, 0, 1)
        // One field: the slab is dropped, not lowered: it gathers speed all the way and is fastest as it lands
        // On its last frame in the air its lower face meets the caps; on the next it has crushed them and is in its seat.
        const meet = 1 - 1.5 / (SLAB_FALL.seconds * SLAB_FALL.fps)
        const fall = s.solo ? (b.landed ? 0 : CAP_TOP - DECK_TOP - SLAB_SUNK + SOLO.slab.high * (1 - Math.min(1, u / meet) ** SOLO.slab.power)) : SLAB_FALL.high * (1 - u) * (1 + (1 - SLAB_FALL.thrown) * u)
        const e = s.slabClear < 0 ? 0 : Math.max(0, s.slabClear - n * SLAB_OUT.every)
        const pop = SLAB_OUT.up * (1 - (1 - Math.min(1, e / SLAB_OUT.pop)) ** 2)
        const fly = (e <= SLAB_OUT.wait ? 0 : SLAB_OUT.far * ((e - SLAB_OUT.wait) / SLAB_OUT.fly) ** 2) - SLAB_OUT.pull * smooth(clamp(e / SLAB_OUT.pop, 0, 1))
        const z = b.base - TRAVEL + fall + pop + (s.solo ? Math.min(0, off) : 0)
        const lean = (SLAB_FALL.sight * fall) / homeDistance()
        return { x: b.x + (b.x + SLAB.w / 2 < 960 ? -fly : fly) - (b.x + SLAB.w / 2 - 960) * lean, y: b.y - (b.y + SLAB.h / 2 - SCREEN_H / 2) * lean, z }
      }
      const slabV = (b: { landed: boolean; since: number }): number[] => [b.since, b.landed ? Math.max(0, 1 - b.since / SHAKE.seconds) : 0]
      const first = s.slabs[0]
      if (first) {
        const p = slabAt(first, 0)
        // One field: it lands a little askew, and its words with it
        const askew = s.solo ? { rot: SOLO.slab.askew } : {}
        over['email-slab'] = { x: p.x, y: p.y, z0: p.z, z1: p.z + heights.slab, moved: true, v: slabV(first), ...askew }
        over['email-slab-label'] = { x: slabLabel.x + (p.x - slabHome.x), y: slabLabel.y + (p.y - slabHome.y), z0: p.z + heights.slab, z1: p.z + heights.slab, moved: true, ...askew }
      }
      for (const f of FIELDS) over[`${f}-value`] = { z0: 0.1, z1: 0.1 }
      if (shows(2)) resume.pose(over, layout)
      if (resume.received()) {
        const top = heights.button - (s.pressed >= 0 ? TRAVEL : 0)
        over['continue-cap'] = { tone: 'accent', z1: top }
        over['continue-label'] = { tone: 'inkLight', z0: top, z1: top }
      }
      drawLayout(out, layout, { states: stateList(), over, runtime: { 'step1.name': s.values.name, 'step1.email': s.values.email } })
      if (s.slabs.length > 1) {
        const body = out.find((x) => x.id === 'email-slab')
        const face = out.find((x) => x.id === 'email-slab-label')
        const first = s.slabs[0]!
        const home = slabAt(first, 0)
        s.slabs.forEach((b, n) => {
          if (n === 0 || !body || !face) return
          const p = slabAt(b, n)
          out.push({ ...body, id: `email-slab-${n}`, x: p.x, y: p.y, z0: p.z, z1: p.z + heights.slab, v: slabV(b) })
          out.push({ ...face, id: `email-slab-${n}-label`, x: face.x + (p.x - home.x), y: face.y + (p.y - home.y), z0: p.z + heights.slab, z1: p.z + heights.slab })
        })
      }
      const onBoard = (x: number, y: number): boolean => s.board > 0 && x >= DECK.x && x <= DECK.x + DECK.w && y >= DECK.y && y <= DECK.y + DECK.h
      s.slabDue.forEach((d, n) => {
        const u = smooth(clamp(d.t / (landAt() - SLAB_FALL.seconds), 0, 1))
        const k = SLAB_SHADOW.from + (SLAB_SHADOW.to - SLAB_SHADOW.from) * u
        out.push({ id: `slab-shadow-${s.slabs.length + n}`, part: 'slabs', kind: 'box', x: d.x + (SLAB.w * (1 - k)) / 2, y: d.y + (SLAB.h * (1 - k)) / 2, w: SLAB.w * k, h: SLAB.h * k, z0: CAP_TOP + 1.2 + off, z1: CAP_TOP + 1.2 + off, r: 10, tone: 'dark', v: [SLAB_SHADOW.dark * (0.35 + 0.65 * u)] })
      })
      s.slabs.forEach((b, n) => {
        if (b.landed) return
        const k = SLAB_SHADOW.to
        out.push({ id: `slab-shadow-${n}`, part: 'slabs', kind: 'box', x: b.x + (SLAB.w * (1 - k)) / 2, y: b.y + (SLAB.h * (1 - k)) / 2, w: SLAB.w * k, h: SLAB.h * k, z0: CAP_TOP + 1.2 + off, z1: CAP_TOP + 1.2 + off, r: 10, tone: 'dark', v: [SLAB_SHADOW.dark + (1 - SLAB_SHADOW.dark) * 0.5 * clamp((b.t - landAt() + SLAB_FALL.seconds) / SLAB_FALL.seconds, 0, 1)] })
      })
      if (shows(1) || (s.solo && s.board > 0)) s.craters.forEach((c, n) => {
        const gap = s.solo ? SOLO.slab.gap : 3
        if (s.board > 0) out.push({ id: `slab-crater-${n}`, part: 'slabs', kind: 'box', x: c.x - gap, y: c.y - gap, w: SLAB.w + 2 * gap, h: SLAB.h + 2 * gap, z0: DECK_TOP + 0.7 + off, z1: DECK_TOP + 0.7 + off, r: 12, tone: 'dark', v: [1] })
        const cx = c.x + SLAB.w / 2
        const cy = c.y + SLAB.h / 2
        if (s.solo) {
          // One field: the slab drives the deck into the page, so the ground cracks from the deck's rim outward and no crack is drawn across a key that still stands.
          const C = CRACKS_SOLO
          // Where the arrow lies after its leap clear of the slab, with 20 px and more round it
          const restClear = { x: ONE.clear.x - 40, y: ONE.clear.y - 40, w: 136, h: 150 }
          // The floor breaks into plates (the critic's ruling on E3d): beside the deck's rim large pieces of the page are lifted or sunk a few px, each with an edge that is lit and one that is shaded. The break between them is a thin dark line that changes its width and steps aside along its way and is wide at two places only; chips of the page lie along it. From the plates' far corners thin cracks run on and end in a hair.
          const P = PLATES
          const mains: { x: number; y: number }[] = []
          C.main.forEach((deg, i) => {
            const a = ((deg + (hash01(i, n, 77) - 0.5) * 12) * Math.PI) / 180
            const tx = Math.cos(a) > 0 ? (DECK.x + DECK.w - cx) / Math.cos(a) : (DECK.x - cx) / Math.cos(a)
            const ty = Math.sin(a) > 0 ? (DECK.y + DECK.h - cy) / Math.sin(a) : (DECK.y - cy) / Math.sin(a)
            const reach = Math.min(Math.abs(tx), Math.abs(ty))
            mains.push({ x: cx + Math.cos(a) * reach, y: cy + Math.sin(a) * reach })
            // The split in the deck's frame: from the edge of the keys to the rim, where a break of the page starts
            const rim = Math.abs(ty) < Math.abs(tx) ? C.rim[0]! : C.rim[1]!
            const grown = clamp(c.t / (C.grow * 0.5), 0, 1)
            const fx = cx + Math.cos(a) * (reach - rim)
            const fy = cy + Math.sin(a) * (reach - rim)
            if (grown > 0 && !wordsClear.some((b) => inside(b, fx, fy, 4))) out.push({ id: `slab-crack-${n}-m${i}-f`, part: 'slabs', kind: 'box', x: fx + (Math.cos(a) * rim * grown) / 2 - (rim * grown) / 2 - 1, y: fy + (Math.sin(a) * rim * grown) / 2 - P.split / 2, w: rim * grown + 2, h: P.split, z0: CAP_TOP + 0.8 + off, z1: CAP_TOP + 0.8 + off, rot: a, tone: 'dark', v: [1, P.split * 0.7, P.split] })
          })
          const still = 1 - leaving
          // A piece of a break from one point to the next, `from` px wide at its start and `to` at its end, grown `grown` of its way
          const piece = (id: string, ax: number, ay: number, bx: number, by: number, from: number, to: number, grown: number): void => {
            if (grown <= 0 || still < 0.03) return
            const ex = ax + (bx - ax) * grown
            const ey = ay + (by - ay) * grown
            const long = Math.hypot(ex - ax, ey - ay)
            const a = Math.atan2(ey - ay, ex - ax)
            const end = from + (to - from) * grown
            out.push({ id, part: 'slabs', kind: 'box', x: (ax + ex) / 2 - long / 2 - 1, y: (ay + ey) / 2 - (from * still) / 2, w: long + 2, h: from * still, z0: 0.4, z1: 0.4, rot: a, tone: 'dark', v: [1, from * still, end * still] })
          }
          const onRim = (x: number, y: number): boolean => (Math.abs(y - DECK.y) < 0.5 && x >= DECK.x && x <= DECK.x + DECK.w) || (Math.abs(x - DECK.x) < 0.5 && y >= DECK.y) || (Math.abs(x - DECK.x - DECK.w) < 0.5 && y >= DECK.y)
          // A corner's own width, the same for every break that meets there
          const wideAt = (x: number, y: number): number => (P.wideAt.some(([wx, wy]) => Math.hypot(wx! - x, wy! - y) < 2) ? P.wide : P.line[0]! + (P.line[1]! - P.line[0]!) * hash01(Math.round(x), Math.round(y), 171))
          // A long side steps aside once on its way: the same point whichever plate asks
          const step = (ax: number, ay: number, bx: number, by: number): [number, number] | null => {
            const swap = ax > bx || (ax === bx && ay > by)
            const [px, py, qx, qy] = swap ? [bx, by, ax, ay] : [ax, ay, bx, by]
            const long = Math.hypot(qx - px, qy - py)
            if (long < P.stepOver) return null
            const k = Math.round(px + qx) * 3 + Math.round(py + qy)
            const t = 0.36 + 0.28 * hash01(k, n, 172)
            const off2 = (hash01(k, n, 173) < 0.5 ? -1 : 1) * (P.step[0]! + (P.step[1]! - P.step[0]!) * hash01(k, n, 174))
            return [px + (qx - px) * t - ((qy - py) / long) * off2, py + (qy - py) * t + ((qx - px) / long) * off2]
          }
          const drawn = new Set<string>()
          const far = (x: number, y: number): number => Math.min(Math.abs(y - DECK.y) + Math.max(0, DECK.x - x, x - DECK.x - DECK.w), y > DECK.y ? Math.max(0, DECK.x - x, x - DECK.x - DECK.w) : Infinity)
          let chips = 0
          P.plates.forEach((plate, pi) => {
            const base = plate.points.map(([x, y]) => [x!, y!] as [number, number])
            const corners: [number, number][] = []
            const rimSide: boolean[] = []
            base.forEach((a, k) => {
              const b = base[(k + 1) % base.length]!
              const rim = onRim(a[0], a[1]) && onRim(b[0], b[1])
              corners.push(a)
              rimSide.push(rim)
              const s2 = rim ? null : step(a[0], a[1], b[0], b[1])
              if (s2) {
                corners.push(s2)
                rimSide.push(false)
              }
            })
            if (corners.some(([x, y]) => wordsClear.some((b) => inside(b, x, y, 6)) || inside(restClear, x, y))) return
            const up = clamp((c.t - C.grow * 2) / 0.05, 0, 1) * still
            const xs = corners.map((q) => q[0])
            const ys = corners.map((q) => q[1])
            const bx0 = Math.min(...xs)
            const by0 = Math.min(...ys)
            const bw = Math.max(...xs) - bx0
            const bh = Math.max(...ys) - by0
            const mx = bx0 + bw / 2
            const my = by0 + bh / 2
            if (up > 0) out.push({ id: `slab-plate-${n}-${pi}`, part: 'slabs', kind: 'box', x: bx0, y: by0, w: bw, h: bh, z0: 0.42, z1: 0.42, tone: 'raised', v: [plate.lift * up, plate.lift, rimSide.reduce((sum, r, k) => sum + (r ? 2 ** k : 0), 0), ...corners.flatMap(([x, y]) => [x - mx, y - my])] })
            corners.forEach((a, k) => {
              if (rimSide[k]) return
              const b = corners[(k + 1) % corners.length]!
              // From its end nearer the deck outward
              const [from, to] = far(a[0], a[1]) <= far(b[0], b[1]) ? [a, b] : [b, a]
              const key = `${Math.round(from[0])},${Math.round(from[1])},${Math.round(to[0])},${Math.round(to[1])}`
              if (drawn.has(key)) return
              drawn.add(key)
              const late = 1 + far(from[0], from[1]) / P.pace
              const grown = clamp((c.t - late * C.grow * 0.5) / C.grow, 0, 1)
              piece(`slab-crack-${n}-p${pi}-${k}`, from[0], from[1], to[0], to[1], wideAt(from[0], from[1]), wideAt(to[0], to[1]), grown)
              // A chip of the page lies on the break here and there
              const h3 = (salt: number): number => hash01(pi * 31 + k, n, salt)
              const chipHere = h3(175) < P.chips && chips < P.most
              if (chipHere) chips++
              if (grown >= 1 && chipHere) {
                const t = 0.25 + 0.5 * h3(176)
                const size = P.chip[0]! + (P.chip[1]! - P.chip[0]!) * h3(177) ** 1.6
                const cx2 = from[0] + (to[0] - from[0]) * t + (h3(178) - 0.5) * 7
                const cy2 = from[1] + (to[1] - from[1]) * t + (h3(179) - 0.5) * 7
                const turn = h3(180) * Math.PI * 2
                const sides = h3(181) < 0.45 ? 3 : 4
                const pts: number[] = []
                for (let q = 0; q < sides; q++) {
                  const r = size * (0.55 + 0.45 * hash01(pi * 31 + k, q, 182))
                  pts.push(Math.cos(turn + (q / sides) * Math.PI * 2) * r, Math.sin(turn + (q / sides) * Math.PI * 2) * r * 0.75)
                }
                if (!wordsClear.some((bb) => inside(bb, cx2, cy2, size)) && !inside(restClear, cx2, cy2, size)) {
                  out.push({ id: `slab-plate-${n}-c${pi}-${k}`, part: 'slabs', kind: 'box', x: cx2 - size, y: cy2 - size, w: size * 2, h: size * 2, z0: 0.46, z1: 0.46, tone: 'raised', v: [P.chipLift * still, P.chipLift, 0, ...pts] })
                }
              }
            })
          })
          // The thin cracks that run on from the plates' far corners: each tapers to a hair and is broken once, at its longest part, by a gap with a chip of the page beside it
          P.runs.forEach((run, ri) => {
            let wide = P.run
            const longs = run.slice(1).map((b, j) => Math.hypot(b[0]! - run[j]![0]!, b[1]! - run[j]![1]!))
            const longest = longs.indexOf(Math.max(...longs))
            for (let j = 0; j + 1 < run.length; j++) {
              const [ax, ay] = run[j]!
              const [bx, by] = run[j + 1]!
              const next = j + 2 === run.length ? P.hair : Math.max(P.hair, wide * (0.45 + 0.35 * hash01(ri * 13 + j, n, 183)))
              const late = 2 + far(ax!, ay!) / P.pace + j
              if (wordsClear.some((b) => inside(b, bx!, by!, 4) || inside(b, (ax! + bx!) / 2, (ay! + by!) / 2, 4)) || [0, 0.5, 1].some((f) => inside(restClear, ax! + (bx! - ax!) * f, ay! + (by! - ay!) * f))) break
              const grown = clamp((c.t - late * C.grow * 0.5) / C.grow, 0, 1)
              if (j === longest && longs[j]! > P.gap * 4) {
                const t0 = 0.4 + 0.2 * hash01(ri, n, 184)
                const t1 = t0 + P.gap / longs[j]!
                const mid = wide + (next - wide) * t0
                piece(`slab-crack-${n}-r${ri}-${j}`, ax!, ay!, ax! + (bx! - ax!) * t0, ay! + (by! - ay!) * t0, wide, mid * 0.5, Math.min(1, grown / t0))
                piece(`slab-crack-${n}-r${ri}-${j}b`, ax! + (bx! - ax!) * t1, ay! + (by! - ay!) * t1, bx!, by!, mid, next, clamp((grown - t1) / (1 - t1), 0, 1))
                if (grown >= 1) {
                  const size = P.chip[0]! + (P.chip[1]! - P.chip[0]!) * hash01(ri, n, 185)
                  const side = hash01(ri, n, 186) < 0.5 ? -1 : 1
                  const cx2 = ax! + (bx! - ax!) * (t0 + t1) / 2 - ((by! - ay!) / longs[j]!) * side * (size * 0.6 + 2)
                  const cy2 = ay! + (by! - ay!) * (t0 + t1) / 2 + ((bx! - ax!) / longs[j]!) * side * (size * 0.6 + 2)
                  const turn = hash01(ri, n, 187) * Math.PI * 2
                  const pts: number[] = []
                  for (let q = 0; q < 3; q++) {
                    const r = size * (0.55 + 0.45 * hash01(ri, q, 188))
                    pts.push(Math.cos(turn + (q / 3) * Math.PI * 2) * r, Math.sin(turn + (q / 3) * Math.PI * 2) * r * 0.75)
                  }
                  if (!wordsClear.some((bb) => inside(bb, cx2, cy2, size)) && !inside(restClear, cx2, cy2, size)) out.push({ id: `slab-plate-${n}-cr${ri}`, part: 'slabs', kind: 'box', x: cx2 - size, y: cy2 - size, w: size * 2, h: size * 2, z0: 0.46, z1: 0.46, tone: 'raised', v: [P.chipLift * still, P.chipLift, 0, ...pts] })
                }
              } else piece(`slab-crack-${n}-r${ri}-${j}`, ax!, ay!, bx!, by!, wide, next, grown)
              wide = next
            }
          })
          // The seat is torn, not cut: bites out of the deck all round its edge, a dent line in the deck beside its long side, and the caps that stand next to it cracked
          const S = SEAT
          const gap0 = SOLO.slab.gap
          const box = { x: c.x - gap0, y: c.y - gap0, w: SLAB.w + 2 * gap0, h: SLAB.h + 2 * gap0 }
          const deckZ = DECK_TOP + 0.9 + off
          // The dent line: the deck is bent along the slab's lower side
          let dx = box.x - 26
          let dy = box.y + box.h + S.dent
          for (let j = 0; j < S.dentParts && c.t > 0; j++) {
            const a = (hash01(j, n, 146) - 0.5) * 0.24
            const long = (box.w + 52) / S.dentParts
            out.push({ id: `slab-crack-${n}-d${j}`, part: 'slabs', kind: 'box', x: dx + (Math.cos(a) * long) / 2 - long / 2 - 1, y: dy + (Math.sin(a) * long) / 2 - 2.5, w: long + 2, h: 5, z0: deckZ, z1: deckZ, rot: a, tone: 'dark', v: [1, j === 0 ? 1.5 : 4, j === S.dentParts - 1 ? 1.5 : 4] })
            dx += Math.cos(a) * long
            dy += Math.sin(a) * long
          }
          // Cracked caps: a crack runs into each from the side that faces the slab
          S.cracked.forEach((name, i) => {
            const key = seats.findIndex((q) => q.name === name)
            const seat = seats[key]
            const loose = s.loose.find((k) => k.key === key)
            if (!seat || !loose || c.t <= 0.017) return
            const g = (salt: number): number => hash01(i, n, salt)
            const below = seat.cy > cy
            const sx = seat.cx + loose.push[0] + (g(151) - 0.5) * seat.w * 0.5
            const sy = seat.cy + loose.push[1] + (below ? -1 : 1) * (seat.h / 2 - 2)
            let x = sx
            let y = sy
            let a = (below ? 1 : -1) * (Math.PI / 2) + (g(152) - 0.5) * 0.9
            const z = CAP_TOP + off + loose.hop + 3.5 - loose.sunk * TRAVEL
            const ox = loose.push[0] + SINK.x * loose.sunk
            const oy = loose.push[1] + SINK.y * loose.sunk
            x += SINK.x * loose.sunk
            y += SINK.y * loose.sunk
            if (S.corner.includes(name)) {
              // A corner gone: the corner that faces the slab's middle is broken off, and the dark under the cap is seen there
              const leg = S.leg[0]! + (S.leg[1]! - S.leg[0]!) * g(155)
              const sideX = seat.cx < cx ? 1 : -1
              const sideY = below ? -1 : 1
              const kx = seat.cx + ox + (sideX * seat.w) / 2
              const ky = seat.cy + oy + (sideY * seat.h) / 2
              const hx = kx - (sideX * leg) / 2
              const hy = ky - (sideY * leg) / 2
              const long = leg / Math.SQRT2
              const wide = leg * Math.SQRT2
              const turn = Math.atan2(ky - hy, kx - hx)
              out.push({ id: `slab-crack-${n}-k${i}-c`, part: 'slabs', kind: 'box', x: (hx + kx) / 2 - long / 2 - 1, y: (hy + ky) / 2 - wide / 2, w: long + 2, h: wide, z0: z, z1: z, rot: turn, tone: 'dark', v: [1, wide, 0.8] })
              return
            }
            const split = S.split.includes(name)
            if (split) {
              x = seat.cx + ox + (g(151) - 0.5) * 16
              a = (below ? 1 : -1) * (Math.PI / 2) + (g(152) - 0.5) * 0.5
            }
            for (let j = 0; j < (split ? 6 : 3); j++) {
              let long = seat.h * (0.3 + 0.16 * hash01(i + 9 * j, n, 153))
              // The break stops at its own cap's edge
              // (a split runs right out of the cap's far side)
              const mx2 = split ? -1 : 7
              const my2 = split ? -1 : 5
              const room = Math.min(Math.cos(a) > 0 ? (seat.cx + ox + seat.w / 2 - mx2 - x) / Math.cos(a) : Math.cos(a) < 0 ? (seat.cx + ox - seat.w / 2 + mx2 - x) / Math.cos(a) : Infinity, Math.sin(a) > 0 ? (seat.cy + oy + seat.h / 2 - my2 - y) / Math.sin(a) : Math.sin(a) < 0 ? (seat.cy + oy - seat.h / 2 + my2 - y) / Math.sin(a) : Infinity)
              const last = room <= long
              long = Math.max(0, Math.min(long, room))
              if (long < 3) break
              const w0 = split ? [7, 5.5, 6.5, 5, 6, 5][j]! : [7, 5, 3][j]!
              const w1 = split ? (last ? 4.5 : [5.5, 6.5, 5, 6, 5, 4.5][j]!) : last ? 0.8 : [5, 3, 0.8][j]!
              out.push({ id: `slab-crack-${n}-k${i}-${j}`, part: 'slabs', kind: 'box', x: x + (Math.cos(a) * long) / 2 - long / 2 - 1, y: y + (Math.sin(a) * long) / 2 - w0 / 2, w: long + 2, h: w0, z0: z, z1: z, rot: a, tone: 'dark', v: [1, w0, w1] })
              x += Math.cos(a) * long
              y += Math.sin(a) * long
              a = split ? (below ? 1 : -1) * (Math.PI / 2) + (hash01(i + 9 * j, n, 154) - 0.5) * 0.9 : a + (hash01(i + 9 * j, n, 154) - 0.5) * 1.3
              if (last) break
            }
          })
          // The pit's edge is uneven: along each side the dark gap is wider here and narrower there, in runs of unlike length
          if (c.t > 0.017) {
            const sides: [number, number, number, number, number][] = [[box.x, box.y, 1, 0, box.w], [box.x + box.w, box.y + box.h, -1, 0, box.w], [box.x + box.w, box.y, 0, 1, box.h], [box.x, box.y + box.h, 0, -1, box.h]]
            sides.forEach(([x0, y0, ux2, uy2, whole], q) => {
              let done = 0
              let wide = S.edge[0]! + (S.edge[1]! - S.edge[0]!) * hash01(q, n, 156) ** 1.5
              for (let j = 0; done < whole - 1; j++) {
                const long = Math.min(whole - done, S.run[0]! + (S.run[1]! - S.run[0]!) * hash01(q * 17 + j, n, 157))
                const next = S.edge[0]! + (S.edge[1]! - S.edge[0]!) * hash01(q * 17 + j, n, 158) ** 1.5
                const ax2 = x0 + ux2 * done
                const ay2 = y0 + uy2 * done
                out.push({ id: `slab-crack-${n}-e${q}-${j}`, part: 'slabs', kind: 'box', x: ax2 + (ux2 * long) / 2 - long / 2 - 1, y: ay2 + (uy2 * long) / 2 - wide / 2, w: long + 2, h: wide, z0: deckZ, z1: deckZ, rot: Math.atan2(uy2, ux2), tone: 'dark', v: [1, wide, next, 1] })
                done += long
                wide = next
              }
            })
          }
          // Crushed pieces of the caps lie wedged at the slab's long edges: eleven, of three sizes, of the caps' own stuff; some lie flat, some are caught under the slab's edge. The rest of the rim is the dark gap.
          S.pieces.forEach(([along, side, size, flat, under], j) => {
            if (c.t <= 0.017) return
            const g = (salt: number): number => hash01(j, n, salt)
            const px = c.x + SLAB.w * along
            const py = under ? (side > 0 ? c.y + SLAB.h - size * 0.15 : c.y + size * 0.15) : side > 0 ? c.y + SLAB.h + 5 + size * 0.2 : c.y - 4 - size * 0.2
            const z = under ? DECK_TOP + off - 12 : flat ? DECK_TOP + off + 2 : DECK_TOP + off + 6 + size * 0.3
            // (each is a broken end of a cap: its outer edge whole, its break ragged)
            out.push({ id: `slab-bit-${900 + j}-1`, part: 'slabs', kind: 'box', x: px - size, y: py - size * 0.7, w: size * 2, h: size * 1.4, z0: z, z1: z + CAP_TOP - DECK_TOP, r: 6, tone: 'raised', v: [flat ? side * 0.06 : side * (0.35 + 0.3 * g(171)), flat ? 0 : (g(172) - 0.5) * 0.5, 10 + (j % 2), g(173) * Math.PI * 2] })
          })
          return
        }
        const CRACKS = CRACKS_WAS
        for (let i = 0; i < CRACKS.count; i++) {
          let a = ((i + hash01(i, n, 71)) / CRACKS.count) * Math.PI * 2
          const reach = Math.min(Math.abs(SLAB.w / 2 / Math.cos(a)), Math.abs(SLAB.h / 2 / Math.sin(a)))
          let x = cx + Math.cos(a) * reach
          let y = cy + Math.sin(a) * reach
          for (let j = 0; j < CRACKS.parts; j++) {
            const grown = clamp((c.t - j * CRACKS.grow * 0.5) / CRACKS.grow, 0, 1)
            if (grown <= 0) break
            a += (hash01(i * 7 + j, n, 72) - 0.5) * 2 * CRACKS.bend
            const long = (CRACKS.long[0]! + (CRACKS.long[1]! - CRACKS.long[0]!) * hash01(i * 7 + j, n, 73)) * grown
            const wide = CRACKS.wide[0]! + (CRACKS.wide[1]! - CRACKS.wide[0]!) * (j / (CRACKS.parts - 1))
            const mx = x + (Math.cos(a) * long) / 2
            const my = y + (Math.sin(a) * long) / 2
            const on = onBoard(mx, my)
            const inDeck = mx >= DECK.x && mx <= DECK.x + DECK.w && my >= DECK.y && my <= DECK.y + DECK.h
            const z = on ? CAP_TOP + 0.8 + off : 0.4
            if (on || !inDeck) out.push({ id: `slab-crack-${n}-${i}-${j}`, part: 'slabs', kind: 'box', x: mx - long / 2 - 1, y: my - wide / 2, w: long + 2, h: wide, z0: z, z1: z, rot: a, tone: 'dark', v: [1] })
            x += Math.cos(a) * long
            y += Math.sin(a) * long
          }
        }
      })
      if (s.solo && s.board > 0) {
        for (const k of s.popped) {
          // The key it left: the dark well and the stem. The cap: whole, turning, with its legend.
          const seat = seats[k.key]!
          const q = popAt(k)
          const bed = DECK_TOP + off
          const W = SOLO.wells
          const inset = k.well === 'torn' ? W.torn.inset : k.well === 'bare' ? W.bare.inset : 7
          const wx = seat.x + inset
          const wy = seat.y + inset
          const ww = seat.w - 2 * inset
          const wh = seat.h - 2 * inset
          out.push({ id: `slab-crack-pop${k.key}-well`, part: 'slabs', kind: 'box', x: wx, y: wy, w: ww, h: wh, z0: bed + 0.5, z1: bed + 0.5, tone: 'dark', v: k.well === 'bare' ? [1, W.bare.dark] : [1] })
          if (k.well === 'bare') {
            // A shallow well is a recess, not a grey box: its upper and left walls stand in their own shade, its lower and right walls are lit, its upper edge is a thin pale rim, and the stem throws its shade down and to the right
            const [wall, dark, cast] = W.bare.shade
            const rim = W.bare.rim
            out.push({ id: `slab-crack-pop${k.key}-s0`, part: 'slabs', kind: 'box', x: wx, y: wy, w: ww, h: wall, z0: bed + 0.56, z1: bed + 0.56, tone: 'dark', v: [1, dark] })
            out.push({ id: `slab-crack-pop${k.key}-s1`, part: 'slabs', kind: 'box', x: wx + wall / 2 - (wh - wall) / 2, y: wy + wall + (wh - wall) / 2 - wall / 2, w: wh - wall, h: wall, z0: bed + 0.56, z1: bed + 0.56, rot: Math.PI / 2, tone: 'dark', v: [1, dark] })
            out.push({ id: `slab-crack-pop${k.key}-s2`, part: 'slabs', kind: 'box', x: seat.cx - W.bare.stem / 2 + cast, y: seat.cy + W.bare.stem / 2, w: W.bare.stem, h: cast, z0: bed + 0.56, z1: bed + 0.56, tone: 'dark', v: [1, dark] })
            out.push({ id: `slab-crack-pop${k.key}-s3`, part: 'slabs', kind: 'box', x: seat.cx + W.bare.stem / 2 + cast / 2 - (W.bare.stem - cast) / 2, y: seat.cy - W.bare.stem / 2 + cast + (W.bare.stem - cast) / 2 - cast / 2, w: W.bare.stem - cast, h: cast, z0: bed + 0.56, z1: bed + 0.56, rot: Math.PI / 2, tone: 'dark', v: [1, dark] })
            out.push({ id: `slab-bit-pop${k.key}-rim0`, part: 'slabs', kind: 'box', x: wx - rim, y: wy - rim, w: ww + 2 * rim, h: rim, z0: bed - 1.6, z1: bed + 0.4, tone: 'raised', v: [0, 0, WELL_BITS.rim, 0] })
            out.push({ id: `slab-bit-pop${k.key}-rim1`, part: 'slabs', kind: 'box', x: wx, y: wy + wh - rim, w: ww, h: rim, z0: bed - 1.6, z1: bed + 0.4, tone: 'raised', v: [0, 0, WELL_BITS.rim, 0] })
            out.push({ id: `slab-bit-pop${k.key}-rim2`, part: 'slabs', kind: 'box', x: wx + ww - rim, y: wy + wall, w: rim, h: wh - wall - rim, z0: bed - 1.6, z1: bed + 0.4, tone: 'raised', v: [0, 0, WELL_BITS.rim, 0] })
          }
          if (k.well === 'torn') {
            const T = W.torn
            const torn = (id: string, sx: number, sy: number, a: number, long: number, from: number, to: number): void => {
              out.push({ id, part: 'slabs', kind: 'box', x: sx + (Math.cos(a) * long) / 2 - long / 2, y: sy + (Math.sin(a) * long) / 2 - from / 2, w: long, h: from, z0: bed + 0.55, z1: bed + 0.55, rot: a, tone: 'dark', v: [1, from, to] })
            }
            // The well's edge is torn, not cut: a few bites out of the deck's metal, unlike in size, each ragged with two or three points
            T.bites.forEach(([side, at, long, root, lean, points], j) => {
              const out0 = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][side]!
              const along = side === 0 || side === 2 ? [1, 0] : [0, 1]
              const bx = side === 0 || side === 2 ? wx + at * ww : side === 1 ? wx + ww : wx
              const by = side === 1 || side === 3 ? wy + at * wh : side === 2 ? wy + wh : wy
              for (let p = 0; p < points; p++) {
                const part = root / points
                const off = (p + 0.5 - points / 2) * part
                const a = out0 + lean + (hash01(k.key * 8 + j, p, 152) - 0.5) * 0.9
                const far = long * (0.5 + 0.5 * hash01(k.key * 8 + j, p, 151))
                torn(`slab-crack-pop${k.key}-b${j}-${p}`, bx + along[0]! * off - Math.cos(out0) * 2, by + along[1]! * off - Math.sin(out0) * 2, a, far + 2, part * 1.25, 1.2)
              }
            })
            // One long tear from the well to the deck's upper edge; its lower side stands raised and pale
            let tx = wx + T.tear.at * ww
            let ty = wy + 1
            T.tear.parts.forEach(([a, long, from, to], j) => {
              torn(`slab-crack-pop${k.key}-t${j}`, tx, ty, a, long, from, to)
              if (j > 0) {
                const mx = tx + (Math.cos(a) * long) / 2 - Math.sin(a) * (from / 2 + T.tear.rim / 2)
                const my = ty + (Math.sin(a) * long) / 2 + Math.cos(a) * (from / 2 + T.tear.rim / 2)
                out.push({ id: `slab-bit-pop${k.key}-rim${j}`, part: 'slabs', kind: 'box', x: mx - (long * 0.8) / 2, y: my - T.tear.rim / 2, w: long * 0.8, h: T.tear.rim, z0: bed - 0.8, z1: bed + 1.2, tone: 'raised', v: [0, 0, WELL_BITS.rim, -a] })
              }
              tx += Math.cos(a) * long
              ty += Math.sin(a) * long
            })
            // A flap of the deck's own metal, curled up at the well's east end; its shadow falls on the cap beside it
            const [wide, tall, , turned] = T.flap
            out.push({ id: `slab-bit-pop${k.key}-lip`, part: 'slabs', kind: 'box', x: wx + ww - wide + T.foot, y: seat.cy - tall / 2, w: wide, h: tall, z0: bed + 0.6, z1: bed + 2.6, tone: 'raised', v: [0, 0, WELL_BITS.lip, turned] })
            // (the light comes from the upper left: the flap's shadow lies east of it, on the gutter and on the near edge of the cap beside it)
            const [castX, castY, castW, castH, castDark] = T.cast
            out.push({ id: `slab-shadow-pop${k.key}-lip`, part: 'slabs', kind: 'box', x: seat.x + seat.w + castX - castW / 2, y: seat.cy + castY - castH / 2, w: castW, h: castH, z0: CAP_TOP + off + 3, z1: CAP_TOP + off + 3, tone: 'dark', v: [castDark] })
            // (the deck is dented round the hole: a soft shade on the side of it that faces the light)
            const [dipX, dipY, dipW, dipH, dipDark] = T.dip
            out.push({ id: `slab-shadow-pop${k.key}`, part: 'slabs', kind: 'box', x: seat.x + dipX - dipW / 2, y: seat.y + dipY - dipH / 2, w: dipW, h: dipH, z0: bed + 0.45, z1: bed + 0.45, tone: 'dark', v: [dipDark] })
            const glow = T.glow[0] * clamp(1 - k.t / T.glow[1], 0, 1) ** 2
            if (glow > 0.01) out.push({ id: `slab-crack-pop${k.key}-glow`, part: 'slabs', kind: 'box', x: wx - 8, y: wy - 8, w: ww + 16, h: wh + 16, z0: bed + 0.7, z1: bed + 0.7, tone: 'dark', v: [glow] })
          }
          // (the stem is one square charred post, nearly of the well's own dark: two crossed pale bars read as a first-aid cross or a game mark; Builder and critic, December 2, 8:47 and 8:53 AM MT. In the shallow well it stands bare, one square peg still)
          const post = k.well === 'bare' ? W.bare.stem : POST.side
          out.push({ id: `slab-bit-pop${k.key}-stem`, part: 'slabs', kind: 'box', x: seat.cx - post / 2, y: seat.cy - post / 2, w: post, h: post, z0: bed + 0.8, z1: bed + 5.8, tone: 'dark', v: [0, 0, k.well === 'bare' ? WELL_BITS.bare : POST.bit, 0] })
          out.push({ id: `slab-bit-pop${k.key}-0`, part: 'slabs', kind: 'box', x: q.x - seat.w / 2, y: q.y - seat.h / 2, w: seat.w, h: seat.h, z0: q.z, z1: q.z + CAP_TOP - DECK_TOP, r: 6, tone: 'raised', v: [q.a, q.b, -1, q.c] })
          const name = `key-${seat.name}-legend`
          const legend = legendShapes.get(name)
          if (legend && carried[name]) out.push({ ...legend, ...carried[name], part: 'slabs' })
        }
      }
      if (shows(1) || (s.solo && s.board > 0)) {
        for (const k of s.broken) {
          const seat = seats[k.key]!
          const whole = s.solo ? capAt(k, 0) : undefined
          // One field: on the frame of the hit the caps are under the slab, crushed; they fly on the next
          if (whole && whole.crushed === 0 && k.t < SOLO.slab.crush * 2) continue
          // One field: a cap for which no clear place was found is not seen again: it is flat under the slab
          if (whole && whole.crushed !== 0 && k.x === seat.cx) continue
          for (const part of [0, 1]) {
            const h = (salt: number): number => hash01(k.key, part, salt)
            if (whole && part === 0) {
              out.push({ id: `slab-bit-${k.key}-0`, part: 'slabs', kind: 'box', x: whole.x - seat.w / 2, y: whole.y - seat.h / 2, w: seat.w, h: seat.h, z0: whole.z, z1: whole.z + CAP_TOP - DECK_TOP, r: 6, tone: 'raised', v: [whole.a, whole.b, whole.crushed > 0 ? 11 : whole.snapped ? 10 : -1, whole.c] })
              // Its legend is drawn after it, or the cap would be drawn over its own legend
              const name = `key-${seat.name}-legend`
              const legend = legendShapes.get(name)
              if (legend && carried[name]) out.push({ ...legend, ...carried[name], part: 'slabs' })
              continue
            }
            // One field: only a cap that snapped throws its other half
            if (whole && (!whole.snapped || whole.crushed !== 0)) continue
            const up = BITS.up[0]! + (BITS.up[1]! - BITS.up[0]!) * h(81)
            const air = (2 * up) / BITS.pull
            const t = Math.min(Math.max(0, k.t - (s.solo ? SOLO.slab.crush : 0)), air)
            let speed = (BITS.speed[0]! + (BITS.speed[1]! - BITS.speed[0]!) * h(82)) * (part === 0 ? 1 : 1.25)
            let turn = part === 0 ? 0 : (h(83) - 0.5) * 1.4
            if (s.solo && part === 1) {
              // One field: a shard comes down clear of the words and of the keys that must stay whole, as the cap it broke from does
              const lands = (a: number, v: number): boolean => {
                const lx = k.x + (k.ux * Math.cos(a) - k.uy * Math.sin(a)) * v * air
                const ly = k.y + (k.ux * Math.sin(a) + k.uy * Math.cos(a)) * v * air
                if ([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].some((f) => wordsClear.some((r) => inside(r, k.x + (lx - k.x) * f, k.y + (ly - k.y) * f, 40)) || inside({ x: ONE.clear.x - 60, y: ONE.clear.y - 60, w: 190, h: 200 }, k.x + (lx - k.x) * f, k.y + (ly - k.y) * f, 44))) return false
                return wordsClear.every((r) => !inside(r, lx, ly, 40)) && !inside({ x: ONE.clear.x - 60, y: ONE.clear.y - 60, w: 190, h: 200 }, lx, ly, 30) && turrets.at.every((t) => !inside({ x: t.x < 960 ? DECK.x : DECK.x + DECK.w - PLATE, y: DECK.y, w: PLATE, h: DECK.h }, lx, ly, 30)) && seats.every((q, qi) => (SOLO.keep.includes(q.name) ? !inside(q, lx, ly, 14) : q.name === 'space' || s.broken.some((c) => c.key === qi) || Math.abs(q.cx - lx) > Math.min(q.w / 2, 44) + 30 || Math.abs(q.cy - ly) > 40))
              }
              const tries: [number, number][] = [[turn, speed], [-turn, speed], [turn, speed * 0.6], [-turn, speed * 0.6], [turn, speed * 1.5], [-turn, speed * 1.5], [turn * 0.4, speed * 0.8], [turn * 1.6, speed * 0.8], [-turn * 1.6, speed * 1.2], [0, speed * 0.4], [0, speed], [0, speed * 1.5], [1.2, speed], [-1.2, speed], [1.2, speed * 1.6], [-1.2, speed * 1.6], [2, speed], [-2, speed], [2.6, speed], [-2.6, speed], [3.1, speed], [3.1, speed * 0.5], [0.5, speed * 2], [-0.5, speed * 2], [0.3, speed * 0.25], [-0.3, speed * 0.25]]
              // If none of these is clear, every tenth of a turn at eight speeds; and if none at all, the shard is not thrown: it lies where the cap broke
              for (let a = 0; a < 36 && tries.length < 400; a++) for (const m of [1, 0.7, 1.4, 0.5, 1.9, 0.35, 2.5, 0.25]) tries.push([(a * Math.PI) / 18, speed * m])
              const pick = tries.find(([a, v]) => lands(a, v)) ?? [0, 0]
              turn = pick[0]
              speed = pick[1]
            }
            const ux = k.ux * Math.cos(turn) - k.uy * Math.sin(turn)
            const uy = k.ux * Math.sin(turn) + k.uy * Math.cos(turn)
            const fx = k.x + ux * speed * t
            const fy = k.y + uy * speed * t
            const x = fx + (clamp(fx, DECK.x + 70, DECK.x + DECK.w - 70) - fx) * leaving
            const y = fy + (clamp(fy, DECK.y + 50, DECK.y + DECK.h - 50) - fy) * leaving
            const w = part === 0 || s.solo ? seat.w : Math.min(seat.w, seat.h) * BITS.shard
            const hh = part === 0 || s.solo ? seat.h : seat.h * BITS.shard
            const rest = onBoard(x, y) ? CAP_TOP + 1 + off : 0.5
            const z = s.solo && t >= air ? rest : Math.max(rest, CAP_TOP + up * t - (BITS.pull / 2) * t * t)
            // One field: a thrown cap comes down face up, so that what lies on the deck reads as a cap
            const flips = s.solo && part === 0 ? 2 : 1 + Math.floor(h(84) * 2)
            out.push({ id: `slab-bit-${k.key}-${part}`, part: 'slabs', kind: 'box', x: x - w / 2, y: y - hh / 2, w, h: hh, z0: z, z1: z + (part === 0 || s.solo ? CAP_TOP - DECK_TOP : BITS.thick * 0.5), r: 6, ...(s.solo ? {} : { rot: (h(85) - 0.5) * BITS.turn * t }), tone: 'raised', v: s.solo ? [flips * Math.PI * (t / air), (h(86) - 0.5) * 2 * Math.PI * (t / air) * (t < air ? 1 : 0), 11, (h(85) - 0.5) * BITS.turn * t] : [flips * Math.PI * (t / air), (h(86) - 0.5) * 2 * Math.PI * (t / air) * (t < air ? 1 : 0)] })
          }
        }
      }
      const field = fieldOf(s.phase)
      if (field && shows(FIELDS.indexOf(field))) {
        const p = pockets[field]
        const glow = s.glow < PULSE.hold ? 1 : Math.max(0, 1 - (s.glow - PULSE.hold) / PULSE.fade)
        out.push({ id: 'field-focus', part: 'shell', kind: 'box', x: p.x + 14, y: p.y + p.h - 5, w: p.w - 28, h: 3, z0: 0.1, z1: 0.5, tone: 'accent', v: [glow] })
        const jump = s.caret < 0.2 ? 6 * Math.sin((Math.PI * s.caret) / 0.2) : 0
        if ((Math.floor(s.time * 2.5) % 2 === 0 || glow > 0 || jump > 0) && s.phase !== 'slabs') {
          const w = s.values[field] ? block(TYPE.value.font, s.values[field], TYPE.value.px).width : 0
          out.push({ id: 'field-caret', part: 'shell', kind: 'box', x: values[field].x + w + 4, y: p.y + 16 - jump, w: 3, h: p.h - 32, z0: 0.1, z1: 0.5, tone: 'ink', v: [jump] })
        }
      }
      if (s.solo && s.board > 0 && s.boardUp && s.seat < SOLO.rise.grit.seconds) {
        // Broken bits of the page are thrown from under the rim as the deck seats, in a few bursts at its corners and the middle of its long side, and a low puff of pale dust stands along the whole rim for a few frames
        const G = SOLO.rise.grit
        throwBits(out, 'grit', s.seat, G, G.bursts.map(([bx, by, way, fan, share]) => ({ x: DECK.x + DECK.w * bx!, y: DECK.y + DECK.h * by!, along: by === 0 || by === 1 ? G.spread : 6, across: 6, way: way!, fan: fan!, share: share! })), 91)
        puffRing(out, 'grit-puff', s.seat, G.puff, { x: DECK.x, y: DECK.y, w: DECK.w, h: DECK.h }, 93)
      }
      const hit = s.solo ? s.slabs[0] : undefined
      if (hit && hit.landed && hit.since < SOLO.slab.grit.seconds && s.slabClear < 0) {
        // The one slab's landing: bits of cap and deck burst from under all four of its edges with a ring of dust
        const G = SOLO.slab.grit
        const sides = [{ x: hit.x + SLAB.w / 2, y: hit.y, along: SLAB.w, across: 4, way: -90, fan: 120, share: 0.36 }, { x: hit.x + SLAB.w / 2, y: hit.y + SLAB.h, along: SLAB.w, across: 4, way: 90, fan: 120, share: 0.3 }, { x: hit.x, y: hit.y + SLAB.h / 2, along: 4, across: SLAB.h, way: 180, fan: 110, share: 0.17 }, { x: hit.x + SLAB.w, y: hit.y + SLAB.h / 2, along: 4, across: SLAB.h, way: 0, fan: 110, share: 0.17 }]
        throwBits(out, 'grit-slab', hit.since + G.lead, G, sides, 131, CAP_TOP + off)
        puffRing(out, 'grit-slab-puff', hit.since + G.lead, G.puff, { x: hit.x, y: hit.y, w: SLAB.w, h: SLAB.h }, 133, CAP_TOP + off + G.over)
        // A white flash on the deck from under its edges, on the frame of the hit only
        if (hit.since < 0.008) puffRing(out, 'grit-slab-flash', 0.3 * G.flash.seconds, G.flash, { x: hit.x, y: hit.y, w: SLAB.w, h: SLAB.h }, 137, CAP_TOP + off + G.over)
      }
      if (s.solo && s.boardUp && off > 1) {
        // The deck stands over the page: its shadow lies on the page all round it, wider and fainter the higher it stands
        const W = SOLO.rise.shadow
        const p = clamp(off / SOLO.rise.proud, 0, 1)
        const out2 = W.out[0] + (W.out[1] - W.out[0]) * p
        const w = DECK.w + out2 * 2
        const h = DECK.h + out2 * 2
        out.push({ id: 'slab-shadow-deck', part: 'slabs', kind: 'box', x: DECK.x + DECK.w / 2 - w / 2, y: DECK.y + DECK.h / 2 - h / 2 + W.down * p, w, h, z0: 0.6, z1: 0.6, r: 10, tone: 'dark', v: [(W.near + (W.far - W.near) * p) * smooth(off / 12)] })
      }
      if (s.board > 0) turrets.draw(out, off)
      if (s.board > 0 && s.thud < STRIKE.seconds && turrets.s.hits > 0) out.push({ id: `scorch-${STRIKE.id + turrets.s.hits}`, part: 'turrets', kind: 'disc', x: s.struckAt.x, y: s.struckAt.y, w: 0, h: 0, z0: STRIKE.z + off, z1: STRIKE.z + off, tone: 'dark', v: [1 - s.thud / TURRET.scorchSeconds, 1, STRIKE.z + off - strikeTop + STRIKE.over, ...(s.solo ? [s.mode === 'live' ? 1 : 0, 1] : s.mode === 'live' ? [1] : [])] })
      if (shows(2)) resume.draw(out)
    },
    scroll: () => 0,
    view: () => null,
    camera(name: string, time: number): CameraPose | null {
      return name === 'film' ? (s.solo ? soloCamera(time, s.jolts) : filmCamera(time)) : null
    },
    script(time: number): Pointer {
      return pointerAt(s.solo ? planSolo : plan, time)
    },
    hint(): Hint | null {
      const blink = Math.floor(s.time * 4) % 2 === 0
      const spot = (key: number): { x: number; y: number } => ({ x: seats[key]!.cx, y: seats[key]!.cy })
      if (s.phase === 'rest') return { x: pockets.name.cx, y: pockets.name.cy, down: blink }
      if (s.phase === 'keyboard') return { ...spot(seatIndex[names.name[0]!]!), down: false }
      if (s.phase === 'name' || s.phase === 'email') {
        const field = FIELD_OF[s.phase]!
        const n = s.values[field].length
        const want = n < live.step1.minChars ? names[field][n % names[field].length]! : 'enter'
        const p = spot(seatIndex[want]!)
        const hint: Hint = { ...p, down: blink && s.queue.length === 0 }
        if (s.phase === 'name') {
          const threats = turrets.threats()
          const near = (x: number, y: number, r: number): boolean => threats.some((t) => Math.hypot(t.x - x, t.y - y) < r)
          if (near(p.x, p.y, 90) || near(s.cx + BODY.x, s.cy + BODY.y, 90)) {
            const safe = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ x: clamp(p.x + Math.cos(i * 0.785) * 200, DECK.x + 260, DECK.x + DECK.w - 260), y: clamp(p.y + Math.sin(i * 0.785) * 150, DECK.y + 30, DECK.y + DECK.h - 30) })).find((q) => !near(q.x, q.y, 140))
            if (safe && near(p.x, p.y, 90)) hint.dodge = safe
          }
        }
        return hint
      }
      if (s.phase === 'slabs') return { x: DECK.x + DECK.w / 2, y: DECK.y + DECK.h / 2, down: false }
      if (!resume.done()) return resume.hint(blink)
      return { x: go.cx, y: go.cy, down: blink && s.board <= 0 && s.pressed < 0 }
    },
    skip() {
      if (s.skipped) return
      s.skipped = true
      s.cleaned = false
      s.boardUp = false
      turrets.reset()
      s.queue = []
      s.slabs = []
      s.slabDue = []
      s.slabClear = -1
      s.broken = []
      s.popped = []
      s.dented = []
      s.craters = []
      s.accepted = false
      s.values = { name: '', email: '' }
      s.phase = 'resume'
      s.phaseTime = 0
      s.stage = 2
      s.stageTime = SWAP.in
      s.fields.done = STAGES.length
      resume.skip()
    },
    done: () => s.done,
    gag: () => (s.phase === 'resume' ? resume.gag() : s.solo ? (beats.find((b) => s.time >= b.from && s.time < b.to) ?? beats[0]!).id : GAG[s.phase]),
    fields: () => ({ ...s.fields }),
    ignoring: () => false,
    typing: () => s.board > 0 && !s.skipped,
    chrome: () => (s.board > 0 ? { header: 1, caption: captionLow(KEYS_PLACE) } : null),
    states: stateList
  }
}
