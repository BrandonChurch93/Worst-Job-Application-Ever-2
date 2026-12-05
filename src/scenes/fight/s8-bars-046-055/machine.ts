import { GRID, at, ramp, since } from '../clock'
import type { Spot, Where } from '../contract'
import * as hero from './hero'
import { BORES, HIT, HULL, LEFT, OLD, act, aimed, along, backed, drawWith, ease, first, leaned, mix, opened, pointOf, stepped, whereOf, type Aim, type Blow, type Flame, type Stance, type Stand, type Way } from '../kit/machine-acts'
import type { Machine, MachinePose } from '../kit/machine-stand'
import { BREAKS } from '../../../boss/look1/pose'

// FIGHT SCENE, THE FINISH, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
const WAKE = { x: 275, y: 517 } as const
const BLOWS: readonly Blow[] = []
const him = whereOf(hero)
const LAMPS = { seams: 2 } as const

// The five breaks of the old body's own death, each on its hit: the share of the old blast on each beat, run between them.
const SHARES: readonly (readonly [string, number])[] = [
  ['51.3', 0], ['52.1', BREAKS[0]], ['52.4', BREAKS[1]], ['53.1', BREAKS[2]], ['53.2', (BREAKS[2] + BREAKS[3]) / 2], ['53.3', BREAKS[3]], ['54.1', BREAKS[4]], ['54.3', 1]
]
const NEAR = 0.97
export const goneAt = (n: number): number => {
  if (n < at(SHARES[0]![0])) return 0
  for (let i = SHARES.length - 1; i >= 0; i--) {
    const [beat, share] = SHARES[i]!
    if (n < at(beat)) continue
    const next = SHARES[i + 1]
    return next ? share + (next[1] * (i === 0 ? NEAR : 1) - share) * ramp(n, beat, next[0]) : share
  }
  return 0
}

// The button's way back: thrown on the burst of 54.1, lit in the air through bar 54, it strikes the floor on 55.1, skips on 55.2 and lies from 55.3
// where the walk finds it. Only the button goes: what is left of the old body stays where the burst drops it. The hops are pixels over the floor.
// In the air it sways (the fourth number of a hop, radians; less the way that turns its face from the light) and it is flat again on each strike. It lies level, as the old body left it, and the
// floor's glow round it goes with it.
const BACK: Way = [['54.1', 1800, 481], ['55.1', 1180, 606], ['55.2', 1040, 634], ['55.3', 960, 650]]
const HOPS: readonly (readonly [string, string, number, number])[] = [['54.1', '55.1', 300, 0.6], ['55.1', '55.2', 70, 0.22], ['55.2', '55.3', 22, 0.08]]
const TUMBLE = { roll: 0.7, turn: 0.8, back: 0.3, late: [0.1, 0.25] } as const
// THE FACE KEPT, a switch that is OFF: on, the sway of the first `hops` hops is as built up to the share `from` of the hop and from there does not swing back: it holds the
// tilt it has and lets it go to level by the strike, so the face is not turned under in the hop's later part. Height, way, roll and turn are as built.
export const FACES = { on: false, from: 0.32, hops: 2, holds: 3 }
const swayed = (u: number): number => Math.sin(2 * Math.PI * u) * ease(Math.min(1, Math.max(0, (u - TUMBLE.late[0]) / TUMBLE.late[1])))
const thrown = (n: number): NonNullable<Stance['cap']> | null => {
  if (n < at('54.1')) return null
  const b = along(n, BACK)
  let z = 0, roll = 0, pitch = 0, turn = 0
  for (const [k, [from, to, high, sway]] of HOPS.entries()) {
    const u = ramp(n, from, to)
    if (u <= 0 || u >= 1) continue
    z += high * 4 * u * (1 - u)
    const swing = FACES.on && k < FACES.hops && u > FACES.from ? swayed(FACES.from) * (1 - ((u - FACES.from) / (1 - FACES.from)) ** FACES.holds) : swayed(u)
    pitch += sway * swing * (swing < 0 ? TUMBLE.back : 1)
    roll += sway * TUMBLE.roll * Math.sin(Math.PI * u) * Math.cos(3 * Math.PI * u)
    turn += sway * TUMBLE.turn * Math.sin(Math.PI * u)
  }
  return { x: b.x - BACK[0]![1], y: b.y - BACK[0]![2], z, roll, pitch, turn }
}

// THE STEP of 48.4: it gives one step back from him and is home again by 49.2, before the next hit.
const STEP = { on: '48.4', far: 60, out: 8, home: ['49.1', '49.2'] } as const

