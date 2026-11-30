import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { filmFrameNow } from '../film/cues'

export const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }

export const soft = (): THREE.DataTexture => {
  const n = 48
  const d = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i - (n - 1) / 2, j - (n - 1) / 2) / (n / 2)
    const a = Math.max(0, 1 - r)
    d.set([255, 255, 255, Math.round(255 * a * a * (3 - 2 * a))], (j * n + i) * 4)
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

export const band = (): THREE.DataTexture => {
  const n = 32
  const d = new Uint8Array(n * 4)
  for (let i = 0; i < n; i++) {
    const r = Math.abs(i - (n - 1) / 2) / (n / 2)
    const a = Math.max(0, 1 - r)
    const core = Math.min(1, Math.max(0, (a - 0.55) / 0.25))
    d.set([255, Math.round(255 * (0.25 + 0.75 * core)), Math.round(255 * core), Math.round(255 * Math.min(1, a * 1.6))], i * 4)
  }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

const barBox = { value: new THREE.Vector4(2, 2, -2, -2) }

export const underBar = <T extends THREE.Mesh>(mesh: T, box: readonly number[], edge: number): T => {
  const mat = mesh.material as THREE.Material
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBar = barBox
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec4 vClip;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvClip = gl_Position;')
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform vec4 uBar;\nvarying vec4 vClip;\nvoid main() {\nvec2 at = vClip.xy / vClip.w;\nif (at.x > uBar.x && at.y > uBar.y && at.x < uBar.z && at.y < uBar.w) discard;')
  }
  mat.customProgramCacheKey = () => 'boss-under-bar'
  mesh.onBeforeRender = () => {
    if (filmFrameNow() === null) barBox.value.set(2, 2, -2, -2)
    else barBox.value.set(box[0]! / 960 - 1 - edge, 1 - box[3]! / 540 - edge, box[2]! / 960 - 1 + edge, 2)
  }
  return mesh
}

const railBox = { value: new THREE.Vector4(2, 2, -2, 0) }
const bevelGain = { value: 0 }
export const BEVEL = { warm: [1, 0.5, 0.16], cool: [0.42, 0.6, 1], gain: 0.5, turn: [-0.15, 0.45], graze: [0.3, 2] } as const
export const ground = <T extends THREE.MeshStandardMaterial>(mat: T): T => {
  const before = mat.onBeforeCompile
  const key = mat.customProgramCacheKey
  const v = (c: readonly number[]): string => c.map((n) => n.toFixed(3)).join(', ')
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer)
    shader.uniforms.uBevel = bevelGain
    shader.fragmentShader = 'uniform float uBevel;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n\tif ( uBevel > 0.0 ) {\n\t\tvec3 bevelN = normalize( normal );\n\t\tfloat bevelUp = ( vec4( bevelN, 0.0 ) * viewMatrix ).z;\n\t\tfloat bevelGraze = ${BEVEL.graze[0].toFixed(2)} + ${(1 - BEVEL.graze[0]).toFixed(2)} * pow( 1.0 - abs( dot( bevelN, normalize( vViewPosition ) ) ), ${BEVEL.graze[1].toFixed(1)} );\n\t\ttotalEmissiveRadiance += uBevel * ${BEVEL.gain.toFixed(2)} * bevelGraze * mix( vec3( ${v(BEVEL.warm)} ), vec3( ${v(BEVEL.cool)} ), smoothstep( ${BEVEL.turn[0].toFixed(2)}, ${BEVEL.turn[1].toFixed(2)}, bevelUp ) );\n\t}`)
  }
  mat.customProgramCacheKey = () => `${key.call(mat)}-boss-bevel`
  return mat
}
export const railNow = (box: readonly number[], gap: number, band: number): void => {
  bevelGain.value = filmFrameNow() === null ? 0 : 1
  if (filmFrameNow() === null) railBox.value.set(2, 2, -2, 0)
  else { const c = railCut(box, gap, band); railBox.value.set(c[0]! / 960 - 1, 1 - c[3]! / 540, c[2]! / 960 - 1, (c[3]! - c[1]!) / 540) }
}
export const railCut = (box: readonly number[], gap: number, band: number): number[] => [box[0]!, box[3]! + gap, box[2]!, box[3]! + gap + band]
export const railKey = 'boss-under-rail'
export const underRail = <T extends THREE.Material>(mat: T): T => {
  const before = mat.onBeforeCompile
  const key = mat.customProgramCacheKey
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer)
    shader.uniforms.uRail = railBox
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec4 vRail;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvRail = gl_Position;')
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform vec4 uRail;\nvarying vec4 vRail;\nvoid main() {\nvec2 railAt = vRail.xy / vRail.w;\nif (railAt.x > uRail.x && railAt.x < uRail.z && railAt.y > uRail.y && (railAt.y - uRail.y) / uRail.w >= fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453)) discard;')
  }
  mat.customProgramCacheKey = () => `${key.call(mat)}-${railKey}`
  return mat
}

export const order = <T extends THREE.Object3D>(o: T, n: number): T => { o.renderOrder = n; o.userData.order = n; return o }

export const star = (): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry()
  const h = 0.5
  g.setAttribute('position', new THREE.Float32BufferAttribute([-h, -h, 0, h, -h, 0, -h, h, 0, h, h, 0, -h, 0, -h, h, 0, -h, -h, 0, h, h, 0, h, 0, -h, -h, 0, h, -h, 0, -h, h, 0, h, h], 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1], 2))
  g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7, 8, 9, 10, 10, 9, 11])
  return g
}

