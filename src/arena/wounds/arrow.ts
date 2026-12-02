// Where the arrow rests in the film, read from the film's own script (the camera helper's arrowAt), so that nothing of the wreck lies on it.
import { arrowAt } from '../../boss/film/path'
import { CUE, SCENE } from '../../boss/film/cues'
import { ROWS, sceneShot } from '../../boss/film/shots'
import { bossPlaceAt } from '../../boss/film/act'
import { PAGE } from '../layout'
import { LAST } from '../../boss/tune'
import { FALLEN } from '../../boss/plan'
import { feetFor, finishShot, marksOf } from '../../boss/finish/camera'
import { finishBeamAt } from '../../boss/film/beam'
import { SIZE } from '../../boss/look1/pose'
import { ownPlace, played } from './pairs'

// A place the arrow stays at (page px) and the film frames it is there.
export interface Halt { x: number; y: number; from: number; to: number; gap: number }
// gap: the clear ground kept round a resting arrow, px, before the size of the thing is added. slow: the most the arrow moves in a frame and still counts as resting; least: frames.
// close: the wider clear ground where the film's lens lies low right beside the arrow (the camera helper, 8:00 AM MT: no wreck piece within about 80 px of the arrow in the change), and the camera rows that is.
// hot: how much further off a glowing fissure stays, px (the Builder, 9:14 AM MT: the slam's glowing fissure read as lying under the arrow at 8252; through a low lens its glow reaches well past its edge).
export const ARROW = { gap: 60, slow: 2.5, least: 10, close: 80, closeRows: ['hit3', 'change', 'landed', 'volley', 'blasts', 'rapid', 'both'] as readonly string[], hot: 60 } as const

// The place the arrow stands for the finish, from the arms going up to the press: a resting place like the others (the Builder, 10:13 AM MT).
// Read from where the finish itself puts the feet, not copied. reach, high: from ARMS to PRESS nothing of the wreck stands higher than `high` over the floor within `reach` px of it, and nothing of it stands between it and the low lens.
export const FINISH = { reach: 160, high: 20 } as const
// (The Builder, 5:51 PM MT: nothing of the wreck lies on the words "Click to submit", dark or pale.)
// The words over the fallen button: their box on the page (the layout's `defeated` text, 184 px by its cap of 19 and the tails of its letters under it; a test holds the layout's box inside this one),
// and the row of round places that covers it with `gap` px to spare. They are kept as the arrow's own resting places are: no plate lifts there, nothing thrown comes to rest there, no smoke stands there.
export const WORDS = { x: FALLEN.x, y: FALLEN.y + LAST.words + 12, half: [96, 16] as readonly [number, number], gap: 34, every: 40 } as const
export const wordPlaces = (): Halt[] => { const out: Halt[] = []; for (let x = WORDS.x - 2 * WORDS.every; x <= WORDS.x + 2 * WORDS.every; x += WORDS.every) out.push({ x, y: WORDS.y, from: CUE.ARMS, to: CUE.PRESS, gap: WORDS.gap }); return out }
// How far (px, py) lies from the words' box; 0 on it.
export const offWords = (px: number, py: number): number => Math.hypot(Math.max(0, Math.abs(px - WORDS.x) - WORDS.half[0]), Math.max(0, Math.abs(py - WORDS.y) - WORDS.half[1]))
export const finishPlace = (): Halt => { const f = feetFor({ x: LAST.stand[0], y: LAST.stand[1] }); return { x: f.x, y: f.y, from: CUE.ARMS, to: CUE.PRESS, gap: ARROW.gap } }
// Is a thing of this half size at (px, py) within the finish's reach?
export const byFinish = (px: number, py: number, half = 0): boolean => { const f = finishPlace(); return Math.hypot(px - f.x, py - f.y) < FINISH.reach + half }

