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
import { carriedAt } from './carry'
import { UNDER, underlit } from '../lava/under'
import { ARENA, EYE, PAGE, SLABS } from '../layout'
import { KEEP, offButton } from '../clear'
import { pieceKeeps, pieceTrod, plateSink, plateTrod, standsAt } from './feet'
import { roomDayNow, roomDimNow, roomLightNow } from '../roomlight'
import type { Kit } from '../props'
import { lumpGeometry, setOldStands } from '../wreck'
import { makeStands, paneFlat } from './stands'
import { pillarCuts, stumpRubble } from './cuts'
import { finishBeamAt } from '../../boss/film/beam'
import { FURROW, inFilm, lensFlights, lensThree, seenAt, wayClear, onCut, offBarrel, furrowFree, stoneFlight, stoneCoversFrom, frontAt, tornAt, beamEnd, furrowHot, hotAt, type Hot, clearedAt, kneltAt, furrowCrumbs, furrowNear, furrowUnder, lipOf, furrow, furrowBow, furrowBurstLumps, furrowBursts, furrowChunks, furrowStream, furrowGrit, furrowGlass, furrowPlates, furrowLifts, furrowLiftRubble, furrowPuffs, furrowScorch, furrowSlag, furrowWake, joined, lipAt, sweptAt, thinnedAt, type Rut, slabCoversFrom } from './furrow'
import { ARROW, arrowHalts, blownOut, byFinish, nearArrow, offWords, restsAt } from './arrow'
import { heaveRocks, heaveSlabs } from './heave'
import { HOLES, SLAM_AT, SLAM_MID, WOUND, cracksOf, fps, lumpAt, onEdge, rubbleOf, charHalf, slamCracks, slamFan, slamFront, slamGrit, slamChips, slamTipped, slamHeaved, slabGaps, rowGaps, lipGap, waveAt, wallAt, slamHalt, slamNear, slamPlates, gapUnder, lowHalves, lowParts, lowRim, lowSplit, inBare, slamRubble, slabOf, trench, trenchGlass, trenchMolten, trenchRubble, wedgesOf, type Crack, type Hole, type Lump, type Wedge } from './plan'
import { SMOKE, SMOKE_DRAWN, smokeMesh, smokeNow, smokeOn } from './smoke'
import { HEAVE, HEAVE_SHAPES, heaveEdgeGeometry, heaveGeometry, lowGeometry } from './low'
import { keptIn, keptNow } from './kept'
import { oldHoleStuff, oldMarkStuff } from './old'
import { NEAR_DUST, WAVE_DUST, heatAt, BAND, bandAt, beamLit, Corners, holeMesh, holeStuff, markStuff, needSlabMap, now, pieceGeometry, pieceStuff, puffGeometry, puffStuff, type Puff } from './stuff'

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

interface Raft { group: THREE.Group; holes: Corners; cut: Corners; plough: Corners; marks: Corners; glow: Corners; wedges: Wedge[]; lumps: Lump[]; sweptW?: number[]; sweptL?: number[]; trodW?: number[]; trodL?: number[]; sweptG?: number[]; puffs: Puff[]; boxes?: THREE.InstancedMesh; stones?: THREE.InstancedMesh; slabs?: THREE.InstancedMesh; heaves?: THREE.InstancedMesh; lips?: THREE.InstancedMesh; shards?: THREE.InstancedMesh[]; edges?: THREE.InstancedMesh; lows?: THREE.InstancedMesh; glass: Lump[]; panes?: THREE.InstancedMesh }

