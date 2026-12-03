import * as THREE from 'three'
import { config } from '../../../config'
import { studio } from '../../../post/studio'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { grainNormalMap } from '../../../shell/materials'
import { roundedRect } from '../../../shell/solids'
import { CAP, capGeometry, kit } from './keyboard-kit'

const srgb = (hex: number) => new THREE.Color().setHex(hex, THREE.SRGBColorSpace)
const q = (v: number): number => Math.round(v * 4) / 4

let redMade: THREE.MeshPhysicalMaterial | null = null
let underMade: THREE.MeshPhysicalMaterial | null = null

// Red is kept for things that hurt. This is the slabs' own red, its numbers are in the notes for whoever needs the same.
export function red(): THREE.MeshPhysicalMaterial {
  if (!redMade) {
    const grain = grainNormalMap(256, config.seed + 71, 1.6)
    grain.repeat.set(1 / 90, 1 / 90)
    redMade = studio(
      new THREE.MeshPhysicalMaterial({
        color: srgb(0xa00d0b),
        roughness: 0.46,
        metalness: 0,
        specularIntensity: 0.4,
        clearcoat: 1,
        clearcoatRoughness: 0.09,
        clearcoatNormalMap: grain,
        clearcoatNormalScale: new THREE.Vector2(0.035, 0.035),
        envMapIntensity: 1.05
      })
    )
  }
  return redMade
}

function under(): THREE.MeshPhysicalMaterial {
  underMade ??= studio(new THREE.MeshPhysicalMaterial({ color: srgb(0x4a0f0c), roughness: 0.7, metalness: 0, envMapIntensity: 0.3 }))
  return underMade
}

interface Ring { inset: number; z: number }

// A closed plate: a foot chamfer that leaves a dark line at the contact, a wall, a broad soft shoulder,
// and a face that crowns by a hair so the studio's box of light slides across it.
function plate(w: number, h: number, r: number, depth: number, bevel: number, foot: number, crown: number): { body: THREE.BufferGeometry; base: THREE.BufferGeometry } {
  const rings: Ring[] = [{ inset: foot, z: 0 }, { inset: 0, z: foot }, { inset: 0, z: depth - bevel }]
  const steps = 12
  const top = depth - crown
  for (let i = 1; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2)
    rings.push({ inset: bevel * (1 - Math.pow(Math.cos(a), 0.85)), z: top - bevel + bevel * Math.pow(Math.sin(a), 0.85) })
  }
  const half = Math.min(w, h) / 2
  for (const f of [0.12, 0.3, 0.55, 0.8, 0.95]) rings.push({ inset: bevel + f * (half - bevel), z: top + crown * (1 - (1 - f) * (1 - f)) })
  const per = 10
  const n = (per + 1) * 4
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (const ring of rings) {
    const o = roundedRect(w - 2 * ring.inset, h - 2 * ring.inset, Math.max(0.4, r - ring.inset), per)
    for (let i = 0; i < n; i++) {
      pos.push(o.x[i]!, o.y[i]!, ring.z)
      uv.push(o.x[i]!, o.y[i]!)
    }
  }
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      idx.push(k * n + i, k * n + j, (k + 1) * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i)
    }
  }
  const last = (rings.length - 1) * n
  const centre = pos.length / 3
  pos.push(0, 0, depth)
  uv.push(0, 0)
  for (let i = 0; i < n; i++) idx.push(centre, last + i, last + ((i + 1) % n))
  const body = new THREE.BufferGeometry()
  body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  body.setIndex(idx)
  body.computeVertexNormals()
  const outer = roundedRect(w - 2 * foot, h - 2 * foot, Math.max(0.4, r - foot), per)
  const shape = new THREE.Shape()
  for (let i = 0; i < n; i++) {
    if (i === 0) shape.moveTo(outer.x[i]!, outer.y[i]!)
    else shape.lineTo(outer.x[i]!, outer.y[i]!)
  }
  shape.closePath()
  const base = new THREE.ShapeGeometry(shape)
  base.rotateX(Math.PI)
  return { body, base }
}

const cache = new Map<string, { body: THREE.BufferGeometry; base: THREE.BufferGeometry }>()

export function slabGeometry(w: number, h: number, r: number, depth: number): { body: THREE.BufferGeometry; base: THREE.BufferGeometry } {
  const key = `${q(w)}:${q(h)}:${q(r)}:${q(depth)}`
  let g = cache.get(key)
  if (!g) {
    const bevel = Math.min(depth * 0.42, Math.min(w, h) * 0.16)
    g = plate(w, h, Math.max(r, bevel + 2), depth, bevel, Math.min(1.2, depth * 0.08), Math.min(0.6, depth * 0.04))
    cache.set(key, g)
  }
  return g
}

