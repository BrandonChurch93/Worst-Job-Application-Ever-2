import * as THREE from 'three'
import { makeBoss } from '../../../boss/look1'
import { TIMES, kick } from '../../../boss/look1/pose'
import { setBossWounds } from '../../../boss/look1/dread'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { at, ramp, since } from '../clock'
import { atOf, type Draw, type Spot, type Where } from '../contract'
import { HIT, HOT, HULL, OLD, ROCKET, SLAM_FOOT, act, beam, calmShare, drawWith, ease, first, mix, moved, notchedThenSwipe, parts as kitParts, pointOf, risenThenSlam, secondsOf, type Fire, type Flame, type Him, type Stance, type Stand } from './machine-acts'
import type { Machine, MachinePose } from './machine-stand'
import { LAMP, LID, ROARS, machineStates, type MachineStates } from './machine-states'

// The machine of the first round of the beating, for a thin cell: a cell calls `roundOne` and exports what it gives.
// Every place and beat is in the table `ROUND_ONE`; frames come from the clock. Pixels on the page, heights over the floor, headings in degrees.
// No burst, no dust and no light on a place where a rocket will land is drawn here.
// The cannon fires on its beat with the look's own flash, smoke and recoil of the body and with no bar of its own: `muzzle` gives the mouth's place by frame.
// Bars 13 to 20: the cannon folds, it turns and walks to its second stand, one forefoot stamps down, the slam, the walk to the swipe's stand, the wind
// in notches, the cut, and the walk to where the carried bars begin. A stand where it rests is one on which all four feet are on the floor: the look
// sets each foot on a row of holds 40 apart and lifts it between two.
// The lid of the button: `lid` gives the middle and the two ends of the straight run of its free edge by frame; its three rows are the edge's place
// in the machine's own frame (ahead, to its left, up) as a base, a share of the cosine and a share of the sine of the lid's angle, measured on the figure.
// The tell of a blow, handed in by the cell: the lamps of the listed legs and the eye rise through a wait and are at rest on the frame of contact.
// Given, the round lifts no lamp of its own for a blow; not given, it lifts the greave and knee lamps of all the legs as before.
export interface Tell {
  told: (s: Partial<MachineStates>, legs: readonly number[], n: number, from: number, contact: number) => Partial<MachineStates>
  notched: (s: Partial<MachineStates>, legs: readonly number[], n: number, notches: readonly number[], contact: number) => Partial<MachineStates>
  forelegs: readonly number[]
  left: readonly number[]
}
export interface Rocket { leaves: string; lands: string; on: { x: number; y: number; z?: number }; heading: number; high: number; ends?: { x: number; y: number; frames: number } }
export interface RoundOne {
  home: { x: number; y: number; heading: number }
  press: { dips: string; glass: string; leans: number; steps: number; moves: number; swing: readonly number[]; lamps: number; over: number; rocks?: readonly [back: number, sinks: number, frames: number]; hunts?: { from: string; until: string; moves: number; leans: readonly (readonly [x: number, y: number, over: number])[] } }
  lid: { fore: readonly [number, number, number]; left: readonly [number, number, number]; high: readonly [number, number, number]; run: number; hub?: number }
  slam: { stand: { x: number; y: number }; on: { x: number; y: number }; heading: number; walks: readonly [string, string]; tells: string; rises: string; hangs: number; lands: string; lifts: readonly [string, string]; sets: readonly [string, string]; legs: number; keeps?: number; leads?: number; waits?: { high: number; rear: number }; weighs?: readonly (readonly [beat: string, over: number, back: number, sinks: number])[]; bears?: { steps: number; moves: number; over: number; sinks: number; twists?: number; foot?: string }; gives?: readonly [back: number, left: number, sinks: number, late: number]; looks?: { over: number; turns: number; holds: number }; gathers?: { back: number; sinks: number; crouch: number; quickens: number; stops: number }; gapes?: { over: number; shuts: number }; bares?: { tip: readonly [number, number]; leads: number; over: number; goes: number } }
  tell: { lamps: number; eye: number }
  rockets: { pod: readonly [number, number, number]; sky: number; up: number; down: number; pace: number; long: number; kicks?: readonly [back: number, sinks: number, frames: number]; shoves?: readonly [leans: number, frames: number]; shots: readonly Rocket[] }
  turn: { to: { x: number; y: number }; heading: number; walks: readonly [string, string]; from: string; until: string; steps: number; moves: number; trod: number; squares?: readonly (readonly [beat: string, fore: number, sinks: number])[] }
  cannon: { opens: string; up: string; eye: number; far: number; fires: string; mouth: readonly [number, number]; kicks: readonly [number, number]; stub: number; folds: readonly [string, string] }
  second: { stand: { x: number; y: number }; heading: number; walks: readonly [string, string]; from: string; until: string; steps: number; moves: number; trod: number; on: { x: number; y: number }; stamps: readonly [string, string, string]; high: number; tells: string; rises: string; hangs: number; lands: string; legs: number; gives?: readonly [back: number, left: number, sinks: number, power: number] }
  swipe: { stand: { x: number; y: number }; heading: number; on: { x: number; y: number }; walks: readonly [string, string]; notches: readonly string[]; over: number; cuts: string; legs: number }
  after: { to: { x: number; y: number }; heading: number; walks: readonly [string, string] }
}
// The head parts as the leg gathers and shuts on the blow of the first slam: the look's own roar, by the row `gapes`. Off, no frame differs.
export const GAPE = { on: false }
// With the head parted the body tips a little over its planted feet, by the row `bares`, and is level again on the blow. Off, no frame differs.
export const BARES = { on: false }
export const ROUND_ONE: RoundOne = {
  home: { x: 1150, y: 560, heading: 180 },
  press: { dips: '9.2+', glass: '9.3', leans: 0.24, steps: 3, moves: 0.5, swing: [0.8, 1], lamps: 2.2, over: 4, rocks: [0.06, 6, 12], hunts: { from: '9.1', until: '9.2+', moves: 0.3, leans: [[1064, 695, 0.06], [990, 510, 0.1], [1064, 695, 0.1], [1175, 680, 0.1], [1250, 640, 0.07], [1262, 337, 0.06], [1262, 337, 0]] } },
  lid: { fore: [9.97, 0.25, 8.99], left: [-34.86, 69.31, -1.91], high: [132.28, 1.89, 68.71], run: 69, hub: 55.925 },
  slam: { stand: { x: 1212, y: 555 }, on: { x: 1000, y: 612 }, heading: 129, walks: ['9.3+', '9.4'], tells: '9.4', rises: '10.1', hangs: 8, lands: '10.2+', lifts: ['10.4', '10.4+'], sets: ['11.4+', '12.1'], legs: 6, keeps: 3, leads: 10, waits: { high: 90, rear: 0.7 }, bears: { steps: 6, moves: 0.45, over: 0.14, sinks: 20, twists: 0.3, foot: 'foot.1' }, gives: [0.17, 0, 0, 2], looks: { over: 0.11, turns: 5, holds: 6 }, gathers: { back: 0.14, sinks: 16, crouch: 0.3, quickens: 1.3, stops: 1.3 }, gapes: { over: 28, shuts: 3 }, bares: { tip: [0, -0.066], leads: 16, over: 6, goes: 2 } },
  tell: { lamps: 2.2, eye: 1.8 },
  rockets: {
    pod: [-70, 0, 190], sky: 1500, up: 16, down: 10, pace: 40, long: 0.3, kicks: [0.05, 8, 4], shoves: [0.05, 5],
    shots: [
      { leaves: '11.1', lands: '11.2', on: { x: 920, y: 585, z: 150 }, heading: 185, high: 550 },
      { leaves: '11.1e', lands: '11.3', on: { x: 914, y: 584.5, z: 8 }, heading: 210, high: 240 },
      { leaves: '11.1+', lands: '11.4', on: { x: 788, y: 510, z: 12 }, heading: 240, high: 112 }
    ]
  },
  turn: { to: { x: 1033, y: 507 }, heading: 198.8, walks: ['12.1', '12.2+'], from: '12.2+', until: '12.4', steps: 4, moves: 0.6, trod: 240, squares: [['12.3+', 0, 0], ['12.3a', 0.06, 10], ['12.4', 0.06, 10], ['12.4+', 0, 0]] },
  cannon: { opens: '12.4', up: '13.1', eye: 2, far: 700, fires: '13.1', mouth: [278.5, 128.3], kicks: [38.6, 17.5], stub: 0.02, folds: ['15.3', '15.4'] },
  second: { stand: { x: 931, y: 280 }, on: { x: 773, y: 460 }, heading: 94.5, walks: ['15.4', '16.2+'], from: '15.3+', until: '16.2', steps: 6, moves: 0.7, trod: 240, stamps: ['16.2+', '16.2a', '16.3'], high: 0.5, tells: '16.3', rises: '16.4', hangs: 8, lands: '17.1', legs: 6, gives: [0.17, 0, 0, 1] },
  swipe: { stand: { x: 1094, y: 614 }, heading: 111.8, on: { x: 1025, y: 880 }, walks: ['17.2', '18.2'], notches: ['18.2+', '18.3', '18.4'], over: 4, cuts: '20.2+', legs: 6 },
  after: { to: { x: 916, y: 556 }, heading: 180, walks: ['20.3', '21.1'] }
}

