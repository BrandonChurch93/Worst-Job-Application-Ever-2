import { config } from '../../config'
import { HANDOFF, type Acting, type Reaction } from '../../cursor/body'
import { smooth, toWorld } from '../../stage/camera'
import type { CameraPose, Pointer } from '../../stage/types'
import { DECK, seatIndex, seats } from './keyboard'
import { FIELD_X, FIELD_Y } from './layout'
import { filmCamera as resumeCamera, planResume, RESUME_TIMES, type MoveOptions } from './resume/script'
import { SCREEN_H } from '../../shell/parts'
import { SOLO, soloDraft } from './solo'

export { BITE, CAMERA, END, filmCamera, FRINGE, HOOD, PILE, raised, RESUME, SHRED, TEMPER, TRUDGE, TUG, tugCurve, tugReach } from './resume/script'

const sizes = config.scale.sizes

export const START = { x: 1180, y: 800 }
export const TIMES = {
  riseSeconds: 0.8, sinkSeconds: 0.6, turretDelay: 0.72, pressWait: 0.16,
  slabCount: 3, slabFirst: 0.4, slabEvery: 0.55, slabHang: 0.6, slabFall: 0.3, slabSettle: 0.12, slabLie: 0.25, slabLift: 0.18,
  ...RESUME_TIMES
}
export const SPOT = { x: -12, y: -14 }
// A stage change: the stage that is done stays for `out` seconds, the page is bare until `in`, and from then the next stage stands on it.
export const SWAP = { out: 0.3, in: 0.5 }

// The film's first name: every time is a second of the unit. The turrets are up at 3.52. The left one loads at 3.62 on the key the arrow stands on and fires at 4.32; the arrow has leapt clear and the blast lands on the empty key at 5.52.
// The arrow takes that for a win and stands proud. The right turret loads at 5.12, fires at 5.82, and the blast reaches the arrow at 6.82: it sees it late, is hit, is thrown and holds its shock, then types the rest of the name.
export const FIRST = {
  tap: 1.5,
  keys: [[2.18, 2.56], [2.64, 2.97], [3.06, 3.25], [3.86, 4.1], [4.16, 4.3]] as [number, number][],
  notice: 3.42, dodge: 3.86, cocky: [4.42, 4.58] as [number, number], proud: 4.7,
  stand: { x: 1072, y: 870 }, see: 6.5, hit: 6.82, up: 7.6,
  after: [[7.716, 8.0], [8.07, 8.3], [8.36, 8.54], [8.6, 8.86], [8.92, 9.1], [9.16, 9.32]] as [number, number][],
  enter: [9.4, 9.6] as [number, number]
}
// The Name stage ends and the Email stage comes up: a look at the bare page as the field goes, a walk up to the new field, a tap on it, and back down to the keys. `from` is the second it leaves the Enter key.
export const NEXT = { look: 0.42, walk: [0.9, 1.3] as [number, number], tap: 1.62, back: [2.3, 2.7] as [number, number], up: 2.42, hop: 480, on: { x: 152, y: 4 } }
// The email: one careful key, then it backs off it (wait, from the key) and waits there, nervous, for what the key will do. There is no bare place it can reach and leave again in the third of a second before the run without moving the time of a key.
export const MAIL = { first: 12.56, run: 12.9, every: 0.092, enter: 14.82, wait: { x: 700, y: -46 }, back: [12.58, 12.64] as [number, number], go: 0.022, sure: 0.1 }
// The slabs: struck is how long after the click on Enter the key is struck, which is when the page starts to count.
// Where it goes from the slabs: clear on to the bare page above the deck, then into the corner of the Email field, where it stays.
export const DIVES = [{ x: 1100, y: 676 }, { x: 1716, y: 610 }]
export const DIVE = { struck: 0.06, doubt: 0.04, see: [0.14, 0.17], start: [0.56, 0.62], seconds: 0.16, jolt: 0.06, duck: 0.03 }
export const STRUT = { hop: 300, seconds: 0.17, past: { x: 12, y: -8 }, wind: 1.32, back: { x: -22, y: 18 }, rear: 1.64 }

export interface Cue { at: number; act?: Acting; react?: Reaction; hop?: number }

type Ease = NonNullable<MoveOptions['ease']>
const EASE: Record<Ease, (u: number) => number> = {
  smooth,
  line: (u) => u,
  in: (u) => u * u * u,
  out: (u) => 1 - (1 - u) ** 3,
  snap: (u) => 1 - (1 - u) ** 5,
  stomp: (u) => u * u * (2 - u)
}

interface Move { t0: number; t1: number; x0: number; y0: number; x1: number; y1: number; arc: number; side: number; ease: Ease }

export interface Plan { moves: Move[]; clicks: [number, number][]; cues: Cue[]; drop: number; bite: number; lost: number }

const keySpot = (seat: number): { x: number; y: number } => ({ x: seats[seat]!.cx + SPOT.x, y: seats[seat]!.cy + SPOT.y })

