// His own light in the fight, the scene's own: the power-up as a see-through column of light he stands inside, and the glow round him that it leaves.
// World: x = page x - 960, y = 540 - page y, z up, page pixels.
import * as THREE from 'three'
import { GRID, at } from '../clock'

const over = { transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending } as const

export const LIGHT = {
  halo: { size: 250, back: 46, k: 0.72, floor: 26 },
  pool: { r: 170, k: 0.34, falls: 150 },
  column: { wide: 440, back: 52, front: 0.2, low: 150, burst: 430, grown: 620, cloud: 1500, pool: 430 },
  ring: { seconds: 0.28, k: 0.75 },
  flash: 0.2, rises: 0.14,
  hits: ['23.3+', '23.4', '23.4+', '24.1', '24.2', '24.2+'],
  from: '23.2', burst: '23.3+', cloud: '24.1', sinks: '24.3', out: '24.4'
} as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

function haloStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uK: { value: 0 }, uSize: { value: 1 }, uBack: { value: 0 }, uFloor: { value: 0 }, uSoft: { value: LIGHT.halo.floor } },
    vertexShader: /* glsl */ `
      uniform float uSize; uniform float uBack; uniform float uFloor;
      varying vec2 vUv; varying float vHigh;
      void main() {
        vUv = uv;
        vec3 mid = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 away = normalize(mid - cameraPosition);
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 w = mid + away * uBack + (right * position.x + up * position.y) * uSize;
        vHigh = w.z - uFloor;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uSoft;
      varying vec2 vUv; varying float vHigh;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float g = max(0.0, exp(-r * r * 3.4) - 0.0334) * smoothstep(0.0, uSoft, vHigh);
        float a = uK * g;
        if (a < 0.003) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.82, 0.5), vec3(1.0, 0.96, 0.86), g), a);
      }`
  })
}

function poolStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    uniforms: { uK: { value: 0 }, uRing: { value: new THREE.Vector4(-1, -1, -1, -1) }, uRingK: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec4 uRing; uniform float uRingK;
      varying vec2 vUv;
      float ring(float r, float q) { return q < 0.0 ? 0.0 : (1.0 - q) * (1.0 - q) * exp(-pow((r - q) / 0.035, 2.0)); }
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float g = max(0.0, exp(-r * r * 4.2) - 0.015);
        float rings = max(max(ring(r, uRing.x), ring(r, uRing.y)), max(ring(r, uRing.z), ring(r, uRing.w)));
        float a = (uK * g + uRingK * rings) * (1.0 - smoothstep(0.9, 1.0, r));
        if (a < 0.003) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.78, 0.42), vec3(1.0, 0.95, 0.82), clamp(g + rings, 0.0, 1.0)), a);
      }`
  })
}

function columnStuff(front: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uK: { value: 0 }, uTime: { value: 0 }, uSize: { value: new THREE.Vector2(1, 1) }, uBack: { value: 0 }, uFront: { value: front ? 1 : 0 }, uThin: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform vec2 uSize; uniform float uBack;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 foot = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 away = foot - cameraPosition;
        away.z = 0.0;
        away = normalize(away + vec3(1e-4, 0.0, 0.0));
        vec3 side = vec3(-away.y, away.x, 0.0);
        vec3 w = foot + away * uBack + side * position.x * uSize.x + vec3(0.0, 0.0, position.y + 0.5) * uSize.y;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uTime; uniform float uFront; uniform float uThin;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        float x = (vUv.x - 0.5) * 2.0 / uThin;
        float y = vUv.y;
        float core = exp(-x * x * 48.0);
        float mid = exp(-x * x * 9.0);
        float wide = exp(-x * x * 3.2) * (1.0 - smoothstep(0.75, 1.0, abs(x)));
        float rays = 0.45 + 0.55 * vn(vec2(x * 22.0 + 7.0, y * 3.0 - uTime * 4.2)) * (0.6 + 0.4 * vn(vec2(x * 61.0, y * 9.0 - uTime * 9.0)));
        float rise = pow(max(0.0, 1.0 - y), 1.5) + 0.5 * exp(-y * 10.0);
        float body = mix(core * 0.72 + mid * 0.55 * rays + wide * 0.24, mid * rays * rays, uFront);
        float a = uK * body * rise;
        if (a < 0.003) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.76, 0.4), vec3(1.0, 0.95, 0.8), clamp(core + 0.5 * mid, 0.0, 1.0)), min(a, 0.82));
      }`
  })
}

const flat = (): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1))
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  return m
}

export interface Glow { object: THREE.Object3D; apply(mid: readonly [number, number, number], floor: number, k: number): void; dispose(): void }

