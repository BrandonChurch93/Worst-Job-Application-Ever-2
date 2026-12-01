import * as THREE from 'three'

// The film's held ball, from the cupping of the hands to the fire: a ball with a body. A warm white heart, a blue shell that turns, a hard blue-white rim, a short glow round it and thin rays. `span`: half the card in ball radii. `heart`: the heart's radius as a share of the ball's, at no charge and at a full one. `glow`: how strong the glow is at the rim and in how many radii it falls to a third. `rays`: how strong the rays are at no charge and at a full one. `seal`: the share of the radius that writes a depth, so that the film's lens keeps the ball sharp. `shine`: the light the ball throws on the arms and gloves that face it: how strong at the ball, how far round a limb it reaches (the cosine at which it ends) in how many radii it falls to a half, and the share of it a face turned to the lens keeps (the edges of a limb keep it all: it reads as a rim).
export const ORB = { span: 3.4, heart: [0.36, 0.5] as const, glow: [0.5, 0.55] as const, rays: [0.9, 1.6] as const, seal: 0.97, shine: [2.2, 0, 1.6, 0.35] as const } as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

function orbStuff(seal: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: seal, colorWrite: !seal, toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uR: { value: 1 }, uHeart: { value: ORB.heart[0] }, uRays: { value: ORB.rays[0] }, uSeal: { value: seal ? 1 : 0 } },
    vertexShader: /* glsl */ `
      uniform float uR;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 at = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        at.xy += (uv - 0.5) * 2.0 * uR * ${ORB.span.toFixed(2)} * length(modelViewMatrix[0].xyz);
        gl_Position = projectionMatrix * at;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform float uHeart; uniform float uRays; uniform float uSeal;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0 * ${ORB.span.toFixed(2)};
        float r = length(p);
        if (uSeal > 0.5) { if (r > ${ORB.seal.toFixed(2)}) discard; gl_FragColor = vec4(0.0); return; }
        vec2 d = p / max(r, 1e-4);
        float edge = fwidth(r) * 1.5;
        float inside = 1.0 - smoothstep(1.0 - edge, 1.0, r);
        float turn = vn(p * 2.6 + vec2(uTime * 1.1, -uTime * 1.7)) * 0.6 + vn(p * 5.3 - vec2(uTime * 2.3, uTime * 0.9)) * 0.4;
        float round = sqrt(max(0.0, 1.0 - r * r));
        vec3 shell = mix(vec3(0.1, 0.34, 0.95), vec3(0.42, 0.72, 1.0), turn) * (0.72 + 0.28 * round);
        float rim = smoothstep(0.8, 0.96, r);
        vec3 col = mix(shell, vec3(0.8, 0.93, 1.0), rim);
        float heart = 1.0 - smoothstep(uHeart * 0.55, uHeart * 1.25, r + (turn - 0.5) * 0.12);
        col = mix(col, vec3(0.62, 0.84, 1.0), 1.0 - smoothstep(uHeart * 1.1, uHeart * 1.9, r));
        col = mix(col, vec3(1.0, 0.94, 0.74), heart);
        float out1 = max(0.0, r - 1.0);
        float glow = ${ORB.glow[0].toFixed(2)} * exp(-out1 / ${ORB.glow[1].toFixed(2)} * 1.1);
        float thin = pow(vn(d * 7.0 + uTime * vec2(1.3, -0.9)), 9.0) * 1.6 + pow(vn(d * 19.0 - uTime * vec2(0.8, 1.7) + 4.0), 12.0) * 1.4;
        float run = fract(r * 0.7 - uTime * 1.9 + vn(d * 5.0) * 2.0);
        float rays = clamp(thin * (0.5 + 0.5 * run) * uRays, 0.0, 1.0) * smoothstep(${ORB.span.toFixed(2)}, 1.2, r);
        vec3 far = mix(vec3(0.3, 0.58, 1.0), vec3(0.85, 0.95, 1.0), clamp(rays * 1.5, 0.0, 1.0));
        float a = mix(max(glow, rays) * (1.0 - smoothstep(${(ORB.span * 0.82).toFixed(2)}, ${ORB.span.toFixed(2)}, r)), 1.0, inside) * min(1.0, uK);
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(far, col, inside), a);
      }`
  })
}

function shoneStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    uniforms: { uK: { value: 0 }, uAt: { value: new THREE.Vector3() }, uR: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vAt;
      void main() {
        vec4 at = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
        at = instanceMatrix * at;
        n = mat3(instanceMatrix) * n;
        #endif
        vN = normalMatrix * n;
        vec4 mv = modelViewMatrix * at;
        vAt = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uAt; uniform float uR;
      varying vec3 vN; varying vec3 vAt;
      void main() {
        vec3 to = uAt - vAt;
        float far = length(to) / uR;
        float faces = smoothstep(${ORB.shine[1].toFixed(2)}, 1.0, dot(normalize(vN), to / max(length(to), 1e-4)));
        float graze = 1.0 - abs(dot(normalize(vN), normalize(vAt)));
        float a = uK * ${ORB.shine[0].toFixed(2)} * faces * (${ORB.shine[3].toFixed(2)} + ${(1 - 0).toFixed(1)} * graze * graze) / (1.0 + pow(max(0.0, far - 1.0) / ${ORB.shine[2].toFixed(2)}, 2.0));
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(0.45, 0.72, 1.0), vec3(0.92, 0.97, 1.0), clamp(a, 0.0, 1.0)), min(1.0, a));
      }`
  })
}

export interface Orb { object: THREE.Object3D; shine(on: THREE.Mesh[]): void; apply(orb: { at: readonly [number, number, number]; r: number; k: number; charge: number } | undefined, time: number): void; dispose(): void }

export function makeOrb(): Orb {
  const object = new THREE.Group()
  const geo = new THREE.PlaneGeometry(1, 1)
  const stuff = orbStuff(false)
  const sealed = orbStuff(true)
  const ball = new THREE.Mesh(geo, stuff)
  const seal = new THREE.Mesh(geo, sealed)
  for (const [m, order] of [[ball, 7.6], [seal, 7.7]] as const) {
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = false
    m.renderOrder = order
    m.userData.order = order
    object.add(m)
  }
  object.visible = false
  const shone = shoneStuff()
  const twins: THREE.Mesh[] = []
  const at = new THREE.Vector3()
  return {
    object,
    shine(on) {
      for (const of of on) {
        if (!of.isMesh) continue
        const inst = of as unknown as THREE.InstancedMesh
        const twin = inst.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, shone, inst.count) : new THREE.Mesh(of.geometry, shone)
        if (inst.isInstancedMesh) (twin as THREE.InstancedMesh).instanceMatrix = inst.instanceMatrix
        twin.frustumCulled = false
        twin.visible = false
        twin.renderOrder = 7.3
        twin.onBeforeRender = (_r, _s, camera) => {
          ;(shone.uniforms.uAt!.value as THREE.Vector3).copy(at.setFromMatrixPosition(object.matrixWorld).applyMatrix4(camera.matrixWorldInverse))
          shone.uniforms.uR!.value = (shone.userData.r as number) * at.setFromMatrixColumn(object.matrixWorld, 0).length()
          shone.uniformsNeedUpdate = true
        }
        of.add(twin)
        twins.push(twin)
      }
    },
    apply(orb, time) {
      object.visible = orb !== undefined && orb.k > 0.01 && orb.r > 0.05
      for (const t of twins) t.visible = object.visible
      if (!orb || !object.visible) return
      object.position.set(orb.at[0], orb.at[1], orb.at[2])
      const c = Math.min(1, Math.max(0, orb.charge))
      shone.uniforms.uK!.value = Math.min(1, orb.k)
      shone.userData.r = orb.r
      for (const m of [stuff, sealed]) {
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
      shone.dispose()
    }
  }
}
