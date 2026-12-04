import * as THREE from 'three'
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
  gap: 4, lift: 0.4, thick: 3, bevel: 1, corner: 4, cell: 3.6,
  bolt: { r: 2.4, tall: 1.4, in: 7, sides: 6, cock: 0.7, out: 1.1, every: 4 },
  steel: 0x6a6f7a, plate: [0.42, 0.68], skirt: 0.8, rough: 0.6, metal: 0.35, self: [0.08, 0.25],
  seam: [2.6, 0.75, 0.1], dim: 0.012, parts: 6, back: 0.2, patch: [0.55, 1],
  hot: [1.5, 0.55, 0.1], flash: [1, 0.6, 0.25], glow: { fold: 1, bowl: 0.22 },
  dent: { r: [24, 36], most: 40, tall: 1.15, deep: [1.3, 2.6], more: 0.3, grow: 1.04, join: 1.2, edge: 0.6, keep: [0.2, 0.8], crease: [0.7, 0.2, 3], ridge: [0.55, 0.24], shade: 3, dark: 0.45, tone: [0.3, 1.9], near: 1.5 }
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
export interface Dent { plate: number; x: number; y: number; r: number; deep: number; turn: number; blows: number[] }
export function dentsOn(list: readonly Buckle[], side: number): Dent[] {
  const D = PLATING.dent, out: Dent[] = []
  for (const b of list) {
    const row = rowOf(b.z), plate = PLATES.findIndex((p) => p.row === row && p.ahead === 0), p = PLATES[plate]!
    const w = p.x[1] - p.x[0] - PLATING.gap, tall = p.long - PLATING.gap
    const a = H.outline[row]!, c = H.outline[row + 1]!
    const up = Math.max(D.keep[0], Math.min(D.keep[1], (b.z / K - BODY.risen - a[1]) / (c[1] - a[1])))
    const r = mix(D.r, b.force), x = w - r * D.edge, y = -side * (up - 0.5) * tall
    const old = out.find((d) => d.plate === plate && Math.hypot(d.x - x, d.y - y) < D.join * d.r)
    if (old) {
      old.deep = Math.min(D.deep[1], old.deep + D.more * mix(D.deep, b.force))
      old.r = Math.min(D.most, old.r * D.grow)
      old.blows.push(b.index)
    } else out.push({ plate, x, y, r, deep: mix(D.deep, b.force * 0.5), turn: (hash01(b.index, side > 0 ? 1 : 2, 172) - 0.5) * 1.6, blows: [b.index] })
  }
  return out
}
const form = (d: Dent, x: number, y: number): { bowl: number; fold: number; lip: number } | null => {
  const D = PLATING.dent
  const qx = (x - d.x) / d.r, qy = (y - d.y) / (d.r * D.tall), r = Math.hypot(qx, qy)
  if (r > 1.8) return null
  const bowl = r < 1 ? (1 - r * r) * (1 - r * r) : 0
  let fold = 0
  const folds = Math.min(D.crease[2], 1 + Math.floor(d.blows.length / 3))
  for (let n = 0; n < folds; n++) {
    const t = d.turn + n * 1.1 * (n % 2 ? 1 : -1), c = Math.cos(t), s = Math.sin(t)
    const across = -qx * s + qy * c, along = qx * c + qy * s
    fold = Math.max(fold, Math.max(0, 1 - Math.abs(across) / D.crease[1]) * Math.max(0, 1 - along * along))
  }
  return { bowl, fold: fold * (0.35 + 0.65 * bowl), lip: Math.exp(-Math.pow((r - 1.05) / D.ridge[1], 2)) * (0.5 + 0.5 * Math.cos(Math.atan2(qy, qx) - d.turn - 1.6)) }
}
const sunk = (ds: readonly Dent[], x: number, y: number): number => {
  const D = PLATING.dent
  let h = 0
  for (const d of ds) { const f = form(d, x, y); if (f) h += d.deep * (-f.bowl - D.crease[0] * f.fold + D.ridge[0] * f.lip) }
  return Math.max(-(PLATING.thick - PLATING.lift), h)
}