export function makeGlow(): Glow {
  const object = new THREE.Group()
  const haloMat = haloStuff()
  const poolMat = poolStuff()
  const halo = flat(), pool = flat()
  halo.material = haloMat
  pool.material = poolMat
  halo.renderOrder = 5.6
  pool.renderOrder = 5.5
  object.add(pool, halo)
  return {
    object,
    apply(mid, floor, k) {
      object.visible = k > 0.004
      if (!object.visible) return
      const H = LIGHT.halo, P = LIGHT.pool
      halo.position.set(mid[0] - 960, 540 - mid[1], mid[2])
      haloMat.uniforms.uK!.value = H.k * k
      haloMat.uniforms.uSize!.value = H.size
      haloMat.uniforms.uBack!.value = H.back
      haloMat.uniforms.uFloor!.value = floor
      const high = Math.max(0, mid[2] - floor)
      pool.position.set(mid[0] - 960, 540 - mid[1], floor + 0.8)
      pool.scale.set(2 * P.r, 2 * P.r, 1)
      poolMat.uniforms.uK!.value = (P.k * k) / (1 + (high / P.falls) * (high / P.falls))
      poolMat.uniforms.uRingK!.value = 0
    },
    dispose() {
      halo.geometry.dispose()
      pool.geometry.dispose()
      haloMat.dispose()
      poolMat.dispose()
    }
  }
}

const ramp = (n: number, a: number, b: number): number => Math.min(1, Math.max(0, (n - a) / Math.max(1e-6, b - a)))
const ease = (t: number): number => t * t * (3 - 2 * t)

export interface PowerNow { k: number; tall: number; thin: number; rings: [number, number, number, number]; flash: number }

export function powerAt(since: number): PowerNow | null {
  const L = LIGHT
  const zero = at(L.burst)
  const n = zero + since
  const from = at(L.from), cloud = at(L.cloud), sinks = at(L.sinks), out = at(L.out)
  if (n < from || n >= out) return null
  const C = L.column
  const lit = 0.42 * ease(ramp(n, from, zero))
  const flash = L.hits.reduce((m, h) => { const d = n - at(h); return d >= 0 ? Math.max(m, Math.pow(Math.max(0, 1 - d / (L.flash * GRID.fps)), 2)) : m }, 0)
  const on = n < zero ? lit : 0.8 + 0.2 * flash
  const gone = ease(ramp(n, sinks, out))
  const tall = n < zero ? C.low : C.burst + (C.grown - C.burst) * ramp(n, zero, cloud) + (C.cloud - C.grown) * (1 - Math.pow(1 - ramp(n, cloud, cloud + L.rises * GRID.fps), 3)) * (n >= cloud ? 1 : 0)
  const rings = [-1, -1, -1, -1] as [number, number, number, number]
  let slot = 0
  const frames = L.ring.seconds * GRID.fps
  for (const h of L.hits) {
    const d = n - at(h)
    if (d >= 0 && d < frames && slot < 4) rings[slot++] = d / frames
  }
  return { k: on * (1 - gone), tall: tall * (1 - 0.35 * gone), thin: 1 - 0.55 * gone, rings, flash }
}

export interface Power { object: THREE.Object3D; apply(foot: readonly [number, number], floor: number, since: number): void; dispose(): void }

export function makePower(): Power {
  const object = new THREE.Group()
  const backMat = columnStuff(false), frontMat = columnStuff(true), poolMat = poolStuff()
  const back = flat(), front = flat(), pool = flat()
  back.material = backMat
  front.material = frontMat
  pool.material = poolMat
  pool.renderOrder = 5.4
  back.renderOrder = 5.7
  front.renderOrder = 12
  object.add(pool, back, front)
  return {
    object,
    apply(foot, floor, since) {
      const p = powerAt(since)
      object.visible = p !== null && p.k > 0.004
      if (!p || !object.visible) return
      const C = LIGHT.column
      const time = since / GRID.fps
      for (const [mesh, mat, to, k] of [[back, backMat, C.back, 1], [front, frontMat, -C.back, C.front]] as const) {
        mesh.position.set(foot[0] - 960, 540 - foot[1], floor)
        mat.uniforms.uK!.value = p.k * k
        mat.uniforms.uTime!.value = time
        ;(mat.uniforms.uSize!.value as THREE.Vector2).set(C.wide, p.tall)
        mat.uniforms.uBack!.value = to
        mat.uniforms.uThin!.value = p.thin
      }
      pool.position.set(foot[0] - 960, 540 - foot[1], floor + 0.7)
      pool.scale.set(2 * C.pool, 2 * C.pool, 1)
      poolMat.uniforms.uK!.value = 0.2 * p.k
      poolMat.uniforms.uRingK!.value = LIGHT.ring.k * Math.min(1, p.k * 1.4)
      ;(poolMat.uniforms.uRing!.value as THREE.Vector4).set(...p.rings)
    },
    dispose() {
      back.geometry.dispose()
      front.geometry.dispose()
      pool.geometry.dispose()
      backMat.dispose()
      frontMat.dispose()
      poolMat.dispose()
    }
  }
}
