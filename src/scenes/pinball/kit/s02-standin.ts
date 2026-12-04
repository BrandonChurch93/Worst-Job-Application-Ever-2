// STAND-INS of sequence 2 (pin_s02's own kit file; it is deleted when the real things are here). NOTHING IN THIS FILE IS THE TAKE, THE PATH, THE LENS OR A POSE.
// It lets sequence 2 draw before span 2 of the pinball builder's path and pin_lens's lens are on GitHub.
// 1. A ball for the frames the path has not built: a made-up way between the take's own names (their frames are the take's targets), with the lists the
//    path will decide (cupHit.2 on, chuteRail.2 on) made up between them. It has the shape of kit/path.ts: ballAt, namesLike.
// 2. A lens for the four views of the choreography and lens notes 1, rough.
import { toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { BALL, FLIP, FLIP_REACH, MID, TIER_Y, floorZ, table } from '../../../table/layout'
import { FPS, at } from '../clock'
import take from '../take.json'
import type { Ball, Named } from './path'

const Y1 = TIER_Y[1]!, Y2 = TIER_Y[2]!, F1 = floorZ(1), F2 = floorZ(2)
const cup = (k: number): { id: string; c: readonly number[] } => table.bumpers.filter((b) => b.tier === 1)[k - 1]!
// The middle of the three cups, and how near the ball's middle comes to a cup's.
const HEART = [MID, Y1 + 3.83], REACH = 1.25
// A place where the ball touches a cup, by the angle from the cup's middle (0 to the right, a quarter turn down the page).
const touch = (k: number, deg: number): [number, number, string] => {
  const c = cup(k), a = (deg * Math.PI) / 180
  return [c.c[0]! + REACH * Math.cos(a), c.c[1]! + REACH * Math.sin(a), c.id]
}
// The made-up round of the cups, from the take's own landing (on the second cup, from above).
const ROUND: [number, number, string][] = [[10.49, Y1 + 2.11, cup(2).id], touch(1, -60), touch(1, 160), touch(3, 150), touch(3, 90), touch(3, 30), touch(2, 20), touch(2, -90)]
// THE STORM: how many frames it lasts, and the rattle in the notch between the second cup and the third, on the right: he is thrown from the one's
// flank to the other's and back, about 35 blows a second at his speed (T33, point 1).
const STORM = { frames: 40 }
const RATTLE: [number, number, string][] = [touch(2, 60), touch(3, 5)]
// HIS SPEED (the director, 2:33 AM MT Dec 4: a stand-in runs at his speed between the names and ends early; it never stretches a short way over a
// target). In balls a frame: the take's full speed is 10 of 10; he lands at about 9 and is at 10 from the storm on.
const FULL = take.full / FPS, SPEED = { land: 0.9, top: 1 }
const speedAt = (n: number): number => FULL * (SPEED.land + (SPEED.top - SPEED.land) * Math.min(1, Math.max(0, (n - at('officeLand')) / (at('stormStart') - at('officeLand')))))
// Frames between two blows at the landing and from cupsFast on (the choreography: about 4 blows a second, quickening to about 8); from the storm on the
// cups throw him as fast as he crosses between them. The longer gaps are longer ways: a blow lobs him out from the cups and he comes back at his speed.
const GAP = { slow: 15, fast: 7.5 }
// How high a lob lifts him for each ball it throws him out, and the six frames of air: how high he hangs over the cups before the triple kick.
const LOB = { up: 0.3, air: 1.1 }
// The way after the kick, in balls: how near his middle comes to the middle of the flipper's tip and at what angle from it (radians, 0 to the right,
// negative up the page); how far right of the middle the knock throws him at the edge; the edge, down from the head of the Office board; where he lands
// on the Street (right of the middle, down from the head of the Street board); and how near his middle comes to the slingshot's face.
const WAY = { knock: 0.76, knockAt: -0.35, thrown: 0.15, edge: 11.05, land: [1.3, 2.85], strike: 0.57 }
// A LEG of the way: the frame he leaves on, the frame he arrives on (either may lie between two frames), and the way itself as places with the length run so far.
interface Leg { from: number; to: number; way: [number, number, number, number][] }
const STEPS = 24
const leg = (from: number, a: number[], b: number[], out: number, up: number, speed: number): Leg => {
  const way: [number, number, number, number][] = []
  let run = 0
  for (let k = 0; k <= STEPS; k++) {
    const u = k / STEPS, x = a[0]! + (b[0]! - a[0]!) * u, y = a[1]! + (b[1]! - a[1]!) * u, arc = 4 * u * (1 - u)
    const d = Math.hypot(x - HEART[0]!, y - HEART[1]!) || 1
    const p: [number, number, number] = [x + ((x - HEART[0]!) / d) * out * arc, y + ((y - HEART[1]!) / d) * out * arc, (a[2] ?? F1) + ((b[2] ?? F1) - (a[2] ?? F1)) * u + up * arc]
    const last = way[way.length - 1]
    if (last) run += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2])
    way.push([p[0], p[1], p[2], run])
  }
  return { from, to: from + run / speed, way }
}
const along = (l: Leg, n: number): [number, number, number] => {
  const want = (l.way[STEPS]![3] * Math.min(1, Math.max(0, (n - l.from) / (l.to - l.from || 1))))
  let k = 1
  while (k < STEPS && l.way[k]![3] < want) k++
  const a = l.way[k - 1]!, b = l.way[k]!, u = (want - a[3]) / (b[3] - a[3] || 1)
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
}
// THE WAY, leg by leg. The cups: blow to blow until the take's tripleAir; then the lob over the cups (the six frames of air) down to the third cup's
// underside, where all three fire; then the way after the kick (below).
const legs: Leg[] = []
const hits: { n: number; id: string }[] = []
const own: Record<string, number> = {}
{
  // The storm is the rattle in the notch, 30 to 45 frames and no longer (T33, point 1): the stand-in's is STORM.frames long, and its air begins there.
  const fast = at('cupsFast'), storm = at('stormStart'), air = storm + STORM.frames, land = at('officeLand')
  let n = land, i = 0, on = ROUND[0]!
  while (n < air) {
    // Before the storm he goes the round of the cups; in it he rattles from one cup's flank to the other's across the notch on the right.
    const b = n >= storm ? RATTLE[i % 2]! : ROUND[(i + 1) % ROUND.length]!, v = speedAt(n)
    const a = on
    hits.push({ n: Math.round(n), id: a[2] })
    const chord = Math.hypot(b[0] - a[0], b[1] - a[1])
    const gap = n >= storm ? 0 : n < fast ? GAP.slow - ((GAP.slow - GAP.fast) * (n - land)) / (fast - land) : GAP.fast
    // How far out the lob must go for the way to be as long as his speed makes it in `gap` frames (a bow's length: the chord and 8/3 of the rise squared over it).
    const out = Math.sqrt(Math.max(0, (3 * chord * (gap * v - chord)) / 8))
    // The blow that throws him into the notch lobs him over the cups between.
    const l = leg(n, [a[0], a[1]], [b[0], b[1]], out, n >= storm && !RATTLE.includes(a) ? LOB.air : LOB.up * out, v)
    legs.push(l)
    n = l.to
    on = b
    i++
  }
  const last = on
  hits.push({ n: Math.round(n), id: last[2] })
  own.tripleAir = Math.round(n)
  const under = [MID, cup(3).c[1]! + REACH, F1]
  const lob = leg(n, [last[0], last[1]], under, 0, LOB.air, FULL)
  legs.push(lob)
  own.tripleKick = Math.round(lob.to)
  // THE WAY AFTER THE KICK (the director's ruling T33, point 2): down the middle; he clips the LEFT dead Office flipper's tip (a dead knock, thrown a
  // little right); over the board's edge; he lands on the Street; the RIGHT Street slingshot cracks him across; sideways to the firehouse's front,
  // where the door shuts on him: he ends before the door, at the mouth, and is not moved up into the bay (T33, point 4). No rail, no tow. [the name of the place, across, down the page, up (the ball's lowest point), how high the leg bows].
  const left = table.flippers.find((f) => f.tier === 1 && f.side === 'left')!, hang = (FLIP.rest * Math.PI) / 180
  const tip = [left.pivot[0] + FLIP_REACH * Math.cos(hang), left.pivot[1] + FLIP_REACH * Math.sin(hang)]
  const sling = table.slings.find((g) => g.id === 'street.sling.right')!
  const face = [(sling.a[0] + sling.c[0]) / 2, (sling.a[1] + sling.c[1]) / 2], along2 = Math.hypot(sling.c[0] - sling.a[0], sling.c[1] - sling.a[1])
  // The slingshot's face looks to the left and up the page; he strikes its middle.
  const out2 = [-(sling.c[1] - sling.a[1]) / along2, (sling.c[0] - sling.a[0]) / along2]
  const house = table.holds.find((h) => h.id === 'street.firehouse')!
  const FALL: [string, number, number, number, number][] = [
    ['try2Pass', tip[0]! + WAY.knock * Math.cos(WAY.knockAt), tip[1]! + WAY.knock * Math.sin(WAY.knockAt), F1, 0],
    ['edge2', MID + WAY.thrown, Y1 + WAY.edge, F1, 0],
    ['streetLand', MID + WAY.land[0]!, Y2 + WAY.land[1]!, F2, (F1 - F2) / 4],
    ['slingCrack', face[0]! + out2[0]! * WAY.strike, face[1]! + out2[1]! * WAY.strike, F2, 0],
    ['s03', house.mouth![0]!, house.mouth![1]!, F2, 0]
  ]
  let from = lob.to, a = under
  for (const k of FALL) {
    const b = [k[1], k[2], k[3]]
    const l = leg(from, a, b, 0, k[4], FULL)
    legs.push(l)
    own[k[0]] = Math.round(l.to)
    from = l.to
    a = b
  }
  own.houseSlam = own.s03!
  // The one view of the fall is cut INTO on the triple kick's own frame (the director's ruling T32, point 3) and is not cut again before the border (T35).
  own['shot2.4'] = own.tripleKick!
}
/** The stand-in's own frame of a name: where its ball arrives. A name it does not move is the take's. */
export const frameOf = (name: string): number => own[name] ?? at(name)
const named = (name: string, n: number, id: string): Named => ({ name, n, t: n / FPS, kind: 'blow', id })
const lists: Record<string, Named[]> = {
  cupHit: hits.map((h, i) => named(`cupHit.${i + 1}`, h.n, h.id)),
  chuteRail: []
}
export const namesLike = (stem: string): Named[] => lists[stem] ?? []

