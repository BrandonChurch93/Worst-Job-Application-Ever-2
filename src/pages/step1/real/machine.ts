import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { hash01 } from '../../../core/random'
import { studio } from '../../../post/studio'
import { materials } from '../../../shell/materials'
import { Sheet } from '../../../shell/real/type'
import { circle, plateProfile, profile, roundedRect, sweep } from '../../../shell/solids'
import { smooth } from '../../../stage/camera'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'
import { LOOK, M, standOf } from './machineShape'
import { block, brushed, merge, rod, screws, shade, sheetMetal, steel } from './shredder'
import { openOf } from './shredderShape'

const srgb = (hex: number) => new THREE.Color().setHex(hex, THREE.SRGBColorSpace)

// A TRIAL with the lens of the fight: the heat of the mouth on the cutters. Where a disc is lower than `from` over its shaft it glows `colour`, wholly so at `to`, `gain` strong at the ember's full heat and no stronger than `most`, so that its top stays steel and its under edge is lit from below.
const HEATED = { colour: [1, 0.3, 0.04], gain: 0.8, most: 1.4, from: 10, to: -2 }
// A TRIAL of the last pull: while the last of him stands in the mouth the cutters beside him are in his shade, `by` darker within `near` px of the mouth's middle and not at all from `far` px on. It comes over frames `in` of the pull and goes over frames `out`, so that his point is the brightest thing in the mouth.
const SHADED = { by: 0.62, near: 7, far: 21, in: [4, 6.5] as [number, number], out: [10.5, 17] as [number, number] }
const heated = { frame: { value: new THREE.Matrix4() }, gain: { value: 0 }, shade: { value: 0 } }
// The cutters of the film machine: ground tool steel that takes little of the room, so the round of a disc is lit by the key alone: one bright line along its top, dark toward the gap.
let groundMade: THREE.MeshPhysicalMaterial | null = null
function ground(): THREE.MeshPhysicalMaterial {
  if (groundMade) return groundMade
  const material = studio(new THREE.MeshPhysicalMaterial({ color: srgb(0xc4c8ce), roughness: 0.36, metalness: 1, envMapIntensity: 0.5, vertexColors: true }))
  const lit = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    lit.call(material, shader, renderer)
    shader.uniforms.heatFrame = heated.frame
    shader.uniforms.heatGain = heated.gain
    shader.uniforms.heatShade = heated.shade
    shader.vertexShader = 'varying float vHeatZ;\nvarying float vHeatX;\nuniform mat4 heatFrame;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 heatAt = heatFrame * modelMatrix * vec4( transformed, 1.0 );\nvHeatZ = heatAt.z;\nvHeatX = heatAt.x;')
    shader.fragmentShader =
      'varying float vHeatZ;\nvarying float vHeatX;\nuniform float heatGain;\nuniform float heatShade;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3( ${HEATED.colour[0]}, ${HEATED.colour[1]}, ${HEATED.colour[2]} ) * heatGain * vColor.r * smoothstep( ${(M.roller.z + HEATED.from).toFixed(2)}, ${(M.roller.z + HEATED.to).toFixed(2)}, vHeatZ );`).replace('#include <opaque_fragment>', `outgoingLight *= 1.0 - heatShade * ( 1.0 - smoothstep( ${SHADED.near.toFixed(1)}, ${SHADED.far.toFixed(1)}, abs( vHeatX ) ) );\n#include <opaque_fragment>`)
  }
  material.customProgramCacheKey = () => key.call(material) + '-heat'
  groundMade = material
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

