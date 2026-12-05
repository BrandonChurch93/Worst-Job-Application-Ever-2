// STAND-IN (pin_s04) of the pinball builder's reader of the take: the same names and the same shape as he stated them at 1:56 AM MT, December 4
// (frameOf, ballAt, timeAt, rateAt, trackAt, steelAt, namesOf, namesLike, takeLength). Nothing here is the take: the ball goes on straight lines and on the
// table's own rails at his speed, so that the sequence's files draw before the take's path reaches the span. The pinball
// builder's take.ts replaces this file whole; no cell reads anything from here but through these names.
import { FPS, at, has } from '../clock'
import * as path from './path'
import { FLIP, FLIP_REACH, TIER_Y, floorZ, railAt, railLength, railOf, table } from '../../../table/layout'

// THE STAND-IN'S FRAMES (the director's order of 2:33 AM MT, December 4: a stand-in path runs at HIS SPEED between the names and ENDS EARLY; it does
// not stretch a few frames of way over the old targets). Only the span's first frame is the take's (`s04`). Every later name of the span is counted
// here from the way between two places and his speed on it, so the span is as long as his way makes it. A name outside the span is the take's own.
// (Each name of the take is asked before it is read, order 698: a border the take does not name answers 0.)
export const takeLength = has('out') ? at('out') : 0
// The named numbers of the stand-in's plan. Speeds 0 to 10 as the choreography (v3.1) writes them; the rest in frames.
export const PLAN = {
  // His speed: across the Street to the wire; up the wire (the climb takes it); down the coil (the fall gives it back); off the coil through both banks
  // to the sign; thrown back off the sign; kicked back up by the right slingshot.
  street: 10, wire: [10, 7], coil: [7, 8], shot: 8, offSign: 6, kick: 7,
  // A steel ball's speed out of the firehouse's doors.
  steel: 6,
  // The three steel blows fall at one rhythm; the cut into the near view falls this long before the third (lens notes 2: 6 to 8).
  rhythm: 10, cutBefore: 7,
  // THE DARK (ruling T46): the third blow DRIVES HIM BACK down the slope at the blow's own speed, and he is against the dead flipper this long after
  // it; there he lies, seen held, while the lamps die. The lamps snap out this long after the third blow (ruling R9).
  driven: 8, lit: 12,
  // The three plunks: the first this long after the lamps go out, then at this rhythm. He goes fourth: click2 falls this long after the third plunk.
  plunk: 2, plunks: 8, fourth: 2,
  // The raised flipper has him still this long after the click; the cut to the view over his shoulder falls this long after the click (T31: the view
  // stays at least 9 frames on the flipper's answer).
  catch: 8, afterClick: 10,
  // click2: the dead flipper is up in this many frames, the click's own frame the first. click3: through the hold, from the door's light, the flipper
  // winds down under him by this many degrees (the spring winding: something moves on every frame, T43); it swings up over `swing` frames, the
  // click's own frame the first, and the swing throws him (T31 b; a blow is in the picture two frames running, T48 point 6).
  rise: 2, wind: 18, swing: 2,
  // Thrown by click3 he goes this many balls a frame (speed 10), and is the fifth piece's this long after it. The cut into the near view of 4.1
  // lies this long after slingWire (T56 b). The take has him this long after coilOut, down the lane (T56). The held flipper drops over this many
  // frames when he has left its tip (T61).
  thrown: 0.6, out: 2, cutAfter: 4, lane: 2, fall: 4,
  // The held flipper gives this many degrees under him (T61's give, the builder's plan number). HQ's door lights this long after the cut into the
  // hold, and the wind-up begins this long after the light, when he has answered it (T63 a).
  give: 3, light: 8, answer: 10,
  // The coil is measured in this many steps (see onCoil).
  coilSteps: 800,
  // The hold in the crook, click to click (one second, the choreography's law 2); the lamp over HQ's door lights this long before the second click of it.
  hold: 60
}
const FULL = path.take.full / 10
// Is the take's first half laid (T56)? Then from s04 to coilOut the names and the ball are the take's own.
const lawful = (): boolean => ['slingWire', 'wireOn', 'coilIn', 'coilOut'].every((x) => x in path.take.frames) && has('s04') && path.take.frames['s04'] === at('s04')
// Is the WHOLE span laid in the take (way C, rulings T69 and T81: the held flipper, two banks, the sign, ONE steel ball square on him, the drop,
// click2 the save, click3)? Then every name of the span, the ball, the steel ball and every track are the take's own, and nothing below is asked.
// (T87: the wire, the coil and the held flipper leave the take when the new way is laid, so none of their names is asked here: only what stands.)
const WHOLE = ['s04', 'signHit', 'steelOut', 'steelHit', 'click2', 'click3', 's05']
export const whole = (): boolean => WHOLE.every((x) => x in path.take.frames)
const taken = (n: number): P => { const b = path.ballAt(n); return [b.x, b.y, b.z] }
const framesFor = (way: number, v0: number, v1 = v0): number => Math.max(1, Math.round((way / (((v0 + v1) / 2) * FULL)) * FPS))
let counted: Record<string, number> | null = null
const frames = (): Record<string, number> => {
  if (counted) return counted
  const F: Record<string, number> = {}
  const way = (a: P, b: P): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  let n = has('s04') ? at('s04') : 0
  F['s04'] = n
  if (whole()) {
    // THE TAKE'S OWN CLOCK for the whole span. One name stays this sequence's: the cut into the near view of 4.1, after slingWire (T56 b, T82).
    const t = path.take.frames
    for (const [name, f] of Object.entries(t)) if (f >= t['s04']! && f <= t['s05']!) F[name] = f
    // T87, T91 A: with the wire and the coil cut there is no slingWire and no shot 4.1, 4.2 or 4.3 in the take: no cut from houseKick to the sign, the
    // first cut after click1 is shot4.4. The lens kit still asks for the three names, so they answer with shot4.4's frame: three views of no length,
    // and sequence 3's last view goes on over the border to that cut. A stand-in of names only; it falls away when the lens kit asks no more.
    if ('slingWire' in t) F['shot4.1'] = t['slingWire']! + PLAN.cutAfter
    else for (const name of ['shot4.1', 'shot4.2', 'shot4.3']) if (!(name in t)) F[name] = t['shot4.4'] ?? t['s04']!
    counted = F
    return F
  }
  if (lawful()) {
    // T56: THE TAKE'S FIRST HALF (the pinball builder's head 9e82a90e): from s04 to coilOut the names and the ball are the take's own, and the cut
    // into the near view of 4.1 lies after slingWire (T56 b). He is the take's for `lane` frames more, down the right inlane to its floor.
    const t = path.take.frames
    F['slingWire'] = t['slingWire']!
    F['shot4.1'] = F['slingWire'] + PLAN.cutAfter
    F['wireOn'] = t['wireOn']!
    F['coilIn'] = F['shot4.2'] = t['coilIn']!
    F['coilOut'] = F['shot4.3'] = n = t['coilOut']!
    F['laneFloor'] = n += PLAN.lane
  } else {
    F['shot4.1'] = n
    F['wireOn'] = n += framesFor(way(FLICK, W0), PLAN.street)
    F['coilIn'] = F['shot4.2'] = n += framesFor(railLength(railOf('highway')), PLAN.wire[0]!, PLAN.wire[1]!)
    F['coilOut'] = F['shot4.3'] = n += framesFor(railLength(railOf('spiral')), PLAN.coil[0]!, PLAN.coil[1]!)
    F['laneFloor'] = n += framesFor(way(FOOT, MOUTH), PLAN.shot)
  }
  // T61: THE HELD FLIPPER IS A RAMP. Out of the lane's mouth onto the raised right Street flipper, along it, off its tip onto the left slingshot's face.
  const ramp = rampWay()
  F['heldOn'] = n + framesFor(way(ramp[0]!, ramp[1]!), PLAN.shot)
  F['heldOff'] = n + framesFor(way(ramp[0]!, ramp[1]!) + way(ramp[1]!, ramp[2]!), PLAN.shot)
  F['bank.1'] = n += framesFor(way(ramp[0]!, ramp[1]!) + way(ramp[1]!, ramp[2]!) + way(ramp[2]!, ramp[3]!), PLAN.shot)
  F['bank.2'] = n += framesFor(way(BANK1, BANK2), PLAN.shot)
  F['signHit'] = n += framesFor(way(BANK2, SIGN), PLAN.shot)
  F['kickBack'] = F['houseDoors'] = n += framesFor(way(SIGN, BANK2), PLAN.offSign)
  const hit1 = n + framesFor(way(BANK2, MEET1), PLAN.kick), hits = [hit1, hit1 + PLAN.rhythm, hit1 + 2 * PLAN.rhythm], meets = [MEET1, MEET2, MEET3]
  hits.forEach((h, i) => {
    F[`steelHit.${i + 1}`] = h
    F[`steelOut.${i + 1}`] = Math.max(F['houseDoors']! + 2 + i, h - framesFor(way(DOORS, meets[i]!), PLAN.steel))
  })
  const hit3 = hits[2]!
  F['shot4.4'] = hit3 - PLAN.cutBefore
  F['heRolls'] = hit3
  F['flipperOn'] = hit3 + PLAN.driven
  F['lampsOut'] = hit3 + PLAN.lit
  for (let i = 0; i < 3; i++) F[`steelDrain.${i + 1}`] = F['lampsOut']! + PLAN.plunk + i * PLAN.plunks
  F['click2'] = F['steelDrain.3']! + PLAN.fourth
  F['catchHeld'] = F['click2']! + PLAN.catch
  F['shot4.5'] = F['click2']! + PLAN.afterClick
  F['click3'] = F['click2']! + PLAN.hold
  // T63 a: he lands pointing as he came; THEN the door lights, he answers it, and from `windUp` the wind-up builds to click3.
  F['doorLit'] = F['shot4.5']! + PLAN.light
  F['windUp'] = F['doorLit']! + PLAN.answer
  // T60: click3 bats him straight up the middle. T74: the border lies on click3 + 2 (burstStreet): this span ends on the bat's first frame.
  F['s05'] = F['click3']! + PLAN.out
  counted = F
  return F
}
// Has the stand-in or the take a frame of this name?
export const hasFrame = (name: string): boolean => name in frames() || has(name)
export const frameOf = (name: string): number => frames()[name] ?? at(name)
// THE TAKE'S FRAME THAT ANSWERS A FRAME OF THE STAND-IN: for a kit that reads the take by its names (the table's lights, the table's parts). An event of
// the span falls on its own frame of the take; between two events the take's frames run evenly. Outside the span the take's frame is the scene's.
// When the take's path reaches the span, the stand-in's frames are the take's and this is n itself.
const TIED = ['s04', 'coilIn', 'coilOut', 'signHit', 'kickBack', 'steelHit.1', 'steelHit.2', 'steelHit.3', 'lampsOut', 'steelDrain.1', 'steelDrain.2', 'steelDrain.3', 'click2', 'doorLit', 'click3', 's05']
export const takeFrame = (n: number): number => {
  if (whole()) return n
  // Only the names both have, and only those in the same order in both.
  const ties: [number, number][] = []
  for (const name of TIED) {
    if (!has(name)) continue
    const mine = frameOf(name), its = at(name), last = ties[ties.length - 1]
    if (!last || (mine > last[0] && its > last[1])) ties.push([mine, its])
  }
  const first = ties[0], last = ties[ties.length - 1]
  if (!first || !last || n <= first[0]) return n
  if (n >= last[0]) return last[1] + (n - last[0])
  for (let i = 0; i + 1 < ties.length; i++) {
    const a = ties[i]!, b = ties[i + 1]!
    if (n < b[0]) return Math.min(b[1] - 1, a[1] + Math.round(((n - a[0]) * (b[1] - a[1])) / (b[0] - a[0])))
  }
  return n
}
// The name the take has for an event, or null while it has none (a sound can hang only on a name of the take).
export const takeName = (name: string): string | null => (has(name) ? name : null)
export type Named = path.Named
export const namesOf = (kind: string): Named[] => path.namesOf(kind)
export const namesLike = (stem: string): Named[] => path.namesLike(stem)
export const timeAt = (n: number): number => n / FPS
export const rateAt = (_n: number): number => 1

