// The standing arrow: the approved body and the approved arms, with two hose legs of the arms' own rubber and small shoes.
// Frame of `object`: the ground's own. x = page x - 960, y = 540 - page y, z = 0 on the page surface, in page px.
import * as THREE from 'three'
import { makeArms, unseated, ARM, type Arms } from '../act/arms'
import { OUTLINE, OUTLINE_BOX, UNIT, restLook, type BodyModel } from '../contract'
import { makeBody } from '../model/body'
import { wearBody, wornBody } from '../act/pain'
import { FLAME, makeFlame } from './flame'
import { makeOrb } from './orb'
import { makeLimbLight } from './edge'
import { CUE, filmFrameNow } from '../../boss/film/cues'
import { sceneRow } from '../../boss/film/shots'
import { look as picture } from '../../post/look'
import { STAND, jawOf, tilt, type StandPose } from './rig'
import { CAMERA } from '../../boss/tune'

const ALONG = 22
const ROUND = 10
const RING = ROUND + 1
const RINGS = ALONG + 2

export interface Stand {
  object: THREE.Object3D
  // `shade`: how dark the long shadow is, 0 to 1 (a flame beside the figure washes it out), and which way it falls when another light than the key throws it: px along the page (x right, y up the page) for each px of height.
  apply(p: StandPose, time: number, shade?: number, fall?: [number, number] | null): void
  // A thin warm rim on the legs, the arms and the gloves, 0 to 1: the light of embers on black rubber over burnt ground. The white body has none. `limbs`: a warm light on the arms and gloves from one side only, the side that faces `lit`.
  rim(k: number, cold?: number, from?: THREE.Vector3, limbs?: number, lit?: THREE.Vector3): void
  back(k: number, light: number, shade?: number, from?: THREE.Vector3): void
  cap(k: number): void
  // The live site's level: at `low` the long shadow is thrown by fewer pieces.
  setLevel(level: 'low' | 'medium' | 'high' | null): void
  // What it is drawn with: draw calls and triangles, for the report.
  counts(): { draws: number; triangles: number }
  dispose(): void
}

function shoeShape(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 20, 14)
  const pos = g.getAttribute('position') as THREE.BufferAttribute
  const [long, tall, deep] = STAND.shoe
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    // A flat sole, a round toe box a little taller than the heel.
    const toe = x > 0 ? 1.18 : 0.72
    const top = y > 0 ? tall * (0.86 + 0.14 * x) : 1.4
    pos.setXYZ(i, x * long * toe + 2, y * top + 1.4, z * deep * (x > 0 ? 1 : 0.86))
  }
  g.computeVertexNormals()
  return g
}

const STILL_REACH = 1e4

