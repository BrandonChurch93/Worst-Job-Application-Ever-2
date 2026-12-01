import * as THREE from 'three'
import { STAND, toPage, type StandPose } from './rig'
import { UNIT } from '../contract'

export const STREAK = { floor: 26, ramp: 4, life: 6, steps: 4, third: 1 / 3, back: 9, lick: 46, deep: 0.5, lit: 0.7, run: 4, lift: 12, clean: 2, smear: [80, 100], shown: 0 } as const

export const STREAK_LEAPS: readonly (readonly [number, number])[] = [[9429, 9435], [9619, 9636]]
export const STREAK_SPANS: readonly (readonly [number, number])[] = STREAK.shown > 0 ? STREAK_LEAPS : []
export const streakOn = (film: number): boolean => { const f = Math.floor(film); return STREAK_SPANS.some(([a, b]) => f >= a && f <= b) }

export type V3 = [number, number, number]
export interface Eye { eye: V3; target: V3; up: V3; fov: number }

export const middleOf = (p: StandPose): V3 => { const c = toPage(p, p.hip[0], p.hip[1] + STREAK.lift, 0); return [c.x - 960, 540 - c.y, c.z] }

export function onScreen(l: Eye, p: V3): [number, number] {
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const unit = (a: V3): V3 => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n] }
  const fw = unit(sub(l.target, l.eye)), r = unit(cross(fw, l.up)), u = cross(r, fw), d = sub(p, l.eye)
  const k = 540 / Math.tan((l.fov * Math.PI) / 360) / Math.max(dot(d, fw), 1)
  return [dot(d, r) * k, dot(d, u) * k]
}

export interface StreakPoint { at: V3; along: V3; wide: number; live: number; far: number }

export function streakPoints(poseAt: (ago: number) => StandPose | null, calm = 1): StreakPoint[] | null {
  if (calm <= 0.004) return null
  const S = STREAK.steps, n = STREAK.life * S + 1
  const head = poseAt(0)
  const wide = (STREAK.third * 2 * STAND.pivot[0] * UNIT * (head?.scale ?? 1)) / 2
  const seen = new Map<number, V3 | null>()
  const pt = (i: number): V3 | null => {
    if (!seen.has(i)) { const p = poseAt(i / S); seen.set(i, p ? middleOf(p) : null) }
    return seen.get(i)!
  }
  const speed = (i: number): number => { const a = pt(i), b = pt(i + S); return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : 0 }
  const long = (i: number): boolean => {
    let run = 1
    for (let k = 1; run < STREAK.run && speed(i + k * S) > STREAK.floor; k++) run++
    for (let k = 1; run < STREAK.run && speed(i - k * S) > STREAK.floor; k++) run++
    return run >= STREAK.run
  }
  let since = 0
  while (since <= STREAK.clean && !(speed(since * S) > STREAK.floor && long(since * S))) since++
  const still = Math.max(0, 1 - since / STREAK.clean) * calm
  if (still <= 0.004) return null
  const out: StreakPoint[] = []
  let any = false, far = 0
  for (let i = 0; i < n; i++) {
    const here = pt(i) ?? pt(i - 1)
    const last = i > 0 ? pt(i - 1) : null
    if (here && last) far += Math.hypot(here[0] - last[0], here[1] - last[1], here[2] - last[2])
    const k = i / (n - 1)
    const v = speed(i)
    const gate = v > STREAK.floor && long(i) ? Math.min(1, (v - STREAK.floor) / STREAK.ramp) : 0
    const l = here ? still * gate * (1 - k) ** 1.2 : 0
    const a = pt(Math.max(0, i - 1)) ?? here, b = pt(i + 1) ?? here
    const t: V3 = a && b ? [a[0] - b[0], a[1] - b[1], a[2] - b[2]] : [1, 0, 0]
    const tl = Math.hypot(t[0], t[1], t[2]) || 1
    out.push({ at: here ?? [0, 0, 0], along: [t[0] / tl, t[1] / tl, t[2] / tl], wide: wide * (1 - k) ** 0.7, live: l, far })
    if (l > 0.004) any = true
  }
  return any ? out : null
}

export function smearOf(f: number, was: (f: number) => StandPose | null, lens: (f: number) => Eye | null, open: number): number {
  const a = was(f), b = was(f + open), la = lens(f), lb = lens(f + open)
  if (!a || !b || !la || !lb) return 0
  const pa = onScreen(la, middleOf(a)), pb = onScreen(lb, middleOf(b))
  return Math.hypot(pa[0] - pb[0], pa[1] - pb[1])
}

export function calmOf(film: number, smear: (f: number) => number): number {
  let calm = 1
  for (let j = 0; j <= STREAK.life; j++) {
    const t = Math.min(1, Math.max(0, (smear(Math.floor(film) - j) - STREAK.smear[0]) / (STREAK.smear[1] - STREAK.smear[0])))
    calm = Math.min(calm, 1 - t * t * (3 - 2 * t))
  }
  return calm
}