const place = (n: number): [number, number, number] => {
  const first = legs[0]!, end = legs[legs.length - 1]!
  if (n <= first.from) { const p = first.way[0]!; return [p[0] - (first.from - n) * 0.1, p[1] - (first.from - n) * 0.55, F1 + (first.from - n) * 0.05] }
  if (n >= end.to) { const p = end.way[STEPS]!; return [p[0], p[1], p[2]] }
  return along(legs.find((l) => n < l.to)!, n)
}
export const ballAt = (n: number): Ball => {
  const p = place(n), q = place(n - 0.5), r = place(n + 0.5)
  const vx = (r[0] - q[0]) * FPS, vy = (r[1] - q[1]) * FPS, vz = (r[2] - q[2]) * FPS
  const st = n >= own.s03! ? 'held' : n >= own.streetLand! ? 'roll' : n >= own.edge2! ? 'air' : n >= own.tripleKick! ? 'roll' : hits.some((h) => Math.abs(h.n - n) < 1) ? 'cup' : 'air'
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st, fire: 'none', rate: 1 }
}

// THE STAND-IN LENS. `ball` is where he is (the caller gives the path's place, built or stand-in).
const px = (v: number): number => v * BALL
const look = (eye: number[], to: number[], fov: number): CameraPose => ({ eye: toWorld(px(eye[0]!), px(eye[1]!), px(eye[2]!)), target: toWorld(px(to[0]!), px(to[1]!), px(to[2]!)), up: [0, 0, 1], fov })
const mix = (a: number[], b: number[], u: number): number[] => a.map((v, i) => v + (b[i]! - v) * u)
const ease = (u: number): number => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c) }
const FOV = 30
// The cups' one view: the middle of the three cups, how far the aim goes with him, how steeply the lens looks down (degrees), how far to the side it
// stands (balls), and his glass's share of the frame's height at the landing, at the fastest passing and in the storm.
const CUPS = { at: [MID, Y1 + 3.9, F1 + 0.5], follow: 0.8, rise: 74, side: 0.5, size: [0.2, 0.25, 0.33] }
// How many frames the cups' view takes to close in as the first lightning strikes.
const CLOSE = 36
// THE ONE VIEW OF THE FALL (the director's rulings T32, T33 and T35): cut into on the triple kick's frame, it is not cut again before the firehouse's
// kick. He comes at the lens between the dead flippers; the lens goes over the edge and down with him, is down on the Street on the slingshot's side
// looking back up, the left dead flipper above him; it swings with him as the right Street slingshot cracks him across and comes to rest on the
// firehouse's front as the door shuts on him, the door in the middle of the frame. Where the eye is on each of four names (across, down the page, up,
// in balls); the lens's angle; over how many frames each side of n the aim is the mean of his places (so the swing is a swing and not a snap); how far
// the aim leans from him to the left flipper's tip before the crack; and the door's middle, where the aim rests.
const FALL = {
  eye: { tripleKick: [MID + 2.4, Y1 + 11.4, F1 + 2.8], edge2: [MID + 2.8, Y2 + 4.6, F2 + 3.2], slingCrack: [MID + 2.4, Y2 + 10.9, F2 + 3.2], s03: [MID - 2.9, Y2 + 9.2, F2 + 2] } as Record<string, number[]>,
  fov: 36, mean: 2, lean: 0.34, door: [5.05, Y2 + 3.85, F2 + 0.6]
}
const FALL_KEYS = ['tripleKick', 'edge2', 'slingCrack', 's03']
// The eye of the fall's view: one curve through the four places, at rest on the last (a cubic through each pair with the slope of its neighbours).
const fallEye = (n: number): number[] => {
  const t = FALL_KEYS.map((k) => frameOf(k)), p = FALL_KEYS.map((k) => FALL.eye[k]!)
  if (n <= t[0]!) return p[0]!
  if (n >= t[3]!) return p[3]!
  let i = 0
  while (n >= t[i + 1]!) i++
  const slope = (j: number): number[] => (j === 3 ? [0, 0, 0] : j === 0 ? p[0]!.map((v, c) => (p[1]![c]! - v) / (t[1]! - t[0]!)) : p[j]!.map((_, c) => (p[j + 1]![c]! - p[j - 1]![c]!) / (t[j + 1]! - t[j - 1]!)))
  const h = t[i + 1]! - t[i]!, u = (n - t[i]!) / h, m0 = slope(i), m1 = slope(i + 1)
  const a = 2 * u * u * u - 3 * u * u + 1, b = u * u * u - 2 * u * u + u, c = -2 * u * u * u + 3 * u * u, d = u * u * u - u * u
  return p[i]!.map((v, k) => a * v + b * h * m0[k]! + c * p[i + 1]![k]! + d * h * m1[k]!)
}
type Where = { x: number; y: number; z: number }
export const standInLens = (n: number, ballOf: (n: number) => Where): CameraPose => {
  const b = ballOf(n), ball = [b.x, b.y, b.z + 0.5]
  if (n >= frameOf('tripleKick')) {
    let mean = [0, 0, 0]
    for (let k = -FALL.mean; k <= FALL.mean; k++) { const w = ballOf(Math.max(frameOf('tripleKick'), n + k)); mean = [mean[0]! + w.x, mean[1]! + w.y, mean[2]! + w.z + 0.5] }
    mean = mean.map((v) => v / (2 * FALL.mean + 1))
    const left = table.flippers.find((f) => f.tier === 1 && f.side === 'left')!
    const lean = FALL.lean * (1 - ease((n - frameOf('slingCrack') + 4) / 8))
    const rest = ease((n - frameOf('slingCrack')) / (frameOf('s03') - frameOf('slingCrack')))
    const aim = mix(mix(mean, [left.pivot[0] + FLIP_REACH, left.pivot[1], F1], lean), FALL.door, rest * rest)
    return look(fallEye(n), aim, FALL.fov)
  }
  // THE CUPS, ONE VIEW (T28 points 1, 2, 3, 5): from the flippers' side and high enough to see over the cups, it travels with him and presses in as the
  // blows quicken: his glass a fifth of the frame's height at the landing, a quarter by the fastest passing, a third in the storm.
  const size = CUPS.size[0]! + (CUPS.size[1]! - CUPS.size[0]!) * ease((n - at('officeLand')) / (at('cupsFast') - at('officeLand'))) + (CUPS.size[2]! - CUPS.size[1]!) * ease((n - at('stormStart')) / CLOSE)
  const far = 1 / (2 * size * Math.tan((FOV * Math.PI) / 360)), rise = (CUPS.rise * Math.PI) / 180
  const aim = mix(CUPS.at, ball, CUPS.follow)
  return look([aim[0]! + CUPS.side, aim[1]! + far * Math.cos(rise), aim[2]! + far * Math.sin(rise)], aim, FOV)
}

// THE LENS KIT ON THE TAKE, for this span's own draws until pin_lens binds his kit to the pinball builder's take (today kit/lens/index.ts reads its own
// stand-in at the choreography's frames). A take of the shape the lens kit reads (kit/lens/take.ts), made of the reader a caller hands in; the lens kit's
// names on the left, the take's on the right. A name the take does not have yet is put before the span (`early`) or far after it.
const LENS_NAMES: Record<string, string> = { seq1: 's01', seq2: 's02', lightning1: 'stormStart', firehouseSlam: 's03', firehouseKick: 'houseKick' }
const LENS_EARLY = ['shot1.4']
const LENS_FAR = 100000
export const lensTake = <B>(reader: { frameOf(name: string): number; ballAt(n: number): B; takeLength: number }, ballOf: (n: number) => B): { frameOf(name: string): number; ballAt(n: number): B; takeLength: number } => ({
  frameOf: (name) => {
    try {
      return reader.frameOf(LENS_NAMES[name] ?? name)
    } catch {
      return LENS_EARLY.includes(name) ? reader.frameOf('s02') : LENS_FAR
    }
  },
  ballAt: ballOf,
  takeLength: reader.takeLength
})