export function makePlan(first: string, email: string): Plan {
  const moves: Move[] = []
  const clicks: [number, number][] = []
  const cues: Cue[] = []
  let x = HANDOFF.x
  let y = HANDOFF.y
  let free = 0
  const to = (t0: number, t1: number, tx: number, ty: number, o: MoveOptions = {}) => {
    if (t0 < free - 1e-6 || t1 <= t0) throw new Error(`step 1 script: the move at ${t0} to ${t1} starts before ${free}`)
    moves.push({ t0, t1, x0: x, y0: y, x1: tx, y1: ty, arc: o.arc ?? 0, side: o.side ?? 0, ease: o.ease ?? 'smooth' })
    x = tx
    y = ty
    free = t1
  }
  const cue = (at: number, c: Omit<Cue, 'at'>) => cues.push({ at, ...c })
  const click = (t: number, seconds = 0.07) => clicks.push([t, t + seconds])
  // A leap: off the ground at t0, down at t1, over an arc that bulges up the screen.
  const leap = (t0: number, t1: number, tx: number, ty: number, o: MoveOptions = {}) => {
    const far = Math.hypot(tx - x, ty - y)
    if (o.hop !== false) cue(t0, { hop: 1200 * (t1 - t0 + 0.05) })
    to(t0, t1, tx, ty, { arc: o.arc ?? Math.min(84, 12 + far * 0.13), side: o.side ?? 0, ease: o.ease ?? 'stomp' })
  }
  const stomp = (t0: number, t: number, seat: number, o: MoveOptions = {}) => {
    const p = keySpot(seat)
    leap(t0, t - 0.02, p.x, p.y, o)
    click(t)
  }
  const nameOf = (ch: string): string => (ch === '@' ? 'at' : ch === '.' ? 'dot' : ch === ' ' ? 'space' : ch.toLowerCase())
  const enter = seatIndex.enter!

  // step1.keyboard: set down, one long strut hop straight to the field and past it, a squash where it lands, drawn back and up, a tap struck long into the field, a proud settle, and when the page opens under it it packs down small and laid back, held
  const field = { x: FIELD_X + NEXT.on.x, y: FIELD_Y + 36 + sizes.field / 2 + NEXT.on.y }
  cue(0.52, { act: 'confident' })
  cue(1.0, { hop: STRUT.hop })
  to(1.0, 1.0 + STRUT.seconds, field.x + STRUT.past.x, field.y + STRUT.past.y, { arc: 34, ease: 'out' })
  cue(STRUT.wind, { react: 'tap' })
  to(STRUT.wind + 0.01, STRUT.wind + 0.09, field.x + STRUT.back.x, field.y + STRUT.back.y, { ease: 'out' })
  to(1.45, 1.49, field.x, field.y, { ease: 'in' })
  click(FIRST.tap, 0.09)
  cue(STRUT.rear, { react: 'rear' })
  to(STRUT.rear, STRUT.rear + 0.08, field.x - 34, field.y - 30, { ease: 'out' })
  cue(2.1, { react: 'anticipate' })

  // step1.firstName: stomps, the turrets, a dodge, a leap clear, a cocky pause, a snap out of a shot's way (the frame of the approved image), a duck, a second pause, the hit, the shock, the rest of the name
  const keys = [...first].map(nameOf)
  const k = (i: number): number => seatIndex[keys[Math.min(i, keys.length - 1)]!]!
  const before = Math.min(FIRST.keys.length, keys.length)
  for (let i = 0; i < before; i++) {
    const [t0, t] = FIRST.keys[i]!
    stomp(t0, t, k(i), i === 3 ? { arc: 84 } : i === 4 ? { arc: 18 } : {})
    if (i === 2) {
      cue(FIRST.notice, { react: 'doubleTake' })
      cue(FIRST.notice + 0.1, { act: 'nervous' })
      cue(FIRST.dodge - 0.14, { react: 'anticipate' })
    }
  }
  const stand = FIRST.stand
  leap(FIRST.cocky[0], FIRST.cocky[1], stand.x, stand.y, { arc: 20 })
  cue(FIRST.proud, { act: 'proud' })
  cue(FIRST.proud + 0.06, { react: 'dustOff' })
  cue(FIRST.see, { react: 'doubleTake' })
  cue(FIRST.up, { react: 'anticipate' })
  for (let i = before - 1; i < keys.length; i++) {
    const n = i - (before - 1)
    const slot = FIRST.after[Math.min(n, FIRST.after.length - 1)]!
    const late = Math.max(0, n - (FIRST.after.length - 1)) * 0.3
    stomp(slot[0] + late, slot[1] + late, k(i), n === 0 ? { arc: 30, ease: 'snap' } : {})
  }
  cue(FIRST.enter[0] - 0.08, { react: 'anticipate' })
  stomp(FIRST.enter[0], FIRST.enter[1], enter)
  cue(FIRST.enter[1] + 0.14, { act: 'confident' })
  cue(FIRST.enter[1] + 0.34, { react: 'dustOff' })

  // The stage changes: the Name field goes and the Email field comes up. It looks at the bare page, walks up to the new field, taps it as it would any field, and comes back down to the keys
  const from = FIRST.enter[1]
  cue(from + NEXT.look, { react: 'doubleTake' })
  to(from + NEXT.walk[0], from + NEXT.walk[1], field.x, field.y, { arc: 40 })
  click(from + NEXT.tap, 0.09)
  cue(from + NEXT.tap + 0.02, { react: 'tap' })

  // step1.email: one careful key, a flinch, a step back and a nervous wait, nothing happens, then the whole address in one run and a proud Enter
  const mail = [...email].map(nameOf)
  const a = keySpot(seatIndex[mail[0]!]!)
  const bare = { x: DECK.x + MAIL.wait.x, y: DECK.y + MAIL.wait.y }
  cue(from + NEXT.back[0] - 0.06, { act: 'nervous' })
  to(from + NEXT.back[0], from + NEXT.back[1], a.x + 44, a.y - 30, { arc: 30 })
  cue(from + NEXT.up, { hop: NEXT.hop })
  to(MAIL.first - 0.12, MAIL.first - 0.02, a.x, a.y, { ease: 'out' })
  click(MAIL.first)
  cue(MAIL.back[0], { react: 'dart' })
  to(MAIL.back[0], MAIL.back[1], bare.x, bare.y, { ease: 'out' })
  cue(MAIL.run + MAIL.sure, { act: 'confident' })
  let t = MAIL.run
  for (let i = 1; i < mail.length; i++) {
    const p = keySpot(seatIndex[mail[i]!]!)
    to(t - (i === 1 ? MAIL.go : 0.07), t - 0.012, p.x, p.y, { arc: p.x === x && p.y === y ? 0 : 8 })
    click(t, 0.05)
    t += MAIL.every
  }
  const submit = Math.max(MAIL.enter, t + 0.1)
  cue(submit - 0.16, { react: 'anticipate' })
  stomp(submit - 0.12, submit, enter, { arc: 70 })
  cue(submit + DIVE.struck + DIVE.doubt, { act: 'nervous' })
  // The slabs: a start at the first, a stretched leap clear of it on to the bare page, a jump as it lands, a cower as the second hangs over it, a second leap into the corner of the Email field, a jump as that one lands, a cower there as the third hangs, and a flat duck as it lands a hand away. It stays scared
  const slab = (n: number): number => submit + DIVE.struck + TIMES.slabFirst + n * TIMES.slabEvery
  const landed = TIMES.slabHang + TIMES.slabFall
  cue(slab(0) + DIVE.see[0]!, { react: 'startle' })
  cue(slab(0) + DIVE.see[0]!, { act: 'scared' })
  cue(slab(0) + DIVE.start[0]!, { react: 'jump' })
  leap(slab(0) + DIVE.start[0]!, slab(0) + DIVE.start[0]! + DIVE.seconds, DIVES[0]!.x, DIVES[0]!.y, { arc: 44, ease: 'out', hop: false })
  cue(slab(0) + landed + DIVE.jolt, { react: 'cower' })
  cue(slab(1) + DIVE.see[1]!, { react: 'cower' })
  cue(slab(1) + DIVE.start[1]!, { react: 'jump' })
  leap(slab(1) + DIVE.start[1]!, slab(1) + DIVE.start[1]! + DIVE.seconds, DIVES[1]!.x, DIVES[1]!.y, { arc: 40, ease: 'out', hop: false })
  cue(slab(1) + landed + DIVE.jolt, { react: 'cower' })
  cue(slab(2) + DIVE.see[1]!, { react: 'cower' })
  cue(slab(2) + landed + DIVE.duck, { react: 'duck' })
  cue(slab(2) + landed + DIVE.duck, { act: 'scared' })

  const resume = planResume({ to, cue, hold: (t0, t1) => clicks.push([t0, t1]), free: () => free })
  cues.sort((p, q) => p.at - q.at)
  return { moves, clicks, cues, ...resume }
}

