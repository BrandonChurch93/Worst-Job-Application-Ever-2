import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { materials } from '../../../shell/materials'
import { circle, plateProfile, profile, roundedRect, sweep } from '../../../shell/solids'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'
import { LOOK, M } from './machineShape'
import { block, brushed, merge, rod, screws, shade, sheetMetal, steel } from './shredder'
import { openOf, riseOf } from './shredderShape'

// The cutters of the film machine: ground tool steel, duller than the site's, so a knife reads as a blade and not as a mirror.
let groundMade: THREE.MeshPhysicalMaterial | null = null
function ground(): THREE.MeshPhysicalMaterial {
  if (!groundMade) {
    groundMade = steel().clone()
    groundMade.color.setHex(0xc9ccd1)
    groundMade.roughness = 0.4
  }
  return groundMade
}

// The core the knives are wound on: darker, so the bright knives stand off it as blades.
let darkMade: THREE.MeshPhysicalMaterial | null = null
function gunmetal(): THREE.MeshPhysicalMaterial {
  if (!darkMade) {
    darkMade = steel().clone()
    darkMade.color.setHex(0x3d4147)
    darkMade.roughness = 0.58
  }
  return darkMade
}

interface Machine {
  lift: THREE.Group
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

// One cutter roller: knives wound round a core as a screw, each with a steep face that leads and a toothed edge. From straight above a screw shows its round: the knives cross it as slanted curves.
// hand +1 is the north roller, its top turning south into the nip; -1 is its mirror, turning north.
function knifeRoll(hand: 1 | -1): THREE.BufferGeometry {
  const r = M.roller
  const x0 = -M.half - 1
  const cols = Math.ceil((M.half * 2 + 2) / r.step)
  const cut: [number, number][] = [[-r.wide, 0], [-r.land, 1], [0, 1], [0.03, 0]]
  const pos: number[] = []
  const index: number[] = []
  for (let k = 0; k < r.knives; k++) {
    for (let seg = 0; seg < cut.length - 1; seg++) {
      const first = pos.length / 3
      for (let c = 0; c <= cols; c++) {
        const x = x0 + c * r.step
        const base = (k / r.knives) * Math.PI * 2 + hand * r.twist * x
        const saw = (((x / r.tooth) % 1) + 1) % 1
        const bite = saw < r.gap ? r.notch : 0
        for (const e of [seg, seg + 1]) {
          const a = base + hand * cut[e]![0]
          const rad = r.root - 0.3 + (r.r - r.root + 0.3 - bite) * cut[e]![1]
          pos.push(x, Math.cos(a) * rad, Math.sin(a) * rad)
        }
        if (c < cols) {
          const i = first + c * 2
          if (hand < 0) index.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
          else index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
        }
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function core(): THREE.BufferGeometry {
  const g = rod(-M.half - 1, M.half + 1, M.roller.root, 32)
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
  const south = orange ? M.cover.south - 4 : b.south
  const tall = c.north - c.south
  const mid = (c.north + c.south) / 2
  const west = -M.half - c.west / 2
  const east = M.half + c.east / 2

  // The plate it stands on, and the dark line a thing lying on the page has round its foot.
  add(lift, at(sweep(roundedRect(b.east - b.west, b.north - south, b.r, 8), plateProfile(b.thick, 0.8)), (b.east + b.west) / 2, (b.north + south) / 2), brushed(), true)
  add(lift, plain(at(sweep(roundedRect(b.east - b.west + 0.9, b.north - south + 0.9, b.r + 0.45, 8), plateProfile(0.16, 0.01, 0.03)), (b.east + b.west) / 2, (b.north + south) / 2)), shade(), false)

  // The two cheeks that carry the shafts, the wider one the motor's.
  add(lift, merge([
    at(sweep(roundedRect(c.west, tall, c.r, 8), plateProfile(M.top, c.bevel, b.thick)), west, mid),
    at(sweep(roundedRect(c.east, tall, c.r, 8), plateProfile(M.top, c.bevel, b.thick)), east, mid)
  ], true), body, true)

  // The cover over the way out, with the bar that keeps fingers off the south roller.
  const cv = M.cover
  add(lift, at(sweep(roundedRect(M.half * 2 + 2, cv.north - cv.south, 2.5, 4), plateProfile(cv.top, 2.2, b.thick)), 0, (cv.north + cv.south) / 2), orange ? brushed() : m.glass, true)
  const bar = rod(-M.half, M.half, M.guard.r, 18)
  bar.deleteAttribute('uv')
  add(lift, at(bar, 0, M.guard.y, M.guard.z), accent, false)

  // The apron the sheet rides up, of sheet metal, and the chute the strips come down, with a lip at each side.
  const flange = (x0: number, x1: number): THREE.BufferGeometry => prism(x0, x1, [...M.apron.map(([y, z]) => [y, z - 1] as [number, number]), ...M.apron.map(([y, z], i) => [y, z + M.rail.high * (1 - i / (M.apron.length - 1))] as [number, number]).reverse()])
  add(lift, merge([sheetMetal(-M.half, M.half, M.apron, 1.2), flange(-M.half - M.rail.wide, -M.half), flange(M.half, M.half + M.rail.wide)], true), brushed(), true)
  const ch = M.chute
  const run = orange ? ch.run.map(([y, z]) => [y, z + 1.6] as [number, number]) : ch.run
  const lip = (x0: number, x1: number): THREE.BufferGeometry => prism(x0, x1, [...run.map(([y, z]) => [y, z - 1] as [number, number]), ...run.map(([y, z]) => [y, z + ch.high] as [number, number]).reverse()])
  add(lift, merge([sheetMetal(-M.half + ch.inset, M.half - ch.inset, run, 1.4), lip(-M.half + ch.inset - ch.lip, -M.half + ch.inset), lip(M.half - ch.inset, M.half - ch.inset + ch.lip)], true), accent, true)

  // The dark of the bay under the rollers.
  add(lift, plain(block(-M.half, M.half, cv.north - 2, M.apron[0]![0] + 1, b.thick, 6, 0.01)), shade(), false)

  // What is fastened and what is pressed: screws, the vents over the motor, the button.
  const hard = screws([[west, c.north - 8], [west, c.south + 8], [M.half + 6.5, c.north - 7], [M.half + c.east - 6.5, c.north - 7], [M.half + 6.5, c.south + 7], [M.half + c.east - 6.5, c.south + 7], [b.west + 8, b.north - 8], [b.east - 8, b.north - 8], [b.west + 8, south + 8], [b.east - 8, south + 8]].map(([x, y]) => [x!, y!] as [number, number]), 0)
  const heads = hard.heads
  const sockets = hard.sockets
  const posH = heads.getAttribute('position') as THREE.BufferAttribute
  const posS = sockets.getAttribute('position') as THREE.BufferAttribute
  for (const p of [posH, posS]) {
    for (let i = 0; i < p.count; i++) {
      const high = p.getX(i) > b.west + 14 && p.getX(i) < b.east - 14 && p.getY(i) < b.north - 14 && p.getY(i) > south + 14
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

  if (orange) {
    // The tray the strips fall in: a dish of the page's glass, its north wall under the cover.
    const d = M.dish
    const rings = profile([[0, 0], [0, d.high - 1], [1, d.high], [d.wall - 1, d.high], [d.wall, d.high - 1], [d.wall, d.floor, true]])
    add(lift, at(sweep(roundedRect(d.half * 2, d.north - d.south, d.r, 8), rings), 0, (d.north + d.south) / 2), m.glassThick, true)
  }

  const drum = core()
  geometries.push(drum)
  const north = new THREE.Group()
  const southRoll = new THREE.Group()
  north.position.set(0, M.roller.apart, M.roller.z)
  southRoll.position.set(0, -M.roller.apart, M.roller.z)
  for (const [group, hand] of [[north, 1], [southRoll, -1]] as [THREE.Group, 1 | -1][]) {
    const knives = knifeRoll(hand)
    geometries.push(knives)
    const d = new THREE.Mesh(knives, ground())
    const a = new THREE.Mesh(drum, gunmetal())
    for (const mesh of [d, a]) {
      mesh.castShadow = mesh === d
      mesh.receiveShadow = true
      group.add(mesh)
    }
  }
  lift.add(north, southRoll)
  const rig: Machine = { lift, north, south: southRoll, geometries }
  root.userData.machine = rig
  return root
}

export function poseMachine(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const rig = o.userData.machine as Machine
  o.position.set(FILM_SLOT.cx - 960, 540 - FILM_SLOT.cy, 0)
  o.rotation.set(0, 0, 0)
  const rise = riseOf(openOf(s))
  rig.lift.position.z = -(M.top + 6) * (1 - rise)
  rig.lift.visible = rise > 0
  const turn = s.v && s.v.length > 1 ? s.v[1]! : ctx.time * 9
  rig.north.rotation.x = turn
  rig.south.rotation.x = -turn
}

export function dropMachine(o: THREE.Object3D): void {
  const rig = o.userData.machine as Machine | undefined
  if (rig) for (const g of rig.geometries) g.dispose()
}