export const ringed = (r: number, inner: readonly number[], outer: readonly number[]): THREE.BufferGeometry => {
  const g = new THREE.CircleGeometry(r, 48)
  const cols: number[] = []
  for (let i = 0; i < g.attributes.position!.count; i++) cols.push(...(i === 0 ? inner : outer))
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 4))
  return g
}

export const rough = (sides: number, salt: number, edge: number): THREE.BufferGeometry => {
  const g = new THREE.CircleGeometry(1, sides)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 1; i < p.count; i++) {
    const k = 1 + edge * (hash01((i - 1) % sides, salt, 61) - 0.5)
    p.setXY(i, p.getX(i) * k, p.getY(i) * k)
  }
  return g
}

export const quad = (): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(24), 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1], 2))
  g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7])
  return g
}

export const lay = (g: THREE.BufferGeometry, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, w: number): void => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1
  const nx = -(y1 - y0) / d, ny = (x1 - x0) / d
  const at = g.attributes.position as THREE.BufferAttribute
  at.setXYZ(0, x0 + nx * w, y0 + ny * w, z0)
  at.setXYZ(1, x0 - nx * w, y0 - ny * w, z0)
  at.setXYZ(2, x1 + nx * w, y1 + ny * w, z1)
  at.setXYZ(3, x1 - nx * w, y1 - ny * w, z1)
  at.setXYZ(4, x0, y0, z0 - w)
  at.setXYZ(5, x0, y0, z0 + w)
  at.setXYZ(6, x1, y1, z1 - w)
  at.setXYZ(7, x1, y1, z1 + w)
  at.needsUpdate = true
}

export const STREAK = { thin: 0.45, frames: 1.6, least: 2.2 } as const
const AHEAD = new THREE.Vector3(0, 0, 1)
const flight = new THREE.Vector3()
export const spindle = (): THREE.BufferGeometry => new THREE.OctahedronGeometry(1)
export const streak = (turn: THREE.Quaternion, size: THREE.Vector3, s: number, vx: number, vy: number, vz: number): void => {
  const v = Math.hypot(vx, vy, vz)
  turn.setFromUnitVectors(AHEAD, flight.set(vx, vy, vz).divideScalar(v || 1))
  size.set(s * STREAK.thin, s * STREAK.thin, s === 0 ? 0 : Math.max(s * STREAK.least, v * STREAK.frames * 0.5))
}

export const CRACK = { rays: [2, 4], long: [0.7, 1.5], steps: 6, wide: 0.04, jag: 0.75, fork: 0.4, pit: [0.17, 0.08], dim: 0.8 } as const
export const cracked = (seed: number, widen: number, fade: boolean): THREE.BufferGeometry => {
  const C = CRACK, pos: number[] = [], col: number[] = [], idx: number[] = []
  const put = (x: number, y: number, c: number): number => { pos.push(x, y, 0); col.push(c, c, c); return pos.length / 3 - 1 }
  const n = Math.round(C.rays[0] + (C.rays[1] - C.rays[0]) * hash01(seed, 1, 161))
  const turn = hash01(seed, 2, 161) * Math.PI
  const ray = (r: number, x0: number, y0: number, a0: number, long: number, from: number): void => {
    let a = a0, x = x0, y = y0, last: [number, number] | null = null
    const step = long / C.steps
    for (let i = 0; i <= C.steps; i++) {
      const t = from + (1 - from) * (i / C.steps), w = C.wide * widen * (1 - t) * (0.6 + 0.8 * hash01(seed, r * 9 + i, 164)), c = fade ? 1 - C.dim * t : 1
      const now: [number, number] = [put(x - Math.sin(a) * w, y + Math.cos(a) * w, c), put(x + Math.sin(a) * w, y - Math.cos(a) * w, c)]
      if (last) idx.push(last[0], last[1], now[0], last[1], now[1], now[0])
      last = now
      if (from === 0 && i === 3 && hash01(seed, r, 167) < C.fork) ray(r + 40, x, y, a + (hash01(seed, r, 168) < 0.5 ? -1 : 1) * (0.5 + 0.5 * hash01(seed, r, 169)), long * 0.5, 0.45)
      a += C.jag * 2 * (hash01(seed, r * 9 + i, 165) - 0.5)
      x += Math.cos(a) * step
      y += Math.sin(a) * step
    }
  }
  for (let r = 0; r < n; r++) ray(r, 0, 0, turn + ((r + 0.7 * (hash01(seed, r, 162) - 0.5)) / n) * 2 * Math.PI, C.long[0] + (C.long[1] - C.long[0]) * hash01(seed, r, 163), 0)
  const mid = put(0, 0, 1), rim = 8
  for (let i = 0; i <= rim; i++) {
    const a = (i / rim) * 2 * Math.PI, k = (0.7 + 0.6 * hash01(seed, i % rim, 166)) * (0.6 + 0.4 * widen)
    const px = Math.cos(a) * C.pit[0] * k, py = Math.sin(a) * C.pit[1] * k
    const q = put(px * Math.cos(turn) - py * Math.sin(turn), px * Math.sin(turn) + py * Math.cos(turn), fade ? 0.7 : 1)
    if (i > 0) idx.push(mid, q - 1, q)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  return g
}
