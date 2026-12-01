import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { underlit } from '../../arena/lava/under'
import { roomLightNow } from '../../arena/roomlight'
import { hash01 } from '../../core/random'
import { studio } from '../../post/studio'
import { FLANK, bucklesAt, type Buckle } from '../film/blows-answer'
import { BODY } from '../film/top'
import { ARMOUR } from './armour'
import { underRail } from './draw'
import { UNDERLIT, rimlit } from './kit'
import { K } from './pose'

export const PLATING = {
  cols: [[0, 70, 170], [0, 46, 108, 170], [0, 60, 124, 170], [0, 85, 170]],
  gap: 4, lift: 0.4, thick: 3, bevel: 1, corner: 4,
  bolt: { r: 2.4, tall: 1.4, in: 7, sides: 6 },
  steel: 0x6a6f7a, plate: [0.42, 0.68], rough: 0.6, metal: 0.35, self: [0.08, 0.25],
  seam: [2.6, 0.75, 0.1], parts: 6, back: 0.2, patch: [0.55, 1], hot: [3.2, 1.5, 0.35],
  dent: { sides: 9, uneven: [0.62, 1], lip: 0.5, arc: 0.5, wall: 0.05, rays: [2, 3], long: [1.1, 2.4], wide: 0.075, jag: 1.1, proud: 0.5, room: 1.5 }
} as const

const H = ARMOUR.helm
const mix = (r: readonly number[], k: number): number => r[0]! + (r[1]! - r[0]!) * k
export interface Plate { row: number; ahead: number; x: [number, number]; long: number }
export const PLATES: Plate[] = PLATING.cols.flatMap((xs, row) => {
  const a = H.outline[row]!, b = H.outline[row + 1]!
  return xs.slice(1).map((x1, i) => ({ row, ahead: xs.length - 2 - i, x: [xs[i]!, x1] as [number, number], long: Math.hypot(b[0] - a[0], b[1] - a[1]) }))
})
export const rowOf = (z: number): number => {
  const up = z / K - BODY.risen
  for (let r = 0; r < PLATING.cols.length; r++) if (up < H.outline[r + 1]![1]) return r
  return PLATING.cols.length - 1
}
const shareOf = (b: Buckle, p: Plate, side: number): number => (FLANK.share[Math.abs(p.row - rowOf(b.z))] ?? 0) * (FLANK.col[p.ahead] ?? 0) * (0.6 + 0.8 * hash01(b.index, p.row * 8 + p.ahead + (side > 0 ? 0 : 40), 171))
export function plateAt(list: readonly Buckle[], p: Plate, side: number): { tilt: number; heat: number } {
  let load = 0, jolt = 0, heat = 0
  for (const b of list) {
    const s = shareOf(b, p, side)
    if (s <= 0) continue
    load += s * mix(FLANK.tilt, b.force)
    if (b.age < FLANK.jolt[1]) jolt += s * FLANK.jolt[0] * (1 - b.age / FLANK.jolt[1])
    heat = Math.max(heat, Math.min(1, s) * b.heat)
  }
  return { tilt: FLANK.most * (1 - Math.exp(-load / FLANK.soft)) + jolt, heat }
}
export function dentOn(b: Buckle, side: number): { plate: number; x: number; y: number; r: number } {
  const salt = side > 0 ? 0 : 5
  const h = hash01(b.index, 1 + salt, 172)
  const row = Math.max(0, Math.min(PLATING.cols.length - 1, rowOf(b.z) + (h < 0.5 ? 0 : h < 0.75 ? -1 : 1)))
  const ahead = hash01(b.index, 2 + salt, 172) < 0.65 ? 0 : 1
  const plate = PLATES.findIndex((p) => p.row === row && p.ahead === ahead)
  const p = PLATES[plate]!
  const r = mix(FLANK.r, b.force)
  const w = p.x[1] - p.x[0] - PLATING.gap, tall = p.long - PLATING.gap
  const mx = Math.min(r * PLATING.dent.room, w / 2), my = Math.min(r * PLATING.dent.room, tall / 2)
  return { plate, x: mx + (w - 2 * mx) * hash01(b.index, 3 + salt, 172), y: -tall / 2 + my + (tall - 2 * my) * hash01(b.index, 4 + salt, 172), r }
}