// The film's one-field step 1 (change note 012, items 5 to 12). Every time is a second of the unit.
// The strut and the tap stand a fifth of a second earlier than they did, so the slow rise has its room. The turrets are woken at SOLO.turret.sense and are up a second and a half later.
// The arrow is on its second key when the first lamp lights (3.7) and stands there, with no travel, until the doors are open; it types two keys slowly while the turrets climb and the last two quicker once the barrels are locked (4.8).
// The left one loads on the arrow as it leaves L and fires at 6.0: the arrow is on C by then and ducks as the blast goes over it. The right one loads on the arrow on C at 6.8, fires at 7.5 and hits it at 8.87.
// From there it runs: it steps off C as the left turret's second blast lands on it, and types the rest of the address, ".con" and all, in two seconds. One slab; both turrets go; Backspace, M, Enter.
export const ONE = {
  // The fix: the tip comes down beside each legend (Backspace, M, Enter), px right of the usual spot, so the legend is read while the key is down
  beside: [104, 44, 0],
  early: 0.2,
  gaze: 1.71, shy: { at: 1.3, seconds: 0.034, px: 53, side: -34, arc: 26, hop: 300, back: 0.12, rest: 5, turn: 0.1, lift: 18 }, seat: 2.68, hop: { up: 300, arc: 30, seconds: 0.16 }, ready: 2.98,
  keys: [[3.06, 3.3], [3.4, 3.62], [4.16, 4.3], [4.74, 4.98], [5.2, 5.4], [5.64, 5.84]] as [number, number][],
  notice: 3.76,
  // The fire, in frames of the film (the shots are in SOLO.shots). `run` is the dash: each key, the frame the arrow sets off for it, the height of its hop where it is not the usual one, and the frames of the way where they are not `move`. A key goes down when the arrow is on it.
  fire: {
    first: 1451, c: [1468, 1480], a: [1529, 1541], pull: [1551, 1561], rear: 1563, round: [1572, 1582], n: [1587, 1599], jump: 1611, t: [1624, 1636],
    proud: 1650, dust: 1654, look: 1664, start: 1669, lie: [1706, 1715], up: 1718
  },
  // The first drawn dodge (the critic, December 2, 5:39 AM MT): the head of the left gun's blast reaches his place on c on film frame 1507, its glow his rim on 1503. He stands on c until `off` and is `px` px off the key, up the page along `way`, on the frames after (60 px a frame or more on the first two, under the bound of 90);
  // he stands there while it passes, starts at its burst on v (`burst`), and is back on c over `back` (the px he is still off it, frame by frame), where he presses it on `press`. The body is carried as in the dash: for these frames he is scared, not nervous (a nervous body goes 43 px a frame at most).
  dodge: { off: 1501, px: [64, 127, 142], way: [-0.07, -1] as [number, number], burst: 1512, hold: 1513, back: [120, 86, 50, 22, 6, 0], press: 1520, calm: 1523 },
  // The dash (Builder, December 2, 2:12 AM MT): he sets off on film frame `off` and Enter goes down on `enter`. On every key he stands whole and still for `still` frames or more, the key down under him; between keys he is moved along a straight line, eased out of the one key and into the next
  // (`ramp`: the shares of a crossing spent gathering speed and losing it), and no step between two frames is longer than `cap` px. A crossing takes `least` frames or more. Frames left over are given to the keys as one more still frame each, the keys after the longest crossings first.
  // The second drawn dodge (the critic, December 2, 3:55 AM MT; Builder, 4:23 AM MT): in the long crossing from the dot to c a blast comes at him along his line; `swerve.after` frames after he has left the dot (the crossing to key number `leg` of the dash) he leaves his line, up the page, is `swerve.px` off it after `rise` frames, holds that for `hold` frames and is back on it `fall` frames later, eased at both ends; the blast passes where he would have been, and he is on his line again before he reaches c.
  // The body follows the pointer on a spring (the scared gait of src/cursor/body.ts: `spring`, its own two numbers, which that file does not hand out), so the pointer is written step by step as the place that spring needs to carry the body along the line: he is at rest on a key `early` steps of the sim before its frame, and the key goes down on that frame.
  dash: { typed: 9, off: 1734, enter: 1872, still: 3, cap: 80, least: 4, swerve: { leg: 9, after: 3.5, rise: 4, hold: 0.5, fall: 3.75, px: 92 }, ramp: [0.3, 0.15] as [number, number], early: 1, press: 3, spring: { stiff: 640, damp: 34 }, down: 0.04 },
  // The hit (the blast reaches it on film frame 1672): thrown off its key, away from the gun that fired, by `thrown` px inside `fly` seconds
  struck: 8.873, fly: 0.017, thrown: [345, 0] as [number, number],
  enter: 12.11,
  bow: [0.14, 0.3] as [number, number], under: { x: 786, y: 832 }, see2: 0.34, dive: [0.56, 0.72] as [number, number], clear: { x: 1180, y: 606 },
  peek: 13.9, look: [14.3, 14.62] as [number, number], at: { x: 1062, y: 786 }, read: 14.9, fume: 15.5,
  back: [15.92, 16.2] as [number, number], m: [16.62, 16.9] as [number, number], done: [17.43, 17.703] as [number, number]
}

