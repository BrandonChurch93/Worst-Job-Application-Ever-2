import * as THREE from 'three'
import { makeBoss } from '../../../boss/look1'
import { TIMES, kick } from '../../../boss/look1/pose'
import { setBossWounds } from '../../../boss/look1/dread'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { at, ramp, since, within } from '../clock'
import { atOf, type Draw, type Spot, type Where } from '../contract'
import { HIT, HOT, HULL, OLD, ROCKET, SLAM_FOOT, act, beam, calmShare, drawWith, ease, first, mix, moved, parts as kitParts, pointOf, rearThenSlam, secondsOf, type Fire, type Flame, type Him, type Stance, type Stand } from './machine-acts'
import type { Machine, MachinePose } from './machine-stand'
import { LAMP, machineStates } from './machine-states'

// The machine of the first round of the beating, for a thin cell: a cell calls `roundOne` and exports what it gives.
// Every place and beat is in the table `ROUND_ONE`; frames come from the clock. Pixels on the page, heights over the floor, headings in degrees.
// No burst, no dust and no light on a place where a rocket will land is drawn here.
// The cannon fires on its beat with the look's own flash, smoke and recoil of the body and with no bar of its own: `muzzle` gives the mouth's place by frame.
export interface Rocket { leaves: string; lands: string; on: { x: number; y: number; z?: number }; slant?: { far: number; high: number; along: readonly [number, number] } }
export interface RoundOne {
  home: { x: number; y: number; heading: number }
  press: { dips: string; until: string; glass: string; over: number }
  slam: { stand: { x: number; y: number }; on: { x: number; y: number }; heading: number; walks: readonly [string, string]; rises: string; lands: string; lifts: readonly [string, string]; sets: readonly [string, string]; legs: number }
  tell: { lamps: number; eye: number }
  rockets: { pod: readonly [number, number, number]; sky: number; up: number; down: number; dark: number; long: number; shots: readonly Rocket[] }
  turn: { to: { x: number; y: number }; heading: number; walks: readonly [string, string]; from: string; until: string; steps: number; moves: number; trod: number }
  cannon: { opens: string; up: string; eye: number; far: number; fires: string; mouth: readonly [number, number]; kicks: readonly [number, number]; stub: number }
}
export const ROUND_ONE: RoundOne = {
  home: { x: 1150, y: 560, heading: 180 },
  press: { dips: '9.2+', until: '9.3', glass: '9.3', over: 4 },
  slam: { stand: { x: 1210, y: 555 }, on: { x: 1000, y: 612 }, heading: 130, walks: ['9.3', '9.4'], rises: '9.4', lands: '10.2+', lifts: ['10.4', '10.4+'], sets: ['11.4+', '12.1'], legs: 6 },
  tell: { lamps: 2.2, eye: 1.8 },
  rockets: {
    pod: [-70, 0, 190], sky: 1500, up: 16, down: 12, dark: 4, long: 0.16,
    shots: [
      { leaves: '11.1', lands: '11.2', on: { x: 920, y: 585, z: 150 } },
      { leaves: '11.1e', lands: '11.3', on: { x: 920, y: 585, z: 3 }, slant: { far: 300, high: 600, along: [-205, -186] } },
      { leaves: '11.1+', lands: '11.4', on: { x: 689, y: 399, z: 106 } }
    ]
  },
  turn: { to: { x: 1033, y: 507 }, heading: 198.8, walks: ['12.1', '12.2+'], from: '12.2', until: '12.3+', steps: 4, moves: 0.7, trod: 240 },
  cannon: { opens: '12.4', up: '13.1', eye: 2, far: 700, fires: '13.1', mouth: [278.5, 128.3], kicks: [38.6, 17.5], stub: 0.02 }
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

export interface Beating { pose: MachinePose; stand: (n: number) => Stand; spot: Where; fire: Fire; draw: Draw; parts: Record<string, PartMaker>; stance: (n: number) => Stance; old: (n: number) => number | null; nose: (i: number, n: number) => Spot | null; muzzle: (n: number) => Spot | null }

// `him`: where he is on a frame, for the eye; `on`: the rockets' places as numbers, which overrule the table's.
export function roundOne(given: { lay?: RoundOne; him?: Him; on?: readonly ({ x: number; y: number; z?: number } | null)[] } = {}): Beating {
  const L = given.lay ?? ROUND_ONE, him = given.him
  const home: Stand = { x: L.home.x, y: L.home.y, heading: L.home.heading * RAD }
  const slams: Stand = { x: L.slam.stand.x, y: L.slam.stand.y, heading: L.slam.heading * RAD }

  const old = (n: number): number | null => {
    const S = L.slam, k = n - 1
    if (k < at(S.rises)) return null
    if (k <= at(S.lands)) return rearThenSlam(k, S.rises, S.lands)
    if (n < at(S.lifts[0])) return HIT.lifted(0)
    if (n < at(S.sets[0])) return HIT.lifted(SLAM_FOOT.top * ease(ramp(n, S.lifts[0], S.lifts[1])))
    if (n < at(S.sets[1])) return OLD.rear(1 - ramp(n, S.sets[0], S.sets[1]))
    return null
  }
  const turned = (n: number): number => {
    const T = L.turn, a = at(T.from), each = (at(T.until) - a) / T.steps
    let t = 0
    for (let i = 0; i < T.steps; i++) t += ease(unit((n - a - i * each) / (each * T.moves))) / T.steps
    return t
  }
  const stand = (n: number): Stand & { walked: number } => {
    const T = L.turn, p = moved({ ...home, walked: 0 }, slams, ease(ramp(n, L.slam.walks[0], L.slam.walks[1])))
    const q = moved(p, { x: T.to.x, y: T.to.y, heading: p.heading }, ease(ramp(n, T.walks[0], T.walks[1])))
    const t = turned(n)
    return { ...q, heading: q.heading + wrap(T.heading * RAD - q.heading) * t, walked: q.walked + T.trod * t }
  }
  const recoil = (n: number): number => kick(secondsOf(n) - secondsOf(at(L.cannon.fires)), TIMES.recoil)
  const muzzle = (n: number): Spot | null => {
    const C = L.cannon, k = recoil(n)
    return n < at(C.up) ? null : pointOf(stand(n), C.mouth[0] - C.kicks[0] * k, 0, C.mouth[1] - C.kicks[1] * k)
  }
  const blast = (n: number, p: Stand): Stance['big'] => {
    const C = L.cannon, tell = beam(n, p, pointOf(p, C.far, 0, 0), false)
    if (n < at(C.fires)) return tell
    const a = pointOf(p, C.mouth[0], 0, 0), b = pointOf(p, C.mouth[0] + C.stub, 0, 0)
    return { ...tell, firedAt: secondsOf(at(C.fires)), x0: a.x, y0: a.y, x1: b.x, y1: b.y }
  }
  const stance = (n: number): Stance => {
    const p = stand(n), o = old(n), he = him?.(n) ?? null
    const waits = n <= at(L.slam.lands) ? ease(ramp(n, L.slam.rises, L.slam.lands)) : 0
    const up = ease(ramp(n, L.cannon.opens, L.cannon.up))
    const lamp = mix(1, L.tell.lamps, waits)
    const lamps = [1, 1, 1, 1, 1]
    lamps[LAMP.greaves] = lamp
    lamps[LAMP.knees] = lamp
    return {
      ...p, old: first(o),
      ...(o !== null ? { calm: calmShare(o, OLD.rear(0), Infinity, L.slam.legs) } : {}),
      ...(he ? { him: { x: he.x, y: he.y } } : {}),
      turret: up,
      big: up > 0 ? blast(n, p) : null,
      states: {
        lamps, eye: Math.max(mix(1, L.tell.eye, waits), mix(1, L.cannon.eye, up)),
        glass: unit(since(n, L.press.glass) / L.press.over),
        press: within(n, L.press.dips, L.press.until) ? Math.min(1, since(n, L.press.dips) / 3) * (1 - ramp(n, L.press.dips, L.press.until)) : 0
      }
    }
  }

  const target = (i: number): Spot => {
    const shot = L.rockets.shots[i]!, to = given.on?.[i] ?? shot.on
    return { x: to.x, y: to.y, z: to.z ?? 0 }
  }
  const pod = (n: number): Spot => pointOf(stand(n), L.rockets.pod[0], L.rockets.pod[1], L.rockets.pod[2])
  const flown = (i: number, n: number): { p: (back: number) => Spot; lit: boolean } | null => {
    const R = L.rockets, shot = R.shots[i]!, leaves = at(shot.leaves), lands = at(shot.lands)
    if (n >= leaves && n < leaves + R.up) {
      const from = pod(leaves)
      return { p: (back) => { const u = Math.max(0, (n - leaves) / R.up - back); return { x: from.x, y: from.y, z: mix(from.z, R.sky, u * u) } }, lit: true }
    }
    if (n <= lands - R.down || n > lands) return null
    const to = target(i)
    if (shot.slant) {
      const S = shot.slant, far = Math.hypot(S.along[0], S.along[1]) || 1, dx = S.along[0] / far, dy = S.along[1] / far
      return { p: (back) => { const u = Math.max(0, (n - (lands - R.down)) / R.down - back), w = 1 - u; return { x: to.x - dx * S.far * w, y: to.y - dy * S.far * w, z: to.z + S.high * w * w } }, lit: n < lands - R.dark }
    }
    return { p: (back) => { const u = Math.max(0, (n - (lands - R.down)) / R.down - back); return { x: to.x, y: to.y, z: mix(R.sky, to.z, u) } }, lit: n < lands - R.dark }
  }
  const nose = (i: number, n: number): Spot | null => flown(i, n)?.p(0) ?? null
  const fire: Fire = (n) => {
    const out: Flame[] = [], R = L.rockets
    for (let i = 0; i < R.shots.length; i++) {
      const f = flown(i, n)
      if (!f) continue
      const k = R.long / 0.2
      for (const [a, b, wide, power] of ROCKET.tail) out.push({ kind: 'bar', from: f.p(b * k), to: f.p(a * k), wide, colour: HOT, k: power })
      out.push({ kind: 'bar', from: f.p(ROCKET.body * k), to: f.p(0), wide: ROCKET.wide, colour: ROCKET.dark, k: 1 })
      out.push({ kind: 'puff', at: f.p(0), r: ROCKET.nose, colour: HOT, k: 1, add: true })
      if (f.lit) out.push({ kind: 'glow', at: f.p(0), colour: HOT, power: 0.6, reach: 500 })
    }
    return out
  }
  const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
  const draw = bound53(pose, fire)
  return {
    pose, parts,
    stand: (n) => { const s = stand(n); return { x: s.x, y: s.y, heading: s.heading } },
    spot: (a) => { const s = stand(a.n); return { x: s.x, y: s.y, z: HULL.z } },
    fire, draw, stance, old, nose, muzzle
  }
}