const lerp = (a: number, b: number, u: number): number => a + (b - a) * u
interface Machine {
  lift: THREE.Group
  plate: THREE.Mesh
  foot: THREE.Mesh
  body: THREE.Group
  veil: THREE.Mesh
  north: THREE.Group
  south: THREE.Group
  geometries: THREE.BufferGeometry[]
  ember: THREE.Group
  dusk: THREE.Mesh
  fly: THREE.InstancedMesh
}
const FLY = 64
// A TRIAL: as the machine starts a haul, two to four slivers, `long` px long and `thin` wide, jump `high` px at the cutters beside the sheet's print, `from` to `to` of the sheet's half width out, and are gone in `life` seconds.
const NIP = { least: 2, most: 4, life: 0.085, long: [0.8, 1.7] as [number, number], thin: [0.3, 0.5] as [number, number], high: [3, 8] as [number, number], from: 0.62, to: 0.98, half: 32, out: 4 }
// A TRIAL: the bite. The machine is knocked `kick` px south and is back within `ring` seconds; `spit` strips of the sheet, `long` px long and `wide` wide, each curled by `curl` radians a third, every second one with a line of print `print` px wide, are born at the cutters within `across` px of the mouth's middle and thrown `high` px into the air, three of seven `north` px up over the sheet and the rest `south` px over the open south roller, turning by up to `turn` radians a second and tipping by `tip`; they are back in the mouth `life` seconds after, less the `lead` they have on the first frame. None leaves the width of the mouth or reaches the cover.
// A TRIAL: the machine's shake while it has the arrow by the tail and the page has not let it go: `hold` px to and fro on alternate frames, and `blow` px more from each blow for `full` seconds, dying within `die`. For `gnashFor` seconds from each tooth the heat in the mouth is `gnash` brighter.
const RING = { hold: 0.32, blow: 1.83, full: 2 / 60, die: 5 / 60, gnash: 1, gnashFor: 1.5 / 60 }
// A TRIAL: a stronger answer to each blow. The shake of the blow is `shake` times as wide, the machine is knocked `kick` px south and is back within `ring` seconds, and the heat in the mouth flares to `flare` times its own and reaches `reach` times as far, dying within `die` seconds.
export const ANSWER = { on: false, shake: 2, kick: 3, ring: 0.045, flare: 2.6, reach: 0.9, hold: 2 / 60, die: 9 / 60, walls: { power: 3.5, reach: 46, out: 33, z: 30 }, spill: { late: 100 / 60, at: [{ power: 17, reach: 19.5, east: 0, south: 2, z: 39 }, { power: 40, reach: 26, east: 0, south: 16, z: 29 }] } }
// A TRIAL with the stronger answer: each blow knocks the machine once, its own way, and it settles: px east, px south, px up off its plate, a turn about its middle in radians, the seconds it falls to a third in, and how many times its own the flare is. The fourth is the pull that takes him under. Through it the flare stands for `lastHold` seconds before it dies, so that the last of him is lit until he is gone. Each tooth ticks it `tick` px south for `tickFor` seconds. No to and fro.
const KNOCK = { tick: 0.7, tickFor: 2 / 60, blows: [{ east: 0, south: 4.5, up: 0, turn: 0, ring: 2.5 / 60, flare: 0.7 }, { east: 3.5, south: -1, up: 0, turn: 0.04, ring: 3 / 60, flare: 0.85 }, { east: -2, south: 2, up: 3, turn: -0.03, ring: 3 / 60, flare: 1 }, { east: 0, south: 7, up: 0, turn: 0, ring: 3.5 / 60, flare: 1.5 }], lastHold: 11 / 60 }
const BITE = { kick: 3.5, ring: 0.04, spit: 7, lead: 0.03, life: 0.115, long: [7, 19] as [number, number], wide: [2.2, 3.4] as [number, number], north: [14, 32] as [number, number], south: [3, 11] as [number, number], high: [8, 24] as [number, number], across: 33, drift: 8, curl: 0.55, turn: 16, fan: 2.2, print: 0.5, tip: 0.4 }
const PAPER = new THREE.Color(1, 1, 1)
const PRINT = new THREE.Color(0.3, 0.3, 0.32)
const flyAt = new THREE.Object3D()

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