interface Leaf { geo: THREE.BufferGeometry; top: { x: number; y: number; z: number }[]; bolts: { x: number; y: number; from: number; own: Float32Array }[]; tone: number }
const leaf = (w: number, tall: number, tone: number): Leaf => {
  const P = PLATING
  const cut = (long: number, from: number): number[] => { const n = Math.max(2, Math.round((long - 2 * P.bevel) / P.cell)); return [from, ...Array.from({ length: n + 1 }, (_, i) => from + P.bevel + ((long - 2 * P.bevel) * i) / n), from + long] }
  const xs = cut(w, 0), ys = cut(tall, -tall / 2), nx = xs.length, ny = ys.length
  const pos: number[] = [], col: number[] = [], index: number[] = [], top: Leaf['top'] = []
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const rim = i === 0 || j === 0 || i === nx - 1 || j === ny - 1, nook = (i === 0 || i === nx - 1) && (j === 0 || j === ny - 1)
    const x = xs[i]! + (nook ? (i === 0 ? 1 : -1) * P.corner * 0.5 : 0), y = ys[j]! + (nook ? (j === 0 ? 1 : -1) * P.corner * 0.5 : 0)
    top.push({ x, y, z: P.thick - (rim ? P.bevel : 0) })
    pos.push(x, y, 0)
    col.push(tone, tone, tone)
  }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; index.push(a, a + 1, a + nx + 1, a, a + nx + 1, a + nx) }
  const ring = [...Array.from({ length: nx }, (_, i) => i), ...Array.from({ length: ny - 2 }, (_, j) => (j + 1) * nx + nx - 1), ...Array.from({ length: nx }, (_, i) => (ny - 1) * nx + nx - 1 - i), ...Array.from({ length: ny - 2 }, (_, j) => (ny - 2 - j) * nx)]
  const wall = pos.length / 3
  ring.forEach((k) => { const t = top[k]!; for (const z of [P.thick - P.bevel, 0]) { pos.push(t.x, t.y, z); col.push(tone * P.skirt, tone * P.skirt, tone * P.skirt) } })
  ring.forEach((_, n) => { const a = wall + n * 2, b = wall + ((n + 1) % ring.length) * 2; index.push(a, a + 1, b + 1, a, b + 1, b) })
  const bolts: Leaf['bolts'] = []
  for (const x of [P.bolt.in, w - P.bolt.in]) for (const y of [-tall / 2 + P.bolt.in, tall / 2 - P.bolt.in]) {
    const g = new THREE.CylinderGeometry(P.bolt.r, P.bolt.r, P.bolt.tall, P.bolt.sides).rotateX(Math.PI / 2).translate(0, 0, P.bolt.tall / 2)
    const from = pos.length / 3, own = Float32Array.from(g.getAttribute('position').array)
    for (let i = 0; i < own.length; i += 3) { pos.push(x + own[i]!, y + own[i + 1]!, P.thick + own[i + 2]!); col.push(1, 1, 1) }
    for (const i of Array.from(g.index!.array)) index.push(from + i)
    bolts.push({ x, y, from, own })
    g.dispose()
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  geo.setAttribute('heat', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3))
  geo.setIndex(index)
  return { geo, top, bolts, tone }
}
const press = (l: Leaf, ds: readonly Dent[], side: number): number => {
  const P = PLATING, D = P.dent, at = l.geo.getAttribute('position') as THREE.BufferAttribute, col = l.geo.getAttribute('color') as THREE.BufferAttribute
  l.top.forEach((t, i) => {
    const h = sunk(ds, t.x, t.y)
    at.setZ(i, t.z + h)
    const lean = ds.length === 0 ? 0 : side * (sunk(ds, t.x, t.y + D.near) - sunk(ds, t.x, t.y - D.near)) / (2 * D.near) + 0.35 * (sunk(ds, t.x + D.near, t.y) - sunk(ds, t.x - D.near, t.y)) / (2 * D.near)
    const c = l.tone * Math.max(D.tone[0], Math.min(D.tone[1], 1 + D.shade * lean - D.dark * Math.min(1, Math.max(0, -h) / D.deep[1])))
    col.setXYZ(i, c, c, c)
  })
  let sprung = 0
  l.bolts.forEach((b, n) => {
    const d = ds.find((x) => Math.hypot(x.x - b.x, x.y - b.y) < x.r * 1.45 && x.blows.length > n % 2 * P.bolt.every)
    const h = sunk(ds, b.x, b.y), tip = d ? P.bolt.cock : 0, way = d ? Math.atan2(b.y - d.y, b.x - d.x) : 0
    const c = Math.cos(tip), s = Math.sin(tip), cw = Math.cos(way), sw = Math.sin(way)
    for (let i = 0; i < b.own.length; i += 3) {
      const x = b.own[i]!, y = b.own[i + 1]!, z = b.own[i + 2]!
      const along = x * cw + y * sw, side2 = -x * sw + y * cw
      const a2 = along * c + z * s, z2 = -along * s + z * c
      at.setXYZ(b.from + i / 3, b.x + a2 * cw - side2 * sw, b.y + a2 * sw + side2 * cw, P.thick + h + z2 + (d ? P.bolt.out : 0))
    }
    if (d) sprung++
  })
  at.needsUpdate = true
  col.needsUpdate = true
  l.geo.computeVertexNormals()
  return sprung
}
const warm = (l: Leaf, d: Dent | null, k: number): void => {
  const P = PLATING, heat = l.geo.getAttribute('heat') as THREE.BufferAttribute
  l.top.forEach((t, i) => {
    const f = d && k > 0 ? form(d, t.x, t.y) : null
    const v = f ? Math.min(1, k * (P.glow.fold * f.fold + P.glow.bowl * f.bowl)) : 0
    heat.setXYZ(i, P.hot[0] * v, P.hot[1] * v * v, P.hot[2] * v * v * v)
  })
  heat.needsUpdate = true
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
    shader.vertexShader = 'attribute vec3 heat;\nvarying vec3 vHeat;\n' + shader.vertexShader.replace('void main() {', 'void main() {\n\tvHeat = heat;')
    shader.fragmentShader = 'uniform float uPlateSelf;\nvarying vec3 vHeat;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * uPlateSelf + vHeat;')
  }
  mat.customProgramCacheKey = () => `${key.call(mat)}-plate-self`
  return mat
}