const h = (a: number, b: number, c: number): number => hash01(a, b, c)
// The colour of a low broken piece's top under the room's lights, set so that a level top reads as the floor beside it; and how dark its broken sides are against it.
const FLOOR_TOP = [1.02, 1.01, 0.98] as const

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
// (`b` on a place: its own first frame, where the band opens along its length; otherwise the band's.)
function band(into: Corners, pts: readonly { x: number; y: number; w: number; a?: number; b?: number }[], z: number, wide: number, col: readonly number[], lifeOf: readonly number[], soft = false): void {
  let last: number[] | null = null
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!
    const life = p.b === undefined ? lifeOf : [p.b, lifeOf[1]!, lifeOf[2]!, lifeOf[3]!]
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

// (The sheet critic, 4:04 AM MT, December 2, on the low lens of the slam: "the cracks in the near floor read as thin black wires laid on the floor: give them a lit lip or a width
// that says break".) The pale lit side of a torn dry crack's groove: from which width of the crack it is drawn, how wide, how far off the dark, how pale. (Was from 1.1, 0.7 wide,
// 0.3 off, 0.6.)
export const TORN_LIP = { from: 0.7, wide: 1.1, off: 0.45, pale: 0.8 } as const
// A crack is never drawn thinner than the picture can hold as one line: where it thins further it fades instead.
const fat = (pts: readonly { x: number; y: number; w: number; b?: number }[], k: number): { x: number; y: number; w: number; a: number; b?: number }[] => pts.map((p) => ({ x: p.x, y: p.y, w: Math.max(WOUND.crack.fine, p.w * k), a: Math.min(1, (p.w * k) / WOUND.crack.fine), b: p.b }))
function crack(raft: Raft, c0: Crack): void {
  // (a crack of the slam that opens along its length: each place with its own first frame, waveAt in plan.ts)
  const c = c0.wave ? { ...c0, pts: c0.pts.map((p) => ({ ...p, b: waveAt(c0, p.x, p.y) })) } : c0
  // A torn dry crack (plan.ts torn): drawn at its own widths, thin where it is thin, with the pale lit side of its groove along the side away from the room's light where it is
  // wide enough to have one. No least width: under a close lens a line of one width is a bar.
  if (c.torn) {
    const life = [c.born, 1, 0, 0], dark = c.dim ?? 0.9
    // (The sheet critic on sheet 75a: "a darker band 3 to 5 px beside each", at 1920 under the close lens: under half a page px.) The floor's skin is bruised beside the crack: a faint
    // dark band on its side toward the room's light, where the crack is wide enough to have one.
    band(raft.marks, c.pts.map((p) => ({ ...p, x: p.x - 0.5 * p.w - 0.25, y: p.y + 0.45 * p.w + 0.2, w: 0.9, a: p.w > 0.5 ? 1 : 0 })), 0.28, 1, [...SOOT, 0.3 * dark], life)
    band(raft.marks, c.pts, 0.3, 1, [...SOOT, dark], life)
    band(raft.marks, c.pts.map((p) => ({ ...p, x: p.x + 0.5 * p.w + TORN_LIP.off, y: p.y - 0.45 * p.w - TORN_LIP.off, w: TORN_LIP.wide, a: p.w > TORN_LIP.from ? 1 : 0 })), 0.36, 1, [0.74, 0.73, 0.71, TORN_LIP.pale * dark], life)
    return
  }
  band(raft.marks, fat(c.pts, 1), 0.3, 1, [...SOOT, 0.94], [c.born, 1, 0, 0])
  if (c.hot > 0) band(raft.marks, fat(c.pts, c.lip ? WOUND.slam.hot : 0.32), 0.38, 1, [0.05, 0.03, 0.025, 1], [c.born, c.cool, c.hot, c.kept])
  // The lit side of a wide crack's groove: the side away from the room's light.
  if (c.lip) band(raft.marks, c.pts.filter((p) => p.w > 4).map((p) => ({ ...p, x: p.x + 0.34 * p.w, y: p.y - 0.31 * p.w, w: p.w })), 0.36, 0.22, [0.74, 0.73, 0.71, 0.85], [c.born, 1, 0, 0])
  if (c.glow > 0) band(raft.glow, c.pts.map((p) => ({ ...p, x: p.x, y: p.y, w: c.glow + p.w, a: Math.min(1, p.w / WOUND.crack.fine) })), 0.5, 2, [1, 1, 1, 0.3], [c.born, c.cool, 1, c.kept], true)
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
    // (The sheet critic on sheet 79s, 4:37 AM MT, December 2: "the glowing lump at its end reads as orange jelly". SEEN in the slam's low lens: where a fissure passes from one
    // slab to the next and the slabs stand unlike, its cut hung open in the air at the slab's edge, glowing bed and all.) Toward a slab's edge the cut grows shallow over its
    // last EDGE_SHALLOW places and has no depth at the edge itself: from above its width is as before, from the side nothing hangs.
    const toEdge = Math.min(c.ends?.[0] ? i : EDGE_SHALLOW, c.ends?.[1] && m === c.pts.length ? m - 1 - i : EDGE_SHALLOW)
    const deep = half * F.deep * Math.min(1, toEdge / EDGE_SHALLOW)
    const lit = (side: number): number => 0.2 + 0.8 * Math.max(0, new THREE.Vector3(-side * nx * deep * 0.8, -side * ny * deep * 0.8, half * 0.45).normalize().dot(KEY))
    const bp = waveAt(c, p.x, p.y)
    const plain = [bp, 1, 0, 0]
    const row = {
      cut: across.map((u, k) => raft.cut.add(p.x + nx * half * u, p.y + ny * half * u, -deep * fall[k]!, { aC: [p.x, p.y, half, bp], aD: [nx, ny, c.cool * 3, Math.max(c.kept, 0.4)], aAmp: [0, 0, 0, 0], aPh: [0, 0, 0, 0], aS: [fall[k]!, (k < 2 ? lit(-1) : k > 2 ? lit(1) : 0.5) * (1 - 0.5 * fall[k]!)] })),
      soot: [-1, 1].map((side) => [1, 1 + F.soot / half].map((u, k) => raft.marks.add(p.x + side * nx * half * u, p.y + side * ny * half * u, 0.22, { aCol: [...SOOT, k === 0 ? 0.85 : 0], aLife: [bp, -1, 0, 0] }))),
      lips: [-1, 1].map((side) => {
        const run = i >> 1
        const wide = end || h(seed + run, side, 372) < F.gaps ? 0 : F.lip[0] + (F.lip[1] - F.lip[0]) * h(seed + run, side, 373) * Math.min(1, p.w / 14)
        const toKey = (side * (nx * KEY.x + ny * KEY.y)) / keyFlat
        const shade = (facing: number): number[] => { const k = 0.1 + 0.3 * (0.5 + 0.5 * facing); return [k, k * 0.95, k * 0.9, 1] }
        return [[1, shade(-toKey)], [1 + (wide * 0.45) / half, shade(-toKey)], [1 + (wide * 0.45) / half, shade(toKey)], [1 + wide / half, shade(toKey)]].map(([u, col]) => raft.marks.add(p.x + side * nx * half * (u as number), p.y + side * ny * half * (u as number), 0.42, { aCol: col as number[], aLife: plain }))
      }),
      glow: [-(F.glow + half), 0, F.glow + half].map((u, k) => raft.glow.add(p.x + nx * u, p.y + ny * u, 0.5, { aCol: [1, 1, 1, k === 1 ? 0.34 : 0], aLife: [bp, c.cool * 3, 1, Math.max(c.kept, 0.4)] }))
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

const EDGE_SHALLOW = 3
// Cuts a crack where it passes from one slab to the next, so that each piece rides its own slab.
// (`ends`: whether the piece's first and last place lie at a slab's edge, not at the crack's own end.)
function filed(c: Crack): { slab: number; crack: Crack }[] {
  const out: { slab: number; crack: Crack }[] = []
  let pts: Crack['pts'] = []
  let slab = -1, cut = false
  for (const p of c.pts) {
    const s = slabOf(p.x + 960, 540 - p.y)
    if (s !== slab && pts.length) {
      pts.push(p)
      if (pts.length > 1) out.push({ slab, crack: { ...c, pts, ends: [out.length > 0 || cut, true] } })
      cut = true
      pts = []
    }
    slab = s
    pts.push(p)
  }
  if (pts.length > 1) out.push({ slab, crack: { ...c, pts, ends: [cut, false] } })
  return out
}

const FALL_SPREAD = 5
// (The Builder, 2:13 AM MT, December 2: the lens for 8230 to 8250 lies low and faces the boss. SEEN on my draw of the wiring helper's slam tree with the camera helper's lens, 8236 to
// 8244: the slam's dust, pale puffs of 44 to 90 px that face the eye, stood as one pale haze across the middle of the frame and hid the boss's feet and the floor's answer. The
// standing rule: never a pale haze; dust only as a low dark streak.) The slam's dust is the low dark kind, as where a piece is torn up: this share of the old size, out in its
// first frames along the floor and gone in three quarters of a second.
export const SLAM_DUST = { size: 0.12 } as const
// The draw orders of what lies on the floor, for those who draw between them (the arena helper's upright fire: after the marks, before the dust).
// (`over`: once the boss is gone the join's own ground is kept under the button, the words and the walk at the orders it had, 2, `marks` and `glow`; the new ground lies over it in these.)
export const WOUND_ORDER = { marks: 45.7, glow: 45.75, over: { marks: 45.76, cut: 45.77, glow: 45.78 }, dust: 46.2 } as const
// `into`: the arena's root. The wounds hang in it only while a film frame is drawn, so the live arena's tree of bodies is the one it was.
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
      raft.puffs.push({ x: o.x, y: o.y, z: 0, size: o.r * P.dustSize * (0.7 + 0.6 * h(o.id, j, 324)) * (o.kind === 'slam' ? SLAM_DUST.size : 1), kick: o.kind === 'slam', born: o.born, smoke: false, seed: h(o.id, j, 325), far: o.r * (P.out[0] + (P.out[1] - P.out[0]) * h(o.id, j, 326)), wx: Math.cos(a), wy: Math.sin(a) })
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
    for (const l of slamGrit(foot)) rafts[l.slab]!.lumps.push(l)
    for (const l of slamChips(foot)) rafts[l.slab]!.lumps.push(l)
    // Behind him where he hides: a few large slabs heaved up, each over its own dark gap, with the blocks broken off them and the dust of the lift (heave.ts).
    heaveSlabs(foot).forEach((w, j) => {
      const raft = rafts[w.slab]!
      crack(raft, { ...gapUnder(w), born: Math.ceil(w.from ?? SLAM_AT.frame) })
      raft.wedges.push(w)
      raft.puffs.push({ x: w.x, y: w.y, z: 0, size: (60 + 30 * h(j, 1, 392)) * SLAM_DUST.size, kick: true, born: Math.ceil(w.from ?? SLAM_AT.frame) + 1 + Math.round(4 * h(j, 2, 392)), smoke: false, seed: h(j, 3, 392), far: 50 + 50 * h(j, 4, 392), wx: Math.cos(w.out), wy: Math.sin(w.out) })
    })
    for (const l of heaveRocks(foot)) rafts[l.slab]!.lumps.push(l)
    // The plates the slam tips and leaves tipped: the slab he lay on, two or three between the net's cracks, and the lips the wall lifts on its way to him (plan.ts TIPPED). Each
    // is a low piece of the floor cracked through, with the thin dark gap round its broken end, as the front plates below.
    // (the dry cracks between the pieces of the slab he lay on; and the pieces the wall heaves on the near ground of the slam's low lens, which sink back tilted)
    for (const c of slabGaps()) crack(rafts[slabOf(c.pts[0]!.x + PAGE.w / 2, PAGE.h / 2 - c.pts[0]!.y)]!, c)
    for (const w of slamHeaved(foot)) rafts[w.slab]!.wedges.push(w)
    for (const c of rowGaps(foot)) crack(rafts[slabOf(c.pts[0]!.x + PAGE.w / 2, PAGE.h / 2 - c.pts[0]!.y)]!, c)
    for (const w of slamTipped(foot)) {
      const raft = rafts[w.slab]!
      // (a solid wedge of the floor is one piece and has no hollow under it; a lip the wall only heaves lies back)
      if (w.back) for (const c of lipGap(w)) crack(raft, c)
      if (w.back || w.heave) { raft.wedges.push(w); continue }
      for (const half of lowHalves(w)) {
        crack(raft, gapUnder(half))
        raft.wedges.push(half)
      }
      crack(raft, lowSplit(w))
    }
    // The dust of the wall on its way from the feet to him (stuff.ts WAVE_DUST): rows of low dark puffs across the net's fan, each born as the wall reaches it and gone a few frames
    // later. None on his bare floor.
    {
      const fan = slamFan()
      if (fan && WAVE_DUST.on) for (let r = WAVE_DUST.from, row = 0; r < fan.far - 20; r += WAVE_DUST.step, row++) {
        const n = Math.max(1, Math.round((Math.abs(fan.to - fan.from) * r) / WAVE_DUST.every))
        for (let i = 0; i < n; i++) {
          if (h(i, row, 409) < WAVE_DUST.torn) continue
          const a = fan.from + ((fan.to - fan.from) * (i + h(i, row, 410))) / n, rr = r + WAVE_DUST.step * (h(i, row, 411) - 0.5)
          const x = SLAM_AT.x + Math.cos(a) * rr, y = SLAM_AT.y + Math.sin(a) * rr
          if (inBare(x, y, 0) || Math.abs(x) > PAGE.w / 2 - 4 || Math.abs(y) > PAGE.h / 2 - 4) continue
          rafts[slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)]!.puffs.push({ x, y, z: 0, size: WAVE_DUST.size * (0.75 + 0.5 * h(i, row, 412)), kick: true, wave: true, born: wallAt(rr) + WAVE_DUST.late, smoke: false, seed: h(i, row, 413), far: WAVE_DUST.far, wx: Math.cos(a), wy: Math.sin(a) })
        }
      }
    }
    // And on the lens's side of it a few larger plates, lifted, each over its own dark gap, with dust.
    // (The sheet critic on sheets 72 and 73: low broken floor, a piece cracked through with a lit and a dark edge, grit, a chip or two, a faint scorch; no flat black wedge.)
    slamFront(foot).forEach((w, j) => {
      const raft = rafts[w.slab]!, born = Math.ceil(w.from ?? SLAM_AT.frame), life = [born, 1, 0, 0]
      // its two pieces, the dark line of the split between them and the thin dark gap round each broken end (no dark patch under a piece: a mark is drawn over what lies
      // within a px or so of the floor, and a patch showed as a flat black shape on the lower piece)
      // (where the slam's low lens sees it: solid pieces side by side, plan.ts lowParts)
      const parts = lowParts(w)
      if (parts) raft.wedges.push(...parts)
      else {
        for (const half of lowHalves(w)) {
          crack(raft, gapUnder(half))
          raft.wedges.push(half)
        }
        crack(raft, lowSplit(w))
      }
      // a faint scorch beside it, drawn out along the line from the feet
      {
        const a = w.out, x = w.x + Math.cos(a) * 6, y = w.y + Math.sin(a) * 6, r = 12 + 8 * h(j, 5, 387)
        const c0 = raft.marks.add(x, y, 0.15, { aCol: [...SOOT, 0.2 + 0.1 * h(j, 6, 387)], aLife: life }), edge: number[] = []
        for (let i = 0; i < 12; i++) { const b = (i / 12) * 6.283, k = r * (0.7 + 0.6 * h(j, 10 + i, 387)); const u = Math.cos(b) * k * 1.6, v = Math.sin(b) * k * 0.7; edge.push(raft.marks.add(x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v, 0.15, { aCol: [...SOOT, 0], aLife: life })) }
        for (let i = 0; i < 12; i++) raft.marks.tri(c0, edge[i]!, edge[(i + 1) % 12]!)
      }
      // grit along its broken end, and a chip or two that jump as it breaks and lie by it
      const end = lowRim(w, 1.12)
      for (let i = 0; i < 9; i++) {
        const t = h(j, 30 + i, 387), n = 2 + Math.floor(1.999 * t), k = 2 * t - Math.floor(2 * t), a0 = end[n]!, b0 = end[(n + 1) % 5]!
        const x = a0.x + (b0.x - a0.x) * k + 5 * (h(j, 40 + i, 387) - 0.5), y = a0.y + (b0.y - a0.y) * k + 5 * (h(j, 50 + i, 387) - 0.5), r = 0.5 + 0.9 * h(j, 60 + i, 387), b = 6.283 * h(j, 70 + i, 387)
        const g = [0, 2.2, 4.3].map((d) => raft.marks.add(x + Math.cos(b + d) * r, y + Math.sin(b + d) * r * 0.8, 0.3, { aCol: [...SOOT, 0.75], aLife: life }))
        raft.marks.tri(g[0]!, g[1]!, g[2]!)
      }
      for (let i = 0; i < 2; i++) {
        const p = end[2 + i + Math.round(h(j, 80 + i, 387))]!, x = p.x + 6 * (h(j, 81 + i, 387) - 0.5), y = p.y + 6 * (h(j, 83 + i, 387) - 0.5)
        if (inBare(x, y, 0)) continue
        raft.lumps.push({ hole: foot, born, x0: x, y0: y, x, y, size: 3.5 + 3 * h(j, 85 + i, 387), flat: 0.4 + 0.3 * h(j, 87 + i, 387), air: 0.1 + 0.08 * h(j, 89 + i, 387), high: 4 + 7 * h(j, 91 + i, 387), spin: 2, turn: 6.283 * h(j, 93 + i, 387), pale: h(j, 95 + i, 387), slab: w.slab, chunk: true, floor: true })
      }
    })
    const near = slamHalt()
    if (near) for (let j = 0; j < 7; j++) {
      const a = 6.283 * (j + h(j, 1, 383)) / 7, d = 120 + 90 * h(j, 2, 383)
      const x = near.x + Math.cos(a) * d, y = near.y + Math.sin(a) * d, m = Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y) || 1
      rafts[slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)]!.puffs.push({ x, y, z: 0, size: (44 + 22 * h(j, 3, 383)) * SLAM_DUST.size, kick: true, born: SLAM_AT.frame + 5 + Math.round(8 * h(j, 4, 383)), smoke: false, seed: h(j, 5, 383), far: 50 + 60 * h(j, 6, 383), wx: (x - SLAM_AT.x) / m, wy: (y - SLAM_AT.y) / m })
    }
    // Soot blown out over the floor in unequal patches, each on its own slab, and the dust of the blow.
    const S = WOUND.slam
    for (let j = 0; j < S.stains; j++) {
      const a = 6.283 * h(j, 1, 380), far = S.stainFar[0] + (S.stainFar[1] - S.stainFar[0]) * h(j, 2, 380) ** 1.3
      // (The Builder, about 8:25 AM MT, December 2: "The marks that stay (cracks, rings, rubble) lie as on join cb4be3a6, laid from the old point (833, 407).") The soot
      // stains are marks that stay: laid about SLAM_MID. (MEASURED 9:35 AM MT on the worktree's draws of 10250 against the join: laid about the blow's new centre they had
      // moved 80 px, and the thin soot over the words was gone: 2,312 px of the words' box up to 5 levels off, 140 px of the cap's 10 px ring up to 2.)
      const x = SLAM_MID.x + Math.cos(a) * far, y = SLAM_MID.y + Math.sin(a) * far
      if (Math.abs(x) > PAGE.w / 2 - 20 || Math.abs(y) > PAGE.h / 2 - 20) continue
      const raft = rafts[slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)]!
      const r = S.stain[0] + (S.stain[1] - S.stain[0]) * h(j, 3, 380)
      if (inBare(x, y, r * 0.8)) continue
      const stain = [SLAM_AT.frame + far / S.speed, -1, 0, 0]
      const mid = raft.marks.add(x, y, 0.15, { aCol: [...SOOT, S.stainDark * (0.6 + 0.4 * h(j, 4, 380))], aLife: stain })
      const ring: number[] = []
      // Drawn out along the line from the feet.
      for (let i = 0; i < 14; i++) { const b = (i / 14) * 6.283, k = r * (0.7 + 0.6 * h(j, 10 + i, 381)); const u = Math.cos(b) * k * 1.5, v = Math.sin(b) * k * 0.8; ring.push(raft.marks.add(x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v, 0.15, { aCol: [...SOOT, 0], aLife: stain })) }
      for (let i = 0; i < 14; i++) raft.marks.tri(mid, ring[i]!, ring[(i + 1) % 14]!)
    }
    for (let j = 0; j < S.dust; j++) {
      const a = 6.283 * (j + h(j, 5, 380)) / S.dust
      rafts[HOLES[foot]!.slab]!.puffs.push({ x: SLAM_AT.x + Math.cos(a) * 70, y: SLAM_AT.y + Math.sin(a) * 70, z: 0, size: (S.dustSize[0] + (S.dustSize[1] - S.dustSize[0]) * h(j, 6, 380)) * SLAM_DUST.size, kick: true, born: SLAM_AT.frame, smoke: false, seed: h(j, 7, 380), far: S.dustFar[0] + (S.dustFar[1] - S.dustFar[0]) * h(j, 8, 380), wx: Math.cos(a), wy: Math.sin(a) })
    }
  }

  // The trench: step by step, each step on the slab under it.
  const T = WOUND.trench
  const line = trench()
  for (const l of trenchRubble(line)) rafts[l.slab]!.lumps.push(l)
  // The rubble at the foot of a pillar broken low.
  for (const c of pillarCuts()) for (const l of stumpRubble(c)) rafts[l.slab]!.lumps.push(l)
  // (none on the bare floor where he lands and lies after the slam: under the close lens there a shard of the shot panes is a dark wedge at the picture's edge; it never falls there at all)
  for (const l of trenchGlass(line)) if (!inBare(l.x, l.y, l.size / 2)) rafts[l.slab]!.glass.push(l)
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
        for (const a of restsAt(x + 960, 540 - y, T.ash.clear)) if (a.to >= s.born) keep = Math.min(keep, Math.min(1, Math.max(0, (Math.hypot(x + 960 - a.x, 540 - y - a.y) - ARROW.gap) / (T.ash.clear - ARROW.gap))))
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
      // (their fourth number, -7, marks them as flecks for the mark stuff: it changes nothing from above; under a low lens they are torn to soot, stuff.ts)
      const life = [a.born + 1, 1, 0, -7], colour = [...SOOT, 0.95]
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
        const row = [S * 0.98 * lipOf(s, n, side), (S + 0.34) * lipOf(s, n, side) * wob, (S + 0.9) * wob, (S + 0.9) * wob + (0.68 * BAND.more * tp * ragged) / s.half, (S + 0.9) * wob + (BAND.more * tp * ragged) / s.half].map((u, k) => marks.add(s.x + side * s.nx * s.half * u, s.y + side * s.ny * s.half * u, 0.3, { aCol: [...SOOT, [0.97, 0.86, 0.8 * Math.min(1, tp * 2.5), 0.7 * Math.min(1, tp * 2.5), 0][k]!], aLife: [s.born, -1, 0, 0] }))
        if (last && joined(all[m - 1]!.s, s)) for (let k = 0; k < 4; k++) marks.quad(last[k]!, last[k + 1]!, row[k]!, row[k + 1]!)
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
    for (const w of [...furrowPlates(), ...furrowLifts()]) rafts[w.slab]!.wedges.push(w)
    // Under each large lip slab and on toward the beam the ground it left is dark: charred rock from the frame it tips.
    for (const w of furrowLifts()) {
      const c = Math.cos(w.out), s = Math.sin(w.out), flat = w.long * Math.cos(w.tip), hw = w.wide / 2
      const at = (u: number, v: number, a: number): number => marks.add(w.x - c * u - s * v, w.y - s * u + c * v, 0.32, { aCol: [...SOOT, a], aLife: [w.from!, -1, 0, 0] })
      const rows = [-6, flat * 0.5, flat + 22].map((u, k) => [at(u, -hw * 1.04, 0), at(u, -hw * 0.7, [0.9, 0.96, 0.9][k]!), at(u, hw * 0.7, [0.9, 0.96, 0.9][k]!), at(u, hw * 1.04, 0)])
      for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) marks.quad(rows[k]![j]!, rows[k]![j + 1]!, rows[k + 1]![j]!, rows[k + 1]![j + 1]!)
    }
    for (const l of [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowStream(), ...furrowGrit(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowCrumbs(), ...furrowLiftRubble()]) rafts[l.slab]!.lumps.push(l)
    for (const l of furrowGlass()) rafts[l.slab]!.glass.push(l)
    for (const p of furrowPuffs()) rafts[p.slab]!.puffs.push(p.puff)
  }
  // What of the older wreck lies in the beam's way is gone when its head passes.
  // (blown: the older stones and plates the boss's fall throws off, each on its way from where it lay; FALL_SPREAD: over so many frames from the blow.)
  const blown: Lump[] = []
  // (from: the raised plate each was, where it was one.)
  const from: ({ swept: number[]; n: number } | null)[] = []
  // (Where such a piece comes down: not on another piece that lies there, old, thrown before it or thrown later by the beam; grit under FURROW.blown.grit px does not count.)
  const taken = (x: number, y: number, r: number): boolean => blown.some((b) => Math.hypot(b.x - x, b.y - y) < r + Math.min(b.size, FURROW.rest) / 2) || rafts.some((raft) => raft.lumps.some((o) => o.size >= FURROW.blown.grit && Math.hypot(o.x - x, o.y - y) < r + o.size / 2) || raft.wedges.some((o) => !o.lip && Math.hypot(o.x - x, o.y - y) < r + Math.max(o.long, o.wide) / 2))
  const blast = HOLES.length && HOLES[HOLES.length - 1]!.born >= CUE.FALL ? HOLES[HOLES.length - 1]! : null
  // (Its way must keep clear of the arrow, who flies low over this ground as the boss comes down: where the frame it would leave on gives no clear way, it leaves on the nearest frame
  // of the blow's FALL_SPREAD that does.)
  const flightFrom = (l: Lump, at: number, seed: number): Lump | null => {
    if (!blast) return null
    for (let j = 0; j <= FALL_SPREAD; j++) for (const sign of j ? [-1, 1] : [1]) {
      const f = at + sign * j
      if (f < blast.born || f > blast.born + FALL_SPREAD) continue
      const to = stoneFlight({ ...l, born: f }, f, seed, blast.x, blast.y, taken, carriedAt)
      if (to) return to
    }
    return null
  }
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
      const to = blast && born < blast.born - 2 ? flightFrom({ hole: -1, born: at, x0: w.x, y0: w.y, x: w.x, y: w.y, size, flat: w.thick / size, air: 0, high: 0, spin: 0, turn: w.out + w.turn, pale: 0.5 + 0.5 * w.shade, slab: w.slab, plate: true }, at, n + 137 * (w.hole + 7)) : null
      if (to) { blown.push(to); from.push({ swept: raft.sweptW!, n }) }
      raft.sweptW![n] = to ? Math.min(raft.sweptW![n]!, to.born) : -Infinity
    })
    // (Round two under his feet: what he treads on lies flat from the frame his foot comes.)
    raft.trodW = raft.wedges.map((w) => plateTrod(w, w.from ?? HOLES[w.hole]?.born ?? Infinity))
    raft.trodL = raft.lumps.map((l) => pieceTrod(l))
    raft.sweptL = raft.lumps.map((l, n) => Math.min(l.gone ?? Infinity, l.born < CUE.FIRE ? Math.min(sweptAt(l.x, l.y), thinnedAt(l.x, l.y, hash01(n, l.hole + 7, 531))) : Infinity, clearedAt(l.x, l.y, l.size / 2), kneltAt(l.x, l.y, l.size / 2, l.born)))
    // (The same for a stone of the older wreck that a lens of the finish would see on or by the words or the button.)
    raft.lumps.forEach((l, n) => {
      if (l.born >= CUE.FIRE || raft.sweptL![n]! <= CUE.ARMS) return
      const seen = stoneCoversFrom(l.x, l.y, l.size, CUE.ARMS)
      if (seen >= Infinity) return
      const at = blast ? blast.born + Math.round(FALL_SPREAD * hash01(n, l.hole + 7, 533)) : -Infinity
      const to = blast && l.born < blast.born - 2 ? flightFrom(l, at, n + 131 * (l.hole + 7)) : null
      if (to) { blown.push(to); from.push(null) }
      raft.sweptL![n] = to ? Math.min(raft.sweptL![n]!, to.born) : -Infinity
    })
    raft.sweptG = raft.glass.map((l, n) => Math.min(l.born < CUE.FIRE ? Math.min(sweptAt(l.x, l.y), thinnedAt(l.x, l.y, hash01(n, l.hole + 7, 532))) : Infinity, clearedAt(l.x, l.y, l.size / 2)))
  }
  // (A LOCAL TRIAL, the Builder 10:12 AM MT and the sheet critic on sheet 60: the three largest plates the fall throws are steered through the view of the film's lens, unlike in the frame
  // they leave on, in height and in size; chips, grit and a low dark streak of dust leave with each, and a burst at the ground on its first two frames.)
  if (blast) {
    const L = FURROW.blown.lens
    const order = blown.map((l, i) => i).filter((i) => blown[i]!.plate && from[i] && blown[i]!.size >= L.least).sort((a, b) => blown[b]!.size - blown[a]!.size).slice(0, L.count)
    const poses = new Map<number, THREE.Matrix4>()
    const cands = order.map((i) => { const was = blown[i]!; return lensFlights({ ...was, x: was.x0, y: was.y0 }, blast.born, 977 + i, (x, y, r) => taken(x, y, r) && Math.hypot(was.x - x, was.y - y) >= r + Math.min(was.size, FURROW.rest) / 2, (l, f) => carriedAt(l, f, poses)) })
    const DBG_NOLENS = false // SCRATCH-DBG: never committed (restore: the line below without it)
    const three = order.length === L.count && !DBG_NOLENS ? lensThree(cands) : null
    const steered: Lump[] = []
    if (three) three.forEach((t, k) => {
      const i = order[k]!, to = t.to
      blown[i] = to
      steered.push(to)
      from[i]!.swept[from[i]!.n] = to.born
      // (It shows a face to the lens on the judged frames, each its own: the first its torn underside, the second its top, the third its underside; and tumbles about its way, each at its own pace.)
      const at = blast.born + L.at - 0.5, s = seenAt(Math.floor(at)), p = carriedAt(to, at)
      if (s && p) {
        const see = new THREE.Vector3(s.eye[0]! - p.x, s.eye[1]! - p.y, s.eye[2]! - p.z).normalize()
        const side = new THREE.Vector3(0, 0, 1).cross(see).normalize()
        see.applyAxisAngle(side, [0.5, -0.45, 0.6][k % 3]!).applyAxisAngle(new THREE.Vector3(0, 0, 1), [0.45, -0.5, 0.3][k % 3]!)
        if (k % 3 !== 1) see.negate()
        to.face = [see.x, see.y, see.z]; to.faceAt = at; to.rollRate = [0.04, -0.07, 0.12][k % 3]!
      }
      const go = Math.hypot(to.x - to.x0, to.y - to.y0) || 1, wx = (to.x - to.x0) / go, wy = (to.y - to.y0) / go, on = slabOf(to.x0 + PAGE.w / 2, PAGE.h / 2 - to.y0)
      if (on < 0) return
      // (dust where it lifts: a low dark streak along its way, and a burst outward at the ground on its first two frames)
      for (let j = 0; j < L.dust; j++) {
        const u = hash01(i, j, 541), side = (hash01(i, j, 542) - 0.5) * to.size * 0.8
        rafts[on]!.puffs.push({ x: to.x0 + wx * to.size * (u - 0.3) - wy * side, y: to.y0 + wy * to.size * (u - 0.3) + wx * side, z: 2, size: to.size * (0.3 + 0.3 * hash01(i, j, 543)), born: to.born + Math.floor(3 * u), smoke: false, seed: hash01(i, j, 544), far: to.size * (0.6 + 1.4 * u), wx, wy, kick: true })
      }
      for (let j = 0; j < 7; j++) {
        const a = 6.283 * (j + hash01(i, j, 545)) / 7
        rafts[on]!.puffs.push({ x: to.x0 + Math.cos(a) * to.size * 0.3, y: to.y0 + Math.sin(a) * to.size * 0.3, z: 2, size: to.size * (0.22 + 0.2 * hash01(i, j, 546)), born: to.born + (j % 2), smoke: false, seed: hash01(i, j, 547), far: to.size * (0.5 + 0.6 * hash01(i, j, 548)), wx: Math.cos(a), wy: Math.sin(a), kick: true })
      }
      // (chips and grit: torn ground, small and unlike, most of them close behind the plate and a few thrown wide; none where a rule of the plates forbids one, none across the arrow or the button in the picture)
      const heading = Math.atan2(wy, wx)
      for (let j = 0; j < L.chips + L.grit; j++) {
        const chip = j < L.chips
        const size = chip ? 5 + 9 * hash01(i, j, 551) ** 2.2 : 2 + 2.5 * hash01(i, j, 551)
        for (let tries = 0; tries < 6; tries++) {
          const sp = (hash01(i, j * 7 + tries, 552) - 0.5) * (hash01(i, j, 553) < 0.25 ? 2.4 : 0.9), far = go * (0.2 + 0.75 * hash01(i, j * 7 + tries, 554) ** 1.5)
          const x0 = to.x0 + (hash01(i, j, 555) - 0.5) * to.size * 0.8, y0 = to.y0 + (hash01(i, j, 556) - 0.5) * to.size * 0.8
          const x = x0 + Math.cos(heading + sp) * far, y = y0 + Math.sin(heading + sp) * far, px = x + PAGE.w / 2, py = PAGE.h / 2 - y, half = size / 2
          const lands = slabOf(px, py), leaves = slabOf(x0 + PAGE.w / 2, PAGE.h / 2 - y0)
          if (lands < 0 || leaves < 0 || !furrowFree(px, py, to.born, half) || onCut(x, y, half) || offBarrel(px, py) < half || offWords(px, py) < FURROW.blown.words + half || offButton(px, py) < FURROW.blown.button + half) continue
          if (stoneCoversFrom(x, y, size, CUE.ARMS) < Infinity || (size >= FURROW.blown.grit && taken(x, y, half))) continue
          const c: Lump = { hole: -1, born: to.born + Math.floor(3 * hash01(i, j, 557)), x0, y0, x, y, size, flat: chip ? 0.35 + 0.4 * hash01(i, j, 558) : 0.7, air: to.air * (0.55 + 0.6 * hash01(i, j, 559)), high: to.high * (0.25 + 0.7 * hash01(i, j, 560)), spin: 6 + 12 * hash01(i, j, 561), turn: 6.283 * hash01(i, j, 562), pale: 0.3 + 0.4 * hash01(i, j, 563), slab: lands, slab0: leaves, breaks: true, lava: true, streak: chip ? undefined : 1.5 }
          if (!wayClear(c, carriedAt)) continue
          let ok = true
          for (let f = c.born; f < c.born + c.air * 60 && ok; f++) { const q = carriedAt(c, f), v = q && inFilm(q.x, q.y, q.z, size, f); if (v && v.seen && (v.arrow < 40 || v.button < L.button)) ok = false }
          if (!ok) continue
          blown.push(c); from.push(null)
          break
        }
      }
    })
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
  // The same piece for the room's light: its top the floor's tone, its broken sides the same stuff (darker only by how the room's light falls on them: a lit and a dark edge, no flat black), its underside darker (no brown).
  // (low.ts: a ragged outline, a broken grey side that takes the room's light, a worn rim)
  const lowBox = keep(lowGeometry())
  const heaveBox = keep(heaveGeometry()), lipBox = keep(heaveGeometry(HEAVE.under))
  // (the angular outlines, plan.ts Wedge.shape: each flush at its hinge and heaved whole)
  const shardBox = HEAVE_SHAPES.flatMap((rim) => [keep(heaveGeometry(0, rim)), keep(heaveGeometry(HEAVE.under, rim))])
  // (the lit edge of the lips the slam's wall lifts: a colour of its own, the floor's hot colour, that the room's shadow does not take: low.ts HEAVE.hot)
  const heaveEdge = keep(heaveEdgeGeometry()), edgeHot = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(HEAVE.hot[0], HEAVE.hot[1], HEAVE.hot[2]), side: THREE.DoubleSide }))
  const floorLit = keep(capped(beamLit(studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), roughness: 0.8, metalness: 0, specularIntensity: 0.25, vertexColors: true }))), false, false))
  const piece = keep(capped(pieceStuff(KEY), false, false))
  const puff = keep(puffStuff())
  const stone = keep(lumpGeometry(seed))
  const paneGeo = keep(paneFlat())
  const paneStuff = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, transparent: true, side: THREE.DoubleSide }))
  const col = new THREE.Color()
  let smoke: THREE.Mesh | null = null
  const order = <M extends THREE.Object3D>(m: M, n: number): M => { m.renderOrder = n; m.userData.order = n; m.frustumCulled = false; return m }
  const marksGeo = marks.empty ? null : keep(marks.geometry()), glowGeo = glow.empty ? null : keep(glow.geometry())
  const ploughs: THREE.Mesh[] = []
  // (kept.ts: the join's own ground, of the same shapes, seen only once the boss is gone and only where it is kept; the new marks and their light move over it then.)
  const olds: THREE.Mesh[] = [], newMarks: THREE.Mesh[] = [], newGlows: THREE.Mesh[] = []
  const old = <M extends THREE.Mesh>(m: M): M => { m.visible = false; olds.push(m); return m }
  rafts.forEach((raft, slab) => {
    if (marksGeo) { const m = order(new THREE.Mesh(marksGeo, keep(markStuff(false, slab))), WOUND_ORDER.marks); newMarks.push(m); raft.group.add(m, old(order(new THREE.Mesh(marksGeo, keep(oldMarkStuff(false, slab))), WOUND_ORDER.marks))) }
    if (glowGeo) { const m = order(new THREE.Mesh(glowGeo, keep(markStuff(true, slab))), WOUND_ORDER.glow); newGlows.push(m); raft.group.add(m, old(order(new THREE.Mesh(glowGeo, keep(oldMarkStuff(true, slab))), WOUND_ORDER.glow))) }
    if (!raft.holes.empty) { const g = keep(raft.holes.geometry()); raft.group.add(order(holeMesh(g, keep(holeStuff(false))), 2), old(order(holeMesh(g, keep(oldHoleStuff(false))), 2))) }
    if (!raft.cut.empty) { const g = keep(raft.cut.geometry()); raft.group.add(order(holeMesh(g, keep(holeStuff(true))), 2), old(order(holeMesh(g, keep(oldHoleStuff(true))), 2))) }
    if (!raft.plough.empty) { const g = keep(raft.plough.geometry()); const m = order(holeMesh(g, keep(holeStuff(true, true))), 2); ploughs.push(m); raft.group.add(m, old(order(holeMesh(g, keep(oldHoleStuff(true, true))), 2))) }
    if (raft.wedges.length) {
      const g = keep(box.clone())
      const life = new Float32Array(raft.wedges.length * 4)
      raft.wedges.forEach((w, i) => { if (w.life) { life.set(w.life, i * 4); return } const o = HOLES[w.hole]!; life.set(w.cold ? [o.born, 1, 0, 0] : [o.born, o.cool * 1.6, 1, o.kept], i * 4) })
      g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
      const shape = new Float32Array(raft.wedges.length * 3)
      raft.wedges.forEach((w, i) => { const id = w.seed ?? HOLES[w.hole]!.id; shape.set([h(id, i, 333) - 0.5, 1.4 * (h(id, i, 334) - 0.5), 0.9 * h(id, i, 335)], i * 3) })
      g.setAttribute('aShape', new THREE.InstancedBufferAttribute(shape, 3))
      const m = new THREE.InstancedMesh(g, piece, raft.wedges.length)
      raft.wedges.forEach((w, i) => m.setColorAt(i, col.setRGB(CERAMIC[0] * w.shade, CERAMIC[1] * w.shade, CERAMIC[2] * w.shade)))
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.boxes = m
      raft.group.add(m)
    }
    // No smoke or dust of the wreck over a resting arrow: smoke keeps rising for good, dust is gone in a second and a half.
    // And no smoke of it within the reach of the place the arrow stands for the finish: smoke stands high.
    const puffs = raft.puffs.filter((p) => !nearArrow(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, p.born, p.size * 0.5, p.smoke ? Infinity : p.born + 90) && !(p.smoke && byFinish(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, p.size * 0.5)))
    if (puffs.length) { const pm = order(new THREE.Mesh(keep(puffGeometry(puffs)), puff), WOUND_ORDER.dust); pm.userData.dbg = 'puff'; raft.group.add(pm) } // SCRATCH-DBG (was one line without the tag)
    // (The Builder, 3:23 PM MT, December 1: one thin pale column of smoke rising from the ground at the upper right of the button's cap, by day. A LOCAL TRIAL.)
    if (slab === slabOf(SMOKE.foot[0], SMOKE.foot[1])) { const m = smokeMesh(); keep(m.geometry); keep(m.material as THREE.Material); smoke = order(m, WOUND_ORDER.dust); smoke.userData.dbg = 'smoke'; smoke.visible = false; raft.group.add(smoke) }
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
        raft.lumps.forEach((l, i) => { life.set(l.lava ? [l.born, l.air, 2, 0] : [l.born, 1, 0, 0], i * 4); shape.set([h(l.hole + 3, i, 336) - 0.5, 1.4 * (h(l.hole + 3, i, 337) - 0.5), 0.9 * h(l.hole + 3, i, 338)], i * 3) })
        g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
        g.setAttribute('aShape', new THREE.InstancedBufferAttribute(shape, 3))
        const s = new THREE.InstancedMesh(g, piece, raft.lumps.length), empty = new THREE.Matrix4().makeScale(0, 0, 0)
        raft.lumps.forEach((l, i) => { const k = 0.8 + 0.2 * l.pale; s.setColorAt(i, col.setRGB(CERAMIC[0] * k, CERAMIC[1] * k, CERAMIC[2] * k)); s.setMatrixAt(i, empty) })
        s.castShadow = true
        s.receiveShadow = true
        s.frustumCulled = false
        raft.slabs = s
        raft.group.add(s)
      }
    }
    // (The sheet critic on sheet 73, the cause proven there: my piece's stuff takes none of the room's lights, so a level top read 20 levels darker than the floor beside it.) The
    // low broken pieces of the floor and the chips that jump by them are drawn in a stuff of the room, lit by the room's lights and shadows as the floor is: one place for every
    // plate and after them one for every thrown piece of this slab, the places of the others empty.
    if (raft.wedges.some((w) => w.low) || raft.lumps.some((l) => l.floor)) {
      const m = new THREE.InstancedMesh(lowBox, floorLit, raft.wedges.length + raft.lumps.length), empty = new THREE.Matrix4().makeScale(0, 0, 0)
      for (let i = 0; i < m.count; i++) { m.setMatrixAt(i, empty); m.setColorAt(i, col.setRGB(FLOOR_TOP[0], FLOOR_TOP[1], FLOOR_TOP[2])) }
      raft.wedges.forEach((w, i) => { if (w.low) m.setColorAt(i, col.setRGB(FLOOR_TOP[0] * w.shade, FLOOR_TOP[1] * w.shade, FLOOR_TOP[2] * w.shade)) })
      raft.lumps.forEach((l, i) => { if (l.floor) { const k = 0.9 + 0.1 * l.pale; m.setColorAt(raft.wedges.length + i, col.setRGB(FLOOR_TOP[0] * k, FLOOR_TOP[1] * k, FLOOR_TOP[2] * k)) } })
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.lows = m
      raft.group.add(m)
    }
    // The floor's heaved wedges (plan.ts Wedge.heave, low.ts heaveGeometry), in the same stuff of the room: one place for every plate, the places of the others empty.
    if (raft.wedges.some((w) => w.heave)) {
      const m = new THREE.InstancedMesh(heaveBox, floorLit, raft.wedges.length), empty = new THREE.Matrix4().makeScale(0, 0, 0)
      raft.wedges.forEach((w, i) => { m.setMatrixAt(i, empty); m.setColorAt(i, col.setRGB(FLOOR_TOP[0] * w.shade, FLOOR_TOP[1] * w.shade, FLOOR_TOP[2] * w.shade)) })
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.heaves = m
      raft.group.add(m)
      // (the lips of the slam's wall: heaved whole, a dark face under the low end (low.ts HEAVE.under), in a mesh of their own; and the hot edge at the foot of that face, for
      // the lips that may have one (plan.ts Wedge.hot). The sheet critic, 7:47 AM MT, December 2: "the hot edge thin and in the gap, not a stroke along the top".)
      if (raft.wedges.some((w) => w.heave && (w.back || w.whole))) {
        const l = new THREE.InstancedMesh(lipBox, floorLit, raft.wedges.length)
        raft.wedges.forEach((w, i) => { l.setMatrixAt(i, empty); l.setColorAt(i, col.setRGB(FLOOR_TOP[0] * w.shade, FLOOR_TOP[1] * w.shade, FLOOR_TOP[2] * w.shade)) })
        l.castShadow = true
        l.receiveShadow = true
        l.frustumCulled = false
        raft.lips = l
        raft.group.add(l)
        const e = new THREE.InstancedMesh(heaveEdge, edgeHot, raft.wedges.length)
        raft.wedges.forEach((_, i) => e.setMatrixAt(i, empty))
        e.frustumCulled = false
        raft.edges = e
        raft.group.add(e)
      }
      // (the pieces cut to an angular outline: a mesh for each outline, flush and heaved whole. They cast no shadow: the sheet critic on sheet 82v, 9:00 AM MT, December 2:
      // "No soft smudge beside a piece: a hard short shadow on the side away from the room's light, or none".)
      if (raft.wedges.some((w) => w.heave && w.shape !== undefined)) {
        raft.shards = shardBox.map((box) => {
          const s = new THREE.InstancedMesh(box, floorLit, raft.wedges.length)
          raft.wedges.forEach((w, i) => { s.setMatrixAt(i, empty); s.setColorAt(i, col.setRGB(FLOOR_TOP[0] * w.shade, FLOOR_TOP[1] * w.shade, FLOOR_TOP[2] * w.shade)) })
          s.receiveShadow = true
          s.frustumCulled = false
          raft.group.add(s)
          return s
        })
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
  const way = new THREE.Vector3(), ALONG = new THREE.Vector3(1, 0, 0), roll = new THREE.Quaternion()
  const car = new THREE.Vector3(), back = new THREE.Matrix4()
  const fx = new THREE.Vector3(), fy = new THREE.Vector3(), fz = new THREE.Vector3()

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
    now.low.value = upright > 0 ? 1 : 0
    // (the old plain dust thinned close to the glass: on the frames of the slam's low lens alone, stuff.ts NEAR_DUST)
    now.nearDust.value = f >= SLAM_AT.frame - NEAR_DUST.frames[0] && f <= SLAM_AT.frame + NEAR_DUST.frames[1] ? 1 : 0
    now.day.value.x = roomDayNow()
    // (The Builder, 3:23 PM MT, December 1: the scorch lies across the seams by day, after the blast, while the slabs lie still.)
    now.seam.value = f >= CUE.GONE ? now.day.value.x : 0
    now.heat.value = heatAt(f, CUE.GONE, CUE.PRESS)
    // (Note 013, item 13: smoking. The Builder: ONE soft curling column at the cap; it stays, thin, through the walk, the landing and the press.)
    smokeNow.value.set(SMOKE_DRAWN ? smokeOn(f, CUE.GONE) * now.seam.value : 0, CUE.GONE)
    if (smoke) smoke.visible = smokeNow.value.x > 0
    // (The Builder, 4:2x PM MT, December 1: inside the reach of this ground only this ground may be seen. MEASURED by a switch draw at 10250: with the channel's trough painted black a warm
    // haze of another layer still lay on it by the button, up to 72, 61, 50 of 255, where the band beside it covers that layer.) Once the boss is gone the channel is drawn with the band, in its
    // turn (WOUND_ORDER.cut, just over the marks), and no longer under everything; what stands in front of it still hides it, by depth.
    const over = f >= CUE.GONE
    for (const m of ploughs) { (m.material as THREE.Material).transparent = over; m.renderOrder = m.userData.order = over ? WOUND_ORDER.over.cut : 2 }
    // (kept.ts: from the same frame the join's own ground lies under the button, the words and the walk, at the orders it had, and the new ground over it.)
    keptNow.value = keptIn(f, CUE.GONE)
    for (const m of olds) m.visible = keptNow.value > 0
    for (const m of newMarks) m.renderOrder = m.userData.order = over ? WOUND_ORDER.over.marks : WOUND_ORDER.marks
    for (const m of newGlows) m.renderOrder = m.userData.order = over ? WOUND_ORDER.over.glow : WOUND_ORDER.glow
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
    { const b = finishBeamAt(Math.floor(f)); now.beam.value = b?.strength ?? 0; now.after.value = f >= CUE.GONE ? 1 - now.beam.value : 0; now.hot.value = hotAt(f); if (b) { now.beamAt.value.set(b.x - PAGE.w / 2, PAGE.h / 2 - b.y, b.axis, b.head); now.front.value = Math.min(b.head, frontAt(f)); now.beamWay.value.set(Math.cos(b.aim), -Math.sin(b.aim), b.radius, 0) } }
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
          // (A low broken piece of the floor is drawn in the room's light, in the mesh of such pieces; its place in this one stays empty. It does not hop.)
          const shard = w.heave && w.shape !== undefined && raft.shards ? raft.shards[w.shape * 2 + (w.back || w.whole ? 1 : 0)]! : null
          const into = shard ?? (w.heave && (w.back || w.whole) && raft.lips ? raft.lips : w.heave && raft.heaves ? raft.heaves : w.low && raft.lows ? raft.lows : raft.boxes!)
          if (into !== raft.boxes) raft.boxes!.setMatrixAt(n, none)
          if (age < 0 || f >= raft.sweptW![n]!) { into.setMatrixAt(n, none); if (into === raft.lips) raft.edges?.setMatrixAt(n, none); return }
          // A plate the shock wall lifts jumps as the wall passes and comes down tipped.
          const hop = w.from !== undefined && !w.life && !w.low && age < WOUND.wedge.hopLong ? SHOCK.slam.high[0] * WOUND.wedge.hop * Math.sin((Math.PI * age) / WOUND.wedge.hopLong) : 0
          const stands = standsAt(raft.trodW![n]!, f)
          // (A plate the wall only heaves, Wedge.back: up fast, then back flat.)
          const tip = w.back ? w.tip * Math.min(1, age / w.back[0]) ** 0.6 * (1 - Math.min(1, Math.max(0, (age - w.back[1]) / w.back[2])) ** 2) : w.tip * Math.min(1, age / (w.quick ?? WOUND.wedge.rise)) ** 0.6 * stands * (w.settle ? 1 - (1 - w.settle[2]) * Math.min(1, Math.max(0, (age - w.settle[0]) / w.settle[1])) ** 2 : 1)
          const c = Math.cos(w.out), s = Math.sin(w.out), ct = Math.cos(tip), st = Math.sin(tip)
          const c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn)
          ux.set(c2 * ct, s2 * ct, -st)
          uy.set(-s2, c2, 0)
          uz.set(c2 * st, s2 * st, ct)
          // (a heaved wedge: it stays on the floor and only its broken end's height changes; gone while it is lower than a hair)
          if (into === raft.heaves || into === raft.lips || into === shard) {
            const high = w.long * st
            if (high < 0.05) { into.setMatrixAt(n, none); raft.edges?.setMatrixAt(n, none); return }
            m4.makeBasis(ux.set(c2, s2, 0), uy.set(-s2, c2, 0), uz.set(0, 0, 1)).scale(sc.set(w.long * ct, w.wide, high))
            m4.setPosition(w.x - c * ct * w.long / 2, w.y - s * ct * w.long / 2, 0)
            into.setMatrixAt(n, m4)
            if (w.back && w.hot) raft.edges?.setMatrixAt(n, m4)
            return
          }
          m4.makeBasis(ux, uy, uz).scale(sc.set(w.long, w.wide, w.thick))
          m4.setPosition(w.x - c * ct * w.long / 2 + c * st * w.thick / 2, w.y - s * ct * w.long / 2 + s * st * w.thick / 2, st * w.long / 2 + ct * w.thick / 2 - (w.low ? 0.5 * w.thick + (w.sink ?? 0) : 0.3 * w.thick) + hop - plateSink(w.thick, stands))
          into.setMatrixAt(n, m4)
        })
        raft.boxes.instanceMatrix.needsUpdate = true
        if (raft.lows) raft.lows.instanceMatrix.needsUpdate = true
        if (raft.heaves) raft.heaves.instanceMatrix.needsUpdate = true
        if (raft.lips) raft.lips.instanceMatrix.needsUpdate = true
        if (raft.shards) for (const s of raft.shards) s.instanceMatrix.needsUpdate = true
        if (raft.edges) raft.edges.instanceMatrix.needsUpdate = true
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
          // (A chip of the floor that jumps where it breaks out and lies there: in the room's light, in the mesh of the low pieces, flat, a little askew while it is in the air.)
          if (l.floor && raft.lows) {
            const n2 = raft.wedges.length + n, k = Math.min(1, Math.max(0, (f - l.born) / fps / l.air)), up = Math.sin(Math.PI * k)
            raft.stones!.setMatrixAt(n, none)
            raft.slabs?.setMatrixAt(n, none)
            if (!at.shown || f >= raft.sweptL![n]!) { raft.lows.setMatrixAt(n2, none); return }
            const keeps = pieceKeeps(l, standsAt(raft.trodL![n]!, f)), thin = l.size * (l.thick ?? Math.max(0.22, Math.min(0.4, l.flat * 0.5)))
            m4.compose(v.set(at.x, at.y, (thin * 0.5 + l.high * 4 * k * (1 - k)) * keeps), q.setFromEuler(e.set(0.5 * up * (l.pale - 0.5), 0.45 * up * (l.flat - 0.6), l.turn + 0.3 * k)), sc.set(l.size * 1.1, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(keeps))
            raft.lows.setMatrixAt(n2, m4)
            return
          }
          const flat = (l.plate || l.chunk) && !!raft.slabs
          const into = flat ? raft.slabs! : raft.stones!
          if (flat) raft.stones!.setMatrixAt(n, none)
          if (!at.shown || f >= raft.sweptL![n]!) { into.setMatrixAt(n, none); return }
          // The power-up's burst blows a chip that lies near the arrow outward.
          let lift = 0
          if (l.born < CUE.POWERUP && f > CUE.POWERUP) { const b = blownOut(l.x + PAGE.w / 2, PAGE.h / 2 - l.y, f, hash01(n, i, 77)); at.x += b.x - PAGE.w / 2 - l.x; at.y += PAGE.h / 2 - b.y - l.y; at.z += b.z; lift = b.z }
          // (A piece thrown from one slab to another leaves the one where the floor has carried it and lands on the other where that one has been carried: its place in this
          // slab's own frame. The way it is drawn out along is still read from the plan.)
          const nx = at.x, ny = at.y, nz = at.z
          if (l.slab0 !== undefined && l.slab0 !== l.slab && (f - l.born) / fps < l.air) { const c = carriedAt(l, f); if (c) { car.set(c.x, c.y, c.z).applyMatrix4(back.copy(raft.group.matrix).invert()); at.x = car.x; at.y = car.y; at.z = car.z } }
          // (What the finishing beam throws breaks where it lands: only a small piece of it stays. The same for an older piece the boss's fall throws off (breaks).)
          const keeps = pieceKeeps(l, standsAt(raft.trodL![n]!, f)) * (l.hole < 0 && (l.born >= CUE.FIRE || l.breaks) && (f - l.born) / fps >= l.air ? Math.min(1, FURROW.rest / l.size) : 1)
          m4.compose(v.set(at.x, at.y, at.z * keeps), q.setFromEuler(e.set(at.turn * 0.7, at.turn * 1.3, at.turn)), sc.set(l.size, l.size * (0.65 + 0.35 * l.pale), l.size * l.flat).multiplyScalar((l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1) * keeps))
          // A piece of the spray is drawn out along its way: a streak as long as it goes in `streak` frames.
          if (l.streak) {
            const then = lumpAt(l, (f - 1 - l.born) / fps)
            way.set(nx - then.x, ny - then.y, nz - then.z)
            const go = way.length()
            if (then.shown && go > 0.5) m4.compose(v.set(at.x - way.x * l.streak * 0.5, at.y - way.y * l.streak * 0.5, at.z - way.z * l.streak * 0.5), q.setFromUnitVectors(ALONG, way.divideScalar(go)).multiply(roll.setFromAxisAngle(ALONG, at.turn)), sc.set(l.size + go * l.streak, l.size * 0.8, l.size * Math.max(l.flat, 0.16)).multiplyScalar(l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1))
          }
          // A plate: as wide as long, thin; in the air it tumbles about its way, so its pale top and its dark underside show by turns; at rest it lies nearly flat.
          // A chunk: the same piece, thick for its size; at rest it lies on its flat side, a little askew.
          if (flat) {
            const fade = (l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1) * keeps
            const thin = l.size * (l.chunk ? Math.max(0.42, Math.min(0.75, l.flat)) : Math.max(0.12, Math.min(0.3, l.flat)))
            const then = lumpAt(l, (f - 1 - l.born) / fps)
            way.set(nx - then.x, ny - then.y, nz - then.z)
            const go = way.length()
            if (then.shown && go > 0.5) m4.compose(v.set(at.x, at.y, at.z), q.setFromUnitVectors(ALONG, way.divideScalar(go)).multiply(roll.setFromAxisAngle(ALONG, at.turn * 1.7)), sc.set(l.size * 1.1 + go * 0.35, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(fade))
            // (A plate steered through the film's picture shows a face to the lens: its flat side is turned to where `face` looks, its length lies along its way as nearly as that lets it, and it
            // tumbles about its length at its own pace.)
            if (then.shown && go > 0.5 && l.face && (f - l.born) / fps < l.air) {
              fz.set(l.face[0], l.face[1], l.face[2])
              fx.copy(way).addScaledVector(fz, -way.dot(fz))
              if (fx.lengthSq() < 1e-4) fx.set(1, 0, 0).addScaledVector(fz, -fz.x)
              fx.normalize()
              fy.crossVectors(fz, fx)
              m4.compose(v.set(at.x, at.y, at.z), q.setFromRotationMatrix(back.makeBasis(fx, fy, fz)).multiply(roll.setFromAxisAngle(ALONG, (l.rollRate ?? 0) * (f - (l.faceAt ?? l.born)))), sc.set(l.size * 1.1 + go * 0.35, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(fade))
            }
            else m4.compose(v.set(at.x, at.y, thin * 0.5 * keeps + 0.5 + lift), q.setFromEuler(e.set(0.08 * Math.sin(l.turn * 3), 0.08 * Math.cos(l.turn * 5), l.turn)), sc.set(l.size * 1.1, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(fade))
          }
          into.setMatrixAt(n, m4)
        })
        raft.stones.instanceMatrix.needsUpdate = true
        if (raft.slabs) raft.slabs.instanceMatrix.needsUpdate = true
      }
    })
  }

  // SCRATCH-DBG: switches for finding a cause, never committed. window.__woundOff names what is not drawn: puff, smoke, shadow, or o<render order>.
  const posed = pose
  const poseDbg: typeof pose = (...args) => {
    posed(...args)
    const off = (globalThis as { __woundOff?: string }).__woundOff ?? ''
    now.dbg.value.set(off.split(',').includes('tint') ? 1 : 0, off.split(',').includes('flat') ? 1 : 0, off.split(',').includes('dim1') ? 1 : 0)
    now.puffOff.value = off.split(',').includes('threads') ? 1 : off.split(',').includes('kicks') ? 2 : off.split(',').includes('dust') ? 3 : 0
    if (off.split(',').includes('print')) console.log('WOUND-DBG', JSON.stringify({ dim: now.dim.value, night: now.night.value, day: now.day.value.x }))
    root.traverse((o) => {
      const tags = [o.userData.dbg as string | undefined, o.userData.order !== undefined ? 'o' + o.userData.order : undefined, (o as THREE.InstancedMesh).isInstancedMesh ? 'inst' : undefined, (o as THREE.Mesh).isMesh ? 'all' : undefined]
      if (tags.some((k) => k && off.split(',').includes(k))) { if (o.visible) { o.visible = false; o.userData.dbgHid = true } }
      else if (o.userData.dbgHid) { o.visible = true; o.userData.dbgHid = false }
      if (off.split(',').includes('shadow')) { if (o.castShadow) { o.castShadow = false; o.userData.dbgCast = true } }
      else if (o.userData.dbgCast) { o.castShadow = true; o.userData.dbgCast = false }
    })
  }

  return {
    object: root,
    pose: poseDbg,
    dispose(): void { made.forEach((x) => x.dispose()) }
  }
}