// (The Builder, 12:16 PM MT: none of the standing glass may stand between the lens and the arrow from TURN to ROUND2.)
// The ground lines from the film's lens to the arrow over those frames, read from the camera helper's rows; a thing within `wide` px of one stands in the sight.
export const SIGHT = { from: CUE.TURN, to: CUE.ROUND2, every: 3, wide: 70 } as const
let sights: { ex: number; ey: number; ax: number; ay: number }[] | null = null
function sightLines(): readonly { ex: number; ey: number; ax: number; ay: number }[] {
  if (sights) return sights
  sights = []
  for (let f = SIGHT.from; f <= SIGHT.to; f += SIGHT.every) {
    const a = arrowAt(f)
    if (!a) continue
    const b = bossPlaceAt(f)
    const shot = sceneShot(f, f, [a.x - PAGE.w / 2, PAGE.h / 2 - a.y, 0], [b.x - PAGE.w / 2, PAGE.h / 2 - b.y, 0])
    if (!shot) continue
    sights.push({ ex: shot.pose.eye[0] + PAGE.w / 2, ey: PAGE.h / 2 - shot.pose.eye[1], ax: a.x, ay: a.y })
  }
  return sights
}
// Does a thing of this half size at (px, py) stand between the lens and the arrow in one of those frames?
export function inSight(px: number, py: number, half = 0): boolean {
  for (const l of sightLines()) {
    const vx = l.ax - l.ex, vy = l.ay - l.ey
    const t = Math.max(0, Math.min(1, ((px - l.ex) * vx + (py - l.ey) * vy) / Math.max(1e-6, vx * vx + vy * vy)))
    if (Math.hypot(px - l.ex - vx * t, py - l.ey - vy * t) < SIGHT.wide + half) return true
  }
  return false
}

// (The Builder, 12:38 PM MT: the same rule for the finish: nothing of the wreck standing or flying within 70 px of the ground line from the low lens to the arrow, held by a test.)
// The low lens of the finish, as the finish's own camera gives it for the film, every `every` frames from ARMS to PRESS; a lens higher than `high` over the floor looks down on the arrow and is not counted.
export const LOW_LENS = { every: 3, wide: 70, high: 320 } as const
let lows: { f: number; ex: number; ey: number; ez: number }[] | null = null
export function finishSights(): readonly { f: number; ex: number; ey: number; ez: number }[] {
  if (lows) return lows
  lows = []
  const marks = marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / SCENE.fps)
  for (let f = CUE.ARMS; f <= CUE.PRESS; f += LOW_LENS.every) {
    const shot = finishShot((f - CUE.ARMS) / SCENE.fps, marks)
    if (!shot || shot.low < 1 || shot.pose.eye[2] > LOW_LENS.high) continue
    lows.push({ f, ex: shot.pose.eye[0] + PAGE.w / 2, ey: PAGE.h / 2 - shot.pose.eye[1], ez: shot.pose.eye[2] })
  }
  return lows
}
// Where that lens stands over the floor at a film frame (page px), or null when no low lens looks at the finish then.
export function lowLensAt(frame: number): { x: number; y: number } | null {
  for (const l of finishSights()) if (Math.abs(l.f - frame) <= LOW_LENS.every) return { x: l.ex, y: l.ey }
  return null
}
// Is a thing of this half size at (px, py), there over the film frames `from` to `to`, between that lens and the arrow where it stands for the finish?
export function inFinishSight(px: number, py: number, half = 0, from = -Infinity, to = Infinity): boolean {
  const a = finishPlace()
  for (const l of finishSights()) {
    if (l.f < from - LOW_LENS.every || l.f > to + LOW_LENS.every) continue
    const vx = a.x - l.ex, vy = a.y - l.ey
    const t = Math.max(0, Math.min(1, ((px - l.ex) * vx + (py - l.ey) * vy) / Math.max(1e-6, vx * vx + vy * vy)))
    if (Math.hypot(px - l.ex - vx * t, py - l.ey - vy * t) < LOW_LENS.wide + half) return true
  }
  return false
}
// (The Builder, 1:28 PM MT: a fixed rim slab on the cut's lip may hide the lower part of the beam and nothing of the arrow.)
// How high over the floor the lowest line of sight from that lens to the arrow's feet passes a place of this half size from the film frame `from` on; Infinity where no such line passes within `wide` px. What stands lower hides nothing of the arrow.
export function finishSightOver(px: number, py: number, half = 0, from = -Infinity): number {
  const a = finishPlace()
  let least = Infinity
  for (const l of finishSights()) {
    if (l.f < from - LOW_LENS.every) continue
    const vx = a.x - l.ex, vy = a.y - l.ey
    const t = Math.max(0, Math.min(1, ((px - l.ex) * vx + (py - l.ey) * vy) / Math.max(1e-6, vx * vx + vy * vy)))
    if (Math.hypot(px - l.ex - vx * t, py - l.ey - vy * t) < LOW_LENS.wide + half) least = Math.min(least, l.ez * (1 - t))
  }
  return least
}

