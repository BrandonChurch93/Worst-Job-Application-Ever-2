import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { POWER_CRATER, craterDeep, craterOpen } from '../../cursor/act/aura'
import { powerFoot } from './acting'
import { chunk } from './quake'
import { studio } from '../../post/studio'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { CUE } from '../film/cues'
import { filmLens } from '../film/shots'

// The ground under the film's power-up: a crater that deepens with each pulse, cracks that run out from it and plates of the floor round its rim that tilt outward. It hangs in the finish group: x is page x less 960, y is 540 less page y, z is px above the floor. Pure in the film frame.
// Through the fight a plate that any of the fight's lenses comes nearer than `near` px lies flat on every frame of it, so that none stands as a block before a lens.
export interface Crater {
  object: THREE.Object3D
  pose(frame: number | null, eye?: readonly [number, number, number]): void
  dispose(): void
}

const C = POWER_CRATER

function bowlStuff(only = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uDeep: { value: 0 }, uHot: { value: 0 }, uOnly: { value: only ? 1 : 0 }, uOpen: { value: 0 }, uLens: { value: new THREE.Vector2(0, -1) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uDeep; uniform float uHot; uniform float uOnly; uniform float uOpen; uniform vec2 uLens;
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
          float w = mix(0.022, 0.003, along) * (1.8 - 0.8 * uOpen);
          crack = max(crack, smoothstep(w, w * 0.35, d) * step(0.0, cos(da)) * step(r, far) * smoothstep(0.25 * rim, 0.6 * rim, r));
        }
        float under = smoothstep(${(C.rim / C.card).toFixed(3)} * 0.9, ${(C.rim / C.card).toFixed(3)}, r) * (1.0 - smoothstep(${((C.rim + C.plate[0] * 0.75) / C.card).toFixed(3)}, ${((C.rim + C.plate[0]) / C.card).toFixed(3)}, r + 0.05 * (vn(ang * 5.0 + 3.0) - 0.5))) * ${C.bed.toFixed(2)};
        float ringed = smoothstep(0.085, 0.03, abs(rr - 0.76)) * (0.7 + 0.3 * vn(ang * 9.0 + 2.0));
        float dark = max(max(max(bowl * mix(0.2 + 0.55 * bed, 0.97, uOpen), under * uOpen), crack * 0.92), ringed * 0.94) * smoothstep(0.0, 0.08, uDeep);
        float heat = uHot * crack * (1.0 - smoothstep(0.8, 1.6, rr)) * (1.0 - bowl);
        vec3 col = mix(vec3(0.07, 0.05, 0.05), vec3(1.0, 0.5, 0.06), clamp(heat, 0.0, 1.0));
        col = mix(col, vec3(1.0, 0.9, 0.6), clamp(heat - 0.7, 0.0, 1.0) * 2.0);
        vec2 q = p / max(rim, 1e-4);
        float far = dot(q, -uLens);
        float side = q.x * uLens.y - q.y * uLens.x;
        float lit = smoothstep(0.15, 0.9, far) * (1.0 - 0.8 * side * side) * (0.55 + 0.45 * uHot);
        float strata = 0.74 + 0.26 * vn(ang * 4.0 + 5.0) - 0.2 * smoothstep(0.45, 0.6, fract(far * 3.4 + 0.5 * vn(ang * 3.0)));
        vec3 pit = mix(vec3(0.012, 0.01, 0.01), vec3(0.95, 0.56, 0.13) * strata, clamp(lit, 0.0, 1.0));
        col = mix(col, pit, bowl * uOpen);
        float light = lip * (1.0 - bowl) * 0.5 * smoothstep(0.0, 0.2, uDeep);
        col = mix(col, vec3(1.0, 0.96, 0.86), step(dark, light));
        float a = max(dark, light) * smoothstep(1.0, 0.92, r);
        if (uOnly > 0.5) { col = mix(vec3(0.05, 0.035, 0.03), pit, uOpen); a = max(bowl * mix(0.15 + 0.5 * bed, 0.97, uOpen), max(ringed, crack * step(rr, 0.84)) * 0.9 * (1.0 - uOpen)) * smoothstep(0.0, 0.08, uDeep); }
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`
  })
}

function plateStuff(): THREE.MeshPhysicalMaterial {
  return studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, roughness: 0.66, metalness: 0, specularIntensity: 0.4, flatShading: true, side: THREE.DoubleSide }))
}

function wallStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uHot: { value: 0 }, uDown: { value: 0 }, uLens: { value: new THREE.Vector2(0, -1) } },
    vertexShader: /* glsl */ `attribute float aIn; attribute float aTone; uniform float uDown; uniform vec2 uLens; varying float vIn; varying float vTone; varying float vZ; varying float vFar; void main() { vIn = aIn; vTone = aTone; vFar = dot(normalize(position.xy), -uLens); vec3 p = position; if (p.z < 0.0) p.z = -uDown; vZ = p.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uHot;
      varying float vIn; varying float vTone; varying float vZ; varying float vFar;
      void main() {
        vec3 out3 = mix(vec3(0.008, 0.007, 0.007), vec3(0.03, 0.026, 0.024), vTone);
        out3 = mix(out3, vec3(0.36, 0.33, 0.29), smoothstep(0.8, 1.1, vZ) * vTone);
        vec3 in3 = mix(vec3(0.012, 0.01, 0.01), mix(vec3(0.3, 0.13, 0.03), vec3(1.0, 0.7, 0.22), uHot) * (0.8 + 0.2 * vTone) * mix(0.4, 1.0, clamp(vZ, 0.0, 1.0)), smoothstep(0.1, 0.8, vFar));
        gl_FragColor = vec4(mix(out3, in3, vIn), 1.0);
      }`
  })
}

// The pushed-up rim of the crater, one unit in radius and one unit high: its inner face, then its outer face, part by part round the ring, with a broken crest.
function wallShape(): THREE.BufferGeometry {
  const at: number[] = []
  const inner: number[] = []
  const tone: number[] = []
  const ring = (i: number): [number[], number[], number[]] => {
    const n = ((i % C.parts) + C.parts) % C.parts
    const a = (n / C.parts) * Math.PI * 2
    const crest = 1 + 0.1 * (hash01(n, 11, C.seed) - 0.5)
    const high = 0.8 + 0.4 * hash01(n, 12, C.seed)
    const foot = crest + 0.16 + 0.14 * hash01(n, 13, C.seed)
    const c = Math.cos(a), s = Math.sin(a)
    return [[0.84 * c, 0.84 * s, -0.4], [crest * c, crest * s, high], [foot * c, foot * s, 0]]
  }
  for (let i = 0; i < C.parts; i++) {
    const [a0, b0, c0] = ring(i)
    const [a1, b1, c1] = ring(i + 1)
    const push = (tri: number[][], isIn: number, t: number): void => { for (const v of tri) { at.push(...v); inner.push(isIn); tone.push(t) } }
    push([a0!, b0!, b1!], 1, hash01(i >> 2, 14, C.seed))
    push([a0!, b1!, a1!], 1, hash01(i >> 2, 14, C.seed))
    push([b0!, c0!, c1!], 0, hash01(i, 16, C.seed))
    push([b0!, c1!, b1!], 0, hash01(i, 17, C.seed))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('aIn', new THREE.Float32BufferAttribute(inner, 1))
  g.setAttribute('aTone', new THREE.Float32BufferAttribute(tone, 1))
  return g
}

// A plate's own tones: the floor's surface stays on top, the broken edge is pale at the top and dark at its foot, the underside is dark, and the end that faces him takes the flame's light.
function toned(shape: THREE.BufferGeometry): THREE.BufferGeometry {
  const at = shape.getAttribute('position')
  const tone = shape.getAttribute('color')
  for (let t = 0; t < at.count; t += 3) {
    const z = [at.getZ(t), at.getZ(t + 1), at.getZ(t + 2)]
    if (z.every((v) => v > 0.999)) continue
    const below = z.some((v) => v < -1.2)
    const cx = at.getX(t) + at.getX(t + 1) + at.getX(t + 2)
    const cy = at.getY(t) + at.getY(t + 1) + at.getY(t + 2)
    const faces = cx / Math.max(1e-6, Math.hypot(cx, cy)) < -0.5
    for (let v = 0; v < 3; v++) {
      const c = below ? C.under : (faces ? C.lit : C.edge)[z[v]! > 0.999 ? 0 : 1]!
      tone.setXYZ(t + v, c[0], c[1], c[2])
    }
  }
  tone.needsUpdate = true
  return shape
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
  const mouthMat = bowlStuff(true)
  const mouth = new THREE.Mesh(bowl.geometry, mouthMat)
  mouth.renderOrder = 9.6
  mouth.frustumCulled = false
  object.add(mouth)
  const wallMat = wallStuff()
  const wall = new THREE.Mesh(wallShape(), wallMat)
  wall.frustumCulled = false
  object.add(wall)
  const plateMat = plateStuff()
  const shapes: THREE.BufferGeometry[] = []
  const hinges: { hinge: THREE.Group; most: number; late: number; ang: number; at: readonly [number, number] }[] = []
  for (let n = 0; n < C.plates; n++) {
    const ang = ((n + 0.5 * (hash01(n, 1, C.seed) - 0.5)) / C.plates) * Math.PI * 2
    const long = C.plate[0] * (0.7 + 0.6 * hash01(n, 2, C.seed))
    const wide = ((Math.PI * 2 * C.rim) / C.plates) * (0.6 + 0.3 * hash01(n, 3, C.seed))
    const out = C.rim + long
    const hinge = new THREE.Group()
    hinge.position.set(Math.cos(ang) * out, Math.sin(ang) * out, 0)
    hinge.rotation.z = ang + (hash01(n, 4, C.seed) - 0.5) * 0.3
    const shape = toned(chunk(C.seed + 13 * n, 6, 0.85))
    shapes.push(shape)
    const slab = new THREE.Mesh(shape, plateMat)
    slab.scale.set(long / 2, wide / 2, C.plate[1])
    slab.position.set(-long / 2, 0, -C.plate[1] + 0.5)
    const tip = new THREE.Group()
    tip.add(slab)
    hinge.add(tip)
    object.add(hinge)
    hinges.push({ hinge: tip, most: C.tilt * (0.55 + 0.45 * hash01(n, 5, C.seed)), late: 0.25 * hash01(n, 6, C.seed), ang, at: [Math.cos(ang) * out, Math.sin(ang) * out] })
  }
  const foot = powerFoot()
  let flat: Set<number> | null = null
  const laid = (): Set<number> => {
    if (flat) return flat
    flat = new Set()
    for (let f = CUE.ROUND2; f < CUE.ARMS; f++) {
      const eye = filmLens(f)?.eye
      if (!eye) continue
      hinges.forEach((h, n) => { if (Math.hypot(eye[0] - (foot.x - 960 + h.at[0]), eye[1] - (540 - foot.y + h.at[1]), eye[2]) < C.near) flat!.add(n) })
    }
    return flat
  }
  const slab = slabAt(foot.x, foot.y)
  const seat = new THREE.Matrix4().makeTranslation(foot.x - 960, 540 - foot.y, C.high)
  object.matrixAutoUpdate = false
  object.matrix.copy(seat)
  return {
    object,
    pose(frame: number | null, eye?: readonly [number, number, number]): void {
      const deep = frame === null ? 0 : craterDeep(frame)
      object.visible = deep > 0
      if (!object.visible) return
      const open = frame === null ? 0 : craterOpen(frame)
      slabMatrix(slab, frame, object.matrix).multiply(seat)
      const hot = frame === null ? 0 : C.hot[0] + (C.hot[1] - C.hot[0]) * craterDeep(frame, true)
      for (const m of [bowlMat, mouthMat]) {
        m.uniforms.uDeep!.value = deep
        m.uniforms.uHot!.value = hot
        m.uniforms.uOpen!.value = open
      }
      wallMat.uniforms.uHot!.value = hot
      const wide = C.card * (C.bowl[0] + (C.bowl[1] - C.bowl[0]) * deep)
      const high = C.wall[0] + (C.wall[1] - C.wall[0]) * deep
      wall.scale.set(wide, wide, high)
      wallMat.uniforms.uDown!.value = (C.sink * deep * open + 4) / high
      const lens = eye ? Math.atan2(eye[1] - (540 - foot.y), eye[0] - (foot.x - 960)) : null
      for (const u of [bowlMat.uniforms.uLens!, mouthMat.uniforms.uLens!, wallMat.uniforms.uLens!]) (u.value as THREE.Vector2).set(Math.cos(lens ?? -Math.PI / 2), Math.sin(lens ?? -Math.PI / 2))
      const down = frame !== null && frame >= CUE.ROUND2 && frame < CUE.ARMS ? laid() : null
      hinges.forEach((h, n) => {
        const off = lens === null ? Math.PI : Math.abs(Math.atan2(Math.sin(h.ang - lens), Math.cos(h.ang - lens)))
        const clear = Math.min(1, Math.max(0, (off - C.lens[0]) / (C.lens[1] - C.lens[0])))
        const k = down?.has(n) ? 0 : Math.min(1, Math.max(0, (deep - h.late) / (1 - h.late))) * clear * open
        h.hinge.rotation.y = h.most * k
        h.hinge.visible = k > 0
      })
    },
    dispose(): void {
      bowl.geometry.dispose()
      bowlMat.dispose()
      mouthMat.dispose()
      for (const g of shapes) g.dispose()
      plateMat.dispose()
      wall.geometry.dispose()
      wallMat.dispose()
    }
  }
}
