// The ground under the charge: cracks lit from inside, grit, rocks that lift and hang, arcs and the ring of pressure.
// Frame of `object`: the ground's own. Everything is a pure function of the finish's input and state.
import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { feetFor } from '../../cursor/stand/rig'
import { LAST } from '../tune'
import { beamLead, type FinishInput, type FinishState } from './acting'
import type { Level } from './fx'

export const QUAKE = {
  on: true,
  echo: true,
  seed: 6211,
  rays: 11,
  reach: [230, 470] as const,
  first: 0.16,
  rings: [64, 168] as const,
  wide: 30,
  echoReach: 104,
  echoRocks: 9,
  echoLift: 0.4,
  slabs: 3,
  slabAt: [40, 82, 182] as const,
  fists: 13,
  lift: 1.3,
  gravity: 900,
  way: 48,
  ring: { life: 0.55, from: 40, to: 560, fire: 1.5 },
  arc: { hz: 20, from: 0.3, wide: 34 },
  fade: 2.2
} as const

const COUNTS = { low: { rocks: 18, grit: 26, arcs: 0 }, medium: { rocks: 30, grit: 56, arcs: 3 }, high: { rocks: 40, grit: 90, arcs: 5 }, film: { rocks: 48, grit: 120, arcs: 7 } } as const
const MOST = COUNTS.film
const TAU = Math.PI * 2
const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t) }
const h = (a: number, b: number): number => hash01(QUAKE.seed, a, b)

export interface Seg { x0: number; y0: number; x1: number; y1: number; d0: number; d1: number; w: number; seed: number }

export function cracks(): Seg[] {
  const out: Seg[] = []
  let n = 0
  const run = (x: number, y: number, a: number, d: number, len: number, w: number, depth: number): void => {
    let left = len
    while (left > 0) {
      const id = n++
      const step = 15 + 22 * h(id, 1)
      a += (h(id, 2) - 0.5) * 1.1
      const x1 = x + Math.cos(a) * step
      const y1 = y + Math.sin(a) * step
      out.push({ x0: x, y0: y, x1, y1, d0: d, d1: d + step, w: w * (0.4 + 0.6 * (left / len)), seed: h(id, 3) })
      if (depth < 2 && left > 50 && h(id, 4) < (depth === 0 ? 0.36 : 0.2)) run(x1, y1, a + (h(id, 5) < 0.5 ? -1 : 1) * (0.5 + 0.6 * h(id, 6)), d + step, left * (0.35 + 0.3 * h(id, 7)), w * 0.62, depth + 1)
      x = x1
      y = y1
      d += step
      left -= step
    }
  }
  for (let i = 0; i < QUAKE.rays; i++) {
    const a = ((i + 0.7 * (h(i, 11) - 0.5)) / QUAKE.rays) * TAU
    run(Math.cos(a) * 9, Math.sin(a) * 9, a, 9, QUAKE.reach[0] + (QUAKE.reach[1] - QUAKE.reach[0]) * h(i, 12), 2.2, 0)
  }
  QUAKE.rings.forEach((r, k) => {
    const m = 14 + 8 * k
    let px = 0
    let py = 0
    for (let i = 0; i <= m; i++) {
      const a = (i / m) * TAU
      const rr = r * (0.86 + 0.28 * h(i % m, 21 + k))
      const x = Math.cos(a) * rr
      const y = Math.sin(a) * rr
      if (i > 0 && (k === 0 || h(i, 31) < 0.62)) out.push({ x0: px, y0: py, x1: x, y1: y, d0: r - 6, d1: r + 6, w: k === 0 ? 1.7 : 1.4, seed: h(i, 41 + k) })
      px = x
      py = y
    }
  })
  return out
}

export interface Rock { kind: 0 | 1 | 2; a: number; r: number; size: [number, number, number]; from: number; high: number; spin: number; axis: [number, number, number]; turn: number; seed: number }

