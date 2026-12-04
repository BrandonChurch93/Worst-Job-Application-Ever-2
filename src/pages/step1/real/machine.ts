import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { studio } from '../../../post/studio'
import { materials } from '../../../shell/materials'
import { circle, plateProfile, profile, roundedRect, sweep } from '../../../shell/solids'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'
import { LOOK, M, standOf } from './machineShape'
import { block, brushed, merge, rod, screws, shade, sheetMetal, steel } from './shredder'
import { openOf } from './shredderShape'

const srgb = (hex: number) => new THREE.Color().setHex(hex, THREE.SRGBColorSpace)

// The cutters of the film machine: ground tool steel that takes little of the room, so the round of a disc is lit by the key alone: one bright line along its top, dark toward the gap.
let groundMade: THREE.MeshPhysicalMaterial | null = null
function ground(): THREE.MeshPhysicalMaterial {
  groundMade ??= studio(new THREE.MeshPhysicalMaterial({ color: srgb(0xc4c8ce), roughness: 0.36, metalness: 1, envMapIntensity: 0.5, vertexColors: true }))
  return groundMade
}

// The shaft the discs sit on: darker, so the bright discs stand off it as blades.
let darkMade: THREE.MeshPhysicalMaterial | null = null
function gunmetal(): THREE.MeshPhysicalMaterial {
  darkMade ??= studio(new THREE.MeshPhysicalMaterial({ color: srgb(0x6f737a), roughness: 0.5, metalness: 1, envMapIntensity: 0.5 }))
  return darkMade
}

// The tray's glass: clear, so what lies under it is seen, and its ground top edge, which takes the light as a bright line.
let clearMade: THREE.MeshPhysicalMaterial | null = null
function clear(): THREE.MeshPhysicalMaterial {
  clearMade ??= studio(new THREE.MeshPhysicalMaterial({ color: srgb(0xdfe9e6), roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, specularIntensity: 1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }))
  return clearMade
}
let paneMade: THREE.MeshPhysicalMaterial | null = null
function pane(): THREE.MeshPhysicalMaterial {
  paneMade ??= studio(new THREE.MeshPhysicalMaterial({ color: srgb(0xc9d3d0), roughness: 0.78, metalness: 0, specularIntensity: 0.4, transparent: true, opacity: 0.84, depthWrite: false }))
  return paneMade
}
let rimMade: THREE.MeshPhysicalMaterial | null = null
function edge(): THREE.MeshPhysicalMaterial {
  rimMade ??= studio(new THREE.MeshPhysicalMaterial({ color: srgb(0xf2f7f5), roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.2, specularIntensity: 1, emissive: srgb(0xeef4f2), emissiveIntensity: 0.25 }))
  return rimMade
}

interface Machine {
  lift: THREE.Group
  plate: THREE.Mesh
  foot: THREE.Mesh
  body: THREE.Group
  veil: THREE.Mesh
  north: THREE.Group
  south: THREE.Group
  geometries: THREE.BufferGeometry[]
}