// A TRIAL with the lens of the fight, which stands near enough to count the discs: each disc is its own grey, from the first to the second of its plain tone, so that the two combs do not read as a board of squares.
const UNEVEN: [number, number] = [0.38, 1]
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
  const each = col.length / Math.ceil((r.combs - first) / 2)
  g.userData.tones = [g.getAttribute('color'), new THREE.Float32BufferAttribute(col.map((v, i) => v * lerp(UNEVEN[0], UNEVEN[1], hash01(Math.floor(i / each), 3 + first, 57))), 3)]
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
  // A TRIAL: the heat deep in the mouth. A shell round each shaft that does not turn with it, bright toward the nip and dark away from it, seen only between the discs.
  const heat = (toNip: [number, number]): THREE.BufferGeometry => {
    const r = M.roller.core + 0.35
    const round = 36
    const along = 32
    const pos: number[] = []
    const col: number[] = []
    const at = (i: number, j: number): number[] => {
      const x = lerp(-M.half, M.half, i / along)
      const a = (j / round) * Math.PI * 2
      const w = Math.max(0, Math.cos(a) * toNip[0] + Math.sin(a) * toNip[1]) ** 4 * (0.45 + 0.55 * hash01(Math.floor(i / 2), 7, 91)) * Math.min(1, (1 - Math.abs(x) / M.half) / 0.2)
      return [x, Math.cos(a) * r, Math.sin(a) * r, 1.5 * w, 0.4 * w ** 1.8, 0.04 * w ** 3]
    }
    for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) {
      for (const [di, dj] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as [number, number][]) {
        const v = at(i + di, j + dj)
        pos.push(v[0]!, v[1]!, v[2]!)
        col.push(v[3]!, v[4]!, v[5]!)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return g
  }
  const glowing = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), vertexColors: true, side: THREE.DoubleSide })
  const ember = new THREE.Group()
  for (const [y, toNip] of [[M.roller.apart, [-0.97, 0.24]], [-M.roller.apart, [0.97, 0.24]]] as [number, [number, number]][]) {
    const g = heat(toNip)
    geometries.push(g)
    const shell = new THREE.Mesh(g, glowing)
    shell.position.set(0, y, M.roller.z)
    ember.add(shell)
  }
  ember.userData.glow = glowing
  stood.add(ember)
  const n = 128
  const px = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i - (n - 1) / 2, j - (n - 1) / 2) / ((n - 1) / 2)
    const lit = Math.min(1, Math.max(0, (r - 0.07) / 0.17))
    const out = Math.min(1, Math.max(0, (1 - r) / 0.12))
    px[(j * n + i) * 4 + 3] = Math.round(255 * lit * lit * (3 - 2 * lit) * out)
  }
  const tex = new THREE.DataTexture(px, n, n, THREE.RGBAFormat)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearFilter
  tex.needsUpdate = true
  const duskGeo = new THREE.PlaneGeometry(2600, 2600)
  geometries.push(duskGeo)
  const dusk = new THREE.Mesh(duskGeo, new THREE.MeshBasicMaterial({ color: srgb(0x0b0c10), map: tex, transparent: true, opacity: 0, depthWrite: false }))
  dusk.position.set(0, 0, 0.35)
  dusk.renderOrder = 1
  root.add(dusk)
  const flyGeo = new THREE.BoxGeometry(1, 1, 1)
  geometries.push(flyGeo)
  const fly = new THREE.InstancedMesh(flyGeo, studio(new THREE.MeshPhysicalMaterial({ color: srgb(0xf6f5f0), roughness: 0.8, metalness: 0, emissive: srgb(0xf1f2f5), emissiveIntensity: 0.55 })), FLY)
  fly.castShadow = true
  fly.frustumCulled = false
  fly.count = 0
  root.add(fly)
  const rig: Machine = { lift, plate, foot, body: stood, veil, north, south: southRoll, geometries, ember, dusk, fly }
  root.userData.machine = rig
  return root
}

// How far the heat in the mouth is flared by a blow, 0 to 1, from the machine's shape.
export function flareOf(s: Shape | undefined): number {
  const v = s?.v
  if (!ANSWER.on || !v || v.length <= 13 || !(v[13]! > 0)) return 0
  const blown = v[12]!
  if (blown < 0 || blown >= 9) return 0
  const hold = Math.round(v[15] ?? 0) === KNOCK.blows.length - 1 ? KNOCK.lastHold : ANSWER.hold
  const flared = 1 - Math.min(1, Math.max(0, blown - hold) / ANSWER.die)
  return flared * flared
}