const glide = (t: number): number => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * u * (u * (u * 6 - 15) + 10)
}
// The lens of the one-field step 1. `jolts` are the seconds of the unit at which the picture is thrown, each with its px.
// The hit throws the lens in (the critic's thought, the Builder's yes of December 2, 1:42 PM MT): after film frame `on`, the frame the blast reaches him, the picture grows by `by`; `push` is the share of it on each frame that follows, so the whole push is done in two frames and the page jumps once, with him thrown, and is still at once
// (a draft: the Builder's yes of December 2, 4:46 PM MT on the critic's reading of every frame. It stood as the camera helper's curve, 1 - (1 - u)^3 over seven frames, which is back with one revert. No softer than 0.5 and 0.9: the critic). It
// is held while he types on, and goes back over `over` frames from film frame `out`, with the slab. The page's lower edge stays where it is, so the deck is never cut; the header moves up under the frame's upper edge by 42 px of the page at the most, and its balls begin 64 px under it.
// It goes by the whole film frame and not by the sample: every sample of a frame has the frame's own lens, so frame 1672 itself is as it stood. Film only: this lens is the film's (`soloCamera`), and the live site has no such frame.
export const HIT_LENS = { on: 1672, push: [0.7, 1] as number[], by: 0.04, out: 1920, over: 14 }
export const hitLens = (time: number): number => {
  const frame = 1140 + Math.floor(time * 60 + 1e-6)
  const u = frame <= HIT_LENS.on ? 0 : (HIT_LENS.push[frame - HIT_LENS.on - 1] ?? 1)
  const v = Math.min(1, Math.max(0, (frame - HIT_LENS.out) / HIT_LENS.over))
  return 1 + HIT_LENS.by * u * (1 - v) ** 3
}
export function soloCamera(time: number, jolts: [number, number][] = []): CameraPose {
  // The lens stays straight above the page, as in the approved picture of step 1; all it does is come in a little on the hit and take the jolts of the scene.
  const L = SOLO.lens
  const flat = resumeCamera(time)
  const s = hitLens(time)
  // (the hit's lens first, then the jolts on it: the camera helper's order)
  const down = (SCREEN_H / 2) * (1 - 1 / s)
  const pose: CameraPose = s === 1 ? flat : { ...flat, eye: [flat.eye[0], flat.eye[1] - down, flat.target[2] + (flat.eye[2] - flat.target[2]) / s], target: [flat.target[0], flat.target[1] - down, flat.target[2]] }
  let dy = 0
  let most = 0
  for (const [at, px] of jolts) {
    const e = time - at
    if (e < 0 || e >= L.jolt.seconds) continue
    const left = px * Math.exp(-e / (L.jolt.seconds * 0.28)) * (1 - glide((e - L.jolt.seconds * 0.7) / (L.jolt.seconds * 0.3)))
    // The first throw carries the picture up the frame: the deck stands 24 px from the page's lower edge and must not be cut by it
    dy -= left * Math.cos(e * L.jolt.hz * Math.PI * 2)
    most += left
  }
  if (most === 0) return pose
  // The lens comes in as far as it is thrown and a little more, so that the picture never shows what lies beyond the page's edge
  const near = 1 - (2 * most + L.jolt.spare) / SCREEN_H
  return { ...pose, eye: [pose.target[0] + (pose.eye[0] - pose.target[0]) * near, pose.target[1] + dy + (pose.eye[1] - pose.target[1]) * near, pose.target[2] + (pose.eye[2] - pose.target[2]) * near], target: [pose.target[0], pose.target[1] + dy, pose.target[2]] }
}