// A block by its size: the boss throws the same slab.
export function makeSlab(w: number, h: number, r: number, depth: number): THREE.Group {
  const g = slabGeometry(w, h, r, depth)
  const group = new THREE.Group()
  const body = new THREE.Mesh(g.body, red())
  body.castShadow = true
  body.frustumCulled = false
  body.receiveShadow = true
  const base = new THREE.Mesh(g.base, under())
  base.castShadow = true
  base.frustumCulled = false
  group.add(body, base)
  return group
}

const kindOf = (id: string): 'shadow' | 'bit' | 'crack' | 'crater' | 'wedge' | 'plate' | 'slab' => (id.startsWith('slab-plate') ? 'plate' : id.startsWith('slab-wedge') ? 'wedge' : id.startsWith('slab-shadow') ? 'shadow' : id.startsWith('slab-bit') ? 'bit' : id.startsWith('slab-crack') ? 'crack' : id.startsWith('slab-crater') ? 'crater' : 'slab')

let softMade: THREE.DataTexture | null = null
// The shadow of a block that is still above the screen: dark in the middle and soft at its edge.
function soft(): THREE.DataTexture {
  if (softMade) return softMade
  const n = 64
  const data = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = Math.abs((x + 0.5) / n - 0.5) * 2
      const v = Math.abs((y + 0.5) / n - 0.5) * 2
      const edge = Math.max(0, 1 - Math.max((u - 0.72) / 0.28, 0)) * Math.max(0, 1 - Math.max((v - 0.5) / 0.5, 0))
      data.set([0, 0, 0, Math.round(255 * edge * edge * (3 - 2 * edge))], (y * n + x) * 4)
    }
  }
  softMade = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType)
  softMade.magFilter = THREE.LinearFilter
  softMade.minFilter = THREE.LinearFilter
  softMade.needsUpdate = true
  return softMade
}

let emberMade: THREE.DataTexture | null = null
// The glow in a well torn open: along its torn edges.
function ember(): THREE.DataTexture {
  if (emberMade) return emberMade
  const n = 64
  const data = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = Math.abs((x + 0.5) / n - 0.5) * 2
      const v = Math.abs((y + 0.5) / n - 0.5) * 2
      // (no ball of light in the middle: the torn edges glow, unevenly round the hole, and the floor of it only faintly)
      const far = Math.max(u, v)
      const round = Math.atan2((y + 0.5) / n - 0.5, (x + 0.5) / n - 0.5)
      const e = Math.min(1, (Math.exp(-(((far - 0.74) / 0.15) ** 2)) * (0.62 + 0.38 * Math.sin(round * 3 + 1.1)) + 0.12 * (1 - far)) * (far < 1 ? 1 : 0))
      data.set([255, 255, 255, Math.round(255 * e)], (y * n + x) * 4)
    }
  }
  emberMade = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType)
  emberMade.magFilter = THREE.LinearFilter
  emberMade.minFilter = THREE.LinearFilter
  emberMade.needsUpdate = true
  return emberMade
}

let softDeckMade: THREE.DataTexture | null = null
// The shadow under the film's keyboard while it stands over the page: dark under it and gone a short way out from its edge.
function softDeck(): THREE.DataTexture {
  if (softDeckMade) return softDeckMade
  const w = 256
  const h = 64
  const data = new Uint8Array(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = Math.abs((x + 0.5) / w - 0.5) * 2
      const v = Math.abs((y + 0.5) / h - 0.5) * 2
      const edge = Math.max(0, 1 - Math.max((u - 0.9) / 0.1, 0)) * Math.max(0, 1 - Math.max((v - 0.7) / 0.3, 0))
      data.set([0, 0, 0, Math.round(255 * edge * edge * (3 - 2 * edge))], (y * w + x) * 4)
    }
  }
  softDeckMade = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType)
  softDeckMade.magFilter = THREE.LinearFilter
  softDeckMade.minFilter = THREE.LinearFilter
  softDeckMade.needsUpdate = true
  return softDeckMade
}

function flat(w: number, h: number, material: THREE.Material, order: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material)
  m.renderOrder = order
  m.frustumCulled = false
  return m
}

// A wedge of the page between two cracks, lifted at its far side (the film's one-field step 1): the page is not redrawn, it is lit and shaded: a pale veil where the wedge is tipped to the light, and its shade on the page beyond its far side. Its point is at the left of its box, its far side at the right.
let wedgeMade: { shape: THREE.BufferGeometry; strip: THREE.PlaneGeometry; fade: THREE.BufferGeometry; veil: THREE.MeshBasicMaterial; shade: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; lip: THREE.MeshBasicMaterial } | null = null