type P = [number, number, number]
const Y2 = TIER_Y[2]!
const F2 = floorZ(2)
const mix = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const span = (n: number, a: string, b: string): number => clamp((n - frameOf(a)) / (frameOf(b) - frameOf(a)))
// The coil by its TRUE length: the old table measures a rail flat (in x and y), and the coil's foot falls steeply, so by the flat measure he fell 1.3
// balls in his last frame on it (a double picture at the coil's mouth). Here the coil is measured in all three, once, and asked by its share of that.
let coil: { at: P[]; way: number[] } | null = null
const onCoil = (share: number): P => {
  if (!coil) {
    const r = railOf('spiral'), flat = railLength(r), at: P[] = [], way: number[] = []
    for (let k = 0; k <= PLAN.coilSteps; k++) {
      const q = railAt(r, (flat * k) / PLAN.coilSteps), here: P = [q.x, q.y, q.z], last = at[k - 1]
      way.push(last ? way[k - 1]! + Math.hypot(here[0] - last[0], here[1] - last[1], here[2] - last[2]) : 0)
      at.push(here)
    }
    coil = { at, way }
  }
  const want = coil.way[coil.way.length - 1]! * clamp(share)
  let k = 1
  while (k < coil.way.length - 1 && coil.way[k]! < want) k++
  const a = coil.way[k - 1]!, b = coil.way[k]!
  return mix(coil.at[k - 1]!, coil.at[k]!, b > a ? (want - a) / (b - a) : 0)
}
const onRail = (id: string, share: number): P => {
  const r = railOf(id), p = railAt(r, railLength(r) * clamp(share))
  return [p.x, p.y, p.z]
}