// THE LIT BODY, a switch that is OFF: the breaks shed on their own hits as built, but what still stands keeps its own materials in the beam's light
// from 51.3 to the strike of the fall, then goes dark over `dims` frames from its far end toward the cap; the eye's part keeps its light to 54.1.
const LIT = { on: false, from: '51.3', to: '53.3+', dims: 6, until: '54.1' } as const
const litShare = (n: number): number | undefined => (!LIT.on || n < at(LIT.from) || n >= at(LIT.until) ? undefined : 1 - (n - at(LIT.to)) / LIT.dims)
// THE HULL THAT STANDS, a switch that is OFF: from 52.4 the old look stands the hull as cut pieces; on, the hull is shown whole and lit while its
// plates, wings, guns and legs still fly off on their own hits, falls its own height (`deep`, as measured) with the cap riding it on the strike of
// 53.3 (the fall below, on with it), goes dark over `dims` frames and lies so to 54.1, where the old break of the hull takes it as built.
const STANDS = { on: false, to: '53.3+', dims: 6, until: '54.1', deep: 42 } as const
const wholeShare = (n: number): number | undefined => (!STANDS.on || n >= at(STANDS.until) ? undefined : 1 - (n - at(STANDS.to)) / STANDS.dims)
// THE FALL OF 53.3, a switch that is OFF: with its legs torn off the body falls `deep` pixels to the floor as a dropped thing, strikes on 53.3+,
// hops once and lies by 53.4; the cap goes down `rides` pixels of it (in the held view of these beats the room's lifted slabs cut its word as soon
// as it comes lower, so it keeps its place and the body falls from round it); from the burst of 54.1 what is left comes back up to where the old
// death drops it, by 54.3, and the thrown cap's own way is not moved by it.
const FALL = { on: false, from: '53.3', strikes: '53.3+', lies: '53.4', hop: 9, deep: 60, rides: 0, back: ['54.1', '54.3'] } as const
const fallen = (n: number): number => {
  const deep = STANDS.on ? STANDS.deep : FALL.deep
  if (!(FALL.on || STANDS.on) || n <= at(FALL.from) || n >= at(FALL.back[1])) return 0
  if (n < at(FALL.strikes)) { const u = ramp(n, FALL.from, FALL.strikes); return deep * u * u }
  const u = ramp(n, FALL.strikes, FALL.lies)
  return (deep - (u < 1 ? FALL.hop * 4 * u * (1 - u) : 0)) * (1 - ease(ramp(n, FALL.back[0], FALL.back[1])))
}
// THE FIGURE THAT STANDS TO THE STRIKE (the death, trial 3), a switch that is OFF: from the hit of 51.3 the old look is handed the share 0, so it
// draws the tall armoured figure with its eye and lamps, and the kit lays on it the parts the old death has thrown by the real share (`wounds`), so
// plates, gun and bay still leave on their own hits; the tears take the legs and the second gun and are told the figure stands. From 52.4 his
// beam drives the body `lift` pixels up off its legs, fast at first, to hang by 53.2 with a `shake` read from the frame's number that stops on 53.3; on 53.3 it is
// let go and falls straight down by the square of time, `lift` and `sag` together, strikes on 53.4 and hops once, whole and level: `hop` pixels up within the first of `hops` frames and down again by the second; from the burst of
// 54.1 the old death's own remains take it as built. `aim`: while it is lifted the place his beam ends on rises with it. The lift needs the look
// helper's states to take a drop below zero; the going dark on the strike is the look helper's.
const TALL = { on: false, from: '51.3', lifts: '52.4', hangs: '53.2', lift: 125, shake: 2, drops: '53.3', strikes: '53.4', until: '54.1', sag: 56, hop: 12, hops: [3, 8], aim: true } as const
const tall = (n: number): boolean => TALL.on && n >= at(TALL.from) && n < at(TALL.until)
const sagged = (n: number): number => {
  if (n <= at(TALL.lifts)) return 0
  if (n < at(TALL.drops)) { const u = 1 - ramp(n, TALL.lifts, TALL.hangs), up = 1 - u * u; return -up * (TALL.lift + TALL.shake * Math.sin(n * 2.4)) }
  if (n < at(TALL.strikes)) { const u = ramp(n, TALL.drops, TALL.strikes); return -TALL.lift + (TALL.lift + TALL.sag) * u * u }
  const k = n - at(TALL.strikes), [up, down] = TALL.hops
  return TALL.sag - TALL.hop * (k < up ? 1 - (1 - k / up) ** 2 : k < down ? 1 - ((k - up) / (down - up)) ** 2 : 0)
}
const lifted = (n: number): number => (TALL.aim && tall(n) ? Math.max(0, -sagged(n)) : 0)
// THE KICK OF 51.3, a switch that is OFF: on the hit of his blast the body is thrown `far` pixels back along the blast's line, away from where he
// stands, and is home again `frames` frames after.
// It is a shove after the pose: the stance the old look is posed on does not move, and `stand`, `spot` and `bores` give the shoved place.
const KICK = { on: false, at: '51.3', far: 30, frames: 4 } as const
const kicked = (n: number): number => {
  const k = n - at(KICK.at)
  if (!KICK.on || k < 0 || k >= KICK.frames) return 0
  const u = 1 - k / KICK.frames
  return KICK.far * u * u
}

