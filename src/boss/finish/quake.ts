// The ground under the charge: cracks lit from inside, grit, rocks that lift and hang, arcs and the ring of pressure.
// Frame of `object`: the ground's own. Everything is a pure function of the finish's input and state.
import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { feetFor } from '../../cursor/stand/rig'
import { room } from '../../post/look'
import { studio } from '../../post/studio'
import type { Emitter } from '../../real/types'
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
  wide: 40,
  ray: 7,
  crater: { inner: 15, lift: [3.5, 9] as const, outer: [1.5, 4.5] as const, far: 112, from: 0.08, full: 0.6, rest: 0, settle: [0.3, 1.6] as const, cracks: 0.34 },
  room: 0.5,
  roomBack: 0.6,
  lamp: { z: 12, power: 1.8, reach: 300, colour: [1, 0.6, 0.18] as [number, number, number] },
  dust: 4,
  echoReach: 104,
  echoRocks: 9,
  slabs: 5,
  slabAt: [95, 140, 185, 300, 345] as const,
  fists: 34,
  rise: 0.5,
  clear: { back: -150, side: 170, in: 0.05 },
  near: [80, 170] as const,
  lift: 1,
  gravity: 900,
  way: 48,
  ring: { life: 0.55, from: 40, to: 560, fire: 1.5 },
  arc: { hz: 22, from: 0.2, wide: 30, px: 1.1, cage: 30, reach: [40, 130] as const, fan: 1.1, lens: 0.4, floor: 3, out: 1.5 },
  fade: 2.2,
  cool: 0.9
} as const

const COUNTS = { low: { rocks: 48, grit: 26, arcs: 0 }, medium: { rocks: 80, grit: 56, arcs: 4 }, high: { rocks: 110, grit: 90, arcs: 6 }, film: { rocks: 170, grit: 200, arcs: 10 } } as const
const MOST = COUNTS.film
const TAU = Math.PI * 2
const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t) }
const h = (a: number, b: number): number => hash01(QUAKE.seed, a, b)

export interface Seg { x0: number; y0: number; x1: number; y1: number; d0: number; d1: number; w: number; w1: number; seed: number }

const rayAt = (i: number): number => ((i + 0.8 * (h(i, 11) - 0.5)) / QUAKE.rays) * TAU
const coreAt = (i: number): number => 13 + 27 * h(i % QUAKE.rays, 90)
const midAt = (i: number): number => QUAKE.rings[0] * (0.6 + 0.7 * h(i % QUAKE.rays, 91))
const farAt = (i: number): number => QUAKE.crater.far * (0.7 + 0.6 * h(i % QUAKE.rays, 92))
const wholeAt = (i: number): boolean => h(i % QUAKE.rays, 98) < 0.25
const spot = (a: number, r: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r]
const SPLIT = 5

export function cracks(): Seg[] {
  const out: Seg[] = []
  let n = 0
  const run = (x: number, y: number, a: number, home: number, d: number, len: number, w: number, depth: number): void => {
    let left = len
    while (left > 0) {
      const id = n++
      const step = Math.min(left + 6, 11 + 20 * h(id, 1))
      const big = h(id, 2) < 0.15
      const kink = big ? (h(id, 8) < 0.5 ? -1 : 1) * (0.3 + 0.4 * h(id, 9)) : (h(id, 8) - 0.5) * 0.56
      a += kink
      home += kink * (big ? 0.85 : 0.35)
      a += (home - a) * 0.1
      const x1 = x + Math.cos(a) * step
      const y1 = y + Math.sin(a) * step
      const here = w * (0.12 + 0.88 * Math.pow(Math.max(0, left / len), 1.3))
      out.push({ x0: x, y0: y, x1, y1, d0: d, d1: d + step, w: here, w1: w * (0.12 + 0.88 * Math.pow(Math.max(0, (left - step) / len), 1.3)), seed: h(id, 3) })
      if (depth < 2 && left > 50 && h(id, 4) < (depth === 0 ? 0.2 : 0.1)) {
        const turn = a + (h(id, 5) < 0.5 ? -1 : 1) * (0.5 + 0.55 * h(id, 6))
        run(x1, y1, turn, turn, d + step, left * (0.35 + 0.3 * h(id, 7)), here * 0.72, depth + 1)
      }
      x = x1
      y = y1
      d += step
      left -= step
    }
  }
  const edge = (a: [number, number], b: [number, number], d: number, w: number, seed: number): void => { out.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], d0: d - 6, d1: d + 6, w, w1: w, seed }) }
  for (let i = 0; i < QUAKE.rays; i++) {
    const a = rayAt(i)
    const from = coreAt(i)
    const len = 0.4 * QUAKE.reach[0] + (QUAKE.reach[1] - 0.4 * QUAKE.reach[0]) * Math.pow(h(i, 12), 1.5)
    run(Math.cos(a) * from, Math.sin(a) * from, a, a, from, len, QUAKE.ray * (0.55 + 0.45 * h(i, 13)), 0)
    const b = i + 1 < QUAKE.rays ? rayAt(i + 1) : rayAt(0) + TAU
    edge(spot(a, from), spot(b, coreAt(i + 1)), from, 2.2 + 1.6 * h(i, 14), h(i, 41))
    if (!wholeAt(i)) edge(spot(a, midAt(i)), spot(b, midAt(i + 1)), midAt(i), 1.8 + 1.4 * h(i, 15), h(i, 42))
  }
  edge(spot(rayAt(0), coreAt(0)), spot(rayAt(SPLIT), coreAt(SPLIT)), 6, 3.2, 0.37)
  return out
}

