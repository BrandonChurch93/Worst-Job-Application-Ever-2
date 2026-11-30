import * as THREE from 'three'
import { hash01 } from '../../core/random'
import type { StandPose } from './rig'

// The film's power-up flame: many narrow tongues with torn tips that rise from a ring of small flames on the ground round the feet. `r`: the ring's radius in the figure's own px. `tall`: the tallest tongue and the lowest. `wide`: a tongue's card; the tongue itself is a fifth of it at its widest. `front`: the share of its height a tongue between the lens and the figure keeps.
export const FLAME = { r: 60, tongues: 56, small: 44, tall: [120, 16] as const, wide: 34, front: 0.3, line: 1.7, wash: 0.1, seed: 5209 } as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { return 0.6 * vn(p) + 0.3 * vn(p * 2.1 + 3.7) + 0.1 * vn(p * 4.3 + 9.1); }
`

const over = { transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide } as const

function tongueStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uHot: { value: 0 }, uMid: { value: new THREE.Vector3() }, uR: { value: 1 }, uFront: { value: FLAME.front } },
    vertexShader: /* glsl */ `
      attribute vec3 aFoot; attribute vec4 aShape;
      uniform vec3 uMid; uniform float uR; uniform float uFront;
      varying vec2 vUv; varying vec4 vShape;
      void main() {
        vUv = uv; vShape = aShape;
        float s = length(modelMatrix[0].xyz);
        vec4 foot = viewMatrix * modelMatrix * vec4(aFoot, 1.0);
        vec4 mid = viewMatrix * modelMatrix * vec4(uMid, 1.0);
        vec2 up = (viewMatrix * vec4(normalize(modelMatrix[2].xyz), 0.0)).xy + vec2(0.0, 0.3);
        up = normalize(up);
        float near = smoothstep(-0.25, 0.45, (foot.z - mid.z) / max(uR * s, 1e-3));
        float side = smoothstep(0.35, 0.95, abs(foot.x - mid.x) / max(uR * s, 1e-3));
        float h = aShape.y * mix(mix(0.5, 1.0, side), uFront, near);
        vec2 at = vec2(up.y, -up.x) * (position.x * aShape.x) + up * (position.y * h);
        gl_Position = projectionMatrix * (foot + vec4(at * s, 0.0, 0.0));
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform float uHot;
      varying vec2 vUv; varying vec4 vShape;
      ${NOISE}
      void main() {
        float seed = vShape.z;
        float tall = 0.74 + 0.26 * vn(vec2(seed * 31.0, uTime * 3.1 + seed * 7.0));
        float t = clamp(vUv.y / tall, 0.0, 1.0);
        float sway = sin(t * 5.2 + seed * 40.0 - uTime * 5.5) * 0.2 * t + (fbm(vec2(seed * 9.0, t * 2.6 - uTime * 2.4)) - 0.5) * 0.42 * t;
        float x = (vUv.x - 0.5) * 2.0 - sway - vShape.w * 0.42 * pow(t, 2.6);
        float w = 0.43 * pow(t + 0.02, 0.35) * pow(1.0 - t, 0.9) + 0.02 * (1.0 - t);
        float ax = abs(x);
        float body = smoothstep(w, w * 0.7, ax) * step(vUv.y, tall);
        float rip = fbm(vec2(x * 7.0 + seed * 13.0, t * 6.0 - uTime * 3.4));
        body *= smoothstep(-0.12, 0.02, rip + 0.25 - 0.8 * smoothstep(0.55, 1.0, t));
        float edge = smoothstep(w * 0.3, w * 0.8, ax);
        float core = smoothstep(w * 0.45, 0.0, ax) * (1.0 - t);
        vec3 col = mix(vec3(2.1, 1.25, 0.22), vec3(1.6, 0.52, 0.03), smoothstep(0.25, 0.95, t));
        col = mix(col, vec3(2.0, 1.5, 0.5), edge * (1.0 - 0.6 * t));
        col = mix(col, vec3(2.5, 2.2, 1.5), clamp(core + (1.0 - smoothstep(0.0, 0.22, t)) * 0.8, 0.0, 1.0));
        float a = body * uK * (0.6 + 0.4 * max(edge, core)) * (1.0 - 0.3 * t * t);
        if (a < 0.004) discard;
        gl_FragColor = vec4(col * (1.0 + 0.6 * uHot), min(1.0, a * (1.0 + 0.5 * uHot)));
      }`
  })
}

function ringStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uLine: { value: 0.03 }, uWash: { value: FLAME.wash } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform float uLine; uniform float uWash;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.6;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float lick = fbm(vec2(cos(ang), sin(ang)) * 4.0 + uTime * vec2(0.7, -1.3));
        float at = 1.0 + 0.035 * (lick - 0.5);
        float line = exp(-pow((r - at) / uLine, 2.0)) * (0.7 + 0.6 * lick);
        float soft = exp(-pow((r - at) / (uLine * 4.5), 2.0)) * 0.32;
        float wash = exp(-pow(max(at - r, 0.0) / 0.3, 2.0)) * step(r, at) * uWash;
        float a = min(1.0, max(line, max(soft, wash))) * uK;
        if (a < 0.004) discard;
        vec3 col = mix(vec3(1.7, 0.85, 0.12), vec3(2.5, 2.1, 1.2), clamp(line, 0.0, 1.0));
        gl_FragColor = vec4(col, a);
      }`
  })
}