const leaf = (w: number, tall: number, tone: number): THREE.BufferGeometry => {
  const P = PLATING, c = P.corner, shape = new THREE.Shape()
  const ring = [[c, -tall / 2], [w - c, -tall / 2], [w, -tall / 2 + c], [w, tall / 2 - c], [w - c, tall / 2], [c, tall / 2], [0, tall / 2 - c], [0, -tall / 2 + c]]
  ring.forEach((q, i) => { if (i === 0) shape.moveTo(q[0]!, q[1]!); else shape.lineTo(q[0]!, q[1]!) })
  const parts: THREE.BufferGeometry[] = [new THREE.ExtrudeGeometry(shape, { depth: P.thick - 2 * P.bevel, bevelEnabled: true, bevelSize: P.bevel, bevelThickness: P.bevel, bevelSegments: 1, bevelOffset: -P.bevel }).translate(0, 0, P.bevel)]
  for (const x of [P.bolt.in, w - P.bolt.in]) for (const y of [-tall / 2 + P.bolt.in, tall / 2 - P.bolt.in]) parts.push(new THREE.CylinderGeometry(P.bolt.r, P.bolt.r, P.bolt.tall, P.bolt.sides).rotateX(Math.PI / 2).translate(x, y, P.thick + P.bolt.tall / 2).toNonIndexed())
  return mergeGeometries(parts.map((g, i) => {
    g.deleteAttribute('uv')
    const n = g.getAttribute('position').count, c = i === 0 ? tone : 1
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, () => c), 3))
    return g
  }), false)
}
const dented = (seed: number): { pit: THREE.BufferGeometry; hot: THREE.BufferGeometry } => {
  const D = PLATING.dent, turn = hash01(seed, 1, 173) * 6.283
  const at = (i: number): number => mix(D.uneven, hash01(seed, 10 + (i % D.sides), 173))
  const lit = (a: number): number => Math.pow(Math.max(0, Math.cos(a - turn)), D.arc)
  const pit: number[] = [], shade: number[] = [], pos: number[] = [], col: number[] = []
  const put = (to: number[], tint: number[], x: number, y: number, c: number): void => { to.push(x, y, 0); tint.push(c, c, c) }
  for (let i = 0; i < D.sides; i++) {
    const a0 = (i / D.sides) * 6.283, a1 = ((i + 1) / D.sides) * 6.283, r0 = at(i), r1 = at(i + 1), l0 = lit(a0), l1 = lit(a1)
    put(pit, shade, 0, 0, 0)
    put(pit, shade, Math.cos(a0) * r0, Math.sin(a0) * r0, D.wall * l0)
    put(pit, shade, Math.cos(a1) * r1, Math.sin(a1) * r1, D.wall * l1)
    if (l0 <= 0 && l1 <= 0) continue
    const q = [[a0, r0, l0], [a0, r0 * (1 + D.lip * l0), l0 * 0.5], [a1, r1 * (1 + D.lip * l1), l1 * 0.5], [a0, r0, l0], [a1, r1 * (1 + D.lip * l1), l1 * 0.5], [a1, r1, l1]]
    for (const v of q) put(pos, col, Math.cos(v[0]!) * v[1]!, Math.sin(v[0]!) * v[1]!, v[2]!)
  }
  const rays = Math.round(mix(D.rays, hash01(seed, 2, 173)))
  for (let r = 0; r < rays; r++) {
    let a = turn + (r - (rays - 1) / 2) * 0.9 + 0.5 * (hash01(seed, 20 + r, 173) - 0.5), x = Math.cos(a) * at(0), y = Math.sin(a) * at(0)
    const long = mix(D.long, hash01(seed, 30 + r, 173)), steps = 6
    let last: number[] | null = null
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, w = D.wide * (1 - t) * (0.6 + 0.8 * hash01(seed, 60 + r * 9 + i, 173)), c = 1 - 0.8 * t
      const now = [x - Math.sin(a) * w, y + Math.cos(a) * w, x + Math.sin(a) * w, y - Math.cos(a) * w, c]
      if (last) for (const v of [[last[0], last[1], last[4]], [last[2], last[3], last[4]], [now[0], now[1], c], [last[2], last[3], last[4]], [now[2], now[3], c], [now[0], now[1], c]]) put(pos, col, v[0]!, v[1]!, v[2]!)
      last = now
      a += D.jag * (hash01(seed, 40 + r * 9 + i, 173) - 0.5)
      x += (Math.cos(a) * long) / steps
      y += (Math.sin(a) * long) / steps
    }
  }
  const g0 = new THREE.BufferGeometry(), g1 = new THREE.BufferGeometry()
  g0.setAttribute('position', new THREE.Float32BufferAttribute(pit, 3))
  g0.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3))
  g1.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g1.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return { pit: g0, hot: g1 }
}
const bed = (w: number, tall: number, seed: number): THREE.BufferGeometry => {
  const P = PLATING, g = new THREE.PlaneGeometry(w, tall, P.parts, P.parts).translate(w / 2 - P.gap / 2, 0, 0)
  const at = g.getAttribute('position'), col: number[] = []
  for (let i = 0; i < at.count; i++) { const c = (P.back + (1 - P.back) * Math.pow(Math.max(0, at.getX(i) / w), 1.5)) * mix(P.patch, hash01(i, seed, 174)); col.push(c, c, c) }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}

