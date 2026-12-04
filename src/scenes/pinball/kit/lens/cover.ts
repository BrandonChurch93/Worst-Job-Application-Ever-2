// PINBALL SCENE, THE LENS KIT: WHAT STANDS BETWEEN THE LENS AND HIM ON THE STREET (pin_lens_2). A list of the Street's standing things as plain
// solids, read from src/table/layout.ts, with heights taken from the built parts' own tables (named beside each). It is a RECKONING for projection:
// boxes, prisms, rounds, walls and tubes, not the drawn model; the drawn frame is the proof. Balls; x across, y down the page, z up from the page
// (the Street's floor is floorZ(2)). Nothing here keeps memory.
import * as THREE from 'three'
import { BALL, COS25, FLIP, FLIP_REACH, SIN25, TIER_Y, floorZ, table } from '../../../../table/layout'
import { add, len, mul, sub, unit, type V3 } from './math'

// Heights above the floor, in pixels of the built parts (a ball is BALL pixels), each with the table it is read off.
const HIGH = {
  wall: 60, // src/table/real/frame/tier.ts WALL.height
  wire: 34, // src/table/real/hardware/tier.ts WIRE.height: the guide wires
  post: 46, // src/table/real/hardware/tier.ts POST.shoulder
  sling: 50, // src/table/real/models/street/things.ts PLATE.z + PLATE.thick + 2: the road sign that lies on a slingshot's three posts
  bat: 56, // src/table/real/play/flippers.ts BAT.top
  drop: 44, // src/table/real/play/targets.ts PLATE.tall
  spinner: 77 // src/table/real/play/targets.ts SPINNER.axle + SPINNER.half + 3
}
const px = (v: number): number => v / BALL
// The four wires of a wire ramp: how far across from the rail's line, how far up (pixels; src/table/real/play/ramps.ts TRACK under, underUp, side, sideUp).
const RAMP: [number, number][] = [[-36, 10.06], [36, 10.06], [-58.15, 40], [58.15, 40]]
// How thick a wall and a wire are taken to be (half, balls), and how fine a ray is walked.
const HALF = { wall: 0.07, wire: 0.05 }
const STEP = 0.04

// 'solid' hides what is behind it; 'wire' is a rail, a wire ramp or a cage: it bars what is behind it.
export interface Thing { id: string; kind: 'solid' | 'wire'; has(p: V3): boolean }

