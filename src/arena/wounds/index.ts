// The wounds of the boss arena in the film: holes with depth and an outline of their own, the rows of single pits the strafing guns leave, the channel the swept beam cuts, the slam's ring cracks, and what is thrown and stays.
// Drawn only on a frame of the real film (filmFrameNow() not null): on the live site and in every still nothing here is seen. Every value is a function of the film frame and of the boss helper's one list of breaks.
// Every wound is filed under the slab it lies on and rides that slab's pose (the arena helper's slabMatrix).
import * as THREE from 'three'
import { CUE, SCENE, filmFrameNow } from '../../boss/film/cues'
import { setBossWounds } from '../../boss/look1/dread'
import type { BossView } from '../../boss/view'
import { hash01 } from '../../core/random'
import { studio } from '../../post/studio'
import type { Emitter } from '../../real/types'
import { slabMatrix } from '../lava/slabs'
import { ARENA, EYE, SLABS } from '../layout'
import { roomDimNow, roomLightNow } from '../roomlight'
import { lumpGeometry } from '../wreck'
import { HOLES, WOUND, cracksOf, fps, lumpAt, onEdge, rubbleOf, slamCracks, slabOf, trench, trenchRubble, wedgesOf, type Crack, type Hole, type Lump, type Wedge } from './plan'
import { Corners, holeMesh, holeStuff, markStuff, now, pieceGeometry, pieceStuff, puffGeometry, puffStuff, type Puff } from './stuff'

export interface FilmWounds { object: THREE.Group; pose(view: BossView, upright?: number, light?: (e: Emitter) => void): void; dispose(): void }

// Where the room's one soft light comes from, in the arena's frame: the upper left.
const KEY = new THREE.Vector3(-0.65, 0.6, 0.55).normalize()
// The colours of what gives no light: the page's ceramic where it broke, what a blast chars, soot.
const CERAMIC = [0.84, 0.83, 0.81] as const
const CHAR = [0.15, 0.13, 0.12] as const
const SOOT = [0.03, 0.026, 0.025] as const
// Things that give no light keep at least this much of their colour in the dark room, so a hole stays darker than the dark floor and is still a hole.
const NIGHT = 0.12

interface Raft { group: THREE.Group; holes: Corners; cut: Corners; marks: Corners; glow: Corners; wedges: Wedge[]; lumps: Lump[]; puffs: Puff[]; boxes?: THREE.InstancedMesh; stones?: THREE.InstancedMesh }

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
  if (c.hot > 0) band(raft.marks, fat(c.pts, 0.32), 0.38, 1, [0.05, 0.03, 0.025, 1], [c.born, c.cool, c.hot, c.kept])
  // The lit side of a wide crack's groove: the side away from the room's light.
  if (c.lip) band(raft.marks, c.pts.filter((p) => p.w > 4).map((p) => ({ x: p.x + 0.34 * p.w, y: p.y - 0.31 * p.w, w: p.w })), 0.36, 0.22, [0.74, 0.73, 0.71, 0.85], [c.born, 1, 0, 0])
  if (c.glow > 0) band(raft.glow, c.pts.map((p) => ({ x: p.x, y: p.y, w: c.glow + p.w, a: Math.min(1, p.w / WOUND.crack.fine) })), 0.5, 2, [1, 1, 1, 0.3], [c.born, c.cool, 1, c.kept], true)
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