export function rocks(n: number = MOST.rocks): Rock[] {
  const out: Rock[] = []
  for (let i = 0; i < n; i++) {
    const kind = i < QUAKE.slabs ? 2 : i < QUAKE.slabs + QUAKE.fists ? 1 : 0
    const u = h(i, 51)
    const v = h(i, 52)
    const w = h(i, 53)
    const ax = h(i, 54) * TAU
    const az = h(i, 55) * 2 - 1
    const q = Math.sqrt(1 - az * az)
    const axis: [number, number, number] = [q * Math.cos(ax), q * Math.sin(ax), az]
    if (kind === 2) out.push({ kind, a: (QUAKE.slabAt[i % QUAKE.slabAt.length]! + 14 * (u - 0.5)) * (Math.PI / 180), r: 105 + 60 * v, size: [22 + 9 * w, 15 + 6 * u, 4.6 + 1.6 * v], from: 0.5 + 0.22 * w, high: 70 + 80 * u, spin: 0.45 + 0.4 * v, axis, turn: w * TAU, seed: u })
    else if (kind === 1) out.push({ kind, a: u * TAU, r: 58 + 165 * Math.sqrt(v), size: [7.5 + 6 * w, 6 + 5 * u, 5 + 4 * v], from: 0.26 + 0.36 * w, high: 50 + 120 * v, spin: 0.8 + 1.1 * u, axis, turn: w * TAU, seed: v })
    else out.push({ kind, a: u * TAU, r: 44 + 250 * Math.sqrt(v), size: [1.6 + 2 * w, 1.5 + 1.8 * u, 1.2 + 1.5 * v], from: 0.06 + 0.4 * w, high: 28 + 170 * u, spin: 1.6 + 2.6 * v, axis, turn: w * TAU, seed: w })
  }
  return out
}

export interface QuakeNow { k: number; t: number; beat: number; fired: number; aim: number; x: number; y: number; echo: boolean; dim: number }

export function quakeNow(i: FinishInput, s: FinishState): QuakeNow | null {
  if (!QUAKE.on || !s.up) return null
  const m = i.marks ?? {}
  if (m.charge === undefined || i.time < m.charge) {
    if (!QUAKE.echo || !i.power || m.arms !== undefined) return null
    const k = clamp(s.fx.aura)
    return k <= 0 ? null : { k, t: i.time - i.power.at, beat: -1, fired: -1, aim: 0, x: s.pose.x, y: s.pose.y, echo: true, dim: 0 }
  }
  const feet = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })
  const lit = m.fire !== undefined && i.time >= m.fire
  const fired = lit ? i.time - m.fire! - beamLead(m.thrust, m.fire) : -1
  const to = i.target ?? i.button ?? { x: feet.x + 1, y: feet.y }
  const aim = s.fx.beam ? s.fx.beam.aim : Math.atan2(to.y - feet.y, to.x - feet.x)
  const k = lit ? clamp(i.shot ?? i.charge ?? 1) : clamp(i.charge ?? 0)
  const over = m.end !== undefined ? i.time - m.end : -1
  return { k, t: i.time - (m.arms ?? m.charge), beat: lit ? -1 : i.time - m.charge, fired, aim, x: feet.x, y: feet.y, echo: false, dim: over < 0 ? 0 : smooth(over / QUAKE.fade) }
}

export interface RockAt { x: number; y: number; z: number; turn: number; scale: number; lift: number }

