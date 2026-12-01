import { config, stepHz } from '../../config'
import type { CameraPose, Shape } from '../../stage/types'
import { APRON_Y, BALL, GRAVITY, table, tierAt, TIER_Y } from '../../table/layout'
import { CHAIN, HELD, TAILS, TRAIL, TRAIL_FILM, waveAt } from '../../table/show'
import { HOME, type Run, type Stop } from './routes'
import { STRIKE } from './strikes'

// The arrow inside the ball is shaken by every strike of a frenzy: how far, how many times a second, and for how long.
export const RATTLE = { by: 0.22, hz: 13, seconds: 0.16 }

// The strikes the page keeps, as the light show reads them: x, y, age, hard, four numbers each, in balls and seconds.
export function strikesAt(ring: number[] | undefined, t: number): number[] {
  const out: number[] = []
  if (!ring) return out
  for (let i = 0; i + STRIKE.each <= ring.length; i += STRIKE.each) {
    const age = t - ring[i + 1]!
    if (age >= 0 && age <= STRIKE.seconds) out.push(ring[i + 2]!, ring[i + 3]!, age, ring[i + 4]!)
  }
  return out
}

// The trail of the clear ball in a frenzy: from the ball back through the places it was last struck, as one shape whose `v` is the points in page pixels, three numbers each.
export function trailShape(ring: number[] | undefined, t: number, x: number, y: number, z: number): Shape | null {
  if (!ring) return null
  const pts = [x * BALL, y * BALL, z]
  let left = TRAIL.long
  let px = x
  let py = y
  for (let i = ring.length - STRIKE.each; i >= 0 && left > 0 && pts.length < TRAIL.points * 3; i -= STRIKE.each) {
    if (t - ring[i + 1]! > TRAIL.seconds) break
    if (ring[i + 4]! < 3) continue
    const qx = ring[i + 2]!
    const qy = ring[i + 3]!
    const d = Math.hypot(qx - px, qy - py)
    if (d < 1e-3) continue
    const k = Math.min(1, left / d)
    px += (qx - px) * k
    py += (qy - py) * k
    left -= d
    pts.push(px * BALL, py * BALL, z)
  }
  if (pts.length < 6) return null
  return { id: 'show.trail', part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: pts }
}

// The trail of the clear ball on a written route, in the film's storm, where it alone marks the ball: from the ball back to the place it was last thrown on (or, on the steps between a strike and the throw that answers it, the place of that strike), then back through the route's stops before that, `long` at most. The first bend is always written, however near the ball, so that two steps blend bend by bend. `run`: the ball on its route; `route` with `ox`, `oy`, where the route's own middle lies in page balls; `vx`, `vy`: the ball's speed. Where the route has no earlier stop the trail ends at the place of the last strike of `TRAIL_FILM.struck` or harder, if that is young enough.
export function routeTrail(ring: number[] | undefined, run: Run | undefined, route: readonly Stop[], ox: number, oy: number, t: number, x: number, y: number, vx: number, vy: number, z: number): Shape | null {
  if (!run || run[0] === HOME) return trailShape(ring, t, x, y, z)
  const pts = [x * BALL, y * BALL, z]
  let left = TRAIL.long
  let px = x
  let py = y
  const to = (qx: number, qy: number): void => {
    const d = Math.hypot(qx - px, qy - py)
    if (left <= 0 || pts.length >= TRAIL.points * 3) return
    const k = d > 0 ? Math.min(1, left / d) : 1
    px += (qx - px) * k
    py += (qy - py) * k
    left -= d
    pts.push(px * BALL, py * BALL, z)
  }
  let hit = -1
  if (ring) for (let i = ring.length - STRIKE.each; i >= 0 && ring[i + 1]! > run[1] && hit < 0; i -= STRIKE.each) if (ring[i + 4]! >= 3) hit = i
  const since = Math.max(0, t - run[1])
  if (hit >= 0) to(ring![hit + 2]!, ring![hit + 3]!)
  else to(x - vx * since, y - vy * since + 0.5 * GRAVITY * since * since)
  for (let j = run[0] - (hit >= 0 || run[3] > 0 ? 1 : 2); j >= 0; j--) to(ox + route[j % route.length]![0], oy + route[j % route.length]![1])
  if (ring) {
    for (let i = ring.length - STRIKE.each; i >= 0 && t - ring[i + 1]! <= TRAIL.seconds; i -= STRIKE.each) {
      if (ring[i + 4]! < TRAIL_FILM.struck || ring[i + 1]! > run[1]) continue
      to(ring[i + 2]!, ring[i + 3]!)
      break
    }
  }
  if (pts.length < 6) return null
  return { id: 'show.trail', part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: pts }
}

// The trail of the steel ball `i` in the film: two points in page pixels, the ball and the trail's end.
export function steelTrail(i: number, ring: number[] | undefined, t: number, x: number, y: number, vx: number, vy: number, z: number): Shape | null {
  const speed = Math.hypot(vx, vy)
  if (i > TAILS.most || speed < TAILS.least) return null
  const ux = -vx / speed
  const uy = -vy / speed
  let long = Math.min(TAILS.long, speed * TAILS.seconds)
  if (ring) {
    for (let j = ring.length - STRIKE.each; j >= 0 && t - ring[j + 1]! <= TAILS.seconds; j -= STRIKE.each) {
      const dx = ring[j + 2]! - x
      const dy = ring[j + 3]! - y
      const along = dx * ux + dy * uy
      if (along > 0 && along < long && Math.abs(dx * uy - dy * ux) < TAILS.near) long = along
    }
  }
  if (long < TAILS.short) return null
  return { id: `show.trail.${i}`, part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [x * BALL, y * BALL, z, (x + ux * long) * BALL, (y + uy * long) * BALL, z] }
}

