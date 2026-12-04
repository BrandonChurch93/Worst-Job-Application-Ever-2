import { at, ramp, within } from '../clock'
import type { Spot, Where } from '../contract'
import * as hero from './hero'
import { HIT, HULL, KNEE_PLATE, OLD, PLACES, SLAM_FOOT, act, aimed, calmShare, drawWith, ease, first, glint, leaned, mix, opened, pointOf, rearThenSlam, rocket, shower, sparks, stamp, stomp, whereOf, type Aim, type Blow, type Fire, type Flame, type Stance, type Stand } from '../kit/machine-acts'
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

// THE CLAW OF THE PIN: this machine's foot is a claw of two talons, 31 pixels long, and has no sole; under it he hides it. For the three stamps and the
// pin the stamping claw spreads (wider and longer, a little taller) while the leg rears on 30.2 and closes again as he shoves it off. Off: as built.
const CLAW = { on: false, foot: 'foot.1', wide: 2.2, tall: 1.3, opens: ['30.2', '30.2+'], shuts: ['31.3', '31.3+'] } as const
const claw = (n: number): Stance['claw'] => {
  const u = ease(ramp(n, CLAW.opens[0], CLAW.opens[1])) * (1 - ease(ramp(n, CLAW.shuts[0], CLAW.shuts[1])))
  return CLAW.on && u > 0 ? { foot: CLAW.foot, size: [mix(1, CLAW.wide, u), mix(1, CLAW.wide, u), mix(1, CLAW.tall, u)] } : undefined
}
// THE KNEE PLATE bursts off under his third blast (29.1a) and lies in front of the machine; the joint stays bare (the kit's KNEE_PLATE).
// THE EYE burns twice as hot from 26.2+; on the three stamps and the pin (30.3 to 31.2) it is as at rest, so its glow stays the helm's size.
// HELD, a switch that is OFF: from 30.2 to 31.3+ the eye is as at rest and its glare is capped at its size at rest, so the foot is the loud thing.
const EYE = { hot: 2, from: '26.2+', rest: ['30.2+', '30.3', '31.2+', '31.3'], held: { on: false, rest: ['30.1+', '30.2', '31.3+', '31.4'], glare: 190 } } as const
const eyeAt = (n: number): number => { const r = EYE.held.on ? EYE.held.rest : EYE.rest; return n < at(EYE.from) ? 1 : mix(EYE.hot, 1, ease(ramp(n, r[0], r[1])) * (1 - ease(ramp(n, r[2], r[3])))) }

