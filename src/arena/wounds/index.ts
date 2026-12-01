// The wounds of the boss arena in the film: holes with depth and an outline of their own, the rows of single pits the strafing guns leave, the channel the swept beam cuts, the slam's ring cracks, and what is thrown and stays.
// Drawn only on a frame of the real film (filmFrameNow() not null): on the live site and in every still nothing here is seen. Every value is a function of the film frame and of the boss helper's one list of breaks.
// Every wound is filed under the slab it lies on and rides that slab's pose (the arena helper's slabMatrix).
import * as THREE from 'three'
import { SHOCK } from '../../boss/film/act'
import { CUE, SCENE, filmFrameNow } from '../../boss/film/cues'
import { setBossWounds } from '../../boss/look1/dread'
import type { BossView } from '../../boss/view'
import { capped } from '../../boss/film/cap'
import { hash01 } from '../../core/random'
import { studio } from '../../post/studio'
import type { Emitter } from '../../real/types'
import { lavaAt } from '../lava'
import { woundHeat } from './lights'
import { slabMatrix } from '../lava/slabs'
import { UNDER, underlit } from '../lava/under'
import { ARENA, EYE, PAGE, SLABS } from '../layout'
import { KEEP } from '../clear'
import { pieceKeeps, pieceTrod, plateSink, plateTrod, standsAt } from './feet'
import { roomDayNow, roomDimNow, roomLightNow } from '../roomlight'
import type { Kit } from '../props'
import { lumpGeometry, setOldStands } from '../wreck'
import { makeStands, paneFlat } from './stands'
import { pillarCuts, stumpRubble } from './cuts'
import { finishBeamAt } from '../../boss/film/beam'
import { FURROW, stoneFlight, frontAt, tornAt, beamEnd, furrowHot, hotAt, type Hot, clearedAt, kneltAt, furrowCrumbs, furrowNear, furrowUnder, lipOf, furrow, furrowBow, furrowBurstLumps, furrowBursts, furrowChunks, furrowStream, furrowGrit, furrowGlass, furrowPlates, furrowLifts, furrowEdge, furrowRip, slabCoversFrom, stoneCoversFrom, furrowNotches, TORN_MARK, furrowLiftRubble, furrowPuffs, furrowScorch, furrowSlag, furrowWake, joined, lipAt, sweptAt, thinnedAt, type Rut } from './furrow'
import { ARROW, arrowHalts, blownOut, byFinish, finishEyeAt, nearArrow } from './arrow'
import { HEAVE, heaveRocks, heaveSlabs } from './heave'
import { seamLight, seamWay } from './seam'
import { HOLES, SLAM_AT, WOUND, cracksOf, fps, lumpAt, onEdge, rubbleOf, charHalf, slamCracks, slamFront, slamHalt, slamNear, slamPlates, gapUnder, slamRubble, slabOf, trench, trenchGlass, trenchMolten, trenchRubble, wedgesOf, type Crack, type Hole, type Lump, type Wedge } from './plan'
import { BAND, bandAt, beamLit, Corners, holeMesh, holeStuff, markStuff, needSlabMap, now, pieceGeometry, pieceStuff, puffGeometry, puffStuff, type Puff } from './stuff'

export interface FilmWounds { object: THREE.Group; pose(view: BossView, upright?: number, light?: (e: Emitter) => void, faded?: Readonly<Record<string, number>> | null): void; dispose(): void }

// Where the room's one soft light comes from, in the arena's frame: the upper left.
const KEY = new THREE.Vector3(-0.65, 0.6, 0.55).normalize()
// The colours of what gives no light: the page's ceramic where it broke, what a blast chars, soot.
// The floor's own grey, for the tops of what breaks off it; no warm tint.
const CERAMIC = [0.7, 0.71, 0.73] as const
const CHAR = [0.15, 0.13, 0.12] as const
const SOOT = [0.03, 0.026, 0.025] as const
// The pale ash that lies beside the char of the beam's path.
const ASH = [0.95, 0.9, 0.8] as const
// Things that give no light keep at least this much of their colour in the dark room, so a hole stays darker than the dark floor and is still a hole.
const NIGHT = 0.12

// The twin meshes of what the finishing beam tears up (see pieceOver): their place in the drawing order, after the beam's sheet (the boss helper's fx.ts gives it 12) and before its tongues (46);
// the height of the lens from which every piece counts as in front of the light, px; how far from the beam's line a low lens must stand for its side to count, px;
// the height over the floor from which a piece of the far lip is seen over the beam's light through a low lens, px.
export const OVER_BEAM = 12.5, OVER_HIGH = 600, OVER_CLEAR = 93, OVER_TOP = 85
interface Raft { group: THREE.Group; holes: Corners; cut: Corners; plough: Corners; marks: Corners; glow: Corners; wedges: Wedge[]; lumps: Lump[]; sweptW?: number[]; sweptL?: number[]; trodW?: number[]; trodL?: number[]; sweptG?: number[]; puffs: Puff[]; boxes?: THREE.InstancedMesh; stones?: THREE.InstancedMesh; slabs?: THREE.InstancedMesh; boxesOver?: THREE.InstancedMesh; slabsOver?: THREE.InstancedMesh; glass: Lump[]; panes?: THREE.InstancedMesh }

const h = (a: number, b: number, c: number): number => hash01(a, b, c)

// The body of a hole: rings from its rim down to its bed. Each corner knows how deep it lies and how the room's light falls on it.
function bowl(into: Corners, o: Hole): void {
  const C = WOUND.crater
  const sides = o.kind === 'pit' ? WOUND.pit.sides : C.sides
  const rings = C.rings.length
  const first = into.count
  const aC = [o.x, o.y, o.r, o.born], aD = [o.dir, o.long, o.cool, o.kept]
  const at: THREE.Vector3[] = []
  for (let k = 0; k < rings; k++) for (let i = 0; i < sides; i++) {
    const a = (i / sides) * 6.283
    const p = onEdge(o, a, C.rings[k]! * (k === 0 ? 1.04 : 1 + 0.14 * (h(o.id, k * 64 + i, 311) - 0.5)))
    const z = k === 0 ? 0 : -o.deep * C.fall[k]! * (0.82 + 0.36 * h(o.id, k * 64 + i, 312))
    at.push(new THREE.Vector3(p.x, p.y, z))
    into.add(p.x, p.y, z, { aC, aD, aAmp: o.amp, aPh: o.phase, aS: [C.fall[k]!, 1] })
  }
  const nor = at.map(() => new THREE.Vector3())
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
  const face = (a: number, b: number, c: number): void => {
    into.tri(first + a, first + b, first + c)
    e1.subVectors(at[b]!, at[a]!).cross(e2.subVectors(at[c]!, at[a]!))
    if (e1.z < 0) e1.negate()
    nor[a]!.add(e1); nor[b]!.add(e1); nor[c]!.add(e1)
  }
  for (let k = 0; k < rings - 1; k++) for (let i = 0; i < sides; i++) {
    const a = k * sides + i, b = k * sides + ((i + 1) % sides), c = a + sides, d = b + sides
    face(a, b, c)
    face(c, b, d)
  }
  nor.forEach((n, i) => {
    const depth = C.fall[Math.floor(i / sides)]!
    into.set('aS', first + i, 1, (0.2 + 0.8 * Math.max(0, n.normalize().dot(KEY))) * (1 - 0.5 * depth))
  })
}

// A flat band along a line of places, `side` of its width to each side, with a soft or a hard edge.
function band(into: Corners, pts: readonly { x: number; y: number; w: number; a?: number }[], z: number, wide: number, col: readonly number[], life: readonly number[], soft = false): void {
  let last: number[] | null = null
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d
    const w = (p.w * wide) / 2
    const full = [col[0]!, col[1]!, col[2]!, col[3]! * (p.a ?? 1)], none = [col[0]!, col[1]!, col[2]!, 0]
    const row = soft
      ? [into.add(p.x + nx * w, p.y + ny * w, z, { aCol: none, aLife: life }), into.add(p.x, p.y, z, { aCol: full, aLife: life }), into.add(p.x - nx * w, p.y - ny * w, z, { aCol: none, aLife: life })]
      : [into.add(p.x + nx * w, p.y + ny * w, z, { aCol: full, aLife: life }), into.add(p.x - nx * w, p.y - ny * w, z, { aCol: full, aLife: life })]
    if (last) for (let k = 0; k < row.length - 1; k++) into.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)
    last = row
  }
}

// A crack is never drawn thinner than the picture can hold as one line: where it thins further it fades instead.
const fat = (pts: Crack['pts'], k: number): Crack['pts'] => pts.map((p) => ({ x: p.x, y: p.y, w: Math.max(WOUND.crack.fine, p.w * k), a: Math.min(1, (p.w * k) / WOUND.crack.fine) }))
function crack(raft: Raft, c: Crack): void {
  band(raft.marks, fat(c.pts, 1), 0.3, 1, [...SOOT, 0.94], [c.born, 1, 0, 0])
  if (c.hot > 0) band(raft.marks, fat(c.pts, c.lip ? WOUND.slam.hot : 0.32), 0.38, 1, [0.05, 0.03, 0.025, 1], [c.born, c.cool, c.hot, c.kept])
  // The lit side of a wide crack's groove: the side away from the room's light.
  if (c.lip) band(raft.marks, c.pts.filter((p) => p.w > 4).map((p) => ({ x: p.x + 0.34 * p.w, y: p.y - 0.31 * p.w, w: p.w })), 0.36, 0.22, [0.74, 0.73, 0.71, 0.85], [c.born, 1, 0, 0])
  if (c.glow > 0) band(raft.glow, c.pts.map((p) => ({ x: p.x, y: p.y, w: c.glow + p.w, a: Math.min(1, p.w / WOUND.crack.fine) })), 0.5, 2, [1, 1, 1, 0.3], [c.born, c.cool, 1, c.kept], true)
}

