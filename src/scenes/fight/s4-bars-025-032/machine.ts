import { at, ramp, within } from '../clock'
import type { Spot, Where } from '../contract'
import * as hero from './hero'
import { HIT, HULL, KNEE_PLATE, OLD, PLACES, SLAM_FOOT, act, aimed, calmShare, drawWith, ease, first, glint, leaned, mix, opened, pointOf, rearThenSlam, rocket, shower, sparks, stamp, whereOf, type Aim, type Blow, type Fire, type Flame, type Stance, type Stand } from '../kit/machine-acts'
import type { MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, ROUND TWO, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
const BLOWS: readonly Blow[] = [['slam', '25.3', '25.1'], ['swipe', '27.3'], ['slam', '30.3', '30.2'], ['slam', '30.3+'], ['slam', '30.4', undefined, '31.3']]
const him = whereOf(hero)
const SAG = { knee: 30, edge: 60 } as const

// THE PIN (30.4 to 31.3): the foot of 30.4 stays on him. He lies flat under it to 31.1, then lifts it on his two hands (the heights are the fight
// builder's, pixels over the floor) until he shoves it off on 31.3: it flies up and back to the height it fell from, and the recoil takes it.
const PIN = { from: '30.4', to: '31.3', sets: 4, flat: 16, lifts: 8, last: 4, off: 6, way: [['31.1', 53], ['31.2', 74], ['31.2+', 60]], top: 92 } as const
const pinned = (n: number): number | null => {
  const a = at(PIN.from), b = at(PIN.to)
  if (n < a) return HIT.slam(n, PIN.from)
  if (n >= b + PIN.off) return null
  const keys: [number, number][] = [[a, 0], [a + PIN.sets, PIN.flat], [at(PIN.way[0][0]) - PIN.lifts, PIN.flat], ...PIN.way.map(([beat, high]): [number, number] => [at(beat), high]), [b - PIN.last, PIN.top], [b, PIN.top], [b + PIN.off, SLAM_FOOT.top]]
  for (let i = keys.length - 2; i >= 0; i--) {
    const [f, h] = keys[i]!, [g, k] = keys[i + 1]!
    if (n >= f) return HIT.lifted(mix(h, k, ease((n - f) / (g - f))))
  }
  return null
}

// THE KNEE PLATE bursts off under his third blast (29.1a) and lies in front of the machine; the joint stays bare (the kit's KNEE_PLATE).
// THE EYE burns twice as hot from 26.2+; on the three stamps and the pin (30.3 to 31.2) it is as at rest, so its glow stays the helm's size.
const EYE = { hot: 2, from: '26.2+', rest: ['30.2+', '30.3', '31.2+', '31.3'] } as const
const eyeAt = (n: number): number => (n < at(EYE.from) ? 1 : mix(EYE.hot, 1, ease(ramp(n, EYE.rest[0], EYE.rest[1])) * (1 - ease(ramp(n, EYE.rest[2], EYE.rest[3])))))

// THE CANNON OF BAR 32 LEAVES IN VIEW: from his catch (32.2+) it goes with his hands (the fight builder's `holds`) and its yoke and hoses stay on the
// hull, the torn seat; sparks fly from the seat, away from the cap, on 32.3 and on each coil mark; on 32.4a he throws it to page-right and up and it
// flies, turning, to the sequence's last frame. Off: it is gone on 32.4a as before.
const TEAR = { on: false, catch: '32.2+', snaps: ['32.3', '32.4', '32.4e', '32.4+', '32.4a'], thrown: '32.4a', flies: [12, -8, 4], gathers: 0.3, spin: 0.2, seat: [1229, 550, 146] } as const
const held = (hero as { holds?: Where }).holds
const torn = (n: number): Stance['torn'] => {
  if (!TEAR.on || !held || n < at(TEAR.catch)) return undefined
  const a = held({ n: at(TEAR.catch) } as Parameters<Where>[0]), z = at(TEAR.thrown), b = held({ n: Math.min(n, z) } as Parameters<Where>[0])
  if (!a || !b) return undefined
  const k = Math.max(0, n - z), far = k + TEAR.gathers * k * k
  return { by: { x: b.x - a.x + TEAR.flies[0] * far, y: b.y - a.y + TEAR.flies[1] * far, z: b.z - a.z + TEAR.flies[2] * far }, spin: TEAR.spin * k }
}
// The swipe of 27.3 is a borrowed move whose feet stand elsewhere: its legs run from the calm ones and back over these frames.
const SWIPES = { over: 8 } as const
const stance = (asked: number): Stance => {
  const n = opened(asked)
  const p = leaned(n, BLOWS, him)
  const old = first(
    rearThenSlam(n, '25.1', '25.3'),
    HIT.recoil(n, '26.2+'), HIT.recoil(n, '26.3'), HIT.recoil(n, '26.3+'), HIT.recoil(n, '26.4'), HIT.recoil(n, '26.4+'),
    HIT.swipe(n, '27.3'),
    HIT.recoil(n, '29.1'), HIT.recoil(n, '29.1+'), HIT.recoil(n, '29.3'),
    HIT.recoil(n, '30.1'),
    within(n, '30.2', '30.3') ? rearThenSlam(n, '30.2', '30.3') : null,
    HIT.slam(n, '30.3+'), pinned(n),
    HIT.recoil(n, '31.3'), HIT.recoil(n, '32.3')
  )
  const sag = SAG.knee * ease(ramp(n, '29.3', '29.3+')) + (SAG.edge - SAG.knee) * ease(ramp(n, '29.4', '29.4+'))
  return {
    ...p, old,
    turret: ease(ramp(n, '32.1', '32.2+')),
    calm: calmShare(HIT.swipe(n, '27.3'), OLD.swipe(0), OLD.swipe(1), SWIPES.over),
    states: { glass: 1, eye: eyeAt(n), sag: sag * (1 - ease(ramp(n, '30.2', '30.2+'))) },
    torn: torn(n)
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
// THE ROCKETS OF BAR 28, PLAIN STAND-INS: called on 28.2+, one lands where he knelt on 28.3 and three behind him on 28.3+, 28.4 and 28.4+. Until each
// lands its own red light lay on its place; taken out for pass 5 (a red patch on the floor under him).
// THE THREE STAMPS (30.3, 30.3+, 30.4): one round soft burst under the foot on each, gone before the next.
const STAMPS = [BLOWS[2]!, BLOWS[3]!, BLOWS[4]!] as const
const VOLLEY = { called: '28.2+', lands: ['28.3', '28.3+', '28.4', '28.4+'], behind: 9, high: 520, alone: [[275, 517], [360, 640], [450, 430], [540, 560]] } as const
const fire: Fire = (n) => {
  const out: Flame[] = []
  const off = at(KNEE_PLATE.off), knee = struck(off)
  if (knee) { sparks(n, off, knee, out); glint(n, off, knee, KNEE_PLATE.to, out) }
  for (const b of STAMPS) { const on = at(b[1]), foot = aimed(on, [b], him).lands; if (foot) stamp(n, on, foot, out) }
  if (TEAR.on && held && n >= at(TEAR.snaps[0])) {
    const was = stance(at(TEAR.catch)), now = stance(n), dx = TEAR.seat[0] - was.x, dy = TEAR.seat[1] - was.y, c = Math.cos(was.heading), k = Math.sin(was.heading)
    const seat = pointOf(now, c * dx + k * dy, k * dx - c * dy, TEAR.seat[2]), cap = PLACES.button(now)
    for (const beat of TEAR.snaps) shower(n, at(beat), seat, Math.atan2(seat.y - cap.y, seat.x - cap.x), out)
  }
  const called = at(VOLLEY.called)
  if (n < called || n > at('29.1')) return out
  const pod = pointOf(stance(n), -70, 0, 190)
  VOLLEY.lands.forEach((beat, i) => {
    const lands = at(beat), he = him(i === 0 ? called : lands - VOLLEY.behind) ?? { x: VOLLEY.alone[i]![0], y: VOLLEY.alone[i]![1] }
    const to = { x: he.x, y: he.y, z: 0 }
    rocket(n, pod, to, lands, VOLLEY.high, out)
  })
  return out
}
export const draw = drawWith(fire)
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
// What his hand blasts of bar 29 land on: the knee of the near foreleg, page pixels and pixels over the floor, null on other frames. The knee is read
// off the body at rest and at the top of its recoil (ahead, to the near side, up) and runs between the two as the recoil of each hit does.
const KNEE = { hits: ['29.1', '29.1+'], to: '29.2', rest: [129, 146, 160], top: [94, 134, 136], kick: 5, out: 8 } as const
export const struck = (n: number): Spot | null => {
  if (n < at(KNEE.hits[0]) || n >= at(KNEE.to)) return null
  const k = n - Math.max(...KNEE.hits.map((b) => at(b)).filter((f) => f <= n))
  const u = k <= KNEE.kick ? k / KNEE.kick : Math.max(0, 1 - (k - KNEE.kick) / KNEE.out)
  return pointOf(stance(n), mix(KNEE.rest[0], KNEE.top[0], u), mix(KNEE.rest[1], KNEE.top[1], u), mix(KNEE.rest[2], KNEE.top[2], u))
}