export interface Plate { at: [number, number][]; lift: number[]; shade: number[] }

// The pieces of floor between the cracks at the feet: the inner ring's outer edges lift, the next ring's less. Corners in order round each piece.
export function plates(): Plate[] {
  const out: Plate[] = []
  const c = QUAKE.crater
  const n = QUAKE.rays
  const up = (i: number, k: number, lo: number, hi: number): number => lo + (hi - lo) * h(i, k)
  const inner = (i: number): [number, number] => spot(rayAt(i % n), coreAt(i) - 1.6)
  const one = Array.from({ length: SPLIT + 1 }, (_, i) => inner(i))
  const two = Array.from({ length: n - SPLIT + 1 }, (_, i) => inner(SPLIT + i))
  out.push({ at: one, lift: one.map((_, i) => up(i, 103, 0.3, 1.5)), shade: one.map(() => 0.7) })
  out.push({ at: two, lift: two.map((_, i) => up(i, 104, 1, 2.8)), shade: two.map(() => 0.8) })
  for (let i = 0; i < n; i++) {
    const a0 = rayAt(i)
    const a1 = i + 1 < n ? rayAt(i + 1) : rayAt(0) + TAU
    const gap = 0.025 + 0.03 * h(i, 97)
    const kind = h(i, 98)
    const c0 = coreAt(i) + 2.5
    const c1 = coreAt(i + 1) + 2.5
    const m0 = midAt(i)
    const m1 = midAt(i + 1)
    const tip = spot((a0 + a1) / 2 + (a1 - a0) * (h(i, 105) - 0.5) * 0.5, ((farAt(i) + farAt(i + 1)) / 2) * up(i, 106, 0.9, 1.3))
    const l0 = up(i, 93, c.lift[0], c.lift[1])
    const l1 = up(i, 94, c.lift[0], c.lift[1])
    if (wholeAt(i)) {
      out.push({ at: [spot(a0 + gap * 2, c0), spot(a1 - gap * 2, c1), spot(a1 - gap, farAt(i + 1)), tip, spot(a0 + gap, farAt(i))], lift: [0.4, 0.9, l1 * 1.2, 0.6 * l0, 0.5], shade: [0.66, 0.66, 1, 1, 1] })
      continue
    }
    const low = kind > 0.8
    out.push({ at: [spot(a0 + gap * 2, c0), spot(a1 - gap * 2, c1), spot(a1 - gap, m1 - 2), spot(a0 + gap, m0 - 2)], lift: low ? [0.3, 0.5, 1.2, 0.4] : [0.4, 0.8, l1, l0], shade: low ? [0.6, 0.6, 0.74, 0.74] : [0.64, 0.64, 1, 1] })
    if (kind > 0.55 && kind < 0.68) continue
    out.push({ at: [spot(a0 + gap, m0 + 2.5), spot(a1 - gap, m1 + 2.5), spot(a1 - gap * 0.6, farAt(i + 1)), tip, spot(a0 + gap * 0.6, farAt(i))], lift: [up(i, 95, 2, 7.5), up(i, 96, 2, 7.5), up(i, 107, 0.4, 2), up(i, 108, 0.4, 1.6), up(i, 109, 0.4, 2)], shade: [0.9, 0.9, 1, 1, 1] })
  }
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
    if (kind === 2) out.push({ kind, a: (QUAKE.slabAt[i % QUAKE.slabAt.length]! + 14 * (u - 0.5)) * (Math.PI / 180), r: 92 + 60 * v, size: [20 + 11 * w, 13 + 8 * u, 4.6 + 1.6 * v], from: 0.3 + 0.3 * w, high: 60 + 130 * u, spin: 0.45 + 0.4 * v, axis, turn: w * TAU, seed: u })
    else if (kind === 1) out.push({ kind, a: u * TAU, r: 52 + 190 * Math.sqrt(v), size: [6.5 + 7 * w, 5.5 + 5 * u, 4.5 + 4 * v], from: 0.06 + 0.34 * w, high: 50 + 310 * h(i, 56), spin: 0.4 + 0.6 * u, axis, turn: w * TAU, seed: v })
    else out.push({ kind, a: u * TAU, r: 40 + 260 * Math.sqrt(v), size: [2.2 + 2.8 * w, 2 + 2.2 * u, 1.6 + 1.8 * v], from: 0.02 + 0.36 * w, high: 30 + 390 * h(i, 56), spin: 1.6 + 2.6 * v, axis, turn: w * TAU, seed: w })
  }
  return out
}