// Where a rock is: x and y from the feet in the ground's frame, z over the ground.
export function rockAt(r: Rock, q: QuakeNow): RockAt {
  const rest = r.size[2] * 0.8
  const k = q.echo ? q.k * QUAKE.echoLift : q.k
  const lift = smooth(((k - r.from) / (1 - r.from)) * QUAKE.lift)
  const out = 1 + 0.07 * lift
  const x = Math.cos(r.a) * r.r * out
  const y = Math.sin(r.a) * r.r * out
  const t = q.fired < 0 ? q.t : q.t - q.fired
  const hop = lift > 0 || r.kind === 2 ? 0 : Math.abs(Math.sin(t * (19 + 9 * r.seed) + r.turn)) * 2.4 * k
  const z = rest + r.high * lift + hop + 3 * lift * Math.sin(t * 1.7 + r.turn)
  const turn = r.spin * t * lift
  if (q.fired < 0) return { x, y, z, turn, scale: 1, lift }
  const ax = Math.cos(q.aim)
  const ay = -Math.sin(q.aim)
  const along = x * ax + y * ay
  const side = Math.abs(-x * ay + y * ax)
  if (along > 24 && side < QUAKE.way + r.size[0]) return { x, y, z, turn, scale: 1 - smooth(q.fired / 0.07), lift }
  const far = lift > 0 ? 1 : 0.12
  const u = h(Math.round(r.turn * 1000), 61)
  const v = h(Math.round(r.turn * 1000), 62)
  const len = Math.hypot(x, y) || 1
  const vx = (-ax * (230 + 380 * u) + (x / len) * (70 + 190 * v)) * far * q.k
  const vy = (-ay * (230 + 380 * u) + (y / len) * (70 + 190 * v)) * far * q.k
  const vz = (110 + 250 * v) * far
  const land = (vz + Math.sqrt(vz * vz + 2 * QUAKE.gravity * Math.max(0, z - rest))) / QUAKE.gravity
  const c = Math.min(q.fired, land)
  return { x: x + vx * c, y: y + vy * c, z: Math.max(rest, z + vz * c - 0.5 * QUAKE.gravity * c * c), turn: turn + r.spin * 3.5 * c * far, scale: 1, lift }
}

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

function crackStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uReach: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uWide: { value: QUAKE.wide } },
    vertexShader: /* glsl */ `attribute vec4 aSeg; varying vec2 vUv; varying vec4 vSeg; void main() { vUv = uv; vSeg = aSeg; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uReach; uniform float uGlow; uniform float uTime; uniform float uWide;
      varying vec2 vUv; varying vec4 vSeg;
      ${NOISE}
      void main() {
        float d = mix(vSeg.x, vSeg.y, vUv.x);
        float shown = smoothstep(uReach, uReach - 12.0, d);
        if (shown < 0.004) discard;
        float y = abs((vUv.y - 0.5) * uWide + (vn(vec2(d * 0.11, vSeg.w * 40.0)) - 0.5) * 2.4);
        float w = vSeg.z;
        float line = smoothstep(w * 0.5 + 0.8, w * 0.5 - 0.2, y);
        float head = smoothstep(uReach - 50.0, uReach - 8.0, d);
        float flick = 0.7 + 0.3 * vn(vec2(d * 0.05 - uTime * 3.0, vSeg.w * 9.0));
        float heat = uGlow * flick * (1.0 + 1.4 * head);
        float halo = exp(-y * y / (2.0 * (1.6 * w) * (1.6 * w))) * clamp(heat, 0.0, 1.0);
        vec3 gold = vec3(1.0, 0.56, 0.12);
        vec3 inside = mix(vec3(0.08, 0.06, 0.05), mix(gold, vec3(1.0, 0.9, 0.62), clamp(heat - 0.7, 0.0, 1.0)) * (0.55 + 0.75 * heat), clamp(heat * 1.2, 0.0, 1.0));
        float a = max(line, halo * 0.34) * shown;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(gold * (0.8 + 0.25 * heat), inside, line), a);
      }`
  })
}

function rockStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    toneMapped: false, fog: false,
    uniforms: { uFeet: { value: new THREE.Vector3() }, uHeat: { value: 0 }, uCold: { value: 0 } },
    vertexShader: /* glsl */ `attribute vec3 aRock; varying vec3 vW; varying vec3 vRock; void main() { vRock = aRock; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFeet; uniform float uHeat; uniform float uCold;
      varying vec3 vW; varying vec3 vRock;
      void main() {
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        if (dot(n, cameraPosition - vW) < 0.0) n = -n;
        float lam = max(0.0, dot(n, normalize(vec3(-0.35, 0.3, 0.88))));
        float top = smoothstep(0.5, 0.9, n.z) * vRock.z;
        vec3 stone = mix(vec3(0.4, 0.37, 0.34), vec3(0.25, 0.23, 0.22), vRock.x);
        vec3 c = mix(stone, vec3(0.9, 0.88, 0.84), top) * (0.3 + 0.8 * lam);
        float below = pow(clamp(0.45 - 0.55 * n.z, 0.0, 1.0), 1.6);
        float near = max(0.0, dot(n, normalize(uFeet - vW)));
        c += vec3(1.0, 0.58, 0.14) * (1.1 * below * vRock.y + 0.4 * near * uHeat);
        c += vec3(0.6, 0.8, 1.0) * uCold * near;
        gl_FragColor = vec4(c, 1.0);
      }`
  })
}

function gritStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: /* glsl */ `attribute vec4 aGrit; attribute vec2 aTone; varying vec2 vUv; varying vec2 vTone; void main() { vUv = uv; vTone = aTone; vec4 mv = modelViewMatrix * vec4(aGrit.xyz, 1.0); mv.xy += position.xy * aGrit.w; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec2 vTone;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float a = smoothstep(1.0, 0.55, r) * vTone.y;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(0.3, 0.26, 0.23), vec3(1.0, 0.72, 0.28) * 1.3, vTone.x), a);
      }`
  })
}

function arcStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
    uniforms: { uWide: { value: QUAKE.arc.wide } },
    vertexShader: /* glsl */ `
      attribute vec3 aFrom; attribute vec3 aTo; attribute vec2 aArc; uniform float uWide; varying vec2 vUv; varying vec2 vArc;
      void main() {
        vUv = uv; vArc = aArc;
        vec3 a = (modelMatrix * vec4(aFrom, 1.0)).xyz;
        vec3 b = (modelMatrix * vec4(aTo, 1.0)).xyz;
        vec3 side = normalize(cross(b - a, cameraPosition - mix(a, b, 0.5)));
        gl_Position = projectionMatrix * viewMatrix * vec4(a + (b - a) * uv.x + side * (uv.y - 0.5) * uWide, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uWide; varying vec2 vUv; varying vec2 vArc;
      ${NOISE}
      void main() {
        float env = sin(3.14159 * vUv.x);
        float off = ((vn(vec2(vUv.x * 6.0 + vArc.x * 31.0, vArc.x * 17.0)) - 0.5) * 0.7 + (vn(vec2(vUv.x * 19.0 + vArc.x * 7.0, vArc.x * 5.0)) - 0.5) * 0.25) * uWide * env;
        float d = abs((vUv.y - 0.5) * uWide - off);
        float core = smoothstep(1.0, 0.2, d);
        float halo = exp(-d * d / 9.0);
        float a = max(core, halo * 0.4) * vArc.y;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.6, 0.15) * 1.1, vec3(1.0, 0.95, 0.75) * 1.7, core), a);
      }`
  })
}

function ringStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    uniforms: { uAt: { value: 0 }, uA: { value: 0 }, uSize: { value: QUAKE.ring.to * 1.25 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uAt; uniform float uA; uniform float uSize; varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0 * uSize;
        float r = length(p);
        float w = 16.0 + 0.09 * uAt;
        float band = exp(-(r - uAt) * (r - uAt) / (2.0 * w * w));
        float trail = smoothstep(uAt - 5.0 * w, uAt, r) * step(r, uAt) * 0.35;
        float lumps = 0.45 + 0.55 * vn(vec2(atan(p.y, p.x) * 7.0, r * 0.03));
        float a = (band + trail) * lumps * uA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(0.5, 0.45, 0.4), vec3(1.0, 0.74, 0.34), band * 0.5), a);
      }`
  })
}

export interface Quake {
  object: THREE.Object3D
  pose(i: FinishInput, s: FinishState): void
  setLevel(level: Level): void
  counts(): { draws: number }
  dispose(): void
}

export function makeQuake(): Quake {
  const object = new THREE.Group()
  object.name = 'finish-quake'
  let n: { rocks: number; grit: number; arcs: number } = MOST
  const segs = cracks()
  const list = rocks()
  const along = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)
  const quad = new THREE.PlaneGeometry(1, 1)
  const stone = new THREE.IcosahedronGeometry(1, 0)
  const sp = stone.getAttribute('position') as THREE.BufferAttribute
  for (let v = 0; v < sp.count; v++) {
    const k = 0.72 + 0.5 * hash01(Math.round(sp.getX(v) * 10), Math.round(sp.getY(v) * 10), Math.round(sp.getZ(v) * 10))
    sp.setXYZ(v, sp.getX(v) * k, sp.getY(v) * k, sp.getZ(v) * k)
  }
  const slab = new THREE.BoxGeometry(2, 2, 2)

  const crackGeo = new THREE.InstancedBufferGeometry().copy(along as unknown as THREE.InstancedBufferGeometry)
  const segData = new Float32Array(segs.length * 4)
  const crackMat = crackStuff()
  const crack = new THREE.InstancedMesh(crackGeo, crackMat, segs.length)
  const m4 = new THREE.Matrix4()
  segs.forEach((g, k) => {
    const a = Math.atan2(g.y1 - g.y0, g.x1 - g.x0)
    const long = Math.hypot(g.x1 - g.x0, g.y1 - g.y0) + 2
    const c = Math.cos(a)
    const s = Math.sin(a)
    m4.set(c * long, -s * QUAKE.wide, 0, g.x0 - c, s * long, c * QUAKE.wide, 0, g.y0 - s, 0, 0, 1, 0.4, 0, 0, 0, 1)
    crack.setMatrixAt(k, m4)
    segData.set([g.d0, g.d1, g.w, g.seed], k * 4)
  })
  crackGeo.setAttribute('aSeg', new THREE.InstancedBufferAttribute(segData, 4))

  const rockMat = rockStuff()
  const make = (geo: THREE.BufferGeometry, count: number): { mesh: THREE.InstancedMesh; data: THREE.InstancedBufferAttribute; geo: THREE.InstancedBufferGeometry } => {
    const g = new THREE.InstancedBufferGeometry().copy(geo as unknown as THREE.InstancedBufferGeometry)
    const data = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aRock', data)
    return { mesh: new THREE.InstancedMesh(g, rockMat, count), data, geo: g }
  }
  const lumps = make(stone, MOST.rocks - QUAKE.slabs)
  const slabs = make(slab, QUAKE.slabs)

  const gritGeo = new THREE.InstancedBufferGeometry().copy(quad as unknown as THREE.InstancedBufferGeometry)
  const gritData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.grit * 4), 4).setUsage(THREE.DynamicDrawUsage)
  const toneData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.grit * 2), 2).setUsage(THREE.DynamicDrawUsage)
  gritGeo.setAttribute('aGrit', gritData)
  gritGeo.setAttribute('aTone', toneData)
  const gritMat = gritStuff()
  const grit = new THREE.Mesh(gritGeo, gritMat)

  const arcGeo = new THREE.InstancedBufferGeometry().copy(quad as unknown as THREE.InstancedBufferGeometry)
  const fromData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.arcs * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const toData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.arcs * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const arcData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.arcs * 2), 2).setUsage(THREE.DynamicDrawUsage)
  arcGeo.setAttribute('aFrom', fromData)
  arcGeo.setAttribute('aTo', toData)
  arcGeo.setAttribute('aArc', arcData)
  const arcMat = arcStuff()
  const arcs = new THREE.Mesh(arcGeo, arcMat)

  const ringMat = ringStuff()
  const ring = new THREE.Mesh(quad, ringMat)
  ring.scale.set(QUAKE.ring.to * 2.5, QUAKE.ring.to * 2.5, 1)

  const all: THREE.Mesh[] = [crack, ring, slabs.mesh, lumps.mesh, grit, arcs]
  all.forEach((m, k) => {
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = false
    m.renderOrder = 7
    m.userData.order = 7
    m.visible = false
    object.add(m)
    if (k >= 4) { m.renderOrder = 9; m.userData.order = 9 }
  })
  const P = new THREE.Vector3()
  const Q = new THREE.Quaternion()
  const S = new THREE.Vector3()
  const A = new THREE.Vector3()
  let draws = 0

  return {
    object,
    pose(i: FinishInput, s: FinishState): void {
      const q = quakeNow(i, s)
      draws = 0
      if (!q) {
        for (const m of all) m.visible = false
        return
      }
      const fx = q.x - 960
      const fy = 540 - q.y
      const live = 1 - q.dim
      const peak = q.beat >= 0 ? Math.exp(-q.beat * 5) : 0
      const blast = q.fired >= 0 ? Math.exp(-q.fired * 2.5) : 0

      crack.position.set(fx, fy, 0)
      const grow = q.echo ? QUAKE.echoReach * smooth(q.k * 1.4) : QUAKE.reach[1] * (QUAKE.first + (1 - QUAKE.first) * Math.pow(q.k, 0.7)) * (1 + 0.05 * peak)
      crackMat.uniforms.uReach!.value = grow
      crackMat.uniforms.uGlow!.value = q.echo ? 0.7 * q.k : (0.55 + 0.6 * q.k + 0.7 * peak + 0.9 * blast) * (0.22 + 0.78 * live)
      crackMat.uniforms.uTime!.value = q.t
      crack.visible = grow > 1
      crack.count = segs.length

      const age = q.fired >= 0 ? q.fired / QUAKE.ring.fire : q.beat
      const on = !q.echo && age >= 0 && age < QUAKE.ring.life
      ring.visible = on
      if (on) {
        const u = age / QUAKE.ring.life
        ring.position.set(fx, fy, 0.5)
        ringMat.uniforms.uAt!.value = QUAKE.ring.from + (QUAKE.ring.to - QUAKE.ring.from) * (1 - (1 - u) ** 3) * (q.fired >= 0 ? 1 : 0.35 + 0.65 * q.k)
        ringMat.uniforms.uA!.value = (1 - u) * (q.fired >= 0 ? 0.75 : 0.25 + 0.4 * q.k)
      }

      const most = q.echo ? Math.min(n.rocks, QUAKE.slabs + QUAKE.fists + QUAKE.echoRocks) : n.rocks
      let a = 0
      let b = 0
      const heat = q.echo ? 0.5 * q.k : (0.3 + 0.7 * q.k) * live * (q.fired >= 0 ? Math.max(0.25, blast) : 1)
      for (let k = q.echo ? QUAKE.slabs + QUAKE.fists : 0; k < most; k++) {
        const r = list[k]!
        const at = rockAt(r, q)
        if (at.scale <= 0.01) continue
        const flat = r.kind === 2
        P.set(fx + at.x, fy + at.y, at.z)
        A.set(r.axis[0], r.axis[1], r.axis[2])
        Q.setFromAxisAngle(flat && at.lift <= 0 && q.fired < 0 ? A.set(0, 0, 1) : A, flat && at.lift <= 0 && q.fired < 0 ? r.turn : r.turn + at.turn * (flat ? 0.6 : 1))
        S.set(r.size[0] * at.scale, r.size[1] * at.scale, r.size[2] * at.scale)
        m4.compose(P, Q, S)
        const to = flat ? slabs : lumps
        const at2 = flat ? a++ : b++
        to.mesh.setMatrixAt(at2, m4)
        to.data.setXYZ(at2, r.seed, heat * (0.35 + 0.65 * Math.min(1, at.z / 40)), flat ? 1 : r.kind === 1 ? 0.55 : 0.25)
      }
      for (const [g, count] of [[slabs, a], [lumps, b]] as const) {
        g.mesh.count = count
        g.mesh.visible = count > 0
        g.mesh.instanceMatrix.needsUpdate = true
        g.data.needsUpdate = true
      }
      rockMat.uniforms.uFeet!.value.set(fx, fy, 46)
      rockMat.uniforms.uHeat!.value = heat
      rockMat.uniforms.uCold!.value = q.fired >= 0 && q.dim <= 0 ? 0.5 * Math.min(1, q.fired * 20) * live : 0

      const gd = gritData.array as Float32Array
      const td = toneData.array as Float32Array
      let g = 0
      const hush = q.fired >= 0 ? 1 - smooth(q.fired / 0.3) : 1
      if (hush > 0) for (let k = 0; k < n.grit; k++) {
        if (k / n.grit > (q.echo ? 0.2 * q.k : 0.2 + 0.8 * q.k)) break
        const life = 0.5 + 0.7 * h(k, 71)
        const turn = q.t / life + h(k, 72)
        const c = Math.floor(turn)
        const u = turn - c
        const ang = hash01(QUAKE.seed + k, c, 73) * TAU
        const far = (20 + QUAKE.reach[0] * 1.1 * Math.sqrt(hash01(QUAKE.seed + k, c, 74))) * (q.echo ? 0.4 : 0.35 + 0.65 * q.k) * (1 + 0.25 * u + 0.5 * peak)
        const high = (16 + 130 * hash01(QUAKE.seed + k, c, 75)) * (q.echo ? 0.35 : 0.3 + 0.9 * q.k) * (1 - (1 - u) * (1 - u))
        gd.set([fx + Math.cos(ang) * far, fy + Math.sin(ang) * far, 1 + high, 0.9 + 1.5 * h(k, 76)], g * 4)
        td.set([h(k, 77) < 0.32 ? 1 : 0, Math.pow(Math.sin(Math.PI * u), 0.6) * 0.85 * hush], g * 2)
        g++
      }
      grit.visible = g > 0
      gritGeo.instanceCount = g
      gritData.needsUpdate = true
      toneData.needsUpdate = true

      const fa = fromData.array as Float32Array
      const ta = toData.array as Float32Array
      const aa = arcData.array as Float32Array
      let e = 0
      if (!q.echo && q.fired < 0 && q.k > QUAKE.arc.from) for (let k = 0; k < n.arcs; k++) {
        const tick = Math.floor(q.t * QUAKE.arc.hz) + k * 7
        if (hash01(QUAKE.seed + k, tick, 81) > 0.2 + 0.5 * q.k) continue
        const r = list[Math.floor(hash01(QUAKE.seed + k, tick, 82) * Math.min(n.rocks, QUAKE.slabs + QUAKE.fists))]!
        const at = rockAt(r, q)
        if (at.lift < 0.2) continue
        const ga = hash01(QUAKE.seed + k, tick, 83) * TAU
        const gr = 26 * hash01(QUAKE.seed + k, tick, 84)
        fa.set([fx + at.x * 0.86 + Math.cos(ga) * gr, fy + at.y * 0.86 + Math.sin(ga) * gr, 0.6], e * 3)
        ta.set([fx + at.x, fy + at.y, at.z], e * 3)
        aa.set([hash01(QUAKE.seed + k, tick, 85), 0.95], e * 2)
        e++
      }
      arcs.visible = e > 0
      arcGeo.instanceCount = e
      fromData.needsUpdate = true
      toData.needsUpdate = true
      arcData.needsUpdate = true
      for (const m of all) if (m.visible) draws++
    },
    setLevel(level: Level): void {
      n = COUNTS[level ?? 'film']
    },
    counts(): { draws: number } {
      return { draws: object.visible ? draws : 0 }
    },
    dispose(): void {
      for (const g of [along, quad, stone, slab, crackGeo, lumps.geo, slabs.geo, gritGeo, arcGeo]) g.dispose()
      for (const m of [crackMat, rockMat, gritMat, arcMat, ringMat]) m.dispose()
      crack.dispose()
      lumps.mesh.dispose()
      slabs.mesh.dispose()
    }
  }
}