// THE CANNON OF BAR 32 LEAVES IN VIEW: from his catch (32.2+) it goes with his hands (the fight builder's `holds`) and its yoke and hoses stay on the
// hull, the torn seat; four hoses stretch from the seat to its end and one snaps on each mark from 32.3a to 32.4+, thin sparks at the root only; one
// frame before 32.4a it leaves his hands up the page to the right, fastest first, turning, at its own size, and stands in ONE place for the whole of
// each frame (a thing this fast drawn at two moments of a frame is two see-through cannons); thin grey lines lie behind it along its length over
// the way of its last two frames, none over the way of his hands; it is past the picture's top edge on the last of its `seen` pictures, and then it is on none.
// Off: gone on 32.4a as before.
const TEAR = {
  on: false, catch: '32.2+', tears: '32.3', snaps: ['32.3a', '32.4', '32.4e', '32.4+'], thrown: '32.4a', leaves: 1, seen: 4, flies: [55, -97, 72.5], slows: 0.95, spin: 0.4, streak: { lies: [-20, -70, -120, -170, -220, -270, -320, -370, -420], wide: [3, 2], k: [0.3, 0.12], colour: [0.8, 0.8, 0.86] },
  seat: [1229, 550, 146], hose: { lies: [-15, -4, 3, 14], sags: [10, 24, 6, 17], cuts: 6, wide: 3, stub: 0.24, droop: 22, colour: [0.5, 0.19, 0.04] }
} as const
const held = (hero as { holds?: Where }).holds
const WHOLE = 1e-6
const torn = (n: number): NonNullable<Stance['torn']> | undefined => {
  if (!TEAR.on || !held || n < at(TEAR.catch)) return undefined
  const a = held({ n: at(TEAR.catch) } as Parameters<Where>[0]), z = at(TEAR.thrown) - TEAR.leaves, b = held({ n: Math.min(n, z) } as Parameters<Where>[0])
  if (!a || !b) return undefined
  const k = Math.max(0, Math.floor(n + WHOLE) - z), far = (1 - Math.pow(TEAR.slows, k)) / (1 - TEAR.slows)
  return { by: { x: b.x - a.x + TEAR.flies[0] * far, y: b.y - a.y + TEAR.flies[1] * far, z: b.z - a.z + TEAR.flies[2] * far }, spin: TEAR.spin * k, gone: k >= TEAR.seen }
}
// THE TREAD OF THE THREE STAMPS: as built the first stamp's foot never lands (the second blow's rise takes it a frame after its beat) and the foot
// jumps from the floor to its full height in one frame before the third. On: each stamp lands on its beat and stands with the body's place held, so
// the foot does not slide; it is seen rising while the body leans on to the next, and falls again at the old blow's own speed. The eye's glare is
// drawn as with the switch off (the kit's `glareAs`). Off: as built.
const TREAD = { on: false, beats: [['30.3', '30.3+'], ['30.3+', '30.4']], stands: 4, rises: 6 } as const
const trod = (n: number): { old: number; from: number; share: number } | null => {
  if (!TREAD.on) return null
  for (const [beat, next] of TREAD.beats) {
    const a = at(beat), b = at(next), k = n - a
    if (k < 0 || n >= b) continue
    const from = Math.ceil(a), share = ease((k - TREAD.stands) / (b - a - TREAD.stands)), down = HIT.slam(n, next)
    if (down !== null && down >= HIT.lifted(SLAM_FOOT.top)) return { old: down, from, share }
    return { old: k < TREAD.stands ? HIT.lifted(0) : HIT.lifted(SLAM_FOOT.top * ease((k - TREAD.stands) / TREAD.rises)), from, share }
  }
  return null
}

