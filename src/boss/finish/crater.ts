import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { POWER_CRATER, craterDeep } from '../../cursor/act/aura'
import { powerFoot } from './acting'
import { chunk } from './quake'
import { studio } from '../../post/studio'

// The ground under the film's power-up: a crater that deepens with each pulse, cracks that run out from it and plates of the floor round its rim that tilt outward. It hangs in the finish group: x is page x less 960, y is 540 less page y, z is px above the floor. Pure in the film frame.
export interface Crater {
  object: THREE.Object3D
  pose(frame: number | null): void
  dispose(): void
}

const C = POWER_CRATER

function bowlStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uDeep: { value: 0 }, uHot: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uDeep; uniform float uHot;
      varying vec2 vUv;
      float h11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      float vn(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float rim = mix(${C.bowl[0].toFixed(3)}, ${C.bowl[1].toFixed(3)}, uDeep) * (1.0 + 0.16 * (vn(ang * 2.2 + 40.0) - 0.5) + 0.07 * (vn(ang * 7.0 + 9.0) - 0.5));
        float rr = r / rim;
        float bowl = 1.0 - smoothstep(0.86, 1.0, rr);
        float bed = 1.0 - smoothstep(0.2, 0.8, rr);
        float lip = smoothstep(0.9, 1.0, rr) * (1.0 - smoothstep(1.0, 1.1, rr));
        float crack = 0.0;
        for (int k = 0; k < ${C.cracks}; k++) {
          float fk = float(k);
          float a0 = (fk + 0.7 * (h11(fk + 3.0) - 0.5)) / ${C.cracks.toFixed(1)} * 6.2832;
          float far = rim * (1.25 + 1.5 * h11(fk + 11.0)) * (0.5 + 0.5 * uDeep);
          float bendy = (vn(r * 9.0 + fk * 5.0) - 0.5) * 0.22 + (vn(r * 23.0 + fk * 3.0) - 0.5) * 0.07;
          float da = ang - a0 - bendy;
          float d = abs(sin(da)) * r;
          float along = clamp(r / far, 0.0, 1.0);
          float w = mix(0.022, 0.003, along);
          crack = max(crack, smoothstep(w, w * 0.35, d) * step(0.0, cos(da)) * step(r, far) * smoothstep(0.25 * rim, 0.6 * rim, r));
        }
        float under = smoothstep(${(C.rim / C.card).toFixed(3)} * 0.9, ${(C.rim / C.card).toFixed(3)}, r) * (1.0 - smoothstep(${((C.rim + C.plate[0] * 0.75) / C.card).toFixed(3)}, ${((C.rim + C.plate[0]) / C.card).toFixed(3)}, r + 0.05 * (vn(ang * 5.0 + 3.0) - 0.5))) * ${C.bed.toFixed(2)};
        float dark = max(max(bowl * mix(0.5, 0.86, bed), under), crack * 0.92) * smoothstep(0.0, 0.08, uDeep);
        float heat = uHot * max(bed * bowl * 0.8, crack * (1.0 - smoothstep(0.8, 1.6, rr)));
        vec3 col = mix(vec3(0.07, 0.05, 0.05), vec3(1.0, 0.5, 0.06), clamp(heat, 0.0, 1.0));
        col = mix(col, vec3(1.0, 0.9, 0.6), clamp(heat - 0.7, 0.0, 1.0) * 2.0);
        float light = lip * (1.0 - bowl) * 0.5 * smoothstep(0.0, 0.2, uDeep);
        col = mix(col, vec3(1.0, 0.96, 0.86), step(dark, light));
        float a = max(dark, light) * smoothstep(1.0, 0.92, r);
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`
  })
}

function plateStuff(): THREE.MeshPhysicalMaterial {
  return studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, roughness: 0.66, metalness: 0, specularIntensity: 0.4, flatShading: true, side: THREE.DoubleSide }))
}

export function makeCrater(): Crater {
  const object = new THREE.Group()
  object.name = 'power-crater'
  object.visible = false
  const bowlMat = bowlStuff()
  const bowl = new THREE.Mesh(new THREE.PlaneGeometry(2 * C.card, 2 * C.card), bowlMat)
  bowl.renderOrder = 6.1
  bowl.frustumCulled = false
  object.add(bowl)
  const plateMat = plateStuff()
  const shapes: THREE.BufferGeometry[] = []
  const hinges: { hinge: THREE.Group; most: number; late: number }[] = []
  for (let n = 0; n < C.plates; n++) {
    const ang = ((n + 0.5 * (hash01(n, 1, C.seed) - 0.5)) / C.plates) * Math.PI * 2
    const long = C.plate[0] * (0.7 + 0.6 * hash01(n, 2, C.seed))
    const wide = ((Math.PI * 2 * C.rim) / C.plates) * (0.8 + 0.3 * hash01(n, 3, C.seed))
    const out = C.rim + long
    const hinge = new THREE.Group()
    hinge.position.set(Math.cos(ang) * out, Math.sin(ang) * out, 0)
    hinge.rotation.z = ang + (hash01(n, 4, C.seed) - 0.5) * 0.3
    const shape = chunk(C.seed + 13 * n, 6, 0.85)
    shapes.push(shape)
    const slab = new THREE.Mesh(shape, plateMat)
    slab.scale.set(long / 2, wide / 2, C.plate[1])
    slab.position.set(-long / 2, 0, -C.plate[1] + 0.5)
    const tip = new THREE.Group()
    tip.add(slab)
    hinge.add(tip)
    object.add(hinge)
    hinges.push({ hinge: tip, most: C.tilt * (0.55 + 0.45 * hash01(n, 5, C.seed)), late: 0.25 * hash01(n, 6, C.seed) })
  }
  const foot = powerFoot()
  object.position.set(foot.x - 960, 540 - foot.y, C.high)
  return {
    object,
    pose(frame: number | null): void {
      const deep = frame === null ? 0 : craterDeep(frame)
      object.visible = deep > 0
      if (!object.visible) return
      const hot = frame === null ? 0 : C.hot[0] + (C.hot[1] - C.hot[0]) * craterDeep(frame, true)
      bowlMat.uniforms.uDeep!.value = deep
      bowlMat.uniforms.uHot!.value = hot
      for (const h of hinges) {
        const k = Math.min(1, Math.max(0, (deep - h.late) / (1 - h.late)))
        h.hinge.rotation.y = h.most * k
        h.hinge.visible = k > 0
      }
    },
    dispose(): void {
      bowl.geometry.dispose()
      bowlMat.dispose()
      for (const g of shapes) g.dispose()
      plateMat.dispose()
    }
  }
}