// The right Street flipper, in degrees (25 hanging, -25 up): on its way down at the border, up at click.2, a dip and a snap at click.3.
const flipper5 = (n: number): number => {
  const c1 = frameOf('click1'), c2 = frameOf('click2'), c3 = frameOf('click3')
  // T61: click1's press is HELD: up from click1 until he has ridden it off its tip; then it drops, dead.
  if (n < c2) return n < c1 ? FLIP.rest : FLIP.up + (FLIP.rest - FLIP.up) * clamp((n - frameOf('heldOff') + 1) / PLAN.fall) + PLAN.give * Math.sin(Math.PI * clamp((n - frameOf('heldOn') + 1) / (frameOf('heldOff') - frameOf('heldOn') + 1))) * (n < frameOf('heldOff') ? 1 : 0)
  // click3: THE FLIPPER ANSWERS ON THE CLICK'S OWN FRAME (T31): wound down under him through the hold, it swings up over the click's frame and the next, and the swing throws him (T31 b).
  const lit = frameOf('windUp')
  if (n < lit) return FLIP.rest + (FLIP.up - FLIP.rest) * clamp((n - c2) / PLAN.rise)
  if (n < c3) { const u = clamp((n - lit + 1) / (c3 - lit)); return FLIP.up + PLAN.wind * u * u * (3 - 2 * u) }
  return FLIP.up + PLAN.wind * (1 - clamp((n - c3) / PLAN.swing))
}
const RIGHT = table.flippers.find((f) => f.tier === 2 && f.side === 'right')!
// Where a ball lies on the right Street flipper, `along` balls from its pivot, at the flipper's angle on that frame.
const flipperSpot = (degrees: number, along: number): P => {
  // He lies against the flipper's up-table side: the flipper is as wide as FLIP.radius at its pivot and as FLIP.tip at its tip.
  const a = (degrees * Math.PI) / 180, off = FLIP.radius + (FLIP.tip - FLIP.radius) * clamp(along / FLIP_REACH) + 0.5
  return [RIGHT.pivot[0] - along * Math.cos(a) - off * Math.sin(a), RIGHT.pivot[1] + along * Math.sin(a) - off * Math.cos(a), F2]
}
const onFlipper = (n: number, along: number): P => flipperSpot(flipper5(n), along)
const W0 = onRail('highway', 0)
const FOOT = onRail('spiral', 1)
// The floor of the right inlane's mouth, where the take's first half leaves him (T56), and the mouth of the chute in the Street's top wall (T60).
const MOUTH: P = [14.6, Y2 + 7.72, F2]
// (the foot of the ramp in the Street's top wall, as the fifth piece's stand-in has it)
const CHUTE: P = [10, Y2 + 0.9, F2]
// T61's way: from the lane's mouth (the take's own place there once it is laid) onto the raised flipper at its pivot's end, to its tip, to the left
// slingshot's face.
const rampWay = (): P[] => [lawful() ? taken(path.take.frames['coilOut']! + PLAN.lane) : MOUTH, flipperSpot(FLIP.up, 0), flipperSpot(FLIP.up, FLIP_REACH), BANK1]
const FLICK: P = [W0[0] + 3.43, W0[1] + 2.43, F2]
// (T61's give: he meets the left slingshot's FACE here, the pinball builder's measure in the sim.)
const BANK1: P = [6.83, Y2 + 5.81, F2]
const BANK2: P = [12.89, Y2 + 6.22, F2]
const SIGN: P = [4.6, Y2 + 4.35, F2]
const MEET1: P = mix(BANK2, SIGN, 0.6)
const MEET2: P = [9.9, Y2 + 6.45, F2]
const MEET3: P = [11.9, Y2 + 7.15, F2]
const DOORS: P = [5.05, Y2 + 4.25, F2]
const DRAIN: P = [10, Y2 + 10.9, F2 - 0.6]
// A steel ball's way past him: left of the right flipper's tip, then the gap between the two flippers' tips.
const PAST: P = [10.3, Y2 + 8.6, F2]
const GATE: P = [10, Y2 + 10.0, F2]
const CROOK = 1.9
// How far from its pivot he lands on the dead flipper, and how far he has rolled along it at the click, in balls.
const LAND = 1.0
const CLICKED = 1.9

