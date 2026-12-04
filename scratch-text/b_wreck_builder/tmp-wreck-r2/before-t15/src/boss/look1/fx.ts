import * as THREE from 'three'
import type { BossView } from '../view'
import type { Emitter } from '../../real/types'
import { hash01 } from '../../core/random'
import { CANNON, FEET, GUN, HATCH, HIPS, PAGE_BTN, SHIELD } from './numbers'
import { BREAKS, FALL, FORM, GONE, K, LEFT, SIZE, TAIL, WORDS_FILM, leftLie, leftPlates, THROW, TIMES, bigMuzzleOf, flight, clamp01, kick, lin, mix, muzzleOf, outCubic, prog, smooth, type LookOptions, type Pose } from './pose'
import { CAP, capped } from '../film/cap'
import { boxAt, crackStar, joined, lookKit, mesh, pillOutline, ringPlate, THROUGH } from './kit'
import { mayWait } from '../slices'
import { BRACE, lookFrameNow, recoilAt } from '../film/act'
import { SLAM } from '../film/breaks'
import { CUE, filmFrameNow } from '../film/cues'
import { roomLightNow } from '../../arena/roomlight'
import { dayBack } from '../film/day'

// Everything round the body: the broken socket, the cracks where he lands, chunks, dust and smoke, bullets, flashes, the beam.
// All of it is a pure function of the view and the seed: a puff's age is read from the view's own clocks, never kept.

export type Level = 'low' | 'medium' | 'high' | null

export interface Fx {
  object: THREE.Object3D
  pose(view: BossView, p: Pose, light?: (e: Emitter) => void): void
  setLevel(level: Level): void
  dispose(): void
}

const ORANGE: [number, number, number] = [1, 0.42, 0.1]
const HOT: [number, number, number] = [1, 0.82, 0.55]
const FILM_HURT = { size: 16, frames: 3, strong: 2, fps: 30 } as const
const FILM_BLOW = { slam: 1, down: 1.5, life: 1.2, dust: 22, speed: 520, size: 96, from: 130, sparks: 30, fly: 760 } as const
const FILM_LIT = { core: { z: 52, colour: [1, 0.46, 0.12] as [number, number, number], power: [0.9, 2.2], reach: 520 } } as const
const DUST: [number, number, number] = [0.42, 0.4, 0.37]
const SMOKE: [number, number, number] = [0.018, 0.018, 0.02]
const STEAM: [number, number, number] = [0.56, 0.57, 0.59]
const DUSK = [0.38, 0.2, 0.1] as const
const SHADE: [number, number, number] = [0.05, 0.048, 0.045]
const SOOT: [number, number, number] = [0.006, 0.006, 0.006]
export const SOOTED = { chunks: 0.1, scraps: 0.3, by: 0.1 } as const
export const OFF_CAP = { fade: 0.5, lift: 0.5, near: 240, pace: 26, reach: 0.45, small: 0.6 } as const
export const offCap = (x: number, y: number, r: number, bx: number, by: number): boolean => {
  const [w0, w1, w2, w3] = WORDS_FILM.box
  const hit = (cx: number, cy: number, hw: number, hh: number): boolean => Math.abs(x - cx) < hw + r && Math.abs(y - cy) < hh + r
  return hit(bx, by, SIZE.button.w / 2, SIZE.button.h / 2) || hit((w0 + w1) / 2 - 960, 540 - (w2 + w3) / 2, (w1 - w0) / 2 + WORDS_FILM.off, (w3 - w2) / 2 + WORDS_FILM.off)
}
export const outOf = (x: number, y: number, dx: number, dy: number, r: number, bx: number, by: number): number => {
  const hw = SIZE.button.w / 2 + r, hh = SIZE.button.h / 2 + r
  if (Math.abs(x - bx) >= hw || Math.abs(y - by) >= hh) return 0
  const tx = dx === 0 ? Infinity : ((dx > 0 ? hw : -hw) - (x - bx)) / dx
  const ty = dy === 0 ? Infinity : ((dy > 0 ? hh : -hh) - (y - by)) / dy
  return Math.min(tx, ty)
}
export const hatchSteam = (gone: number, film: boolean): number => (film ? 1 - smooth(lin(gone, GONE.hull[0], GONE.hull[1])) : 1)
export const pushOff = (x: number, y: number, w: number, h: number, bx: number, by: number): [number, number, number] => {
  const [w0, w1, w2, w3] = WORDS_FILM.box
  let k = 1
  for (const [cx, cy, hw, hh] of [[bx, by, SIZE.button.w / 2, SIZE.button.h / 2], [(w0 + w1) / 2 - 960, 540 - (w2 + w3) / 2, (w1 - w0) / 2 + WORDS_FILM.off, (w3 - w2) / 2 + WORDS_FILM.off]] as const) {
    const ox = Math.abs(x - cx) - hw, oy = Math.abs(y - cy) - hh
    const out = ox > 0 || oy > 0
    const d = out ? Math.hypot(Math.max(ox, 0), Math.max(oy, 0)) : Math.max(ox, oy)
    const r = Math.max(w, h) * OFF_CAP.reach * k
    if (d >= r) continue
    const s = Math.min(1, Math.max(OFF_CAP.small, d / r))
    k *= s
    const sx = x < cx ? -1 : 1, sy = y < cy ? -1 : 1
    const wide = Math.abs(x - cx) > Math.abs(y - cy)
    const nx = out ? (sx * Math.max(ox, 0)) / d : wide ? sx : 0
    const ny = out ? (sy * Math.max(oy, 0)) / d : wide ? 0 : sy
    const far = out ? d : wide ? ox : oy
    x += nx * (r * s - far)
    y += ny * (r * s - far)
  }
  return [x, y, k]
}
export const driftOff = (x: number, y: number, bx: number, by: number): [number, number] => {
  const [w0, w1, w2, w3] = WORDS_FILM.box
  let dx = 5, dy = OFF_CAP.pace
  for (const [cx, cy] of [[bx, by], [(w0 + w1) / 2 - 960, 540 - (w2 + w3) / 2]] as const) {
    const far = Math.hypot(x - cx, y - cy) || 1
    const k = smooth(clamp01(1 - (far - OFF_CAP.near / 2) / (OFF_CAP.near / 2)))
    dx += (((x - cx) / far) * OFF_CAP.pace - dx) * k
    dy += (((y - cy) / far) * OFF_CAP.pace - dy) * k
  }
  return [dx, dy]
}

// The cells of a picture, painted once and kept: every boss made after has the same.
const painted = new Map<string, Uint8Array>()
function cells(name: string, alpha: (u: number, v: number) => number, n: number): Uint8Array {
  let data = painted.get(name)
  if (data) return data
  mayWait()
  data = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = clamp01(alpha(((i + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1))
    const k = (j * n + i) * 4
    data[k] = 255
    data[k + 1] = 255
    data[k + 2] = 255
    data[k + 3] = Math.round(a * 255)
  }
  painted.set(name, data)
  return data
}

function texture(name: keyof typeof PICTURES): THREE.DataTexture {
  const [alpha, n] = PICTURES[name]
  const t = new THREE.DataTexture(cells(name, alpha, n), n, n, THREE.RGBAFormat)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

const blob = (u: number, v: number): number => { const r = Math.hypot(u, v); return r >= 1 ? 0 : Math.pow(1 - r * r, 2) }
const noise = (x: number, y: number, seed: number): number => {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const fx = x - i
  const fy = y - j
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const a = hash01(i, j, seed)
  const b = hash01(i + 1, j, seed)
  const c = hash01(i, j + 1, seed)
  const d = hash01(i + 1, j + 1, seed)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}
// A puff: a soft ball whose edge is eaten by lumps, so it reads as smoke and not as a blurred dot.
const puff = (u: number, v: number): number => {
  const r = Math.hypot(u, v)
  if (r >= 1) return 0
  const n = 0.6 * noise(u * 2.6 + 9, v * 2.6 + 9, 71) + 0.4 * noise(u * 6.1 + 3, v * 6.1 + 3, 72)
  return clamp01((1 - r * r) * 1.9 - n * 1.25) * (1 - r * r * r * r)
}
const ring = (u: number, v: number): number => { const r = Math.hypot(u, v); return Math.exp(-Math.pow((r - 0.8) / 0.09, 2)) }
const bar = (_u: number, v: number): number => Math.pow(Math.max(0, 1 - v * v), 1.5)
const PICTURES = { blob: [blob, 64], puff: [puff, 128], ring: [ring, 128], bar: [bar, 32] } as const

// The four pictures of his smoke and fire painted ahead, for a making in parts (see slices).
export function fxPictures(): void {
  for (const name of Object.keys(PICTURES) as (keyof typeof PICTURES)[]) cells(name, PICTURES[name][0], PICTURES[name][1])
}

// Flat pictures facing up, many in one draw: each has a place, a size, a turn, a colour and a strength.
class Sprites {
  mesh: THREE.InstancedMesh
  private n = 0
  private m = new THREE.Matrix4()
  private s = new THREE.Vector3()
  private c = new THREE.Color()
  private fade: THREE.InstancedBufferAttribute | null = null
  constructor(private max: number, map: THREE.Texture, private additive: boolean, order: number, depth = true) {
    const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: depth, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: true })
    const geo = new THREE.PlaneGeometry(1, 1)
    if (!additive) {
      this.fade = new THREE.InstancedBufferAttribute(new Float32Array(max), 1)
      geo.setAttribute('aFade', this.fade)
      mat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFade;\nvarying float vFade;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;')
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFade;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vFade;')
      }
      mat.customProgramCacheKey = () => 'bosslook-fade'
    }
    this.mesh = new THREE.InstancedMesh(geo, mat, max)
    this.mesh.frustumCulled = false
    this.mesh.castShadow = false
    this.mesh.receiveShadow = false
    this.mesh.renderOrder = order
    this.mesh.userData.order = true
    this.mesh.setColorAt(0, this.c.setRGB(1, 1, 1))
    this.mesh.count = 0
  }
  begin(): void { this.n = 0 }
  add(x: number, y: number, z: number, w: number, h: number, turn: number, colour: [number, number, number], a: number): void {
    if (this.n >= this.max || a <= 0.003 || w <= 0 || h <= 0) return
    this.m.makeRotationZ(turn).scale(this.s.set(w, h, 1)).setPosition(x, y, z)
    this.mesh.setMatrixAt(this.n, this.m)
    const k = this.additive ? a : 1
    this.mesh.setColorAt(this.n, this.c.setRGB(colour[0] * k, colour[1] * k, colour[2] * k))
    if (this.fade) this.fade.setX(this.n, Math.min(1, a))
    this.n++
  }
  end(): void {
    this.mesh.count = this.n
    this.mesh.visible = this.n > 0
    this.mesh.instanceMatrix.needsUpdate = true
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
    if (this.fade) this.fade.needsUpdate = true
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose() }
}

