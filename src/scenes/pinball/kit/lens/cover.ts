// PINBALL SCENE, THE LENS KIT: WHAT STANDS BETWEEN THE LENS AND HIM ON THE STREET (pin_lens_2). A list of the Street's standing things as plain
// solids, read from src/table/layout.ts, with heights taken from the built parts' own tables (named beside each). It is a RECKONING for projection:
// boxes, prisms, rounds, walls and tubes, not the drawn model; the drawn frame is the proof. Balls; x across, y down the page, z up from the page
// (the Street's floor is floorZ(2)). Nothing here keeps memory.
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
    // a guide wire is taken to be here. Its hoops and the trestles under them are not laid here: a ramp counts for less than it hides.
    if (!r) continue
    const pts = r.points as V3[]
    const side = (i: number): [number, number] => {
      const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    }
    const lines = RAMP.map(([across, up]) => pts.map((q, i) => [q[0] + side(i)[0] * px(across), q[1] + side(i)[1] * px(across), q[2] + px(up)] as V3))
    out.push({ id, kind: 'wire', has: (q) => lines.some((l) => l.some((e, i) => i > 0 && seg3(q, l[i - 1]!, e) <= HALF.wire)) })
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