// (The Builder, 2:41 and 2:55 AM MT: nothing of the wreck in front of the arrow, his hands, the Submit button or the words Click to submit.)
// Where the finish's lens stands at a film frame (page px, and px over the floor), as the finish's own camera gives it for the film; null outside ARMS to PRESS.
const eyes = new Map<number, { x: number; y: number; z: number } | null>()
export function finishEyeAt(frame: number): { x: number; y: number; z: number } | null {
  const f = Math.round(frame)
  if (f < CUE.ARMS || f > CUE.PRESS) return null
  if (eyes.has(f)) return eyes.get(f)!
  const shot = finishShot((f - CUE.ARMS) / SCENE.fps, marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / SCENE.fps))
  const eye = shot ? { x: shot.pose.eye[0] + PAGE.w / 2, y: PAGE.h / 2 - shot.pose.eye[1], z: shot.pose.eye[2] } : null
  eyes.set(f, eye)
  return eye
}
// What that lens must see whole: the button's box, the words, the ball of light in his hands, the arrow where he stands for the finish (page px, px over the floor).
let shown: { x: number; y: number; z: number }[] | null = null
export function finishShown(): readonly { x: number; y: number; z: number }[] {
  if (shown) return shown
  shown = []
  for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) for (const z of [0, 14]) shown.push({ x: FALLEN.x + u * SIZE.button.w / 2, y: FALLEN.y + v * SIZE.button.h / 2, z })
  for (const u of [-1, -0.5, 0, 0.5, 1]) for (const v of [-1, 1]) shown.push({ x: WORDS.x + u * WORDS.half[0], y: WORDS.y + v * WORDS.half[1], z: 0 })
  const a = finishPlace()
  for (const z of [0, 40, 80, 120, 160]) shown.push({ x: a.x, y: a.y, z })
  // (his hands and the ball of light: where the beam leaves them, and half way back to him)
  const b = finishBeamAt(CUE.FIRE + 12)
  if (b) for (const z of [30, 70, 110, 150]) { shown.push({ x: b.x, y: b.y, z }); shown.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z }) }
  return shown
}
// Does a thing of this half size at (px, py), `z` px over the floor, stand or fly between that lens and one of those at a film frame? `pad`: px kept free round each line of sight.
export function hidesFinish(px: number, py: number, z: number, half: number, frame: number, pad = 0): boolean {
  const e = finishEyeAt(frame)
  if (!e) return false
  for (const t of finishShown()) {
    const vx = t.x - e.x, vy = t.y - e.y, vz = t.z - e.z
    const k = Math.max(0, Math.min(1, ((px - e.x) * vx + (py - e.y) * vy + (z - e.z) * vz) / Math.max(1e-6, vx * vx + vy * vy + vz * vz)))
    if (Math.hypot(px - e.x - vx * k, py - e.y - vy * k, z - e.z - vz * k) < half + pad) return true
  }
  return false
}