function makeWedge(): THREE.Group {
  if (!wedgeMade) {
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, -0.5, 0, 0.5, 0.5, 0], 3))
    shape.setIndex([0, 1, 2])
    // A shade is darkest under the broken edge and runs out to nothing: no strip with a hard far side
    const fade = new THREE.BufferGeometry()
    fade.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0, 0.5, 0, 0.5, 0.5, 0], 3))
    fade.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 0.45, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0.45, 1, 1, 1, 0], 4))
    fade.setIndex([0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4])
    wedgeMade = {
      shape,
      fade,
      strip: new THREE.PlaneGeometry(1, 1),
      veil: new THREE.MeshBasicMaterial({ color: srgb(0xffffff), transparent: true, depthWrite: false, opacity: 0.27, toneMapped: false, side: THREE.DoubleSide }),
      shade: new THREE.MeshBasicMaterial({ color: srgb(0x1a1512), vertexColors: true, transparent: true, depthWrite: false, opacity: 0.7, side: THREE.DoubleSide }),
      soft: new THREE.MeshBasicMaterial({ color: srgb(0x1a1512), vertexColors: true, transparent: true, depthWrite: false, opacity: 0.26, side: THREE.DoubleSide }),
      lip: new THREE.MeshBasicMaterial({ color: srgb(0xfffdf6), transparent: true, depthWrite: false, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide })
    }
  }
  const root = new THREE.Group()
  // Its face is the page tipped to the light; its broken far side has a bright edge, and beyond it lies its shade: a dark line close under the edge and a softer one past it
  const veil = new THREE.Mesh(wedgeMade.shape, wedgeMade.veil)
  const soft = new THREE.Mesh(wedgeMade.fade, wedgeMade.soft)
  const shade = new THREE.Mesh(wedgeMade.fade, wedgeMade.shade)
  const lip = new THREE.Mesh(wedgeMade.strip, wedgeMade.lip)
  ;[soft, shade, veil, lip].forEach((m, i) => {
    m.frustumCulled = false
    m.renderOrder = 2 + i
  })
  root.add(soft, shade, veil, lip)
  root.userData.shade = shade
  root.userData.soft = soft
  root.userData.veil = veil
  root.userData.lip = lip
  return root
}

// A plate of the page that the slab broke loose (the film's one-field step 1): the page is not redrawn, it is lit and shaded. `v` is the px it stands over the page now (under 0: sunk), the px it comes to, which of its sides lie on the deck's rim (bit k for the side from corner k), and its corners in px from its middle.
// A lifted plate is a little paler than the page; each of its sides shows a wall as many px wide as the plate is lifted (within `wall`): pale on the sides toward the light (upper left), dark on the sides away from it, and beyond the dark wall a soft shade is thrown on the page. A sunk plate is a little darker; the page's wall is dark along its sides toward the light and throws its shade into the plate, and its far walls are pale.
const PLATE = { light: [-0.9, -0.436] as [number, number], tilt: 0.45, up: 0.34, down: 0.22, lip: 2.6, wall: [4, 8] as [number, number], soft: 0.7, lipOpacity: 0.9, shade: 4.6, least: 20, most: 40, chipLeast: 3, shadeOpacity: 0.8, edge: 0.12, chip: 0.92, chipTone: 0xe6e3dc, small: 30 }
interface PlateData { geometries: THREE.BufferGeometry[]; veil: THREE.MeshBasicMaterial; lip: THREE.MeshBasicMaterial; shade: THREE.MeshBasicMaterial; full: number; face: number }