const K = 2
const Y = TIER_Y[K]!
const G = floorZ(K)
const seg2 = (px0: number, py0: number, a: [number, number], b: [number, number]): number => {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const u = Math.max(0, Math.min(1, ((px0 - a[0]) * dx + (py0 - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(px0 - a[0] - dx * u, py0 - a[1] - dy * u)
}
const seg3 = (p: V3, a: V3, b: V3): number => {
  const d = sub(b, a)
  const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1)))
  return len(sub(p, add(a, mul(d, u))))
}
const inTri = (x: number, y: number, t: [number, number][]): boolean => {
  const s = (a: [number, number], b: [number, number]): number => (x - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (y - b[1])
  const d1 = s(t[0]!, t[1]!)
  const d2 = s(t[1]!, t[2]!)
  const d3 = s(t[2]!, t[0]!)
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}
const box = (id: string, kind: Thing['kind'], x0: number, y0: number, w: number, h: number, z0: number, z1: number): Thing => ({ id, kind, has: (p) => p[0] >= x0 && p[0] <= x0 + w && p[1] >= y0 && p[1] <= y0 + h && p[2] >= G + z0 && p[2] <= G + z1 })
const round = (id: string, kind: Thing['kind'], c: [number, number], r: number, z0: number, z1: number): Thing => ({ id, kind, has: (p) => p[2] >= G + z0 && p[2] <= G + z1 && Math.hypot(p[0] - c[0], p[1] - c[1]) <= r })
const wall = (id: string, kind: Thing['kind'], a: [number, number], b: [number, number], z1: number, half: number): Thing => ({ id, kind, has: (p) => p[2] >= G && p[2] <= G + z1 && seg2(p[0], p[1], a, b) <= half })
const prism = (id: string, t: [number, number][], z1: number): Thing => ({ id, kind: 'solid', has: (p) => p[2] >= G && p[2] <= G + z1 && inTri(p[0], p[1], t) })
const tube = (id: string, pts: V3[], r: number): Thing => ({ id, kind: 'wire', has: (p) => pts.some((q, i) => i > 0 && seg3(p, pts[i - 1]!, q) <= r) })

// A quick no: true only for a place inside the box round these places, a wire's half thickness out (the slow asking is spared for the rest).
const within = (pts: V3[]): ((q: V3) => boolean) => {
  const lo = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]!)) - HALF.wire)
  const hi = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]!)) + HALF.wire)
  return (q) => q[0] >= lo[0]! && q[0] <= hi[0]! && q[1] >= lo[1]! && q[1] <= hi[1]! && q[2] >= lo[2]! && q[2] <= hi[2]!
}
// THE HIGHWAY'S HOOPS AND TRESTLES, reckoned as src/table/real/play/ramps.ts `highway` and `trestle` build them (read there, not changed): the
// rail's line as the same even curve, a frame of it every 16 pixels; a hoop every TRACK.every pixels along it, open at the top; under each hoop
// that stands high enough and clear of the lanes a trestle of two spread legs with a rung every two balls. Each rod is taken as thick as a guide
// wire is taken to be here (the built rods are 3.1 to 4.8 pixels, a ball is BALL). Pixels inside; balls out.
const TRACK = { under: 36, underUp: 10.06, wire: 4.3, hoopR: 60.4, centre: 48, every: 160 }
const KEEP = ['street.police.foot', 'street.inlane.right', 'street.outlane.right']
/** What was laid, in words, for a probe to print. */
export const STANDS: string[] = []
function stands(pts: V3[]): Thing[] {
  type F = { at: V3; side: V3; up: V3; s: number }
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0] * BALL, -q[1] * BALL, (q[2] - G) * BALL)), false, 'centripetal')
  const total = curve.getLength()
  const n = Math.max(2, Math.round(total / 16))
  const zUp = new THREE.Vector3(0, 0, 1)
  const frames: F[] = []
  for (let i = 0; i <= n; i++) {
    const at = curve.getPointAt(i / n)
    const along = curve.getTangentAt(i / n).normalize()
    const side = new THREE.Vector3().crossVectors(along, zUp).normalize()
    const up = new THREE.Vector3().crossVectors(side, along).normalize()
    frames.push({ at: [at.x, at.y, at.z], side: [side.x, side.y, side.z], up: [up.x, up.y, up.z], s: (i / n) * total })
  }
  const put = (f: F, across: number, up: number): V3 => [f.at[0] + f.side[0] * across + f.up[0] * up, f.at[1] + f.side[1] * across + f.up[1] * up, f.at[2] + f.side[2] * across + f.up[2] * up]
  const balls = (q: V3): V3 => [q[0] / BALL, -q[1] / BALL, q[2] / BALL + G]
  const turn = table.openings.find((o) => o.id === 'street.spiral.turn')
  const clearance = turn ? Math.hypot(turn.b[0] - turn.a[0], turn.b[1] - turn.a[1]) * BALL : BALL
  const lanes = table.openings.filter((o) => KEEP.includes(o.id)).map((o) => [[o.a[0] * BALL, -o.a[1] * BALL], [o.b[0] * BALL, -o.b[1] * BALL]] as [[number, number], [number, number]])
  const clearOf = (x: number, y: number): number => Math.min(Infinity, ...lanes.map(([a, b]) => seg2(x, y, a, b)))
  const hoops: V3[][] = []
  const rods: [V3, V3][] = []
  const said: string[] = []
  const count = Math.floor((total - 90) / TRACK.every)
  const first = 70 + (total - 90 - count * TRACK.every) / 2
  for (let k = 0; k <= count; k++) {
    const want = first + k * TRACK.every
    const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
    const open = (104 * Math.PI) / 180
    const arc: V3[] = []
    for (let i = 0; i <= 14; i++) {
      const a = -open + (i / 14) * open * 2
      arc.push(balls(put(f, Math.sin(a) * TRACK.hoopR, TRACK.centre - Math.cos(a) * TRACK.hoopR)))
    }
    hoops.push(arc)
    const low = put(f, 0, TRACK.centre - TRACK.hoopR)
    const stand = [-1, 1].every((side) => {
      const p = put(f, side * (TRACK.under + 20), 0)
      return clearOf(p[0], p[1]) > clearance + 16
    })
    if (!(low[2] > 16 && stand)) continue
    const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * 0.6))
    const tall = Math.min(tops[0]![2], tops[1]![2])
    const spread = Math.min(20, tall * 0.1)
    const feet = tops.map((p, i) => [p[0] + f.side[0] * (i * 2 - 1) * spread, p[1] + f.side[1] * (i * 2 - 1) * spread, 2.4] as V3)
    const at = (i: number, h: number): V3 => {
      const u = (h - feet[i]![2]) / (tops[i]![2] - feet[i]![2])
      return [feet[i]![0] + (tops[i]![0] - feet[i]![0]) * u, feet[i]![1] + (tops[i]![1] - feet[i]![1]) * u, h]
    }
    for (let i = 0; i < 2; i++) rods.push([balls(feet[i]!), balls(tops[i]!)])
    said.push(feet.map((q) => balls(q)).map((q) => `${q[0].toFixed(2)},${(q[1] - Y).toFixed(2)}`).join(' and ') + ` up to ${(tall / BALL).toFixed(2)}`)
    for (let h = tall - 64; h > 44; h -= 2 * BALL) rods.push([balls(at(0, h)), balls(at(1, h))])
  }
  STANDS.push(`${hoops.length} hoops, ${said.length} trestles with feet at (x, Street y): ${said.join('; ')}`)
  const byHoop = hoops.map((l) => ({ l, near: within(l) }))
  const byRod = rods.map(([a, b]) => ({ a, b, near: within([a, b]) }))
  return [
    { id: 'highway.hoop', kind: 'wire', has: (q) => byHoop.some(({ l, near }) => near(q) && l.some((e, i) => i > 0 && seg3(q, l[i - 1]!, e) <= HALF.wire)) },
    { id: 'highway.trestle', kind: 'wire', has: (q) => byRod.some(({ a, b, near }) => near(q) && seg3(q, a, b) <= HALF.wire) }
  ]
}
// The right and left Street flippers as they hang at rest: from the pivot to the tip's middle.
export const flipperLine = (id: string): { pivot: [number, number]; tip: [number, number] } => {
  const f = table.flippers.find((q) => q.id === id)
  if (!f) throw new Error(`No flipper called "${id}"`)
  const s = f.side === 'left' ? 1 : -1
  return { pivot: f.pivot, tip: [f.pivot[0] + s * FLIP_REACH * COS25, f.pivot[1] + FLIP_REACH * SIN25] }
}