// A main fissure: where it is wide it is a cut through the floor of changing width, with dark walls, a hot bed that cools and a broken lip pushed up on both sides; only where it has thinned out is it a line.
function fissure(raft: Raft, c: Crack, seed: number): void {
  const F = WOUND.fissure
  let m = 0
  while (m < c.pts.length && c.pts[m]!.w >= F.open) m++
  if (m < 2) { crack(raft, c); return }
  if (m < c.pts.length) crack(raft, { ...c, pts: c.pts.slice(m - 1), lip: false })
  const across = [-1.05, -0.6, 0, 0.6, 1.05], fall = [0, 0.8, 1, 0.8, 0]
  const keyFlat = Math.hypot(KEY.x, KEY.y)
  let last: { cut: number[]; soot: number[][]; lips: number[][]; glow: number[] } | null = null
  for (let i = 0; i < m; i++) {
    const p = c.pts[i]!, a = c.pts[Math.max(0, i - 1)]!, b = c.pts[Math.min(c.pts.length - 1, i + 1)]!
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d
    // It closes to the line's width where the line takes over, and to nothing at a slab's edge it does not.
    const end = i === m - 1 && m < c.pts.length
    const vary = F.vary[0] + (F.vary[1] - F.vary[0]) * (0.5 * h(seed, i >> 1, 371) + 0.5 * h(seed, (i + 1) >> 1, 371))
    const half = end ? WOUND.crack.fine / 2 : Math.max(2.4, (p.w / 2) * vary)
    const deep = half * F.deep
    const lit = (side: number): number => 0.2 + 0.8 * Math.max(0, new THREE.Vector3(-side * nx * deep * 0.8, -side * ny * deep * 0.8, half * 0.45).normalize().dot(KEY))
    const plain = [c.born, 1, 0, 0]
    const row = {
      cut: across.map((u, k) => raft.cut.add(p.x + nx * half * u, p.y + ny * half * u, -deep * fall[k]!, { aC: [p.x, p.y, half, c.born], aD: [nx, ny, c.cool * 3, Math.max(c.kept, 0.4)], aAmp: [0, 0, 0, 0], aPh: [0, 0, 0, 0], aS: [fall[k]!, (k < 2 ? lit(-1) : k > 2 ? lit(1) : 0.5) * (1 - 0.5 * fall[k]!)] })),
      soot: [-1, 1].map((side) => [1, 1 + F.soot / half].map((u, k) => raft.marks.add(p.x + side * nx * half * u, p.y + side * ny * half * u, 0.22, { aCol: [...SOOT, k === 0 ? 0.85 : 0], aLife: [c.born, -1, 0, 0] }))),
      lips: [-1, 1].map((side) => {
        const run = i >> 1
        const wide = end || h(seed + run, side, 372) < F.gaps ? 0 : F.lip[0] + (F.lip[1] - F.lip[0]) * h(seed + run, side, 373) * Math.min(1, p.w / 14)
        const toKey = (side * (nx * KEY.x + ny * KEY.y)) / keyFlat
        const shade = (facing: number): number[] => { const k = 0.1 + 0.3 * (0.5 + 0.5 * facing); return [k, k * 0.95, k * 0.9, 1] }
        return [[1, shade(-toKey)], [1 + (wide * 0.45) / half, shade(-toKey)], [1 + (wide * 0.45) / half, shade(toKey)], [1 + wide / half, shade(toKey)]].map(([u, col]) => raft.marks.add(p.x + side * nx * half * (u as number), p.y + side * ny * half * (u as number), 0.42, { aCol: col as number[], aLife: plain }))
      }),
      glow: [-(F.glow + half), 0, F.glow + half].map((u, k) => raft.glow.add(p.x + nx * u, p.y + ny * u, 0.5, { aCol: [1, 1, 1, k === 1 ? 0.34 : 0], aLife: [c.born, c.cool * 3, 1, Math.max(c.kept, 0.4)] }))
    }
    if (last) {
      for (let k = 0; k < 4; k++) raft.cut.quad(last.cut[k]!, last.cut[k + 1]!, row.cut[k]!, row.cut[k + 1]!)
      for (let k = 0; k < 2; k++) {
        raft.marks.quad(last.soot[k]![0]!, last.soot[k]![1]!, row.soot[k]![0]!, row.soot[k]![1]!)
        for (const j of [0, 2]) raft.marks.quad(last.lips[k]![j]!, last.lips[k]![j + 1]!, row.lips[k]![j]!, row.lips[k]![j + 1]!)
        raft.glow.quad(last.glow[k]!, last.glow[k + 1]!, row.glow[k]!, row.glow[k + 1]!)
      }
    }
    last = row
  }
}

// Cuts a crack where it passes from one slab to the next, so that each piece rides its own slab.
function filed(c: Crack): { slab: number; crack: Crack }[] {
  const out: { slab: number; crack: Crack }[] = []
  let pts: Crack['pts'] = []
  let slab = -1
  for (const p of c.pts) {
    const s = slabOf(p.x + 960, 540 - p.y)
    if (s !== slab && pts.length) {
      pts.push(p)
      if (pts.length > 1) out.push({ slab, crack: { ...c, pts } })
      pts = []
    }
    slab = s
    pts.push(p)
  }
  if (pts.length > 1) out.push({ slab, crack: { ...c, pts } })
  return out
}