// Solid bits, many in one draw.
class Bits {
  mesh: THREE.InstancedMesh
  private n = 0
  private m = new THREE.Matrix4()
  private q = new THREE.Quaternion()
  private e = new THREE.Euler()
  private v = new THREE.Vector3()
  private s = new THREE.Vector3()
  private c = new THREE.Color()
  constructor(private max: number, geo: THREE.BufferGeometry, mat: THREE.Material, shadow: boolean) {
    this.mesh = new THREE.InstancedMesh(geo, mat, max)
    this.mesh.frustumCulled = false
    this.mesh.castShadow = shadow
    this.mesh.receiveShadow = shadow
    this.mesh.count = 0
  }
  begin(): void { this.n = 0 }
  add(x: number, y: number, z: number, sx: number, sy: number, sz: number, rx: number, ry: number, rz: number): void {
    if (this.n >= this.max) return
    this.m.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), this.s.set(sx, sy, sz))
    this.mesh.setMatrixAt(this.n++, this.m)
  }
  end(): void { this.mesh.count = this.n; this.mesh.visible = this.n > 0; this.mesh.instanceMatrix.needsUpdate = true }
  tint(k: number): void {
    for (let i = 0; i < this.n; i++) this.mesh.setColorAt(i, this.c.setScalar(k))
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
  dispose(): void { this.mesh.geometry.dispose() }
}

function chunkGeo(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 0)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const k = 0.72 + 0.5 * hash01(Math.round(p.getX(i) * 7), Math.round(p.getY(i) * 7), Math.round(p.getZ(i) * 7) + 3)
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k * 0.6)
  }
  g.computeVertexNormals()
  return g
}