function build(): Thing[] {
  const out: Thing[] = []
  for (const m of table.models) {
    if (m.tier !== K) continue
    const z0 = m.base ?? 0
    // The garage is a wire spiral in a frame on legs: a cage from the floor to its top.
    if (m.round) out.push(round(m.id, 'wire', [m.box[0] + m.box[2] / 2, m.box[1] + m.box[3] / 2], m.box[2] / 2, 0, z0 + m.h))
    else out.push(box(m.id, 'solid', m.box[0], m.box[1], m.box[2], m.box[3], z0, z0 + m.h))
  }
  for (const s of table.slings) if (s.tier === K) out.push(prism(s.id, [s.a, s.b, s.c], px(HIGH.sling)))
  for (const p of table.posts) if (p.tier === K) out.push(round(p.id, 'solid', p.c, p.r, 0, px(HIGH.post)))
  for (const s of table.segs) {
    if (s.tier !== K) continue
    out.push(s.kind === 'wall' ? wall(s.id, 'solid', s.a, s.b, px(HIGH.wall), HALF.wall) : wall(s.id, 'wire', s.a, s.b, px(HIGH.wire), HALF.wire))
  }
  for (const f of table.flippers) {
    if (f.tier !== K) continue
    const l = flipperLine(f.id)
    out.push(wall(f.id, 'solid', l.pivot, l.tip, px(HIGH.bat), (FLIP.radius + FLIP.tip) / 2))
  }
  for (const t of table.targets) {
    if (t.tier !== K) continue
    out.push(box(t.id, t.kind === 'spinner' ? 'wire' : 'solid', t.box[0], t.box[1], t.box[2], t.box[3], 0, px(t.kind === 'spinner' ? HIGH.spinner : HIGH.drop)))
  }
  for (const id of ['highway', 'spiral']) {
    const r = table.rails.find((q) => q.id === id)
    // The ramp AS ITS FOUR WIRES (src/table/real/play/ramps.ts TRACK): two floor wires and two side wires along the rail's own line, each as thick as
    // a guide wire is taken to be here. The highway's HOOPS and the TRESTLES under them are laid below (`stands`), as that file builds them.
    if (!r) continue
    const pts = r.points as V3[]
    const side = (i: number): [number, number] => {
      const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    }
    const lines = RAMP.map(([across, up]) => pts.map((q, i) => [q[0] + side(i)[0] * px(across), q[1] + side(i)[1] * px(across), q[2] + px(up)] as V3))
    const near = within(lines.flat())
    out.push({ id, kind: 'wire', has: (q) => near(q) && lines.some((l) => l.some((e, i) => i > 0 && seg3(q, l[i - 1]!, e) <= HALF.wire)) })
    if (id === 'highway') out.push(...stands(pts))
  }
  // The step up to the Office above the Street's top wall.
  out.push(box('office.step', 'solid', 0, Y - 3, 20, 3.3 - HALF.wall, 0, 1))
  return out
}
export const STREET: Thing[] = build()

