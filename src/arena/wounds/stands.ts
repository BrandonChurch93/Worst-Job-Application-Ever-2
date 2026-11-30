// The film's broken panes: what glass still stands, jagged, and the shards on the floor.
// The film's broken pillars as bodies: the stump that stays, cut at the waist with a hot face, and the upper part that slides off it, falls and lies where it fell.
// Film only. The old stump, lying column and rubble of src/arena/wreck.ts do not draw for the list's breaks while these do (setOldStands).
import * as THREE from 'three'
import { studio } from '../../post/studio'
import { underlit } from '../lava/under'
import { hash01 } from '../../core/random'
import { ARENA } from '../layout'
import type { Kit } from '../props'
import { CUT, GLASS, faceAt, halfAt, landed, paneCuts, pillarCuts, type PillarCut } from './cuts'
import { fps } from './plan'
import { faceStuff, now, type Puff } from './stuff'

const N = 4

// The four walls of a square column between two heights that vary over its section, with the column's own two sets of places (the brushing runs up the wall; the left half of the second set says "a side").
function walls(side: number, low: (u: number, v: number) => number, high: (u: number, v: number) => number): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], uv1: number[] = [], idx: number[] = []
  const hs = side / 2
  const corners: [number, number][] = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]]
  for (let e = 0; e < 4; e++) {
    const a = corners[e]!, b = corners[(e + 1) % 4]!
    const nx = (b[1] - a[1]) / side, ny = -(b[0] - a[0]) / side
    for (let i = 0; i <= N; i++) {
      const u = a[0] + ((b[0] - a[0]) * i) / N, v = a[1] + ((b[1] - a[1]) * i) / N
      const round = Math.abs(nx) > Math.abs(ny) ? v : u
      for (const z of [low(u, v), high(u, v)]) { pos.push(u, v, z); nor.push(nx, ny, 0); uv.push(z * 1.7, round * 6); uv1.push(0.25, 0.25) }
      if (i < N) { const k = (e * (N + 1) + i) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2))
  g.setIndex(idx)
  return g
}

// A face over the column's section at height z(u, v), and a collar `drop` px down the walls from it (toward +z when drop is negative). aK is 1 on the face and falls to 0 down the collar.
function face(side: number, z: (u: number, v: number) => number, drop: number, top: boolean): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], k: number[] = [], uv: number[] = [], uv1: number[] = [], idx: number[] = []
  const hs = side / 2
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const u = -hs + (side * i) / N, v = -hs + (side * j) / N
    pos.push(u, v, z(u, v)); nor.push(0, 0, top ? 1 : -1); k.push(1); uv.push(u * 0.05, v * 0.05); uv1.push(0.75, 0.25)
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; if (top) idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); else idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2) }
  if (drop !== 0) {
    const out = 0.7
    const corners: [number, number][] = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]]
    for (let e = 0; e < 4; e++) {
      const a = corners[e]!, b = corners[(e + 1) % 4]!
      const nx = (b[1] - a[1]) / side, ny = -(b[0] - a[0]) / side
      for (let i = 0; i <= N; i++) {
        const u = a[0] + ((b[0] - a[0]) * i) / N, v = a[1] + ((b[1] - a[1]) * i) / N
        const first = pos.length / 3
        for (const [dz, heat] of [[0, 1], [drop * 0.35, 0.55], [drop, 0]] as const) { pos.push(u + nx * out, v + ny * out, z(u, v) - dz); nor.push(nx, ny, 0); k.push(heat); uv.push(0, 0); uv1.push(0.25, 0.25) }
        if (i < N) idx.push(first, first + 3, first + 1, first + 1, first + 3, first + 4, first + 1, first + 4, first + 2, first + 2, first + 4, first + 5)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 1))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2))
  g.setIndex(idx)
  if (drop === 0) g.computeVertexNormals()
  return g
}