const stance = (asked: number): Stance => {
  const n = opened(asked)
  const q = backed(leaned(n, BLOWS, him, WAKE), STEP.far * stepped(n, STEP.on, STEP.out, STEP.home)), kick = kicked(n), drop = fallen(n), up = thrown(n), lit = litShare(n), whole = wholeShare(n), stands = tall(n)
  const cap = up && drop > 0 ? { ...up, z: up.z + drop } : up
  const far = Math.hypot(q.x - WAKE.x, q.y - WAKE.y) || 1
  const shove = kick > 0 ? { x: ((q.x - WAKE.x) / far) * kick, y: ((q.y - WAKE.y) / far) * kick } : undefined
  const p = cap ? { ...q, heading: mix(q.heading, LEFT, ease(ramp(n, '54.1', '54.3'))), cap } : q
  const old = first(HIT.recoil(n, '46.1'), HIT.recoil(n, '49.3'), HIT.recoil(n, '52.1'), HIT.recoil(n, '52.4'), HIT.recoil(n, '53.1'), HIT.recoil(n, '53.2'))
  const seams = n >= at('51.4') ? LAMPS.seams : 1
  return {
    ...p, old, stage: 1, ...(drop > 0 ? { drop, rides: cap || STANDS.on ? drop : Math.min(drop, FALL.rides) } : {}), ...(shove ? { shove } : {}), ...(lit !== undefined ? { lit } : {}), ...(whole !== undefined ? { whole } : {}), gone: stands ? 0 : goneAt(n), ...(stands ? { wounds: goneAt(n) } : {}), after: Math.max(0, since(n, '54.3')) / GRID.fps, blast: WAKE,
    states: { glass: 0, core: 1, white: cap ? 0 : 1, eye: 2, burst: since(n, '35.1') / GRID.fps, bores: [BORES.full, BORES.full, BORES.full], lamps: [seams, seams, seams, seams, seams], ...(stands ? { sag: sagged(n) } : {}) }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
const placed = (n: number): Stance => { const s = stance(n); return s.shove ? { ...s, x: s.x + s.shove.x, y: s.y + s.shove.y } : s }
export const stand = (n: number): Stand => { const s = placed(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
// THE TEARS OF THE KILL are the second hand's (tears.ts of the kit, read only if it is there): after the pose of the frame it is handed the
// machine, where it stands and the share of the old death; what it burns goes on the picture with the machine's fire.
const TEARS = import.meta.glob<{ tear?: (n: number, m: Machine, s: { x: number; y: number; heading: number; gone: number; tall?: boolean; sag?: number; stoodAt?: (k: number) => { x: number; y: number; heading: number; sag: number } }) => void; flames?: (n: number) => readonly Flame[] }>('../kit/tears.ts', { eager: true })
const torn = Object.values(TEARS)[0]
export const draw = drawWith((n) => torn?.flames?.(n) ?? [])
const stoodAt = (k: number): { x: number; y: number; heading: number; sag: number } => { const s = stance(k), p = placed(k); return { x: p.x, y: p.y, heading: p.heading, sag: s.states?.sag ?? 0 } }
export const pose: MachinePose = (n, m, light) => { const s = stance(n), stood = placed(n); act(n, m, s, light); torn?.tear?.(n, m, { x: stood.x, y: stood.y, heading: stood.heading, gone: s.wounds ?? s.gone ?? 0, ...(s.wounds !== undefined ? { tall: true, sag: Math.max(0, s.states?.sag ?? 0), stoodAt } : {}) }) }
export const spot: Where = (a) => { const s = placed(a.n); return a.n >= at('54.1') ? null : { x: s.x, y: s.y, z: HULL.z + lifted(opened(a.n)) } }
// The mouths of the three bores, top to bottom of the page as it faces left: page pixels and pixels over the floor.
export const bores = (n: number): Spot[] => { const s = placed(n); return [-1, 0, 1].map((k) => pointOf(s, HULL.bores.fore, k * HULL.bores.side, HULL.bores.z)) }