export interface QuakeNow { k: number; t: number; beat: number; fired: number; aim: number; x: number; y: number; echo: boolean; dim: number; over: number }

export function quakeNow(i: FinishInput, s: FinishState): QuakeNow | null {
  if (!QUAKE.on || !s.up) return null
  const m = i.marks ?? {}
  if (m.charge === undefined || i.time < m.charge) {
    if (!QUAKE.echo || !i.power || m.arms !== undefined) return null
    const k = clamp(s.fx.aura)
    return k <= 0 ? null : { k, t: i.time - i.power.at, beat: -1, fired: -1, aim: 0, x: s.pose.x, y: s.pose.y, echo: true, dim: 0, over: -1 }
  }
  const feet = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })
  const lit = m.fire !== undefined && i.time >= m.fire
  const fired = lit ? i.time - m.fire! - beamLead(m.thrust, m.fire) : -1
  const to = i.target ?? i.button ?? { x: feet.x + 1, y: feet.y }
  const aim = s.fx.beam ? s.fx.beam.aim : Math.atan2(to.y - feet.y, to.x - feet.x)
  const k = lit ? clamp(i.shot ?? i.charge ?? 1) : clamp(i.charge ?? 0)
  const over = m.end !== undefined ? i.time - m.end : -1
  return { k, t: i.time - (m.arms ?? m.charge), beat: lit ? -1 : i.time - m.charge, fired, aim, x: feet.x, y: feet.y, echo: false, dim: over < 0 ? 0 : smooth(over / QUAKE.fade), over }
}

// How much of the room's own light is left: down with the charge, held through the burn, back after it.
export function roomOf(q: QuakeNow | null): number {
  if (!q || q.echo) return 1
  const down = q.fired >= 0 ? q.k + (1 - q.k) * smooth(q.fired / 0.15) : smooth(q.k)
  return 1 - QUAKE.room * down * (q.over < 0 ? 1 : 1 - smooth(q.over / QUAKE.roomBack))
}

// The gold that comes up onto the figure from the broken ground while it charges.
export const rimOf = (q: QuakeNow | null): number => (!q || q.echo || q.fired >= 0 ? 0 : 0.85 * q.k)

export interface RockAt { x: number; y: number; z: number; turn: number; scale: number; lift: number }