// The parts of the machine of the new count: they ask no folder and no span, only the function whose draw was last called.
const HULL53 = 'fight-machine-53', FIRE53 = 'fight-machine-fire-53'
let bound: { pose: MachinePose; fire: Fire } | null = null
const kitFire = Object.values(kitParts)[0]!
const hull53: PartMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? HULL53 : ''),
  make(): THREE.Object3D {
    setBossWounds(false)
    const look = makeBoss(), group = new THREE.Group(), held = new THREE.Group()
    group.add(look.object)
    held.add(group)
    held.userData.machine = { look, states: machineStates(look.object), group } satisfies Machine
    return held
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const m = o.userData.machine as Machine, n = s.v?.[0]
    m.group.position.set(0, 0, 0)
    m.group.rotation.set(0, 0, 0)
    m.group.scale.set(1, 1, 1)
    m.group.visible = bound !== null && n !== undefined
    if (bound && n !== undefined) bound.pose(n, m, ctx.light)
  },
  drop(o: THREE.Object3D): void {
    ;(o.userData.machine as Machine | undefined)?.look.dispose()
  }
}
const fire53: PartMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? FIRE53 : ''),
  make: (s: Shape, ctx: RealContext): THREE.Object3D => kitFire.make(s, ctx),
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const n = s.v?.[0]
    o.visible = bound !== null && n !== undefined
    if (!bound || n === undefined) return
    drawWith(bound.fire)(atOf(n), [])
    kitFire.pose?.(o, s, ctx)
  },
  drop: (o: THREE.Object3D): void => kitFire.drop?.(o)
}
export const parts: Record<string, PartMaker> = { [HULL53]: hull53, [FIRE53]: fire53 }
// Any pose of the new count on the one body of this file: what a cell's draw is. The fire is none when left out.
export const bound53 = (pose: MachinePose, fire: Fire = () => []): Draw => {
  const mine = { pose, fire }
  return (a, out) => {
    bound = mine
    out.push({ id: HULL53, part: HULL53, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [a.n] })
    out.push({ id: FIRE53, part: FIRE53, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'light', v: [a.n] })
  }
}

