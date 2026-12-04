// scratch, unread (order 715), imported by nothing: would replace src/pages/step3/fly-standin.ts (no such file at 7c484154); from fly/src/pages/step3/fly-standin.ts on the effects helper's machine; md5 of this file without this line fe7b6beeba74c685bc95afe866135a01.
// STAND-IN, scratch only, never in the film: the flight test of the new pinball scene (shots 5.2 and 5.3). A ball on a given arc through the air, burning as the comet, on one old film frame that stands still. Everything here is a plain function of the arc's own second `tau`; nothing is kept from frame to frame.
import type { Shape } from '../../stage/types'
import type { CameraPose } from '../../stage/types'
import { toWorld } from '../../stage/camera'
import { playedFrameNow } from '../../film-clock'
import { BALL, TIER_Y, floorZ, tierAt } from '../../table/layout'
import { TRACK } from '../../table/pinfx'

interface Fly { f0: number; tau0: number; shot: string; dark?: number; ride?: number; on?: number[]; hero?: number; cheap?: number[]; off?: number; side?: number; body?: number[] }
const fly = (): Fly | null => ((globalThis as unknown as { __fly?: Fly }).__fly ?? null)

// The arc: from the top of the wire ramp over the three boards down onto the red carpet, `T` seconds; before it the ball climbs the wire, after it it rolls up the carpet.
// The pinball builder's stand-in arc (STATED 1:25 AM MT Dec 4): t seconds from the wire's bend, T = 1.55 s; x = 14.45 - 2.871 t, y = 42.75 - 11.71 t, z = 1.4 + 16.9 t - 11.9 t t. Before it the ball climbs the wire; after it it rolls up the carpet.
export const ARC = { from: [14.45, 42.75, 1.4], T: 1.55, wire: [6.9, 42.65, -3] }
export function arc(tau: number): [number, number, number] {
  const { from, T, wire } = ARC
  if (tau < 0) {
    const d = [from[0]! - wire[0]!, from[1]! - wire[1]!, from[2]! - wire[2]!]
    const l = Math.hypot(d[0]!, d[1]!, d[2]!)
    const k = (tau * 12) / l
    return [from[0]! + d[0]! * k, from[1]! + d[1]! * k, from[2]! + d[2]! * k]
  }
  const t = Math.min(tau, T)
  const over = tau - t
  return [14.45 - 2.871 * t - 0.42 * over, 42.75 - 11.71 * t - 11.9 * over, 1.4 + 16.9 * t - 11.9 * t * t]
}

export function flyTau(): number | null {
  const f = fly()
  const p = playedFrameNow()
  if (!f || p === null) return null
  return f.tau0 + (p - f.f0) / 60
}

export function flyBall(): { x: number; y: number; z: number } | null {
  const tau = flyTau()
  if (tau === null) return null
  const p = arc(tau)
  return { x: p[0], y: p[1], z: p[2] }
}

const world = (p: [number, number, number], up = 0.5): [number, number, number] => toWorld(p[0] * BALL, p[1] * BALL, (p[2] + up) * BALL)

export function flyPose(): CameraPose | null {
  const f = fly()
  const tau = flyTau()
  if (!f || tau === null) return null
  if (f.shot === 'side') {
    const mid = 540 - ((TIER_Y[0]! + TIER_Y[2]! + 11.25) / 2) * BALL
    return { eye: [960 + 3400, mid - 250, 1500], target: [0, mid + 60, 230], up: [0, 0, 1], fov: 35 }
  }
  // Close above and behind the ball, looking past it at the door.
  const b = world(arc(tau))
  const door = world([9.5, 21.35, -1], 1)
  const k = Math.max(0, Math.min(1, (tau - 0.75) / 0.75))
  const eye: [number, number, number] = [b[0] + 30 + (f.side ?? 0) * BALL, b[1] - 3.4 * BALL, b[2] + (1.7 + 0.5 * k) * BALL]
  const far: [number, number, number] = [b[0] + (door[0] - b[0]) * 0.55, b[1] + (door[1] - b[1]) * 0.55, b[2] + (door[2] - b[2]) * 0.55]
  return { eye, target: far, up: [0, 0, 1], fov: 42 }
}