// What a ray from the lens meets before it comes to a place: the ids of the things it passes through, nearest first. `short` is how far before the
// place the ray stops being walked (his own half ball, for a place on his round).
export function between(eye: V3, p: V3, short = 0, things: Thing[] = STREET): Thing[] {
  const d = sub(p, eye)
  const far = len(d) - short
  const u = unit(d)
  const hit: Thing[] = []
  for (let s = STEP; s < far; s += STEP) {
    const q: V3 = [eye[0] + u[0] * s, eye[1] + u[1] * s, eye[2] + u[2] * s]
    for (const t of things) if (!hit.includes(t) && t.has(q)) hit.push(t)
  }
  return hit
}

// 17 places on his round as the lens sees it: the middle, 6 at a quarter ball and 10 at 0.43 of a ball from it.
const RING: [number, number][] = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [0.25, (i * Math.PI) / 3] as [number, number]), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [0.43, (i * Math.PI) / 5 + 0.3] as [number, number])]

// How much of him the Street covers from a lens: the share of the 17 places hidden by solids, the share barred by rails, wires and cages, and what
// does it. `b` is his middle (a ball's floor place plus half a ball up). A thing in `own` (the flipper he lies on, say) is counted apart.
export function cover(eye: V3, b: V3, own: string[] = []): { solid: number; wire: number; own: number; by: string[] } {
  const f = unit(sub(b, eye))
  const r = unit([f[1], -f[0], 0])
  const up: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
  let solid = 0
  let wire = 0
  let mine = 0
  const by = new Set<string>()
  for (const [rad, a] of RING) {
    const p = add(b, add(mul(r, rad * Math.cos(a)), mul(up, rad * Math.sin(a))))
    const hit = between(eye, p, 0.5)
    const others = hit.filter((t) => !own.includes(t.id))
    if (others.some((t) => t.kind === 'solid')) solid++
    else if (others.length) wire++
    else if (hit.length) mine++
    for (const t of hit) by.add(t.id)
  }
  return { solid: solid / RING.length, wire: wire / RING.length, own: mine / RING.length, by: [...by] }
}