export function makePlating(halves: readonly { half: THREE.Group; side: number }[]): { pose(frame: number | null, dying: number): void } {
  const P = PLATING
  const steel = underRail(rimlit(underlit(selfLit(studio(new THREE.MeshStandardMaterial({ color: P.steel, roughness: P.rough, metalness: P.metal, vertexColors: true }))), UNDERLIT.reach, UNDERLIT.strength)))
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
      const sheet = leaf(w, tall, mix(P.plate, hash01(p.row * 8 + p.ahead, side > 0 ? 3 : 4, 175)))
      press(sheet, [], side)
      swing.add(new THREE.Mesh(sheet.geo, steel))
      hold.add(seam, swing)
      root.add(hold)
      return { p, swing, seamMat, sheet, had: '', hot: false, way: hash01(p.row * 8 + p.ahead, side > 0 ? 1 : 2, 175) < 0.5 ? -1 : 1 }
    })
    return { root, plates, side }
  })
  const pose = (frame: number | null, dying: number): void => {
    selfLight.value = mix(P.self, roomLightNow())
    for (const s of sides) {
      s.root.visible = frame !== null
      if (frame === null) continue
      const list = bucklesAt(frame), dents = dentsOn(list, s.side)
      s.plates.forEach((q, n) => {
        const now = plateAt(list, q.p, s.side)
        q.swing.rotation.set(0, -now.tilt, q.way * now.tilt * FLANK.skew)
        const h = (P.dim + (1 - P.dim) * now.heat) * dying
        q.seamMat.color.setRGB(P.seam[0] * h, P.seam[1] * h * h, P.seam[2] * h * h * h)
        const mine = dents.filter((d) => d.plate === n), key = mine.map((d) => d.blows.length).join()
        if (key !== q.had) { press(q.sheet, mine, s.side); q.had = key }
        q.swing.userData.dents = mine.length
        let fresh: Dent | null = null, age = Infinity
        for (const d of mine) for (const i of d.blows) { const b = list.find((x) => x.index === i); if (b && b.age < age) { age = b.age; fresh = d } }
        const k = (P.flash[age] ?? 0) * dying
        if (k > 0 || q.hot) { warm(q.sheet, fresh, k); q.hot = k > 0 }
        q.swing.userData.hot = k > 0 ? 1 : 0
      })
    }
  }
  return { pose }
}