// (The sheet critic on sheets 52 and 53: nothing on the orange face of the Submit button or within 10 px of a letter, of Submit or of Click to submit, through any lens of the finish.)
// Does a thing of this half size at (px, py), `z` px over the floor, lie on the button's box or on the words' box as that lens sees it at a film frame, or within `pad` px of either?
// Measured on the floor: the thing is laid along its line of sight onto the floor, and grows with it.
export function coversFace(px: number, py: number, z: number, half: number, frame: number, pad = 0): boolean {
  const e = finishEyeAt(frame)
  if (!e) return false
  // (A tumbling piece: its lowest, middle and highest reach, each laid along its own line of sight.)
  for (const at of half > 0 ? [Math.max(0, z - half), z, z + half] : [z]) {
    if (at >= e.z - 1) continue
    const t = e.z / (e.z - at), qx = e.x + (px - e.x) * t, qy = e.y + (py - e.y) * t
    const face = Math.hypot(Math.max(0, Math.abs(qx - FALLEN.x) - SIZE.button.w / 2), Math.max(0, Math.abs(qy - FALLEN.y) - SIZE.button.h / 2))
    if (face < half * t + pad || offWords(qx, qy) < half * t + pad) return true
  }
  return false
}
// ---- The two boxes of the walk: the words "Click to submit" and the Submit button ----
// (The Builder, 3:26 AM MT, December 2, on the fight helper's new round two, MEASURED there and printed again by me on both trees: "your rule that nothing lies where the arrow rests
// pushes the cracks of the slam's two foot holes away from every rest, and the new round two rests him three times near the west hole: carry those cracks about 190 px north-east,
// to page x 787 to 948, y 187 to 306; rubble of the same hole lands at (795,360), 67 px west of the words' box. What your rule pushes must not come to lie in the picture of the
// two boxes on the walk." And 3:42 AM MT: "The ground round the words is laid as he saw it on cb4be3a6, not swept cleaner: he likes how much the ground is destroyed.")
// words: the arena helper's box round the words, page px (its wordsBox()); button: the wiring helper's box of the button on the walk (x 566 to 752, y 344 to 418 at 960), laid
// back through the walk's lens onto the page. margin: how far round either the ground is laid as on the join, page px.
// sure: within this of either box the ground is the join's to the point (a test holds it); between `sure` and `margin` it is the join's too, except that a glowing crack still
// breaks off where the arrow rests now (the west hole's hot crack runs 120 px from his new rest at (739,417) there, the least a glowing one keeps).
export const BOXES = { words: [840, 320, 1080, 400], button: [866, 615, 1054, 690], margin: 40, sure: 24 } as const
export const offBoxes = (px: number, py: number): number => Math.min(...[BOXES.words, BOXES.button].map((b) => Math.hypot(Math.max(0, b[0] - px, px - b[2]), Math.max(0, b[1] - py, py - b[3]))))
// Does a thing of this half size at (px, py) lie in the picture of either box?
export const inBoxes = (px: number, py: number, half = 0, margin: number = BOXES.margin): boolean => offBoxes(px, py) < margin + half
// Where the arrow rested near the boxes on join cb4be3a6, the film Brandon saw (MEASURED there by arrowHalts(), 3:55 AM MT, December 2; frames written from the cue they follow):
// the five rests of stage two east of the words. The other rests of that join lie 200 px or more from either box and bend nothing in them; the place of the finish and the words'
// own places are the same in every film.
export const joinRests = (): Halt[] => [
  { x: 1322.3518518518517, y: 455.2083333333333, gap: 80, from: CUE.GALLOP + 57, to: CUE.GALLOP + 80 },
  { x: 1270.2222222222222, y: 410, gap: 80, from: CUE.VOLLEY - 4, to: CUE.VOLLEY + 16 },
  { x: 1196, y: 367, gap: 80, from: CUE.VOLLEY + 32, to: CUE.VOLLEY + 46 },
  { x: 1174.5, y: 374, gap: 80, from: CUE.VOLLEY + 75, to: CUE.VOLLEY + 98 },
  { x: 1226.0703125, y: 374, gap: 60, from: CUE.FALL + 9, to: CUE.FALL + 39 },
]
// The rests that shaped the ground in the boxes on that join: those five, the finish and the words.
export const asJoin = (): Halt[] => [...joinRests(), finishPlace(), ...wordPlaces()]
// Is the film's own path still that join's by the boxes (each of the five within 2 px)? Then nothing below changes anything: the one rule runs as it always did.
let same: boolean | null = null
export function restsAsJoin(): boolean {
  if (asRests) return joinRests().every((j) => asRests!.some((a) => Math.hypot(a.x - j.x, a.y - j.y) < 2 && a.gap === j.gap))
  if (same === null) same = joinRests().every((j) => arrowHalts().some((a) => Math.hypot(a.x - j.x, a.y - j.y) < 2 && a.gap === j.gap))
  return same
}
// The rests that count at a place: the film's own; and inside the picture of the boxes the join's as well, so what was kept clear or left lying there on the join is so still.
export function restsAt(px: number, py: number, half = 0): readonly Halt[] {
  return !restsAsJoin() && inBoxes(px, py, half) ? [...arrowHalts(), ...joinRests()] : arrowHalts()
}
// (For a test: the plan under another film's rests.)
let asRests: readonly Halt[] | null = null
export function withRests<T>(list: readonly Halt[], run: () => T): T { const was = asRests; asRests = list; try { return run() } finally { asRests = was } }
// Every moment the film plays up to the fight's end with the fight's film-only length on (pairs.ts), in order: his place then and the frame of the file that is on the screen,
// which is the number a wound's first frame is written in. Before the fight by the frame of the file, as ever; inside it by the wiring helper's pairs, his place from the fight
// helper's place at the fight's own frame. Not past the fight's end: from there the finish has him, and its places are kept below (finishPlace, wordPlaces) and by the arena's
// kept line; the film's path asked there gives the script's parked pointer at (1340,240), where nobody stands. Empty with the length off.
export interface Moment { x: number; y: number; z: number; f: number }
let moments: (Moment | null)[] | null = null
let momentsAt: Map<number, Moment[]> | null = null
function playedMoments(): readonly (Moment | null)[] {
  if (moments) return moments
  moments = []
  momentsAt = new Map()
  const on = played()
  if (!on) return moments
  for (let f = CUE.FORMED; f < on.pairs[0]![1]; f++) { const a = arrowAt(f); moments.push(a ? { x: a.x, y: a.y, z: a.z ?? 0, f } : null) }
  for (const [own, file] of on.pairs) { const q = on.placeIn(own); moments.push(q ? { x: q[0], y: q[1], z: q[2], f: file } : null) }
  for (const m of moments) if (m) { const l = momentsAt.get(m.f); if (l) l.push(m); else momentsAt.set(m.f, [m]) }
  return moments
}
// Where he is while frame f of the file is on the screen: one place with the length off (the film's path), and with it on every place of his in the played frames that show
// this frame of the file (inside a hold he fights on while the wounds stand still), and none past the fight's end, where the finish has him.
export function arrowsAt(f: number): readonly { x: number; y: number; z?: number }[] {
  const on = played()
  if (on) { playedMoments(); return momentsAt!.get(f) ?? [] }
  const a = placeAt(f)
  return a ? [a] : []
}
// His place while frame f of the file is on the screen, with the fight's length off. Inside the fight's room of the file (round two to the arms going up) the fight is
// asked by its OWN count, which with the length off is the file's frame there; never through the film's clock, and never the fight past its room: from the arms going up
// on the film's path has him (the pointer of the script, which walks him to the button). Before the fight the film's path, as ever.
function placeAt(f: number): { x: number; y: number; z?: number } | null {
  const own = ownPlace()
  if (own && f >= CUE.ROUND2 && f < CUE.ARMS) { const q = own(f); if (q) return { x: q[0], y: q[1], z: q[2] } }
  return arrowAt(f)
}
let halts: Halt[] | null = null
export function arrowHalts(): readonly Halt[] {
  if (asRests) return asRests
  if (halts) return halts
  halts = []
  let open: Halt | null = null, last: { x: number; y: number } | null = null
  if (played()) {
    // The same rule as below over the played moments. A rest is `least` played frames long, however few frames of the file pass in them: a rest inside a hold begins and
    // ends on one frame of the file.
    let count = 0, was = CUE.FORMED
    const shut = (): void => { if (open && count > ARROW.least) halts!.push(open); open = null }
    for (const p of playedMoments()) {
      if (p && last && Math.hypot(p.x - last.x, p.y - last.y) <= ARROW.slow) {
        if (open && Math.hypot(p.x - open.x, p.y - open.y) > ARROW.gap / 2) shut()
        if (!open) { open = { x: p.x, y: p.y, from: was, to: p.f, gap: ARROW.gap }; count = 2 } else { open.to = p.f; count++ }
      } else shut()
      last = p
      if (p) was = p.f
    }
    shut()
  } else for (let f = CUE.FORMED; f <= SCENE.last + 1; f++) {
    const p = f <= SCENE.last ? placeAt(f) : null
    const still = !!p && !!last && Math.hypot(p.x - last.x, p.y - last.y) <= ARROW.slow
    if (still && p) {
      // A slow drift is cut into halts no wider than half the gap, so each is one place.
      if (open && Math.hypot(p.x - open.x, p.y - open.y) > ARROW.gap / 2) { if (open.to - open.from >= ARROW.least) halts.push(open); open = null }
      if (!open) open = { x: p.x, y: p.y, from: f - 1, to: f, gap: ARROW.gap }
      else open.to = f
    } else if (open) { if (open.to - open.from >= ARROW.least) halts.push(open); open = null }
    last = p
  }
  halts.push(finishPlace(), ...wordPlaces())
  const close = ROWS.filter((r) => ARROW.closeRows.includes(r.name))
  for (const a of halts) if (close.some((r) => a.to >= r.from && a.from < r.until)) a.gap = ARROW.close
  return halts
}