// Where a rock is: x and y from the feet in the ground's frame, z over the ground.
export function rockAt(r: Rock, q: QuakeNow): RockAt {
  const rest = r.size[2] * 0.8
  const t = q.fired < 0 ? q.t : q.t - q.fired
  if (q.echo) {
    const up = smooth(q.k * 1.4 - 0.4 * r.seed)
    return { x: Math.cos(r.a) * r.r * 0.42, y: Math.sin(r.a) * r.r * 0.42, z: rest + (20 + 40 * r.seed) * up + 2 * up * Math.sin(t * 1.7 + r.turn), turn: r.spin * t * 0.4 * up, scale: 1, lift: up }
  }
  const k = q.fired < 0 && q.beat >= 0 ? Math.min(1, 1.9 * q.k, QUAKE.rise * q.beat) : q.k
  const lift = smooth(((k - r.from) / (1 - r.from)) * QUAKE.lift)
  const out = 1 + 0.07 * lift
  const x = Math.cos(r.a) * r.r * out
  const y = Math.sin(r.a) * r.r * out
  const hop = lift > 0 || r.kind === 2 ? 0 : Math.abs(Math.sin(t * (19 + 9 * r.seed) + r.turn)) * 2.4 * q.k
  const under = r.kind === 0 ? rest : -r.size[2] * 1.15
  const z = under + (r.high + rest - under) * lift + hop + 3 * lift * Math.sin(t * 1.7 + r.turn)
  const turn = r.spin * t * lift
  if (r.kind > 0 && lift <= 0) return { x, y, z, turn, scale: 0, lift }
  if (q.fired < 0) return { x, y, z, turn, scale: 1, lift }
  const ax = Math.cos(q.aim)
  const ay = -Math.sin(q.aim)
  const along = x * ax + y * ay
  const side = Math.abs(-x * ay + y * ax)
  if ((along > 24 && side < QUAKE.way + r.size[0]) || (lift > 0 && along > QUAKE.clear.back && side < QUAKE.clear.side)) return { x, y, z, turn, scale: 1 - smooth(q.fired / QUAKE.clear.in), lift }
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
    uniforms: { uReach: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uWide: { value: QUAKE.wide }, uRoom: { value: 1 }, uThin: { value: 0 }, uOld: { value: 0 }, uCold: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 aSeg; varying vec2 vUv; varying vec4 vSeg; varying float vLean;
      void main() {
        vUv = uv; vSeg = aSeg;
        mat4 mm = modelMatrix * instanceMatrix;
        vec4 w = mm * vec4(position, 1.0);
        vec3 side = normalize((mm * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        vec3 up = normalize((modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
        vec3 v = cameraPosition - w.xyz;
        vLean = dot(v, side) / max(dot(v, up), 0.14 * length(v));
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uReach; uniform float uGlow; uniform float uTime; uniform float uWide; uniform float uRoom; uniform float uThin; uniform float uOld; uniform float uCold;
      varying vec2 vUv; varying vec4 vSeg; varying float vLean;
      ${NOISE}
      void main() {
        float d = mix(vSeg.x, vSeg.y, vUv.x);
        float shown = smoothstep(uReach, uReach - 26.0, d);
        if (shown < 0.004) discard;
        float w = mix(vSeg.z, vSeg.w, vUv.x) * (0.3 + 0.7 * shown) * (1.0 - 0.7 * uOld);
        float half_ = 0.5 * w;
        float y = (vUv.y - 0.5) * uWide;
        float lean = clamp(abs(vLean), 0.0, 5.0);
        float ys = vLean < 0.0 ? -y : y;
        float deep = 1.2 * w + 1.0;
        float gap = smoothstep(half_ + 0.45, half_ - 0.45, abs(y));
        float hit = (ys + half_) / max(lean, 0.001);
        float wall = step(hit, deep);
        float u = clamp(hit / deep, 0.0, 1.0);
        float head = smoothstep(uReach - 60.0, uReach - 10.0, d);
        float flick = 0.72 + 0.28 * vn(vec2(d * 0.05 - uTime * 3.0, vSeg.x * 0.37));
        float heat = uGlow * flick * (1.0 + 1.2 * head) * smoothstep(0.4, 2.6, w);
        float on = clamp(heat * 1.3, 0.0, 1.0);
        vec3 gold = mix(vec3(1.0, 0.56, 0.12), vec3(0.55, 0.78, 1.2), uCold);
        vec3 hot = mix(gold, mix(vec3(1.0, 0.9, 0.62), vec3(0.88, 0.96, 1.0), uCold), clamp(heat - 0.7, 0.0, 1.0)) * (0.6 + 0.9 * heat);
        vec3 dark = vec3(0.05, 0.045, 0.042);
        vec3 stone = vec3(0.2, 0.19, 0.18) * uRoom;
        vec3 side = mix(mix(stone, dark, smoothstep(0.0, 0.35, u)), hot * 0.8, u * u * on);
        vec3 inside = mix(mix(dark, hot, on), side, wall);
        float lip = smoothstep(half_ + 1.5, half_ + 0.2, abs(y)) * (1.0 - gap) * (ys < 0.0 ? 1.0 : 0.35);
        float halo = exp(-y * y / (2.0 * (1.1 * w + 2.0) * (1.1 * w + 2.0))) * clamp(heat, 0.0, 1.0);
        float a = max(gap, max(lip * 0.7 * on, halo * 0.2)) * shown * mix(1.0, 0.8 * smoothstep(2.2, 4.6, w / (1.0 - 0.7 * uOld)), uThin) * (1.0 - 0.45 * uOld);
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(gold * (0.85 + 0.3 * heat), inside, gap), a);
      }`
  })
}

function rockStuff(): THREE.MeshPhysicalMaterial {
  return studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, roughness: 0.66, metalness: 0, specularIntensity: 0.4, flatShading: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
}

const WHITE: [number, number, number] = [0.84, 0.83, 0.81]
const stoneOf = (a: number, b: number): [number, number, number] => { const g = 0.13 + 0.17 * h(a, b); return [g * 1.07, g, g * 0.94] }

function meshOf(tris: number[][], tones: [number, number, number][]): THREE.BufferGeometry {
  const pos = new Float32Array(tris.length * 9)
  const col = new Float32Array(tris.length * 9)
  tris.forEach((t, k) => {
    pos.set(t, k * 9)
    for (let v = 0; v < 3; v++) col.set(tones[k]!, k * 9 + v * 3)
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

// A piece of the floor, two units across: its flat white top, broken stone on every other side.
export function chunk(seed: number, n: number, taper: number): THREE.BufferGeometry {
  const top: number[][] = []
  const low: number[][] = []
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.6 * (h(seed + i, 101) - 0.5)) / n) * TAU
    const r = 0.74 + 0.42 * h(seed + i, 102)
    top.push([Math.cos(a) * r, Math.sin(a) * r, 1])
    const b = a + 0.5 * (h(seed + i, 103) - 0.5)
    const q = (0.5 + 0.55 * h(seed + i, 104)) * taper
    low.push([Math.cos(b) * q, Math.sin(b) * q, -0.55 - 0.6 * h(seed + i, 105)])
  }
  const foot = [0.3 * (h(seed, 106) - 0.5), 0.3 * (h(seed, 107) - 0.5), -1.3]
  const tris: number[][] = []
  const tones: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    tris.push([0, 0, 1, ...top[i]!, ...top[j]!], [...top[i]!, ...low[i]!, ...low[j]!], [...top[i]!, ...low[j]!, ...top[j]!], [...foot, ...low[j]!, ...low[i]!])
    tones.push(WHITE, stoneOf(seed + i, 108), stoneOf(seed + i, 109), stoneOf(seed + i, 110))
  }
  return meshOf(tris, tones)
}

function craterGeometry(list: Plate[]): THREE.BufferGeometry {
  const tris: number[][] = []
  const tones: [number, number, number][] = []
  list.forEach((p, k) => {
    const at = p.at.map((c, i) => [c[0], c[1], p.lift[i]!])
    const down = p.at.map((c) => [c[0] * 0.99, c[1] * 0.99, -4])
    const tone = (i: number): [number, number, number] => [WHITE[0] * p.shade[i]!, WHITE[1] * p.shade[i]!, WHITE[2] * p.shade[i]!]
    const m = at.length
    for (let i = 1; i < m - 1; i++) {
      tris.push([...at[0]!, ...at[i + 1]!, ...at[i]!])
      tones.push(tone(i))
    }
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m
      tris.push([...at[i]!, ...at[j]!, ...down[j]!], [...at[i]!, ...down[j]!, ...down[i]!])
      tones.push(stoneOf(k * 16 + i, 111), stoneOf(k * 16 + i, 112))
    }
  })
  return meshOf(tris, tones)
}

function gritStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uRoom: { value: 1 }, uCold: { value: 0 } },
    vertexShader: /* glsl */ `attribute vec4 aGrit; attribute vec2 aTone; varying vec2 vUv; varying vec2 vTone; void main() { vUv = uv; vTone = aTone; vec4 mv = modelViewMatrix * vec4(aGrit.xyz, 1.0); mv.xy += position.xy * aGrit.w; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float uRoom; uniform float uCold; varying vec2 vUv; varying vec2 vTone;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float dust = step(0.25, vTone.x) * step(vTone.x, 0.75);
        float a = mix(smoothstep(1.0, 0.55, r), (1.0 - r) * (1.0 - r) * step(r, 1.0), dust) * vTone.y;
        if (a < 0.004) discard;
        vec3 c = vTone.x > 0.75 ? mix(vec3(1.0, 0.72, 0.28) * 1.3, vec3(0.55, 0.78, 1.2) * 0.45, uCold) : mix(vec3(0.24, 0.21, 0.19) * uRoom, vec3(0.5, 0.42, 0.33) * (0.4 + 0.6 * uRoom) + vec3(0.3, 0.16, 0.03) * (1.0 - uCold), dust);
        gl_FragColor = vec4(c, a);
      }`
  })
}

function arcStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
    uniforms: { uWide: { value: QUAKE.arc.wide } },
    vertexShader: /* glsl */ `
      attribute vec3 aFrom; attribute vec3 aTo; attribute vec2 aArc; uniform float uWide; varying vec2 vUv; flat varying vec2 vArc;
      void main() {
        vUv = uv; vArc = aArc;
        vec3 a = (modelMatrix * vec4(aFrom, 1.0)).xyz;
        vec3 b = (modelMatrix * vec4(aTo, 1.0)).xyz;
        vec3 side = normalize(cross(b - a, cameraPosition - mix(a, b, 0.5)));
        gl_Position = projectionMatrix * viewMatrix * vec4(a + (b - a) * uv.x + side * (uv.y - 0.5) * uWide, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uWide; varying vec2 vUv; flat varying vec2 vArc;
      const float ARC_PX = ${QUAKE.arc.px.toFixed(2)};
      ${NOISE}
      float kn(float i, float s) { return h21(vec2(i * 1.37 + s * 31.0, s * 17.0 + 3.1)) - 0.5; }
      float bend(float x, float n, float s) { float i = floor(x * n); float f = fract(x * n); return mix(kn(i, s), kn(i + 1.0, s), f * f * (3.0 - 2.0 * f)); }
      void main() {
        float amp = 0.3 * uWide;
        float env = min(1.0, min(vUv.x, 1.0 - vUv.x) * 5.0);
        float off = (bend(vUv.x, 3.0, vArc.x) * 1.2 + bend(vUv.x, 7.0, vArc.x + 0.37) * 0.3) * amp * env;
        float g = (vUv.y - 0.5) * uWide - off;
        float d = abs(g) / max(length(vec2(dFdx(g), dFdy(g))), 1e-5);
        float wv = ARC_PX * (0.8 + 0.4 * h21(vec2(vArc.x * 53.0, 1.0))) * (0.5 + 0.5 * env);
        float core = smoothstep(wv, wv * 0.5, d);
        float halo = exp(-d * d / (2.0 * (wv * 2.2) * (wv * 2.2)));
        float a = max(core, halo * 0.22) * vArc.y;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(0.3, 0.55, 1.0) * 1.2, vec3(0.86, 0.95, 1.0) * 1.7, core), a);
      }`
  })
}

function ringStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    uniforms: { uAt: { value: 0 }, uA: { value: 0 }, uSize: { value: QUAKE.ring.to * 1.25 }, uRoom: { value: 1 }, uCold: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uAt; uniform float uA; uniform float uSize; uniform float uRoom; uniform float uCold; varying vec2 vUv;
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
        gl_FragColor = vec4(mix(mix(vec3(0.5, 0.45, 0.4), vec3(0.4, 0.45, 0.52), uCold) * uRoom, mix(vec3(1.0, 0.74, 0.34), vec3(0.6, 0.8, 1.1), uCold), band * 0.5), a);
      }`
  })
}

export interface Quake {
  object: THREE.Object3D
  pose(i: FinishInput, s: FinishState, light?: (e: Emitter) => void): void
  setLevel(level: Level): void
  counts(): { draws: number }
  dispose(): void
}

export function makeQuake(): Quake {
  const object = new THREE.Group()
  object.name = 'finish-quake'
  let n: { rocks: number; grit: number; arcs: number } = MOST
  const segs = cracks().sort((a, b) => a.d0 - b.d0)
  const list = rocks()
  const along = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)
  const quad = new THREE.PlaneGeometry(1, 1)
  const stone = chunk(3, 5, 0.8)
  const slab = chunk(17, 7, 0.95)
  const craterGeo = craterGeometry(plates())

  const crackGeo = new THREE.InstancedBufferGeometry().copy(along as unknown as THREE.InstancedBufferGeometry)
  const segData = new Float32Array(segs.length * 4)
  const crackMat = crackStuff()
  const crack = new THREE.InstancedMesh(crackGeo, crackMat, segs.length)
  const m4 = new THREE.Matrix4()
  segs.forEach((g, k) => {
    const a = Math.atan2(g.y1 - g.y0, g.x1 - g.x0)
    const back = 0.35 * g.w
    const long = Math.hypot(g.x1 - g.x0, g.y1 - g.y0) + back + 0.35 * g.w1
    const c = Math.cos(a)
    const s = Math.sin(a)
    m4.set(c * long, -s * QUAKE.wide, 0, g.x0 - c * back, s * long, c * QUAKE.wide, 0, g.y0 - s * back, 0, 0, 1, 0.4, 0, 0, 0, 1)
    crack.setMatrixAt(k, m4)
    segData.set([g.d0, g.d1, g.w, g.w1], k * 4)
  })
  crackGeo.setAttribute('aSeg', new THREE.InstancedBufferAttribute(segData, 4))

  const rockMat = rockStuff()
  const lumps = new THREE.InstancedMesh(stone, rockMat, MOST.rocks - QUAKE.slabs)
  const slabs = new THREE.InstancedMesh(slab, rockMat, QUAKE.slabs)
  const crater = new THREE.Mesh(craterGeo, rockMat)
  for (const m of [lumps, slabs]) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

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

  const all: THREE.Mesh[] = [crater, crack, ring, slabs, lumps, grit, arcs]
  all.forEach((m, k) => {
    m.frustumCulled = false
    m.castShadow = m === slabs || m === lumps
    m.receiveShadow = m === slabs || m === lumps || m === crater
    m.renderOrder = 7
    m.userData.order = 7
    m.visible = false
    object.add(m)
    if (k >= 5) { m.renderOrder = 9; m.userData.order = 9 }
  })
  const P = new THREE.Vector3()
  const Q = new THREE.Quaternion()
  const Y = new THREE.Quaternion()
  const S = new THREE.Vector3()
  const A = new THREE.Vector3()
  const UP = new THREE.Vector3(0, 0, 1)
  const C = new THREE.Color()
  let draws = 0

  return {
    object,
    pose(i: FinishInput, s: FinishState, light?: (e: Emitter) => void): void {
      const q = quakeNow(i, s)
      draws = 0
      room.light = roomOf(q) * (i.room ?? 1)
      room.env = i.room ?? 1
      room.glass = i.glass ?? i.room ?? 1
      if (!q) {
        for (const m of all) m.visible = false
        return
      }
      const fx = q.x - 960
      const fy = 540 - q.y
      const peak = q.beat >= 0 ? Math.exp(-q.beat * 5) : 0
      if (light && !q.echo && q.fired < 0 && q.k > 0.02) light({ x: q.x, y: q.y, z: QUAKE.lamp.z, colour: QUAKE.lamp.colour, power: QUAKE.lamp.power * q.k * (1 + 0.5 * peak), reach: QUAKE.lamp.reach })

      crack.position.set(fx, fy, 0)
      const grow = q.echo ? QUAKE.echoReach * smooth(q.k * 1.4) : QUAKE.reach[1] * (QUAKE.first + (1 - QUAKE.first) * Math.pow(q.k, 0.7)) * (1 + 0.05 * peak)
      const settle = q.fired < 0 ? 0 : smooth((q.fired - QUAKE.crater.settle[0]) / (QUAKE.crater.settle[1] - QUAKE.crater.settle[0]))
      crackMat.uniforms.uReach!.value = grow * (1 - (1 - QUAKE.crater.cracks) * settle)
      const cool = q.fired >= 0 ? Math.exp(-q.fired / QUAKE.cool) : 1
      crackMat.uniforms.uGlow!.value = q.echo ? 0.7 * q.k : (0.55 + 0.6 * q.k + 0.7 * peak) * cool * (q.fired >= 0 ? 0.3 * room.beam : 1)
      crackMat.uniforms.uThin!.value = 1 - cool
      crackMat.uniforms.uOld!.value = settle
      crackMat.uniforms.uCold!.value = q.fired >= 0 ? 1 : 0
      crackMat.uniforms.uTime!.value = q.t
      crackMat.uniforms.uRoom!.value = room.light * room.beam
      crack.visible = grow > 1
      crack.count = segs.length

      const sunk = q.echo ? 0 : smooth((q.k - QUAKE.crater.from) / (QUAKE.crater.full - QUAKE.crater.from))
      crater.visible = sunk * (1 - (1 - QUAKE.crater.rest) * settle) > 0.01
      crater.position.set(fx, fy, 0.3)
      crater.scale.set(1, 1, sunk * (1 + 0.12 * peak) * (1 - (1 - QUAKE.crater.rest) * settle))

      const age = q.fired >= 0 ? q.fired / QUAKE.ring.fire : q.beat
      const on = !q.echo && age >= 0 && age < QUAKE.ring.life
      ring.visible = on
      if (on) {
        const u = age / QUAKE.ring.life
        ring.position.set(fx, fy, 0.5)
        ringMat.uniforms.uAt!.value = QUAKE.ring.from + (QUAKE.ring.to - QUAKE.ring.from) * (1 - (1 - u) ** 3) * (q.fired >= 0 ? 1 : 0.35 + 0.65 * q.k)
        ringMat.uniforms.uA!.value = (1 - u) * (q.fired >= 0 ? 0.4 : 0.25 + 0.4 * q.k)
        ringMat.uniforms.uRoom!.value = room.light * room.beam
        ringMat.uniforms.uCold!.value = q.fired >= 0 ? 1 : 0
      }

      const most = q.echo ? Math.min(n.rocks, QUAKE.slabs + QUAKE.fists + QUAKE.echoRocks) : n.rocks
      let a = 0
      let b = 0
      for (let k = q.echo ? QUAKE.slabs + QUAKE.fists : 0; k < most; k++) {
        const r = list[k]!
        const at = rockAt(r, q)
        const eye = at.lift > 0 ? s.fx.lens?.eye : undefined
        if (eye) at.scale *= smooth((Math.hypot(fx + at.x - eye[0], fy + at.y - eye[1], at.z - eye[2]) - QUAKE.near[0]) / (QUAKE.near[1] - QUAKE.near[0]))
        if (at.scale <= 0.01) continue
        const flat = r.kind === 2
        P.set(fx + at.x, fy + at.y, at.z)
        Y.setFromAxisAngle(UP, r.turn)
        Q.setFromAxisAngle(A.set(r.axis[0], r.axis[1], r.axis[2]), at.turn * (flat ? 0.6 : 1)).multiply(Y)
        S.set(r.size[0] * at.scale, r.size[1] * at.scale, r.size[2] * at.scale)
        m4.compose(P, Q, S)
        const to = flat ? slabs : lumps
        const slot = flat ? a++ : b++
        to.setMatrixAt(slot, m4)
        to.setColorAt(slot, r.kind === 0 ? C.setRGB(0.5, 0.48, 0.46) : C.setRGB(1, 1, 1))
      }
      for (const [g, count] of [[slabs, a], [lumps, b]] as const) {
        g.count = count
        g.visible = count > 0
        g.instanceMatrix.needsUpdate = true
        if (g.instanceColor) g.instanceColor.needsUpdate = true
      }

      const gd = gritData.array as Float32Array
      const td = toneData.array as Float32Array
      let g = 0
      const hush = q.fired >= 0 ? 1 - smooth(q.fired / 0.3) : 1
      let open = 0
      while (open < segs.length && segs[open]!.d0 < grow) open++
      if (hush > 0 && open > 0) for (let k = 0; k < n.grit; k++) {
        if (k / n.grit > (q.echo ? 0.2 * q.k : 0.25 + 0.75 * q.k)) break
        const puff = k % QUAKE.dust === 0
        const life = (puff ? 1.1 : 0.5) + 0.7 * h(k, 71)
        const turn = q.t / life + h(k, 72)
        const c = Math.floor(turn)
        const u = turn - c
        const seg = segs[Math.floor(hash01(QUAKE.seed + k, c, 73) * open)]!
        const w = hash01(QUAKE.seed + k, c, 74)
        const gx = seg.x0 + (seg.x1 - seg.x0) * w
        const gy = seg.y0 + (seg.y1 - seg.y0) * w
        const out = 1 + (puff ? 0.1 : 0.05) * u
        const high = (puff ? 30 + 70 * hash01(QUAKE.seed + k, c, 75) : 30 + 170 * hash01(QUAKE.seed + k, c, 75)) * (q.echo ? 0.35 : 0.35 + 0.8 * q.k) * (puff ? u : 1 - (1 - u) * (1 - u))
        gd.set([fx + gx * out, fy + gy * out, 1 + high, puff ? (9 + 12 * h(k, 76)) * (0.5 + 0.9 * u) : 0.9 + 1.6 * h(k, 76)], g * 4)
        td.set([puff ? 0.5 : h(k, 77) < 0.32 ? 1 : 0, (puff ? 0.34 * Math.sin(Math.PI * u) : Math.pow(Math.sin(Math.PI * u), 0.6) * 0.85) * hush], g * 2)
        g++
      }
      grit.visible = g > 0
      gritGeo.instanceCount = g
      gritMat.uniforms.uRoom!.value = room.light * room.beam
      gritMat.uniforms.uCold!.value = q.fired >= 0 ? 1 : 0
      gritData.needsUpdate = true
      toneData.needsUpdate = true

      const fa = fromData.array as Float32Array
      const ta = toData.array as Float32Array
      const aa = arcData.array as Float32Array
      let e = 0
      const ball = s.fx.ball
      const hot = ball ? [ball.x - 960, 540 - ball.y, ball.z] : [fx, fy, 50]
      if (!q.echo && q.fired < 0 && q.k > QUAKE.arc.from) for (let k = 0; k < n.arcs; k++) {
        const tick = Math.floor(q.t * QUAKE.arc.hz + h(k, 86)) + k * 7
        if (hash01(QUAKE.seed + k, tick, 81) > 0.3 + 0.5 * q.k) continue
        // No arc starts on the figure: each runs in to the cage of the hands from the side the figure is not on. The raised ones are left out when they would lie between the hands and the lens; the ones on the floor stop `out` cages short of the point under the ball.
        const ax = hot[0]! - fx, ay = hot[1]! - fy
        const away = Math.hypot(ax, ay) > 1 ? Math.atan2(ay, ax) : Math.PI
        const ga = away + (hash01(QUAKE.seed + k, tick, 83) - 0.5) * 2 * QUAKE.arc.fan
        const low = k % 2 === 1
        const el = low ? 0 : hash01(QUAKE.seed + k, tick, 84) * 1.2 - 0.2
        const len = QUAKE.arc.reach[0] + (QUAKE.arc.reach[1] - QUAKE.arc.reach[0]) * hash01(QUAKE.seed + k, tick, 82) * (0.5 + 0.5 * q.k)
        const dx = Math.cos(el) * Math.cos(ga), dy = Math.cos(el) * Math.sin(ga), dz = Math.sin(el)
        const eye = s.fx.lens?.eye
        if (eye && !low) {
          const lx = eye[0] - hot[0]!, ly = eye[1] - hot[1]!, lz = eye[2] - hot[2]!
          if ((dx * lx + dy * ly + dz * lz) / Math.max(1, Math.hypot(lx, ly, lz)) > QUAKE.arc.lens) continue
        }
        const oz = low ? QUAKE.arc.floor : hot[2]!
        const near = QUAKE.arc.cage * (low ? QUAKE.arc.out : 1)
        fa.set([hot[0]! + dx * (near + len), hot[1]! + dy * (near + len), Math.max(QUAKE.arc.floor, oz + dz * (near + len))], e * 3)
        ta.set([hot[0]! + dx * near, hot[1]! + dy * near, Math.max(QUAKE.arc.floor, oz + dz * near)], e * 3)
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
      room.light = 1
      room.env = 1
      room.glass = 1
      for (const g of [along, quad, stone, slab, craterGeo, crackGeo, gritGeo, arcGeo]) g.dispose()
      for (const m of [crackMat, rockMat, gritMat, arcMat, ringMat]) m.dispose()
      crack.dispose()
      lumps.dispose()
      slabs.dispose()
    }
  }
}