// Scraps in the finishing blast: seconds each is seen, page px a second down the beam, page px to the side.
const CRACKS = { least: 0.7, most: 1.3, gone: [0.12, 0.42] }
const SCRAP = { life: 0.75 }
// The white flash at the hull's break: held small, short and low so the hull's parts are seen as they go.
const CORE = { seconds: 0.08, size: 170, z: 40, strong: 1.3 } as const
// Plates the beam strips from the hull from the strike until it comes apart: how long one is carried, the px a second it leaves with and gathers each second, the px over the ground it rides at.
// What each of the five blows throws down the beam: flat plates of unlike outline, dark steel with a hot rim, carried downstream inside the tube and out of its far end, a `sides` share of them out through its wall. `share`: how many a blow throws for each chunk of the level. `life` in seconds, `speed` and `more` px a second along the beam and how it gathers, `from`: where they start, px along the beam from the body's middle (past the Submit button's far end, so none lies over its word), px across and the height over the ground, `out`: px a second across and up for those that leave through the wall, `slow`: their share of the speed along the beam, `size` px, `long`: how much longer a strip is than a plate, `thin`: a plate's thickness as a share of its size, `spin` radians a second, `edge`: the hot rim as a share of the plate, `heat`: the least and the most a plate's rim glows, `cut`: how far from its middle a plate's two slanted cuts lie.
export const CARRIED = { share: 1, life: 0.72, speed: [1100, 1900], more: 1.2, from: [[220, 380], 90, [44, 168]], sides: 0.46, slow: 0.4, out: [[240, 460], [160, 420]], size: [34, 100], long: 1.6, thin: [0.06, 0.14], spin: [5, 13], dark: [0.03, 0.03, 0.036], steel: [0.17, 0.18, 0.21], hot: [[1.5, 0.42, 0.06], [2, 1, 0.35]], heat: [0.15, 0.9], edge: 0.05, cut: [0.1, 0.34] } as const
function carriedMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, toneMapped: false, fog: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vView; varying vec3 vNormal; varying vec3 vAt; varying vec2 vKind;
      void main() {
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vView = -mvPosition.xyz;
        vNormal = normalMatrix * mat3(instanceMatrix) * normal;
        vAt = position;
        float shape = length(instanceMatrix[1].xyz) / max(length(instanceMatrix[0].xyz), 0.0001);
        vKind = vec2(fract(shape * 91.7), fract(shape * 37.3));
        gl_Position = projectionMatrix * mvPosition;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vView; varying vec3 vNormal; varying vec3 vAt; varying vec2 vKind;
      void main() {
        float turn = vKind.x * 6.2832;
        float one = ${CARRIED.cut[0].toFixed(2)} + ${(CARRIED.cut[1] - CARRIED.cut[0]).toFixed(2)} * vKind.y - dot(vAt.xy, vec2(cos(turn), sin(turn)));
        float two = ${CARRIED.cut[1].toFixed(2)} - ${(CARRIED.cut[1] - CARRIED.cut[0]).toFixed(2)} * vKind.x - dot(vAt.xy, vec2(cos(turn + 2.2 + vKind.y), sin(turn + 2.2 + vKind.y)));
        float rim = min(min(one, two), min(0.5 - abs(vAt.x), 0.5 - abs(vAt.y)));
        if (rim < 0.0) discard;
        float hot = (1.0 - smoothstep(0.0, ${CARRIED.edge.toFixed(2)}, rim)) * (${CARRIED.heat[0].toFixed(2)} + ${(CARRIED.heat[1] - CARRIED.heat[0]).toFixed(2)} * vKind.y);
        float face = pow(abs(dot(normalize(vNormal), normalize(vView))), 2.0);
        vec3 body = mix(vec3(${CARRIED.dark.map((v) => v.toFixed(3)).join(', ')}), vec3(${CARRIED.steel.map((v) => v.toFixed(3)).join(', ')}), face);
        vec3 glow = mix(vec3(${CARRIED.hot[0].map((v) => v.toFixed(2)).join(', ')}), vec3(${CARRIED.hot[1].map((v) => v.toFixed(2)).join(', ')}), hot * hot);
        gl_FragColor = vec4(mix(body, glow, hot), 1.0);
      }`
  })
}
const STRIP = { life: 0.7, speed: [260, 2400], high: [26, 120] } as const
export const POPS = { wide: 0.5, strong: 0.2 } as const
const COUNTS = { low: { chunks: 10, puffs: 40, lamps: 2 }, medium: { chunks: 18, puffs: 90, lamps: 5 }, high: { chunks: 26, puffs: 150, lamps: 8 }, film: { chunks: 26, puffs: 150, lamps: 10 } }

export function makeFx(o: LookOptions, level0: Level): Fx {
  const kit = lookKit()
  const object = new THREE.Group()
  object.name = 'boss-look1-fx'
  let level: Level = level0
  const budget = (): { chunks: number; puffs: number; lamps: number } => COUNTS[level ?? 'film']

  const tex = { blob: texture('blob'), puff: texture('puff'), ring: texture('ring'), bar: texture('bar') }
  const soft = new Sprites(260, tex.puff, false, 40, false)
  const shade = new Sprites(130, tex.puff, false, 39)
  const marks = new Sprites(8, tex.ring, false, 45, false)
  shade.mesh.userData.endsAtSlab = true
  marks.mesh.userData.endsAtSlab = true
  const lit = (c: [number, number, number], k: number): [number, number, number] => [Math.min(1, c[0] * k + 0.003), Math.min(1, c[1] * k + 0.003), Math.min(1, c[2] * k + 0.003)]
  // Each puff is laid twice, a darker underside and a lighter top pushed toward the light, and throws a faint shade on the ground: that is all its volume.
  let dusk = 0
  const cap = { film: false, off: 0, x: 0, y: 0 }
  const dusky = (c: [number, number, number]): [number, number, number] => [c[0] * (1 - (1 - DUSK[0]) * dusk), c[1] * (1 - (1 - DUSK[1]) * dusk), c[2] * (1 - (1 - DUSK[2]) * dusk)]
  const smoke = {
    add(x: number, y: number, z: number, w: number, h: number, turn: number, colour: [number, number, number], a: number): void {
      if (cap.off > 0 && offCap(x, y, Math.max(w, h) / 2 + z * OFF_CAP.lift, cap.x, cap.y)) a *= 1 - cap.off
      if (a <= 0.003) return
      if (z > 6 && !(cap.off > 0 && offCap(x + z * 0.32, y - z * 0.42, Math.max(w, h) * 0.575, cap.x, cap.y))) shade.add(x + z * 0.32, y - z * 0.42, 1.2, w * 1.15, h * 1.15, turn, SHADE, a * 0.3)
      const tone = dusk > 0 ? dusky(colour) : colour
      soft.add(x + w * 0.05, y - h * 0.05, z, w, h, turn, lit(tone, 0.55), a)
      soft.add(x - w * 0.07, y + h * 0.07, z + 0.4, w * 0.8, h * 0.8, turn + 1.7, lit(tone, 1.5), a * 0.85)
    },
    begin: (): void => { dusk = filmFrameNow() === null ? 0 : roomLightNow(); soft.begin(); shade.begin() }, end: (): void => { soft.end(); shade.end() }, dispose: (): void => { soft.dispose(); shade.dispose() }, mesh: soft.mesh
  }
  const glow = new Sprites(160, tex.blob, true, 50)
  const rings = new Sprites(24, tex.ring, true, 51)
  const bars = new Sprites(96, tex.bar, true, 52)
  capped(soft.mesh.material as THREE.Material, true, true)
  for (const q of [glow, rings, bars]) capped(q.mesh.material as THREE.Material, true)
  const chunks = new Bits(64, chunkGeo(), kit.ceramic, true)
  chunks.mesh.userData.endsAtSlab = true
  const shards = new Bits(40, new THREE.TetrahedronGeometry(1, 0), kit.glassShard, true)
  const ballMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 0.36, 0.05) })
  const balls = new Bits(96, new THREE.IcosahedronGeometry(1, 2), ballMat, true)
  const scraps = new Bits(176, new THREE.CylinderGeometry(1, 1, 0.3, 3).rotateX(Math.PI / 2), kit.scorched, true)
  balls.mesh.receiveShadow = false
  const carriedMat = carriedMaterial()
  const carried = new Bits(Math.ceil(COUNTS.film.chunks * CARRIED.share) * BREAKS.length, new THREE.BoxGeometry(1, 1, 1), carriedMat, false)
  carried.mesh.renderOrder = THROUGH.order + 0.1
  carried.mesh.userData.order = carried.mesh.renderOrder

  // The ground he breaks: the socket and the cracks where he lands.
  const sx = o.socket.x - 960
  const sy = 540 - o.socket.y
  const ground = new THREE.Group()
  ground.userData.endsAtSlab = true
  const hw = PAGE_BTN.w / 2
  const hh = PAGE_BTN.h / 2
  const socket = new THREE.Group()
  socket.position.set(sx, sy, 0)
  const hole = mesh(joined([ringPlate(pillOutline(PAGE_BTN.w + 4, PAGE_BTN.h + 4, 22, 6), pillOutline(PAGE_BTN.w - 14, PAGE_BTN.h - 14, 16, 6).reverse(), 0.5, 0), boxAt(-hw + 6, -hh + 6, 0.02, hw - 6, hh - 6, 0.3, 0)]), kit.bore, false, true)
  const lip = mesh(ringPlate(pillOutline(PAGE_BTN.w + 22, PAGE_BTN.h + 22, 30, 6), pillOutline(PAGE_BTN.w + 2, PAGE_BTN.h + 2, 21, 6).reverse(), 3.2, 1.4), kit.ceramic, true, true)
  const socketCracks = mesh(crackStar(o.seed + 1, 13, (a) => [Math.cos(a) * (hw + 8), Math.sin(a) * (hh + 8)], 150, 2.6), kit.crack, false, false)
  socketCracks.position.z = 0.25
  socket.add(hole, lip, socketCracks)
  ground.add(socket)
  const hx = o.home.x - 960
  const hy = 540 - o.home.y
  const landCracks = mesh(crackStar(o.seed + 2, 10, (a) => [Math.cos(a) * 70, Math.sin(a) * 34], 44, 2), kit.crack, false, false)
  landCracks.position.set(hx, hy, 0.25)
  ground.add(landCracks)
  const footCracks = FEET.map(([fx, fy], i) => {
    const c = Math.cos(-o.home.heading)
    const s = Math.sin(-o.home.heading)
    const m = mesh(crackStar(o.seed + 10 + i, 9, (a) => [Math.cos(a) * 15, Math.sin(a) * 15], 42, 1.9), kit.crack, false, false)
    m.position.set(hx + (fx * c - fy * s) * K, hy + (fx * s + fy * c) * K, 0.25)
    ground.add(m)
    return m
  })
  object.add(ground, chunks.mesh, shards.mesh, balls.mesh, scraps.mesh, carried.mesh, shade.mesh, smoke.mesh, marks.mesh, glow.mesh, rings.mesh, bars.mesh)

  const rnd = (i: number, j: number): number => hash01(i, j, o.seed)

  const burn = (x: number, y: number, z: number, w: number, h: number, turn: number, a: number): void => {
    if (!cap.film) { soft.add(x, y, z, w, h, turn, SOOT, a); return }
    const [px, py, k] = pushOff(x, y, w, h, cap.x, cap.y)
    soft.add(px, py, z, w * k, h * k, turn, SOOT, a)
  }
  // A burst of puffs thrown out from a place at one moment; `age` is the time since.
  const burst = (x: number, y: number, z: number, age: number, n: number, id: number, speed: number, size: number, life: number, colour: [number, number, number], strength: number, ring0 = 0, squash = 1): void => {
    if (age < 0 || age >= life * 1.3) return
    for (let i = 0; i < n; i++) {
      const l = life * (0.7 + 0.6 * rnd(id + i, 21))
      if (age >= l) continue
      const u = age / l
      const a = ((i + rnd(id + i, 22)) / n) * Math.PI * 2
      const d = ring0 + speed * (0.5 + 0.8 * rnd(id + i, 23)) * l * outCubic(u)
      const s = size * (0.6 + 0.8 * rnd(id + i, 24)) * (0.45 + 1.1 * outCubic(u))
      smoke.add(x + Math.cos(a) * d, y + Math.sin(a) * d * squash, z + 6 + 30 * u, s, s, rnd(id + i, 25) * 6.28, colour, strength * (1 - u) * Math.min(1, u * 8 + 0.3))
    }
  }
  // A steady plume from a place: puffs born on the view's clock, drifting one way as they rise.
  const plume = (x: number, y: number, z: number, now: number, every: number, life: number, id: number, size: number, colour: [number, number, number], strength: number, dx = 14, dy = 22): void => {
    if (strength <= 0) return
    const last = Math.floor(now / every)
    for (let k = last; k > last - Math.ceil(life / every) - 1; k--) {
      const age = now - k * every
      if (age < 0 || age >= life) continue
      const u = age / life
      const j = (rnd(k + id * 977, 31) - 0.5) * 2
      const s = size * (0.5 + 1.5 * u) * (0.8 + 0.4 * rnd(k + id * 977, 32))
      smoke.add(x + (dx + 10 * j) * u * life, y + (dy + 8 * j) * u * life, z + 6 + 34 * u, s, s, rnd(k + id * 977, 33) * 6.28, colour, strength * Math.sin(Math.PI * Math.pow(u, 0.6)) * 0.9)
    }
  }
  // Sparks thrown from a place at one moment.
  const sparks = (x: number, y: number, z: number, age: number, n: number, id: number, speed: number, life: number, colour: [number, number, number], strength: number, dir = 0, spread = Math.PI): void => {
    if (age < 0 || age >= life) return
    for (let i = 0; i < n; i++) {
      const l = life * (0.5 + 0.5 * rnd(id + i, 41))
      if (age >= l) continue
      const u = age / l
      const a = dir + (rnd(id + i, 42) - 0.5) * 2 * spread
      const v = speed * (0.4 + 0.9 * rnd(id + i, 43))
      const d = v * l * (u - 0.4 * u * u)
      const len = Math.max(3, v * 0.035 * (1 - u))
      bars.add(x + Math.cos(a) * d, y + Math.sin(a) * d, z + 4, len, 2.4, a, colour, strength * (1 - u))
    }
  }
  const flash = (x: number, y: number, z: number, size: number, colour: [number, number, number], strength: number): void => {
    glow.add(x, y, z, size, size, 0, colour, strength)
    glow.add(x, y, z + 0.5, size * 0.45, size * 0.45, 0, [1, 1, 1], strength * 0.8)
  }
  const fromBody = (p: Pose, x: number, y: number): [number, number] => {
    const c = Math.cos(p.body.yaw)
    const s = Math.sin(p.body.yaw)
    const bx = (x + p.body.x) * K
    const by = (y + p.body.y) * K
    return [p.x + bx * c - by * s, p.y + bx * s + by * c]
  }

  const pose = (view: BossView, p: Pose, light?: (e: Emitter) => void): void => {
    const b = view.boss
    const now = view.time
    const f = clamp01(b.form)
    const t = clamp01(b.turret)
    const beaten = clamp01(b.beaten)
    const n = budget()
    let lamps = 0
    const lamp = (x: number, y: number, z: number, colour: [number, number, number], power: number, reach: number): void => {
      if (!light || power <= 0.01 || lamps >= n.lamps) return
      lamps++
      light({ x: x + 960, y: 540 - y, z, colour, power, reach })
    }
    smoke.begin(); marks.begin(); glow.begin(); rings.begin(); bars.begin(); chunks.begin(); shards.begin(); balls.begin(); scraps.begin(); carried.begin()

    // The forming.
    const tf = f * TIMES.form
    const shown = p.shown && (o.ground || o.pit)
    ground.visible = shown
    socket.visible = o.pit
    landCracks.visible = false
    if (shown) {
      const open = prog(f, 0, FORM.launch + 0.01)
      hole.visible = f >= FORM.launch
      lip.visible = f >= FORM.launch
      socketCracks.scale.setScalar(0.25 + 0.75 * open)
      landCracks.visible = o.ground && f >= FORM.land && p.gone < CRACKS.gone[1]
      landCracks.scale.setScalar((0.5 + 0.5 * outCubic(lin(f, FORM.land, FORM.land + 0.03))) * (1 - 0.8 * smooth(lin(p.gone, CRACKS.gone[0], CRACKS.gone[1]))))
      footCracks.forEach((m, i) => {
        const at = FORM.legs[i]! + FORM.legTime
        const leg = p.legs[i]!
        m.visible = o.ground && f >= at && leg.lift < 0.5 && p.gone < CRACKS.gone[1]
        m.position.x = leg.planted[0]
        m.position.y = leg.planted[1]
        m.scale.setScalar((f >= 1 ? 1 - 0.6 * leg.lift * 2 : 0.4 + 0.6 * outCubic(lin(f, at, at + 0.03))) * (CRACKS.least + (CRACKS.most - CRACKS.least) * rnd(i, 140)) * (1 - 0.8 * smooth(lin(p.gone, CRACKS.gone[0], CRACKS.gone[1]))))
      })
    }
    const filmed = lookFrameNow()
    const penned = filmed === null
    cap.off = filmed !== null && p.shown && p.gone >= 1 ? smooth(clamp01(p.after / OFF_CAP.fade)) : 0
    cap.film = filmed !== null
    cap.x = p.x
    cap.y = p.y
    socketCracks.visible = penned
    if (!penned) { landCracks.visible = false; for (const m of footCracks) m.visible = false }
    if (p.shown && f > 0) {
      const launch = tf - FORM.launch * TIMES.form
      const land = tf - FORM.land * TIMES.form
      if (f < FORM.launch) {
        const q = f / FORM.launch
        for (let i = 0; i < 6; i++) {
          const a = rnd(i, 51) * 6.28
          const s = 10 + 22 * q
          smoke.add(sx + Math.cos(a) * (hw + 6) * (0.6 + 0.5 * rnd(i, 52)), sy + Math.sin(a) * (hh + 8), 3, s, s, 0, DUST, 0.5 * q)
        }
        glow.add(sx, sy, 16, PAGE_BTN.w * 1.5, PAGE_BTN.h * 2.6, 0, ORANGE, 0.35 * q * q)
      }
      if (launch >= 0) {
        const all = n.chunks
        for (let i = 0; i < all; i++) {
          const first = i < Math.ceil(all * 0.62)
          const age = first ? launch : land
          if (age < 0) continue
          const a = rnd(i, 61) * 6.28
          const v = (first ? 150 : 110) * (0.35 + rnd(i, 62))
          const vz = (first ? 260 : 170) * (0.5 + 0.8 * rnd(i, 63))
          const g = 900
          const air = (2 * vz) / g
          const tt = Math.min(age, air)
          const cx0 = first ? sx + Math.cos(a) * hw * 0.8 : hx + Math.cos(a) * 80
          const cy0 = first ? sy + Math.sin(a) * hh * 0.8 : hy + Math.sin(a) * 44
          const size = (first ? 8.5 : 5) * (0.5 + rnd(i, 64))
          const more = filmed === null ? 0 : outOf(cx0 + Math.cos(a) * (v * air + 14), cy0 + Math.sin(a) * (v * air + 14), Math.cos(a), Math.sin(a), size + CAP.clear, p.x, p.y)
          const slide = age > air ? (14 + more) * (1 - Math.exp(-(age - air) * 6)) : 0
          const spin = tt * (4 + 8 * rnd(i, 65))
          chunks.add(cx0 + Math.cos(a) * (v * tt + slide), cy0 + Math.sin(a) * (v * tt + slide), Math.max(size * 0.45, vz * tt - 0.5 * g * tt * tt + size * 0.45), size, size * (0.6 + 0.6 * rnd(i, 66)), size * 0.7, spin, spin * 0.7, rnd(i, 67) * 6.28)
        }
        burst(sx, sy, 4, launch, 12, 100, 120, 46, 0.8, DUST, 0.7, 40, 0.5)
        sparks(sx, sy, 20, launch, 14, 120, 420, 0.35, HOT, 2.2)
        if (launch < 0.12) flash(sx, sy, 30, 260 * (1 - launch / 0.12) + 60, ORANGE, 1.6 * (1 - launch / 0.12))
        lamp(sx, sy, 60, ORANGE, 1.2 * kick(launch, 0.2), 320)
      }
      if (land >= 0 && f < 1) {
        burst(hx, hy, 4, land, 18, 200, 150, 54, 0.75, DUST, 0.75, 70, 0.62)
        if (land < 0.5) rings.add(hx, hy, 2, 220 + 520 * outCubic(land / 0.5), (220 + 520 * outCubic(land / 0.5)) * 0.72, 0, [1, 0.95, 0.9], 0.16 * (1 - land / 0.5))
        FORM.legs.forEach((at, i) => {
          const m = footCracks[i]!
          burst(m.position.x, m.position.y, 3, tf - (at + FORM.legTime) * TIMES.form, 6, 300 + i * 20, 90, 26, 0.36, DUST, 0.7, 6)
        })
      }
    }

    // The turret beat: steam from the bay while it opens and the cannon climbs, sparks and a ring on the lock.
    if (p.shown && f >= 1 && beaten < 0.3) {
      const tt = t * TIMES.turret
      const [bx, by] = fromBody(p, HATCH.cx + 30, 0)
      if (t > 0.04 && t < 1) {
        const fadeOut = 1 - prog(t, 0.9, 1)
        for (let k = 0; k < 16; k++) {
          const age = tt - 0.08 - k * 0.075
          if (age < 0 || age > 0.75) continue
          const u = age / 0.75
          const a = rnd(k, 71) * 6.28
          const s = 26 + 54 * u
          smoke.add(bx + Math.cos(a) * 46 * u + 10 * u, by + Math.sin(a) * 40 * u + 16 * u, 70 + 40 * u, s, s, a, STEAM, 0.5 * (1 - u) * fadeOut)
        }
      }
      if (b.locked || t >= 1) {
        const [s1x, s1y] = fromBody(p, HATCH.cx + 86, 132)
        const [s2x, s2y] = fromBody(p, HATCH.cx + 60, -138)
        const hull = hatchSteam(p.gone, filmed !== null)
        plume(s1x, s1y, 44, now, 0.16, 1.4, 5, 24, STEAM, 0.5 * hull, 14, 6)
        plume(s2x, s2y, 44, now, 0.19, 1.3, 6, 21, STEAM, 0.42 * hull, 16, -12)
      }
      const lockAge = p.lockAge
      if (lockAge >= 0 && lockAge < 0.5) {
        const [px, py] = fromBody(p, CANNON.pivotX + 40, 0)
        sparks(px, py, 100, lockAge, 12, 400, 380, 0.3, HOT, 2)
        if (lockAge < 0.3) rings.add(p.x, p.y, 3, 260 + 420 * outCubic(lockAge / 0.3), 260 + 420 * outCubic(lockAge / 0.3), 0, [1, 0.9, 0.8], 0.14 * (1 - lockAge / 0.3))
        burst(p.x, p.y, 3, lockAge, 10, 420, 120, 34, 0.4, DUST, 0.5, 120)
      }
      if (p.cannon.show && p.cannon.window > 0.6 && t >= 1) {
        const [wx2, wy2] = fromBody(p, CANNON.pivotX + 240, 0)
        lamp(wx2, wy2, 120, ORANGE, 0.1 + 0.05 * p.cannon.window, 110)
      }
    }

    // The small guns.
    if (p.shown && f >= 1 && beaten <= 0) {
      for (const i of [0, 1] as const) {
        const g = b.guns[i]
        const m = muzzleOf(view, i)
        const mx = m.x - 960
        const my = 540 - m.y
        const age = g.firedAt === null ? -1 : now - g.firedAt
        if (g.tell > 0) glow.add(mx, my, m.z + 2, 26 + 30 * g.tell, 26 + 30 * g.tell, 0, ORANGE, 0.5 * g.tell * g.tell)
        if (age >= 0 && age < 0.09) {
          const k = 1 - age / 0.09
          flash(mx + Math.cos(-m.aim) * 10, my + Math.sin(-m.aim) * 10, m.z + 2, 70 * k + 26, HOT, 2.4 * k)
          bars.add(mx + Math.cos(-m.aim) * 30, my + Math.sin(-m.aim) * 30, m.z + 2, 70 * k + 10, 16, -m.aim, ORANGE, 2 * k)
          lamp(mx, my, m.z, [1, 0.36, 0.12], 0.6 * k, 170)
        }
        if (age >= 0) burst(mx + Math.cos(-m.aim) * 14, my + Math.sin(-m.aim) * 14, m.z, age, 4, 500 + i * 10, 60, 18, 0.4, STEAM, 0.4)
      }
    }

    // The big cannon: the charge, the line, the beam, the heat after.
    const acted = filmFrameNow() !== null && (filmFrameNow() ?? 0) >= CUE.STRAFE
    const big = acted ? null : b.big
    const ff = lookFrameNow()
    if (ff !== null && ff >= CUE.FORMED && ff < CUE.DOWN) {
      const L = FILM_LIT
      lamp(p.x, p.y, L.core.z, L.core.colour, L.core.power[ff >= CUE.STAGE2 ? 1 : 0], L.core.reach)
    }
    const golden = ff === null ? 0 : recoilAt(ff)
    if (golden > 0) {
      const far = Math.hypot(view.arrow.x - 960 - p.x, 540 - view.arrow.y - p.y) || 1
      lamp(p.x + ((view.arrow.x - 960 - p.x) / far) * BRACE.near, p.y + ((540 - view.arrow.y - p.y) / far) * BRACE.near, BRACE.high, BRACE.gold, BRACE.lamp * golden, BRACE.reach)
    }
    if (ff !== null) for (const blow of [{ at: CUE.SLAM + SLAM.rear, k: FILM_BLOW.slam }, { at: CUE.DOWN, k: FILM_BLOW.down }]) {
      const age = (ff - blow.at) / FILM_HURT.fps
      if (age < 0 || age > FILM_BLOW.life) continue
      burst(p.x, p.y, 10, age, Math.round(FILM_BLOW.dust * blow.k), 9300 + blow.at, FILM_BLOW.speed * blow.k, FILM_BLOW.size, FILM_BLOW.life, DUST, 0.6, FILM_BLOW.from, 0.5)
      sparks(p.x, p.y, 24, age, Math.round(FILM_BLOW.sparks * blow.k), 9400 + blow.at, FILM_BLOW.fly * blow.k, 0.7, HOT, 2.4)
    }
    const bare = acted && (filmFrameNow() ?? 0) >= CUE.STAGE2
    if (big && p.shown && beaten <= 0) {
      const m = bigMuzzleOf(view)
      const mx = m.x - 960
      const my = 540 - m.y
      const x0 = big.x0 - 960
      const y0 = 540 - big.y0
      const x1 = big.x1 - 960
      const y1 = 540 - big.y1
      const len = Math.hypot(x1 - x0, y1 - y0)
      const ang = Math.atan2(y1 - y0, x1 - x0)
      const age = big.firedAt === null ? -1 : now - big.firedAt
      const c = clamp01(big.tell)
      if (age < 0 && c > 0) {
        const pulse = 0.7 + 0.3 * Math.sin(now * (18 + 30 * c))
        bars.add((x0 + x1) / 2, (y0 + y1) / 2, m.z, len, 2.5 + 3.5 * c, ang, ORANGE, (0.3 + 1.1 * c) * pulse)
        flash(mx, my, m.z + 4, 30 + 70 * c, ORANGE, 0.6 + 1.6 * c * c)
        for (let k = 0; k < 8; k++) {
          const u = 1 - ((now * (1.2 + c) + rnd(k, 81)) % 1)
          const a = rnd(k, 82) * 6.28
          glow.add(mx + Math.cos(a) * 70 * u, my + Math.sin(a) * 70 * u, m.z + 4, 7, 7, 0, HOT, c * (1 - u) * 1.4)
        }
        lamp(mx, my, m.z, ORANGE, 0.25 + 1.1 * c * c, 150 + 120 * c)
      }
      if (age >= 0 && age < TIMES.beam) {
        const u = age / TIMES.beam
        const w = big.width * (u < 0.15 ? 0.7 + 2 * u : 1 - 0.55 * smooth((u - 0.5) / 0.5))
        const k = 1 - 0.5 * u
        bars.add((x0 + x1) / 2, (y0 + y1) / 2, m.z * 0.5, len, w * 2.3, ang, ORANGE, 1.5 * k)
        bars.add((x0 + x1) / 2, (y0 + y1) / 2, m.z * 0.5 + 0.5, len, w * 1.25, ang, [1, 0.8, 0.5], 3.2 * k)
        bars.add((x0 + x1) / 2, (y0 + y1) / 2, m.z * 0.5 + 1, len, w * 0.8, ang, [1, 1, 1], 7 * k)
        flash(mx, my, m.z + 6, big.width * (4.2 - 1.6 * u), HOT, 4 * k)
        for (let j = 0; j < 3; j++) lamp(x0 + (x1 - x0) * (0.08 + 0.38 * j), y0 + (y1 - y0) * (0.08 + 0.38 * j), 60, [1, 0.72, 0.42], 1.6 * k, 380)
      }
      if (age >= 0) {
        const dx = Math.cos(ang)
        const dy = Math.sin(ang)
        if (age < TIMES.after) {
          for (let k = 0; k < 14; k++) {
            const l = TIMES.after * (0.6 + 0.4 * rnd(k, 91))
            if (age >= l) continue
            const u = age / l
            const d = (40 + 190 * rnd(k, 92)) * outCubic(u)
            const side = (rnd(k, 93) - 0.5) * (30 + 110 * u)
            const s = (30 + 40 * rnd(k, 94)) * (0.5 + 1.3 * u)
            smoke.add(mx + dx * d - dy * side, my + dy * d + dx * side, m.z + 20 * u, s, s, rnd(k, 95) * 6.28, mix(0, 1, u) > 0.5 ? STEAM : DUST, 0.6 * (1 - u))
          }
          glow.add(mx - dx * 40, my - dy * 40, m.z + 3, 150, 60, ang, ORANGE, 0.7 * kick(age, TIMES.after))
          sparks(mx, my, m.z, age, 16, 600, 520, 0.4, HOT, 2.4, ang, 0.9)
          lamp(mx, my, m.z, ORANGE, 0.5 * kick(age, TIMES.after), 160)
        }
      }
    }

    // The shield glanced, a hit taken, a heal, the open flank.
    if (p.shown && f >= 1) {
      if (p.shield.flash > 0 && p.shield.broken <= 0 && !bare) {
        for (let k = -3; k <= 3; k++) {
          const a = (k / 3) * 0.37
          const [x, y] = fromBody(p, Math.cos(a) * (SHIELD.r - 12) - (SHIELD.r - SHIELD.mid), Math.sin(a) * (SHIELD.r - 12))
          glow.add(x, y, 62, 46, 46, 0, [0.7, 1, 0.9], 1.5 * p.shield.flash)
        }
        const [x, y] = fromBody(p, SHIELD.mid, 0)
        lamp(x, y, 60, [0.6, 1, 0.85], 0.5 * p.shield.flash, 150)
      }
      if (p.hurt > 0 && b.hitAt !== null) {
        const age = now - b.hitAt
        const [x, y] = fromBody(p, HATCH.cx - 20, 0)
        if (!acted) flash(x, y, 70, 150 * p.hurt + 30, HOT, 2.6 * p.hurt)
        else if (age * FILM_HURT.fps < FILM_HURT.frames) flash(x, y, 70, FILM_HURT.size, [1, 1, 1], FILM_HURT.strong)
        sparks(x, y, 66, age, 16, 700 + Math.floor(b.hitAt * 60), 420, 0.35, HOT, 2.4)
        burst(x, y, 60, age, 6, 720, 80, 30, 0.35, SMOKE, 0.5)
        lamp(x, y, 70, [1, 0.6, 0.3], 0.9 * p.hurt, 220)
      }
      if (p.heal > 0 && b.healedAt !== null && !bare) {
        const u = clamp01((now - b.healedAt) / TIMES.heal)
        const s = 120 + 330 * outCubic(u)
        rings.add(p.x, p.y, 76, s, s, 0, [0.35, 1, 0.75], 1.3 * (1 - u))
        glow.add(p.x, p.y, 75, 300, 220, p.body.yaw, [0.3, 1, 0.7], 0.5 * p.heal)
        for (let k = 0; k < 8; k++) {
          const a = rnd(k, 101) * 6.28
          const d = 40 + 70 * rnd(k, 102)
          glow.add(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.6 + 40 * u, 80, 8, 8, 0, [0.5, 1, 0.8], p.heal * 1.6)
        }
        lamp(p.x, p.y, 110, [0.35, 1, 0.75], 0.5 * p.heal, 240)
      }
      if (b.weak && b.weak.shownAt !== null && beaten <= 0 && (filmed === null || filmed < CUE.FALL)) {
        const wx2 = b.weak.x - 960
        const wy2 = 540 - b.weak.y
        const age = now - b.weak.shownAt
        const beat = 0.5 + 0.5 * Math.sin(age * 16)
        const s = 44 + 14 * beat
        rings.add(wx2, wy2, 64, s, s, 0, [1, 0.3, 0.12], 1.2 + 0.8 * beat)
        glow.add(wx2, wy2, 63, 54, 54, 0, [1, 0.25, 0.1], 0.5 + 0.5 * beat)
        lamp(wx2, wy2, 60, [1, 0.3, 0.12], 0.2 + 0.15 * beat, 120)
      }
    }

    // Damage: smoke where he is hurt, more as he falls from stage to stage; sparks that come and go at the last stage.
    if (p.shown && f >= 1 && (b.stage > 0 || beaten > 0) && p.away.hull <= 0) {
      const heavy = b.stage >= 2 || beaten > 0
      const [ox, oy] = fromBody(p, 0, 0)
      const vent = (bx: number, by: number, id: number, every: number, life: number, size: number, colour: [number, number, number], strength: number, speed: number): [number, number] => {
        const [x, y] = fromBody(p, bx, by)
        const d = Math.hypot(x - ox, y - oy) || 1
        plume(x, y, 64, now, every, life, id, size, colour, strength, ((x - ox) / d) * speed + 5, ((y - oy) / d) * speed + 9)
        return [x, y]
      }
      const [ax, ay] = vent(215, 92, 11, heavy ? 0.1 : 0.13, 1.7, heavy ? 36 : 30, SMOKE, heavy ? 0.85 : 0.78, 50)
      vent(-125, 208, 13, 0.17, 1.5, 24, SMOKE, 0.6, 40)
      const beat = Math.floor(now / 0.8)
      const bAge = now - beat * 0.8
      if (!heavy && rnd(beat, 114) > 0.3) {
        sparks(ax, ay, 68, bAge, 6, 700 + beat * 5, 240, 0.25, HOT, 2)
        if (bAge < 0.06) flash(ax, ay, 70, 26, [0.8, 0.9, 1], 1.5 * (1 - bAge / 0.06))
      }
      if (heavy) {
        const [cx2, cy2] = fromBody(p, 150, -112)
        vent(150, -112, 12, 0.13, 1.6, 30, SOOT, 0.6, 46)
        const flick = 0.6 + 0.4 * hash01(Math.floor(now * 24), 5, o.seed)
        glow.add(cx2, cy2, 70, 46 * flick + 14, 46 * flick + 14, 0, ORANGE, 0.9 * flick)
        glow.add(cx2, cy2, 70.5, 20 * flick + 6, 20 * flick + 6, 0, HOT, 1.2 * flick)
        lamp(cx2, cy2, 70, ORANGE, 0.25 * flick, 110)
        const tick = Math.floor(now / 0.45)
        const sAge = now - tick * 0.45
        if (rnd(tick, 111) > 0.35) {
          const [qx, qy] = fromBody(p, -220 + 440 * rnd(tick, 112), -100 + 200 * rnd(tick, 113))
          sparks(qx, qy, 66, sAge, 7, 800 + tick * 7, 260, 0.25, HOT, 2)
          if (sAge < 0.06) flash(qx, qy, 68, 30, [0.8, 0.9, 1], 1.6 * (1 - sAge / 0.06))
        }
      }
    }

    // What is thrown off at the body's middle lies over the Submit button, which must stay readable as the thing left behind: it is drawn at this share.
    const OVER_BUTTON = 0.25
    // What is left: the glow at a piece's torn end holds for `hold` seconds after it left and is dark `cool` seconds later, `end` is how far from its middle that end lies, in px, `ember` the seconds between two embers of one piece.
    const WRECK = { hold: 0.5, cool: 1.5, ember: 0.28, end: 30 }
    // A blow: for how many seconds the place a piece is torn from flashes white, and how large by kind, px.
    const BLOW = { seconds: 0.055, size: { shield: 420, wing: 300, gun: 240, bay: 240, leg: 200, plate: 170 } }
    // The finishing blast: the beam and its light are drawn by the finish; here only what his own parts throw off as they are torn away, and the smoke of what is left.
    if (p.shown && p.gone > 0 && p.gone < 1) {
      const age = p.gone * TIMES.gone
      const [cx3, cy3] = fromBody(p, 0, 0)
      const dir = Math.atan2(p.blow[1], p.blow[0])
      const on = Math.min(1, p.gone / 0.06) * (1 - smooth(lin(p.gone, 0.9, 1)))
      const tick = Math.floor(age / 0.06)
      for (let k = tick; k > tick - 8 && k >= 0; k--) sparks(cx3, cy3, 80, age - k * 0.06, 4, 1200 + k * 9, 760, 0.42, HOT, 2.2 * on * OVER_BUTTON, dir, 0.6)
      const pop = (share: number, bx: number, by: number, id: number, size: number, thin = 1): void => {
        const a = age - share * TIMES.gone
        if (a < 0) return
        const [x, y] = fromBody(p, bx, by)
        if (a < 0.1) flash(x, y, 100, size * 0.5 * (1.4 - a / 0.1) * (filmed === null ? 1 : POPS.wide), [0.85, 0.92, 1], 1.6 * (1 - a / 0.1) * thin * (filmed === null ? 1 : POPS.strong))
        sparks(x, y, 90, a, 9, 1300 + id * 17, 520, 0.4, HOT, 2.4 * thin, dir, 1.2)
        burst(x, y, 70, a, 4, 1400 + id * 13, 150, 26, 0.5, SOOT, 0.45, 8)
      }
      pop(GONE.shield[0], 330, 0, 0, 150)
      GONE.wings.forEach((r, i) => pop(r[0], 0, (i === 0 ? 1 : -1) * 200, 1 + i, 110))
      GONE.peel.forEach((r, i) => pop(r[1], 120, i === 1 ? -90 : 90, 11 + i, 80))
      GONE.guns.forEach((r, i) => pop(r[0], GUN.x, (i === 0 ? 1 : -1) * GUN.y, 3 + i, 80))
      pop(GONE.bay[0], HATCH.cx, 0, 10, 110)
      GONE.legs.forEach((r, i) => pop(r[0], HIPS[i]![0], HIPS[i]![1], 5 + i, 100))
      // The shield: its frame flares from the first moment of the blast, and at the first break it bursts into shards that go down the beam.
      const [hx3, hy3] = fromBody(p, SHIELD.mid - 60, 0)
      const flare = lin(p.gone, 0, GONE.shield[0])
      if (flare < 1) {
        const beat = 0.8 + 0.2 * Math.sin(now * 46)
        flash(hx3, hy3, 96, 90 + 150 * flare, [1, 0.74, 0.36], (0.5 + 1.6 * flare * flare) * beat)
        for (let i = -2; i <= 2; i++) { const [gx, gy] = fromBody(p, SHIELD.mid - 60 - 26 * Math.abs(i), i * 82); glow.add(gx, gy, 92, 56 + 40 * flare, 56 + 40 * flare, 0, [1, 0.86, 0.6], (0.4 + 1.5 * flare) * beat) }
      }
      const sa = age - GONE.shield[0] * TIMES.gone
      if (sa >= 0 && sa < 1.2) {
        if (sa < 0.12) flash(hx3, hy3, 110, 300 * (1.3 - sa / 0.12), [1, 0.92, 0.8], 3 * (1 - sa / 0.12))
        for (let i = 0; i < 14; i++) {
          const f = flight(sa, 1, 260 + 420 * rnd(i, 141), 150, 3)
          if (f.down && f.rest >= 1) continue
          const along = (700 + 900 * rnd(i, 142)) * f.run
          const across = (rnd(i, 143) - 0.5) * 2 * (60 + 420 * f.run)
          const size = 7 + 12 * rnd(i, 144)
          const spin = f.run * (6 + 10 * rnd(i, 145))
          shards.add(hx3 + p.blow[0] * along - p.blow[1] * across, hy3 + p.blow[1] * along + p.blow[0] * across, f.z * K, size, size * 0.6, f.down ? 1 : size * 0.22, spin, spin * 0.7, rnd(i, 146) * 6.28)
        }
      }
    }
    // The thrown pieces: each glows with its heat, the guns and the cannon's mount trail smoke as they tumble, and what comes to lie has a molten glow that dies, a thread of smoke and a few embers.
    if (p.shown && p.gone > 0) {
      // The core: a white flash, a ring of pressure along the ground and a column of sparks.
      const [cx3, cy3] = fromBody(p, 0, 0)
      const ca = (p.gone - GONE.hull[0]) * THROW.seconds + p.after
      if (ca >= 0) {
        if (ca < CORE.seconds) flash(cx3, cy3, CORE.z, CORE.size * (1.25 - ca / CORE.seconds), [1, 1, 1], CORE.strong * (1 - ca / CORE.seconds))
        if (ca < 0.45) {
          const r = 160 + 1100 * outCubic(ca / 0.45)
          rings.add(cx3, cy3, 4, r, r, 0, [0.62, 0.8, 1], 0.3 * (1 - ca / 0.45))
          rings.add(cx3, cy3, 60, r * 0.6, r * 0.6, 0, [1, 0.8, 0.5], 0.2 * (1 - ca / 0.45))
        }
        for (let i = 0; filmed === null && i < 26; i++) {
          const life = 0.35 + 0.5 * rnd(i, 151)
          if (ca >= life) continue
          const u = ca / life
          const a = rnd(i, 152) * 6.28
          const d = (10 + 50 * rnd(i, 153)) * u
          const z = 30 + (380 + 520 * rnd(i, 154)) * ca - 420 * ca * ca
          glow.add(cx3 + Math.cos(a) * d, cy3 + Math.sin(a) * d, z, 9 + 10 * rnd(i, 155), 9 + 10 * rnd(i, 155), 0, i % 3 === 0 ? [1, 1, 1] : HOT, 2.6 * (1 - u))
        }
      }
      p.pieces.forEach((q, i) => {
        if (q.heat > 0.02 && q.t <= 0) {
          const c: [number, number, number] = [1, 0.3 + 0.6 * q.heat, 0.08 + 0.7 * q.heat * q.heat]
          const size = q.kind === 'plate' || q.kind === 'wing' ? 150 : 110
          glow.add(q.x, q.y, q.z + 14, size * (0.6 + 0.4 * q.heat), size * (0.6 + 0.4 * q.heat), 0, c, (q.t <= 0 ? 0.9 : 0.6) * q.heat)
        }
        if (q.t <= 0) return
        const cold = q.kind === 'gun' || q.kind === 'bay' || q.kind === 'leg'
        if (q.t < BLOW.seconds) flash(q.x, q.y, q.z + 24, BLOW.size[q.kind] * (1.2 - 0.4 * (q.t / BLOW.seconds)) * (filmed === null ? 1 : POPS.wide), [1, 1, 1], 2.4 * (1 - 0.5 * (q.t / BLOW.seconds)) * (filmed === null ? 1 : POPS.strong))
        if (q.rest < 1) {
          if (cold) for (let n = 0; n < q.tail.length; n += 3) {
            const u = (n / 3 + 1) / (TAIL.count + 1)
            smoke.add(q.tail[n]!, q.tail[n + 1]!, q.tail[n + 2]! + 6, 34 + 60 * u, 30 + 50 * u, rnd(i, 160 + n) * 6.28, SOOT, 0.6 * (1 - u) * (1 - q.rest))
          }
          const last = q.tail.length - 3
          if (last >= 0) bars.add((q.x + q.tail[last]!) / 2, (q.y + q.tail[last + 1]!) / 2, q.z + 4, Math.hypot(q.x - q.tail[last]!, q.y - q.tail[last + 1]!) + 12, cold ? 6 : 9, Math.atan2(q.y - q.tail[last + 1]!, q.x - q.tail[last]!), ORANGE, 1.4 * (1 - q.rest))
          if (q.heat > 0.02) {
            const far0 = Math.hypot(cx3 - q.x, cy3 - q.y) || 1
            glow.add(q.x + ((cx3 - q.x) / far0) * WRECK.end, q.y + ((cy3 - q.y) / far0) * WRECK.end, q.z + 8, cold ? 44 : 64, cold ? 30 : 40, 1.1 + i, cold ? [1, 0.6, 0.22] : [1, 0.78, 0.5], 1.3 * q.heat * (1 - q.rest))
          }
        }
        if (!q.out && q.rest > 0) {
          const warm = clamp01(1 - (q.t - WRECK.hold) / WRECK.cool)
          const cool = warm * warm
          const dx = cx3 - q.x
          const dy = cy3 - q.y
          const far = Math.hypot(dx, dy) || 1
          const [ux3, uy3] = p.blow
          const dir3 = Math.atan2(uy3, ux3)
          // It glows only where it was torn off, at the end that points back to the body, and that goes dark.
          glow.add(q.x + (dx / far) * WRECK.end, q.y + (dy / far) * WRECK.end, q.z + 8, 40, 28, 1.1 + i, [1, 0.6, 0.22], 1.1 * cool * q.rest)
          // A burn on the ground under it and a little soot over the end of it that faced the blast.
          burn(q.x - ux3 * 14, q.y - uy3 * 14, 0.6, 200, 136, dir3 + i, 0.5 * q.rest)
          burn(q.x - ux3 * 34, q.y - uy3 * 34, q.z + 12, 70, 50, dir3 + 0.4 * i, 0.24 * q.rest)
          const [px3, py3] = filmed === null ? [5, 26] : driftOff(q.x, q.y, p.x, p.y)
          plume(q.x, q.y, q.z + 8, now + i * 0.37, 0.16, 2.6, 170 + i, 13, STEAM, 0.42 * q.rest, px3, py3)
          const tick = Math.floor(now / WRECK.ember)
          for (let k = tick; k > tick - 5; k--) {
            const a = now - k * WRECK.ember
            const life = 0.9 + 0.7 * rnd(k + i * 31, 171)
            if (a >= life) continue
            const u = a / life
            const sway = Math.sin(a * 5 + k) * 6
            glow.add(q.x + (rnd(k + i * 31, 172) - 0.5) * 50 + sway, q.y + (rnd(k + i * 31, 173) - 0.5) * 36, q.z + 6 + 70 * a, 5, 5, 0, [1, 0.6, 0.2], 1.6 * (1 - u) * (0.25 + 0.75 * cool) * q.rest)
          }
        }
      })
    }
    // Small burnt shards torn off all through the blast: each is thrown down the beam, fans out as it goes, lands and stays, flat or half sunk. And soot on the ground and on the side of each large piece that faced the blast.
    if (p.shown && p.gone > 0) {
      const age = p.gone * TIMES.gone
      const [cx3, cy3] = fromBody(p, 0, 0)
      const [ux, uy] = p.blow
      const dir = Math.atan2(uy, ux)
      const S = LEFT.shards
      const count = n.chunks * 2 + 44
      for (let i = 0; i < count; i++) {
        const a = age - (0.03 + 0.6 * rnd(i, 80)) * TIMES.gone
        if (a < 0) continue
        const u = Math.min(1, a / SCRAP.life)
        const e = 1 - (1 - u) * (1 - u)
        const near = rnd(i, 81) < S.sides
        const along = near ? 10 + 120 * rnd(i, 83) : S.near + (S.far - S.near) * Math.pow(rnd(i, 83), 0.8)
        const across = (rnd(i, 82) < 0.5 ? -1 : 1) * (near ? 62 + 90 * rnd(i, 86) : (14 + S.fan * along) * rnd(i, 86))
        const size = 4 + 15 * rnd(i, 84) * rnd(i, 85)
        const fx = along * e
        const fy = across * (near ? Math.sqrt(e) : e)
        const sunk = rnd(i, 87) < 0.4
        const z = size * (sunk ? 0.02 : 0.1) + (u < 1 ? (30 + 90 * rnd(i, 88)) * 4 * u * (1 - u) : 0)
        const fly = (1 - e) * 9
        scraps.add(cx3 + ux * fx + uy * fy, cy3 + uy * fx - ux * fy, z, size * (1 + rnd(i, 89)), size * (0.45 + 0.5 * rnd(i, 90)), size * 0.5, (sunk ? (rnd(i, 91) - 0.5) * 1.1 : (rnd(i, 91) - 0.5) * 0.2) + fly * (rnd(i, 92) - 0.5), (sunk ? (rnd(i, 93) - 0.5) * 0.9 : 0) + fly * (rnd(i, 94) - 0.5), rnd(i, 95) * 6.28 + fly * 0.5)
      }
      for (let i = 0; i < n.chunks * 2; i++) {
        const a = age - (0.012 + (GONE.hull[0] - 0.012) * rnd(i, 140)) * TIMES.gone
        if (a < 0 || a >= STRIP.life) continue
        const u = a / STRIP.life
        const [x0, y0] = fromBody(p, (rnd(i, 141) - 0.5) * 520, (rnd(i, 142) - 0.5) * 360)
        const run = STRIP.speed[0] * a + STRIP.speed[1] * a * a
        const drift = (rnd(i, 143) - 0.5) * 70 * u
        const size = (7 + 17 * rnd(i, 144)) * (1 - smooth(lin(u, 0.7, 1)))
        const z = STRIP.high[0] + (STRIP.high[1] - STRIP.high[0]) * rnd(i, 145) * Math.sqrt(u)
        const turn = a * (5 + 9 * rnd(i, 146))
        scraps.add(x0 + ux * run + uy * drift, y0 + uy * run - ux * drift, z, size, size * (0.5 + 0.4 * rnd(i, 147)), size * 0.35, turn * (rnd(i, 148) - 0.5) * 2, turn, rnd(i, 149) * 6.28 + turn * 0.4)
      }
      const each = Math.ceil(n.chunks * CARRIED.share)
      BREAKS.forEach((g0, k) => {
        const t = (p.gone - g0) * THROW.seconds + (p.gone >= 1 ? p.after : 0)
        if (t <= 0 || t >= CARRIED.life) return
        const C = CARRIED
        for (let j = 0; j < each; j++) {
          const id = 300 + k * 40 + j
          const side = rnd(id, 180) < 0.5 ? -1 : 1
          const leaves = rnd(id, 181) < C.sides
          const v = C.speed[0] + (C.speed[1] - C.speed[0]) * rnd(id, 182)
          const run = C.from[0][0] + (C.from[0][1] - C.from[0][0]) * rnd(id, 183) + v * (leaves ? C.slow : 1) * (t + C.more * t * t)
          const across = side * (C.from[1] * rnd(id, 184) + (leaves ? (C.out[0][0] + (C.out[0][1] - C.out[0][0]) * rnd(id, 185)) * t : 30 * rnd(id, 185) * t))
          const z = C.from[2][0] + (C.from[2][1] - C.from[2][0]) * rnd(id, 186) + (leaves ? (C.out[1][0] + (C.out[1][1] - C.out[1][0]) * rnd(id, 187)) * t : 60 * (rnd(id, 187) - 0.5) * t)
          const size = (C.size[0] + (C.size[1] - C.size[0]) * rnd(id, 188) * rnd(id, 189)) * (1 - smooth(lin(t / C.life, 0.85, 1)))
          const kind = rnd(id, 190)
          const turn = t * (C.spin[0] + (C.spin[1] - C.spin[0]) * rnd(id, 191))
          carried.add(cx3 + ux * run + uy * across, cy3 + uy * run - ux * across, z, size * (kind < 0.35 ? C.long : 1), size * (kind < 0.35 ? 0.3 + 0.25 * rnd(id, 192) : 0.55 + 0.45 * rnd(id, 192)), size * (C.thin[0] + (C.thin[1] - C.thin[0]) * rnd(id, 197)), rnd(id, 193) * 6.28 + turn * (rnd(id, 194) - 0.5) * 2, rnd(id, 195) * 6.28 + turn, rnd(id, 196) * 6.28 + turn * 0.4)
        }
      })
      const soot = (along: number, across: number, size: number, k: number): void => {
        if (k <= 0) return
        const ax = along - size * 0.34
        burn(cx3 + ux * ax + uy * across, cy3 + uy * ax - ux * across, 9, size * 1.5, size * 0.95, dir, 0.5 * k)
        burn(cx3 + ux * (ax - size * 0.3) + uy * across, cy3 + uy * (ax - size * 0.3) - ux * across, 0.6, size * 1.9, size * 0.8, dir, 0.34 * k)
      }
      leftPlates(filmed !== null).forEach((l, i) => soot(l[1], l[2], 120 * l[4], smooth(lin(p.landed[i]!, 0.7, 1))))
      soot(leftLie(filmed !== null)[0]![0], leftLie(filmed !== null)[0]![1], 46, smooth(lin(p.left, 0.7, 1)))
      soot(leftLie(filmed !== null)[1]![0], leftLie(filmed !== null)[1]![1], 74, smooth(lin(p.left, 0.7, 1)))
    }
    if (p.shown && p.gone >= GONE.button[1]) {
      const rise = smooth(lin(p.gone, GONE.button[1], 1))
      const sx3 = p.x + 22
      const sy3 = p.y + 14
      if (filmed === null) plume(sx3, sy3, 30, now, 0.06, 3.8, 41, 27, STEAM, 0.62 * rise, 9, 38)
      glow.add(p.x, p.y, 1.5, 330, 170, 0, [1, 0.46, 0.16], (0.34 + 0.06 * Math.sin(now * 2.2)) * rise * (filmed === null ? 1 : 1 - dayBack(filmed, roomLightNow())))
      if (filmed === null) plume(sx3 - 18, sy3 + 2, 30, now + 0.7, 0.09, 3.4, 42, 20, STEAM, 0.48 * rise, 4, 34)
      const lie = leftLie(filmed !== null)[0]!
      const [lx3, ly3] = filmed === null ? [4, 22] : driftOff(p.x + lie[0], p.y - lie[1], p.x, p.y)
      plume(p.x + lie[0], p.y - lie[1], 20, now + 0.3, 0.2, 2, 43, 10, STEAM, 0.3 * rise, lx3, ly3)
    }

    // Beaten: the cannon is blown off, the glass bursts, he smokes.
    if (p.shown && beaten > 0) {
      const age = beaten * TIMES.beaten
      const [ex, ey] = fromBody(p, CANNON.pivotX + 200, 0)
      if (age < 0.35) {
        const k = 1 - age / 0.35
        flash(ex, ey, 110, 300 * k + 100, HOT, 3 * k)
        rings.add(ex, ey, 20, 200 + 900 * outCubic(age / 0.35), 200 + 900 * outCubic(age / 0.35), 0, [1, 0.8, 0.6], 0.8 * k)
        lamp(ex, ey, 120, [1, 0.62, 0.3], 1.1 * k, 380)
      }
      sparks(ex, ey, 100, age, 22, 900, 620, 0.6, HOT, 2.6)
      burst(ex, ey, 80, age, 16, 940, 190, 70, 0.95, SOOT, 0.75, 20)
      burst(ex, ey, 60, age - 0.1, 10, 960, 120, 60, 0.85, SMOKE, 0.6, 10)
      const [lx, ly] = fromBody(p, 0, 0)
      burst(lx, ly, 3, age - FALL.drop[1] * TIMES.beaten, 20, 980, 260, 50, 0.29, DUST, 0.8, 90, 0.7)
      const [hx2, hy2] = fromBody(p, HATCH.cx + 40, 0)
      const grow = smooth(lin(beaten, 0.1, 0.6)) * (p.away.hull > 0 ? 0 : 1)
      const hd = Math.hypot(hx2 - lx, hy2 - ly) || 1
      plume(hx2, hy2, 60, now, 0.12, 1.7, 21, 32, SOOT, 0.5 * grow, ((hx2 - lx) / hd) * 44 + 5, ((hy2 - ly) / hd) * 44 + 9)
      const [gx, gy] = fromBody(p, GUN.x, GUN.y)
      const gd = Math.hypot(gx - lx, gy - ly) || 1
      plume(gx, gy, 60, now, 0.18, 1.4, 22, 24, SMOKE, 0.45 * grow, ((gx - lx) / gd) * 36 + 5, ((gy - ly) / gd) * 36 + 9)
      const sh = (beaten - 0.05) * TIMES.beaten
      if (sh >= 0) {
        for (let i = 0; i < 18; i++) {
          const a0 = ((i + 0.5) / 18 - 0.5) * 2 * 0.37
          const [x, y] = fromBody(p, Math.cos(a0) * (SHIELD.r - 12) - (SHIELD.r - SHIELD.mid), Math.sin(a0) * (SHIELD.r - 12))
          const dir = p.body.yaw + a0 * 2.2 + (rnd(i, 121) - 0.5) * 0.8
          const v = 90 + 240 * rnd(i, 122)
          const vz = 120 + 200 * rnd(i, 123)
          const g = 900
          const air = (2 * vz + Math.sqrt(4 * vz * vz + 8 * g * 55)) / (2 * g)
          const tt = Math.min(sh, air)
          const z = Math.max(1.2, 55 + vz * tt - 0.5 * g * tt * tt)
          const size = 5 + 8 * rnd(i, 124)
          const spin = tt * (5 + 9 * rnd(i, 125))
          shards.add(x + Math.cos(dir) * v * tt, y + Math.sin(dir) * v * tt, z, size, size * 0.7, sh >= air ? 0.9 : size * 0.25, sh >= air ? 0 : spin, sh >= air ? 0 : spin * 0.6, rnd(i, 126) * 6.28)
        }
        if (sh < 0.2) {
          const [x, y] = fromBody(p, SHIELD.mid, 0)
          flash(x, y, 70, 200 * (1 - sh / 0.2) + 40, [0.75, 1, 0.9], 2 * (1 - sh / 0.2))
        }
      }
    }

    // Bullets: round, orange, glowing, each with a short trail.
    let lit = 0
    for (const s of view.bullets) {
      const x = s.x - 960
      const y = 540 - s.y
      const r = BULLET.r
      const z = BULLET.z
      const v = Math.hypot(s.vx, s.vy)
      const a = Math.atan2(-s.vy, s.vx)
      const tl = Math.min(BULLET.trail, v * 0.06)
      balls.add(x, y, z, r, r, r, 0, 0, 0)
      glow.add(x, y, z + r, r * 4.6, r * 4.6, 0, ORANGE, 0.5)
      glow.add(x - r * 0.3, y + r * 0.3, z + r + 0.6, r * 1.1, r * 1.1, 0, HOT, 0.9)
      if (tl > 2) {
        bars.add(x - Math.cos(a) * tl * 0.5, y - Math.sin(a) * tl * 0.5, z, tl, r * 2.1, a, ORANGE, 0.9)
        bars.add(x - Math.cos(a) * tl * 0.28, y - Math.sin(a) * tl * 0.28, z + 0.3, tl * 0.56, r * 1.2, a, HOT, 1.2)
      }
      if (lit < n.lamps - 2) { lit++; lamp(x, y, z, [1, 0.42, 0.12], 0.16, 70) }
    }

    // A flash where anything lands, by kind.
    for (const h of view.hits) {
      const age = now - h.at
      if (age < 0 || age > 0.4) continue
      const x = h.x - 960
      const y = 540 - h.y
      const id = 1000 + h.id * 13
      if (h.kind === 'glance' && bare) {
        if (age * FILM_HURT.fps < FILM_HURT.frames) flash(x, y, 64, FILM_HURT.size, [1, 1, 1], FILM_HURT.strong)
        sparks(x, y, 62, age, 8, id, 360, 0.25, HOT, 2)
      } else if (h.kind === 'glance') {
        const k = kick(age, 0.22)
        flash(x, y, 64, 60 * k + 14, [0.7, 1, 0.9], 2 * k)
        sparks(x, y, 62, age, 8, id, 360, 0.25, [0.8, 1, 0.92], 2)
        if (age < 0.25) rings.add(x, y, 63, 26 + 90 * outCubic(age / 0.25), 26 + 90 * outCubic(age / 0.25), 0, [0.6, 1, 0.85], 0.9 * (1 - age / 0.25))
      } else if (h.kind === 'solid') {
        continue
      } else if (h.kind === 'round') {
        const k = kick(age, 0.2)
        flash(x, y, 20, 54 * k + 12, ORANGE, 2 * k)
        sparks(x, y, 16, age, 7, id, 300, 0.22, ORANGE, 2)
        burst(x, y, 6, age, 4, id + 5, 60, 20, 0.3, DUST, 0.5)
      } else {
        const k = kick(age, 0.3)
        flash(x, y, 30, 110 * k + 20, [1, 0.35, 0.2], 2.6 * k)
        sparks(x, y, 26, age, 12, id, 420, 0.3, [1, 0.6, 0.4], 2.2)
        if (age < 0.3) rings.add(x, y, 28, 30 + 150 * outCubic(age / 0.3), 30 + 150 * outCubic(age / 0.3), 0, [1, 0.3, 0.15], 1.2 * (1 - age / 0.3))
        lamp(x, y, 30, [1, 0.3, 0.15], 0.4 * k, 140)
      }
    }
    smoke.end(); marks.end(); glow.end(); rings.end(); bars.end(); chunks.end(); shards.end(); balls.end(); scraps.end(); carried.end()
    if (filmed !== null) chunks.tint(1 - (1 - SOOTED.chunks) * smooth(lin(p.gone, 0, SOOTED.by)))
    if (filmed !== null) scraps.tint(1 - (1 - SOOTED.scraps) * smooth(lin(p.gone, 0, SOOTED.by)))
  }

  const dispose = (): void => {
    for (const s of [smoke, marks, glow, rings, bars]) s.dispose()
    for (const s of [chunks, shards, balls, scraps]) s.dispose()
    ballMat.dispose()
    tex.blob.dispose(); tex.puff.dispose(); tex.ring.dispose(); tex.bar.dispose()
    carried.dispose(); carriedMat.dispose()
    ground.traverse((x) => { if ((x as THREE.Mesh).isMesh) (x as THREE.Mesh).geometry.dispose() })
  }
  return { object, pose, setLevel: (l) => { level = l }, dispose }
}

// A bullet as drawn: 19 px across on the page, flying at the height of the guns' mouths.
export const BULLET = { r: 9.5, z: 40, trail: 46 }