// Is a thing of this half size at (px, py), there from the frame `born` on (to `gone`), within the gap of a resting arrow?
export function nearArrow(px: number, py: number, born: number, half = 0, gone = Infinity): boolean {
  for (const a of restsAt(px, py, half)) if (a.to >= born && a.from <= gone && Math.hypot(px - a.x, py - a.y) < a.gap + half) return true
  return false
}
// Does the arrow, resting or passing, come within `within` px of (px, py) at any film frame from `born` on? (His place on the floor, as the film's path gives it.)
let walked: ({ x: number; y: number } | null)[] | null = null
export function arrowPasses(px: number, py: number, born: number, within: number): boolean {
  // (With the fight's length on: every played moment, dated by the frame of the file on the screen then.)
  if (played()) return playedMoments().some((m) => !!m && m.f >= Math.floor(born) && Math.hypot(px - m.x, py - m.y) < within)
  if (!walked) { walked = []; for (let f = CUE.FORMED; f <= SCENE.last; f++) walked.push(placeAt(f) ?? null) }
  for (let f = Math.max(CUE.FORMED, Math.floor(born)); f <= SCENE.last; f++) {
    const a = walked[f - CUE.FORMED]
    if (a && Math.hypot(px - a.x, py - a.y) < within) return true
  }
  return false
}
// The same place moved straight out of every such gap.
export function offArrow(px: number, py: number, born: number, half = 0): { x: number; y: number } {
  const now = arrowHalts()
  const n = pushOff(now, px, py, born, half)
  if (restsAsJoin()) return n
  // By the two boxes (see BOXES): where the join's rests left it in their picture, it lies there still; and the film's own rests push nothing into that picture that did not lie
  // there on the join: it stays where the join had it if the arrow does not rest there now, or goes to the nearest free place outside.
  const under = (qx: number, qy: number): boolean => now.some((a) => a.to >= born && Math.hypot(qx - a.x, qy - a.y) < a.gap + half)
  const j = pushOff(asJoin(), px, py, born, half)
  if (!under(j.x, j.y) && (inBoxes(j.x, j.y, half) || inBoxes(n.x, n.y, half))) return j
  if (!inBoxes(n.x, n.y, half)) return n
  for (let r = 6; r <= 360; r += 6) for (let k = 0; k < 24; k++) {
    const qx = px + r * Math.cos((k / 24) * 6.283185), qy = py + r * Math.sin((k / 24) * 6.283185)
    if (qx < 12 || qx > PAGE.w - 12 || qy < 12 || qy > PAGE.h - 12 || under(qx, qy) || inBoxes(qx, qy, half)) continue
    return { x: qx, y: qy }
  }
  return n
}
// A place moved straight out of every gap of a list of rests.
export function pushOff(list: readonly Halt[], px: number, py: number, born: number, half = 0): { x: number; y: number } {
  let x = px, y = py
  for (let pass = 0; pass < 3; pass++) {
    for (const a of list) {
      if (a.to < born) continue
      const d = Math.hypot(x - a.x, y - a.y), need = a.gap + half + 2
      if (d >= need) continue
      const ux = d > 0.5 ? (x - a.x) / d : 0.6, uy = d > 0.5 ? (y - a.y) / d : 0.8
      x = a.x + ux * need
      y = a.y + uy * need
      // Off the page that way: then toward the page's middle instead.
      if (x < 12 || x > PAGE.w - 12 || y < 12 || y > PAGE.h - 12) {
        const m = Math.hypot(PAGE.w / 2 - a.x, PAGE.h / 2 - a.y) || 1
        x = a.x + ((PAGE.w / 2 - a.x) / m) * need
        y = a.y + ((PAGE.h / 2 - a.y) / m) * need
      }
    }
  }
  // Two resting places close together leave no way straight out of both: then the nearest free place round where it was.
  const inGap = (qx: number, qy: number): boolean => list.some((a) => a.to >= born && Math.hypot(qx - a.x, qy - a.y) < a.gap + half)
  if (inGap(x, y)) {
    search: for (let r = 6; r <= 240; r += 6) {
      for (let k = 0; k < 24; k++) {
        const qx = px + r * Math.cos((k / 24) * 6.283185), qy = py + r * Math.sin((k / 24) * 6.283185)
        if (qx < 12 || qx > PAGE.w - 12 || qy < 12 || qy > PAGE.h - 12 || inGap(qx, qy)) continue
        x = qx
        y = qy
        break search
      }
    }
  }
  return { x, y }
}

