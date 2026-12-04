// Round two under his feet (the Builder, 2:45 and 3:21 PM MT: no plate or piece of mine stands under a foot of the arrow while he fights; what he treads on lies flat).
// The feet are the fight helper's, read each frame from its fightPoseAt (its own words, 22:24Z: page x = p.x + p.feet[i][0] * p.scale, page y = p.y,
// height over the floor = p.feet[i][1] * p.scale + p.ground). No number of the fight is copied here: when its path moves, what is trodden flat moves with it.
import { FIGHT, fightPoseIn } from '../../boss/fight/choreo'
import { FIGHT_BEFORE, fightOwn, fileFilm } from '../../film-clock'
import { CUE } from '../../boss/film/cues'
import { PAGE } from '../layout'
import { played } from './pairs'

// near: a thing whose edge lies within this many px of a foot is under it. flat: px over the floor it may still stand then. down: the frames in which it goes down before the foot comes.
export const TROD = { near: 20, flat: 10, down: 4 } as const

// THE COUNT (the Builder, 11:05 AM MT Dec 2: "date each foot and ask by the played count"). The film may play the fight longer than the file has frames for it
// (src/film-clock.ts): one frame of the file is then on the screen for many played frames while he fights on. A foot is dated by the fight's own count, one for each
// played frame, and whoever asks whether a thing still stands asks with playedNow(the file's frame on the screen). With the lengths off the count IS the file's frame.
// MEASURED on 7b4c3150 with the lengths on, before this: the feet were asked of fightPoseAt with the fight's count as if it were the file's frame; 4,891 of 7,430
// feet had no mark, and through the rests he walked where nothing was trodden flat.
export interface Foot { frame: number; file: number; x: number; y: number; high: number }
let feet: Foot[] | null = null
// Every foot of every played frame of round two, page px, and how high it is over the floor. `frame`: the fight's own count; `file`: the file's frame on the screen then.
export function footfalls(): readonly Foot[] {
  if (feet) return feet
  feet = []
  // (The Builder, 5:46 AM MT, December 2: with the fight's film-only length on, every played frame of the fight by the wiring helper's pairs: the pose at the fight's own
  // frame, dated by the frame of the file that is on the screen then, so a footfall inside a hold is known. With the length off the loop below runs as on join cb4be3a6.)
  const on = played()
  if (on) {
    for (const [own, file] of on.pairs) {
      const p = on.poseIn(own)
      if (!p) continue
      const k = p.scale ?? FIGHT.scale
      for (const ft of p.feet) feet.push({ frame: file, x: p.x + ft[0] * k, y: p.y, high: ft[1] * k + (p.ground ?? 0) })
    }
    return feet
  }
  for (let f = FIGHT.from; f < FIGHT.until; f++) {
    const p = fightPoseIn(f)
    if (!p) continue
    const k = p.scale ?? FIGHT.scale, file = fileFilm(f + FIGHT_BEFORE)
    // Only what is played treads: the fight is on the screen up to the arms going up (CUE.ARMS, a frame of the file). With the lengths off the score runs on past
    // that frame, into the finish and the walk, where it is never seen (the wiring helper, 11:20 AM MT Dec 2: no foot of it may tread a thing flat under the walk).
    if (!(file < CUE.ARMS)) break
    for (const ft of p.feet) feet.push({ frame: f, file, x: p.x + ft[0] * k, y: p.y, high: ft[1] * k + (p.ground ?? 0) })
  }
  return feet
}
// The fight's own count of the frame that is on the screen (the wiring helper's one reader of it): it runs on through a rest and after the fight.
export const playedNow = (file: number): number => fightOwn(file)
// The first count on which a frame of the file is on the screen (a wound born on a frame of the file is there from that count on). It does not ask what is on the
// screen now, so a list made once stays true. Before the fight the count is the file's frame; after it, the count goes on as the file does.
let firsts: number[] | null = null
export function playedFrom(file: number): number {
  if (!(file > FIGHT.from)) return file
  if (!firsts) { firsts = []; for (let f = FIGHT.from; f < FIGHT.until; f++) firsts.push(fileFilm(f + FIGHT_BEFORE)) }
  const last = firsts.length - 1
  if (last < 0 || file > firsts[last]!) return FIGHT.until + (file - (last < 0 ? FIGHT.from : firsts[last]!) - 1)
  let lo = 0, hi = last
  while (lo < hi) { const mid = (lo + hi) >> 1; if (firsts[mid]! >= file) hi = mid; else lo = mid + 1 }
  return FIGHT.from + lo
}
// The first count, not before the file's frame `born` is on the screen, at which a foot lower than `high` comes within TROD.near px of a thing of radius r at (x, y) (arena frame); Infinity if none does.
export function trodAt(x: number, y: number, r: number, high: number, born = 0): number {
  if (high <= TROD.flat) return Infinity
  const px = x + PAGE.w / 2, py = PAGE.h / 2 - y, from = playedFrom(born)
  for (const ft of footfalls()) if (ft.frame >= from && ft.high < high && Math.hypot(ft.x - px, ft.y - py) - r < TROD.near) return ft.frame
  return Infinity
}
// How much of its height a trodden thing still has at the count `frame` (playedNow of the file's frame on the screen): 1 before the foot comes, 0 from the count it is there.
export const standsAt = (trod: number, frame: number): number => trod === Infinity ? 1 : Math.max(0, Math.min(1, (trod - frame) / TROD.down))
// A plate's top over the floor when it stands `stands` of its tip (1 whole, 0 trodden flat): its raised edge, its thickness, less what a trodden plate sinks into the floor.
export const plateSink = (thick: number, stands: number): number => (1 - stands) * Math.max(0, 0.7 * thick - TROD.flat)
export const plateTop = (w: { long: number; tip: number; thick: number }, stands: number): number => w.long * Math.sin(w.tip * stands) + 0.7 * w.thick - plateSink(w.thick, stands)
// The first frame a foot comes onto a plate: asked at its hinge, its middle and its raised edge.
export function plateTrod(w: { x: number; y: number; out: number; long: number; tip: number; wide: number; thick: number }, born: number): number {
  const run = w.long * Math.cos(w.tip), top = plateTop(w, 1)
  let t = Infinity
  for (const k of [0, 0.5, 1]) t = Math.min(t, trodAt(w.x - Math.cos(w.out) * run * k, w.y - Math.sin(w.out) * run * k, w.wide / 2, top, born))
  return t
}
// A piece at rest: how high it may stand whichever way it lies, the first frame a foot comes onto it, and the share of its size a trodden piece keeps (crushed to crumbs).
export const pieceHigh = (l: { size: number; flat: number }): number => l.size * Math.max(l.flat, 0.5)
export const pieceTrod = (l: { x: number; y: number; size: number; flat: number; born: number; air: number; gone?: number }): number => l.gone !== undefined ? Infinity : trodAt(l.x, l.y, l.size / 2, pieceHigh(l), Math.ceil(l.born + l.air * 60))
export const pieceKeeps = (l: { size: number; flat: number }, stands: number): number => stands + (1 - stands) * Math.min(1, TROD.flat / pieceHigh(l))