// While the mouth is flared, and through the whole of the longer drag, the shoulders of the word's letters face straight up as their ink does, so that no lamp under the cover's top lights a cut. True while they do.
const LEANT = new WeakMap<object, Float32Array>()
const GRAINED = new WeakMap<object, number>()
function cuts(o: THREE.Object3D, flat: boolean): boolean {
  let page = o.parent
  while (page && !page.children.some((c) => c instanceof Sheet)) page = page.parent
  if (!page) return false
  const x = FILM_SLOT.cx - 960
  const y = 540 - FILM_SLOT.cy + M.mark.y
  let done = false
  for (const c of page.children) {
    if (!(c instanceof Sheet)) continue
    for (const m of c.members) {
      if (Math.abs(m.hold.position.x - x) > 40 || Math.abs(m.hold.position.y - y) > 14) continue
      const lean = LEANT.get(m.data)
      if (flat && !lean) {
        LEANT.set(m.data, m.data.normal.slice())
        for (let i = 0; i < m.data.normal.length; i += 3) m.data.normal.set([0, 0, 1], i)
        m.at.x = NaN
      } else if (!flat && lean) {
        m.data.normal.set(lean)
        LEANT.delete(m.data)
        m.at.x = NaN
      }
      const grain = GRAINED.get(c.material)
      if (flat && grain === undefined && c.material.normalMap) {
        GRAINED.set(c.material, c.material.normalScale.x)
        c.material.normalScale.setScalar(0)
      } else if (!flat && grain !== undefined) {
        c.material.normalScale.setScalar(grain)
        GRAINED.delete(c.material)
      }
      done = flat
    }
  }
  return done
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
  const cine = s.v && s.v.length > 4 ? s.v[3]! * stand.rise : 0
  const surge = s.v && s.v.length > 4 ? s.v[4]! : 0
  const f = Math.round(ctx.time * 60)
  const held = !!s.v && s.v.length > 13 && s.v[13]! > 0
  const blown = held ? s.v![12]! : -1
  const dying = Math.min(1, Math.max(0, (blown - RING.full) / RING.die))
  const ring = blown >= 0 && blown < 9 ? 1 - dying * dying * (3 - 2 * dying) : 0
  const more = ANSWER.on && held && blown >= 0 && blown < 9
  const amp = held ? cine * (RING.hold + RING.blow * ring * (more ? ANSWER.shake : 1)) : cine * (0.25 + 1.9 * surge)
  const side = f % 2 ? 1 : -1
  const bite = cine > 0 && s.v && s.v.length > 9 ? s.v[9]! : -1
  const kick = (bite >= 0 ? BITE.kick * Math.exp(-bite / BITE.ring) : 0) + (more ? cine * ANSWER.kick * Math.exp(-blown / ANSWER.ring) : 0)
  const flare = flareOf(s)
  const flat = flare > 0.01 || (ANSWER.on && held)
  if (flat || rig.body.userData.flat) rig.body.userData.flat = cuts(o, flat)
  const tooth = held && s.v!.length > 14 ? s.v![14]! : -1
  const knock = KNOCK.blows[Math.round(s.v?.[15] ?? 0)] ?? KNOCK.blows[0]!
  const live = more ? cine * Math.exp((-blown * Math.log(3)) / knock.ring) : 0
  const tick = tooth >= 0 && tooth < KNOCK.tickFor ? cine * KNOCK.tick * (1 - tooth / KNOCK.tickFor) : 0
  if (held && ANSWER.on) rig.lift.position.set(knock.east * live, -knock.south * live - tick - (bite >= 0 ? BITE.kick * Math.exp(-bite / BITE.ring) : 0), knock.up * live)
  else if (held) rig.lift.position.set(amp * side * (0.65 + 0.35 * Math.abs(Math.sin(f * 12.9898))), -amp * side * 0.7 * (0.65 + 0.35 * Math.abs(Math.sin(f * 78.233 + 1.3))) - kick, 0)
  else rig.lift.position.set(amp * Math.sin(f * 12.9898), amp * Math.sin(f * 78.233 + 1.3) * 0.7 - kick, 0)
  rig.lift.rotation.z = held && ANSWER.on ? knock.turn * live : 0
  const gain = more ? knock.flare : 1
  const hot = cine * ((0.3 + 0.7 * surge) * (tooth >= 0 && tooth < RING.gnashFor ? 1 + RING.gnash : 1) + ANSWER.flare * flare * gain)
  ;(rig.ember.userData.glow as THREE.MeshBasicMaterial).color.setScalar(hot * (1 + 0.1 * surge * Math.sin(f * 2.3)))
  rig.dusk.visible = false
  rig.ember.visible = cine > 0.004
  const clear = s.v && s.v.length > 8 ? s.v[8]! : 1
  if (cine > 0.01 && clear > 0.01) ctx.light({ x: FILM_SLOT.cx, y: FILM_SLOT.cy + 2, z: 27, colour: [1, 0.4, 0.07], power: 2.4 * hot * clear, reach: 52 * (1 + ANSWER.reach * flare) })
  if (flare > 0.01) {
    for (const end of [-1, 1]) ctx.light({ x: FILM_SLOT.cx + end * ANSWER.walls.out, y: FILM_SLOT.cy + 2, z: ANSWER.walls.z, colour: [1, 0.45, 0.09], power: ANSWER.walls.power * flare * gain * cine, reach: ANSWER.walls.reach })
    const spill = ANSWER.spill.at[(s.v?.[10] ?? 0) > ANSWER.spill.late ? 1 : 0]!
    ctx.light({ x: FILM_SLOT.cx + spill.east, y: FILM_SLOT.cy + spill.south, z: spill.z, colour: [1, 0.5, 0.14], power: spill.power * flare * gain * cine, reach: spill.reach })
  }
  let flown = 0
  const throwUp = (age: number, count: number, salt: number, long: [number, number], high: [number, number], wide: number): void => {
    if (age < 0) return
    for (let i = 0; i < count && flown < FLY; i++) {
      const h = (k: number): number => hash01(i, k, salt)
      const life = 0.24 + 0.18 * h(1)
      const u = (age - 0.03 * h(2)) / life
      if (u <= 0 || u >= 1) continue
      const x0 = (h(3) - 0.5) * M.half * 1.8
      const x1 = (h(4) - 0.5) * (M.dish.half - 8) * 2
      const y1 = lerp(M.dish.north - 14, M.dish.south + 14, h(5))
      const side = (h(6) - 0.5) * 2 * wide
      const e = 1 - (1 - u) ** 2
      flyAt.position.set(lerp(x0, x1, e) + side * Math.sin(Math.PI * u), lerp(M.cover.south - 2, y1, e) - wide * 0.6 * h(7) * Math.sin(Math.PI * u), lerp(14, M.dish.floor + 1, u) + lerp(high[0], high[1], h(8)) * Math.sin(Math.PI * u) ** 0.8)
      flyAt.rotation.set(age * (4 + 9 * h(9)), age * (3 + 8 * h(10)), h(11) * 6.28 + age * 5)
      const fade = Math.min(1, (1 - u) / 0.12)
      flyAt.scale.set(M.strips.wide * 0.7 * fade, lerp(long[0], long[1], h(12)) * fade, 0.12)
      flyAt.updateMatrix()
      rig.fly.setMatrixAt(flown++, flyAt.matrix)
    }
  }
  if (cine > 0 && s.v && s.v.length > 6) {
    throwUp(s.v[5]!, 40, 71, [5, 17], [12, 46], 30)
    throwUp(s.v[6]!, 10, 73 + Math.round(s.v[7] ?? 0), [3, 9], [8, 30], 22)
  }
  const grey: number[] = []
  if (bite >= 0) {
    for (let i = 0; i < BITE.spit && flown + 6 <= FLY; i++) {
      const h = (k: number): number => hash01(i, k, 79)
      const u = (bite + BITE.lead) / (BITE.life * (0.85 + 0.3 * h(1)))
      if (u >= 1) continue
      const out = Math.sin(Math.PI * u ** 0.8) ** 0.6
      const side = i % 2 ? 1 : -1
      const up = i % 7 < 3
      const x = Math.max(-BITE.across, Math.min(BITE.across, side * BITE.across * (0.15 + 0.85 * h(3)) + BITE.drift * (h(11) - 0.5) * out))
      const y = up ? lerp(BITE.north[0], BITE.north[1], h(4)) * out : -1 - lerp(BITE.south[0], BITE.south[1], h(4)) * out
      const z = M.throat.top + 3 + lerp(BITE.high[0], BITE.high[1], h(5)) * out
      const long = lerp(BITE.long[0], BITE.long[1], h(10)) / 3
      const wide = lerp(BITE.wide[0], BITE.wide[1], h(9))
      const a = (up ? side * (0.5 - 1.1 * h(8)) : Math.PI / 2 + BITE.fan * (h(8) - 0.5)) + bite * BITE.turn * (h(14) - 0.5) * 2
      const curl = BITE.curl * (0.6 + 0.4 * h(2)) * (h(6) < 0.5 ? -1 : 1)
      const rx = BITE.tip * Math.sin(bite * (9 + 14 * h(6)) + 6.28 * h(12))
      const ry = BITE.tip * Math.sin(bite * (6 + 10 * h(7)) + 6.28 * h(13))
      const fade = Math.min(1, (1 - u) / 0.12)
      const lined = i % 2 === 0
      for (let k = -1; k <= 1; k++) {
        const at = a + k * curl
        const px = x + k * (long / 2) * (-Math.sin(a) - Math.sin(at))
        const py = y + k * (long / 2) * (Math.cos(a) + Math.cos(at))
        flyAt.rotation.set(rx, ry, at)
        flyAt.position.set(px, py, z + k * curl * 1.2)
        flyAt.scale.set(wide * fade, (long + 0.4) * fade, 0.15)
        flyAt.updateMatrix()
        rig.fly.setMatrixAt(flown++, flyAt.matrix)
        if (lined) {
          flyAt.position.set(px + Math.cos(at) * wide * 0.2, py + Math.sin(at) * wide * 0.2, z + k * curl * 1.2 + 0.12)
          flyAt.scale.set(BITE.print * fade, long * 0.86 * fade, 0.15)
          flyAt.updateMatrix()
          grey.push(flown)
          rig.fly.setMatrixAt(flown++, flyAt.matrix)
        }
      }
    }
  }
  const haul = cine > 0 && s.v && s.v.length > 11 ? s.v[10]! : -1
  if (haul >= 0 && haul < NIP.life) {
    const no = Math.round(s.v![11]!)
    const count = NIP.least + Math.floor(hash01(no, 0, 83) * (NIP.most - NIP.least + 0.999))
    for (let i = 0; i < count && flown < FLY; i++) {
      const h = (k: number): number => hash01(i, k, 83 + no)
      const u = haul / (NIP.life * (0.8 + 0.2 * h(1)))
      if (u >= 1) continue
      const side = i % 2 ? 1 : -1
      const up = Math.sin(Math.PI * u) ** 0.7
      flyAt.position.set(side * (NIP.half * lerp(NIP.from, NIP.to, h(2)) + NIP.out * h(3) * u), (h(4) - 0.5) * 3 * u, M.throat.top + 1 + lerp(NIP.high[0], NIP.high[1], h(5)) * up)
      flyAt.rotation.set(haul * (20 + 30 * h(6)), haul * (14 + 20 * h(7)), h(8) * 6.28 + haul * 18)
      const fade = Math.min(1, (1 - u) / 0.2)
      flyAt.scale.set(lerp(NIP.thin[0], NIP.thin[1], h(9)) * fade, lerp(NIP.long[0], NIP.long[1], h(10)) * fade, 0.15)
      flyAt.updateMatrix()
      rig.fly.setMatrixAt(flown++, flyAt.matrix)
    }
  }
  rig.fly.count = flown
  rig.fly.instanceMatrix.needsUpdate = true
  for (let i = 0; i < flown; i++) rig.fly.setColorAt(i, grey.includes(i) ? PRINT : PAPER)
  if (rig.fly.instanceColor) rig.fly.instanceColor.needsUpdate = true
  const turn = s.v && s.v.length > 1 ? s.v[1]! : ctx.time * 9
  for (const roll of [rig.north, rig.south]) {
    const discs = (roll.children[0] as THREE.Mesh).geometry
    const tone = (discs.userData.tones as THREE.BufferAttribute[])[cine > 0.5 ? 1 : 0]!
    if (discs.getAttribute('color') !== tone) discs.setAttribute('color', tone)
  }
  rig.north.rotation.x = turn
  rig.south.rotation.x = -turn
  heated.gain.value = cine > 0.5 ? HEATED.gain * Math.min(HEATED.most, hot) : 0
  const pulled = cine > 0.5 && ANSWER.on && held && Math.round(s.v?.[15] ?? 0) === KNOCK.blows.length - 1 ? s.v![12]! * 60 : -1
  heated.shade.value = pulled < 0 ? 0 : SHADED.by * smooth((pulled - SHADED.in[0]) / (SHADED.in[1] - SHADED.in[0])) * (1 - smooth((pulled - SHADED.out[0]) / (SHADED.out[1] - SHADED.out[0])))
  if (heated.gain.value > 0) {
    rig.body.updateWorldMatrix(true, false)
    heated.frame.value.copy(rig.body.matrixWorld).invert()
  }
}

export function dropMachine(o: THREE.Object3D): void {
  const rig = o.userData.machine as Machine | undefined
  if (rig) for (const g of rig.geometries) g.dispose()
}