// The shapes: the fire of the ball on the arc in place of the old one, the ball's own light moved with it, and the dark.
export function flyShapes(out: Shape[], time: number): void {
  const f = fly()
  const tau = flyTau()
  if (!f || tau === null) return
  for (let i = out.length - 1; i >= 0; i--) {
    const id = out[i]!.id
    if (id === 'pinfx.fire.0' || id === 'pinfx.ride' || id === 'pinfx.calm' || id === 'pinfx.trail' || id.startsWith('pinfx.mark.')) out.splice(i, 1)
  }
  if (f.off) {
    for (let i = out.length - 1; i >= 0; i--) if (out[i]!.id.startsWith('pinfx.')) out.splice(i, 1)
    return
  }
  if (f.cheap) out.push({ id: 'pinfx.cheap', part: 'table-lights', kind: 'box', x: 0, y: TIER_Y[0]! * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: f.cheap })
  const head = arc(tau)
  const at = (p: [number, number, number]): [number, number, number] => [p[0] * BALL, p[1] * BALL, p[2] * BALL + BALL / 2]
  const h = at(head)
  const v: number[] = [1, 0, time + tau, 5, f.hero ?? 1]
  for (let j = 0; j < TRACK.points; j++) v.push(...at(arc(tau - j / TRACK.hz)))
  out.push({ id: 'pinfx.fire.0', part: 'table-lights', kind: 'box', x: h[0], y: h[1], w: 0, h: 0, z0: h[2], z1: h[2], tone: 'light', v })
  out.push({ id: 'pinfx.air', part: 'table-lights', kind: 'box', x: 0, y: TIER_Y[0]! * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [Math.max(0, Math.ceil(tau * TRACK.hz) + 1)] })
  if (f.body) out.push({ id: 'pinfx.body', part: 'table-lights', kind: 'box', x: 0, y: TIER_Y[0]! * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: f.body })
  if (f.ride) out.push({ id: 'pinfx.ride', part: 'table-lights', kind: 'box', x: 0, y: TIER_Y[0]! * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [1] })
  const hero = out.find((s) => s.id === 'fx.hero')
  if (hero) {
    hero.x = h[0]
    hero.y = h[1]
    hero.z0 = h[2]
    hero.z1 = h[2]
  }
  if (!f.dark) return
  // The dark: each board's lamps burst on at its own second of the arc (`on`, by tier), before it they are out.
  const on = f.on ?? [1.25, 0.5, 0]
  const lit = (k: number): number => (tau >= on[k]! ? 1 : 0.03)
  const flash = (k: number): number => (tau >= on[k]! ? Math.max(0, 1 - (tau - on[k]!) / 0.2) * 0.6 : 0)
  const whole = (lit(0) + lit(1) + lit(2)) / 3
  for (const s of out) {
    if (s.part !== 'table-lights' || !s.v || s.v.length === 0) continue
    if (s.kind === 'anchor') s.v = s.v.map((x, i) => (i === 1 ? x : x * whole))
    else if (s.id.startsWith('lamp.') || s.id.startsWith('insert.')) {
      const k = tierAt(Math.max(TIER_Y[0]!, Math.min(48.99, (s.y + s.h / 2) / BALL)))
      s.v = [Math.min(1, s.v[0]! * lit(k) + flash(k)), ...s.v.slice(1)]
    }
  }
  if (!out.some((s) => s.id === 'pinfx.dark')) out.push({ id: 'pinfx.dark', part: 'table-lights', kind: 'box', x: 0, y: TIER_Y[0]! * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [1 - whole] })
  void floorZ
}