function makePlate(s: Shape): THREE.Group {
  const v = s.v ?? []
  const full = v[1] ?? 0
  const mask = v[2] ?? 0
  const pts: [number, number][] = []
  for (let i = 3; i + 1 < v.length; i += 2) pts.push([v[i]!, -v[i + 1]!])
  const chip = Math.max(s.w, s.h) < PLATE.small
  const n = pts.length
  const mx = pts.reduce((sum, p) => sum + p[0], 0) / n
  const my = pts.reduce((sum, p) => sum + p[1], 0) / n
  const face = new THREE.BufferGeometry()
  face.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(([x, y]) => [x, y, 0]), 3))
  // A plate is tilted, not flat: its tone is full at its side toward the light and `tilt` of that at its far side
  const toLight = pts.map(([x, y]) => x * PLATE.light[0] - y * PLATE.light[1])
  const nearest = Math.max(...toLight)
  const farthest = Math.min(...toLight)
  face.setAttribute('color', new THREE.Float32BufferAttribute(toLight.flatMap((q) => [1, 1, 1, chip ? 1 : PLATE.tilt + (1 - PLATE.tilt) * ((q - farthest) / (nearest - farthest || 1))]), 4))
  face.setIndex(THREE.ShapeUtils.triangulateShape(pts.map(([x, y]) => new THREE.Vector2(x, y)), []).flat())
  const lipAt: number[] = []
  const lipTone: number[] = []
  const lipIndex: number[] = []
  const shadeAt: number[] = []
  const shadeTone: number[] = []
  const shadeIndex: number[] = []
  const quad = (at: number[], tone: number[], index: number[], a: [number, number], b: [number, number], dx: number, dy: number, from: number, to: number): void => {
    const o = at.length / 3
    at.push(a[0], a[1], 0, b[0], b[1], 0, b[0] + dx, b[1] + dy, 0, a[0] + dx, a[1] + dy, 0)
    tone.push(1, 1, 1, from, 1, 1, 1, from, 1, 1, 1, to, 1, 1, 1, to)
    index.push(o, o + 1, o + 2, o, o + 2, o + 3)
  }
  // The light's way in the plate's own space, where up the page is up
  const lx = PLATE.light[0]
  const ly = -PLATE.light[1]
  const reach = chip ? Math.max(PLATE.chipLeast, Math.abs(full) * PLATE.shade) : Math.min(PLATE.most, Math.max(PLATE.least, Math.abs(full) * PLATE.shade))
  const wall = chip ? 0 : Math.min(PLATE.wall[1], Math.max(PLATE.wall[0], Math.abs(full)))
  let last: { at: [number, number]; dx: number; dy: number; k: number } | null = null
  let first: { dx: number; dy: number; k: number } | null = null
  for (let i = 0; i < n; i++) {
    const a = pts[i]!
    const b = pts[(i + 1) % n]!
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    let nx = (b[1] - a[1]) / long
    let ny = -(b[0] - a[0]) / long
    if (nx * ((a[0] + b[0]) / 2 - mx) + ny * ((a[1] + b[1]) / 2 - my) < 0) {
      nx = -nx
      ny = -ny
    }
    const k = (nx * lx + ny * ly) * Math.sign(full)
    const rim = Math.floor(mask / 2 ** i) % 2 === 1
    let shaded: { dx: number; dy: number; k: number } | null = null
    if (!rim && k > PLATE.edge) quad(lipAt, lipTone, lipIndex, a, b, -nx * (wall || PLATE.lip), -ny * (wall || PLATE.lip), Math.min(1, k * 1.5), Math.min(1, k * 1.5))
    else if (!rim && k < -PLATE.edge) {
      const out = full > 0 ? 1 : -1
      const wide = reach * Math.min(1, -k * 1.4)
      const dark = Math.min(1, -k * 1.5)
      // The wall in shade, then the soft shade it throws
      const wx = nx * out * wall
      const wy = ny * out * wall
      if (wall > 0) quad(shadeAt, shadeTone, shadeIndex, a, b, wx, wy, 1, 1)
      quad(shadeAt, shadeTone, shadeIndex, [a[0] + wx, a[1] + wy], [b[0] + wx, b[1] + wy], nx * out * wide, ny * out * wide, dark * (wall > 0 ? PLATE.soft : 1), 0)
      shaded = { dx: nx * out * (wide + wall), dy: ny * out * (wide + wall), k: dark * (wall > 0 ? PLATE.soft : 1) }
      // Where two shaded sides of a lifted plate meet, the shade goes round the corner
      if (last && full > 0) {
        const o = shadeAt.length / 3
        shadeAt.push(a[0], a[1], 0, a[0] + last.dx, a[1] + last.dy, 0, a[0] + shaded.dx, a[1] + shaded.dy, 0)
        shadeTone.push(1, 1, 1, Math.min(dark, last.k), 1, 1, 1, 0, 1, 1, 1, 0)
        shadeIndex.push(o, o + 1, o + 2)
      }
      if (i === 0) first = shaded
    }
    last = shaded ? { at: b, ...shaded } : null
  }
  if (last && first && full > 0) {
    const a = pts[0]!
    const o = shadeAt.length / 3
    shadeAt.push(a[0], a[1], 0, a[0] + last.dx, a[1] + last.dy, 0, a[0] + first.dx, a[1] + first.dy, 0)
    shadeTone.push(1, 1, 1, Math.min(first.k, last.k), 1, 1, 1, 0, 1, 1, 1, 0)
    shadeIndex.push(o, o + 1, o + 2)
  }
  const strip = (at: number[], tone: number[], index: number[]): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(tone, 4))
    g.setIndex(index)
    return g
  }
  const lips = strip(lipAt, lipTone, lipIndex)
  const shades = strip(shadeAt, shadeTone, shadeIndex)
  const data: PlateData = {
    geometries: [face, lips, shades],
    veil: new THREE.MeshBasicMaterial({ color: chip ? srgb(PLATE.chipTone) : srgb(full > 0 ? 0xffffff : 0x1a1512), vertexColors: true, transparent: true, depthWrite: false, opacity: 0, toneMapped: !chip, side: THREE.DoubleSide }),
    lip: new THREE.MeshBasicMaterial({ color: srgb(0xfffdf6), vertexColors: true, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, side: THREE.DoubleSide }),
    shade: new THREE.MeshBasicMaterial({ color: srgb(0x1a1512), vertexColors: true, transparent: true, depthWrite: false, opacity: 0, side: THREE.DoubleSide }),
    full,
    face: chip ? PLATE.chip : full > 0 ? PLATE.up : PLATE.down
  }
  const root = new THREE.Group()
  ;[new THREE.Mesh(shades, data.shade), new THREE.Mesh(face, data.veil), new THREE.Mesh(lips, data.lip)].forEach((m, i) => {
    m.frustumCulled = false
    // A chip lies over the break it broke from; a plate's face and shade lie under the breaks
    m.renderOrder = (chip ? 5 : 1) + i * (chip ? 1 : 0.3)
    if (i === 0) m.position.z = -0.05
    root.add(m)
  })
  root.userData.plate = data
  return root
}

