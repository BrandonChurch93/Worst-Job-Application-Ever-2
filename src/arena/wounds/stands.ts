// The film's broken pillars as bodies: the stump that stays, cut at the waist with a hot face, and the upper part that slides off it, falls and lies where it fell.
// Film only. The old stump, lying column and rubble of src/arena/wreck.ts do not draw for the list's breaks while these do (setOldStands).
import * as THREE from 'three'
import { ARENA } from '../layout'
import type { Kit } from '../props'
import { CUT, faceAt, halfAt, landed, pillarCuts, type PillarCut } from './cuts'
import { fps } from './plan'
import { faceStuff, type Puff } from './stuff'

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

export interface Stands { cuts: PillarCut[]; puffs: { slab: number; puff: Puff }[]; place(groups: readonly THREE.Group[]): void; pose(frame: number): void; dispose(): void }

export function makeStands(kit: Kit): Stands {
  const P = ARENA.pillar
  const made: (THREE.BufferGeometry | THREE.Material)[] = []
  const keep = <T extends THREE.BufferGeometry | THREE.Material>(x: T): T => { made.push(x); return x }
  const cuts = pillarCuts()
  const puffs: { slab: number; puff: Puff }[] = []
  const axis = new THREE.Vector3()
  const bodies = cuts.map((c, n) => {
    const top = (u: number, v: number): number => faceAt(c, u, v)
    const hot = c.how === 'cut'
    const faceStuffOf = hot ? keep(faceStuff(c.born, CUT.cool, CUT.kept)) : kit.broken
    const stump = new THREE.Group()
    stump.position.set(c.x, c.y, 0)
    stump.add(new THREE.Mesh(keep(walls(P.side, () => 0, top)), kit.standing), new THREE.Mesh(keep(face(P.side, top, hot ? 9 : 0, true)), faceStuffOf))
    const half = new THREE.Group()
    half.add(
      new THREE.Mesh(keep(walls(P.side, (u, v) => top(u, v) - c.waist, () => c.long)), kit.fallen),
      new THREE.Mesh(keep(face(P.side, (u, v) => top(u, v) - c.waist, hot ? -9 : 0, false)), faceStuffOf),
      new THREE.Mesh(keep(face(P.side, () => c.long, 0, true)), kit.fallen)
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
    place: (groups) => { for (const b of bodies) groups[b.c.slab]!.add(b.stump, b.half) },
    pose: (frame) => {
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