const selfLight = { value: 0 }
const selfLit = <T extends THREE.MeshStandardMaterial>(mat: T): T => {
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer)
    shader.uniforms.uPlateSelf = selfLight
    shader.fragmentShader = 'uniform float uPlateSelf;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * uPlateSelf;')
  }
  mat.customProgramCacheKey = () => `${key.call(mat)}-plate-self`
  return mat
}

export function makePlating(halves: readonly { half: THREE.Group; side: number }[]): { pose(frame: number | null, dying: number): void } {
  const P = PLATING
  const steel = underRail(rimlit(underlit(selfLit(studio(new THREE.MeshStandardMaterial({ color: P.steel, roughness: P.rough, metalness: P.metal, vertexColors: true }))), UNDERLIT.reach, UNDERLIT.strength)))
  const pitMat = underRail(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }))
  const all = bucklesAt(Infinity)
  const sides = halves.map(({ half, side }) => {
    const root = new THREE.Group()
    root.visible = false
    half.add(root)
    const plates = PLATES.map((p) => {
      const a = H.outline[p.row]!, b = H.outline[p.row + 1]!
      const ty = (side * (b[0] - a[0])) / p.long, tz = (b[1] - a[1]) / p.long
      const ny = side * tz, nz = -side * ty
      const w = p.x[1] - p.x[0] - P.gap, tall = p.long - P.gap
      const hold = new THREE.Group()
      hold.matrix.makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -side * ty, -side * tz), new THREE.Vector3(0, ny, nz))
      hold.matrix.setPosition(p.x[0] + P.gap / 2, side * (a[0] - H.hinge[0]) + ty * p.long * 0.5 + ny * (H.bevel + P.lift), a[1] - H.hinge[1] + tz * p.long * 0.5 + nz * (H.bevel + P.lift))
      hold.matrix.decompose(hold.position, hold.quaternion, hold.scale)
      const seamMat = underRail(new THREE.MeshBasicMaterial({ color: 0x000000, vertexColors: true, toneMapped: false }))
      const seam = new THREE.Mesh(bed(w + P.gap, tall + P.gap - 1, p.row * 8 + p.ahead + (side > 0 ? 0 : 40)), seamMat)
      const swing = new THREE.Group()
      swing.add(new THREE.Mesh(leaf(w, tall, mix(P.plate, hash01(p.row * 8 + p.ahead, side > 0 ? 3 : 4, 175))), steel))
      hold.add(seam, swing)
      root.add(hold)
      return { p, swing, seamMat, way: hash01(p.row * 8 + p.ahead, side > 0 ? 1 : 2, 175) < 0.5 ? -1 : 1 }
    })
    const dents = all.map((b) => {
      const d = dentOn(b, side), geo = dented(b.index * 2 + (side > 0 ? 0 : 1))
      const hotMat = underRail(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }))
      const g = new THREE.Group()
      g.add(new THREE.Mesh(geo.pit, pitMat), new THREE.Mesh(geo.hot, hotMat))
      g.children[1]!.position.z = 0.2
      g.position.set(d.x, d.y, P.thick + P.dent.proud)
      g.scale.setScalar(d.r)
      g.visible = false
      g.userData.dent = b.index
      plates[d.plate]!.swing.add(g)
      return { index: b.index, g, hotMat }
    })
    return { root, plates, dents, side }
  })
  const pose = (frame: number | null, dying: number): void => {
    selfLight.value = mix(P.self, roomLightNow())
    for (const s of sides) {
      s.root.visible = frame !== null
      if (frame === null) continue
      const list = bucklesAt(frame)
      for (const q of s.plates) {
        const now = plateAt(list, q.p, s.side)
        q.swing.rotation.set(0, -now.tilt, q.way * now.tilt * FLANK.skew)
        const h = now.heat * dying
        q.seamMat.color.setRGB(P.seam[0] * h, P.seam[1] * h * h, P.seam[2] * h * h * h)
      }
      for (const d of s.dents) {
        const b = list.find((x) => x.index === d.index)
        d.g.visible = !!b
        if (!b) continue
        const h = b.heat * dying
        d.hotMat.color.setRGB(P.hot[0] * h, P.hot[1] * h * h, P.hot[2] * h * h * h)
      }
    }
  }
  return { pose }
}