// A crack of the film's one-field step 1 (change note 012 item 9): the ground is torn, not drawn on. Each piece narrows from `v[1]` px to `v[2]` px along its length; it is black at its middle and brown at its walls, lies in a soft dark dip of the page, and the lip on the side away from the light is lit.
interface TornData { dark: THREE.BufferGeometry; lip: THREE.BufferGeometry; soft: THREE.BufferGeometry }
const TORN = { wall: [0.04, 0.029, 0.022] as [number, number, number], deep: [0.004, 0.003, 0.003] as [number, number, number], lip: 1.3, lipTone: 0xfffaf0, lipOpacity: 0.78, dip: 5, dipOpacity: 0.16 }
let tornDark: THREE.MeshBasicMaterial | null = null
let tornLip: THREE.MeshBasicMaterial | null = null
let tornSoft: THREE.MeshBasicMaterial | null = null

function makeTorn(): THREE.Group {
  tornDark ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, opacity: 0.96, side: THREE.DoubleSide })
  tornLip ??= new THREE.MeshBasicMaterial({ color: srgb(TORN.lipTone), transparent: true, depthWrite: false, opacity: TORN.lipOpacity, toneMapped: false, side: THREE.DoubleSide })
  tornSoft ??= new THREE.MeshBasicMaterial({ color: srgb(0x1a1512), vertexColors: true, transparent: true, depthWrite: false, opacity: TORN.dipOpacity, side: THREE.DoubleSide })
  const root = new THREE.Group()
  const strip = (rows: number, tint: number): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(rows * 2 * 3), 3))
    if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(rows * 2 * tint), tint))
    const index: number[] = []
    for (let r = 0; r < rows - 1; r++) index.push(r * 2, r * 2 + 1, r * 2 + 2, r * 2 + 1, r * 2 + 3, r * 2 + 2)
    g.setIndex(index)
    return g
  }
  const data: TornData = { dark: strip(3, 3), lip: strip(2, 0), soft: strip(4, 4) }
  const add = (g: THREE.BufferGeometry, m: THREE.Material, order: number): void => {
    const mesh = new THREE.Mesh(g, m)
    mesh.renderOrder = order
    mesh.frustumCulled = false
    root.add(mesh)
  }
  add(data.soft, tornSoft, 2)
  add(data.dark, tornDark, 3)
  add(data.lip, tornLip, 4)
  root.userData.torn = data
  return root
}

function poseTorn(d: TornData, s: Shape): void {
  const from = (s.v?.[1] ?? s.h) / 2
  const to = (s.v?.[2] ?? s.h) / 2
  const x0 = -s.w / 2
  const x1 = s.w / 2
  // Rows across the crack, each a pair of points at its two ends: the near wall, the middle and the far wall
  const rows = (g: THREE.BufferGeometry, offs: [number, number][]): void => {
    const p = g.getAttribute('position') as THREE.BufferAttribute
    offs.forEach(([a, b], r) => {
      p.setXYZ(r * 2, x0, a, 0)
      p.setXYZ(r * 2 + 1, x1, b, 0)
    })
    p.needsUpdate = true
  }
  rows(d.dark, [[from, to], [0, 0], [-from, -to]])
  const tone = d.dark.getAttribute('color') as THREE.BufferAttribute
  ;[TORN.wall, TORN.deep, TORN.wall].forEach((c, r) => {
    tone.setXYZ(r * 2, c[0], c[1], c[2])
    tone.setXYZ(r * 2 + 1, c[0], c[1], c[2])
  })
  tone.needsUpdate = true
  // The light comes from the upper left of the page: the lip that faces it is the one on the lower right of the crack
  const a = s.rot ?? 0
  const side = Math.cos(a) - Math.sin(a) > 0 ? -1 : 1
  // (`v[3]` over 0: no lip, for the dark edge of a pit, which lies below what stands round it)
  const bare = (s.v?.[3] ?? 0) > 0
  const thick = (w: number): number => (bare ? 0 : Math.min(TORN.lip, w * 0.6))
  rows(d.lip, [[side * from, side * to], [side * (from + thick(from)), side * (to + thick(to))]])
  const dip = (w: number): number => w + Math.min(TORN.dip, w * 2.2)
  // The page dips into the gap on the side away from the lifted lip only: a gap going down has no shade round it, a bar standing up would
  rows(d.soft, [[-side * dip(from), -side * dip(to)], [-side * from, -side * to], [side * from, side * to], [side * from, side * to]])
  const fade = d.soft.getAttribute('color') as THREE.BufferAttribute
  // The dip is the same dark all through and fades to nothing at its outer edges
  ;[0, 1, 1, 0].forEach((c, r) => {
    fade.setXYZW(r * 2, 1, 1, 1, c)
    fade.setXYZW(r * 2 + 1, 1, 1, 1, c)
  })
  fade.needsUpdate = true
}