// The gold burst of the power-up blows what lies loose round the arrow outward (the Builder, 9:14 AM MT: every shard and chip within about 160 px of it, over 8747 to 8760).
// reach: how far from the arrow it takes things, px; far: how much further than that they come to rest; long: frames; lift: how high they hop, px.
export const BURST = { reach: 160, far: [14, 70], long: 13, lift: 16 } as const
// Where a loose thing resting at (px, py) is at this frame, page px, and how high it hops. `seed`: 0 to 1, its own.
export function blownOut(px: number, py: number, frame: number, seed: number): { x: number; y: number; z: number } {
  const a = arrowAt(CUE.POWERUP)
  if (!a || frame <= CUE.POWERUP) return { x: px, y: py, z: 0 }
  const d = Math.hypot(px - a.x, py - a.y)
  if (d >= BURST.reach) return { x: px, y: py, z: 0 }
  const ux = d > 0.5 ? (px - a.x) / d : Math.cos(seed * 6.283), uy = d > 0.5 ? (py - a.y) / d : Math.sin(seed * 6.283)
  const out = BURST.reach + BURST.far[0] + (BURST.far[1] - BURST.far[0]) * seed
  // Not onto a place the arrow rests at later, and not off the page.
  // The way straight out may be shut (the page's edge, a later resting place): then the nearest way round that is open.
  let to = { x: px, y: py }
  const base = Math.atan2(uy, ux)
  search: for (let more = 0; more <= 120; more += 30) {
    for (let k = 0; k < 25; k++) {
      const t = base + (k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * 0.26
      const x = a.x + Math.cos(t) * (out + more), y = a.y + Math.sin(t) * (out + more)
      if (x < 12 || x > PAGE.w - 12 || y < 12 || y > PAGE.h - 12 || nearArrow(x, y, CUE.POWERUP, 12)) continue
      to = { x, y }
      break search
    }
  }
  const k = Math.min(1, (frame - CUE.POWERUP) / BURST.long), e = 1 - (1 - k) * (1 - k)
  return { x: px + (to.x - px) * e, y: py + (to.y - py) * e, z: BURST.lift * 4 * k * (1 - k) }
}