export interface Streak {
  object: THREE.Object3D
  pose(at: ((ago: number) => StandPose | null) | null, calm?: number): void
  dispose(): void
}

function stuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uBack: { value: STREAK.back }, uLick: { value: new THREE.Vector3(1, STREAK.deep, STREAK.lit) } },
    vertexShader: /* glsl */ `
      attribute vec3 aTan; attribute float aSide; attribute float aLive; attribute float aU; attribute float aAge; attribute float aT;
      uniform float uBack;
      varying float vU; varying float vLive; varying float vAge; varying float vT;
      void main() {
        vAge = aAge;
        vT = aT;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        bool flat_ = projectionMatrix[3][3] > 0.5;
        vec3 t = mat3(modelViewMatrix) * aTan;
        vec3 eye = flat_ ? vec3(0.0, 0.0, 1.0) : normalize(-mv.xyz);
        vec3 side = cross(t, eye);
        side = length(side) > 1e-4 ? normalize(side) : vec3(1.0, 0.0, 0.0);
        mv.xyz += side * aSide;
        if (flat_) mv.z -= uBack;
        else mv.xyz *= 1.0 + uBack / max(-mv.z, 1.0);
        vU = aU;
        vLive = aLive;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uLick;
      varying float vU; varying float vLive; varying float vAge; varying float vT;
      void main() {
        float u = abs(vU);
        float aa = max(fwidth(vU), 1e-4) * 1.2;
        float tooth = fract(vT * uLick.x + step(0.0, vU) * 0.37);
        float edge = 1.0 - uLick.y * tooth * (0.35 + 0.65 * vAge);
        float x = u / edge;
        float live = min(1.0, vLive * 1.6);
        float xi = x / uLick.z;
        float lit = 1.0 - smoothstep(1.0 - aa / uLick.z, 1.0 + aa / uLick.z, xi);
        float bed = 0.85 * pow(1.0 - smoothstep(uLick.z, 1.0, x), 0.6);
        float cover = live * mix(bed, 1.0, lit);
        if (cover < 0.004) discard;
        float young = 1.0 - vAge;
        float core = (1.0 - smoothstep(0.2, 0.6, xi)) * (0.3 + 0.7 * young);
        float ember = 1.0 - smoothstep(0.45, 1.0, xi);
        vec3 hot = mix(vec3(0.9, 0.22, 0.02), vec3(1.0, 0.48, 0.05), ember);
        hot = mix(hot, vec3(1.0, 0.76, 0.24), core);
        gl_FragColor = vec4(hot * lit * live + vec3(1.0, 0.68, 0.14) * core * live * 0.3, cover);
      }`
  })
}

export function makeStreak(): Streak {
  const n = STREAK.life * STREAK.steps + 1
  const geo = new THREE.BufferGeometry()
  const at = new Float32Array(n * 2 * 3), tan = new Float32Array(n * 2 * 3), side = new Float32Array(n * 2), live = new Float32Array(n * 2), when = new Float32Array(n * 2)
  const index: number[] = []
  for (let i = 0; i < n - 1; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
  geo.setIndex(index)
  const attr = (a: Float32Array, size: number): THREE.BufferAttribute => { const b = new THREE.BufferAttribute(a, size); b.setUsage(THREE.DynamicDrawUsage); return b }
  geo.setAttribute('position', attr(at, 3))
  geo.setAttribute('aTan', attr(tan, 3))
  geo.setAttribute('aSide', attr(side, 1))
  geo.setAttribute('aLive', attr(live, 1))
  geo.setAttribute('aT', attr(when, 1))
  geo.setAttribute('aAge', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n * 2 }, (_, i) => Math.floor(i / 2) / (n - 1))), 1))
  geo.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n * 2 }, (_, i) => (i % 2 ? 1 : -1))), 1))
  const mat = stuff()
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'streak'
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  mesh.visible = false
  return {
    object: mesh,
    pose(poseAt, calm = 1): void {
      mesh.visible = false
      const pts = poseAt ? streakPoints(poseAt, calm) : null
      if (!pts) return
      pts.forEach((p, i) => {
        for (let s = 0; s < 2; s++) {
          const o = (2 * i + s) * 3
          at[o] = p.at[0]; at[o + 1] = p.at[1]; at[o + 2] = p.at[2]
          tan[o] = p.along[0]; tan[o + 1] = p.along[1]; tan[o + 2] = p.along[2]
          side[2 * i + s] = (s ? 1 : -1) * p.wide
          live[2 * i + s] = p.live
          when[2 * i + s] = p.far / STREAK.lick
        }
      })
      for (const name of ['position', 'aTan', 'aSide', 'aLive', 'aT']) (geo.getAttribute(name) as THREE.BufferAttribute).needsUpdate = true
      mesh.visible = true
    },
    dispose(): void { geo.dispose(); mat.dispose() }
  }
}