// A shard of a broken cap in the film's one-field step 1: a splinter with three or five corners, never a square.
const SHARDS: [number, number][][] = [
  [[-0.62, -0.4], [0.7, -0.14], [-0.2, 0.56]],
  [[-0.6, -0.12], [-0.18, -0.52], [0.66, -0.3], [0.44, 0.3], [-0.3, 0.5]],
  [[-0.7, 0.3], [0.1, -0.5], [0.72, 0.36]]
]
function shardGeometry(w: number, h: number, which: number): THREE.BufferGeometry {
  const pts = SHARDS[which % SHARDS.length]!
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * w * 1.5, y * h * 1.5))), { depth: 5, bevelEnabled: false })
  g.translate(0, 0, -2.5)
  return g
}

// A cap that snapped in two: each half keeps the cap's outer edge and has a ragged break across the middle.
const HALVES: [number, number][][] = [
  [[-0.5, -0.5], [0.1, -0.5], [-0.04, -0.2], [0.14, 0.06], [-0.02, 0.28], [0.08, 0.5], [-0.5, 0.5]],
  [[0.5, -0.5], [0.5, 0.5], [0.08, 0.5], [-0.02, 0.28], [0.14, 0.06], [-0.04, -0.2], [0.1, -0.5]]
]
function halfGeometry(w: number, h: number, which: number): THREE.BufferGeometry {
  const pts = HALVES[which % HALVES.length]!
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * w, y * h))), { depth: CAP.rise - 3, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1.5, bevelSegments: 2 })
  g.translate(0, 0, -(CAP.rise - 3) / 2)
  return g
}

// The stem a blown cap leaves in its well (`v[2]` of its shape is `POST_BIT`): one square post with corners of `POST_ROUND` px, charred (`POST_CHAR`: the share of the cap's own colour it keeps), so that it is a burned peg and no pale sign in the dark
export const POST_BIT = -2
// A flap of the deck's own metal curled up at the edge of a well torn open (`LIP_BIT`): a sheet that rises as it goes right, through `FLAP.curl` radians, with a ragged free edge (`FLAP.edge`: the share of its width each row reaches). The stem of a shallow well, bare and not charred (`BARE_BIT`, `BARE_TONE`). And a thin pale edge of the deck's metal (`RIM_BIT`).
export const LIP_BIT = -3
export const BARE_BIT = -4
export const RIM_BIT = -5
const BARE_TONE = [0.4, 0.38, 0.36]
const FLAP = { curl: 1.25, edge: [0.62, 0.8, 1, 0.96, 0.7, 0.58, 0.66, 0.86, 0.78], steps: 7, tone: 0x3a3c40, taper: 0.28, lit: [0.7, 1, 1.9, 2.7] }
function flapGeometry(w: number, h: number): THREE.BufferGeometry {
  const rows = FLAP.edge.length
  const at: number[] = []
  const uv: number[] = []
  const tint: number[] = []
  const index: number[] = []
  const round = w / FLAP.curl
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= FLAP.steps; c++) {
      const turn = (c / FLAP.steps) * FLAP.curl * FLAP.edge[r]!
      const x = -w / 2 + round * Math.sin(turn)
      // (a tongue: it narrows by `FLAP.taper` of its height toward the free edge)
      const y = (-h / 2 + (h * r) / (rows - 1)) * (1 - FLAP.taper * (c / FLAP.steps))
      at.push(x, y, round * (1 - Math.cos(turn)))
      // (lit on its upper face: in the well's shade at its foot, `FLAP.lit[0]`, of the bed's tone where it leaves the hole, brighter as it turns its face to the light, and pale along the torn edge, `FLAP.lit[3]`)
      const u = c / FLAP.steps
      const lit = c === FLAP.steps ? FLAP.lit[3]! : u < 0.35 ? FLAP.lit[0]! + ((FLAP.lit[1]! - FLAP.lit[0]!) * u) / 0.35 : FLAP.lit[1]! + ((FLAP.lit[2]! - FLAP.lit[1]!) * (u - 0.35)) / 0.65
      tint.push(lit, lit, lit)
      // (the brushing runs as on the deck: one turn of the grain's map over 128 px)
      uv.push((x + w / 2) / 128, (y + h / 2) / 128)
    }
  }
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < FLAP.steps; c++) {
      const a = r * (FLAP.steps + 1) + c
      index.push(a, a + 1, a + FLAP.steps + 2, a, a + FLAP.steps + 2, a + FLAP.steps + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
let flapMade: THREE.MeshPhysicalMaterial | null = null
// The flap is of the bed the keys stand in: its metal and its grain, of the tone `FLAP.tone`, seen from both sides
function flapMaterial(): THREE.MeshPhysicalMaterial {
  if (flapMade) return flapMade
  flapMade = kit().bed.clone()
  // (a sheet lifted to the lens mirrors the bright room and reads as foil: it is given the bed's tone as it is seen flat, and little of its mirror)
  flapMade.color.copy(srgb(FLAP.tone))
  flapMade.metalness = 0.1
  flapMade.roughness = 0.85
  flapMade.envMapIntensity = 0.25
  flapMade.side = THREE.DoubleSide
  flapMade.vertexColors = true
  return flapMade
}
const POST_ROUND = 2
const POST_CHAR = [0.07, 0.058, 0.05]
function postGeometry(w: number, h: number): THREE.BufferGeometry {
  const r = POST_ROUND
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r)
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r)
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -2.5)
}