// The long shadow: every piece of the figure once more, laid flat on the ground the way the key's shadows fall, from the shoes outward.
// The site's light keeps the shadow of anything tall short; a figure that stands needs the one that starts at its feet and runs.
function shadeStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: true, depthFunc: THREE.LessDepth, toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uToGround: { value: new THREE.Matrix4() }, uFall: { value: new THREE.Vector3() }, uK: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform mat4 uToGround; uniform vec3 uFall;
      varying float vH;
      void main() {
        vec4 at = vec4(position, 1.0);
        #ifdef USE_INSTANCING
        at = instanceMatrix * at;
        #endif
        vec4 g = uToGround * at;
        float h = max(g.z, 0.0);
        vH = h;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(g.x + uFall.x * h, g.y + uFall.y * h, uFall.z, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK;
      varying float vH;
      void main() {
        float a = uK * mix(1.0, 0.42, clamp(vH / 85.0, 0.0, 1.0));
        if (a < 0.004) discard;
        gl_FragColor = vec4(0.07, 0.065, 0.075, a);
      }`
  })
}

const EDGE = { soft: 0.36, wide: 0.9, round: 0, most: 2.4 / 1080 }
const LICKS: [number, number][] = OUTLINE.flatMap((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length]!; return [0, 1 / 3, 2 / 3].map((u): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]) })
const GILT = { wide: 1.6, under: 1.1, most: 0.9, sway: 0.22, warm: 0.9 }
const SPANS = OUTLINE.map((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length]!; return '          deep = min(deep, span(vIn, vec2(' + a[0].toFixed(2) + ', ' + a[1].toFixed(2) + '), vec2(' + b[0].toFixed(2) + ', ' + b[1].toFixed(2) + ')));' }).join('\n')

function backStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    uniforms: { uK: { value: 0 }, uLight: { value: 0 }, uShade: { value: 0 }, uSoft: { value: new THREE.Vector2(EDGE.soft, EDGE.wide) }, uFrom: { value: new THREE.Vector3() }, uToPlane: { value: new THREE.Matrix4() }, uTall: { value: STAND.tip[1] } },
    vertexShader: /* glsl */ `
      uniform mat4 uToPlane;
      attribute vec3 aRest;
      varying vec3 vN; varying vec3 vV; varying float vUp; varying vec3 vPn; varying vec2 vIn;
      void main() {
        vIn = aRest.xy;
        vec4 at = modelViewMatrix * vec4(position, 1.0);
        vN = normalMatrix * normal;
        vPn = mat3(uToPlane * modelMatrix) * normal;
        vV = -at.xyz;
        vUp = (uToPlane * modelMatrix * vec4(position, 1.0)).y;
        gl_Position = projectionMatrix * at;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uLight; uniform float uShade; uniform float uTall; uniform vec3 uFrom; uniform vec2 uSoft;
      varying vec3 vN; varying vec3 vV; varying float vUp; varying vec3 vPn; varying vec2 vIn;
      float span(vec2 q, vec2 a, vec2 b) { vec2 pa = q - a; vec2 ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
      void main() {
        float facing = abs(dot(normalize(vN), normalize(vV)));
        vec3 col = vec3(0.56, 0.57, 0.6) * (0.5 + 0.5 * facing) + vec3(0.62, 0.8, 1.0) * pow(1.0 - facing, 2.0) * (0.35 + 1.1 * uLight) + vec3(0.1, 0.14, 0.2) * uLight;
        if (uShade > 0.0) {
          vec3 lamp = (viewMatrix * vec4(uFrom, 1.0)).xyz;
          float edge = smoothstep(0.96, 0.7, abs(normalize(vPn).z));
          float turned = smoothstep(-0.78, -0.36, dot(normalize(vN), normalize(lamp + vV)));
          float deep = 1e3;
${SPANS}
          vec2 out2 = -vec2(dFdx(deep), dFdy(deep));
          vec2 to = lamp.xy / max(1e-3, -lamp.z) + vV.xy / max(1e-3, vV.z);
          float side = smoothstep(0.1, 0.7, dot(normalize(out2 + vec2(1e-6)), normalize(to + vec2(1e-6))));
          float soft = uSoft.x * (1.0 - edge) * side * pow(smoothstep(uSoft.y, 0.0, deep), 2.0);
          col = mix(col, vec3(0.08, 0.097, 0.136) * (0.6 + 0.4 * facing) + vec3(1.0, 1.14, 1.36) * (edge * (0.06 + 0.94 * turned) + soft) * (0.5 + 0.9 * uLight), uShade);
        }
        // Darker toward the feet: the ball's light does not reach down the back.
        col *= mix(0.45, 1.0, smoothstep(0.25, 1.0, vUp / uTall));
        gl_FragColor = vec4(col, max(uK, uShade * step(0.004, uK)));
      }`
  })
}

function underStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    uniforms: { uK: { value: 0 }, uWide: { value: GILT.under } },
    vertexShader: /* glsl */ `
      attribute vec3 aRest;
      varying vec2 vIn; varying float vFace; varying float vNy;
      void main() { vIn = aRest.xy; vFace = abs(normal.z); vNy = normalize(normalMatrix * normal).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uWide;
      varying vec2 vIn; varying float vFace; varying float vNy;
      float span(vec2 q, vec2 a, vec2 b) { vec2 pa = q - a; vec2 ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
      void main() {
        float deep = 1e3;
${SPANS}
        vec2 out2 = -vec2(dFdx(deep), dFdy(deep));
        float down = smoothstep(0.15, 0.8, dot(normalize(out2 + vec2(1e-6)), vec2(0.0, -1.0)));
        float a = uK * mix(smoothstep(0.2, 0.7, -vNy), down * pow(smoothstep(uWide, 0.0, deep), 1.5), smoothstep(0.6, 0.9, vFace));
        if (a < 0.004) discard;
        gl_FragColor = vec4(vec3(1.0, 0.66, 0.16), a);
      }`
  })
}

function warmStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    uniforms: { uK: { value: 0 } },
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
      uniform float uK;
      varying vec3 vN; varying vec3 vAt;
      void main() {
        vec3 n = normalize(vN);
        float edge = 1.0 - clamp(dot(n, normalize(-vAt)), 0.0, 1.0);
        float down = smoothstep(0.25, -0.6, n.y);
        float a = uK * (down * (0.03 + 0.6 * pow(edge, 2.0)) + 0.4 * pow(edge, 4.0) + 0.8 * pow(max(dot(n, normalize(vec3(0.0, -0.62, 0.78))), 0.0), 26.0));
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.46, 0.06), vec3(1.0, 0.78, 0.3), pow(edge, 3.0)), a);
      }`
  })
}

// The film's power-up burns in front of the limbs as well as behind them: each piece of rubber once more, dark, drawn after the flames, so that an arm or a leg behind a lick is still black. Its under side is left to the gold edge.
function veilStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1,
    uniforms: { uK: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 aSeat;
      varying vec3 vN;
      void main() {
        vec4 at = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
        at = instanceMatrix * at;
        n = mat3(instanceMatrix) * n;
        #endif
        vN = normalMatrix * n;
        vec4 mv = modelViewMatrix * at;
        gl_Position = projectionMatrix * mv;
        if (aSeat.w > 0.0) {
          vec3 away = isOrthographic ? vec3(0.0, 0.0, -1.0) : normalize(mv.xyz);
          float along = dot(normalize(normalMatrix * aSeat.xyz), away);
          float deep = 2.0 * aSeat.w * max(0.0, -dot(normalize(vN), away)) / max(1.0 - along * along, 0.15) * length(modelMatrix[0].xyz);
          vec4 seated = projectionMatrix * vec4(mv.xyz + away * deep, 1.0);
          gl_Position.z = seated.z / seated.w * gl_Position.w;
        }
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK;
      varying vec3 vN;
      void main() {
        float a = uK * smoothstep(-0.75, -0.25, normalize(vN).y);
        if (a < 0.004) discard;
        gl_FragColor = vec4(0.008, 0.006, 0.003, a);
      }`
  })
}

// The ember rim: each piece of rubber once more, a little larger and seen from inside, so only its edge shows round the piece itself.
function rimStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.BackSide,
    uniforms: { uK: { value: 0 }, uCold: { value: 0 }, uAll: { value: 0 }, uGold: { value: 0 }, uSides: { value: 1 }, uFrom: { value: new THREE.Vector3() }, uWide: { value: STAND.rim }, uMost: { value: EDGE.most }, uSide: { value: 0 }, uLit: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      uniform float uWide; uniform float uMost;
      varying vec3 vN; varying vec3 vAt; varying float vCx;
      void main() {
        vCx = (viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x;
        vec4 at = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
        at = instanceMatrix * at;
        n = mat3(instanceMatrix) * n;
        #endif
        float most = projectionMatrix[3][3] > 0.5 ? uWide : uMost * 2.0 * -(modelViewMatrix * at).z / (projectionMatrix[1][1] * length(modelMatrix[0].xyz));
        at.xyz += normalize(n) * min(uWide, most);
        vN = normalMatrix * n;
        vAt = (modelViewMatrix * at).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * at;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uCold; uniform float uAll; uniform float uGold; uniform float uSides; uniform vec3 uFrom; uniform float uSide; uniform vec3 uLit;
      varying vec3 vN; varying vec3 vAt; varying float vCx;
      void main() {
        float cold = uCold > 0.0 ? uCold * mix(1.0, uAll, 1.0 - smoothstep(0.15, 0.7, dot(normalize(normalize(vN).xy + vec2(1e-5)), normalize((viewMatrix * vec4(uFrom, 1.0)).xy / max(1e-3, -(viewMatrix * vec4(uFrom, 1.0)).z) - vAt.xy / max(1e-3, -vAt.z))))) : 0.0;
        float side = uSide > 0.0 ? uSide * smoothstep(0.1, 0.85, dot(normalize(normalize(vN).xy + vec2(1e-5)), normalize((viewMatrix * vec4(uLit, 1.0)).xy / max(1e-3, -(viewMatrix * vec4(uLit, 1.0)).z) - vAt.xy / max(1e-3, -vAt.z)))) : 0.0;
        float a = min(1.0, uK + cold + side);
        if (uGold > 0.0) {
          vec2 n = normalize(vN.xy + vec2(1e-5));
          float gold = uGold * max(smoothstep(0.25, -0.6, n.y), 0.8 * uSides * smoothstep(0.1, 0.8, n.x * sign(vCx - vAt.x)));
          if (gold < 0.004) discard;
          gl_FragColor = vec4(1.0, 0.7, 0.16, min(1.0, gold));
          return;
        }
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.46, 0.12), vec3(0.8, 0.92, 1.1), cold / max(uK + cold + side, 1e-4)), a);
      }`
  })
}

const fistEnd = (): number => {
  const row = sceneRow(CUE.DOWN)?.name
  let f = CUE.DOWN
  while (row !== undefined && f > CUE.ROUND2 && sceneRow(f - 1)?.name === row) f--
  return f
}

export function makeStand(): Stand {
  if (!makeBody || !makeArms) throw new Error('The standing arrow needs the body and the arms')
  const object = new THREE.Group()
  object.name = 'stand'
  const plane = new THREE.Group()
  plane.name = 'stand-plane'
  object.add(plane)
  // The arms before the body: the rubber is then the older material and every hose is drawn before the body, whatever was drawn before this figure was made. Where a seated hose and the body are equally deep the body is the one seen.
  const arms: Arms = makeArms()
  const body: BodyModel = makeBody()
  plane.add(body.root, arms.root)
  const rubber = (arms.root.children[0] as THREE.Mesh).material as THREE.Material

  const count = 2 * RINGS * RING
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const normal = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const sunk = new THREE.BufferAttribute(new Float32Array(count * 4), 4).setUsage(THREE.DynamicDrawUsage)
  const uv = new Float32Array(count * 2)
  const index: number[] = []
  for (let leg = 0; leg < 2; leg++) {
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j < RING; j++) {
        const a = leg * RINGS * RING + i * RING + j
        uv[a * 2] = j / ROUND
        uv[a * 2 + 1] = Math.min(i, ALONG) / ALONG
        if (i === RINGS - 1 || j === ROUND) continue
        const b = a + RING
        index.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }
  geometry.setAttribute('position', position)
  geometry.setAttribute('normal', normal)
  geometry.setAttribute('aSeat', sunk)
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geometry.setIndex(index)
  const hose = new THREE.Mesh(geometry, rubber)
  const shoe = unseated(shoeShape())
  const shoes = new THREE.InstancedMesh(shoe, rubber, 2)
  for (const m of [hose, shoes]) {
    m.castShadow = true
    m.receiveShadow = true
    m.frustumCulled = false
    plane.add(m)
  }

  const flame = makeFlame()
  object.add(flame.object)
  const orb = makeOrb()
  plane.add(orb.object)
  const limbLight = makeLimbLight()
  limbLight.lit(rubber)
  for (const m of arms.root.children as THREE.Mesh[]) if (m.isMesh) limbLight.on(m.geometry, (m as unknown as THREE.InstancedMesh).isInstancedMesh ? ((m as unknown as THREE.InstancedMesh).count === 2 ? 3 : 2) : 1)
  for (const m of [hose, shoes]) limbLight.on(m.geometry, 0)
  const shades: { of: THREE.Mesh; twin: THREE.Mesh; stuff: THREE.ShaderMaterial; small: boolean }[] = []
  const shadeBase = shadeStuff()
  const shadow = new THREE.Group()
  object.add(shadow)
  plane.traverse((o) => {
    const of = o as THREE.Mesh
    if (!of.isMesh || !of.castShadow) return
    const stuff = shadeBase.clone()
    const inst = of as unknown as THREE.InstancedMesh
    const twin = inst.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, stuff, inst.count) : new THREE.Mesh(of.geometry, stuff)
    if (inst.isInstancedMesh) (twin as THREE.InstancedMesh).instanceMatrix = inst.instanceMatrix
    twin.frustumCulled = false
    twin.renderOrder = 6
    twin.userData.order = 6
    shadow.add(twin)
    shades.push({ of, twin, stuff, small: inst.isInstancedMesh && inst.count > 2 })
  })
  // The rim's pieces: children of the rubber pieces they follow, added after the shadows are gathered so they throw none.
  const rimMat = rimStuff()
  const limbMat = rimStuff()
  const rims: { of: THREE.Mesh; twin: THREE.Mesh; limb: boolean }[] = []
  const warmMat = warmStuff()
  const warms: { of: THREE.Mesh; twin: THREE.Mesh }[] = []
  const veilMat = veilStuff()
  const veils: { of: THREE.Mesh; twin: THREE.Mesh }[] = []
  for (const of of [...(arms.root.children as THREE.Mesh[]), hose, shoes]) {
    if (!of.isMesh) continue
    const inst = of as unknown as THREE.InstancedMesh
    const limb = of !== shoes
    const stuff = limb ? limbMat : rimMat
    const twin = inst.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, stuff, inst.count) : new THREE.Mesh(of.geometry, stuff)
    if (inst.isInstancedMesh) (twin as THREE.InstancedMesh).instanceMatrix = inst.instanceMatrix
    twin.frustumCulled = false
    twin.visible = false
    twin.renderOrder = 7
    twin.userData.limb = limb
    of.add(twin)
    rims.push({ of, twin, limb })
    const warm = inst.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, warmMat, inst.count) : new THREE.Mesh(of.geometry, warmMat)
    if (inst.isInstancedMesh) (warm as THREE.InstancedMesh).instanceMatrix = inst.instanceMatrix
    warm.frustumCulled = false
    warm.visible = false
    warm.renderOrder = 7.1
    of.add(warm)
    warms.push({ of, twin: warm })
    if (limb) {
      const veil = inst.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, veilMat, inst.count) : new THREE.Mesh(of.geometry, veilMat)
      if (inst.isInstancedMesh) (veil as THREE.InstancedMesh).instanceMatrix = inst.instanceMatrix
      veil.frustumCulled = false
      veil.visible = false
      veil.renderOrder = 11.5
      of.add(veil)
      veils.push({ of, twin: veil })
    }
  }
  rimMat.uniforms.uAll!.value = EDGE.round
  limbMat.uniforms.uAll!.value = EDGE.round
  let gilt = 0
  const gild = (k: number, wash = 1, sides = 1, veil = 0): void => {
    gilt = k
    veilMat.uniforms.uK!.value = veil
    for (const v of veils) {
      v.twin.visible = veil > 0.004
      const inst = v.of as unknown as THREE.InstancedMesh
      if (inst.isInstancedMesh) (v.twin as THREE.InstancedMesh).count = inst.count
    }
    underMat.uniforms.uK!.value = GILT.most * Math.min(1, k)
    for (const t of unders) t.visible = k > 0.004
    warmMat.uniforms.uK!.value = GILT.warm * Math.min(1, k) * wash
    for (const w of warms) {
      w.twin.visible = k > 0.004
      const inst = w.of as unknown as THREE.InstancedMesh
      if (inst.isInstancedMesh) (w.twin as THREE.InstancedMesh).count = inst.count
    }
    for (const m of [rimMat, limbMat]) {
      m.uniforms.uGold!.value = k
      m.uniforms.uSides!.value = sides
      m.uniforms.uWide!.value = STAND.rim * (1 + GILT.wide * k)
      m.uniforms.uMost!.value = EDGE.most * (1 + GILT.wide * k)
    }
    if (k > 0.004) for (const r of rims) {
      r.twin.visible = true
      const inst = r.of as unknown as THREE.InstancedMesh
      if (inst.isInstancedMesh) (r.twin as THREE.InstancedMesh).count = inst.count
    }
  }
  const rim = (k: number, cold = 0, from?: THREE.Vector3, limbs = 0, shone?: THREE.Vector3): void => {
    const c = Math.min(1, Math.max(0, cold))
    const warm = Math.min(1, Math.max(0, k)) * STAND.ember * (1 - 0.7 * Math.min(1, c * 4))
    const lit = from ? c : 0
    rimMat.uniforms.uK!.value = warm
    const arm = shone ? Math.min(1, Math.max(0, limbs)) * STAND.ember : 0
    limbMat.uniforms.uK!.value = 0
    limbMat.uniforms.uSide!.value = arm
    if (shone) (limbMat.uniforms.uLit!.value as THREE.Vector3).copy(shone)
    for (const m of [rimMat, limbMat]) {
      m.uniforms.uCold!.value = lit
      if (from) (m.uniforms.uFrom!.value as THREE.Vector3).copy(from)
    }
    for (const r of rims) {
      const on = (r.limb ? lit : warm + lit) > 0.004 || gilt > 0.004 || (r.limb && arm > 0.004)
      r.twin.visible = on
      const inst = r.of as unknown as THREE.InstancedMesh
      if (on && inst.isInstancedMesh) (r.twin as THREE.InstancedMesh).count = inst.count
    }
  }
  const capK = { value: 0 }
  const f = CAMERA.power.face
  body.root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined
    if (!m || !m.isMeshPhysicalMaterial || m.userData.standCap) return
    m.userData.standCap = true
    const law = m.onBeforeCompile
    const key = m.customProgramCacheKey
    m.onBeforeCompile = (shader, renderer) => {
      law.call(m, shader, renderer)
      shader.uniforms.uStandCap = capK
      shader.fragmentShader = 'uniform float uStandCap;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `if ( uStandCap > 0.0 ) {
	float standMost = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) );
	float standOver = max( standMost - ${f.knee.toFixed(3)}, 0.0 );
	float standTo = ${f.knee.toFixed(3)} + standOver * ${f.room.toFixed(3)} / ( standOver + ${f.room.toFixed(3)} );
	outgoingLight *= mix( 1.0, standTo / max( standMost, 1e-4 ), uStandCap * step( ${f.knee.toFixed(3)}, standMost ) );
}
#include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => key.call(m) + '-stand'
    m.needsUpdate = true
  })
  const cap = (k: number): void => { capK.value = Math.min(1, Math.max(0, k)) }
  const backMat = backStuff()
  const backs: THREE.Mesh[] = []
  body.root.traverse((o) => {
    const of = o as THREE.Mesh
    if (!of.isMesh || !(of.material as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) return
    const twin = new THREE.Mesh(of.geometry, backMat)
    twin.frustumCulled = false
    twin.visible = false
    twin.renderOrder = 7
    backs.push(twin)
  })
  body.root.traverse((o) => {
    const of = o as THREE.Mesh
    if (!of.isMesh || !(of.material as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial || backs.includes(of)) return
    const twin = backs.find((b) => b.geometry === of.geometry && !b.parent)
    if (twin) of.add(twin)
  })
  const underMat = underStuff()
  const unders: THREE.Mesh[] = []
  body.root.traverse((o) => {
    const of = o as THREE.Mesh
    if (!of.isMesh || !(of.material as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial || !of.geometry.getAttribute('aRest')) return
    const twin = new THREE.Mesh(of.geometry, underMat)
    twin.frustumCulled = false
    twin.visible = false
    twin.renderOrder = 7.2
    unders.push(twin)
  })
  body.root.traverse((o) => {
    const of = o as THREE.Mesh
    if (!of.isMesh || !(of.material as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) return
    const twin = unders.find((b) => b.geometry === of.geometry && !b.parent)
    if (twin) of.add(twin)
  })
  const back = (k: number, light: number, shade = 0, from?: THREE.Vector3): void => {
    backMat.uniforms.uK!.value = Math.min(1, Math.max(0, k))
    backMat.uniforms.uLight!.value = Math.min(1, Math.max(0, light))
    backMat.uniforms.uShade!.value = Math.min(1, Math.max(0, shade))
    if (from) (backMat.uniforms.uFrom!.value as THREE.Vector3).copy(from)
    plane.updateWorldMatrix(true, false)
    ;(backMat.uniforms.uToPlane!.value as THREE.Matrix4).copy(plane.matrixWorld).invert()
    for (const b of backs) b.visible = k > 0.004
  }
  let few = false
  const inv = new THREE.Matrix4()
  const key = picture.key.direction
  const layShadow = (shade: number, fall: [number, number] | null): void => {
    shadow.visible = shade > 0.01
    if (!shadow.visible) return
    object.updateMatrixWorld(true)
    inv.copy(object.matrixWorld).invert()
    for (const s of shades) {
      let seen = s.of.visible && !(few && s.small)
      for (let a: THREE.Object3D | null = s.of.parent; a && a !== object; a = a.parent) if (!a.visible) seen = false
      s.twin.visible = seen
      if (!seen) continue
      const inst = s.of as unknown as THREE.InstancedMesh
      if (inst.isInstancedMesh) (s.twin as THREE.InstancedMesh).count = inst.count
      const u = s.stuff.uniforms
      ;(u.uToGround!.value as THREE.Matrix4).multiplyMatrices(inv, s.of.matrixWorld)
      if (fall) (u.uFall!.value as THREE.Vector3).set(fall[0], fall[1], 0.22)
      else (u.uFall!.value as THREE.Vector3).set((-key[0] / key[2]) * STAND.shadow, (-key[1] / key[2]) * STAND.shadow, 0.22)
      u.uK!.value = STAND.shade * shade
    }
  }

  const from: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()]
  const to: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()]
  const hip = new THREE.Vector3()
  const p3 = new THREE.Vector3()
  const t3 = new THREE.Vector3()
  const n1 = new THREE.Vector3()
  const n2 = new THREE.Vector3()
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const qy = new THREE.Quaternion()
  const e = new THREE.Euler()
  const sc = new THREE.Vector3()
  const Y = new THREE.Vector3(0, 1, 0)

  // A point of the outline, as the body is drawn now, in the figure's plane.
  const onBody = (ux: number, uy: number, out: THREE.Vector3): THREE.Vector3 => body.anchor(ux, uy, out).applyEuler(body.root.rotation).add(body.root.position)

  const heart = new THREE.Vector3()
  const lick = new THREE.Vector3()
  const lamp = { at: new THREE.Vector3(), r: 0, k: 0 }
  const lampOf = (l: StandPose['lamp']): typeof lamp | null => {
    if (!l || l.k <= 0.01) return null
    plane.updateWorldMatrix(true, false)
    lamp.at.set(l.at[0], l.at[1], l.at[2]).applyMatrix4(plane.matrixWorld)
    lamp.r = l.r * p3.setFromMatrixColumn(plane.matrixWorld, 0).length()
    lamp.k = l.k
    return lamp
  }
  const licks: number[] = []
  const apply = (p: StandPose, time: number, shade = 1, fall: [number, number] | null = null): void => {
    pose(p, time)
    onBody(OUTLINE_BOX.w * 0.35, OUTLINE_BOX.h * 0.42, heart)
    if (gilt > 0 || p.flame?.rim) gild((p.flame?.rim ?? 0) * (1 - GILT.sway * (0.5 + 0.5 * Math.sin(time * 13.1) * Math.sin(time * 5.3 + 1.7))), p.flame?.wash ?? 1, p.flame?.sides ?? 1, p.flame?.veil ?? 0)
    licks.length = 0
    if (p.flame && p.legs > 0.5) {
      const c = Math.cos(tilt(p)), n = Math.sin(tilt(p))
      const put = (x: number, y: number, z: number): void => { licks.push(x, y * c - (z - FLAME.wisp[3]) * n, y * n + (z - FLAME.wisp[3]) * c) }
      for (const [ux, uy] of LICKS) {
        onBody(ux, uy, lick)
        put(lick.x, lick.y, lick.z)
      }
      for (const h of p.hands) {
        put(h[0] - 4, h[1] + 3, h[2])
        put(h[0] + 5, h[1] + 1, h[2])
        put(h[0] + (heart.x - h[0]) * 0.4, h[1] + (heart.y - h[1]) * 0.4, h[2] + (heart.z - h[2]) * 0.4)
      }
    }
    orb.apply(p.orb, time)
    limbLight.edge(p.edge)
    limbLight.apply(p.arms, orb.held(), arms.shut ?? 0, [to[0]!.y, to[1]!.y])
    const lit = orb.held() ? null : lampOf(p.lamp)
    if (lit) limbLight.apply(p.arms, lit, arms.shut ?? 0, [to[0]!.y, to[1]!.y])
    flame.apply(p, time, [heart.x, heart.y * Math.cos(tilt(p)) - heart.z * Math.sin(tilt(p)), heart.y * Math.sin(tilt(p)) + heart.z * Math.cos(tilt(p))], licks)
    layShadow(shade * Math.min(1, p.rise * 2.5), fall)
  }

  const pose = (p: StandPose, time: number): void => {
    object.position.set(p.x - 960, 540 - p.y, p.ground)
    object.scale.setScalar(p.scale ?? 1)
    plane.rotation.set(tilt(p), 0, 0)
    const look = restLook(time)
    look.body.stretch = p.stretch
    look.body.puff = p.puff
    look.body.tremble = p.tremble
    wornBody(look.body)
    if (p.wear !== undefined) wearBody(look.body, p.wear)
    if (p.own !== undefined) look.body.own = p.own
    if (p.ownFace !== undefined) look.body.ownFace = p.ownFace
    body.root.rotation.set(0, 0, p.lean)
    body.root.position.set(0, 0, 0)
    body.apply(look.body)
    // The body is carried by its pivot: the pivot as it is drawn now stands on the pose's hip.
    body.anchor(STAND.pivot[0], STAND.pivot[1], p3).applyEuler(body.root.rotation)
    body.root.position.set(p.hip[0] - p3.x, p.hip[1] - p3.y, 0)

    arms.root.visible = p.arms > 0.02
    if (arms.root.visible) {
      for (let i = 0; i < 2; i++) {
        const s = STAND.shoulders[i]!
        const r = p.roots?.[i] ?? s
        const k = p.roots ? Math.min(1, Math.max(0, p.behind ?? 0)) : 0
        onBody(s[0] + (r[0] - s[0]) * k, s[1] + (r[1] - s[1]) * k + STAND.tuck * Math.min(1, Math.max(0, p.tuck ?? 0)), from[i]!)
        const h = p.hands[i]!
        to[i]!.set(h[0], h[1], h[2])
      }
      const jaw = jawOf(p)
      if (jaw) {
        for (let i = 0; i < 2; i++) {
          const w = jaw.wrists[i]!
          to[i]!.set(w[0], w[1], w[2])
          arms.turned[i] = { along: jaw.along[i]!, back: jaw.back[i]!, share: jaw.share, claw: jaw.claw, hold: jaw.hold }
        }
      } else arms.turned = [null, null]
      for (let i = 0; i < 2; i++) to[i]!.lerpVectors(from[i]!, to[i]!, Math.min(1.12, p.arms * Math.max(0.03, p.each?.[i] ?? 1)))
      const ax = from[1]!.x - from[0]!.x
      const ay = from[1]!.y - from[0]!.y
      const al = Math.hypot(ax, ay) || 1
      arms.axis = [ax / al, ay / al]
      arms.inward = [null, null]
      arms.grown = p.arms
      arms.each = p.each ? [Math.max(0.03, p.each[0]), Math.max(0.03, p.each[1])] : null
      arms.bulk = 1 + (STAND.bulk - 1) * Math.min(1, p.legs)
      arms.glove = (1 + (STAND.glove - 1) * Math.min(1, p.legs)) * (p.glove ?? 1)
      arms.behind = p.behind ?? 0
      arms.slim = p.slim ?? 1
      arms.cup = p.cup ?? null
      arms.bend = p.bend ?? null
      arms.clench = Math.min(1, p.legs)
      const fought = filmFrameNow() ?? -1
      arms.fist = p.fist !== undefined ? (p.fist > 0.5 ? 1 : 0) : fought >= CUE.ROUND2 && fought < CUE.DOWN && fought < fistEnd() ? 1 : 0
      arms.taut = p.taut ?? 0
      arms.over = 2 * Math.max(from[0]!.z, from[1]!.z)
      look.arms.grip = [p.grip[0], p.grip[1]]
      look.arms.strain = p.strain
      arms.apply(from, to, look.arms)
    }

    const out = p.legs
    hose.visible = shoes.visible = out > 0.02
    if (!hose.visible) return
    const pos = position.array as Float32Array
    const nor = normal.array as Float32Array
    const seat = sunk.array as Float32Array
    let k = 0
    for (let i = 0; i < 2; i++) {
      const h = STAND.hips[i]!
      onBody(h[0], h[1], hip)
      hip.z = 2.2 - i * 0.8
      const f = p.feet[i]!
      const sx = hip.x + (f[0] - hip.x) * out
      const sy = hip.y + (f[1] - hip.y) * out
      const ax = sx
      const ay = sy + STAND.ankle * out
      const az = hip.z + (i === 0 ? 1.2 : -1.2) * out
      const dx = ax - hip.x
      const dy = ay - hip.y
      const d = Math.max(1e-3, Math.hypot(dx, dy))
      const long = STAND.leg * out
      const bend = d < long ? Math.sqrt((long * long - d * d) / 4) : 0
      const side = p.knees[i]!
      const cx = (hip.x + ax) / 2 + (-dy / d) * (bend * 2 + 1.5) * side
      const cy = (hip.y + ay) / 2 + (dx / d) * (bend * 2 + 1.5) * side
      const thick = (STAND.hose / 2) * (0.4 + 0.6 * out)
      for (let a = 0; a < RINGS; a++) {
        const u = Math.min(a, ALONG) / ALONG
        const v = 1 - u
        p3.set(v * v * hip.x + 2 * v * u * cx + u * u * ax, v * v * hip.y + 2 * v * u * cy + u * u * ay, hip.z + (az - hip.z) * u)
        t3.set(2 * v * (cx - hip.x) + 2 * u * (ax - cx), 2 * v * (cy - hip.y) + 2 * u * (ay - cy), az - hip.z)
        if (t3.lengthSq() < 1e-8) t3.set(0, -1, 0)
        t3.normalize()
        n1.set(t3.y, -t3.x, 0)
        if (n1.lengthSq() < 1e-6) n1.set(1, 0, 0)
        n1.normalize()
        n2.crossVectors(n1, t3)
        const nose = a === 0 ? 0.05 : a === 1 ? 0.62 : a === 2 ? 0.92 : 1
        const cuff = a > ALONG ? 0.04 : a === ALONG ? 1.15 : a === ALONG - 1 ? 1.5 : a === ALONG - 2 ? 1.5 : a === ALONG - 3 ? 1.2 : 1
        const r = thick * (ARM.thick - 0.2 * u) * nose * cuff
        const gone = Math.min(1, Math.max(0, (u * long / (thick * ARM.thick) - STAND.seat[0]) / (STAND.seat[1] - STAND.seat[0])))
        const deep = (r / nose) * (1 - gone * gone * (3 - 2 * gone))
        for (let j = 0; j <= ROUND; j++) {
          const w = (j / ROUND) * Math.PI * 2
          const c = Math.cos(w)
          const s = Math.sin(w)
          const nx = n1.x * c + n2.x * s
          const ny = n1.y * c + n2.y * s
          const nz = n1.z * c + n2.z * s
          pos[k] = p3.x + nx * r
          pos[k + 1] = p3.y + ny * r
          pos[k + 2] = p3.z + nz * r
          nor[k] = nx
          nor[k + 1] = ny
          nor[k + 2] = nz
          const q = (k / 3) * 4
          seat[q] = t3.x
          seat[q + 1] = t3.y
          seat[q + 2] = t3.z
          seat[q + 3] = deep
          k += 3
        }
      }
      const dir = p.toes[i]!
      qy.setFromAxisAngle(Y, ((1 - dir) / 2) * Math.PI)
      q.setFromEuler(e.set(0, 0, -p.pitch[i]! * (dir >= 0 ? 1 : -1))).multiply(qy)
      const size = 0.3 + 0.7 * out
      shoes.setMatrixAt(i, m4.compose(p3.set(sx, sy, az), q, sc.set(size, size, size)))
    }
    position.needsUpdate = true
    normal.needsUpdate = true
    sunk.needsUpdate = true
    shoes.instanceMatrix.needsUpdate = true
  }

  const bent = new Set<THREE.BufferGeometry>([geometry])
  arms.root.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh && !(m as unknown as THREE.InstancedMesh).isInstancedMesh) bent.add(m.geometry)
  })
  object.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    const inst = m as unknown as THREE.InstancedMesh
    if (inst.isInstancedMesh) inst.boundingSphere = new THREE.Sphere(new THREE.Vector3(), STILL_REACH)
    else if (bent.has(m.geometry) || Object.values(m.geometry.attributes).some((x) => (x as THREE.BufferAttribute).usage === THREE.DynamicDrawUsage)) m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), STILL_REACH)
  })

  return {
    object,
    apply,
    rim,
    back,
    cap,
    setLevel(level: 'low' | 'medium' | 'high' | null): void {
      few = level === 'low'
    },
    counts(): { draws: number; triangles: number } {
      let draws = 0
      let triangles = 0
      object.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh || !m.visible) return
        let seen = true
        for (let a: THREE.Object3D | null = m; a; a = a.parent) if (!a.visible) seen = false
        if (!seen) return
        draws++
        const g = m.geometry
        const n = (g.index ? g.index.count : g.getAttribute('position').count) / 3
        triangles += n * ((m as unknown as THREE.InstancedMesh).isInstancedMesh ? (m as unknown as THREE.InstancedMesh).count : 1)
      })
      return { draws, triangles }
    },
    dispose(): void {
      body.dispose()
      arms.dispose()
      geometry.dispose()
      shoe.dispose()
      shoes.dispose()
      shadeBase.dispose()
      rimMat.dispose()
      backMat.dispose()
      underMat.dispose()
      warmMat.dispose()
      veilMat.dispose()
      for (const s of shades) s.stuff.dispose()
      flame.dispose()
      orb.dispose()
    }
  }
}

export const STAND_UNIT = UNIT