// The light show on the shapes the machine has drawn: a strike's wave lights the floor windows it passes, and in a frenzy the tier's other cups fire in a chain.
export function showOn(shapes: Shape[], ring: number[] | undefined, t: number): void {
  if (!ring || ring.length === 0) return
  const strikes = strikesAt(ring, t)
  if (strikes.length === 0) return
  const cups = new Map<string, number>()
  for (let i = 0; i + STRIKE.each <= ring.length; i += STRIKE.each) {
    const age = t - ring[i + 1]!
    if (ring[i + 4]! < 3 || age < 0 || age > CHAIN.seconds || ring[i]! % CHAIN.every !== 0) continue
    const k = tierAt(Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, ring[i + 3]!)))
    const tier = table.bumpers.filter((b) => b.tier === k).sort((a, b) => Math.hypot(a.c[0] - ring[i + 2]!, a.c[1] - ring[i + 3]!) - Math.hypot(b.c[0] - ring[i + 2]!, b.c[1] - ring[i + 3]!))
    tier.forEach((b, j) => {
      const since = age - CHAIN.gap * (j + 1)
      if (since >= 0) cups.set(`bumper.${b.id}`, Math.min(cups.get(`bumper.${b.id}`) ?? 9, since))
    })
  }
  for (const s of shapes) {
    if (s.id.startsWith('insert.')) {
      const level = waveAt(strikes, (s.x + s.w / 2) / BALL, (s.y + s.h / 2) / BALL)
      if (level > (s.v?.[0] ?? 0)) s.v = [level, ...(s.v ?? [0]).slice(1)]
    } else if (cups.has(s.id)) {
      const since = cups.get(s.id)!
      if (since < (s.v?.[0] ?? 9)) s.v = [since, ...(s.v ?? [9]).slice(1)]
    }
  }
}

// How the camera sees a place of the page: how many pixels of the picture one page pixel is there, and how many pixels of the picture the place stands from the picture's nearest edge.
export function seenAt(cam: CameraPose, x: number, y: number, z: number): [number, number] {
  const at = [x - 960 - cam.eye[0], 540 - y - cam.eye[1], z - cam.eye[2]]
  const f = [cam.target[0] - cam.eye[0], cam.target[1] - cam.eye[1], cam.target[2] - cam.eye[2]]
  const far = Math.hypot(f[0]!, f[1]!, f[2]!)
  const up = cam.up ?? [0, 1, 0]
  const r = [f[1]! * up[2] - f[2]! * up[1], f[2]! * up[0] - f[0]! * up[2], f[0]! * up[1] - f[1]! * up[0]]
  const wide = Math.hypot(r[0]!, r[1]!, r[2]!)
  const deep = (at[0]! * f[0]! + at[1]! * f[1]! + at[2]! * f[2]!) / Math.max(far, 1e-9)
  if (deep <= 1e-6 || wide < 1e-9) return [0, 0]
  const k = HELD.picture[1]! / (2 * deep * Math.tan((cam.fov * Math.PI) / 360))
  const across = ((at[0]! * r[0]! + at[1]! * r[1]! + at[2]! * r[2]!) / wide) * k
  const u = [r[1]! * f[2]! - r[2]! * f[1]!, r[2]! * f[0]! - r[0]! * f[2]!, r[0]! * f[1]! - r[1]! * f[0]!]
  const high = ((at[0]! * u[0]! + at[1]! * u[1]! + at[2]! * u[2]!) / (wide * far)) * k
  return [k, Math.max(0, Math.min(HELD.picture[0]! / 2 - Math.abs(across), HELD.picture[1]! / 2 - Math.abs(high)))]
}

// How far into its film frame the page's second `time` is, in seconds: the pictures that make one frame's blur are taken across the first part of the frame. The page's clock reads `FRAME.behind` steps less than the film's at the same picture.
export const FRAME = { behind: 1 }
export function frameLag(time: number): number {
  const film = time + FRAME.behind / stepHz
  return film - Math.floor(film * config.film.fps + 1e-6) / config.film.fps
}

// The ring of the held instant: where the ball stood still, as one shape whose `v` is how far through its life the ring is, 0 to 1, whether the machine still stands, how wide the ring is and the radius at which its light is gone, both in page pixels, and the point the camera path looks at, with no kick in it, so the ring can be drawn where the path alone shows it. The ring's age is that of the start of its film frame, `lag` seconds back, so the ring does not grow while the shutter is open and its band is not smeared outward.
export function ringShape(still: number[], t: number, z: number, cam: CameraPose, lag = 0): Shape | null {
  const since = t - still[1]!
  if (since < 0 || since >= HELD.seconds) return null
  const age = Math.max(0, since - lag)
  const [k, edge] = seenAt(cam, still[4]! * BALL, still[5]! * BALL, z)
  if (k <= 0) return null
  const wide = Math.min(HELD.wide * BALL, HELD.most / k)
  const reach = Math.max(HELD.ring[0]! * BALL, Math.min(HELD.ring[1]! * BALL, edge / k - wide / 2))
  return { id: 'show.ring', part: 'table-lights', kind: 'box', x: still[4]! * BALL, y: still[5]! * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [age / HELD.seconds, still[3] === 0 ? 1 : 0, wide, reach, cam.target[0], cam.target[1], cam.target[2]] }
}