// A solid with one outline in y and z, drawn out along x: flat faces, each lit as it lies.
function prism(x0: number, x1: number, pts: [number, number][]): THREE.BufferGeometry {
  const pos: number[] = []
  const n = pts.length
  let my = 0
  let mz = 0
  for (const p of pts) {
    my += p[0] / n
    mz += p[1] / n
  }
  const mx = (x0 + x1) / 2
  const tri = (a: number[], b: number[], c: number[]): void => {
    const ux = b[0]! - a[0]!
    const uy = b[1]! - a[1]!
    const uz = b[2]! - a[2]!
    const vx = c[0]! - a[0]!
    const vy = c[1]! - a[1]!
    const vz = c[2]! - a[2]!
    const nx = uy * vz - uz * vy
    const ny = uz * vx - ux * vz
    const nz = ux * vy - uy * vx
    const out = nx * ((a[0]! + b[0]! + c[0]!) / 3 - mx) + ny * ((a[1]! + b[1]! + c[1]!) / 3 - my) + nz * ((a[2]! + b[2]! + c[2]!) / 3 - mz)
    for (const p of out >= 0 ? [a, b, c] : [a, c, b]) pos.push(p[0]!, p[1]!, p[2]!)
  }
  for (let i = 0; i < n; i++) {
    const p = pts[i]!
    const q = pts[(i + 1) % n]!
    tri([x0, p[0], p[1]], [x1, p[0], p[1]], [x1, q[0], q[1]])
    tri([x0, p[0], p[1]], [x1, q[0], q[1]], [x0, q[0], q[1]])
    if (i > 0 && i < n - 1) {
      tri([x0, pts[0]![0], pts[0]![1]], [x0, p[0], p[1]], [x0, q[0], q[1]])
      tri([x1, pts[0]![0], pts[0]![1]], [x1, p[0], p[1]], [x1, q[0], q[1]])
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  const uv = new Float32Array((pos.length / 3) * 2)
  for (let i = 0; i < pos.length / 3; i++) {
    uv[i * 2] = pos[i * 3]!
    uv[i * 2 + 1] = pos[i * 3 + 1]! + pos[i * 3 + 2]!
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

// One comb of cutters: thin round discs, a place apart and a place wide less the play, each with hooked teeth cut into its round, the steep face leading, each disc a part of a tooth on from the last.
// The round of a disc is lit as a round: from above it shows one bright line along its top and goes dark toward the gap.
function comb(first: 0 | 1): THREE.BufferGeometry {
  const r = M.roller
  const pos: number[] = []
  const nor: number[] = []
  const col: number[] = []
  const per = 16
  const span = (Math.PI * 2) / r.teeth
  const n = r.teeth * per
  const oy = new Float32Array(n)
  const oz = new Float32Array(n)
  const ny = new Float32Array(n)
  const nz = new Float32Array(n)
  const tone = new Float32Array(n)
  for (let j = first; j < r.combs; j += 2) {
    const x = (j - (r.combs - 1) / 2) * r.place
    const x0 = x - r.disc / 2
    const x1 = x + r.disc / 2
    const phase = j * r.lead * span
    for (let t = 0; t < r.teeth; t++) {
      for (let i = 0; i < per; i++) {
        const share = i / per
        const a = phase + (t + share) * span
        const cut = share < r.gullet ? r.deep * (1 - share / r.gullet) ** 0.7 : 0
        const rad = r.r - (i === 0 ? 0 : cut)
        oy[t * per + i] = Math.cos(a) * rad
        oz[t * per + i] = Math.sin(a) * rad
        ny[t * per + i] = Math.cos(a)
        nz[t * per + i] = Math.sin(a)
        tone[t * per + i] = i === 0 ? 1 : 1 - (1 - r.notch) * Math.min(1, cut / (r.deep * 0.35))
      }
    }
    const paint = (...list: number[]): void => {
      for (const v of list) col.push(v, v, v)
    }
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n
      const face = i % per === 0
      const cutA = tone[i]! < 1 || face
      const dy = oy[k]! - oy[i]!
      const dz = oz[k]! - oz[i]!
      const l = Math.hypot(dy, dz) || 1
      const ay = cutA ? dz / l : ny[i]!
      const az = cutA ? -dy / l : nz[i]!
      const by = cutA ? dz / l : ny[k]!
      const bz = cutA ? -dy / l : nz[k]!
      const ca = face ? r.notch : tone[i]!
      const ck = tone[k]!
      pos.push(x0, oy[i]!, oz[i]!, x1, oy[k]!, oz[k]!, x1, oy[i]!, oz[i]!, x0, oy[i]!, oz[i]!, x0, oy[k]!, oz[k]!, x1, oy[k]!, oz[k]!)
      nor.push(0, ay, az, 0, by, bz, 0, ay, az, 0, ay, az, 0, by, bz, 0, by, bz)
      paint(ca, ck, ca, ca, ck, ck)
      pos.push(x1, 0, 0, x1, oy[i]!, oz[i]!, x1, oy[k]!, oz[k]!)
      for (let q = 0; q < 3; q++) nor.push(1, 0, 0)
      pos.push(x0, 0, 0, x0, oy[k]!, oz[k]!, x0, oy[i]!, oz[i]!)
      for (let q = 0; q < 3; q++) nor.push(-1, 0, 0)
      paint(0.5, 0.5, 0.5, 0.5, 0.5, 0.5)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}

function core(): THREE.BufferGeometry {
  const g = rod(-M.half - 1, M.half + 1, M.roller.core, 40)
  g.deleteAttribute('uv')
  return g
}

const plain = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const out = g.getIndex() ? g.toNonIndexed() : g
  if (out.getAttribute('uv')) out.deleteAttribute('uv')
  if (out !== g) g.dispose()
  return out
}

const at = (g: THREE.BufferGeometry, x: number, y: number, z = 0): THREE.BufferGeometry => {
  g.translate(x, y, z)
  return g
}

export function makeMachine(): THREE.Group {
  const m = materials()
  const orange = LOOK === 'c'
  const body = orange ? m.orange : m.ceramic
  const accent = orange ? m.ceramic : m.orange
  const root = new THREE.Group()
  const lift = new THREE.Group()
  root.add(lift)
  const geometries: THREE.BufferGeometry[] = []
  const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, material: THREE.Material, cast = true): THREE.Mesh => {
    const mesh = new THREE.Mesh(g, material)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    parent.add(mesh)
    geometries.push(g)
    return mesh
  }
  const c = M.cheek
  const b = M.base
  const tall = c.north - c.south
  const mid = (c.north + c.south) / 2
  const west = -M.half - c.west / 2
  const east = M.half + c.east / 2

  // The plate it stands on, and the dark line a thing lying on the page has round its foot.
  const plate = add(lift, at(sweep(roundedRect(b.east - b.west, b.north - b.south, b.r, 8), plateProfile(b.thick, 0.8)), (b.east + b.west) / 2, (b.north + b.south) / 2), brushed(), true)
  const foot = add(lift, plain(at(sweep(roundedRect(b.east - b.west + 0.9, b.north - b.south + 0.9, b.r + 0.45, 8), plateProfile(0.16, 0.01, 0.03)), (b.east + b.west) / 2, (b.north + b.south) / 2)), shade(), false)

  // The two cheeks that carry the shafts, the wider one the motor's. Their grain is drawn finer than the page's own, as a small moulded part's is.
  const cheeks = merge([
    at(sweep(roundedRect(c.west, tall, c.r, 8), plateProfile(M.top, c.bevel, b.thick)), west, mid),
    at(sweep(roundedRect(c.east, tall, c.r, 8), plateProfile(M.top, c.bevel, b.thick)), east, mid)
  ], true)
  const grain = cheeks.getAttribute('uv') as THREE.BufferAttribute
  for (let i = 0; i < grain.count; i++) grain.setXY(i, grain.getX(i) * c.grain, grain.getY(i) * c.grain)
  add(lift, cheeks, body, true)

  // The cover over the way out, with the bar that keeps fingers off the south roller.
  const cv = M.cover
  add(lift, at(sweep(roundedRect(M.half * 2 + 2, cv.north - cv.south, 2.5, 4), plateProfile(cv.top, 2.2, b.thick)), 0, (cv.north + cv.south) / 2), orange ? brushed() : m.glass, true)
  const bar = rod(-M.half, M.half, M.guard.r, 18)
  bar.deleteAttribute('uv')
  add(lift, at(bar, 0, M.guard.y, M.guard.z), accent, false)

  // The apron the sheet rides up, of sheet metal, with a flange at each side.
  const flange = (x0: number, x1: number): THREE.BufferGeometry => prism(x0, x1, [...M.apron.map(([y, z]) => [y, z - 1] as [number, number]), ...M.apron.map(([y, z], i) => [y, z + M.rail.high * (1 - i / (M.apron.length - 1))] as [number, number]).reverse()])
  add(lift, merge([sheetMetal(-M.half, M.half, M.apron, 1.2), flange(-M.half - M.rail.wide, -M.half), flange(M.half, M.half + M.rail.wide)], true), brushed(), true)

  // The tray the strips lie in: clear glass walls on the plate, which is its floor, with a bright ground rim.
  const d = M.dish
  const rings = profile([[0, b.thick], [0, d.high - d.lip, true], [d.wall, d.high - d.lip, true], [d.wall, b.thick, true]])
  const rim = profile([[0, d.high - d.lip], [d.lip * 0.3, d.high - d.lip * 0.3], [d.lip, d.high], [d.wall - d.lip, d.high], [d.wall - d.lip * 0.3, d.high - d.lip * 0.3], [d.wall, d.high - d.lip, true]])
  const wall = add(lift, plain(at(sweep(roundedRect(d.half * 2, d.north - d.south, d.r, 8), rings, false), 0, (d.north + d.south) / 2)), clear(), false)
  wall.renderOrder = 2
  const floor = add(lift, plain(at(sweep(roundedRect(d.half * 2 - d.wall * 2, d.north - d.south - d.wall * 2, Math.max(1, d.r - d.wall), 8), plateProfile(b.thick + 0.3, 0.01, b.thick)), 0, (d.north + d.south) / 2)), pane(), false)
  floor.renderOrder = 1
  add(lift, plain(at(sweep(roundedRect(d.half * 2, d.north - d.south, d.r, 8), rim, false), 0, (d.north + d.south) / 2)), edge(), true)

  // The slot the sheet goes down: the dark between the two combs, as wide as the mouth and no taller than a sheet needs.
  add(lift, plain(block(-M.half, M.half, -M.throat.half, M.throat.half, b.thick, M.throat.top, 0.01)), shade(), false)

  // The dark of the bay under the rollers.
  add(lift, plain(block(-M.half, M.half, cv.north - 2, M.apron[0]![0] + 1, b.thick, 6, 0.01)), shade(), false)

  // What is fastened and what is pressed: screws, the vents over the motor, the button.
  const hard = screws([[west, c.north - 8], [west, c.south + 8], [M.half + 6.5, c.north - 7], [M.half + c.east - 6.5, c.north - 7], [M.half + 6.5, c.south + 7], [M.half + c.east - 6.5, c.south + 7], [b.west + 8, b.north - 8], [b.east - 8, b.north - 8], [b.west + 8, b.south + 8], [b.east - 8, b.south + 8]].map(([x, y]) => [x!, y!] as [number, number]), 0)
  const heads = hard.heads
  const sockets = hard.sockets
  const posH = heads.getAttribute('position') as THREE.BufferAttribute
  const posS = sockets.getAttribute('position') as THREE.BufferAttribute
  for (const p of [posH, posS]) {
    for (let i = 0; i < p.count; i++) {
      const high = p.getX(i) > b.west + 14 && p.getX(i) < b.east - 14 && p.getY(i) < b.north - 14 && p.getY(i) > b.south + 14
      p.setZ(i, p.getZ(i) + (high ? M.top : b.thick))
    }
  }
  add(lift, heads, steel(), false)
  const vents: THREE.BufferGeometry[] = [sockets]
  const v = M.vent
  for (let i = 0; i < v.count; i++) vents.push(plain(block(M.half + v.x + i * v.step, M.half + v.x + v.wide + i * v.step, v.south, v.north, M.top - 0.3, M.top + 0.06, 0.01)))
  add(lift, merge(vents), shade(), false)
  const k = M.knob
  add(lift, plain(at(sweep(circle(k.r + 1.5, 40), plateProfile(M.top + 1.1, 0.5, M.top)), k.x, k.y)), m.aluminiumSatin, false)
  add(lift, plain(at(sweep(circle(k.r, 40), plateProfile(M.top + k.high, 1.3, M.top)), k.x, k.y)), accent, false)

  const drum = core()
  geometries.push(drum)
  const north = new THREE.Group()
  const southRoll = new THREE.Group()
  north.position.set(0, M.roller.apart, M.roller.z)
  southRoll.position.set(0, -M.roller.apart, M.roller.z)
  for (const [group, first] of [[north, 0], [southRoll, 1]] as [THREE.Group, 0 | 1][]) {
    const discs = comb(first)
    geometries.push(discs)
    const d = new THREE.Mesh(discs, ground())
    const a = new THREE.Mesh(drum, gunmetal())
    for (const mesh of [d, a]) {
      mesh.castShadow = mesh === d
      mesh.receiveShadow = true
      group.add(mesh)
    }
  }
  lift.add(north, southRoll)
  // All that stands on the plate is one body, which lies flat on it and stands up; and the dark it is in while it is down the shaft.
  const stood = new THREE.Group()
  for (const part of [...lift.children]) if (part !== plate && part !== foot) stood.add(part)
  lift.add(stood)
  const dark = plain(at(sweep(roundedRect(b.east - b.west + 0.9, b.north - b.south + 0.9, b.r + 0.45, 8), plateProfile(M.top + 4.1, 0.01, M.top + 4)), (b.east + b.west) / 2, (b.north + b.south) / 2))
  geometries.push(dark)
  const veil = new THREE.Mesh(dark, new THREE.MeshBasicMaterial({ color: srgb(0x15161a), transparent: true, opacity: 0, depthWrite: false }))
  veil.renderOrder = 4
  lift.add(veil)
  const rig: Machine = { lift, plate, foot, body: stood, veil, north, south: southRoll, geometries }
  root.userData.machine = rig
  return root
}

export function poseMachine(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const rig = o.userData.machine as Machine
  o.position.set(FILM_SLOT.cx - 960, 540 - FILM_SLOT.cy, 0)
  o.rotation.set(0, 0, 0)
  const stand = standOf(openOf(s))
  rig.lift.visible = stand.seam > 0
  rig.foot.scale.set(Math.max(0.001, stand.seam), Math.max(1.6 / (M.base.north - M.base.south), stand.gape), 1)
  rig.plate.visible = stand.fold > 0
  rig.plate.scale.set(1, Math.max(0.001, stand.fold), 1)
  rig.body.visible = stand.fold > 0
  rig.body.scale.set(stand.size, stand.size * Math.max(0.001, stand.fold), stand.rise)
  rig.body.position.z = M.base.thick * (1 - stand.rise)
  rig.veil.visible = stand.fold > 0 && stand.dark > 0.004
  rig.veil.scale.set(1, Math.max(0.001, stand.fold), 1)
  ;(rig.veil.material as THREE.MeshBasicMaterial).opacity = stand.dark
  const turn = s.v && s.v.length > 1 ? s.v[1]! : ctx.time * 9
  rig.north.rotation.x = turn
  rig.south.rotation.x = -turn
}

export function dropMachine(o: THREE.Object3D): void {
  const rig = o.userData.machine as Machine | undefined
  if (rig) for (const g of rig.geometries) g.dispose()
}