const place = (n: number): P => {
  const f = frameOf
  if (lawful() && n < f('laneFloor')) return taken(n)
  if (n < f('wireOn')) return mix(FLICK, W0, span(n, 's04', 'wireOn') + (n < f('s04') ? (n - f('s04')) / 7 : 0))
  if (n < f('coilIn')) { const u = span(n, 'wireOn', 'coilIn'); return onRail('highway', (u - 0.15 * u * u) / 0.85) }
  if (n < f('coilOut')) { const u = span(n, 'coilIn', 'coilOut'); return onCoil((7 * u + 0.5 * u * u) / 7.5) }
  if (n < f('laneFloor')) return mix(FOOT, MOUTH, span(n, 'coilOut', 'laneFloor'))
  if (n < f('bank.1')) {
    // T61: at one speed down the lane's floor onto the raised flipper, up it, off its tip onto the left slingshot's face.
    const w = rampWay(), legs = [0, 1, 2].map((i) => Math.hypot(w[i + 1]![0] - w[i]![0], w[i + 1]![1] - w[i]![1], w[i + 1]![2] - w[i]![2]))
    let d = (legs[0]! + legs[1]! + legs[2]!) * span(n, 'laneFloor', 'bank.1')
    for (let i = 0; i < 3; i++) { if (d <= legs[i]! || i === 2) return mix(w[i]!, w[i + 1]!, legs[i]! > 0 ? d / legs[i]! : 1); d -= legs[i]! }
  }
  if (n < f('bank.2')) return mix(BANK1, BANK2, span(n, 'bank.1', 'bank.2'))
  if (n < f('signHit')) return mix(BANK2, SIGN, span(n, 'bank.2', 'signHit'))
  if (n < f('kickBack')) return mix(SIGN, BANK2, span(n, 'signHit', 'kickBack'))
  if (n < f('steelHit.1')) { const u = span(n, 'kickBack', 'steelHit.1'); return mix(BANK2, MEET1, u * (1.3 - 0.3 * u)) }
  if (n < f('steelHit.2')) return mix(MEET1, MEET2, span(n, 'steelHit.1', 'steelHit.2'))
  if (n < f('steelHit.3')) return mix(MEET2, MEET3, span(n, 'steelHit.2', 'steelHit.3'))
  // T46: driven back by the third blow at the blow's own speed, square onto the dead flipper, which stops him (the cause seen); he lies against it
  // and creeps along it toward its tip at no more than the slope's own quickening, the fourth to go.
  if (n < f('flipperOn')) return mix(MEET3, onFlipper(n, LAND), span(n, 'heRolls', 'flipperOn'))
  if (n < f('click2')) { const u = span(n, 'flipperOn', 'click2'); return onFlipper(n, LAND + (CLICKED - LAND) * u * u) }
  if (n < f('click3')) return onFlipper(n, CLICKED + (CROOK - CLICKED) * span(n, 'click2', 'catchHeld'))
  // T60: click3 bats him STRAIGHT UP THE MIDDLE, at the door he points at: up the Street's road toward the chute's mouth in its top wall.
  // On the click's frame + 1 the flipper's swing carries him (T67 b: it moves from that frame, not before; T74: this span's last frame); from the
  // next he is the fifth piece's, one frame of his way out of the crook.
  if (n < f('click3') + 2) return onFlipper(n, CROOK)
  const from = onFlipper(f('click3'), CROOK), way = PLAN.thrown * Math.max(0, n - f('click3') - 1), reach = Math.hypot(CHUTE[0] - from[0], CHUTE[1] - from[1])
  return mix(from, CHUTE, way / reach)
}
const stateOf = (n: number): string => {
  const f = frameOf
  if (n < f('wireOn')) return 'roll'
  if (n < f('coilIn')) return 'rail'
  if (n < f('coilOut')) return 'tube'
  if (n >= f('catchHeld') && n < f('click3')) return 'held'
  if (n >= f('click3') + 12) return 'rail'
  return 'roll'
}
const fireOf = (n: number): string => (n < frameOf('steelHit.3') ? 'roar' : n < frameOf('shot4.5') ? 'coal' : n < frameOf('click3') ? 'roar' : n < frameOf('click3') + 6 ? 'jet' : 'roar')

