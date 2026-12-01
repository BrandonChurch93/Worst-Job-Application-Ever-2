import * as THREE from 'three'

// The film's held ball, from the cupping of the hands to the fire: a globe of light. A hot white core, a soft blue-white body that is brightest in the middle and falls away to its edge with no line round it, a glow round it and thin rays. `span`: half the card in ball radii. `heart`: the core's radius as a share of the ball's, at no charge and at a full one. `soft`: the share of the radius from which the body thins out to nothing at the radius itself. `glow`: how strong the glow is where the body thins and in how many radii it falls to a third. `rays`: how strong the rays are at no charge and at a full one. `seal`: the share of the radius that writes a depth, so that the film's lens keeps the ball sharp. `core`: the core's colour at its edge and at its middle; `gold`: the warmth of the old heart, of which the core keeps the share `warm`. `back`: the glow and the rays stand this many ball radii behind the ball's middle, away from the lens, so that hands and arms round the ball are dark against its light and are not washed by it. `over`: the ball's body is drawn once more at this place in the order, after the smoke and ash of the room, so that the ball is in front of them.
export const ORB = { span: 3.4, heart: [0.5, 0.62] as const, soft: 0.6, glow: [0.62, 0.8] as const, rays: [1.6, 2.6] as const, seal: 0.97, core: [[0.84, 0.94, 1], [1, 0.98, 0.9]] as const, gold: [[1, 0.78, 0.36], [1, 0.93, 0.68]] as const, warm: 0.15, back: 5, over: 29.4 } as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

function orbStuff(pass: 0 | 1 | 2): THREE.ShaderMaterial {
  const seal = pass === 1
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: seal, colorWrite: !seal, toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uR: { value: 1 }, uHeart: { value: ORB.heart[0] }, uRays: { value: ORB.rays[0] }, uSeal: { value: pass }, uBack: { value: pass === 0 ? ORB.back : 0 } },
    vertexShader: /* glsl */ `
      uniform float uR; uniform float uBack;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 at = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        at.xy += (uv - 0.5) * 2.0 * uR * ${ORB.span.toFixed(2)} * length(modelViewMatrix[0].xyz);
        gl_Position = projectionMatrix * at;
        if (uBack > 0.0) { vec4 far = projectionMatrix * vec4(at.xyz + normalize(at.xyz) * uBack * uR * length(modelViewMatrix[0].xyz), 1.0); gl_Position.z = far.z / far.w * gl_Position.w; }
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform float uHeart; uniform float uRays; uniform float uSeal;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0 * ${ORB.span.toFixed(2)};
        float r = length(p);
        if (uSeal > 0.5 && uSeal < 1.5) { if (r > ${ORB.seal.toFixed(2)}) discard; gl_FragColor = vec4(0.0); return; }
        if (uSeal > 1.5 && r > 1.0) discard;
        vec2 d = p / max(r, 1e-4);
        float body = 1.0 - smoothstep(${ORB.soft.toFixed(2)}, 1.0, r);
        float turn = vn(p * 2.6 + vec2(uTime * 1.1, -uTime * 1.7)) * 0.6 + vn(p * 5.3 - vec2(uTime * 2.3, uTime * 0.9)) * 0.4;
        float round = sqrt(max(0.0, 1.0 - min(r, 1.0) * min(r, 1.0)));
        vec3 col = mix(vec3(0.14, 0.4, 1.0), vec3(0.6, 0.82, 1.0), 0.25 + 0.75 * round) * (0.86 + 0.28 * turn);
        float heart = 1.0 - smoothstep(uHeart * 0.3, uHeart * 1.4, r + (turn - 0.5) * 0.1);
        col = mix(col, vec3(${ORB.core[0].map((v, i) => (v + (ORB.gold[0][i]! - v) * ORB.warm).toFixed(3)).join(', ')}), smoothstep(0.0, 0.7, heart));
        col = mix(col, vec3(${ORB.core[1].map((v, i) => (v + (ORB.gold[1][i]! - v) * ORB.warm).toFixed(3)).join(', ')}), smoothstep(0.5, 1.0, heart));
        float out1 = max(0.0, r - ${ORB.soft.toFixed(2)});
        float glow = ${ORB.glow[0].toFixed(2)} * exp(-out1 / ${ORB.glow[1].toFixed(2)} * 1.1);
        float thin = pow(vn(d * 5.0 + uTime * vec2(1.3, -0.9)), 5.0) * 1.6 + pow(vn(d * 13.0 - uTime * vec2(0.8, 1.7) + 4.0), 7.0) * 1.4;
        float run = fract(r * 0.7 - uTime * 1.9 + vn(d * 5.0) * 2.0);
        float rays = clamp(thin * (0.5 + 0.5 * run) * uRays, 0.0, 1.0) * smoothstep(${ORB.span.toFixed(2)}, 1.2, r);
        vec3 far = mix(vec3(0.3, 0.58, 1.0), vec3(0.85, 0.95, 1.0), clamp(rays * 1.5, 0.0, 1.0));
        float a = max(body, max(glow, rays) * (1.0 - smoothstep(${(ORB.span * 0.82).toFixed(2)}, ${ORB.span.toFixed(2)}, r))) * min(1.0, uK);
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(far, col, body), a);
      }`
  })
}

export interface Orb { object: THREE.Object3D; held(): { at: THREE.Vector3; r: number; k: number } | null; apply(orb: { at: readonly [number, number, number]; r: number; k: number; charge: number } | undefined, time: number): void; dispose(): void }

export function makeOrb(): Orb {
  const object = new THREE.Group()
  const geo = new THREE.PlaneGeometry(1, 1)
  const stuff = orbStuff(0)
  const sealed = orbStuff(1)
  const capped = orbStuff(2)
  const ball = new THREE.Mesh(geo, stuff)
  const seal = new THREE.Mesh(geo, sealed)
  const cap = new THREE.Mesh(geo, capped)
  for (const [m, order] of [[ball, 7.6], [seal, 7.7], [cap, ORB.over]] as const) {
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = false
    m.renderOrder = order
    m.userData.order = order
    object.add(m)
  }
  object.visible = false
  const held = { at: new THREE.Vector3(), r: 0, k: 0 }
  const side = new THREE.Vector3()
  let own = 0
  return {
    object,
    held() {
      if (!object.visible) return null
      object.updateWorldMatrix(true, false)
      held.at.setFromMatrixPosition(object.matrixWorld)
      held.r = own * side.setFromMatrixColumn(object.matrixWorld, 0).length()
      return held
    },
    apply(orb, time) {
      object.visible = orb !== undefined && orb.k > 0.01 && orb.r > 0.05
      if (!orb || !object.visible) return
      object.position.set(orb.at[0], orb.at[1], orb.at[2])
      const c = Math.min(1, Math.max(0, orb.charge))
      own = orb.r
      held.k = orb.k
      for (const m of [stuff, sealed, capped]) {
        m.uniforms.uTime!.value = time
        m.uniforms.uK!.value = orb.k
        m.uniforms.uR!.value = orb.r
        m.uniforms.uHeart!.value = ORB.heart[0] + (ORB.heart[1] - ORB.heart[0]) * c
        m.uniforms.uRays!.value = ORB.rays[0] + (ORB.rays[1] - ORB.rays[0]) * c
      }
    },
    dispose() {
      geo.dispose()
      stuff.dispose()
      sealed.dispose()
      capped.dispose()
    }
  }
}