export function makeFilmWounds(seed: number): FilmWounds {
  const root = new THREE.Group()
  root.name = 'arena-wounds'
  root.matrixAutoUpdate = false
  root.visible = false
  const made: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x }
  const rafts: Raft[] = SLABS.map((_, i) => {
    const group = new THREE.Group()
    group.name = `wounds-slab-${i}`
    group.matrixAutoUpdate = false
    root.add(group)
    return { group, holes: new Corners(), cut: new Corners(), marks: new Corners(), glow: new Corners(), wedges: [], lumps: [], puffs: [] }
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
      const far = (big ? 1 : 0.62) * (S.near + (S.far - S.near) * down * down) * (0.75 + 0.5 * h(o.id, i, 313))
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
  for (const c of slamCracks()) for (const f of filed(c)) crack(rafts[f.slab]!, f.crack)

  // The trench: step by step, each step on the slab under it.
  const T = WOUND.trench
  const line = trench()
  for (const l of trenchRubble(line)) rafts[l.slab]!.lumps.push(l)
  const across = [-1.05, -0.6, 0, 0.6, 1.05], fall = [0, 0.8, 1, 0.8, 0]
  const keyFlat = Math.hypot(KEY.x, KEY.y)
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i]!, b = line[i + 1]!
    const raft = rafts[slabOf((a.x + b.x) / 2 + 960, 540 - (a.y + b.y) / 2)]!
    const rows = [a, b].map((s, e) => {
      const n = i + e
      const lit = (side: number): number => 0.2 + 0.8 * Math.max(0, new THREE.Vector3(-side * s.nx * s.deep * 0.8, -side * s.ny * s.deep * 0.8, s.half * 0.45).normalize().dot(KEY))
      const stain = [s.born, -1, 0, 0], plain = [s.born, 1, 0, 0]
      const reach = 0.85 + 0.3 * Math.sin(n * 0.21) * Math.sin(n * 0.057 + 1)
      return {
        cut: across.map((u, k) => raft.cut.add(s.x + s.nx * s.half * u, s.y + s.ny * s.half * u, -s.deep * fall[k]!, { aC: [s.x, s.y, s.half, s.born], aD: [s.nx, s.ny, T.cool, T.kept], aAmp: [0, 0, 0, 0], aPh: [0, 0, 0, 0], aS: [fall[k]!, (k < 2 ? lit(-1) : k > 2 ? lit(1) : 0.5) * (1 - 0.5 * fall[k]!)] })),
        // The scorch to both sides, darkest at the lips; it ends in flecks.
        scorch: [-T.scorch * reach, -T.lip, -s.half * 0.9, s.half * 0.9, T.lip, T.scorch * reach].map((u, k) => raft.marks.add(s.x + s.nx * u, s.y + s.ny * u, 0.22, { aCol: [...SOOT, k === 0 || k === 5 ? 0 : k === 1 || k === 4 ? 0.78 : 0.95], aLife: stain })),
        // The lips: the floor pushed up along both sides, in runs of unequal height with gaps; one slope takes the room's light, the other lies in shade.
        lips: [-1, 1].map((side) => {
          const run = n >> 2
          const wide = h(run, side, 340) < 0.28 ? 0 : T.lipWide[0] + (T.lipWide[1] - T.lipWide[0]) * h(run, side, 341)
          const toKey = (side * (s.nx * KEY.x + s.ny * KEY.y)) / keyFlat
          const shade = (facing: number): number[] => { const k = 0.2 + 0.62 * (0.5 + 0.5 * facing); return [k, k * 0.97, k * 0.94, 1] }
          return [[1, shade(-toKey)], [1 + (wide * 0.45) / s.half, shade(-toKey)], [1 + (wide * 0.45) / s.half, shade(toKey)], [1 + wide / s.half, shade(toKey)]].map(([u, col]) => raft.marks.add(s.x + side * s.nx * s.half * (u as number), s.y + side * s.ny * s.half * (u as number), 0.42, { aCol: col as number[], aLife: plain }))
        }),
        glow: [-T.glow, 0, T.glow].map((u, k) => raft.glow.add(s.x + s.nx * u, s.y + s.ny * u, 0.5, { aCol: [1, 1, 1, k === 1 ? 0.5 : 0], aLife: [s.born, T.cool, 1, T.kept] }))
      }
    })
    const [p, q] = rows as [typeof rows[0], typeof rows[0]]
    for (let k = 0; k < 4; k++) raft.cut.quad(p.cut[k]!, p.cut[k + 1]!, q.cut[k]!, q.cut[k + 1]!)
    for (let k = 0; k < 5; k++) if (k !== 2) raft.marks.quad(p.scorch[k]!, p.scorch[k + 1]!, q.scorch[k]!, q.scorch[k + 1]!)
    for (let k = 0; k < 2; k++) for (const m of [0, 2]) raft.marks.quad(p.lips[k]![m]!, p.lips[k]![m + 1]!, q.lips[k]![m]!, q.lips[k]![m + 1]!)
    for (let k = 0; k < 2; k++) raft.glow.quad(p.glow[k]!, p.glow[k + 1]!, q.glow[k]!, q.glow[k + 1]!)
    if (i % WOUND.puff.trench === 0) {
      const P = WOUND.puff
      raft.puffs.push({ x: a.x, y: a.y, z: -a.deep * 0.4, size: P.trenchSize * (0.7 + 0.6 * h(i, 1, 332)), born: a.born + 6, smoke: true, seed: h(i, 2, 332), far: P.trenchHigh[0] + (P.trenchHigh[1] - P.trenchHigh[0]) * h(i, 3, 332), wx: a.nx * 30 * (h(i, 4, 332) - 0.5), wy: a.ny * 30 * (h(i, 4, 332) - 0.5) })
      for (const side of [-1, 1]) raft.puffs.push({ x: a.x, y: a.y, z: 0, size: P.trenchSize * 0.9, born: a.born, smoke: false, seed: h(i, 5 + side, 332), far: 30 + 40 * h(i, 7 + side, 332), wx: side * a.nx, wy: side * a.ny })
    }
  }

  // The meshes, slab by slab.
  const lit = keep(studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), roughness: 0.66, metalness: 0, specularIntensity: 0.45, flatShading: true })))
  const box = keep(pieceGeometry())
  const piece = keep(pieceStuff(KEY))
  const puff = keep(puffStuff())
  const stone = keep(lumpGeometry(seed))
  const col = new THREE.Color()
  const order = <M extends THREE.Object3D>(m: M, n: number): M => { m.renderOrder = n; m.userData.order = n; m.frustumCulled = false; return m }
  for (const raft of rafts) {
    if (!raft.marks.empty) raft.group.add(order(new THREE.Mesh(keep(raft.marks.geometry()), keep(markStuff(false))), 45.7))
    if (!raft.glow.empty) raft.group.add(order(new THREE.Mesh(keep(raft.glow.geometry()), keep(markStuff(true))), 45.75))
    if (!raft.holes.empty) raft.group.add(order(holeMesh(keep(raft.holes.geometry()), keep(holeStuff(false))), 2))
    if (!raft.cut.empty) raft.group.add(order(holeMesh(keep(raft.cut.geometry()), keep(holeStuff(true))), 2))
    if (raft.wedges.length) {
      const g = keep(box.clone())
      const life = new Float32Array(raft.wedges.length * 4)
      raft.wedges.forEach((w, i) => { const o = HOLES[w.hole]!; life.set([o.born, o.cool * 1.6, 1, o.kept], i * 4) })
      g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
      const shape = new Float32Array(raft.wedges.length * 3)
      raft.wedges.forEach((w, i) => { const id = HOLES[w.hole]!.id; shape.set([h(id, i, 333) - 0.5, 1.4 * (h(id, i, 334) - 0.5), 0.9 * h(id, i, 335)], i * 3) })
      g.setAttribute('aShape', new THREE.InstancedBufferAttribute(shape, 3))
      const m = new THREE.InstancedMesh(g, piece, raft.wedges.length)
      raft.wedges.forEach((w, i) => m.setColorAt(i, col.setRGB(CERAMIC[0] * w.shade, CERAMIC[1] * w.shade, CERAMIC[2] * w.shade)))
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.boxes = m
      raft.group.add(m)
    }
    if (raft.puffs.length) raft.group.add(order(new THREE.Mesh(keep(puffGeometry(raft.puffs)), puff), 46.2))
    if (raft.lumps.length) {
      const m = new THREE.InstancedMesh(stone, lit, raft.lumps.length)
      raft.lumps.forEach((l, i) => { const k = l.pale < 0.42 ? 0 : 0.55 + 0.45 * l.pale; m.setColorAt(i, col.setRGB(CHAR[0] + (CERAMIC[0] - CHAR[0]) * k, CHAR[1] + (CERAMIC[1] - CHAR[1]) * k, CHAR[2] + (CERAMIC[2] - CHAR[2]) * k)) })
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.stones = m
      raft.group.add(m)
    }
  }

  const m4 = new THREE.Matrix4(), ux = new THREE.Vector3(), uy = new THREE.Vector3(), uz = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3()
  const none = new THREE.Matrix4().makeScale(0, 0, 0)

  const pose = (_view: BossView, upright = 0): void => {
    const f = filmFrameNow()
    const on = f !== null && f >= CUE.STRAFE && f <= SCENE.last
    root.visible = on
    if (!on) return
    // The boss helper's stand-in craters and trench give way to these.
    setBossWounds(false)
    now.frame.value = f
    now.dim.value = Math.max(NIGHT, roomDimNow())
    now.night.value = roomLightNow()
    // The picture's own lean, as every standing thing has it, taken out as far as a low lens stands things upright.
    const k = 1 - Math.min(1, Math.max(0, upright))
    root.matrix.set(1, 0, k * ARENA.leanX, 0, 0, 1, k * ARENA.lean, 0, 0, 0, 1, 0, 0, 0, k / EYE, 1)
    root.matrixWorldNeedsUpdate = true
    rafts.forEach((raft, i) => {
      if (WOUND.ride > 0) slabMatrix(i, f, raft.group.matrix)
      else raft.group.matrix.identity()
      raft.group.matrixWorldNeedsUpdate = true
      if (raft.boxes) {
        raft.wedges.forEach((w, n) => {
          const age = (f - HOLES[w.hole]!.born) / fps
          if (age < 0) { raft.boxes!.setMatrixAt(n, none); return }
          const tip = w.tip * Math.min(1, age / WOUND.wedge.rise) ** 0.6
          const c = Math.cos(w.out), s = Math.sin(w.out), ct = Math.cos(tip), st = Math.sin(tip)
          const c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn)
          ux.set(c2 * ct, s2 * ct, -st)
          uy.set(-s2, c2, 0)
          uz.set(c2 * st, s2 * st, ct)
          m4.makeBasis(ux, uy, uz).scale(sc.set(w.long, w.wide, w.thick))
          m4.setPosition(w.x - c * ct * w.long / 2 + c * st * w.thick / 2, w.y - s * ct * w.long / 2 + s * st * w.thick / 2, st * w.long / 2 + ct * w.thick / 2 - 0.3 * w.thick)
          raft.boxes!.setMatrixAt(n, m4)
        })
        raft.boxes.instanceMatrix.needsUpdate = true
      }
      if (raft.stones) {
        raft.lumps.forEach((l, n) => {
          const at = lumpAt(l, (f - l.born) / fps)
          if (!at.shown) { raft.stones!.setMatrixAt(n, none); return }
          m4.compose(v.set(at.x, at.y, at.z), q.setFromEuler(e.set(at.turn * 0.7, at.turn * 1.3, at.turn)), sc.set(l.size, l.size * (0.65 + 0.35 * l.pale), l.size * l.flat))
          raft.stones!.setMatrixAt(n, m4)
        })
        raft.stones.instanceMatrix.needsUpdate = true
      }
    })
  }

  return {
    object: root,
    pose,
    dispose(): void { made.forEach((x) => x.dispose()) }
  }
}