export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: string; fire: string; rate: number }
// The ball on a frame: balls, x across, y down the page, z up; speeds in true balls a second.
export const ballAt = (n: number): Ball => {
  if (whole()) return path.ballAt(n)
  const p = place(n), a = place(n - 0.5), b = place(n + 0.5)
  const vx = (b[0] - a[0]) * FPS, vy = (b[1] - a[1]) * FPS, vz = (b[2] - a[2]) * FPS
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st: stateOf(n), fire: fireOf(n), rate: rateAt(n) }
}

// The three steel balls (1 to 3): out of the firehouse's doors in one file, to their blow on him, on down the dead flipper and off its tip into the drain. Null while one is not on the table.
export const steelAt = (i: number, n: number): { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number } | null => {
  if (whole()) {
    // Way C: ONE steel ball, the take's `steel`, on the Street's floor (the first of the three this stand-in knew; the other two are not).
    // (The take's steel ball by its id: `steel`, or on a take that numbers its steel balls `steel.` and the number.)
    const s = (i === 1 ? path.steelAt('steel', n) : null) ?? path.steelAt(`steel.${i}`, n)
    return s ? { x: s.x, y: s.y, z: F2, vx: s.vx, vy: s.vy, vz: 0, speed: Math.hypot(s.vx, s.vy) } : null
  }
  const at = (m: number): P | null => {
    const out = frameOf(`steelOut.${i}`), hit = frameOf(`steelHit.${i}`), drain = frameOf(`steelDrain.${i}`)
    if (m < out || m > drain + 8) return null
    const meet = place(hit)
    const from: P = [meet[0] - 0.95, meet[1] - 0.25, F2]
    if (m < hit) return mix(DOORS, from, (m - out) / (hit - out))
    // After its blow it has given him its speed: it rolls on down the slope, quickening, PAST him and past the flipper's tip, into the drain (T46).
    if (m < drain - 3) { const u = (m - hit) / (drain - 3 - hit), w = 0.4 * u + 0.6 * u * u; return w < 0.5 ? mix(from, PAST, w / 0.5) : mix(PAST, GATE, (w - 0.5) / 0.5) }
    return mix(GATE, DRAIN, clamp((m - drain + 3) / 8))
  }
  const p = at(n)
  if (!p) return null
  const a = at(n - 0.5) ?? p, b = at(n + 0.5) ?? p
  const vx = (b[0] - a[0]) * FPS, vy = (b[1] - a[1]) * FPS, vz = (b[2] - a[2]) * FPS
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz) }
}

// A moving thing of the table on a frame: flipper.0 to flipper.5 in degrees (25 hanging), the firehouse's doors 0 to 1 (a stand-in track of pin_s04's).
export const trackAt = (name: string, n: number): number => {
  if (whole() && name in path.take.tracks) return path.trackAt(name, n)
  if (name === 'flipper.5') return flipper5(n)
  if (name.startsWith('flipper.')) return FLIP.rest
  if (name === 'fireDoors') return clamp((n - frameOf('houseDoors')) / 3)
  if (name === 'plunger' || name === 'door' || name === 'hqDoor') return 0
  throw new Error(`the take has no track called "${name}"`)
}