function makeBit(w: number, h: number, whole: boolean, shard = -1): THREE.Group {
  const root = new THREE.Group()
  const spin = new THREE.Group()
  const k = kit()
  const post = shard === POST_BIT || shard === BARE_BIT
  const lip = shard === LIP_BIT
  const rim = shard === RIM_BIT
  const body = new THREE.Mesh(whole ? capGeometry(w, h) : shard >= 10 ? halfGeometry(w, h, shard - 10) : shard >= 0 ? shardGeometry(w, h, shard) : post ? postGeometry(w, h) : lip ? flapGeometry(w, h) : rim ? new THREE.BoxGeometry(w, h, 2) : new THREE.BoxGeometry(w, h, 5), lip ? flapMaterial() : rim ? k.deck : k.cap)
  if (!whole && !lip && !rim) {
    const tint = new Float32Array(body.geometry.getAttribute('position').count * 3).fill(1)
    if (post) for (let i = 0; i < tint.length; i++) tint[i] = (shard === BARE_BIT ? BARE_TONE : POST_CHAR)[i % 3]!
    body.geometry.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3))
  }
  body.position.z = whole ? CAP.rise / 2 : 0
  body.castShadow = true
  // One field: a thrown cap takes no shadow of its own turning body, which stood on its face as grit
  // (nor does the curled flap: a thin sheet seen from both sides takes its own shadow in blotches)
  body.receiveShadow = shard < 0 && !lip
  body.frustumCulled = false
  spin.position.z = whole || shard >= 10 ? CAP.rise / 2 : lip || rim ? 1 : 2.5
  spin.add(body)
  root.add(spin)
  root.userData.spin = spin
  return root
}