// The dash of the one-field step 1, as the body is to go: the keys, the first frame he stands still on each (`on`), the last (`off`), the longest step between two frames in px, and his place at a film frame (which may be a fraction).
export interface SoloDash { keys: string[]; on: number[]; off: number[]; fastest: number; at(frame: number): [number, number] }
export function soloDash(email: string): SoloDash {
  const D = ONE.dash
  const name = (ch: string): string => (ch === '@' ? 'at' : ch === '.' ? 'dot' : ch.toLowerCase())
  const keys = [...[...email.slice(0, -1) + 'n'].map(name).slice(D.typed), 'enter']
  const start = keySpot(seatIndex['t']!)
  const spots: [number, number][] = [[start.x + ONE.thrown[0], start.y + ONE.thrown[1]], ...keys.map((k): [number, number] => { const p = keySpot(seatIndex[k]!); return [p.x, p.y] })]
  const [r0, r1] = D.ramp
  const peak = 1 / (1 - r0 / 2 - r1 / 2)
  const ramp = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u < r0 ? (peak * u * u) / (2 * r0) : u > 1 - r1 ? 1 - (peak * (1 - u) ** 2) / (2 * r1) : peak * (u - r0 / 2))
  const early = D.early / (config.sim.stepHz / 60)
  const far = keys.map((_, i) => Math.hypot(spots[i + 1]![0] - spots[i]![0], spots[i + 1]![1] - spots[i]![1]))
  const stepOf = (px: number, n: number): number => {
    let most = 0
    for (let g = 1; g <= n; g++) most = Math.max(most, px * (ramp(g / (n - early)) - ramp((g - 1) / (n - early))))
    return most
  }
  const frames = far.map((px) => {
    let n = D.least
    while (stepOf(px, n) > D.cap) n++
    return n
  })
  const stay = keys.map((_, i) => (i < keys.length - 1 ? D.still : 0))
  let spare = D.enter - D.off - frames.reduce((a, b) => a + b, 0) - stay.reduce((a, b) => a + Math.max(0, b - 1), 0)
  if (spare < 0) throw new Error(`step 1 script, one field: the dash needs ${-spare} frames more than ${D.enter - D.off} at ${D.cap} px a frame`)
  const order = far.map((px, i) => [px, i] as [number, number]).filter(([, i]) => i < keys.length - 1).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (let j = 0; spare > 0; j++, spare--) stay[order[j % order.length]![1]]!++
  const on: number[] = []
  const off: number[] = []
  let frame = D.off
  frames.forEach((n, i) => {
    on.push(frame + n)
    off.push(frame + n + Math.max(0, stay[i]! - 1))
    frame = off[i]!
  })
  return {
    keys, on, off, fastest: Math.max(...far.map((px, i) => stepOf(px, frames[i]!))),
    at(f: number): [number, number] {
      let i = 0
      while (i < keys.length - 1 && f > off[i]!) i++
      const from = i === 0 ? D.off : off[i - 1]!
      const u = ramp((f - from) / (on[i]! - early - from))
      // The swerve: off the line by so many px, to the side that is up the page
      const S = D.swerve
      const g = f - from - S.after
      const wide = i !== S.leg ? 0 : S.px * (g < S.rise + S.hold ? glide(g / S.rise) : 1 - glide((g - S.rise - S.hold) / S.fall))
      const lx = spots[i + 1]![0] - spots[i]![0], ly = spots[i + 1]![1] - spots[i]![1]
      const ll = Math.hypot(lx, ly) || 1
      const up = lx <= 0 ? 1 : -1
      return [spots[i]![0] + lx * u - (ly / ll) * up * wide, spots[i]![1] + ly * u + (lx / ll) * up * wide]
    }
  }
}