export interface Flame { object: THREE.Object3D; apply(p: StandPose, time: number, mid: readonly [number, number, number]): void; dispose(): void }

export function makeFlame(): Flame {
  const object = new THREE.Group()
  const n = FLAME.tongues + FLAME.small
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const foot = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const shape = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('aFoot', foot)
  geo.setAttribute('aShape', shape)
  geo.instanceCount = n
  const tongueMat = tongueStuff()
  const tongues = new THREE.Mesh(geo, tongueMat)
  const ringGeo = new THREE.PlaneGeometry(1, 1)
  const ringMat = ringStuff()
  const ring = new THREE.Mesh(ringGeo, ringMat)
  for (const [m, order] of [[ring, 8.2], [tongues, 8.6]] as const) {
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = false
    m.renderOrder = order
    m.userData.order = order
    object.add(m)
  }
  object.visible = false
  return {
    object,
    apply(p, time, mid) {
      const f = p.flame
      object.visible = f !== undefined && f.k > 0.01
      if (!f || !object.visible) return
      const big = p.scale ?? 1
      const r = FLAME.r * (0.55 + 0.45 * Math.min(1, f.grown)) * (1 + 0.22 * f.burst)
      const flat = 1 - Math.min(1, p.legs)
      const z = 0.9 / big + mid[2] * flat
      const cx = mid[0] * flat
      const cy = mid[1] * flat
      const k = Math.min(1, f.k)
      const high = (0.35 + 0.65 * k) * (1 + 0.35 * f.burst) * (0.55 + 0.45 * p.rise)
      const fa = foot.array as Float32Array
      const sa = shape.array as Float32Array
      for (let j = 0; j < n; j++) {
        const small = j >= FLAME.tongues
        const of = small ? FLAME.small : FLAME.tongues
        const i = small ? j - FLAME.tongues : j
        const seed = hash01(i, small ? 2 : 1, FLAME.seed)
        const pick = hash01(i, small ? 4 : 3, FLAME.seed)
        const ph = ((i + 0.7 * (seed - 0.5)) / of) * Math.PI * 2 + (small ? 0.4 : 0)
        const off = small ? 1 : 1 + 0.07 * (pick - 0.5)
        fa[j * 3] = cx + Math.cos(ph) * r * off
        fa[j * 3 + 1] = cy + Math.sin(ph) * r * off
        fa[j * 3 + 2] = z
        const tall = small ? 5 + 7 * pick : FLAME.tall[1] + (FLAME.tall[0] - FLAME.tall[1]) * Math.pow(pick, 1.8)
        sa[j * 4] = (0.4 + 0.6 * Math.min(1, tall / 60) + 0.4 * Math.max(0, tall / 60 - 1)) * FLAME.wide
        sa[j * 4 + 1] = tall * high
        sa[j * 4 + 2] = seed + (small ? 0.37 : 0.61)
        sa[j * 4 + 3] = (hash01(i, 5, FLAME.seed) < 0.5 ? -1 : 1) * (0.5 + 0.5 * hash01(i, 6, FLAME.seed))
      }
      foot.needsUpdate = true
      shape.needsUpdate = true
      const u = tongueMat.uniforms
      u.uTime!.value = time
      u.uK!.value = k
      u.uHot!.value = Math.min(1, f.burst)
      ;(u.uMid!.value as THREE.Vector3).set(cx, cy, z)
      u.uR!.value = r
      u.uFront!.value = FLAME.front + (1 - FLAME.front) * (1 - p.rise)
      ring.position.set(cx, cy, z - 0.2 / big)
      ring.scale.set(2.6 * r, 2.6 * r, 1)
      ringMat.uniforms.uTime!.value = time
      ringMat.uniforms.uK!.value = Math.min(1, k * 1.15)
      ringMat.uniforms.uLine!.value = FLAME.line / r
    },
    dispose() {
      geo.dispose()
      tongueMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
    }
  }
}