// The swipe of 27.3 is a borrowed move whose feet stand elsewhere: its legs run from the calm ones and back over these frames.
const SWIPES = { over: 8 } as const
const stance = (asked: number): Stance => {
  const n = opened(asked)
  const q = leaned(n, BLOWS, him), t = trod(n), held = t ? leaned(t.from, BLOWS, him) : q
  const p = t ? { ...q, x: mix(held.x, q.x, t.share), y: mix(held.y, q.y, t.share), heading: mix(held.heading, q.heading, t.share) } : q
  const before = [
    rearThenSlam(n, '25.1', '25.3'),
    HIT.recoil(n, '26.2+'), HIT.recoil(n, '26.3'), HIT.recoil(n, '26.3+'), HIT.recoil(n, '26.4'), HIT.recoil(n, '26.4+'),
    HIT.swipe(n, '27.3'),
    HIT.recoil(n, '29.1'), HIT.recoil(n, '29.1+'), HIT.recoil(n, '29.3'),
    HIT.recoil(n, '30.1')
  ]
  const after = [
    within(n, '30.2', '30.3') ? rearThenSlam(n, '30.2', '30.3') : null,
    HIT.slam(n, '30.3+'), pinned(n),
    HIT.recoil(n, '31.3'), HIT.recoil(n, '32.3')
  ]
  const old = first(...before, t ? t.old : null, ...after)
  const sag = SAG.knee * ease(ramp(n, '29.3', '29.3+')) + (SAG.edge - SAG.knee) * ease(ramp(n, '29.4', '29.4+'))
  return {
    ...p, old,
    turret: ease(ramp(n, '32.1', '32.2+')),
    calm: calmShare(HIT.swipe(n, '27.3'), OLD.swipe(0), OLD.swipe(1), SWIPES.over),
    states: { glass: 1, eye: eyeAt(n), sag: sag * (1 - ease(ramp(n, '30.2', '30.2+'))) },
    torn: torn(n),
    claw: claw(n),
    glare: EYE.held.on && within(n, EYE.held.rest[0], EYE.held.rest[3]) ? EYE.held.glare : undefined,
    glareAs: t && before.every((f) => f === null) ? first(...after) : undefined
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
// THE ROCKETS OF BAR 28, PLAIN STAND-INS: called on 28.2+, one lands where he knelt on 28.3 and three behind him on 28.3+, 28.4 and 28.4+. Until each
// lands its own red light lay on its place; taken out for pass 5 (a red patch on the floor under him).
// THE THREE STAMPS (30.3, 30.3+, 30.4): one round soft burst under the foot on each, gone before the next.
// THE DUST, a switch that is OFF and is meant with the tread: in place of the burst a low orange flash round the foot, chips, dust and a dark mark
// that stays on the floor to the end of these bars (the kit's `stomp`).
const DUST = { on: false, until: '33.1' } as const
const STAMPS = [BLOWS[2]!, BLOWS[3]!, BLOWS[4]!] as const
// Where the stamping foot's sole stands on each stamp's beat, read off the posed machine (35 to 58 pixels from the blow's own mark).
const SOLES = [[514, 619], [537, 672], [532, 683]] as const
const VOLLEY = { called: '28.2+', lands: ['28.3', '28.3+', '28.4', '28.4+'], behind: 9, high: 520, alone: [[275, 517], [360, 640], [450, 430], [540, 560]] } as const
const fire: Fire = (n) => {
  const out: Flame[] = []
  const off = at(KNEE_PLATE.off), knee = struck(off)
  if (knee) { sparks(n, off, knee, out); glint(n, off, knee, KNEE_PLATE.to, out) }
  STAMPS.forEach((b, i) => { const sole = SOLES[i]!, to = { x: sole[0], y: sole[1] }; if (DUST.on) stomp(n, at(b[1]), to, at(DUST.until), out); else stamp(n, at(b[1]), to, out) })
  const flown = n >= at(TEAR.tears) ? torn(n) : undefined, by = flown?.by
  if (by) {
    const was = stance(at(TEAR.catch)), now = stance(n), dx = TEAR.seat[0] - was.x, dy = TEAR.seat[1] - was.y, c = Math.cos(was.heading), k = Math.sin(was.heading)
    const seat = pointOf(now, c * dx + k * dy, k * dx - c * dy, TEAR.seat[2]), cap = PLACES.button(now), away = Math.atan2(seat.y - cap.y, seat.x - cap.x)
    const H = TEAR.hose
    const S = TEAR.streak, frame = Math.floor(n + WHOLE)
    if (frame > at(TEAR.thrown) - TEAR.leaves && !flown?.gone) {
      const left = at(TEAR.thrown) - TEAR.leaves, ends = [0, 1, 2].map((i) => torn(Math.max(left, frame - i))?.by ?? by)
      for (const lies of S.lies) S.wide.forEach((wide, i) => {
        const a = ends[i]!, b = ends[i + 1]!
        out.push({ kind: 'bar', from: { x: seat.x + lies + a.x, y: seat.y + a.y, z: seat.z + a.z }, to: { x: seat.x + lies + b.x, y: seat.y + b.y, z: seat.z + b.z }, wide, colour: S.colour, k: S.k[i]! })
      })
    }
    shower(n, at(TEAR.tears), seat, away, out)
    TEAR.snaps.forEach((beat, i) => {
      const from = { x: seat.x, y: seat.y + H.lies[i]!, z: seat.z }, to = { x: from.x + by.x, y: from.y + by.y, z: from.z + by.z }, whole = n < at(beat)
      const on = (u: number, sag: number): Spot => ({ x: mix(from.x, to.x, u), y: mix(from.y, to.y, u), z: mix(from.z, to.z, u) - sag })
      const run = (u0: number, u1: number, sag: (u: number) => number): void => {
        for (let c = 0; c < H.cuts; c++) { const a = mix(u0, u1, c / H.cuts), b = mix(u0, u1, (c + 1) / H.cuts); out.push({ kind: 'bar', from: on(a, sag(a)), to: on(b, sag(b)), wide: H.wide, colour: H.colour, k: 1 }) }
      }
      if (whole) run(0, 1, (u) => H.sags[i]! * 4 * u * (1 - u))
      else {
        run(0, H.stub, (u) => (H.droop * u * u) / (H.stub * H.stub))
        if (n <= at(TEAR.thrown) - TEAR.leaves) run(1, 1 - H.stub, (u) => (H.droop * (1 - u) * (1 - u)) / (H.stub * H.stub))
      }
      shower(n, at(beat), seat, away, out)
    })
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