export function makePlanSolo(email: string): Plan {
  const moves: Move[] = []
  const clicks: [number, number][] = []
  const cues: Cue[] = []
  let x = HANDOFF.x
  let y = HANDOFF.y
  let free = 0
  const to = (t0: number, t1: number, tx: number, ty: number, o: MoveOptions = {}) => {
    if (t0 < free - 1e-6 || t1 <= t0) throw new Error(`step 1 script, one field: the move at ${t0} to ${t1} starts before ${free}`)
    moves.push({ t0, t1, x0: x, y0: y, x1: tx, y1: ty, arc: o.arc ?? 0, side: o.side ?? 0, ease: o.ease ?? 'smooth' })
    x = tx
    y = ty
    free = t1
  }
  const cue = (at: number, c: Omit<Cue, 'at'>) => cues.push({ at, ...c })
  const click = (t: number, seconds = 0.07) => clicks.push([t, t + seconds])
  const leap = (t0: number, t1: number, tx: number, ty: number, o: MoveOptions = {}) => {
    const far = Math.hypot(tx - x, ty - y)
    if (o.hop !== false) cue(t0, { hop: 1200 * (t1 - t0 + 0.05) })
    to(t0, t1, tx, ty, { arc: o.arc ?? Math.min(84, 12 + far * 0.13), side: o.side ?? 0, ease: o.ease ?? 'stomp' })
  }
  // aside: how far right of its usual spot the tip comes down, for a key whose legend must be read while it is pressed
  const stomp = (t0: number, t: number, seat: number, o: MoveOptions = {}, aside = 0) => {
    const p = keySpot(seat)
    leap(t0, t - 0.02, p.x + aside, p.y + (aside ? 4 : 0), o)
    click(t)
  }
  const nameOf = (ch: string): string => (ch === '@' ? 'at' : ch === '.' ? 'dot' : ch === ' ' ? 'space' : ch.toLowerCase())
  const seat = (name: string): number => seatIndex[name]!
  // The address as the film types it: the last letter wrong, so the form has its reason.
  const wrong = [...email.slice(0, -1) + 'n'].map(nameOf)
  const E = ONE.early

  // The strut to the Email field and the tap, as they were, a fifth of a second earlier
  const field = { x: FIELD_X + NEXT.on.x, y: FIELD_Y + 36 + sizes.field / 2 + NEXT.on.y }
  cue(0.52 - E, { act: 'confident' })
  cue(1.0 - E, { hop: STRUT.hop })
  to(1.0 - E, 1.0 - E + STRUT.seconds, field.x + STRUT.past.x, field.y + STRUT.past.y, { arc: 34, ease: 'out' })
  cue(STRUT.wind - E, { react: 'tap' })
  to(STRUT.wind - E + 0.01, STRUT.wind - E + 0.09, field.x + STRUT.back.x, field.y + STRUT.back.y, { ease: 'out' })
  to(1.45 - E, 1.49 - E, field.x, field.y, { ease: 'in' })
  click(FIRST.tap - E, 0.09)
  // The page opens under it: within three frames it jumps away from the well, up the page, off its feet, goes too far and comes half the way back
  const J = ONE.shy
  cue(J.at, { react: 'rear' })
  cue(J.at, { hop: J.hop })
  to(J.at, J.at + J.seconds, field.x + J.side, field.y - J.px, { arc: J.arc, ease: 'out' })
  to(J.at + J.seconds + 0.017, J.at + J.seconds + J.back, field.x + J.side, field.y - J.rest)
  // The keyboard comes up: it looks down at it, is jolted as the deck seats, and gathers itself. As it snaps upright its tip goes up the page by what the turn would let its body sink, so that it does not come nearer the deck.
  cue(ONE.gaze, { react: 'doubleTake' })
  to(ONE.gaze, ONE.gaze + J.turn, x, y - J.lift, { ease: 'out' })
  // The seat: thrown off its feet, a hop up the page and down again where it stood
  cue(ONE.seat, { react: 'flinch' })
  cue(ONE.seat, { hop: ONE.hop.up })
  to(ONE.seat, ONE.seat + ONE.hop.seconds, x, y, { arc: ONE.hop.arc, ease: 'line' })
  cue(ONE.ready, { react: 'anticipate' })

  // Slow keys under the turrets' entrance. Every frame named from here on is a frame of the film; F gives its second of the unit.
  const F = (frame: number): number => (frame - 1140) / 60
  const at = (name: string): { x: number; y: number } => keySpot(seat(name))
  const W = ONE.fire
  // A key under fire: the hop to it, and the click the moment the tip is over it. The key goes down when the arrow itself is on it, some frames later; the frames here are set so that it does on the frame the shots are written for.
  const hop = (span: number[], name: string, arc: number): void => {
    const p = at(name)
    leap(F(span[0]!), F(span[1]!), p.x, p.y, { arc })
    click(F(span[1]!) + 0.002)
  }
  for (let i = 0; i < 5; i++) {
    const [t0, t] = ONE.keys[i]!
    stomp(t0, t, seat(wrong[i]!), i === 1 ? { arc: 84 } : i === 2 ? { arc: 18 } : {})
  }
  cue(ONE.notice, { react: 'doubleTake' })
  cue(ONE.notice + 0.1, { act: 'nervous' })
  // The first blast, the left gun's ranging shot, bursts far off on that gun's own side: a start on L
  cue(F(W.first), { react: 'startle' })
  // c, and the first drawn dodge (Builder, December 2, 4:23 AM MT): it comes down over c and has not pressed it when the left gun's blast comes along the row at it; it steps off the key, up the page, the blast passes over c where it was and bursts on v, and it steps back and presses c
  const onC = at('c')
  leap(F(W.c[0]), F(W.c[1]), onC.x, onC.y, { arc: 84 })
  // The body is carried along a written path: the pointer is put, one sim step at a time, where the body's spring (the scared gait's) needs it
  const dt = 1 / config.sim.stepHz
  const K = ONE.dash.spring
  const carry = (from: number, till: number, place: (frame: number) => [number, number]): void => {
    let bx = x, by = y, bvx = 0, bvy = 0
    for (let n = Math.round(F(from) / dt); n <= Math.round(F(till) / dt); n++) {
      const [nx, ny] = place((n + 1) * dt * 60 + 1140)
      const wx = (nx - bx) / dt, wy = (ny - by) / dt
      const px = bx + ((wx - bvx) / dt + K.damp * bvx) / K.stiff
      const py = by + ((wy - bvy) / dt + K.damp * bvy) / K.stiff
      if (Math.abs(px - x) > 1e-9 || Math.abs(py - y) > 1e-9) to((n - 0.5) * dt, (n - 0.25) * dt, px, py, { ease: 'line' })
      bx = nx; by = ny; bvx = wx; bvy = wy
    }
  }
  const D = ONE.dodge
  const far = D.px[D.px.length - 1]!
  // (how far off c he is at a frame of the film: knots on whole frames, straight between them)
  const offC = (frame: number): number => {
    const knots = [0, ...D.px]
    const u = frame - D.off
    if (u <= 0) return 0
    if (u < D.px.length) return knots[Math.floor(u)]! + (knots[Math.floor(u) + 1]! - knots[Math.floor(u)]!) * (u - Math.floor(u))
    const v = frame - D.hold
    if (v <= 0) return far
    const home = [far, ...D.back]
    return v >= D.back.length ? 0 : home[Math.floor(v)]! + (home[Math.floor(v) + 1]! - home[Math.floor(v)]!) * (v - Math.floor(v))
  }
  const wayLong = Math.hypot(D.way[0], D.way[1])
  cue(F(D.off) - 0.034, { act: 'scared' })
  cue(F(D.off) - 0.017, { react: 'startle' })
  carry(D.off, D.hold + D.back.length + 1, (frame) => [onC.x + (D.way[0] / wayLong) * offC(frame), onC.y + (D.way[1] / wayLong) * offC(frame)])
  cue(F(D.burst), { react: 'flinch' })
  click(F(D.press) + 0.002)
  cue(F(D.calm), { act: 'nervous' })
  hop(W.a, 'a', 30)
  // On its way to n a blast bursts ahead of it: it pulls up, and goes round by the row below, a blast from the left gun behind it
  to(F(W.pull[0]), F(W.pull[1]), at('f').x - 24, at('f').y, { ease: 'out' })
  cue(F(W.rear), { react: 'rear' })
  to(F(W.round[0]), F(W.round[1]), at('v').x, at('v').y + 12, { arc: -12 })
  hop(W.n, 'n', 30)
  cue(F(W.jump), { react: 'jump' })
  hop(W.t, 't', 40)
  // On t: a burst at its side, a turn to the right gun, its back to the left one
  cue(F(W.proud), { act: 'proud' })
  cue(F(W.dust), { react: 'dustOff' })
  cue(F(W.look), { react: 'doubleTake' })
  // It has seen the blast: it shrinks three frames before it is struck
  cue(F(W.start), { react: 'flinch' })

  // The hit throws it off its key, away from the gun that fired; it lies where it lands, two blasts bursting beside it, until it scrambles up
  // The throw itself is the body's (src/cursor): the pointer is put where it will lie, `thrown` px along the row, and held there; the two blasts that burst beside it jolt it as it lies
  const c = at('t')
  to(ONE.struck, ONE.struck + ONE.fly, c.x + ONE.thrown[0], c.y + ONE.thrown[1], { ease: 'line' })
  cue(F(W.lie[0]), { react: 'flinch' })
  cue(F(W.lie[1]), { react: 'flinch' })
  cue(F(W.up), { act: 'scared' })
  // The dash: the rest of the address and Enter, key after key, still on each. The pointer is where the body's spring needs it, one sim step at a time.
  const dash = soloDash(email)
  carry(ONE.dash.off, ONE.dash.enter, (frame) => dash.at(frame))
  // Enter goes down `press` steps into its frame: the slab's shadow, the slab and both turrets then fall on the frames they are written for
  dash.on.forEach((frame, i) => click(F(frame) + ((i === dash.on.length - 1 ? ONE.dash.press : 1 - ONE.dash.early) - 0.5) * dt, ONE.dash.down))
  const submit = ONE.enter
  cue(submit + ONE.bow[0], { act: 'proud' })

  // The slab: a proud hop to the middle of the deck, its shadow over it, a start, and a stretched leap clear on to the bare page as it comes down
  leap(submit + ONE.bow[0], submit + ONE.bow[1], ONE.under.x, ONE.under.y, { arc: 46 })
  cue(submit + ONE.see2, { react: 'startle' })
  cue(submit + ONE.see2, { act: 'scared' })
  cue(submit + ONE.dive[0], { react: 'jump' })
  leap(submit + ONE.dive[0], submit + ONE.dive[1], ONE.clear.x, ONE.clear.y, { arc: 44, ease: 'out', hop: false })
  cue(submit + ONE.dive[1] + 0.2, { react: 'cower' })
  cue(submit + ONE.dive[1] + 0.3, { react: 'duck' })

  // What is left: a look out, a walk to the slab, a look up at the field and the ending it typed, and its temper
  cue(ONE.peek, { react: 'doubleTake' })
  to(ONE.look[0], ONE.look[1], ONE.at.x, ONE.at.y, { arc: 14 })
  cue(ONE.look[1] + 0.06, { act: 'exhausted' })
  cue(ONE.read, { react: 'doubleTake' })
  cue(ONE.fume, { act: 'angry' })
  cue(ONE.fume + 0.02, { react: 'fume' })

  // The fix: Backspace, M, Enter, each a whole key
  stomp(ONE.back[0], ONE.back[1], seat('backspace'), { arc: 56 }, ONE.beside[0])
  stomp(ONE.m[0], ONE.m[1], seat('m'), { arc: 60 }, ONE.beside[1])
  cue(ONE.done[0] - 0.08, { react: 'anticipate' })
  stomp(ONE.done[0], ONE.done[1], seat('enter'), { arc: 60 }, ONE.beside[2])

  const resume = planResume({ to, cue, hold: (t0, t1) => clicks.push([t0, t1]), free: () => free })
  cues.sort((p, q) => p.at - q.at)
  return { moves, clicks, cues, ...resume }
}

export function pointerAt(plan: Plan, time: number): Pointer {
  const m = plan.moves
  let down = false
  for (const c of plan.clicks) if (time >= c[0] && time < c[1]) down = true
  if (!m.length || time <= m[0]!.t0) return { x: m.length ? m[0]!.x0 : HANDOFF.x, y: m.length ? m[0]!.y0 : HANDOFF.y, down }
  let lo = 0
  let hi = m.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (m[mid]!.t0 <= time) lo = mid
    else hi = mid - 1
  }
  const s = m[lo]!
  if (time >= s.t1) return { x: s.x1, y: s.y1, down }
  const u = EASE[s.ease]((time - s.t0) / (s.t1 - s.t0))
  const bulge = 4 * u * (1 - u)
  return { x: s.x0 + (s.x1 - s.x0) * u + s.side * bulge, y: s.y0 + (s.y1 - s.y0) * u - s.arc * bulge, down }
}