// `into`: the arena's root. The wounds hang in it only while a film frame is drawn, so the live arena's tree of bodies is the one it was.
const FALL_SPREAD = 5
export function makeFilmWounds(seed: number, kit?: Kit, into?: THREE.Object3D): FilmWounds {
  // The boss helper's stand-in craters, trench and foot cracks are film-only drawings; they give way to these from the start, so that the boss's pose never draws them in a frame before this pose has run.
  setBossWounds(false)
  const root = new THREE.Group()
  root.name = 'arena-wounds'
  root.matrixAutoUpdate = false
  root.visible = false
  const made: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x }
  // Soot, char and glow do not end at a seam: all of it is one drawing, and each slab shows the part that lies on its own top and carries it.
  const marks = new Corners(), glow = new Corners()
  const rafts: Raft[] = SLABS.map((_, i) => {
    const group = new THREE.Group()
    group.name = `wounds-slab-${i}`
    group.matrixAutoUpdate = false
    root.add(group)
    return { group, holes: new Corners(), cut: new Corners(), plough: new Corners(), marks, glow, wedges: [], lumps: [], puffs: [], glass: [] }
  })

  // Holes: soot first (it lies under everything), then the body, the lifted rim, the cracks, what is thrown.
  HOLES.forEach((o, n) => {
    const raft = rafts[o.slab]!
    const S = WOUND.soot
    const big = o.kind !== 'pit'
    const stain = [o.born, -1, 0, 0]
    const mid = raft.marks.add(o.x + Math.cos(o.dir) * o.r * 0.4, o.y + Math.sin(o.dir) * o.r * 0.4, 0.2, { aCol: [...SOOT, S.dark], aLife: stain })
    let was: [number, number] | null = null, start: [number, number] | null = null
    for (let i = 0; i < S.sides; i++) {
      const a = (i / S.sides) * 6.283
      const down = 0.5 + 0.5 * Math.cos(a)
      const far = (big ? 1 : o.close ? WOUND.pit.near : WOUND.pit.soot) * (S.near + (S.far - S.near) * down * down) * (0.75 + 0.5 * h(o.id, i, 313))
      const p = onEdge(o, a, 1.12), q = onEdge(o, a, far)
      const row: [number, number] = [raft.marks.add(p.x, p.y, 0.2, { aCol: [...SOOT, S.dark * 1.2], aLife: stain }), raft.marks.add(q.x, q.y, 0.2, { aCol: [...SOOT, 0], aLife: stain })]
      raft.marks.tri(mid, row[0], (was ?? row)[0])
      if (was) raft.marks.quad(was[0], was[1], row[0], row[1])
      else start = row
      was = row
    }
    raft.marks.tri(mid, start![0], was![0])
    raft.marks.quad(was![0], was![1], start![0], start![1])
    bowl(raft.holes, o)
    raft.wedges.push(...wedgesOf(o, n))
    for (const c of cracksOf(o)) for (const f of filed(c)) crack(rafts[f.slab]!, f.crack)
    for (const l of rubbleOf(o, n)) rafts[l.slab]!.lumps.push(l)
    // The hole's own light on the floor round it, for the dark room.
    const g = raft.glow
    const life = [o.born, o.cool, 1, o.kept]
    const rows = [0.86, 1.08, big ? 2.1 : 1.7].map((at, k) => { const row: number[] = []; for (let i = 0; i < 20; i++) { const p = onEdge(o, (i / 20) * 6.283, at); row.push(g.add(p.x, p.y, 0.5, { aCol: [1, 1, 1, k === 1 ? (big ? 0.34 : 0.18) : 0], aLife: life })) } return row })
    for (let k = 0; k < 2; k++) for (let i = 0; i < 20; i++) g.quad(rows[k]![i]!, rows[k]![(i + 1) % 20]!, rows[k + 1]![i]!, rows[k + 1]![(i + 1) % 20]!)
    // The flash of the blow: a few frames, by day as well.
    const flash = [o.born, 0.07, 2, 0]
    const hub = g.add(o.x, o.y, 0.6, { aCol: [1, 1, 1, big ? 0.85 : 0.5], aLife: flash })
    const far: number[] = []
    for (let i = 0; i < 20; i++) { const p = onEdge(o, (i / 20) * 6.283, (big ? 2.7 : 2) * (0.8 + 0.4 * h(o.id, i, 322))); far.push(g.add(p.x, p.y, 0.6, { aCol: [1, 1, 1, 0], aLife: flash })) }
    for (let i = 0; i < 20; i++) g.tri(hub, far[i]!, far[(i + 1) % 20]!)
    // Dust thrown out once, smoke that keeps rising.
    const P = WOUND.puff
    for (let j = 0; j < (big ? P.dust : P.pit); j++) {
      const a = o.dir + (big ? 6.283 * h(o.id, j, 323) : 1.2 * (h(o.id, j, 323) - 0.5))
      raft.puffs.push({ x: o.x, y: o.y, z: 0, size: o.r * P.dustSize * (0.7 + 0.6 * h(o.id, j, 324)), born: o.born, smoke: false, seed: h(o.id, j, 325), far: o.r * (P.out[0] + (P.out[1] - P.out[0]) * h(o.id, j, 326)), wx: Math.cos(a), wy: Math.sin(a) })
    }
    if (big) for (let j = 0; j < P.smoke; j++) {
      const p = onEdge(o, 6.283 * h(o.id, j, 327), 0.5 * h(o.id, j, 328))
      raft.puffs.push({ x: p.x, y: p.y, z: -o.deep * 0.3, size: o.r * P.smokeSize * (0.75 + 0.5 * h(o.id, j, 329)), born: o.born + 4 + 10 * j, smoke: true, seed: h(o.id, j, 330), far: P.high[0] + (P.high[1] - P.high[0]) * h(o.id, j, 331), wx: Math.cos(o.dir) * 60, wy: Math.sin(o.dir) * 60 })
    }
  })

  // The slam's ring cracks through all nine slabs.
  slamCracks().forEach((c, n) => { for (const f of filed(c)) { if (c.lip) fissure(rafts[f.slab]!, f.crack, 600 + n); else crack(rafts[f.slab]!, f.crack) } })
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  if (foot >= 0) {
    for (const w of slamPlates(foot)) rafts[w.slab]!.wedges.push(w)
    for (const l of slamRubble(foot)) rafts[l.slab]!.lumps.push(l)
    // Round the arrow, the nearest ground to the lens after the slam: chips, and low dust that drifts on from the feet.
    for (const l of slamNear(foot)) rafts[l.slab]!.lumps.push(l)
    // Behind him where he hides: a few large slabs heaved up, each over its own dark gap, with the blocks broken off them and the dust of the lift (heave.ts).
    heaveSlabs(foot).forEach((w, j) => {
      const raft = rafts[w.slab]!
      crack(raft, { ...gapUnder(w), born: Math.ceil(w.from ?? SLAM_AT.frame) })
      raft.wedges.push(w)
      raft.puffs.push({ x: w.x, y: w.y, z: 0, size: 60 + 30 * h(j, 1, 392), born: Math.ceil(w.from ?? SLAM_AT.frame) + 1 + Math.round(4 * h(j, 2, 392)), smoke: false, seed: h(j, 3, 392), far: 50 + 50 * h(j, 4, 392), wx: Math.cos(w.out), wy: Math.sin(w.out) })
    })
    heaveRocks(foot).forEach((l, j) => {
      const raft = rafts[l.slab]!
      raft.lumps.push(l)
      // (The Builder, 1:02 AM MT: "Give the heaviest a dark line of contact and a few cracks in the floor where they landed.")
      if (l.size < HEAVE.heavy || !l.rest || l.rest.on) return
      const lands = l.born + Math.ceil(l.air * fps), life = [lands, 1, 0, 0]
      // The line of contact: a dark soft-edged stain a little wider than the block's own outline, darkest under its edge.
      const ca = Math.cos(l.turn), sa = Math.sin(l.turn), a = l.size * 0.55, b = l.size * (0.3 + 0.175 * l.pale)
      const ring = (k: number, alpha: number): number[] => [[a, -b], [a, b], [-0.44 * a, 0.8 * b], [-a, 0.08 * b], [-0.6 * a, -0.84 * b]].map(([u, w]) => raft.marks.add(l.x + (ca * u! - sa * w!) * k, l.y + (sa * u! + ca * w!) * k, 0.26, { aCol: [...SOOT, alpha], aLife: life }))
      const inner = ring(0.86, 0.9), outer = ring(1.0 + 5 / l.size, 0.9), soft = ring(1.0 + 12 / l.size, 0)
      for (let k = 0; k < 5; k++) { raft.marks.quad(inner[k]!, inner[(k + 1) % 5]!, outer[k]!, outer[(k + 1) % 5]!); raft.marks.quad(outer[k]!, outer[(k + 1) % 5]!, soft[k]!, soft[(k + 1) % 5]!) }
      // The cracks: two or three short dark ones from under its edge, each bent once, none forked, none hot.
      const count = 2 + (h(j, 1, 393) < 0.5 ? 1 : 0)
      for (let c = 0; c < count; c++) {
        const way = 6.283 * (c + 0.2 + 0.6 * h(j, 10 + c, 393)) / count, long = l.size * (0.7 + 0.8 * h(j, 20 + c, 393)), bend = way + 0.7 * (h(j, 30 + c, 393) - 0.5)
        const x0 = l.x + Math.cos(way) * l.size * 0.42, y0 = l.y + Math.sin(way) * l.size * 0.42, x1 = x0 + Math.cos(way) * long * 0.5, y1 = y0 + Math.sin(way) * long * 0.5
        const pts = [{ x: x0, y: y0, w: 2.2 }, { x: x1, y: y1, w: 1.5 }, { x: x1 + Math.cos(bend) * long * 0.5, y: y1 + Math.sin(bend) * long * 0.5, w: 0.4 }]
        if (pts.some((q) => slabOf(q.x + PAGE.w / 2, PAGE.h / 2 - q.y) !== l.slab || nearArrow(q.x + PAGE.w / 2, PAGE.h / 2 - q.y, lands, 8))) continue
        crack(raft, { pts, born: lands, hot: 0, cool: 1, kept: 0, glow: 0 })
      }
    })
    // And on the lens's side of it a few larger plates, lifted, each over its own dark gap, with dust.
    slamFront(foot).forEach((w, j) => {
      const raft = rafts[w.slab]!
      crack(raft, gapUnder(w))
      raft.wedges.push(w)
      raft.puffs.push({ x: w.x, y: w.y, z: 0, size: 40 + 20 * h(j, 1, 387), born: SLAM_AT.frame + 3 + Math.round(6 * h(j, 2, 387)), smoke: false, seed: h(j, 3, 387), far: 40 + 40 * h(j, 4, 387), wx: Math.cos(w.out + Math.PI), wy: Math.sin(w.out + Math.PI) })
    })
    const near = slamHalt()
    if (near) for (let j = 0; j < 7; j++) {
      const a = 6.283 * (j + h(j, 1, 383)) / 7, d = 120 + 90 * h(j, 2, 383)
      const x = near.x + Math.cos(a) * d, y = near.y + Math.sin(a) * d, m = Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y) || 1
      rafts[slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)]!.puffs.push({ x, y, z: 0, size: 44 + 22 * h(j, 3, 383), born: SLAM_AT.frame + 5 + Math.round(8 * h(j, 4, 383)), smoke: false, seed: h(j, 5, 383), far: 50 + 60 * h(j, 6, 383), wx: (x - SLAM_AT.x) / m, wy: (y - SLAM_AT.y) / m })
    }
    // Soot blown out over the floor in unequal patches, each on its own slab, and the dust of the blow.
    const S = WOUND.slam
    for (let j = 0; j < S.stains; j++) {
      const a = 6.283 * h(j, 1, 380), far = S.stainFar[0] + (S.stainFar[1] - S.stainFar[0]) * h(j, 2, 380) ** 1.3
      const x = SLAM_AT.x + Math.cos(a) * far, y = SLAM_AT.y + Math.sin(a) * far
      if (Math.abs(x) > PAGE.w / 2 - 20 || Math.abs(y) > PAGE.h / 2 - 20) continue
      const raft = rafts[slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)]!
      const r = S.stain[0] + (S.stain[1] - S.stain[0]) * h(j, 3, 380)
      const stain = [SLAM_AT.frame + far / S.speed, -1, 0, 0]
      const mid = raft.marks.add(x, y, 0.15, { aCol: [...SOOT, S.stainDark * (0.6 + 0.4 * h(j, 4, 380))], aLife: stain })
      const ring: number[] = []
      // Drawn out along the line from the feet.
      for (let i = 0; i < 14; i++) { const b = (i / 14) * 6.283, k = r * (0.7 + 0.6 * h(j, 10 + i, 381)); const u = Math.cos(b) * k * 1.5, v = Math.sin(b) * k * 0.8; ring.push(raft.marks.add(x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v, 0.15, { aCol: [...SOOT, 0], aLife: stain })) }
      for (let i = 0; i < 14; i++) raft.marks.tri(mid, ring[i]!, ring[(i + 1) % 14]!)
    }
    for (let j = 0; j < S.dust; j++) {
      const a = 6.283 * (j + h(j, 5, 380)) / S.dust
      rafts[HOLES[foot]!.slab]!.puffs.push({ x: SLAM_AT.x + Math.cos(a) * 70, y: SLAM_AT.y + Math.sin(a) * 70, z: 0, size: S.dustSize[0] + (S.dustSize[1] - S.dustSize[0]) * h(j, 6, 380), born: SLAM_AT.frame, smoke: false, seed: h(j, 7, 380), far: S.dustFar[0] + (S.dustFar[1] - S.dustFar[0]) * h(j, 8, 380), wx: Math.cos(a), wy: Math.sin(a) })
    }
  }

  // The trench: step by step, each step on the slab under it.
  const T = WOUND.trench
  const line = trench()
  for (const l of trenchRubble(line)) rafts[l.slab]!.lumps.push(l)
  // The rubble at the foot of a pillar broken low.
  for (const c of pillarCuts()) for (const l of stumpRubble(c)) rafts[l.slab]!.lumps.push(l)
  for (const l of trenchGlass(line)) rafts[l.slab]!.glass.push(l)
  const across = [-1.05, -0.6, 0, 0.6, 1.05], fall = [0, 0.8, 1, 0.8, 0]
  // The pale ash beyond the char, on both sides: soft, cream white, thinning to nothing; none where the arrow rests. Laid first, all of it, so that the char and its flecks lie on it.
  for (const side of [-1, 1]) {
    // Its edge follows the path's own run, not each step's wobble: the middle and the unit across are taken over a stretch of steps.
    const mid = (n: number): { x: number; y: number } => { let x = 0, y = 0, c = 0; for (let j = Math.max(0, n - 5); j <= Math.min(line.length - 1, n + 5); j++) { x += line[j]!.x; y += line[j]!.y; c++ } return { x: x / c, y: y / c } }
    const rows = line.map((s0, n) => {
      const m = mid(n), before = mid(Math.max(0, n - 4)), after = mid(Math.min(line.length - 1, n + 4))
      const run = Math.hypot(after.x - before.x, after.y - before.y) || 1
      let nx = -(after.y - before.y) / run, ny = (after.x - before.x) / run
      if (nx * s0.nx + ny * s0.ny < 0) { nx = -nx; ny = -ny }
      const s = { x: m.x, y: m.y, nx, ny, born: s0.born }
      const wide = T.ash.wide[0] + (T.ash.wide[1] - T.ash.wide[0]) * (0.5 + 0.5 * Math.sin(n * 0.09 + side) * Math.sin(n * 0.031 + 2 * side))
      const char = charHalf(n)
      return [char * 0.8, char + wide * 0.35, char + wide].map((u, k) => {
        const x = s.x + side * s.nx * u, y = s.y + side * s.ny * u
        let keep = 1
        for (const a of arrowHalts()) if (a.to >= s.born) keep = Math.min(keep, Math.min(1, Math.max(0, (Math.hypot(x + 960 - a.x, 540 - y - a.y) - ARROW.gap) / (T.ash.clear - ARROW.gap))))
        return marks.add(x, y, 0.2, { aCol: [...ASH, [T.ash.dark, T.ash.dark, 0][k]! * keep], aLife: [s.born, -2, 0, 0] })
      })
    })
    for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < 2; k++) marks.quad(rows[i]![k]!, rows[i]![k + 1]!, rows[i + 1]![k]!, rows[i + 1]![k + 1]!)
  }
  const keyFlat = Math.hypot(KEY.x, KEY.y)
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i]!, b = line[i + 1]!
    const raft = rafts[slabOf((a.x + b.x) / 2 + 960, 540 - (a.y + b.y) / 2)]!
    const rows = [a, b].map((s, e) => {
      const n = i + e
      const lit = (side: number): number => 0.2 + 0.8 * Math.max(0, new THREE.Vector3(-side * s.nx * s.deep * 0.8, -side * s.ny * s.deep * 0.8, s.half * 0.45).normalize().dot(KEY))
      const stain = [s.born, -1, 0, 0], plain = [s.born, 1, 0, 0]
      const char = charHalf(n)
      const toLight = s.nx * KEY.x + s.ny * KEY.y >= 0 ? 1 : -1
      const reach = 0.85 + 0.3 * Math.sin(n * 0.21) * Math.sin(n * 0.057 + 1)
      return {
        cut: across.map((u, k) => raft.cut.add(s.x + s.nx * s.half * u, s.y + s.ny * s.half * u, -s.deep * fall[k]!, { aC: [s.x, s.y, s.half, s.born], aD: [s.nx, s.ny, T.cool, T.kept], aAmp: [0, 0, 0, 0], aPh: [0, 0, 0, 0], aS: [fall[k]!, (k < 2 ? lit(-1) : k > 2 ? lit(1) : 0.5) * (1 - 0.5 * fall[k]!)] })),
        // The char of the beam's path, as the approved picture has it: a dark band with a ragged edge, a paler halo of soot beyond it that ends in flecks.
        scorch: [-T.halo * reach, -char * 1.16, -char * 0.72, -s.half * 0.9, s.half * 0.9, char * 0.72, char * 1.16, T.halo * reach].map((u, k) => raft.marks.add(s.x + s.nx * u, s.y + s.ny * u, 0.22, { aCol: [...SOOT, [0, 0.34, 0.9, 0.96, 0.96, 0.9, 0.34, 0][k]!], aLife: stain })),
        wall: [0.96, 0.86, 0.7, 0.52].map((u, k) => raft.marks.add(s.x + s.nx * toLight * char * u, s.y + s.ny * toLight * char * u, 0.26, { aCol: [0.008, 0.007, 0.007, [0, 0.22, 0.18, 0][k]!], aLife: stain })),
        far: [-0.62, -0.8, -0.92, -1.02].map((u, k) => raft.marks.add(s.x + s.nx * toLight * char * u, s.y + s.ny * toLight * char * u, 0.26, { aCol: [0.3, 0.27, 0.245, [0, 0.2, 0.22, 0][k]! * (0.6 + 0.4 * Math.sin(n * 0.37) * Math.sin(n * 0.11 + 1))], aLife: stain })),
        // The lips: the floor pushed up along both sides, in runs of unequal height with gaps; one slope takes the room's light, the other lies in shade.
        lips: [-1, 1].map((side) => {
          const run = n >> 2
          const wide = h(run, side, 340) < 0.28 ? 0 : T.lipWide[0] + (T.lipWide[1] - T.lipWide[0]) * h(run, side, 341)
          const toKey = (side * (s.nx * KEY.x + s.ny * KEY.y)) / keyFlat
          const shade = (facing: number): number[] => { const k = 0.1 + 0.3 * (0.5 + 0.5 * facing); return [k, k * 0.95, k * 0.9, 1] }
          return [[1, shade(-toKey)], [1 + (wide * 0.45) / s.half, shade(-toKey)], [1 + (wide * 0.45) / s.half, shade(toKey)], [1 + wide / s.half, shade(toKey)]].map(([u, col]) => raft.marks.add(s.x + side * s.nx * s.half * (u as number), s.y + side * s.ny * s.half * (u as number), 0.42, { aCol: col as number[], aLife: plain }))
        }),
        glow: [-T.glow, 0, T.glow].map((u, k) => raft.glow.add(s.x + s.nx * u, s.y + s.ny * u, 0.5, { aCol: [1, 1, 1, k === 1 ? 0.3 : 0], aLife: [s.born, T.cool * 0.5, 1, 0.04] }))
      }
    })
    const [p, q] = rows as [typeof rows[0], typeof rows[0]]
    // No channel and no lip down the middle: the approved picture has the beam's path as char, soot and molten patches on a floor that is still there.
    for (let k = 0; k < 7; k++) raft.marks.quad(p.scorch[k]!, p.scorch[k + 1]!, q.scorch[k]!, q.scorch[k + 1]!)
    // The furrow's depth: a dark inner wall on the side the room's light comes from, a paler lit lip on the far side.
    // (The Builder, 8:38 AM MT: no dark rim line; a soft, uneven edge. Both are only a faint shade now.)
    for (let k = 0; k < 3; k++) { raft.marks.quad(p.wall[k]!, p.wall[k + 1]!, q.wall[k]!, q.wall[k + 1]!); raft.marks.quad(p.far[k]!, p.far[k + 1]!, q.far[k]!, q.far[k + 1]!) }
    // Flecks of soot beyond the char, drawn out along the beam's path.
    // (The Builder, 8:38 AM MT: both sides carry them, as short streaks along the run.)
    for (const key of [-1, 1, -2, 2]) {
      const side = Math.sign(key)
      if (h(i, key, 395) >= (Math.abs(key) === 1 ? T.flecks : T.flecks * 0.6)) continue
      const far = side * (charHalf(i) + T.fleck[0] + (T.fleck[1] - T.fleck[0]) * h(i, key, 396) ** 1.4)
      // (The Builder, 10:30 AM MT: black flecks on the pale ash beside the char. Longer and blacker than before.)
      const long = 7 + 15 * h(i, key, 397) ** 1.5, wide = 1.8 + 2.4 * h(i, key, 398), lean = 0.5 * (h(i, key, 399) - 0.5)
      const tx = -a.ny * Math.cos(lean) + a.nx * Math.sin(lean), ty = a.nx * Math.cos(lean) + a.ny * Math.sin(lean)
      const cx = a.x + a.nx * far, cy = a.y + a.ny * far
      // (The Builder, 1:02 AM MT, December 1: "The flat dark diamonds near the arrow". Traced by a switch draw at 8500: these flecks, seen flat through the low lens beside him.)
      // None within the ash's clear ground of a place the film rests the arrow, as for the ash itself.
      if (nearArrow(cx + PAGE.w / 2, PAGE.h / 2 - cy, a.born + 1, T.ash.clear - ARROW.gap + long)) continue
      const life = [a.born + 1, 1, 0, 0], colour = [...SOOT, 0.95]
      const c0 = raft.marks.add(cx - tx * long, cy - ty * long, 0.24, { aCol: [...SOOT, 0], aLife: life }), c1 = raft.marks.add(cx - ty * wide, cy + tx * wide, 0.24, { aCol: colour, aLife: life }), c2 = raft.marks.add(cx + ty * wide, cy - tx * wide, 0.24, { aCol: colour, aLife: life }), c3 = raft.marks.add(cx + tx * long, cy + ty * long, 0.24, { aCol: [...SOOT, 0], aLife: life })
      raft.marks.tri(c0, c1, c2)
      raft.marks.tri(c3, c2, c1)
    }
    if (i % (WOUND.puff.trench * 4) === 0) {
      const P = WOUND.puff
      raft.puffs.push({ x: a.x, y: a.y, z: -a.deep * 0.4, size: P.trenchSize * (0.7 + 0.6 * h(i, 1, 332)), born: a.born + 6, smoke: true, seed: h(i, 2, 332), far: P.trenchHigh[0] + (P.trenchHigh[1] - P.trenchHigh[0]) * h(i, 3, 332), wx: a.nx * 30 * (h(i, 4, 332) - 0.5), wy: a.ny * 30 * (h(i, 4, 332) - 0.5) })
      for (const side of [-1, 1]) raft.puffs.push({ x: a.x, y: a.y, z: 0, size: P.trenchSize * 0.9, born: a.born, smoke: false, seed: h(i, 5 + side, 332), far: 30 + 40 * h(i, 7 + side, 332), wx: side * a.nx, wy: side * a.ny })
    }
  }
  // Molten patches in the char, drawn after it so they lie on it: each a lumpy streak with a dark rim that stays lit.
  for (const c of trenchMolten(line)) for (const f of filed(c)) {
    const raft = rafts[f.slab]!
    // The third number 3 marks a molten patch: its edge is ragged and its heart the hottest.
    band(raft.marks, f.crack.pts, 0.34, 1, [c.fork ? 0.9 : 0.05, 0.03, 0.025, 1], [c.born, c.cool, 3, c.kept], true)
    band(raft.glow, f.crack.pts.map((q) => ({ x: q.x, y: q.y, w: c.glow + q.w })), 0.5, 1.5, [1, 1, 1, 0.16], [c.born, c.cool, 1, c.kept], true)
  }

  // The finishing blast's furrow (furrow.ts): cut as the beam's head passes, as wide as the beam.
  {
    const F = FURROW, line = furrow(), before = furrowScorch(), end = beamEnd()
    const S = F.shoulder, cross = [-S, -F.mid, -F.foot, 0, F.foot, F.mid, S], drop = [0, 0.55, 0.93, 1, 0.93, 0.55, 0], light = [0.05, 0.05, 0.14, 0.6, 1, 1, 1]
    // Across the cut at step n: the lips wander, the inner corners follow them by the same share.
    // The whole channel in order: the cut's steps with their own numbers, and between its two stretches the flat steps under the button.
    const nearN = furrowNear().length
    const all = [...line.map((s, n) => ({ s, n })), ...furrowUnder().map((s, j) => ({ s, n: nearN + j }))].sort((a, b) => a.s.d - b.s.d)
    const at = (o: { s: Rut; n: number }, j: number): number => cross[j]! * lipOf(o.s, o.n, Math.sign(cross[j]!))
    // The floor before the cut, from the beam's root to the button: scorched black, not cut.
    {
      const us = [-F.soot, -F.char, -0.5, 0.5, F.char, F.soot], al = [0, 0.82, 0.95, 0.95, 0.82, 0]
      let last: number[] | null = null
      before.forEach((s, n) => {
        const fade = Math.min(1, (n + 1) / 4)
        const row = us.map((u, k) => marks.add(s.x + s.nx * s.half * u * (0.8 + 0.2 * Math.sin(n * 0.9 + k)), s.y + s.ny * s.half * u * (0.8 + 0.2 * Math.sin(n * 0.9 + k)), 0.3, { aCol: [...SOOT, al[k]! * fade], aLife: [s.born, -1, 0, 0] }))
        if (last) for (let k = 0; k < 5; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)
        last = row
      })
    }
    // Black lips on both sides of the cut, thinning to soot.
    const underAll = furrowUnder(), buttonD = underAll.length ? (underAll[0]!.d + underAll[underAll.length - 1]!.d) / 2 : 0
    for (const side of [-1, 1]) {
      let last: number[] | null = null
      all.forEach(({ s, n }, m) => {
        const wob = 1 + 0.14 * Math.sin(n * 0.7 + side) * Math.sin(n * 0.23 + 1)
        // (The Builder, 6:45 PM MT: the scorched band round the channel, widest at the button, to a point at each end.) Two more rows where the band is wider than the soot lip: the band's dark body and its edge.
        const tp = bandAt(s.d - buttonD), ragged = 1 + 0.22 * Math.sin(n * 0.47 + side * 2.1) * Math.sin(n * 0.19 + 0.6)
        const row = [S * 0.98 * lipOf(s, n, side), (S + 0.34) * lipOf(s, n, side) * wob, (S + 0.9) * wob, (S + 0.9) * wob + (0.68 * BAND.more * tp * ragged) / s.half, (S + 0.9) * wob + (BAND.more * tp * ragged) / s.half,
          // (The Builder, 12:32 AM MT, December 1: the grit along the whole of both edges.) One more row with no soot of its own: the ground the day's grit lies on past the band's edge, however the edge wanders.
          (S + 0.9) * wob + (BAND.more * tp * ragged + BAND.spray + BAND.step / 2 + 8) / s.half].map((u, k) => marks.add(s.x + side * s.nx * s.half * u, s.y + side * s.ny * s.half * u, 0.3, { aCol: [...SOOT, [0.97, 0.86, 0.8 * Math.min(1, tp * 2.5), 0.7 * Math.min(1, tp * 2.5), 0, 0][k]!], aLife: [s.born, -1, 0, k === 5 ? 2 : 1] }))
        if (last && joined(all[m - 1]!.s, s)) for (let k = 0; k < 5; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)
        last = row
      })
    }
    // (The Builder, 12:47 AM MT: ONE channel under the beam that opens behind the head of the beam, near end first, hot inside.) The molten shoulder (FURROW.hot, furrowHot): on both sides of the beam a bank of
    // melting floor from under the beam's light out past it: the channel as the lenses see it while the beam burns. Drawn over the soot, which stays when it has gone out.
    // Its first colour number: how thick the wide bank lies there; its fourth: the narrow one. Its life: the frame it opens, the frame it begins to widen, 4 (its kind), the frames it widens over.
    {
      let last: number[] | null = null, before: Hot | null = null
      for (const o of furrowHot(bandAt)) {
        const row = [o.inner, o.inner + (o.narrow - o.inner) * 0.55, o.narrow, o.narrow + (o.wide - o.narrow) * 0.6, o.wide].map((u, k) => marks.add(o.s.x + o.side * o.s.nx * u, o.s.y + o.side * o.s.ny * u, 0.34, { aCol: [[1.15, 1.1, 1, 0.8, 0][k]!, 0.03, 0.025, [1.15, 0.8, 0, 0, 0][k]!], aLife: [o.from, o.widens, 4, F.hot.second.grow] }))
        if (last && before && before.side === o.side && joined(before.s, o.s)) for (let k = 0; k < 4; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)
        last = row; before = o
      }
    }
    // The cut itself, piece by piece on the slab under each piece.
    for (let i = 0; i + 1 < all.length; i++) {
      const A = all[i]!, B = all[i + 1]!, a = A.s, b = B.s
      if (!joined(a, b)) continue
      for (let k = 0; k < 6; k++) {
        const u = (at(A, k) + at(A, k + 1)) / 2
        const slab = slabOf((a.x + b.x) / 2 + a.nx * a.half * u + PAGE.w / 2, PAGE.h / 2 - ((a.y + b.y) / 2 + a.ny * a.half * u))
        if (slab < 0) continue
        const raft = rafts[slab]!
        const corner = (s: Rut, j: number): number => raft.plough.add(s.x + s.nx * s.half * at(s === a ? A : B, j), s.y + s.ny * s.half * at(s === a ? A : B, j), -s.deep * s.k * drop[j]!, { aC: [s.x, s.y, s.half * S * 2, s.born - F.lipGlow.lead], aD: [s.nx, s.ny, F.cool, F.kept], aAmp: [Math.min(end, tornAt(s) + F.front.deep), F.cool, F.first, s.k], aPh: [s.half * S * lipOf(s, (s === a ? A : B).n, -1), s.half * S * lipOf(s, (s === a ? A : B).n, 1), 0, 0], aS: [drop[j]!, light[j]!] })
        raft.plough.quad(corner(a, k), corner(a, k + 1), corner(b, k), corner(b, k + 1))
      }
    }
    // Molten patches on the lips, in runs with gaps, and the glow the furrow throws on the floor beside it.
    for (let i = 0; i + 6 < line.length; i += 5) {
      const run = line.slice(i, i + 7), born = run[run.length - 1]!.born
      if (run.some((s, n) => n > 0 && !joined(run[n - 1]!, s))) continue
      for (const side of [-1, 1]) {
        if (h(i, side, 521) < 0.2) continue
        const far = (S + 0.02 + 0.2 * h(i, side, 522))
        band(marks, run.map((s, n) => ({ x: s.x + side * s.nx * s.half * far * lipAt(i + n, side), y: s.y + side * s.ny * s.half * far * lipAt(i + n, side), w: (26 + 30 * h(i + n, side, 523)) * Math.sin((Math.PI * (n + 0.5)) / run.length), a: 1 })), 0.34, 1, [0.05, 0.03, 0.025, 1], [born, F.lipCool, 3, F.lipKept], true)
      }
      // (The beam's own light on the floor beside the cut: white-blue while it burns, as wide as the beam and half again; no orange.)
      band(glow, run.map((s) => ({ x: s.x, y: s.y, w: s.beam * 3 })), 0.5, 1, [0.5, 0.78, 2, 0.4], [Math.max(CUE.FIRE, born), (end - born) / fps + 0.6, 2, 0.5], true)
    }
    // The flash of each burst on the floor round it.
    for (const b of furrowBursts()) band(glow, [-1, 0, 1].map((t) => ({ x: b.at.x + b.at.tx * t * 130, y: b.at.y + b.at.ty * t * 130, w: 300 * (1 - 0.5 * Math.abs(t)) })), 0.5, 1, [1, 1, 1, 0.4], [b.frame, 0.3, 2, 0], true)
    // The torn lip at the beam's skin, white-blue, running with the head (FURROW.lipGlow). None under the button.
    {
      const G = F.lipGlow
      line.forEach((s, n) => {
        for (const side of [-1, 1]) {
          const id = n * 2 + (side > 0 ? 1 : 0)
          if (h(id, 1, 540) < G.miss) continue
          const off = s.beam * (G.off[0] + (G.off[1] - G.off[0]) * h(id, 2, 540)), long = F.step * (0.8 + 1.3 * h(id, 3, 540)), w = G.wide[0] + (G.wide[1] - G.wide[0]) * h(id, 4, 540) ** 2
          const cx = s.x + side * s.nx * off, cy = s.y + side * s.ny * off, skew = 7 * (h(id, 5, 540) - 0.5)
          band(glow, [-0.5, -0.15, 0.2, 0.5].map((t, k) => ({ x: cx + s.tx * long * t + side * s.nx * skew * t * 2, y: cy + s.ty * long * t + side * s.ny * skew * t * 2, w: w * [0.3, 1, 0.8, 0.25][k]! })), 0.5, 1, [0.5, 0.78, 2, 0.95], [Math.max(CUE.FIRE, s.born - G.lead), G.cool, 2, G.kept], true)
        }
      })
    }
    for (const w of [...furrowPlates(), ...furrowLifts(), ...furrowEdge()]) rafts[w.slab]!.wedges.push(w)
    // Under each large lip slab and on toward the beam the ground it left is dark: charred rock from the frame it tips.
    for (const w of furrowLifts()) {
      const c = Math.cos(w.out), s = Math.sin(w.out), flat = w.long * Math.cos(w.tip), hw = w.wide / 2
      const at = (u: number, v: number, a: number): number => marks.add(w.x - c * u - s * v, w.y - s * u + c * v, 0.32, { aCol: [...SOOT, a], aLife: [w.from!, -1, 0, 0] })
      const rows = [-6, flat * 0.5, flat + 22].map((u, k) => [at(u, -hw * 1.04, 0), at(u, -hw * 0.7, [0.9, 0.96, 0.9][k]!), at(u, hw * 0.7, [0.9, 0.96, 0.9][k]!), at(u, hw * 1.04, 0)])
      for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) marks.quad(rows[k]![j]!, rows[k]![j + 1]!, rows[k + 1]![j]!, rows[k + 1]![j + 1]!)
    }
    // Where a large plate was thrown from, the lip is bitten out (FURROW.rip.notch): a ragged dark hollow from the frame the plate leaves, its far edge a broken line that is hot at first and cools.
    for (const n of furrowNotches()) {
      const N = F.rip.notch, w = n.size * N.wide, deep = n.size * N.deep, life = [n.born, -1, 0, 0]
      const at = (u: number, v: number, a: number): number => marks.add(n.x + n.tx * w * u + n.ox * deep * v, n.y + n.ty * w * u + n.oy * deep * v, 0.33, { aCol: [...SOOT, a], aLife: life })
      // (Its outline: five places along the lip, each reaching its own depth, deepest off the middle; no two bites alike.)
      const us = [-0.5, -0.28, -0.04, 0.24, 0.5], reach = us.map((_, k) => [0.18, 0.62, 1, 0.74, 0.14][k]! * (0.7 + 0.3 * h(n.seed, 10 + k, 545)))
      const skew = h(n.seed, 1, 545) < 0.5 ? 1 : -1, rows = [-0.12, 0.45, 1, 1.18].map((v, r) => us.map((u, k) => at(u * skew + 0.06 * (h(n.seed, 20 + k + 8 * r, 545) - 0.5), v * reach[k]!, [0.9, 0.97, 0.94, 0][r]!)))
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) marks.quad(rows[r]![k]!, rows[r]![k + 1]!, rows[r + 1]![k]!, rows[r + 1]![k + 1]!)
      const raft = rafts[n.slab]
      if (raft) crack(raft, { pts: us.map((u, k) => ({ x: n.x + n.tx * w * u * skew + n.ox * deep * reach[k]!, y: n.y + n.ty * w * u * skew + n.oy * deep * reach[k]!, w: [1.2, 3, 4.2, 3.2, 1.2][k]! })), born: n.born, hot: 1, cool: N.cool, kept: 0, glow: 0 })
    }
    for (const l of [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowStream(), ...furrowGrit(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowCrumbs(), ...furrowLiftRubble(), ...furrowRip()]) rafts[l.slab]!.lumps.push(l)
    for (const l of furrowGlass()) rafts[l.slab]!.glass.push(l)
    for (const p of furrowPuffs()) rafts[p.slab]!.puffs.push(p.puff)
  }
  // What of the older wreck lies in the beam's way is gone when its head passes.
  // (blown: the older stones and plates the boss's fall throws off, each on its way from where it lay; FALL_SPREAD: over so many frames from the blow.)
  const blown: Lump[] = []
  const blast = HOLES.length && HOLES[HOLES.length - 1]!.born >= CUE.FALL ? HOLES[HOLES.length - 1]! : null
  for (const raft of rafts) {
    // (and what would lie on the button's ground is gone from the boss's fall)
    raft.sweptW = raft.wedges.map((w, n) => w.lip ? w.gone ?? Infinity : Math.min(w.gone ?? Infinity, (w.from ?? HOLES[w.hole]?.born ?? Infinity) < CUE.FIRE ? Math.min(sweptAt(w.x, w.y), thinnedAt(w.x, w.y, hash01(n, w.hole + 7, 530))) : Infinity, clearedAt(w.x - Math.cos(w.out) * Math.cos(w.tip) * w.long / 2, w.y - Math.sin(w.out) * Math.cos(w.tip) * w.long / 2, Math.max(w.long, w.wide) / 2), kneltAt(w.x, w.y, Math.max(w.long, w.wide) / 2, w.from ?? HOLES[w.hole]?.born ?? Infinity), w.hole >= 0 && HOLES[w.hole] ? kneltAt(HOLES[w.hole]!.x, HOLES[w.hole]!.y, HOLES[w.hole]!.r, HOLES[w.hole]!.born) : Infinity))
    // (The sheet critic, sheet 53: nothing on or by the words Click to submit or the Submit button through any lens of the finish.) A raised plate of the older wreck that a lens of the
    // finish would see standing on or by them is taken by the blast as the beam fires, or just before the first frame it would be seen so.
    raft.wedges.forEach((w, n) => {
      if (w.lip || (w.from ?? HOLES[w.hole]?.born ?? Infinity) >= CUE.FIRE || raft.sweptW![n]! <= CUE.ARMS) return
      const seen = slabCoversFrom(w.x, w.y, w.out, w.turn, w.long * Math.cos(w.tip), w.wide, w.long * Math.sin(w.tip), CUE.ARMS)
      if (seen >= Infinity) return
      const born = w.from ?? HOLES[w.hole]!.born
      // (None switched off in place, the sheet critic on sheet 55: it leaves with the boss's fall, thrown outward from it, as a broken plate; one that the fall itself would raise there is not raised.)
      const at = blast ? blast.born + Math.round(FALL_SPREAD * hash01(n, w.hole + 7, 532)) : -Infinity
      const size = Math.max(w.long, w.wide)
      const to = blast && born < blast.born - 2 ? stoneFlight({ hole: -1, born: at, x0: w.x, y0: w.y, x: w.x, y: w.y, size, flat: w.thick / size, air: 0, high: 0, spin: 0, turn: w.out + w.turn, pale: 0.5 + 0.5 * w.shade, slab: w.slab, plate: true }, at, n + 137 * (w.hole + 7), blast.x, blast.y) : null
      if (to) blown.push(to)
      raft.sweptW![n] = to ? Math.min(raft.sweptW![n]!, at) : -Infinity
    })
    // (Round two under his feet: what he treads on lies flat from the frame his foot comes.)
    raft.trodW = raft.wedges.map((w) => plateTrod(w, w.from ?? HOLES[w.hole]?.born ?? Infinity))
    raft.trodL = raft.lumps.map((l) => pieceTrod(l))
    raft.sweptL = raft.lumps.map((l, n) => Math.min(l.gone ?? Infinity, l.ends ?? Infinity, l.born < CUE.FIRE ? Math.min(sweptAt(l.x, l.y), thinnedAt(l.x, l.y, hash01(n, l.hole + 7, 531))) : Infinity, clearedAt(l.x, l.y, l.size / 2), kneltAt(l.x, l.y, l.size / 2, l.born)))
    // (The same for a stone of the older wreck: seen by a lens of the finish on or by the words or the button, it goes with the blast.)
    raft.lumps.forEach((l, n) => {
      if (l.born >= CUE.FIRE || raft.sweptL![n]! <= CUE.ARMS) return
      const seen = stoneCoversFrom(l.x, l.y, l.size, CUE.ARMS)
      if (seen >= Infinity) return
      const at = blast ? blast.born + Math.round(FALL_SPREAD * hash01(n, l.hole + 7, 533)) : -Infinity
      const to = blast && l.born < blast.born - 2 ? stoneFlight(l, at, n + 131 * (l.hole + 7), blast.x, blast.y) : null
      if (to) blown.push(to)
      raft.sweptL![n] = to ? Math.min(raft.sweptL![n]!, at) : -Infinity
    })
    raft.sweptG = raft.glass.map((l, n) => Math.min(l.born < CUE.FIRE ? Math.min(sweptAt(l.x, l.y), thinnedAt(l.x, l.y, hash01(n, l.hole + 7, 532))) : Infinity, clearedAt(l.x, l.y, l.size / 2)))
  }
  for (const l of blown) { const raft = rafts[l.slab]!; raft.lumps.push(l); raft.trodL!.push(pieceTrod(l)); raft.sweptL!.push(Math.min(sweptAt(l.x, l.y), clearedAt(l.x, l.y, l.size / 2), kneltAt(l.x, l.y, l.size / 2, l.born))) }

  // The burnt middle: where the boss comes down the floor round it is soot and cooled crust, laid over what glowed there; its edge runs out from the blow.
  const fallen = HOLES[HOLES.length - 1]
  if (fallen && fallen.born >= CUE.FALL) {
    const B = WOUND.burnt
    const at = (r: number, a: number, dark: number): number => marks.add(fallen.x + Math.cos(a) * r * 1.12, fallen.y + Math.sin(a) * r * 0.9, 0.44, { aCol: [...SOOT, dark], aLife: [fallen.born + r / B.speed, -1, 0, 0] })
    const mid = at(0, 0, B.dark)
    let was: number[] | null = null, first: number[] | null = null
    for (let i = 0; i < B.sides; i++) {
      const a = (i / B.sides) * 6.283, k = 0.78 + 0.34 * h(i, 1, 388)
      const row = [at(B.reach * 0.5 * k, a, B.dark), at(B.reach * 0.78 * k, a, B.dark * 0.8), at(B.reach * k, a, 0)]
      if (was) { marks.tri(mid, was[0]!, row[0]!); marks.quad(was[0]!, was[1]!, row[0]!, row[1]!); marks.quad(was[1]!, was[2]!, row[1]!, row[2]!) } else first = row
      was = row
    }
    if (was && first) { marks.tri(mid, was[0]!, first[0]!); marks.quad(was[0]!, was[1]!, first[0]!, first[1]!); marks.quad(was[1]!, was[2]!, first[1]!, first[2]!) }
  }

  // The pillars the list breaks: stumps and fallen upper parts, each on the slab its foot stands on.
  const stands = kit ? keep(makeStands(kit)) : null
  if (stands) for (const p of stands.puffs) rafts[p.slab]!.puffs.push(p.puff)

  // The meshes, slab by slab.
  // What is thrown takes the lava's light from below, as the arena helper's standing things do.
  // (a weak share of it: at full strength pale stone turns tan)
  // (The boss helper's cut, the Builder's word of 1:50 AM MT: while the Submit button stands in the finishing beam nothing of the wreck is drawn over its face. Film only: the cut is off unless the boss's film sets it.)
  const lit = keep(capped(beamLit(underlit(studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), roughness: 0.8, metalness: 0, specularIntensity: 0.25, flatShading: true })), undefined, UNDER.strength * 0.3)), false, false))
  const box = keep(pieceGeometry())
  const piece = keep(capped(pieceStuff(KEY), false, false))
  // (The sheet critic on sheet 49, the Builder's word of 5:30 AM MT, December 1: the thrown plates were see-through, the beam showed through their faces. Measured in the boss helper's fx.ts: the beam's sheet
  // is drawn without a depth test, after everything solid, so it lay over every piece in front of it.) The same stuff once more, drawn after the beam's sheet (OVER_BEAM) and before its tongues, with the
  // depth kept and written as before: what the finishing beam tears up on the lens's side of it is moved into meshes of this stuff while the beam burns, and so stands dark and whole in front of the light.
  const pieceOver = keep(capped(pieceStuff(KEY), false, false))
  pieceOver.transparent = true
  pieceOver.depthWrite = true
  const overTwin = (m: THREE.InstancedMesh): THREE.InstancedMesh => {
    const t = new THREE.InstancedMesh(m.geometry, pieceOver, m.count), gone = new THREE.Matrix4().makeScale(0, 0, 0)
    for (let i = 0; i < m.count; i++) t.setMatrixAt(i, gone)
    t.instanceColor = m.instanceColor
    t.castShadow = true
    t.receiveShadow = true
    return order(t, OVER_BEAM)
  }
  const puff = keep(puffStuff())
  const stone = keep(lumpGeometry(seed))
  const paneGeo = keep(paneFlat())
  const paneStuff = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, transparent: true, side: THREE.DoubleSide }))
  const col = new THREE.Color()
  const order = <M extends THREE.Object3D>(m: M, n: number): M => { m.renderOrder = n; m.userData.order = n; m.frustumCulled = false; return m }
  const marksGeo = marks.empty ? null : keep(marks.geometry()), glowGeo = glow.empty ? null : keep(glow.geometry())
  rafts.forEach((raft, slab) => {
    if (marksGeo) raft.group.add(order(new THREE.Mesh(marksGeo, keep(markStuff(false, slab))), 45.7))
    if (glowGeo) raft.group.add(order(new THREE.Mesh(glowGeo, keep(markStuff(true, slab))), 45.75))
    if (!raft.holes.empty) raft.group.add(order(holeMesh(keep(raft.holes.geometry()), keep(holeStuff(false))), 2))
    if (!raft.cut.empty) raft.group.add(order(holeMesh(keep(raft.cut.geometry()), keep(holeStuff(true))), 2))
    if (!raft.plough.empty) raft.group.add(order(holeMesh(keep(raft.plough.geometry()), keep(holeStuff(true, true))), 2))
    if (raft.wedges.length) {
      const g = keep(box.clone())
      const life = new Float32Array(raft.wedges.length * 4)
      raft.wedges.forEach((w, i) => { if (w.life) { life.set(w.life, i * 4); return } const o = HOLES[w.hole]!; life.set(w.cold ? [o.born, 1, 0, 0] : [o.born, o.cool * 1.6, 1, o.kept], i * 4) })
      g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
      const shape = new Float32Array(raft.wedges.length * 3)
      raft.wedges.forEach((w, i) => { const id = w.seed ?? HOLES[w.hole]!.id; shape.set([h(id, i, 333) - 0.5, 1.4 * (h(id, i, 334) - 0.5), 0.9 * h(id, i, 335)], i * 3) })
      g.setAttribute('aShape', new THREE.InstancedBufferAttribute(shape, 3))
      // A slab the slam lifted lies on cold floor: the lava's light on it comes from the nearest seam (seam.ts), and its top is the floor's own.
      const seam = new Float32Array(raft.wedges.length * 4)
      raft.wedges.forEach((w, i) => { if (!w.cold || w.lip || w.life || (w.from ?? HOLES[w.hole]?.born ?? Infinity) >= CUE.FIRE) return; const way = seamWay(w.x, w.y, w.slab); seam.set([way.x, way.y, seamLight(way.far), 1], i * 4) })
      g.setAttribute('aSeam', new THREE.InstancedBufferAttribute(seam, 4))
      const m = new THREE.InstancedMesh(g, piece, raft.wedges.length)
      raft.wedges.forEach((w, i) => m.setColorAt(i, col.setRGB(CERAMIC[0] * w.shade, CERAMIC[1] * w.shade, CERAMIC[2] * w.shade)))
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.boxes = m
      raft.group.add(m)
      if (raft.wedges.some((w) => (w.from ?? HOLES[w.hole]?.born ?? 0) >= CUE.FIRE)) { raft.boxesOver = overTwin(m); raft.group.add(raft.boxesOver) }
    }
    // No smoke or dust of the wreck over a resting arrow: smoke keeps rising for good, dust is gone in a second and a half.
    // And no smoke of it within the reach of the place the arrow stands for the finish: smoke stands high.
    const puffs = raft.puffs.filter((p) => !nearArrow(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, p.born, p.size * 0.5, p.smoke ? Infinity : p.born + 90) && !(p.smoke && byFinish(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, p.size * 0.5)))
    if (puffs.length) raft.group.add(order(new THREE.Mesh(keep(puffGeometry(puffs)), puff), 46.2))
    if (raft.lumps.length) {
      const m = new THREE.InstancedMesh(stone, lit, raft.lumps.length)
      raft.lumps.forEach((l, i) => { const k = 0.32 + 0.68 * l.pale; m.setColorAt(i, col.setRGB(CHAR[0] + (CERAMIC[0] - CHAR[0]) * k, CHAR[1] + (CERAMIC[1] - CHAR[1]) * k, CHAR[2] + (CERAMIC[2] - CHAR[2]) * k)) })
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.stones = m
      raft.group.add(m)
      // (The Builder, 3:46 PM MT: plates of the floor, pale on top, dark underneath, the floor's own material.) What the finishing beam throws up along its lips is drawn as
      // broken plates of the floor (the same piece and stuff as the rim's plates), not as stones. One place in each of the two meshes for every piece; the other stays empty.
      if (raft.lumps.some((l) => l.plate || l.chunk)) {
        const g = keep(box.clone())
        const life = new Float32Array(raft.lumps.length * 4), shape = new Float32Array(raft.lumps.length * 3)
        raft.lumps.forEach((l, i) => { life.set(l.torn ? [l.born, FURROW.rip.hot, TORN_MARK, 0] : [l.born, 1, 0, 0], i * 4); shape.set([h(l.hole + 3, i, 336) - 0.5, 1.4 * (h(l.hole + 3, i, 337) - 0.5), 0.9 * h(l.hole + 3, i, 338)], i * 3) })
        g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
        g.setAttribute('aShape', new THREE.InstancedBufferAttribute(shape, 3))
        // A block of the floor from before the finishing beam: the seam's light, the floor's own top, and where it has a way of lying (rest) a wedge's taper.
        const seam = new Float32Array(raft.lumps.length * 4)
        raft.lumps.forEach((l, i) => { if (!l.chunk || l.torn || l.born >= CUE.FIRE) return; const way = seamWay(l.x, l.y, l.slab); seam.set([way.x, way.y, seamLight(way.far), 1 + (l.rest?.taper ?? 0)], i * 4) })
        g.setAttribute('aSeam', new THREE.InstancedBufferAttribute(seam, 4))
        const s = new THREE.InstancedMesh(g, piece, raft.lumps.length), empty = new THREE.Matrix4().makeScale(0, 0, 0)
        raft.lumps.forEach((l, i) => { const k = 0.8 + 0.2 * l.pale; s.setColorAt(i, col.setRGB(CERAMIC[0] * k, CERAMIC[1] * k, CERAMIC[2] * k)); s.setMatrixAt(i, empty) })
        s.castShadow = true
        s.receiveShadow = true
        s.frustumCulled = false
        raft.slabs = s
        raft.group.add(s)
        if (raft.lumps.some((l) => (l.plate || l.chunk) && l.born >= CUE.FIRE)) { raft.slabsOver = overTwin(s); raft.group.add(raft.slabsOver) }
      }
    }
    if (raft.glass.length) {
      // The large glass on the furrow's lips: flat pieces of pane, pale green, a bright edge; they ride the slab like the rest.
      const m = new THREE.InstancedMesh(paneGeo, paneStuff, raft.glass.length)
      m.frustumCulled = false
      m.renderOrder = 4
      raft.panes = m
      raft.group.add(m)
    }
  })

  const m4 = new THREE.Matrix4(), ux = new THREE.Vector3(), uy = new THREE.Vector3(), uz = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3()
  const none = new THREE.Matrix4().makeScale(0, 0, 0)
  const way = new THREE.Vector3(), ALONG = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 0, 1), roll = new THREE.Quaternion()

  // Which pieces stand in front of the finishing beam's light at this frame, as the film's lens sees it (finishEyeAt): from above, all of them; through a low lens, those on the lens's side of the beam's
  // line, when the lens itself stands clear of the beam (OVER_CLEAR px from its line). Only while the beam burns. Such a piece is moved from its solid mesh into the twin drawn after the beam's sheet.
  const overAt = { frame: -1, on: false, all: false, side: 0 }
  const overBeam = (from: THREE.InstancedMesh, twin: THREE.InstancedMesh, n: number, ofBeam: boolean, f: number): void => {
    if (overAt.frame !== f) {
      const eye = f >= CUE.FIRE && f <= beamEnd() ? finishEyeAt(f) : null, b = now.blast.value
      overAt.frame = f
      overAt.on = !!eye
      if (eye) {
        const dx = b.z - b.x, dy = b.w - b.y, long = Math.hypot(dx, dy) || 1
        const off = (dx * (PAGE.h / 2 - eye.y - b.y) - dy * (eye.x - PAGE.w / 2 - b.x)) / long
        overAt.all = eye.z >= OVER_HIGH
        overAt.side = Math.abs(off) >= OVER_CLEAR ? Math.sign(off) : 0
      }
    }
    if (!ofBeam || !overAt.on) { twin.setMatrixAt(n, none); return }
    from.getMatrixAt(n, m4)
    const b = now.blast.value, el = m4.elements
    // (A piece of the lip away from the lens that has risen over the top of the beam's light, OVER_TOP px, is seen against the dark room: the light's wide glow lay over it as a veil.)
    const near = overAt.all || (overAt.side !== 0 && (Math.sign((b.z - b.x) * (el[13]! - b.y) - (b.w - b.y) * (el[12]! - b.x)) === overAt.side || el[14]! >= OVER_TOP))
    if (!near) { twin.setMatrixAt(n, none); return }
    twin.setMatrixAt(n, m4)
    from.setMatrixAt(n, none)
  }

  stands?.place(rafts.map((r) => r.group))

  const pose = (_view: BossView, upright = 0, _light?: (e: Emitter) => void, faded?: Readonly<Record<string, number>> | null): void => {
    const f = filmFrameNow()
    // In the film the list's broken pillars are these; on the live site every old break stays as it is.
    setOldStands(f === null || !stands)
    if (into) { if (f === null) root.removeFromParent(); else if (root.parent !== into) into.add(root) }
    const on = f !== null && f >= CUE.STRAFE && f <= SCENE.last
    root.visible = on
    if (!on) return
    // The boss helper's stand-in craters and trench give way to these.
    setBossWounds(false)
    needSlabMap()
    now.frame.value = f
    now.dim.value = Math.max(NIGHT, roomDimNow())
    // (paler than the pane's own shards: the glass on the lips is pale green in the approved picture)
    paneStuff.color.setRGB(1.25, 1.02, 1.06).multiplyScalar(0.3 + 0.7 * now.dim.value)
    now.night.value = roomLightNow()
    now.day.value.x = roomDayNow()
    // (Thrown stones pale with the day as the pieces do.)
    lit.color.setScalar(1 + 0.55 * now.day.value.x)
    { const o = HOLES[HOLES.length - 1]; if (o && o.born >= CUE.FALL) { now.burnt.value.set(o.x, o.y, WOUND.burnt.reach, Math.min(1, Math.max(0, (f - o.born) / WOUND.burnt.cool))); now.burntAt.value = o.born } }
    // The lava's light on what lies broken: next to nothing while the seams only glow, full when the lava stands.
    const lake = lavaAt(f)
    // (The Builder, 3:46 PM MT: the wounds add no orange from the frame the video stands on, 10069.) What is left of their heat: the arena's cooling number, and nothing from the frame before the walk.
    now.cool.value = 1 - woundHeat(f)
    now.lava.value = (0.12 * lake.glow + 0.6 * lake.lava) * (1 - now.cool.value)
    now.fill.value.set(FURROW.fill, FURROW.fillAfter)
    now.lipLong.value = FURROW.lipGlow.long
    now.lipFrom.value = CUE.FIRE + FURROW.lipGlow.from
    // (The finishing beam's dust is gone with the beam: none of it hangs on as a pale haze when the day returns.)
    now.dust.value.set(CUE.FIRE, beamEnd())
    now.flat.value.set(KEEP.kneel.x - PAGE.w / 2, PAGE.h / 2 - KEEP.kneel.y, KEEP.clear, CUE.FIRE)
    { const line = furrow(), Q = FURROW.quench; if (line.length) { const a = line[0]!, b = line[line.length - 1]!; now.blast.value.set(a.x, a.y, b.x, b.y); now.blastK.value.set(Math.min(1, Math.max(0, (f - CUE.FIRE) / Q.frames)), Q.reach, CUE.FIRE) } }
    { const b = finishBeamAt(Math.floor(f)); now.beam.value = b?.strength ?? 0; now.hot.value = hotAt(f); if (b) { now.beamAt.value.set(b.x - PAGE.w / 2, PAGE.h / 2 - b.y, b.axis, b.head); now.front.value = Math.min(b.head, frontAt(f)); now.beamWay.value.set(Math.cos(b.aim), -Math.sin(b.aim), b.radius, 0) } else now.front.value = 1e9 }
    // The picture's own lean, as every standing thing has it, taken out as far as a low lens stands things upright.
    const k = 1 - Math.min(1, Math.max(0, upright))
    root.matrix.set(1, 0, k * ARENA.leanX, 0, 0, 1, k * ARENA.lean, 0, 0, 0, 1, 0, 0, 0, k / EYE, 1)
    root.matrixWorldNeedsUpdate = true
    stands?.pose(f, faded)
    rafts.forEach((raft, i) => {
      if (WOUND.ride > 0) slabMatrix(i, f, raft.group.matrix)
      else raft.group.matrix.identity()
      raft.group.matrixWorldNeedsUpdate = true
      if (raft.boxes) {
        raft.wedges.forEach((w, n) => {
          const age = (f - (w.from ?? HOLES[w.hole]!.born)) / fps
          if (age < 0 || f >= raft.sweptW![n]!) { raft.boxes!.setMatrixAt(n, none); return }
          // A plate the shock wall lifts jumps as the wall passes and comes down tipped.
          const hop = w.from !== undefined && !w.life && age < WOUND.wedge.hopLong ? SHOCK.slam.high[0] * WOUND.wedge.hop * Math.sin((Math.PI * age) / WOUND.wedge.hopLong) : 0
          const stands = standsAt(raft.trodW![n]!, f)
          const tip = w.tip * Math.min(1, age / WOUND.wedge.rise) ** 0.6 * stands
          const c = Math.cos(w.out), s = Math.sin(w.out), ct = Math.cos(tip), st = Math.sin(tip)
          const c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn)
          ux.set(c2 * ct, s2 * ct, -st)
          uy.set(-s2, c2, 0)
          uz.set(c2 * st, s2 * st, ct)
          m4.makeBasis(ux, uy, uz).scale(sc.set(w.long, w.wide, w.thick))
          m4.setPosition(w.x - c * ct * w.long / 2 + c * st * w.thick / 2, w.y - s * ct * w.long / 2 + s * st * w.thick / 2, st * w.long / 2 + ct * w.thick / 2 - 0.3 * w.thick + hop - plateSink(w.thick, stands))
          raft.boxes!.setMatrixAt(n, m4)
        })
        raft.boxes.instanceMatrix.needsUpdate = true
        if (raft.boxesOver) { raft.wedges.forEach((w, n) => overBeam(raft.boxes!, raft.boxesOver!, n, (w.from ?? HOLES[w.hole]?.born ?? 0) >= CUE.FIRE, f)); raft.boxesOver.instanceMatrix.needsUpdate = true }
      }
      if (raft.panes) {
        raft.glass.forEach((l, n) => {
          if (f < l.born + 6 || f >= raft.sweptG![n]!) { raft.panes!.setMatrixAt(n, none); return }
          m4.compose(v.set(l.x, l.y, 1.2), q.setFromEuler(e.set(0.05 * Math.sin(l.turn * 3), 0.05 * Math.cos(l.turn * 5), l.turn)), sc.set(l.size, l.size * l.flat, 3))
          raft.panes!.setMatrixAt(n, m4)
        })
        raft.panes.instanceMatrix.needsUpdate = true
      }
      if (raft.stones) {
        raft.lumps.forEach((l, n) => {
          const at = lumpAt(l, (f - l.born) / fps)
          const flat = (l.plate || l.chunk) && !!raft.slabs
          const into = flat ? raft.slabs! : raft.stones!
          if (flat) raft.stones!.setMatrixAt(n, none)
          if (!at.shown || f >= raft.sweptL![n]!) { into.setMatrixAt(n, none); return }
          // The power-up's burst blows a chip that lies near the arrow outward.
          let lift = 0
          if (l.born < CUE.POWERUP && f > CUE.POWERUP) { const b = blownOut(l.x + PAGE.w / 2, PAGE.h / 2 - l.y, f, hash01(n, i, 77)); at.x += b.x - PAGE.w / 2 - l.x; at.y += PAGE.h / 2 - b.y - l.y; at.z += b.z; lift = b.z }
          // (What the finishing beam throws breaks where it lands: only a small piece of it stays.)
          const keeps = pieceKeeps(l, standsAt(raft.trodL![n]!, f)) * (l.hole < 0 && l.born >= CUE.FIRE && (f - l.born) / fps >= l.air ? Math.min(1, FURROW.rest / l.size) : 1)
          m4.compose(v.set(at.x, at.y, at.z * keeps), q.setFromEuler(e.set(at.turn * 0.7, at.turn * 1.3, at.turn)), sc.set(l.size, l.size * (0.65 + 0.35 * l.pale), l.size * l.flat).multiplyScalar((l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1) * keeps))
          // A piece of the spray is drawn out along its way: a streak as long as it goes in `streak` frames.
          if (l.streak) {
            const then = lumpAt(l, (f - 1 - l.born) / fps)
            way.set(at.x - then.x, at.y - then.y, at.z - then.z)
            const go = way.length()
            if (then.shown && go > 0.5) m4.compose(v.set(at.x - way.x * l.streak * 0.5, at.y - way.y * l.streak * 0.5, at.z - way.z * l.streak * 0.5), q.setFromUnitVectors(ALONG, way.divideScalar(go)).multiply(roll.setFromAxisAngle(ALONG, at.turn)), sc.set(l.size + go * l.streak, l.size * 0.8, l.size * Math.max(l.flat, 0.16)).multiplyScalar(l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1))
          }
          // A plate: as wide as long, thin; in the air it tumbles about its way, so its pale top and its dark underside show by turns; at rest it lies nearly flat.
          // A chunk: the same piece, thick for its size; at rest it lies on its flat side, a little askew.
          if (flat) {
            // (A piece torn from the edge of the light breaks up where it lands: it is gone over its last frames.)
            const fade = (l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1) * (l.ends !== undefined ? Math.min(1, (l.ends - f) / FURROW.rip.ends) : 1) * keeps
            const thin = l.size * (l.chunk ? Math.max(0.42, Math.min(0.75, l.flat)) : Math.max(0.12, Math.min(0.3, l.flat)))
            const then = lumpAt(l, (f - 1 - l.born) / fps)
            way.set(at.x - then.x, at.y - then.y, at.z - then.z)
            const go = way.length()
            if (then.shown && go > 0.5) m4.compose(v.set(at.x, at.y, at.z), q.setFromUnitVectors(ALONG, way.divideScalar(go)).multiply(roll.setFromAxisAngle(ALONG, at.turn * 1.7)), sc.set(l.size * 1.1 + go * 0.35, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(fade))
            else if (l.rest) {
              // A block of the floor where it landed: tipped its own way with one side raised, on the floor or part sunk in it, as thick as the floor's plate breaks.
              const r = l.rest, sx = l.size * 1.1 * fade, sy = l.size * (0.6 + 0.35 * l.pale) * fade, sz = r.thick * fade
              q.setFromAxisAngle(way.set(r.ay, -r.ax, 0), r.tip).multiply(roll.setFromAxisAngle(UP, l.turn))
              m4.makeRotationFromQuaternion(q)
              const el = m4.elements, high = 0.5 * (Math.abs(el[2]!) * sx + Math.abs(el[6]!) * sy + Math.abs(el[10]!) * sz)
              m4.compose(v.set(at.x, at.y, high * (1 - 2 * r.sink) * keeps + lift), q, sc.set(sx, sy, sz))
            }
            else m4.compose(v.set(at.x, at.y, thin * 0.5 * keeps + 0.5 + lift), q.setFromEuler(e.set(0.08 * Math.sin(l.turn * 3), 0.08 * Math.cos(l.turn * 5), l.turn)), sc.set(l.size * 1.1, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(fade))
          }
          into.setMatrixAt(n, m4)
        })
        raft.stones.instanceMatrix.needsUpdate = true
        if (raft.slabs) raft.slabs.instanceMatrix.needsUpdate = true
        if (raft.slabsOver) { raft.lumps.forEach((l, n) => overBeam(raft.slabs!, raft.slabsOver!, n, !!(l.plate || l.chunk) && l.born >= CUE.FIRE, f)); raft.slabsOver.instanceMatrix.needsUpdate = true }
      }
    })
  }

  return {
    object: root,
    pose,
    dispose(): void { made.forEach((x) => x.dispose()) }
  }
}