// A piece of broken glass, one unit across and one unit thick, lying on the floor: a thick slab with an outline of its own. Its top is the frosted face, its sides the brighter broken edge.
// (The Builder, 8:06 AM MT: a piece of glass has thickness, a body with a bright bevel on its edge, and is frosted bottle green.)
const FROST = { face: [0.36, 0.54, 0.45], side: [0.24, 0.4, 0.33], edge: [0.82, 0.95, 0.88] } as const
// rim: where the bevel starts up the side (share of the thickness); inset: how far the top face is drawn in from the outline.
const BEVEL = { rim: 0.6, inset: 0.84 } as const
function shardThick(three: boolean): THREE.BufferGeometry {
  const pts: [number, number][] = three ? [[-0.58, -0.3], [0.1, -0.42], [0.62, -0.08], [0.2, 0.36], [-0.14, 0.5]] : [[-0.6, -0.12], [-0.08, -0.44], [0.56, -0.3], [0.5, 0.1], [0.14, 0.42], [-0.26, 0.5]]
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length
  const top: [number, number][] = pts.map(([x, y]) => [cx + (x - cx) * BEVEL.inset, cy + (y - cy) * BEVEL.inset])
  const pos: number[] = [], col: number[] = []
  const tri = (a: number[], b: number[], c: number[], k: readonly number[]): void => { pos.push(...a, ...b, ...c); col.push(...k, ...k, ...k) }
  for (let i = 1; i + 1 < pts.length; i++) {
    tri([...top[0]!, 1], [...top[i]!, 1], [...top[i + 1]!, 1], FROST.face)
    tri([...pts[0]!, 0], [...pts[i + 1]!, 0], [...pts[i]!, 0], FROST.side)
  }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!, ta = top[i]!, tb = top[(i + 1) % pts.length]!
    // The body's side, then the bevel up to the top face: the bright broken edge.
    tri([...a, 0], [...b, 0], [...b, BEVEL.rim], FROST.side)
    tri([...a, 0], [...b, BEVEL.rim], [...a, BEVEL.rim], FROST.side)
    tri([...a, BEVEL.rim], [...b, BEVEL.rim], [...tb, 1], FROST.edge)
    tri([...a, BEVEL.rim], [...tb, 1], [...ta, 1], FROST.edge)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}

export interface Stands { cuts: PillarCut[]; puffs: { slab: number; puff: Puff }[]; place(groups: readonly THREE.Group[]): void; pose(frame: number): void; dispose(): void }