const RAD = Math.PI / 180
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
const unit = (u: number): number => Math.min(1, Math.max(0, u))

export interface Beating { pose: MachinePose; stand: (n: number) => Stand; spot: Where; fire: Fire; draw: Draw; parts: Record<string, PartMaker>; stance: (n: number) => Stance; old: (n: number) => number | null; nose: (i: number, n: number) => Spot | null; muzzle: (n: number) => Spot | null; lid: (n: number) => { edge: Spot; ends: readonly [Spot, Spot]; shut: number } }

// `him`: where he is on a frame, for the eye; `on`: the rockets' places as numbers, which overrule the table's.
export function roundOne(given: { lay?: RoundOne; him?: Him; on?: readonly ({ x: number; y: number; z?: number } | null)[]; tell?: Tell } = {}): Beating {
  const L = given.lay ?? ROUND_ONE, him = given.him
  const home: Stand = { x: L.home.x, y: L.home.y, heading: L.home.heading * RAD }
  const slams: Stand = { x: L.slam.stand.x, y: L.slam.stand.y, heading: L.slam.heading * RAD }
  const again: Stand = { x: L.second.stand.x, y: L.second.stand.y, heading: L.second.heading * RAD }
  const swipes: Stand = { x: L.swipe.stand.x, y: L.swipe.stand.y, heading: L.swipe.heading * RAD }

  const gathersFrom = (): number => at(L.slam.tells) + (L.slam.looks ? L.slam.looks.turns + L.slam.looks.holds : 0)
  const gathered = (n: number): number => unit((n - gathersFrom()) / (at(L.slam.rises) - gathersFrom()))
  const old = (n: number): number | null => {
    const S = L.slam, P = L.second, W = L.swipe
    if (n < at(S.rises)) return S.gathers && n > gathersFrom() ? OLD.rear(S.gathers.crouch * gathered(n)) : null
    if (n <= at(S.lands)) {
      const o = risenThenSlam(n, S.rises, S.hangs, S.lands), G = S.gathers
      if (!G || o === null || o >= OLD.rear(1)) return o
      return OLD.rear(G.crouch + (1 - G.crouch) * (1 - (1 - ((o - OLD.rear(0)) / (OLD.rear(1) - OLD.rear(0))) ** G.quickens) ** (1 / G.stops)))
    }
    if (n < at(S.lifts[0])) return HIT.lifted(0)
    if (n < at(S.sets[0])) return HIT.lifted((S.waits?.high ?? SLAM_FOOT.top) * ease(ramp(n, S.lifts[0], S.lifts[1])))
    if (n < at(S.sets[1])) return OLD.rear((S.waits?.rear ?? 1) * (1 - ramp(n, S.sets[0], S.sets[1])))
    if (n < at(P.stamps[0])) return null
    if (n <= at(P.stamps[2])) return OLD.rear(P.high * ease(ramp(n, P.stamps[0], P.stamps[1])) * (1 - ramp(n, P.stamps[1], P.stamps[2])))
    return risenThenSlam(n, P.rises, P.hangs, P.lands) ?? notchedThenSwipe(n, W.notches, W.over, W.cuts)
  }
  const gaped = (n: number): number => {
    const A = L.slam.gapes, hit = at(L.slam.lands)
    if (!GAPE.on || !A || n <= gathersFrom()) return 0
    return n < hit ? unit((n - gathersFrom()) / A.over) : Math.max(0, 1 - (n - hit + 1) / A.shuts)
  }
  const bared = (n: number): number => {
    const A = L.slam.bares, hit = at(L.slam.lands)
    if (!BARES.on || !A || n >= hit) return 0
    return ease(unit((n - (hit - A.leads - A.over)) / A.over)) * (1 - ease(unit((n - (hit - A.goes)) / A.goes)))
  }
  const turned = (n: number, T: { from: string; until: string; steps: number; moves: number }): number => {
    const a = at(T.from), each = (at(T.until) - a) / T.steps
    let t = 0
    for (let i = 0; i < T.steps; i++) t += ease(unit((n - a - i * each) / (each * T.moves))) / T.steps
    return t
  }
  const ground = (n: number): number => {
    const S = L.slam, B = S.bears
    if (!B?.twists || n <= at(S.lands) || n >= at(S.lifts[1])) return 0
    const a = at(S.lands), each = (at(S.lifts[0]) - a) / B.steps
    let t = 0
    for (let i = 0; i < B.steps; i++) t += (i === 0 ? 1 : i % 2 ? -2 : 2) * ease(unit((n - a - i * each) / (each * B.moves)))
    return B.twists * t * (1 - ease(ramp(n, S.lifts[0], S.lifts[1])))
  }
  const stand = (n: number): Stand & { walked: number } => {
    const T = L.turn, P = L.second, p = moved({ ...home, walked: 0 }, slams, ease(ramp(n, L.slam.walks[0], L.slam.walks[1])))
    const q = moved(p, { x: T.to.x, y: T.to.y, heading: p.heading }, ease(ramp(n, T.walks[0], T.walks[1])))
    const t = turned(n, T)
    const r = { ...q, heading: q.heading + wrap(T.heading * RAD - q.heading) * t, walked: q.walked + T.trod * t }
    if (n <= at(P.walks[0])) return r
    const s = moved(r, { x: again.x, y: again.y, heading: r.heading }, ease(ramp(n, P.walks[0], P.walks[1])))
    const u = turned(n, P)
    const v = { ...s, heading: s.heading + wrap(again.heading - s.heading) * u, walked: s.walked + P.trod * u }
    const w = moved(v, swipes, ease(ramp(n, L.swipe.walks[0], L.swipe.walks[1])))
    return moved(w, { x: L.after.to.x, y: L.after.to.y, heading: L.after.heading * RAD }, ease(ramp(n, L.after.walks[0], L.after.walks[1])))
  }
  const weighed = (n: number): { over: number; back: number; sag: number } | null => {
    const rows = L.slam.weighs
    if (!rows || n <= at(rows[0]![0]) || n >= at(rows[rows.length - 1]![0])) return null
    const i = rows.findIndex((r) => n < at(r[0])), a = rows[i - 1]!, b = rows[i]!, u = ease(ramp(n, a[0], b[0]))
    return { over: mix(a[1], b[1], u), back: mix(a[2], b[2], u), sag: mix(a[3], b[3], u) }
  }
  const borne = (n: number): { tip: readonly [number, number]; sag: number } | null => {
    const S = L.slam, Q = L.press, K = L.rockets.kicks, V = L.rockets.shoves, R = Q.rocks, B = S.bears, sq = L.turn.squares, w = weighed(n)
    let over = w?.over ?? 0, back = w?.back ?? 0, sag = w?.sag ?? 0, any = w !== null, fore = 0, left = 0
    if (B && n > at(S.lands) && n < at(S.lifts[1])) {
      const t = turned(n, { from: S.lands, until: S.lifts[0], steps: B.steps, moves: B.moves }) * (1 - ease(ramp(n, S.lifts[0], S.lifts[1])))
      over += B.over * t; sag += B.sinks * t; any = true
    }
    const E = S.looks, G = S.gathers, risen = (unit(((old(n) ?? OLD.rear(0)) - OLD.rear(0)) / (OLD.rear(1) - OLD.rear(0))) - (G?.crouch ?? 0)) / (1 - (G?.crouch ?? 0))
    if (E && n > at(S.tells) && n < at(S.rises)) { over += E.over * (1 - (1 - unit((n - at(S.tells)) / E.turns)) ** 2) * (1 - gathered(n)); any = true }
    if (G && n > gathersFrom() && n < at(S.lands)) { back += G.back * gathered(n); sag += G.sinks * gathered(n) * (1 - unit(risen)); any = true }
    if (S.gives && n > at(S.rises) && n < at(S.lands)) {
      const u = unit(risen) ** S.gives[3]
      back += (S.gives[0] - (G?.back ?? 0)) * u; left += S.gives[1] * u; sag += S.gives[2] * u; any = true
    }
    const H = Q.hunts
    if (H && n > at(H.from) && n < at(H.until)) {
      const a = at(H.from), each = (at(H.until) - a) / H.leans.length, i = Math.min(H.leans.length - 1, Math.floor((n - a) / each)), u = ease(unit((n - a - i * each) / (each * H.moves)))
      const c = Math.cos(home.heading), k = Math.sin(home.heading)
      const lean = (r: readonly [number, number, number] | undefined): readonly [number, number] => {
        if (!r) return [0, 0]
        const dx = r[0] - home.x, dy = r[1] - home.y, far = Math.hypot(dx, dy) || 1
        return [(r[2] * (c * dx + k * dy)) / far, (r[2] * (k * dx - c * dy)) / far]
      }
      const was = lean(H.leans[i - 1]), now = lean(H.leans[i])
      const f = mix(was[0], now[0], u), l = mix(was[1], now[1], u)
      if (Math.hypot(f, l) > 1e-9) { fore += f; left += l; any = true }
    }
    const P = L.second
    if (P.gives && n > at(P.rises) && n < at(P.lands)) {
      const u = unit(((old(n) ?? OLD.rear(0)) - OLD.rear(0)) / (OLD.rear(1) - OLD.rear(0))) ** P.gives[3]
      back += P.gives[0] * u; left += P.gives[1] * u; sag += P.gives[2] * u; any = true
    }
    const wide = gaped(n)
    if (wide > 0) { back += ROARS.bow * wide; any = true }
    const bare = bared(n)
    if (bare > 0 && S.bares) { fore += S.bares.tip[0] * bare; left += S.bares.tip[1] * bare; any = true }
    if (K) for (const shot of L.rockets.shots) {
      const k = n - at(shot.leaves)
      if (k >= 0 && k < K[2]) { const u = (1 - k / K[2]) ** 2; back += K[0] * u; sag += K[1] * u; any = true }
    }
    if (V) L.rockets.shots.forEach((shot, i) => {
      const j = n - at(shot.lands)
      if (j < 0 || j >= V[1]) return
      const p = stand(n), to = given.on?.[i] ?? shot.on, ex = to.x - p.x, ey = to.y - p.y, long = Math.hypot(ex, ey) || 1, ch = Math.cos(p.heading), kh = Math.sin(p.heading), u = V[0] * (1 - j / V[1]) ** 2
      fore -= (u * (ch * ex + kh * ey)) / long; left -= (u * (kh * ex - ch * ey)) / long; any = true
    })
    if (R) {
      const k = n - (at(Q.glass) + Q.swing.length - 1)
      if (k >= 0 && k < R[2]) { const u = (1 - k / R[2]) ** 2; back += R[0] * u * Math.cos((2 * Math.PI * k) / R[2]); sag += R[1] * u; any = true }
    }
    if (sq && n > at(sq[0]![0]) && n < at(sq[sq.length - 1]![0])) {
      const i = sq.findIndex((r) => n < at(r[0])), a = sq[i - 1]!, b = sq[i]!, u = ease(ramp(n, a[0], b[0]))
      back -= mix(a[1], b[1], u); sag += mix(a[2], b[2], u); any = true
    }
    if (!any) return null
    const dx = S.on.x - slams.x, dy = S.on.y - slams.y, far = Math.hypot(dx, dy) || 1, c = Math.cos(slams.heading), k = Math.sin(slams.heading)
    return { tip: [(over * (c * dx + k * dy)) / far - back + fore, (over * (k * dx - c * dy)) / far + left], sag }
  }
  const glass = (n: number): number => {
    const Q = L.press, k = n - at(Q.glass)
    return k < 0 ? Q.leans * turned(n, { from: Q.dips, until: Q.glass, steps: Q.steps, moves: Q.moves }) : Q.swing[Math.min(k, Q.swing.length - 1)]!
  }
  const lid = (n: number): { edge: Spot; ends: readonly [Spot, Spot]; shut: number } => {
    const D = L.lid, p = stand(n), shut = glass(n), a = LID.open * (1 - shut), c = Math.cos(a), k = Math.sin(a), b = borne(n), hub = D.hub ?? 0
    const of = (q: readonly [number, number, number]): number => q[0] + q[1] * c + q[2] * k
    const fore = of(D.fore), left = of(D.left), high = of(D.high)
    const told = (f: number, l: number, h: number): Spot => {
      const t = b ? Math.hypot(b.tip[0], b.tip[1]) : 0
      if (!b || t === 0) return pointOf(p, f, l, h - (b?.sag ?? 0))
      const ax = -b.tip[1] / t, ay = b.tip[0] / t, z = h - hub, ct = Math.cos(t), st = Math.sin(t), dot = (ax * f + ay * l) * (1 - ct)
      return pointOf(p, f * ct + ay * z * st + ax * dot, l * ct - ax * z * st + ay * dot, hub + z * ct + (ax * l - ay * f) * st - b.sag)
    }
    return { edge: told(fore, left, high), ends: [told(fore - D.run, left, high), told(fore + D.run, left, high)], shut }
  }
  const recoil = (n: number): number => kick(secondsOf(n) - secondsOf(at(L.cannon.fires)), TIMES.recoil)
  const muzzle = (n: number): Spot | null => {
    const C = L.cannon, k = recoil(n)
    return n < at(C.up) || n >= at(C.folds[0]) ? null : pointOf(stand(n), C.mouth[0] - C.kicks[0] * k, 0, C.mouth[1] - C.kicks[1] * k)
  }
  const blast = (n: number, p: Stand): Stance['big'] => {
    const C = L.cannon, tell = beam(n, p, pointOf(p, C.far, 0, 0), false)
    if (n < at(C.fires)) return tell
    const a = pointOf(p, C.mouth[0], 0, 0), b = pointOf(p, C.mouth[0] + C.stub, 0, 0)
    return { ...tell, firedAt: secondsOf(at(C.fires)), x0: a.x, y0: a.y, x1: b.x, y1: b.y }
  }
  const stance = (n: number): Stance => {
    const p = stand(n), o = old(n), he = him?.(n) ?? null
    const S = L.slam, P = L.second, W = L.swipe, C = L.cannon, Q = L.press, tell = given.tell, shuts = at(Q.glass) + Q.swing.length - 1
    const waits = tell ? 0 : n <= at(S.lands) ? ease(ramp(n, S.tells, S.lands)) : n <= at(P.lands) ? ease(ramp(n, P.tells, P.lands)) : n < at(W.cuts) ? ease(ramp(n, W.notches[0]!, W.notches[W.notches.length - 1]!)) : 0
    const up = ease(ramp(n, C.opens, C.up)) * (1 - ease(ramp(n, C.folds[0], C.folds[1])))
    const lamp = mix(1, L.tell.lamps, waits)
    const lamps = [1, 1, 1, 1, 1]
    lamps[LAMP.greaves] = lamp
    lamps[LAMP.knees] = lamp
    lamps[LAMP.hull] = mix(1, Q.lamps, ease(ramp(n, Q.dips, Q.glass)) * (1 - unit((n - shuts) / Q.over)))
    const calm = o === null ? null : n < at(P.stamps[0]) ? calmShare(o, OLD.rear(0) + (n <= at(S.lands) ? S.keeps ?? 0 : 0), Infinity, S.legs) : n < at(W.notches[0]!) ? calmShare(o, OLD.rear(0), OLD.slam(1), P.legs) : calmShare(o, OLD.swipe(0), OLD.swipe(1), W.legs)
    const plain: Partial<MachineStates> = {
      lamps, eye: Math.max(mix(1, L.tell.eye, waits), mix(1, C.eye, up)),
      glass: glass(n),
      press: n < at(Q.dips) ? 0 : Math.min(1, (since(n, Q.dips) + 1) / 3) * (1 - unit((n - shuts) / Q.over)),
      ...(borne(n) ?? {}),
      ...(gaped(n) > 0 ? { roar: gaped(n) } : {})
    }
    const states = !tell ? plain
      : n <= at(S.lands) ? tell.told(plain, tell.forelegs, n, at(S.tells), at(S.lands))
      : n <= at(P.lands) ? tell.told(plain, tell.forelegs, n, at(P.tells), at(P.lands))
      : tell.notched(plain, tell.left, n, W.notches.map((b) => at(b)), at(W.cuts))
    return {
      ...p, old: first(o),
      ...(calm !== null ? { calm } : {}),
      ...(calm !== null && L.slam.leads !== undefined && n <= at(L.slam.lands) ? { leads: L.slam.leads } : {}),
      ...(he ? { him: { x: he.x, y: he.y } } : {}),
      ...(S.bears?.foot && ground(n) !== 0 ? { grinds: { foot: S.bears.foot, turn: ground(n) } } : {}),
      turret: up,
      big: up > 0 ? blast(n, p) : null,
      states
    }
  }

  const target = (i: number): Spot => {
    const shot = L.rockets.shots[i]!, to = given.on?.[i] ?? shot.on
    return { x: to.x, y: to.y, z: to.z ?? 0 }
  }
  const pod = (n: number): Spot => pointOf(stand(n), L.rockets.pod[0], L.rockets.pod[1], L.rockets.pod[2])
  const flown = (i: number, n: number): ((back: number) => Spot) | null => {
    const R = L.rockets, shot = R.shots[i]!, leaves = at(shot.leaves), lands = at(shot.lands)
    if (n >= leaves && n < leaves + R.up) {
      const from = pod(leaves)
      return (back) => { const u = Math.max(0, (n - leaves) / R.up - back); return { x: from.x, y: from.y, z: mix(from.z, R.sky, u * u) } }
    }
    const to = target(i), E = shot.ends
    if (n < lands - R.down || n > lands + (E?.frames ?? 0)) return null
    const dx = Math.cos(shot.heading * RAD), dy = Math.sin(shot.heading * RAD)
    return (back) => {
      const t = n - lands - back * R.down
      if (E && t > 0) { const w = t / E.frames; return { x: to.x + (E.x - to.x) * w, y: to.y + (E.y - to.y) * w, z: to.z * (1 - w) } }
      return { x: to.x + dx * R.pace * t, y: to.y + dy * R.pace * t, z: to.z - ((shot.high - to.z) * t) / R.down }
    }
  }
  const nose = (i: number, n: number): Spot | null => flown(i, n)?.(0) ?? null
  const fire: Fire = (n) => {
    const out: Flame[] = [], R = L.rockets
    for (let i = 0; i < R.shots.length; i++) {
      const p = flown(i, n)
      if (!p) continue
      const k = R.long / 0.2
      for (const [a, b, wide, power] of ROCKET.tail) out.push({ kind: 'bar', from: p(b * k), to: p(a * k), wide, colour: HOT, k: power })
      out.push({ kind: 'bar', from: p(ROCKET.body * k), to: p(0), wide: ROCKET.wide, colour: ROCKET.dark, k: 1 })
      out.push({ kind: 'puff', at: p(0), r: ROCKET.nose, colour: HOT, k: 1, add: true }, { kind: 'glow', at: p(0), colour: HOT, power: 0.6, reach: 500 })
    }
    return out
  }
  const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
  const draw = bound53(pose, fire)
  return {
    pose, parts,
    stand: (n) => { const s = stand(n); return { x: s.x, y: s.y, heading: s.heading } },
    spot: (a) => { const s = stand(a.n); return { x: s.x, y: s.y, z: HULL.z } },
    fire, draw, stance, old, nose, muzzle, lid
  }
}