export const slabs: PartMaker | null = {
  key(s) {
    if (s.kind === 'text') return null
    const kind = kindOf(s.id)
    if (kind === 'shadow') return s.id === 'slab-shadow-deck' ? 'slab-shadow-deck' : 'slab-shadow'
    if (kind === 'crack') return s.id.endsWith('-glow') ? 'slab-glow' : s.v && s.v.length > 2 ? 'slab-crack-torn' : `slab-crack:${q(s.h)}`
    if (kind === 'crater') return `slab-crater:${q(s.w)}:${q(s.h)}`
    if (kind === 'wedge') return 'slab-wedge'
    if (kind === 'plate') return `slab-plate:${s.id}`
    if (kind === 'bit') return `slab-bit:${q(s.w)}:${q(s.h)}:${s.id.endsWith('-0') ? 1 : 0}${s.v && s.v.length > 2 ? `:s${s.v[2]}` : ''}`
    return `slab:${q(s.w)}:${q(s.h)}:${q(s.r ?? 0)}:${q(s.z1 - s.z0)}`
  },
  make(s) {
    const kind = kindOf(s.id)
    if (kind === 'shadow') return flat(1, 1, new THREE.MeshBasicMaterial({ map: s.id === 'slab-shadow-deck' ? softDeck() : soft(), transparent: true, depthWrite: false, opacity: 0 }), 3)
    if (kind === 'crack' && s.id.endsWith('-glow')) return flat(1, 1, new THREE.MeshBasicMaterial({ map: ember(), color: new THREE.Color(1, 0.3, 0.05), transparent: true, depthWrite: false, opacity: 0, toneMapped: false, blending: THREE.AdditiveBlending }), 4)
    if (kind === 'crack' && s.v && s.v.length > 2) return makeTorn()
    if (kind === 'crack') return flat(1, s.h, new THREE.MeshBasicMaterial({ color: srgb(0x17120f), transparent: true, depthWrite: false, opacity: 0.9 }), 3)
    if (kind === 'crater') return flat(s.w, s.h, new THREE.MeshBasicMaterial({ color: srgb(0x120e0c), transparent: true, depthWrite: false, opacity: 0.88 }), 2)
    if (kind === 'wedge') return makeWedge()
    if (kind === 'plate') return makePlate(s)
    if (kind === 'bit') {
      const which = s.v && s.v.length > 2 ? s.v[2]! : -1
      return makeBit(s.w, s.h, s.id.endsWith('-0') && which < 10, which)
    }
    return makeSlab(s.w, s.h, s.r ?? 0, s.z1 - s.z0)
  },
  drop(o) {
    const torn = o.userData.torn as TornData | undefined
    if (torn) {
      torn.dark.dispose()
      torn.lip.dispose()
      torn.soft.dispose()
      return
    }
    const plate = o.userData.plate as PlateData | undefined
    if (plate) {
      for (const g of plate.geometries) g.dispose()
      plate.veil.dispose()
      plate.lip.dispose()
      plate.shade.dispose()
      return
    }
    if (o.userData.veil) return
    const m = o as THREE.Mesh
    if (m.isMesh && m.geometry instanceof THREE.PlaneGeometry) {
      m.geometry.dispose()
      ;(m.material as THREE.Material).dispose()
    }
  },
  pose(o, s) {
    const kind = kindOf(s.id)
    if (kind === 'shadow') {
      if (s.id === 'slab-shadow-deck') o.scale.set(s.w, s.h, 1)
      else o.scale.set(s.w * 1.3, s.h * 1.9, 1)
      ;((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = s.v?.[0] ?? 0
      return
    }
    if (kind === 'crack') {
      const torn = o.userData.torn as TornData | undefined
      const flatOne = ((o as THREE.Mesh).material ?? null) as THREE.MeshBasicMaterial | null
      if (torn) poseTorn(torn, s)
      else if (s.id.endsWith('-glow')) {
        // The glow in a well torn open: as wide and tall as the well, as strong as `v[0]`
        o.scale.set(s.w, s.h, 1)
        if (flatOne) flatOne.opacity = s.v?.[0] ?? 0
      } else {
        o.scale.set(s.w, 1, 1)
        // (`v[1]`: how dark, for a shallow well; a crack is 0.9)
        if (flatOne) flatOne.opacity = s.v && s.v.length === 2 ? s.v[1]! : 0.9
      }
      return
    }
    if (kind === 'crater') return
    if (kind === 'plate') {
      const d = o.userData.plate as PlateData
      const u = d.full === 0 ? 0 : Math.min(1, Math.max(0, (s.v?.[0] ?? 0) / d.full))
      o.visible = u > 0.02
      d.veil.opacity = d.face * u
      d.lip.opacity = PLATE.lipOpacity * u
      d.shade.opacity = PLATE.shadeOpacity * u
      return
    }
    if (kind === 'wedge') {
      // `v[0]` is the px its far side stands over the page
      const lift = s.v?.[0] ?? 0
      o.scale.set(s.w, s.h, 1)
      const seen = lift > 0.2
      const shade = o.userData.shade as THREE.Mesh
      const soft = o.userData.soft as THREE.Mesh
      const lip = o.userData.lip as THREE.Mesh
      // Its shade on the low side: 9 px and more of dark close under the broken edge, and a softer one past it
      const dark = Math.max(14, lift * 2.6)
      shade.scale.set(dark / s.w, 1, 1)
      shade.position.set(0.5 + dark / 2 / s.w, 0, -0.05)
      soft.scale.set((lift * 5) / s.w, 1, 1)
      soft.position.set(0.5 + (lift * 2.5) / s.w, 0, -0.06)
      lip.scale.set(2.4 / s.w, 1, 1)
      lip.position.set(0.5 - 1.2 / s.w, 0, 0.02)
      for (const m of [shade, soft, lip, o.userData.veil as THREE.Mesh]) m.visible = seen
      return
    }
    if (kind === 'bit') {
      const spin = o.userData.spin as THREE.Group
      spin.rotation.set(s.v?.[0] ?? 0, s.v?.[1] ?? 0, -(s.v?.[3] ?? 0))
      return
    }
    // The landing rings through the block for a moment: a slow rock on its long axis that dies fast with the impact the
    // page reports. Its label is laid flat by the type maker at the face's resting height, so the block sinks by as much
    // as its highest edge would rise: no part of the face ever comes up through the label.
    const hit = s.v && s.v.length > 1 ? s.v[1]! : 0
    const t = s.v && s.v.length > 0 ? s.v[0]! : 0
    const ring = hit * hit
    const rx = ring * 0.028 * Math.cos(t * 52)
    const ry = ring * 0.007 * Math.sin(t * 41)
    o.rotation.x += rx
    o.rotation.y += ry
    o.position.z -= Math.abs(Math.sin(rx)) * (s.h / 2) + Math.abs(Math.sin(ry)) * (s.w / 2)
  }
}