export function makeStands(kit: Kit): Stands {
  const P = ARENA.pillar
  const made: (THREE.BufferGeometry | THREE.Material)[] = []
  const keep = <T extends THREE.BufferGeometry | THREE.Material>(x: T): T => { made.push(x); return x }
  const cuts = pillarCuts()
  // The fallen half: the old wreck's grey, and the lava's light on the sides that look toward it.
  const fallen = keep(underlit(studio(new THREE.MeshPhysicalMaterial({ color: kit.fallen ? kit.fallen.color.clone() : new THREE.Color(0.47, 0.47, 0.49), roughness: 0.74, metalness: 0.35, specularIntensity: 0.5 })), 120))
  const puffs: { slab: number; puff: Puff }[] = []
  const axis = new THREE.Vector3()
  // Panes.
  const glass = paneCuts()
  // Broken glass as the approved picture has it: thick, frosted, a pale green-grey, matte; its broken edge is brighter. No clear panes, no bright line, no saturated fill.
  const lyingStuff = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, transparent: true, opacity: GLASS.frost, side: THREE.DoubleSide }))
  const frosted = [lyingStuff], tones = frosted.map((m) => m.color.clone())
  const flats = [keep(shardThick(false)), keep(shardThick(true))]
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at3 = new THREE.Vector3(), sc = new THREE.Vector3()
  const none = new THREE.Matrix4().makeScale(0, 0, 0)
  // A piece set on its edge: its length along the pane, its width up, its thickness across the pane.
  const upright = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)))
  const sheets = glass.map((g, n) => {
    // What stands of the pane along its rail: separate thick lumps, each a broken piece on its edge, some leaning, none a flat sheet.
    const stages = g.sky.map((sky, stage) => {
      const lumps: { s: number; w: number; top: number }[] = []
      for (let i = 0; i + 1 < sky.length; i++) {
        const [s0, z0] = sky[i]!, [s1, z1] = sky[i + 1]!
        if (s1 - s0 >= 4 && Math.max(z0, z1) >= GLASS.least * 0.6) lumps.push({ s: (s0 + s1) / 2, w: s1 - s0, top: (z0 + z1) / 2 })
      }
      const group = new THREE.Group()
      for (const k of [0, 1]) {
        const mine = lumps.filter((_, i) => i % 2 === k)
        const mesh = new THREE.InstancedMesh(flats[k]!, lyingStuff, Math.max(1, mine.length))
        mesh.count = mine.length
        mine.forEach((l, i) => {
          const key = n * 100 + stage * 50 + k
          const lean = (hash01(key, i, 441) - 0.5) * 1.1, yaw = (hash01(key, i, 442) - 0.5) * 0.7
          const tall = l.top / 0.94
          q.setFromEuler(e.set(0, lean, yaw, 'ZYX')).multiply(upright)
          at3.set(g.x + (hash01(key, i, 443) - 0.5) * 5 + Math.sin(lean) * tall * 0.47, g.y + l.s, 0.47 * tall * Math.cos(lean) + (GLASS.thick / 2) * Math.abs(Math.sin(lean)))
          mesh.setMatrixAt(i, m4.compose(at3, q, sc.set(l.w * 1.1, tall, GLASS.thick)))
        })
        mesh.instanceMatrix.needsUpdate = true
        mesh.renderOrder = 4
        group.add(mesh)
      }
      group.visible = false
      group.traverse((o) => { o.frustumCulled = false })
      return group
    })
    const lying = [false, true].map((three, k) => {
      const mine = g.shards.filter((s) => s.three === three)
      const mesh = new THREE.InstancedMesh(flats[k]!, lyingStuff, Math.max(1, mine.length))
      mesh.frustumCulled = false
      mesh.renderOrder = 4
      mesh.visible = false
      return { mesh, mine }
    })
    // The burst of glass dust where it breaks.
    for (const [born, along] of [[g.shot, g.cross], [g.blown, 0]] as const) {
      if (!Number.isFinite(born)) continue
      for (let j = 0; j < 4; j++) puffs.push({ slab: g.slab, puff: { x: g.x, y: g.y + along + (j - 1.5) * 34, z: ARENA.pane.high * (0.25 + 0.12 * j), size: 44 + 9 * j, born, smoke: false, seed: (n * 13 + j) / 47, far: 50 + 18 * j, wx: g.x > 0 ? 1 : -1, wy: (j - 1.5) * 0.4 } })
    }
    return { g, stages, lying }
  })
  const bodies = cuts.map((c, n) => {
    const top = (u: number, v: number): number => faceAt(c, u, v)
    const hot = c.how === 'cut'
    const faceStuffOf = hot ? keep(faceStuff(c.born, CUT.cool, CUT.kept, P.side / 2)) : kit.broken
    const stump = new THREE.Group()
    stump.position.set(c.x, c.y, 0)
    stump.add(new THREE.Mesh(keep(walls(P.side, () => 0, top)), kit.standing), new THREE.Mesh(keep(face(P.side, top, hot ? 9 : 0, true)), faceStuffOf))
    const half = new THREE.Group()
    half.add(
      new THREE.Mesh(keep(walls(P.side, (u, v) => top(u, v) - c.waist, () => c.long)), fallen),
      new THREE.Mesh(keep(face(P.side, (u, v) => top(u, v) - c.waist, hot ? -9 : 0, false)), faceStuffOf),
      new THREE.Mesh(keep(face(P.side, () => c.long, 0, true)), fallen)
    )
    for (const g of [stump, half]) { g.visible = false; g.traverse((o) => { o.frustumCulled = false }) }
    // The sparks and dust of the cut at the waist, the smoke off the hot face, the dust where the upper part lands.
    const dx = Math.cos(c.dir), dy = Math.sin(c.dir)
    for (let j = 0; j < 4; j++) puffs.push({ slab: c.slab, puff: { x: c.x, y: c.y, z: c.waist, size: 34 + 10 * j, born: c.born, smoke: false, seed: (n * 7 + j) / 61, far: 40 + 22 * j, wx: Math.cos(c.dir + j * 1.57), wy: Math.sin(c.dir + j * 1.57) } })
    if (hot) for (let j = 0; j < 2; j++) puffs.push({ slab: c.slab, puff: { x: c.x, y: c.y, z: c.waist, size: 26 + 8 * j, born: c.born + 8 + 14 * j, smoke: true, seed: (n * 5 + j) / 37, far: 90 + 40 * j, wx: dx * 20, wy: dy * 20 } })
    const down = c.born + Math.round((c.slide + CUT.fall) * fps)
    for (let j = 0; j < 5; j++) puffs.push({ slab: c.slab, puff: { x: c.x + dx * (c.off + (c.long * j) / 4), y: c.y + dy * (c.off + (c.long * j) / 4), z: 0, size: 40 + 9 * (j % 3), born: down, smoke: false, seed: (n * 11 + j) / 53, far: 46 + 14 * (j % 2), wx: -dy * (j % 2 ? 1 : -1), wy: dx * (j % 2 ? 1 : -1) } })
    return { c, stump, half }
  })
  return {
    cuts, puffs,
    place: (groups) => {
      for (const b of bodies) groups[b.c.slab]!.add(b.stump, b.half)
      for (const s of sheets) { groups[s.g.slab]!.add(...s.stages, ...s.lying.map((l) => l.mesh)) }
    },
    pose: (frame) => {
      // Matte glass takes the room's light: it does not shine in the dark room.
      frosted.forEach((m, k) => m.color.copy(tones[k]!).multiplyScalar(0.3 + 0.7 * now.dim.value))
      for (const s of sheets) {
        s.stages[0]!.visible = frame >= s.g.shot && frame < s.g.blown
        s.stages[1]!.visible = frame >= s.g.blown
        for (const l of s.lying) {
          l.mesh.visible = frame >= s.g.shot
          if (!l.mesh.visible) continue
          l.mine.forEach((p, i) => {
            const age = (frame - p.born) / fps
            if (age < 0) { l.mesh.setMatrixAt(i, none); return }
            const fly = Math.min(1, age / GLASS.fly), out = 1 - (1 - fly) * (1 - fly), spin = (1 - fly) * (1 - fly)
            // A leaning piece comes to rest tipped up on one edge.
            e.set(spin * GLASS.spin * Math.sin(p.turn * 3) + p.lean * fly, spin * GLASS.spin * 0.8 * Math.cos(p.turn * 5), p.turn + spin * GLASS.spin * 0.6)
            q.setFromEuler(e)
            at3.set(s.g.x + (p.x - s.g.x) * out, s.g.y + p.from + (p.y - s.g.y - p.from) * out, 0.9 + Math.sin(p.lean) * p.size * p.wide * 0.5 * fly + (1 - fly) * ARENA.pane.high * 0.3 + Math.sin(Math.PI * fly) * p.high)
            l.mesh.setMatrixAt(i, m4.compose(at3, q, sc.set(p.size, p.size * p.wide, GLASS.deep)))
          })
          l.mesh.instanceMatrix.needsUpdate = true
        }
      }
      for (const b of bodies) {
        const on = frame >= b.c.born
        b.stump.visible = on
        b.half.visible = on
        if (!on) continue
        const at = halfAt(b.c, Math.min((frame - b.c.born) / fps, landed(b.c)))
        b.half.position.set(at.x, at.y, at.z)
        b.half.quaternion.setFromAxisAngle(axis.set(-Math.sin(b.c.dir), Math.cos(b.c.dir), 0), at.tip)
      }
    },
    dispose: () => { for (const m of made) m.dispose() }
  }
}
